import { supportedLocales } from './locales.js';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import GithubSlugger from 'github-slugger';
import type { Root } from 'mdast';
import type { Expression, Program, SpreadElement } from 'estree';
import { z } from 'zod';
import { parse as parseYaml } from 'yaml';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import { headingIdPrefixes } from './heading-ids.js';
import { loadSiteConfig } from './site-config.js';
import { heroTypes, sectionSpacings, tones } from './types.js';
import { isHexColor } from './colors.js';
import {
    backgroundPositionFields,
    validatePublicBackground,
} from './hero-background.js';
import {
    badgeVariants,
    badgeStyles,
    badgeSizes,
    normalizeCardBadges,
} from './badges.js';
import { blogRouteFromId, routeFromPageId } from './urls.js';
import { isPublicFile } from './public-files.js';
import { formVariants, isFormAction } from './forms.js';
import {
    contentComponentPrefix,
    loadContentComponents,
} from './content-components.js';

const pageSchema = z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    layout: z.enum(['default', 'landing']).default('default'),
    noindex: z.boolean({ message: 'must be true or false' }).optional(),
    url: z
        .string()
        .trim()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
            message: 'must use lowercase letters, digits, and hyphens',
        })
        .optional(),
});
const markdownSchema = z
    .object({
        tone: z.enum(tones).optional(),
        eyebrow: z.string().trim().min(1).optional(),
    })
    .strict();
const sectionSchema = markdownSchema.extend({
    tone: z
        .union(
            [
                z.enum(tones),
                z.object({ odd: z.enum(tones), even: z.enum(tones) }).strict(),
            ],
            {
                error: 'Expected default, muted, or brand, or a YAML object with both odd and even set to those tones (not a list).',
            },
        )
        .optional(),
    fullWidth: z.boolean().optional(),
    spacing: z.enum(sectionSpacings).optional(),
});
const heroClass = z.string().regex(/^ss-[a-z0-9][a-z0-9_-]*$/, {
    message:
        'must start with ss- and contain only lowercase letters, digits, underscores, or hyphens',
});
const heroAction = z
    .object({
        label: z.string().trim().min(1),
        href: z.string().trim().min(1),
        variant: z.enum(['primary', 'secondary']),
    })
    .strict();
const heroSchema = markdownSchema
    .extend({
        title: z.string().trim().min(1),
        type: z.enum(heroTypes).default('small'),
        titleHighlight: z
            .string()
            .trim()
            .min(1)
            .refine((value) => !value.includes('\n'), {
                message: 'must not contain a line break',
            })
            .optional(),
        classes: z.array(heroClass).max(8).nullable().optional(),
        'background-image': z.string().trim().min(1).nullable().optional(),
        ...backgroundPositionFields,
        image: z
            .string()
            .trim()
            .regex(/^\.\.?\//, {
                message:
                    'must be a relative local image path such as ./_assets/photo.webp',
            })
            .optional(),
        imageAlt: z.string().trim().min(1).optional(),
        actions: z.array(heroAction).min(1).max(2).optional(),
        claim: z.string().trim().min(1).optional(),
        tagline: z.string().trim().min(1).optional(),
    })
    .superRefine((hero, context) => {
        if (hero.titleHighlight && !hero.title.includes(hero.titleHighlight)) {
            context.addIssue({
                code: 'custom',
                path: ['titleHighlight'],
                message: 'must occur in title',
            });
        }
        if (Boolean(hero.image) !== Boolean(hero.imageAlt)) {
            context.addIssue({
                code: 'custom',
                path: [hero.image ? 'imageAlt' : 'image'],
                message: hero.image
                    ? 'is required with image; describe what the photo shows'
                    : 'is required with imageAlt',
            });
        }
    });
const sectionPattern = /^\d{2,}-[a-z0-9][a-z0-9-]*\.(?:md|mdx)$/;
const localizedContentFile = /\.de\.(?:md|mdx|yaml)$/;
// Components that MDX sections may import from sproutsite/components, in any
// combination and order. DefaultHeader and DefaultFooter are theme slots, not
// content components.
const mdxComponents = new Set([
    'Accordion',
    'AccordionItem',
    'Alert',
    'Avatar',
    'Badge',
    'Button',
    'CallToAction',
    'Card',
    'CardActions',
    'Carousel',
    'CarouselImage',
    'ColorSwatch',
    'Column',
    'Columns',
    'ContactCard',
    'ContentImage',
    'ContentTable',
    'EmbedConsent',
    'Eyebrow',
    'Feature',
    'Form',
    'FoundationSample',
    'Gallery',
    'GalleryImage',
    'Icon',
    'LegalIdentity',
    'LogoStrip',
    'LogoStripItem',
    'MapEmbed',
    'Mockup',
    'OpeningTime',
    'Pricing',
    'PricingPlan',
    'PrivacyInfrastructure',
    'SelectPanel',
    'SelectPanelVariant',
    'SelectPanels',
    'Stat',
    'Stats',
    'Step',
    'Steps',
    'Tab',
    'Tabs',
    'TeamMember',
    'Testimonial',
    'Timeline',
    'TimelineItem',
    'VideoEmbed',
]);
const mdxComponentSource = 'sproutsite/components';
// Relative images start with `./` or one or more `../`, like images in Markdown sections.
const localImageImport =
    /^import\s+([A-Za-z_$][\w$]*)\s+from\s+['"](?:\.\/|(?:\.\.\/)+)[a-z0-9_][a-z0-9._/-]*\.(?:avif|jpe?g|png|webp)['"];?$/i;
const imageExtensions = new Set(['.avif', '.jpeg', '.jpg', '.png', '.webp']);

interface MdxNode {
    type: string;
    name?: string | null;
    value?: string;
    attributes?: MdxAttribute[];
    children?: MdxNode[];
}

interface MdxAttribute {
    type: string;
    name?: string;
    value?:
        | string
        | { type: string; value?: string; data?: { estree?: Program } }
        | null;
}

/** Read only literal badge descriptors from MDX's existing ESTree; never evaluate code. */
function cardBadgesFromAttribute(attribute: MdxAttribute): unknown {
    const value = attribute.value;
    const body =
        value && typeof value === 'object'
            ? value.data?.estree?.body
            : undefined;
    const statement = body?.length === 1 ? body[0] : undefined;
    const expression =
        statement?.type === 'ExpressionStatement'
            ? statement.expression
            : undefined;
    const descriptor = (
        node: Expression | SpreadElement | null,
    ): Record<string, string> => {
        if (node?.type !== 'ObjectExpression')
            throw new Error('Expected a literal badge object.');
        const entries: [string, string][] = [];
        for (const property of node.properties) {
            if (
                property.type !== 'Property' ||
                property.computed ||
                property.method ||
                property.shorthand ||
                property.kind !== 'init'
            )
                throw new Error(
                    'Badge properties must be literal text fields.',
                );
            const key =
                property.key.type === 'Identifier'
                    ? property.key.name
                    : property.key.type === 'Literal' &&
                        typeof property.key.value === 'string'
                      ? property.key.value
                      : undefined;
            if (
                !key ||
                property.value.type !== 'Literal' ||
                typeof property.value.value !== 'string' ||
                entries.some(([name]) => name === key)
            )
                throw new Error(
                    'Badge fields must have unique names and literal string values.',
                );
            entries.push([key, property.value.value]);
        }
        return Object.fromEntries(entries);
    };
    if (expression?.type === 'ObjectExpression') return descriptor(expression);
    if (expression?.type === 'ArrayExpression')
        return expression.elements.map(descriptor);
    throw new Error('Expected a literal badge object or array.');
}

function filesIn(directory: string): string[] {
    return readdirSync(directory).flatMap((name) => {
        const path = join(directory, name);
        return statSync(path).isDirectory() ? filesIn(path) : [path];
    });
}

function fail(contentRoot: string, path: string, message: string): never {
    const displayPath =
        relative(process.cwd(), path) || relative(contentRoot, path);
    throw new Error(`${displayPath}: ${message}`);
}

function contentDirectory(contentRoot: string, path: string): string {
    const directory = relative(contentRoot, join(path, '..')).replaceAll(
        '\\',
        '/',
    );
    return directory === '.' ? '' : directory;
}

function isReservedContentDirectory(directory: string): boolean {
    return directory.split('/').some((segment) => segment.startsWith('_'));
}

function frontmatterAndTree(path: string) {
    const source = readFileSync(path, 'utf8');
    const match = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
    const frontmatter = match ? parseYaml(match[1]) : {};
    const body = match ? source.slice(match[0].length) : source;
    const processor = unified().use(remarkParse).use(remarkGfm);
    if (path.endsWith('.mdx')) processor.use(remarkMdx);
    return { frontmatter, tree: processor.parse(body) };
}

function validateMdxLayout(
    contentRoot: string,
    path: string,
    tree: Root,
    contentComponents: ReadonlyMap<string, string>,
): void {
    let hasComponentImport = false;
    const usedComponents = new Set<string>();
    const validatedAccordionItems = new Set<MdxNode>();
    const validatedSteps = new Set<MdxNode>();
    const validatedGalleryImages = new Set<MdxNode>();
    const validatedCarouselImages = new Set<MdxNode>();
    const validatedStats = new Set<MdxNode>();
    const validatedPricingPlans = new Set<MdxNode>();
    const validatedOpeningTimes = new Set<MdxNode>();
    const validatedLogoItems = new Set<MdxNode>();
    const validatedTimelineItems = new Set<MdxNode>();
    const localImageImports = new Set<string>();
    const validatedColumns = new Set<MdxNode>();
    const validatedTabs = new Set<MdxNode>();
    const validatedSelectPanels = new Set<MdxNode>();
    const validatedSelectPanelVariants = new Set<MdxNode>();
    const validatedCardActions = new Set<MdxNode>();
    const siteImports = new Set<string>();
    let hasSiteComponent = false;

    visit(tree, 'mdxjsEsm', (node) => {
        const program = node.data?.estree;
        for (const statement of program?.body ?? []) {
            if (statement.type === 'ImportDeclaration') {
                const source = statement.source.value;
                if (
                    typeof source === 'string' &&
                    source.startsWith(contentComponentPrefix)
                ) {
                    const name = source.slice(contentComponentPrefix.length);
                    if (!contentComponents.has(name))
                        fail(
                            contentRoot,
                            path,
                            `unregistered MDX component ${source}; register it in src/content-components.yaml`,
                        );
                    const [binding] = statement.specifiers;
                    if (
                        statement.specifiers.length !== 1 ||
                        binding?.type !== 'ImportDefaultSpecifier' ||
                        binding.local.name !== name
                    )
                        fail(
                            contentRoot,
                            path,
                            `use a matching default import: import ${name} from '${source}'`,
                        );
                    siteImports.add(name);
                    continue;
                }

                const offset = program?.range?.[0] ?? 0;
                const importValue = statement.range
                    ? node.value.slice(
                          statement.range[0] - offset,
                          statement.range[1] - offset,
                      )
                    : '';
                const localImageMatch = importValue.match(localImageImport);
                if (localImageMatch) {
                    localImageImports.add(localImageMatch[1]);
                    continue;
                }
                if (source !== mdxComponentSource)
                    fail(
                        contentRoot,
                        path,
                        'MDX may only import supported components from sproutsite/components, registered @site-components imports, and local relative images',
                    );
                if (statement.specifiers.length === 0)
                    fail(
                        contentRoot,
                        path,
                        `import at least one component from ${mdxComponentSource}`,
                    );
                for (const specifier of statement.specifiers) {
                    const name =
                        specifier.type === 'ImportSpecifier' &&
                        specifier.imported.type === 'Identifier'
                            ? specifier.imported.name
                            : undefined;
                    if (
                        !name ||
                        specifier.local.name !== name ||
                        !mdxComponents.has(name)
                    )
                        fail(
                            contentRoot,
                            path,
                            `import components from ${mdxComponentSource} by name without renaming, for example import { Card, Column, Columns } from '${mdxComponentSource}'; supported components: ${[...mdxComponents].join(', ')}`,
                        );
                }
                hasComponentImport = true;
                continue;
            }
            fail(contentRoot, path, 'MDX only supports import statements');
        }
    });

    visit(tree, (node) => {
        const mdxNode = node as MdxNode;
        if (
            mdxNode.type === 'mdxFlowExpression' ||
            mdxNode.type === 'mdxTextExpression'
        )
            fail(contentRoot, path, 'MDX expressions are not allowed');
        if (
            mdxNode.type === 'mdxJsxFlowElement' ||
            mdxNode.type === 'mdxJsxTextElement'
        ) {
            if (mdxNode.name && siteImports.has(mdxNode.name)) {
                const attributes = mdxNode.attributes ?? [];
                if (
                    mdxNode.type !== 'mdxJsxFlowElement' ||
                    mdxNode.children?.length ||
                    new Set(attributes.map(({ name }) => name)).size !==
                        attributes.length ||
                    attributes.some(
                        (attribute) => !isContentComponentProp(attribute),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        `${mdxNode.name} must be a standalone component without children and only accepts unique props with literal text, numbers, or booleans`,
                    );
                hasSiteComponent = true;
            } else if (mdxNode.name === 'Form') {
                usedComponents.add('Form');
                const attributes = mdxNode.attributes ?? [];
                const variant = attributes.find(
                    (attribute) => attribute.name === 'variant',
                )?.value;
                if (
                    mdxNode.type !== 'mdxJsxFlowElement' ||
                    mdxNode.children?.length ||
                    !formVariants.some((name) => name === variant) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    attributes.some(
                        ({ name, value, type }) =>
                            type !== 'mdxJsxAttribute' ||
                            !(
                                name === 'variant' ||
                                (name === 'action' &&
                                    typeof value === 'string' &&
                                    isFormAction(value)) ||
                                (name === 'locale' &&
                                    supportedLocales.some(
                                        (supported) => supported === value,
                                    )) ||
                                (name === 'response' &&
                                    (value === 'page' || value === 'inline')) ||
                                (name === 'test' && value === null)
                            ),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Form requires a valid variant and may use a literal action, locale, response, or the bare test flag. Form does not accept children.',
                    );
            } else if (mdxNode.name === 'Accordion') {
                usedComponents.add('Accordion');
                const attributes = mdxNode.attributes ?? [];
                const children = mdxNode.children ?? [];
                const items = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'AccordionItem',
                );
                const isBoolean = (value: unknown) =>
                    value === null ||
                    (typeof value === 'object' &&
                        value !== null &&
                        'value' in value &&
                        ['true', 'false'].includes(String(value.value)));
                if (
                    attributes.length > 1 ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            attribute.name !== 'multiple' ||
                            !isBoolean(attribute.value),
                    ) ||
                    items.length === 0 ||
                    children.some(
                        (child) =>
                            !items.includes(child) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Accordion accepts optional boolean multiple and requires direct AccordionItem children.',
                    );
                const multipleValue = attributes[0]?.value;
                const multiple =
                    attributes.length > 0 &&
                    (multipleValue === null ||
                        (typeof multipleValue === 'object' &&
                            multipleValue?.value === 'true'));
                const initiallyOpen = items.filter((item) =>
                    item.attributes?.some(
                        (attribute) =>
                            attribute.name === 'open' &&
                            (attribute.value === null ||
                                (typeof attribute.value === 'object' &&
                                    attribute.value?.value === 'true')),
                    ),
                );
                if (!multiple && initiallyOpen.length > 1)
                    fail(
                        contentRoot,
                        path,
                        'Accordion without multiple permits only one initially open item.',
                    );
                items.forEach((item) => validatedAccordionItems.add(item));
            } else if (mdxNode.name === 'AccordionItem') {
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const title = value('title');
                const color = value('color');
                const icon = value('icon');
                const open = attributes.find(
                    (attribute) => attribute.name === 'open',
                );
                if (
                    !validatedAccordionItems.has(mdxNode) ||
                    typeof title !== 'string' ||
                    !title.trim() ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'title',
                                'icon',
                                'color',
                                'backgroundColor',
                                'surfaceColor',
                                'openSurfaceColor',
                                'openBorderColor',
                                'open',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (icon !== undefined &&
                        (typeof icon !== 'string' ||
                            !/^[A-Z][A-Za-z0-9]*$/.test(icon))) ||
                    (color !== undefined &&
                        (typeof color !== 'string' ||
                            (!isHexColor(color) &&
                                ![
                                    'primary',
                                    'secondary',
                                    'accent',
                                    'neutral',
                                    'info',
                                    'success',
                                    'warning',
                                    'error',
                                ].includes(color)))) ||
                    [
                        'backgroundColor',
                        'surfaceColor',
                        'openSurfaceColor',
                        'openBorderColor',
                    ].some(
                        (name) =>
                            value(name) !== undefined &&
                            !isHexColor(value(name)),
                    ) ||
                    (open &&
                        !(
                            open.value === null ||
                            (typeof open.value === 'object' &&
                                ['true', 'false'].includes(
                                    open.value?.value ?? '',
                                ))
                        ))
                )
                    fail(
                        contentRoot,
                        path,
                        'AccordionItem must be a direct child of Accordion with a non-empty title, optional PascalCase icon, semantic or hex color, hex backgroundColor/surfaceColor/openSurfaceColor/openBorderColor, and boolean open.',
                    );
            } else if (mdxNode.name === 'Gallery') {
                usedComponents.add('Gallery');
                const attributes = mdxNode.attributes ?? [];
                const children = mdxNode.children ?? [];
                const images = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'GalleryImage',
                );
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const columns = value('columns');
                const aspect = value('aspect');
                const columnsNumber = Number(
                    columns !== null && typeof columns === 'object'
                        ? columns.value
                        : undefined,
                );
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['columns', 'aspect'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (columns !== undefined &&
                        ![2, 3, 4].includes(columnsNumber)) ||
                    (aspect !== undefined &&
                        (typeof aspect !== 'string' ||
                            !['square', 'landscape', 'portrait'].includes(
                                aspect,
                            ))) ||
                    images.length < 2 ||
                    images.length > 48 ||
                    children.some(
                        (child) =>
                            !images.includes(child) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Gallery accepts optional columns={2}, {3} or {4} and aspect (square, landscape or portrait), and requires 2 to 48 direct GalleryImage children.',
                    );
                images.forEach((image) => validatedGalleryImages.add(image));
            } else if (mdxNode.name === 'GalleryImage') {
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const src = value('src');
                const alt = value('alt');
                const caption = value('caption');
                if (
                    !validatedGalleryImages.has(mdxNode) ||
                    mdxNode.children?.length ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['src', 'alt', 'caption'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    src === null ||
                    typeof src !== 'object' ||
                    !localImageImports.has(src.value ?? '') ||
                    typeof alt !== 'string' ||
                    !alt.trim() ||
                    (caption !== undefined &&
                        (typeof caption !== 'string' || !caption.trim()))
                )
                    fail(
                        contentRoot,
                        path,
                        'GalleryImage must be a direct child of Gallery without children, with a local image src expression, a non-empty alt and an optional non-empty caption.',
                    );
            } else if (mdxNode.name === 'MapEmbed') {
                usedComponents.add('MapEmbed');
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const number = (name: string) => {
                    const raw = value(name);
                    if (raw === undefined) return undefined;
                    return raw !== null &&
                        typeof raw === 'object' &&
                        /^-?\d+(?:\.\d+)?$/.test(raw.value?.trim() ?? '')
                        ? Number(raw.value)
                        : Number.NaN;
                };
                const text = (name: string) => {
                    const raw = value(name);
                    return (
                        raw === undefined ||
                        (typeof raw === 'string' && Boolean(raw.trim()))
                    );
                };
                const provider = value('provider');
                const title = value('title');
                const address = value('address');
                const aspect = value('aspect');
                const image = value('image');
                const privacyPolicy = value('privacyPolicy');
                const lat = number('lat');
                const lon = number('lon');
                const zoom = number('zoom');
                if (
                    mdxNode.children?.length ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'provider',
                                'title',
                                'address',
                                'lat',
                                'lon',
                                'zoom',
                                'aspect',
                                'image',
                                'privacyPolicy',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    typeof provider !== 'string' ||
                    !['openstreetmap', 'google'].includes(provider) ||
                    typeof title !== 'string' ||
                    !title.trim() ||
                    !text('address') ||
                    (lat === undefined) !== (lon === undefined) ||
                    (lat !== undefined && !(lat >= -85 && lat <= 85)) ||
                    (lon !== undefined && !(lon >= -180 && lon <= 180)) ||
                    (zoom !== undefined &&
                        !(Number.isInteger(zoom) && zoom >= 1 && zoom <= 19)) ||
                    (provider === 'openstreetmap' && lat === undefined) ||
                    (provider === 'google' &&
                        lat === undefined &&
                        address === undefined) ||
                    (aspect !== undefined &&
                        (typeof aspect !== 'string' ||
                            !['landscape', 'square', 'portrait'].includes(
                                aspect,
                            ))) ||
                    (image !== undefined &&
                        (image === null ||
                            typeof image !== 'object' ||
                            !localImageImports.has(image.value ?? ''))) ||
                    (privacyPolicy !== undefined &&
                        (typeof privacyPolicy !== 'string' ||
                            !/^\/(?:[a-z0-9-]+\/)*$/.test(privacyPolicy)))
                )
                    fail(
                        contentRoot,
                        path,
                        'MapEmbed needs provider="openstreetmap" or "google" and a non-empty title, and accepts address, lat={…} and lon={…} (both or neither), zoom={1} to {19}, aspect (landscape, square or portrait), a local image expression and a privacyPolicy path such as /privacy-policy/. OpenStreetMap needs lat and lon; Google Maps needs an address or lat and lon. It has no children.',
                    );
            } else if (mdxNode.name === 'VideoEmbed') {
                usedComponents.add('VideoEmbed');
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const provider = value('provider');
                const id = value('id');
                const title = value('title');
                const start = value('start');
                const image = value('image');
                const privacyPolicy = value('privacyPolicy');
                if (
                    mdxNode.children?.length ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'provider',
                                'id',
                                'title',
                                'start',
                                'image',
                                'privacyPolicy',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    provider !== 'youtube' ||
                    typeof id !== 'string' ||
                    !/^[A-Za-z0-9_-]{11}$/.test(id) ||
                    typeof title !== 'string' ||
                    !title.trim() ||
                    (start !== undefined &&
                        (start === null ||
                            typeof start !== 'object' ||
                            !/^\d+$/.test(start.value?.trim() ?? ''))) ||
                    (image !== undefined &&
                        (image === null ||
                            typeof image !== 'object' ||
                            !localImageImports.has(image.value ?? ''))) ||
                    (privacyPolicy !== undefined &&
                        (typeof privacyPolicy !== 'string' ||
                            !/^\/(?:[a-z0-9-]+\/)*$/.test(privacyPolicy)))
                )
                    fail(
                        contentRoot,
                        path,
                        'VideoEmbed needs provider="youtube", the 11-character video id (for example id="37aEF6uFIPs" from youtube.com/watch?v=37aEF6uFIPs) and a non-empty title, and accepts start={…} in whole seconds, a local image expression and a privacyPolicy path such as /privacy-policy/. It has no children.',
                    );
            } else if (mdxNode.name === 'Carousel') {
                usedComponents.add('Carousel');
                const attributes = mdxNode.attributes ?? [];
                const children = mdxNode.children ?? [];
                const images = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'CarouselImage',
                );
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const layout = value('layout');
                const columns = value('columns');
                const aspect = value('aspect');
                const label = value('label');
                const autoplay = value('autoplay');
                const autoplaySeconds = Number(
                    autoplay !== null && typeof autoplay === 'object'
                        ? autoplay.value
                        : undefined,
                );
                const columnsNumber = Number(
                    columns !== null && typeof columns === 'object'
                        ? columns.value
                        : undefined,
                );
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'layout',
                                'columns',
                                'aspect',
                                'label',
                                'autoplay',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (layout !== undefined &&
                        (typeof layout !== 'string' ||
                            !['row', 'center'].includes(layout))) ||
                    (layout === 'center' && columns !== undefined) ||
                    (columns !== undefined &&
                        ![1, 2, 3].includes(columnsNumber)) ||
                    (aspect !== undefined &&
                        (typeof aspect !== 'string' ||
                            !['square', 'landscape', 'portrait'].includes(
                                aspect,
                            ))) ||
                    (autoplay !== undefined &&
                        (!Number.isInteger(autoplaySeconds) ||
                            autoplaySeconds < 3 ||
                            autoplaySeconds > 30)) ||
                    (label !== undefined &&
                        (typeof label !== 'string' || !label.trim())) ||
                    images.length < 2 ||
                    images.length > 24 ||
                    children.some(
                        (child) =>
                            !images.includes(child) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Carousel accepts optional layout (row or center), columns={1}, {2} or {3} for the row layout only, aspect (square, landscape or portrait), a non-empty label and autoplay={3} to {30} seconds, and requires 2 to 24 direct CarouselImage children.',
                    );
                images.forEach((image) => validatedCarouselImages.add(image));
            } else if (mdxNode.name === 'CarouselImage') {
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const src = value('src');
                const alt = value('alt');
                const caption = value('caption');
                if (
                    !validatedCarouselImages.has(mdxNode) ||
                    mdxNode.children?.length ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['src', 'alt', 'caption'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    src === null ||
                    typeof src !== 'object' ||
                    !localImageImports.has(src.value ?? '') ||
                    typeof alt !== 'string' ||
                    !alt.trim() ||
                    (caption !== undefined &&
                        (typeof caption !== 'string' || !caption.trim()))
                )
                    fail(
                        contentRoot,
                        path,
                        'CarouselImage must be a direct child of Carousel without children, with a local image src expression, a non-empty alt and an optional non-empty caption.',
                    );
            } else if (mdxNode.name === 'Steps') {
                usedComponents.add('Steps');
                const attributes = mdxNode.attributes ?? [];
                const children = mdxNode.children ?? [];
                const steps = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'Step',
                );
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const layout = value('layout');
                const color = value('color');
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['layout', 'color'].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (layout !== undefined &&
                        (typeof layout !== 'string' ||
                            !['horizontal', 'vertical'].includes(layout))) ||
                    (color !== undefined &&
                        (typeof color !== 'string' ||
                            (!isHexColor(color) &&
                                ![
                                    'primary',
                                    'secondary',
                                    'accent',
                                    'neutral',
                                    'info',
                                    'success',
                                    'warning',
                                    'error',
                                ].includes(color)))) ||
                    steps.length < 2 ||
                    steps.length > 8 ||
                    children.some(
                        (child) =>
                            !steps.includes(child) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Steps accepts optional layout (horizontal or vertical) and a semantic or hex color, and requires 2 to 8 direct Step children.',
                    );
                steps.forEach((step) => validatedSteps.add(step));
            } else if (mdxNode.name === 'Step') {
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const title = value('title');
                const icon = value('icon');
                if (
                    !validatedSteps.has(mdxNode) ||
                    typeof title !== 'string' ||
                    !title.trim() ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['title', 'icon'].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (icon !== undefined &&
                        (typeof icon !== 'string' ||
                            !/^[A-Z][A-Za-z0-9]*$/.test(icon)))
                )
                    fail(
                        contentRoot,
                        path,
                        'Step must be a direct child of Steps with a non-empty title and an optional PascalCase icon.',
                    );
            } else if (mdxNode.name === 'Stats') {
                usedComponents.add('Stats');
                const attributes = mdxNode.attributes ?? [];
                const children = mdxNode.children ?? [];
                const stats = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'Stat',
                );
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const layout = value('layout');
                const variant = value('variant');
                const color = value('color');
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['layout', 'variant', 'color'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (layout !== undefined &&
                        (typeof layout !== 'string' ||
                            !['horizontal', 'vertical'].includes(layout))) ||
                    (variant !== undefined &&
                        (typeof variant !== 'string' ||
                            !['box', 'plain'].includes(variant))) ||
                    (color !== undefined &&
                        (typeof color !== 'string' ||
                            (!isHexColor(color) &&
                                ![
                                    'primary',
                                    'secondary',
                                    'accent',
                                    'neutral',
                                    'info',
                                    'success',
                                    'warning',
                                    'error',
                                ].includes(color)))) ||
                    stats.length < 1 ||
                    stats.length > 6 ||
                    children.some(
                        (child) =>
                            !stats.includes(child) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Stats accepts optional layout (horizontal or vertical), variant (box or plain) and a semantic or hex color, and requires 1 to 6 direct Stat children.',
                    );
                stats.forEach((stat) => validatedStats.add(stat));
            } else if (mdxNode.name === 'Stat') {
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const text = (name: string) => {
                    const entry = value(name);
                    return typeof entry === 'string' && entry.trim() !== '';
                };
                const icon = value('icon');
                if (
                    !validatedStats.has(mdxNode) ||
                    !text('title') ||
                    !text('value') ||
                    (value('description') !== undefined &&
                        !text('description')) ||
                    (mdxNode.children ?? []).some(
                        (child) =>
                            !(child.type === 'text' && !child.value?.trim()),
                    ) ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['title', 'value', 'description', 'icon'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (icon !== undefined &&
                        (typeof icon !== 'string' ||
                            !/^[A-Z][A-Za-z0-9]*$/.test(icon)))
                )
                    fail(
                        contentRoot,
                        path,
                        'Stat must be a direct child of Stats without content, with non-empty string title and value, an optional non-empty description and an optional PascalCase icon.',
                    );
            } else if (mdxNode.name === 'Timeline') {
                usedComponents.add('Timeline');
                const attributes = mdxNode.attributes ?? [];
                const children = mdxNode.children ?? [];
                const items = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'TimelineItem',
                );
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const layout = value('layout');
                const variant = value('variant');
                const color = value('color');
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['layout', 'variant', 'color'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (layout !== undefined &&
                        (typeof layout !== 'string' ||
                            !['compact', 'alternate'].includes(layout))) ||
                    (variant !== undefined &&
                        (typeof variant !== 'string' ||
                            !['plain', 'box'].includes(variant))) ||
                    (color !== undefined &&
                        (typeof color !== 'string' ||
                            (!isHexColor(color) &&
                                ![
                                    'primary',
                                    'secondary',
                                    'accent',
                                    'neutral',
                                    'info',
                                    'success',
                                    'warning',
                                    'error',
                                ].includes(color)))) ||
                    items.length < 2 ||
                    items.length > 12 ||
                    children.some(
                        (child) =>
                            !items.includes(child) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Timeline accepts optional layout (compact or alternate), variant (plain or box) and a semantic or hex color, and requires 2 to 12 direct TimelineItem children.',
                    );
                items.forEach((item) => validatedTimelineItems.add(item));
            } else if (mdxNode.name === 'TimelineItem') {
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const text = (name: string) => {
                    const entry = value(name);
                    return typeof entry === 'string' && entry.trim() !== '';
                };
                const icon = value('icon');
                if (
                    !validatedTimelineItems.has(mdxNode) ||
                    !text('date') ||
                    !text('title') ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['date', 'title', 'icon'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (icon !== undefined &&
                        (typeof icon !== 'string' ||
                            !/^[A-Z][A-Za-z0-9]*$/.test(icon)))
                )
                    fail(
                        contentRoot,
                        path,
                        'TimelineItem must be a direct child of Timeline with non-empty string date and title and an optional PascalCase icon.',
                    );
            } else if (
                mdxNode.name === 'Avatar' ||
                mdxNode.name === 'TeamMember'
            ) {
                const component = mdxNode.name;
                usedComponents.add(component);
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const text = (name: string) => {
                    const entry = value(name);
                    return typeof entry === 'string' && entry.trim() !== '';
                };
                const oneOf = (name: string, values: readonly string[]) => {
                    const entry = value(name);
                    return (
                        entry === undefined ||
                        (typeof entry === 'string' && values.includes(entry))
                    );
                };
                const image = value('image');
                const color = value('color');
                const decorative = attributes.find(
                    (attribute) => attribute.name === 'decorative',
                );
                const heading = value('headingLevel');
                const allowed =
                    component === 'Avatar'
                        ? [
                              'name',
                              'image',
                              'size',
                              'shape',
                              'color',
                              'decorative',
                          ]
                        : [
                              'name',
                              'role',
                              'image',
                              'layout',
                              'variant',
                              'color',
                              'headingLevel',
                          ];
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !allowed.includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    !text('name') ||
                    (component === 'TeamMember' && !text('role')) ||
                    (image !== undefined &&
                        !(
                            image !== null &&
                            typeof image === 'object' &&
                            localImageImports.has(image.value ?? '')
                        )) ||
                    !oneOf('size', ['sm', 'md', 'lg', 'xl']) ||
                    !oneOf('shape', ['circle', 'rounded']) ||
                    !oneOf('layout', ['vertical', 'horizontal']) ||
                    !oneOf('variant', ['box', 'plain']) ||
                    (color !== undefined &&
                        (typeof color !== 'string' ||
                            (!isHexColor(color) &&
                                ![
                                    'primary',
                                    'secondary',
                                    'accent',
                                    'neutral',
                                    'info',
                                    'success',
                                    'warning',
                                    'error',
                                ].includes(color)))) ||
                    (decorative &&
                        !(
                            decorative.value === null ||
                            (typeof decorative.value === 'object' &&
                                ['true', 'false'].includes(
                                    decorative.value?.value ?? '',
                                ))
                        )) ||
                    (heading !== undefined &&
                        !(
                            heading !== null &&
                            typeof heading === 'object' &&
                            ['2', '3', '4', '5', '6'].includes(
                                heading.value ?? '',
                            )
                        )) ||
                    (component === 'Avatar' &&
                        (mdxNode.children ?? []).some(
                            (child) =>
                                !(
                                    child.type === 'text' &&
                                    !child.value?.trim()
                                ),
                        ))
                )
                    fail(
                        contentRoot,
                        path,
                        component === 'Avatar'
                            ? 'Avatar requires a non-empty name and accepts an imported local image, size (sm, md, lg or xl), shape (circle or rounded), a semantic or hex color and boolean decorative; it takes no content.'
                            : 'TeamMember requires non-empty name and role and accepts an imported local image, layout (vertical or horizontal), variant (box or plain), a semantic or hex color and a numeric headingLevel from 2 to 6.',
                    );
            } else if (mdxNode.name === 'Pricing') {
                usedComponents.add('Pricing');
                const attributes = mdxNode.attributes ?? [];
                const children = mdxNode.children ?? [];
                const plans = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'PricingPlan',
                );
                const color = attributes.find(
                    (attribute) => attribute.name === 'color',
                )?.value;
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            attribute.name !== 'color',
                    ) ||
                    attributes.length > 1 ||
                    (color !== undefined &&
                        (typeof color !== 'string' ||
                            (!isHexColor(color) &&
                                ![
                                    'primary',
                                    'secondary',
                                    'accent',
                                    'neutral',
                                    'info',
                                    'success',
                                    'warning',
                                    'error',
                                ].includes(color)))) ||
                    plans.length < 1 ||
                    plans.length > 4 ||
                    children.some(
                        (child) =>
                            !plans.includes(child) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Pricing accepts an optional semantic or hex color and requires 1 to 4 direct PricingPlan children.',
                    );
                plans.forEach((plan) => validatedPricingPlans.add(plan));
            } else if (mdxNode.name === 'PricingPlan') {
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const optionalText = (name: string) => {
                    const entry = value(name);
                    return (
                        entry === undefined ||
                        (typeof entry === 'string' && entry.trim() !== '')
                    );
                };
                const featured = attributes.find(
                    (attribute) => attribute.name === 'featured',
                );
                const headingLevel = value('headingLevel');
                const level =
                    headingLevel !== null &&
                    typeof headingLevel === 'object' &&
                    typeof headingLevel?.value === 'string'
                        ? Number(headingLevel.value)
                        : undefined;
                if (
                    !validatedPricingPlans.has(mdxNode) ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'name',
                                'price',
                                'period',
                                'description',
                                'featured',
                                'badge',
                                'actionLabel',
                                'actionHref',
                                'headingLevel',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    typeof value('name') !== 'string' ||
                    !String(value('name')).trim() ||
                    typeof value('price') !== 'string' ||
                    !String(value('price')).trim() ||
                    !optionalText('period') ||
                    !optionalText('description') ||
                    !optionalText('badge') ||
                    !optionalText('actionLabel') ||
                    !optionalText('actionHref') ||
                    (value('actionLabel') === undefined) !==
                        (value('actionHref') === undefined) ||
                    (typeof value('actionHref') === 'string' &&
                        /^(?:javascript:|data:|\/\/)/i.test(
                            String(value('actionHref')),
                        )) ||
                    (featured !== undefined && featured.value !== null) ||
                    (headingLevel !== undefined &&
                        (level === undefined ||
                            ![2, 3, 4, 5, 6].includes(level))) ||
                    !(mdxNode.children ?? []).some(
                        (child) =>
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'PricingPlan must be a direct child of Pricing with non-empty name and price strings and the included services as content; it accepts non-empty period, description and badge, a bare featured flag, actionLabel and actionHref together, and headingLevel 2 to 6.',
                    );
            } else if (mdxNode.name === 'Mockup') {
                usedComponents.add('Mockup');
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const type = value('type') ?? 'browser';
                const image = value('image');
                const imageAlt = value('imageAlt');
                const url = value('url');
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['type', 'image', 'imageAlt', 'url'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    typeof type !== 'string' ||
                    !['browser', 'phone', 'window'].includes(type) ||
                    !(
                        image !== null &&
                        typeof image === 'object' &&
                        localImageImports.has(image?.value ?? '')
                    ) ||
                    typeof imageAlt !== 'string' ||
                    !imageAlt.trim() ||
                    (url !== undefined &&
                        (type !== 'browser' ||
                            typeof url !== 'string' ||
                            !url.trim())) ||
                    (mdxNode.children ?? []).some(
                        (child) =>
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Mockup requires an imported local image and a non-empty imageAlt; type is browser, phone or window, url is non-empty text for browser mockups only, and Mockup takes no content.',
                    );
            } else if (mdxNode.name === 'Testimonial') {
                usedComponents.add('Testimonial');
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const name = value('name');
                const role = value('role');
                const image = value('image');
                const layout = value('layout');
                const color = value('color');
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'name',
                                'role',
                                'image',
                                'layout',
                                'color',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    typeof name !== 'string' ||
                    !name.trim() ||
                    (role !== undefined &&
                        (typeof role !== 'string' || !role.trim())) ||
                    (image !== undefined &&
                        !(
                            image !== null &&
                            typeof image === 'object' &&
                            localImageImports.has(image.value ?? '')
                        )) ||
                    (layout !== undefined &&
                        (typeof layout !== 'string' ||
                            !['card', 'featured'].includes(layout))) ||
                    (color !== undefined &&
                        (typeof color !== 'string' ||
                            (!isHexColor(color) &&
                                ![
                                    'primary',
                                    'secondary',
                                    'accent',
                                    'neutral',
                                    'info',
                                    'success',
                                    'warning',
                                    'error',
                                ].includes(color)))) ||
                    !(mdxNode.children ?? []).some(
                        (child) =>
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Testimonial requires a non-empty name and the quote as content; it accepts a non-empty role, an imported local image, layout (card or featured) and a semantic or hex color.',
                    );
            } else if (mdxNode.name === 'Feature') {
                usedComponents.add('Feature');
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const icon = value('icon');
                const title = value('title');
                const layout = value('layout');
                const iconSize = value('iconSize');
                const variant = value('variant');
                const color = value('color');
                const backgroundColor = value('backgroundColor');
                const heading = value('headingLevel');
                const href = value('href');
                const linkLabel = value('linkLabel');
                const headingValue =
                    heading !== null && typeof heading === 'object'
                        ? heading.value
                        : undefined;
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'icon',
                                'title',
                                'layout',
                                'iconSize',
                                'variant',
                                'color',
                                'backgroundColor',
                                'headingLevel',
                                'href',
                                'linkLabel',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (href === undefined) !== (linkLabel === undefined) ||
                    (href !== undefined &&
                        (typeof href !== 'string' ||
                            !href.trim() ||
                            /^(?:javascript:|data:|\/\/)/i.test(href))) ||
                    (linkLabel !== undefined &&
                        (typeof linkLabel !== 'string' || !linkLabel.trim())) ||
                    typeof icon !== 'string' ||
                    !/^[A-Z][A-Za-z0-9]*$/.test(icon) ||
                    typeof title !== 'string' ||
                    !title.trim() ||
                    (backgroundColor !== undefined &&
                        !isHexColor(backgroundColor)) ||
                    (iconSize !== undefined &&
                        (typeof iconSize !== 'string' ||
                            !['xs', 'sm', 'md', 'lg', 'xl'].includes(
                                iconSize,
                            ))) ||
                    (layout !== undefined &&
                        (typeof layout !== 'string' ||
                            !['horizontal', 'vertical', 'card'].includes(
                                layout,
                            ))) ||
                    (variant !== undefined &&
                        !['soft', 'solid', 'plain'].includes(
                            String(variant),
                        )) ||
                    (color !== undefined &&
                        ![
                            'primary',
                            'secondary',
                            'accent',
                            'neutral',
                            'info',
                            'success',
                            'warning',
                            'error',
                        ].includes(String(color)) &&
                        !isHexColor(color)) ||
                    (heading !== undefined &&
                        !['2', '3', '4', '5', '6'].includes(headingValue ?? ''))
                )
                    fail(
                        contentRoot,
                        path,
                        'Feature requires a canonical PascalCase icon and non-empty title; layout is horizontal, vertical, or card, iconSize is xs, sm, md, lg, or xl, variant is soft, solid, or plain, color is a semantic theme color or valid CSS hex color, headingLevel is a numeric literal from 2 to 6, and href and linkLabel are non-empty strings given together',
                    );
            } else if (mdxNode.name === 'Icon') {
                usedComponents.add('Icon');
                const attributes = mdxNode.attributes ?? [];
                const name = attributes.find(
                    (attribute) => attribute.name === 'name',
                );
                const label = attributes.find(
                    (attribute) => attribute.name === 'label',
                );
                const color = attributes.find(
                    (attribute) => attribute.name === 'color',
                );
                const background = attributes.find(
                    (attribute) => attribute.name === 'background',
                );
                const numbersValid = attributes
                    .filter((attribute) =>
                        ['size', 'strokeWidth'].includes(attribute.name ?? ''),
                    )
                    .every((attribute) => {
                        const value = attribute.value;
                        return (
                            value !== null &&
                            typeof value === 'object' &&
                            /^\d+(?:\.\d+)?$/.test(value.value ?? '') &&
                            Number(value.value) > 0 &&
                            Number.isFinite(Number(value.value))
                        );
                    });
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'name',
                                'size',
                                'strokeWidth',
                                'color',
                                'background',
                                'label',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    typeof name?.value !== 'string' ||
                    !/^[A-Z][A-Za-z0-9]*$/.test(name.value) ||
                    (label &&
                        (typeof label.value !== 'string' ||
                            !label.value.trim())) ||
                    (color &&
                        !isHexColor(color.value) &&
                        ![
                            'inherit',
                            'primary',
                            'secondary',
                            'accent',
                            'info',
                            'success',
                            'warning',
                            'error',
                        ].includes(String(color.value))) ||
                    (background &&
                        !isHexColor(background.value) &&
                        ![
                            'primary',
                            'secondary',
                            'accent',
                            'neutral',
                            'info',
                            'success',
                            'warning',
                            'error',
                        ].includes(String(background.value))) ||
                    !numbersValid ||
                    (mdxNode.children ?? []).some(
                        (child) => child.type !== 'text' || child.value?.trim(),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'Icon requires a canonical PascalCase name; optional size and strokeWidth are positive numeric literals, color is inherit, a semantic theme color or a hex color, background is a semantic theme color or a hex color, label is non-empty, and children are not allowed',
                    );
            } else if (mdxNode.name === 'ContentTable') {
                usedComponents.add('ContentTable');
                const attributes = mdxNode.attributes ?? [];
                const caption = attributes.find(
                    (attribute) => attribute.name === 'caption',
                );
                const variant = attributes.find(
                    (attribute) => attribute.name === 'variant',
                );
                const density = attributes.find(
                    (attribute) => attribute.name === 'density',
                );
                const wide = attributes.find(
                    (attribute) => attribute.name === 'wide',
                );
                const highlight = attributes.find(
                    (attribute) => attribute.name === 'highlight',
                );
                const highlightValue = highlight?.value;
                const rowNumber = Number(
                    highlightValue && typeof highlightValue === 'object'
                        ? highlightValue.value
                        : undefined,
                );
                const children = (mdxNode.children ?? []).filter(
                    (child) => !(child.type === 'text' && !child.value?.trim()),
                );
                const table = children[0];
                const rowCount = (table?.children?.length ?? 1) - 1;
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'caption',
                                'variant',
                                'density',
                                'wide',
                                'highlight',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    typeof caption?.value !== 'string' ||
                    !caption.value.trim() ||
                    (variant &&
                        !['plain', 'striped'].includes(
                            String(variant.value),
                        )) ||
                    (density &&
                        !['comfortable', 'compact'].includes(
                            String(density.value),
                        )) ||
                    (wide && wide.value !== null) ||
                    children.length !== 1 ||
                    table?.type !== 'table' ||
                    (highlight &&
                        (!Number.isInteger(rowNumber) ||
                            rowNumber < 1 ||
                            rowNumber > rowCount))
                )
                    fail(
                        contentRoot,
                        path,
                        'ContentTable requires a caption and exactly one Markdown table; variant is plain or striped, density is comfortable or compact, wide is a boolean flag, and highlight must be an existing body row number',
                    );
            } else if (mdxNode.name === 'FoundationSample') {
                usedComponents.add('FoundationSample');
                const attributes = mdxNode.attributes ?? [];
                const kind = attributes[0];
                if (
                    attributes.length !== 1 ||
                    kind?.type !== 'mdxJsxAttribute' ||
                    kind.name !== 'kind' ||
                    typeof kind.value !== 'string' ||
                    ![
                        'colors',
                        'type',
                        'spacing',
                        'radius',
                        'shadow',
                        'focus',
                    ].includes(kind.value) ||
                    mdxNode.children?.length
                )
                    fail(
                        contentRoot,
                        path,
                        'FoundationSample accepts exactly one kind: colors, type, spacing, radius, shadow, or focus, and no children',
                    );
            } else if (mdxNode.name === 'Tabs') {
                usedComponents.add('Tabs');
                const attributes = mdxNode.attributes ?? [];
                const label = attributes.find(
                    (attribute) => attribute.name === 'label',
                );
                const variant = attributes.find(
                    (attribute) => attribute.name === 'variant',
                );
                const initial = attributes.find(
                    (attribute) => attribute.name === 'initial',
                );
                const surface = attributes.find(
                    (attribute) => attribute.name === 'surface',
                );
                const initialValue = initial?.value;
                const initialNumber = initial
                    ? Number(
                          initialValue && typeof initialValue === 'object'
                              ? initialValue.value
                              : undefined,
                      )
                    : 1;
                const children = mdxNode.children ?? [];
                const tabs = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'Tab',
                );
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'label',
                                'variant',
                                'initial',
                                'surface',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    typeof label?.value !== 'string' ||
                    !label.value.trim() ||
                    (variant &&
                        !['border', 'box', 'lift'].includes(
                            String(variant.value),
                        )) ||
                    (surface &&
                        !['box', 'inherit'].includes(String(surface.value))) ||
                    tabs.length < 1 ||
                    children.some(
                        (child) =>
                            !(
                                child.type === 'mdxJsxFlowElement' &&
                                child.name === 'Tab'
                            ) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    ) ||
                    !Number.isInteger(initialNumber) ||
                    initialNumber < 1 ||
                    initialNumber > tabs.length
                )
                    fail(
                        contentRoot,
                        path,
                        'Tabs requires a non-empty label, direct Tab children, optional variant border, box, or lift, optional surface box or inherit, and an initial index from 1 to the number of tabs',
                    );
                tabs.forEach((tab) => validatedTabs.add(tab));
            } else if (mdxNode.name === 'Tab') {
                const attributes = mdxNode.attributes ?? [];
                const title = attributes[0];
                if (
                    !validatedTabs.has(mdxNode) ||
                    attributes.length !== 1 ||
                    title?.type !== 'mdxJsxAttribute' ||
                    title.name !== 'title' ||
                    typeof title.value !== 'string' ||
                    !title.value.trim()
                )
                    fail(
                        contentRoot,
                        path,
                        'Tab must be a direct child of Tabs and accepts exactly one non-empty title',
                    );
            } else if (mdxNode.name === 'SelectPanels') {
                usedComponents.add('SelectPanels');
                const attributes = mdxNode.attributes ?? [];
                const label = attributes.find(({ name }) => name === 'label');
                const initial = attributes.find(
                    ({ name }) => name === 'initial',
                );
                const control = attributes.find(
                    ({ name }) => name === 'control',
                );
                const attribute = (name: string) =>
                    attributes.find((item) => item.name === name);
                const isIcon = (name: string) => {
                    const value = attribute(name)?.value;
                    return (
                        value === undefined ||
                        (typeof value === 'string' &&
                            /^[A-Z][A-Za-z0-9]*$/.test(value))
                    );
                };
                const isText = (name: string) => {
                    const value = attribute(name)?.value;
                    return (
                        value === undefined ||
                        (typeof value === 'string' && value.trim() !== '')
                    );
                };
                const children = (mdxNode.children ?? []).filter(
                    (child) => child.type !== 'text' || child.value?.trim(),
                );
                const values = children.map((child) => {
                    const value = child.attributes?.find(
                        ({ name }) => name === 'value',
                    )?.value;
                    return typeof value === 'string' ? value.trim() : '';
                });
                if (
                    mdxNode.type !== 'mdxJsxFlowElement' ||
                    attributes.some(
                        ({ name, type }) =>
                            type !== 'mdxJsxAttribute' ||
                            ![
                                'label',
                                'initial',
                                'control',
                                'labelIcon',
                                'framed',
                                'panelTitle',
                                'panelTitleIcon',
                                'copy',
                                'copyHint',
                                'toggle',
                                'toggleOff',
                            ].includes(name ?? ''),
                    ) ||
                    !isText('toggle') ||
                    !isText('toggleOff') ||
                    (attribute('toggleOff') !== undefined &&
                        attribute('toggle') === undefined) ||
                    children.some((child) => {
                        const variants = (child.children ?? []).filter(
                            (item) =>
                                item.type === 'mdxJsxFlowElement' &&
                                item.name === 'SelectPanelVariant',
                        );
                        if (attribute('toggle') === undefined)
                            return variants.length > 0;
                        const content = (child.children ?? []).filter(
                            (item) =>
                                item.type !== 'text' || item.value?.trim(),
                        );
                        return (
                            variants.length !== 2 ||
                            content.length !== variants.length
                        );
                    }) ||
                    (attribute('framed') !== undefined &&
                        attribute('framed')?.value !== null) ||
                    !isIcon('labelIcon') ||
                    !isIcon('panelTitleIcon') ||
                    !isText('panelTitle') ||
                    !isText('copy') ||
                    !isText('copyHint') ||
                    (attribute('panelTitleIcon') !== undefined &&
                        attribute('panelTitle') === undefined) ||
                    (attribute('copyHint') !== undefined &&
                        attribute('copy') === undefined) ||
                    (control !== undefined &&
                        control.value !== 'select' &&
                        control.value !== 'buttons') ||
                    new Set(attributes.map(({ name }) => name)).size !==
                        attributes.length ||
                    typeof label?.value !== 'string' ||
                    !label.value.trim() ||
                    children.length === 0 ||
                    children.some(
                        (child) =>
                            child.type !== 'mdxJsxFlowElement' ||
                            child.name !== 'SelectPanel',
                    ) ||
                    values.some((value) => !value) ||
                    new Set(values).size !== values.length ||
                    (initial &&
                        (typeof initial.value !== 'string' ||
                            !values.includes(initial.value.trim())))
                )
                    fail(
                        contentRoot,
                        path,
                        'SelectPanels requires a non-empty label, direct SelectPanel children with unique values, an optional initial value matching one panel, an optional control of select or buttons, optional PascalCase labelIcon and panelTitleIcon, a framed flag, non-empty panelTitle, copy, copyHint, toggle and toggleOff text (panelTitleIcon needs panelTitle, copyHint needs copy, toggleOff needs toggle), and with toggle exactly two SelectPanelVariant children in every panel',
                    );
                children.forEach((child) => {
                    validatedSelectPanels.add(child);
                    if (attribute('toggle') !== undefined)
                        for (const item of child.children ?? [])
                            if (item.name === 'SelectPanelVariant')
                                validatedSelectPanelVariants.add(item);
                });
            } else if (mdxNode.name === 'SelectPanelVariant') {
                const attributes = mdxNode.attributes ?? [];
                if (
                    !validatedSelectPanelVariants.has(mdxNode) ||
                    attributes.length !== 1 ||
                    attributes[0].type !== 'mdxJsxAttribute' ||
                    attributes[0].name !== 'label' ||
                    typeof attributes[0].value !== 'string' ||
                    !attributes[0].value.trim()
                )
                    fail(
                        contentRoot,
                        path,
                        'SelectPanelVariant must be one of exactly two direct children of a SelectPanel in a SelectPanels group with toggle, and accepts exactly one non-empty label',
                    );
            } else if (mdxNode.name === 'SelectPanel') {
                const attributes = mdxNode.attributes ?? [];
                const textAttributes = attributes.filter(
                    ({ name }) => name !== 'frameless' && name !== 'icon',
                );
                const icon = attributes.filter(({ name }) => name === 'icon');
                const frameless = attributes.filter(
                    ({ name }) => name === 'frameless',
                );
                if (
                    !validatedSelectPanels.has(mdxNode) ||
                    textAttributes.length !== 2 ||
                    !textAttributes.some(({ name }) => name === 'label') ||
                    !textAttributes.some(({ name }) => name === 'value') ||
                    textAttributes.some(
                        ({ type, value }) =>
                            type !== 'mdxJsxAttribute' ||
                            typeof value !== 'string' ||
                            !value.trim(),
                    ) ||
                    icon.length > 1 ||
                    icon.some(
                        ({ type, value }) =>
                            type !== 'mdxJsxAttribute' ||
                            typeof value !== 'string' ||
                            !/^[A-Z][A-Za-z0-9]*$/.test(value),
                    ) ||
                    frameless.length > 1 ||
                    frameless.some(
                        ({ type, value }) =>
                            type !== 'mdxJsxAttribute' || value !== null,
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'SelectPanel must be a direct child of SelectPanels and accepts exactly one non-empty value and label, an optional PascalCase Lucide icon, and an optional frameless flag',
                    );
            } else if (mdxNode.name === 'Columns') {
                usedComponents.add('Columns');
                const attributes = mdxNode.attributes ?? [];
                const divider = attributes.find(
                    (attribute) => attribute.name === 'divider',
                );
                const dividerColor = attributes.find(
                    (attribute) => attribute.name === 'dividerColor',
                );
                const dividerValue = divider?.value;
                const separator = attributes.find(
                    (attribute) => attribute.name === 'separator',
                );
                const separatorAlign = attributes.find(
                    (attribute) => attribute.name === 'separatorAlign',
                );
                const invalidGap = attributes
                    .filter((attribute) =>
                        [
                            'gap',
                            'gapMobile',
                            'dividerGap',
                            'dividerGapMobile',
                        ].includes(attribute.name ?? ''),
                    )
                    .some((attribute) => {
                        const value = attribute.value;
                        return (
                            typeof value !== 'string' ||
                            !['xs', 'sm', 'md', 'lg', 'xl'].includes(value)
                        );
                    });
                const columns = (mdxNode.children ?? []).filter(
                    (child) => child.type === 'mdxJsxFlowElement',
                );
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'divider',
                                'gap',
                                'gapMobile',
                                'separator',
                                'separatorAlign',
                                'dividerColor',
                                'dividerGap',
                                'dividerGapMobile',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (divider !== undefined &&
                        dividerValue !== null &&
                        !(
                            typeof dividerValue === 'object' &&
                            ['true', 'false'].includes(
                                dividerValue.value?.trim() ?? '',
                            )
                        )) ||
                    (dividerColor !== undefined &&
                        !isHexColor(dividerColor.value)) ||
                    (separator !== undefined &&
                        (typeof separator.value !== 'string' ||
                            !/^[A-Z][A-Za-z0-9]*$/.test(separator.value))) ||
                    (separatorAlign !== undefined &&
                        (typeof separatorAlign.value !== 'string' ||
                            !['centered', 'top'].includes(
                                separatorAlign.value,
                            ))) ||
                    invalidGap ||
                    columns.length < 1 ||
                    columns.some((column) => column.name !== 'Column')
                )
                    fail(
                        contentRoot,
                        path,
                        'Columns must contain at least one direct Column component; optional divider must be boolean, separator must be a canonical PascalCase Lucide name, separatorAlign must be centered or top, dividerColor must be a CSS hex color, and gap, gapMobile, dividerGap, and dividerGapMobile must be xs, sm, md, lg, or xl',
                    );
                columns.forEach((column) => {
                    validatedColumns.add(column);
                    if ((column.attributes?.length ?? 0) === 0) return;
                    const span = column.attributes?.find(
                        (attribute) =>
                            attribute.type === 'mdxJsxAttribute' &&
                            attribute.name === 'span',
                    );
                    const spanValue = span?.value;
                    const value =
                        spanValue !== null && typeof spanValue === 'object'
                            ? spanValue.value
                            : undefined;
                    const numericValue = Number(value);
                    if (
                        column.attributes?.length !== 1 ||
                        !Number.isInteger(numericValue) ||
                        numericValue < 1 ||
                        numericValue > 12
                    )
                        fail(
                            contentRoot,
                            path,
                            'Column accepts no props for span 12 or exactly one numeric span prop from 1 to 12',
                        );
                });
            } else if (mdxNode.name === 'Column') {
                if (!validatedColumns.has(mdxNode))
                    fail(
                        contentRoot,
                        path,
                        'Column must be a direct child of Columns',
                    );
            } else if (mdxNode.name === 'Alert') {
                usedComponents.add('Alert');
                const attributes = mdxNode.attributes ?? [];
                const variant = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'variant',
                );
                const style = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'style',
                );
                const variantValue = variant?.value;
                const styleValue = style?.value;
                const spacing = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'spacing',
                );
                const spacingValue = spacing?.value;
                if (
                    attributes.length > 3 ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            (attribute.name !== 'variant' &&
                                attribute.name !== 'style' &&
                                attribute.name !== 'spacing'),
                    ) ||
                    (variantValue !== undefined &&
                        variantValue !== 'info' &&
                        variantValue !== 'success' &&
                        variantValue !== 'warning' &&
                        variantValue !== 'error') ||
                    (styleValue !== undefined &&
                        styleValue !== 'normal' &&
                        styleValue !== 'soft' &&
                        styleValue !== 'outline' &&
                        styleValue !== 'dash') ||
                    (spacingValue !== undefined &&
                        spacingValue !== 'small' &&
                        spacingValue !== 'default' &&
                        spacingValue !== 'big')
                )
                    fail(
                        contentRoot,
                        path,
                        'Alert accepts optional variant (info, success, warning, error), style (normal, soft, outline, dash), and spacing (small, default, big) props',
                    );
            } else if (mdxNode.name === 'Button') {
                usedComponents.add('Button');
                const attributes = mdxNode.attributes ?? [];
                const variant = attributes.find(
                    (attribute) => attribute.name === 'variant',
                );
                const style = attributes.find(
                    (attribute) => attribute.name === 'style',
                );
                const size = attributes.find(
                    (attribute) => attribute.name === 'size',
                );
                const href = attributes.find(
                    (attribute) => attribute.name === 'href',
                );
                const type = attributes.find(
                    (attribute) => attribute.name === 'type',
                );
                const disabled = attributes.find(
                    (attribute) => attribute.name === 'disabled',
                );
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'variant',
                                'style',
                                'size',
                                'href',
                                'type',
                                'disabled',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (variant &&
                        ![
                            'primary',
                            'secondary',
                            'accent',
                            'neutral',
                            'info',
                            'success',
                            'warning',
                            'error',
                        ].includes(String(variant.value))) ||
                    (style &&
                        !['solid', 'outline', 'soft', 'ghost', 'link'].includes(
                            String(style.value),
                        )) ||
                    (size &&
                        !['xs', 'sm', 'md', 'lg', 'xl'].includes(
                            String(size.value),
                        )) ||
                    (href &&
                        (typeof href.value !== 'string' ||
                            !href.value.trim() ||
                            /^(?:javascript:|data:|\/\/)/i.test(href.value))) ||
                    (type &&
                        !['button', 'submit', 'reset'].includes(
                            String(type.value),
                        )) ||
                    (disabled && disabled.value !== null) ||
                    (href && (type || disabled))
                )
                    fail(
                        contentRoot,
                        path,
                        'Button accepts optional variant, style, size, href, type, and disabled props; links cannot also have type or disabled',
                    );
            } else if (mdxNode.name === 'Badge') {
                usedComponents.add('Badge');
                const attributes = mdxNode.attributes ?? [];
                const variant = attributes.find(
                    (attribute) => attribute.name === 'variant',
                );
                const style = attributes.find(
                    (attribute) => attribute.name === 'style',
                );
                const size = attributes.find(
                    (attribute) => attribute.name === 'size',
                );
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['variant', 'style', 'size'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (variant &&
                        !badgeVariants.some(
                            (option) => option === variant.value,
                        )) ||
                    (style &&
                        !badgeStyles.some(
                            (option) => option === style.value,
                        )) ||
                    (size &&
                        !badgeSizes.some((option) => option === size.value))
                )
                    fail(
                        contentRoot,
                        path,
                        'Badge accepts optional variant, style (solid, outline, soft, dash), and size props',
                    );
            } else if (mdxNode.name === 'ColorSwatch') {
                usedComponents.add('ColorSwatch');
                const attributes = mdxNode.attributes ?? [];
                const color = attributes.find(
                    (attribute) => attribute.name === 'color',
                );
                const label = attributes.find(
                    (attribute) => attribute.name === 'label',
                );
                const fill = attributes.find(
                    (attribute) => attribute.name === 'fill',
                );
                const hideValue = attributes.find(
                    (attribute) => attribute.name === 'hideValue',
                );
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['color', 'label', 'fill', 'hideValue'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    typeof color?.value !== 'string' ||
                    !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color.value) ||
                    (label &&
                        (typeof label.value !== 'string' ||
                            !label.value.trim())) ||
                    (fill && fill.value !== null) ||
                    (hideValue && hideValue.value !== null) ||
                    (fill && hideValue && !label) ||
                    (mdxNode.children?.length ?? 0) > 0
                )
                    fail(
                        contentRoot,
                        path,
                        'ColorSwatch requires an opaque hex color such as color="#134b70"; label is optional non-empty text, fill and hideValue are boolean flags, and fill with hideValue needs a label. It has no children: write <ColorSwatch color="#134b70" />',
                    );
            } else if (mdxNode.name === 'CallToAction') {
                usedComponents.add('CallToAction');
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const text = (name: string) => {
                    const entry = value(name);
                    return typeof entry === 'string' && entry.trim() !== '';
                };
                const target = (name: string) =>
                    text(name) &&
                    !/^(?:javascript:|data:|\/\/)/i.test(String(value(name)));
                const tone = value('tone');
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'href',
                                'label',
                                'secondaryHref',
                                'secondaryLabel',
                                'tone',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    !target('href') ||
                    !text('label') ||
                    (value('secondaryHref') === undefined) !==
                        (value('secondaryLabel') === undefined) ||
                    (value('secondaryHref') !== undefined &&
                        (!target('secondaryHref') ||
                            !text('secondaryLabel'))) ||
                    (tone !== undefined &&
                        (typeof tone !== 'string' ||
                            !['brand', 'muted'].includes(tone))) ||
                    !(mdxNode.children ?? []).some(
                        (child) =>
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'CallToAction requires non-empty href and label for the main button and the heading and text as content; it accepts secondaryHref and secondaryLabel together for a second button and tone="brand" or tone="muted".',
                    );
            } else if (mdxNode.name === 'LogoStrip') {
                usedComponents.add('LogoStrip');
                const attributes = mdxNode.attributes ?? [];
                const children = mdxNode.children ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const size = value('size');
                const grayscale = value('grayscale');
                const items = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'LogoStripItem',
                );
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['size', 'grayscale'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    (size !== undefined &&
                        (typeof size !== 'string' ||
                            !['sm', 'md', 'lg'].includes(size))) ||
                    (grayscale !== undefined &&
                        grayscale !== null &&
                        !(
                            typeof grayscale === 'object' &&
                            ['true', 'false'].includes(String(grayscale.value))
                        )) ||
                    items.length === 0 ||
                    children.some(
                        (child) =>
                            !items.includes(child) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'LogoStrip accepts size="sm", "md" or "lg" and grayscale; its only children are one or more LogoStripItem entries.',
                    );
                items.forEach((item) => validatedLogoItems.add(item));
            } else if (mdxNode.name === 'LogoStripItem') {
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const image = value('image');
                const name = value('name');
                const href = value('href');
                if (
                    !validatedLogoItems.has(mdxNode) ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['image', 'name', 'href'].includes(
                                attribute.name ?? '',
                            ),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    !(
                        image !== null &&
                        typeof image === 'object' &&
                        localImageImports.has(image?.value ?? '')
                    ) ||
                    typeof name !== 'string' ||
                    !name.trim() ||
                    (href !== undefined &&
                        (typeof href !== 'string' ||
                            !href.trim() ||
                            /^(?:javascript:|data:|\/\/)/i.test(href))) ||
                    (mdxNode.children?.length ?? 0) > 0
                )
                    fail(
                        contentRoot,
                        path,
                        'LogoStripItem must be a direct child of LogoStrip and requires an imported local image and a non-empty name (the alternative text); it accepts an optional href and has no children.',
                    );
            } else if (mdxNode.name === 'ContactCard') {
                usedComponents.add('ContactCard');
                const attributes = mdxNode.attributes ?? [];
                const children = mdxNode.children ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                const optionalText = (name: string) => {
                    const entry = value(name);
                    return (
                        entry === undefined ||
                        (typeof entry === 'string' && entry.trim() !== '')
                    );
                };
                const times = children.filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'OpeningTime',
                );
                const headingLevel = value('headingLevel');
                const level =
                    headingLevel !== null &&
                    typeof headingLevel === 'object' &&
                    typeof headingLevel?.value === 'string'
                        ? Number(headingLevel.value)
                        : undefined;
                const phone = value('phone');
                const email = value('email');
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'title',
                                'address',
                                'phone',
                                'email',
                                'note',
                                'headingLevel',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    typeof value('title') !== 'string' ||
                    !String(value('title')).trim() ||
                    !optionalText('address') ||
                    !optionalText('phone') ||
                    !optionalText('email') ||
                    !optionalText('note') ||
                    (typeof phone === 'string' &&
                        !/^\+?[0-9(][0-9 ()/-]*[0-9]$/.test(phone.trim())) ||
                    (typeof email === 'string' &&
                        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) ||
                    (headingLevel !== undefined &&
                        (level === undefined ||
                            ![2, 3, 4, 5, 6].includes(level))) ||
                    (value('note') !== undefined && times.length === 0) ||
                    (value('address') === undefined &&
                        phone === undefined &&
                        email === undefined &&
                        times.length === 0) ||
                    children.some(
                        (child) =>
                            !times.includes(child) &&
                            !(child.type === 'text' && !child.value?.trim()),
                    )
                )
                    fail(
                        contentRoot,
                        path,
                        'ContactCard requires a non-empty title and accepts address, phone (digits, spaces, (, ), / and -, optional leading +), email, note (only with opening times) and headingLevel={2} to {6}. Its only children are OpeningTime rows; it needs at least one detail or opening time.',
                    );
                times.forEach((time) => validatedOpeningTimes.add(time));
            } else if (mdxNode.name === 'OpeningTime') {
                const attributes = mdxNode.attributes ?? [];
                const value = (name: string) =>
                    attributes.find((attribute) => attribute.name === name)
                        ?.value;
                if (
                    !validatedOpeningTimes.has(mdxNode) ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            !['days', 'hours'].includes(attribute.name ?? ''),
                    ) ||
                    attributes.length !== 2 ||
                    typeof value('days') !== 'string' ||
                    !String(value('days')).trim() ||
                    typeof value('hours') !== 'string' ||
                    !String(value('hours')).trim() ||
                    (mdxNode.children?.length ?? 0) > 0
                )
                    fail(
                        contentRoot,
                        path,
                        'OpeningTime must be a direct child of ContactCard and requires non-empty days and hours, for example days="Monday to Friday" hours="9:00–17:00". It has no children.',
                    );
            } else if (mdxNode.name === 'EmbedConsent') {
                usedComponents.add('EmbedConsent');
                if (
                    (mdxNode.attributes?.length ?? 0) > 0 ||
                    (mdxNode.children?.length ?? 0) > 0
                )
                    fail(
                        contentRoot,
                        path,
                        'EmbedConsent has no props and no children: write <EmbedConsent />',
                    );
            } else if (mdxNode.name === 'PrivacyInfrastructure') {
                usedComponents.add('PrivacyInfrastructure');
                const attributes = mdxNode.attributes ?? [];
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            attribute.name !== 'part' ||
                            ![
                                'hosting',
                                'email-retention',
                                'log-size-limit',
                                'log-retention',
                                'matomo-host',
                            ].includes(String(attribute.value)),
                    ) ||
                    attributes.length > 1 ||
                    (mdxNode.children?.length ?? 0) > 0
                )
                    fail(
                        contentRoot,
                        path,
                        'PrivacyInfrastructure only accepts optional part="hosting|email-retention|log-size-limit|log-retention|matomo-host" and no children',
                    );
            } else if (mdxNode.name === 'LegalIdentity') {
                usedComponents.add('LegalIdentity');
                const attributes = mdxNode.attributes ?? [];
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            attribute.name !== 'part' ||
                            ![
                                'contact',
                                'name',
                                'email',
                                'phone',
                                'controller',
                            ].includes(String(attribute.value)),
                    ) ||
                    attributes.length > 1 ||
                    (mdxNode.children?.length ?? 0) > 0
                )
                    fail(
                        contentRoot,
                        path,
                        'LegalIdentity only accepts optional part="contact|name|email|phone|controller" and no children',
                    );
            } else if (mdxNode.name === 'Eyebrow') {
                usedComponents.add('Eyebrow');
                if (mdxNode.attributes?.length !== 0)
                    fail(contentRoot, path, 'Eyebrow does not accept props');
            } else if (mdxNode.name === 'ContentImage') {
                usedComponents.add('ContentImage');
                const attributes = mdxNode.attributes ?? [];
                const attributeNames = attributes.map(
                    (attribute) => attribute.name,
                );
                const src = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'src',
                );
                const alt = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'alt',
                );
                const width = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'width',
                );
                const height = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'height',
                );
                const fullWidth = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'fullWidth',
                );
                const shape = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'shape',
                );
                const border = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'border',
                );
                const zoom = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'zoom',
                );
                const srcValue = src?.value;
                const widthValue = width?.value;
                const heightValue = height?.value;
                const srcName =
                    srcValue !== null && typeof srcValue === 'object'
                        ? srcValue.value
                        : undefined;
                const widthNumber = Number(
                    widthValue !== null && typeof widthValue === 'object'
                        ? widthValue.value
                        : undefined,
                );
                const heightNumber = Number(
                    heightValue !== null && typeof heightValue === 'object'
                        ? heightValue.value
                        : undefined,
                );
                if (
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            ![
                                'src',
                                'alt',
                                'width',
                                'height',
                                'fullWidth',
                                'shape',
                                'border',
                                'zoom',
                            ].includes(attribute.name ?? ''),
                    ) ||
                    new Set(attributeNames).size !== attributeNames.length ||
                    !src ||
                    !localImageImports.has(srcName ?? '') ||
                    typeof alt?.value !== 'string' ||
                    alt.value.trim() === '' ||
                    (width &&
                        (!Number.isInteger(widthNumber) || widthNumber < 1)) ||
                    (height &&
                        (!Number.isInteger(heightNumber) ||
                            heightNumber < 1)) ||
                    (fullWidth && fullWidth.value !== null) ||
                    (zoom && zoom.value !== null) ||
                    (shape &&
                        shape.value !== 'rounded' &&
                        shape.value !== 'square') ||
                    (border &&
                        border.value !== 'default' &&
                        border.value !== 'none')
                )
                    fail(
                        contentRoot,
                        path,
                        'ContentImage requires a local image src expression and non-empty alt; optional width and height are positive integers, fullWidth is a boolean prop, shape is rounded or square, border is default or none, and zoom is a boolean prop',
                    );
            } else if (mdxNode.name === 'Card') {
                usedComponents.add('Card');
                const attributes = mdxNode.attributes ?? [];
                const badges = attributes.find(
                    (attribute) => attribute.name === 'badges',
                );
                if (badges) {
                    try {
                        normalizeCardBadges(cardBadgesFromAttribute(badges));
                    } catch (error) {
                        fail(
                            contentRoot,
                            path,
                            `Card badges: ${error instanceof Error ? error.message : 'Invalid badge descriptors.'}`,
                        );
                    }
                }
                const image = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'image',
                );
                const imageAlt = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'imageAlt',
                );
                const shadow = attributes.find(
                    (attribute) =>
                        attribute.type === 'mdxJsxAttribute' &&
                        attribute.name === 'shadow',
                );
                const imageValue = image?.value;
                const imageImport =
                    imageValue !== null && typeof imageValue === 'object'
                        ? imageValue.value
                        : undefined;
                const actions = (mdxNode.children ?? []).filter(
                    (child) =>
                        child.type === 'mdxJsxFlowElement' &&
                        child.name === 'CardActions',
                );
                actions.forEach((action) => validatedCardActions.add(action));
                if (
                    attributes.length > 4 ||
                    new Set(attributes.map((attribute) => attribute.name))
                        .size !== attributes.length ||
                    attributes.some(
                        (attribute) =>
                            attribute.type !== 'mdxJsxAttribute' ||
                            (attribute.name !== 'image' &&
                                attribute.name !== 'imageAlt' &&
                                attribute.name !== 'shadow' &&
                                attribute.name !== 'badges'),
                    ) ||
                    Boolean(image) !== Boolean(imageAlt) ||
                    (image && !localImageImports.has(imageImport ?? '')) ||
                    (imageAlt &&
                        (typeof imageAlt.value !== 'string' ||
                            imageAlt.value.trim() === '')) ||
                    (shadow &&
                        (typeof shadow.value !== 'string' ||
                            !['none', 'sm', 'md', 'lg', 'xl'].includes(
                                shadow.value,
                            ))) ||
                    actions.length > 1
                )
                    fail(
                        contentRoot,
                        path,
                        'Card accepts image and imageAlt together, or neither; optional shadow is none, sm, md, lg, or xl; badges is a literal object or list with text and optional Badge variant, style and hover text; it may contain one direct CardActions component',
                    );
            } else if (mdxNode.name === 'CardActions') {
                if (
                    mdxNode.attributes?.length !== 0 ||
                    !validatedCardActions.has(mdxNode)
                )
                    fail(
                        contentRoot,
                        path,
                        'CardActions must be a direct child of Card and does not accept props',
                    );
            } else {
                fail(
                    contentRoot,
                    path,
                    `unsupported MDX component: ${mdxNode.name ?? 'anonymous'}`,
                );
            }
        }
    });

    if (!hasSiteComponent && (!hasComponentImport || usedComponents.size === 0))
        fail(
            contentRoot,
            path,
            'MDX section requires a supported Sproutsite or registered website component and its import',
        );
}

function isContentComponentProp({ type, name, value }: MdxAttribute): boolean {
    if (
        type !== 'mdxJsxAttribute' ||
        !name ||
        !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(name)
    )
        return false;
    if (value === null || typeof value === 'string') return true;
    const body = value?.data?.estree?.body;
    const statement = body?.length === 1 ? body[0] : undefined;
    const expression =
        statement?.type === 'ExpressionStatement'
            ? statement.expression
            : undefined;
    return (
        expression?.type === 'Literal' &&
        (typeof expression.value === 'boolean' ||
            (typeof expression.value === 'number' &&
                Number.isFinite(expression.value)) ||
            typeof expression.value === 'string')
    );
}

/** Apply the same section checks after edits during Astro development. */
export function remarkValidateContentMdx(
    contentComponents: ReadonlyMap<string, string>,
) {
    const directory = resolve('src/content');
    return (tree: Root, file: { path?: string }) => {
        if (!file.path?.endsWith('.mdx')) return;
        const path = resolve(file.path);
        const localPath = relative(directory, path);
        if (isAbsolute(localPath)) return;
        if (
            localPath.startsWith(`pages${sep}`) ||
            localPath.startsWith(`blog${sep}`)
        )
            validateMdxLayout(directory, path, tree, contentComponents);
    };
}

/** Validates Sproutsite's file-based content contract in the current Astro project. */
export function validateSproutsiteContent(
    contentRoot = resolve(process.cwd(), 'src/content/pages'),
    contentComponents: ReadonlyMap<string, string> = loadContentComponents(),
): void {
    const site = loadSiteConfig();
    const allFiles = filesIn(contentRoot);
    const pageFiles = allFiles.filter((path) => path.endsWith('/page.yaml'));
    const pageDirectories = new Set(
        pageFiles.map((path) => contentDirectory(contentRoot, path)),
    );
    const pageDataByDirectory = new Map<string, z.infer<typeof pageSchema>>();
    const routes = new Set<string>();
    const headingsByRoute = new Map<string, Set<string>>();
    // Fragments are checked after all files, so links may point to headings
    // in files that are read later, including other pages.
    const fragmentLinks: {
        path: string;
        href: string;
        route: string;
        fragment: string;
    }[] = [];
    const landingHeadings = new Map<string, number>();

    for (const pagePath of pageFiles) {
        const directory = contentDirectory(contentRoot, pagePath);
        if (isReservedContentDirectory(directory))
            fail(
                contentRoot,
                pagePath,
                'page.yaml is not allowed in a reserved directory beginning with _',
            );
        const parsed = pageSchema.safeParse(
            parseYaml(readFileSync(pagePath, 'utf8')),
        );
        if (!parsed.success)
            fail(
                contentRoot,
                pagePath,
                `invalid page metadata: ${parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')}`,
            );
        pageDataByDirectory.set(directory, parsed.data);
    }

    const directoryUrls = new Map(
        Object.entries(site.i18n.directoryUrls?.en ?? {}),
    );
    const routeForDirectory = (directory: string): string =>
        routeFromPageId(
            `${directory === '' ? '' : `${directory}/`}page.yaml`,
            (path) =>
                pageDataByDirectory.get(path)?.url ?? directoryUrls.get(path),
        );

    for (const pagePath of pageFiles) {
        const directory = contentDirectory(contentRoot, pagePath);
        const route = routeForDirectory(directory);
        if (routes.has(route))
            fail(contentRoot, pagePath, `URL collision at ${route}`);
        routes.add(route);
        headingsByRoute.set(route, new Set(['page-title']));
    }

    // Links may point to the generated blog overview and its articles, which
    // live next to the pages directory. Their headings are not collected
    // here, so fragment links to them still fail.
    const blogDirectory = resolve(contentRoot, '../blog');
    const blogArticles = existsSync(blogDirectory)
        ? readdirSync(blogDirectory, { withFileTypes: true }).filter(
              (entry) =>
                  entry.isDirectory() &&
                  /^\d{4}-\d{2}-\d{2}\.[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
                      entry.name,
                  ) &&
                  existsSync(join(blogDirectory, entry.name, 'page.yaml')),
          )
        : [];
    for (const article of blogArticles)
        routes.add(blogRouteFromId(article.name));
    if (blogArticles.length > 0) routes.add('/blog/');

    for (const path of allFiles) {
        if (localizedContentFile.test(path)) continue;
        if (imageExtensions.has(extname(path).toLowerCase())) continue;
        const filename = path.split('/').at(-1)!;
        if (filename === 'page.yaml') continue;
        const directory = contentDirectory(contentRoot, path);
        if (!pageDirectories.has(directory))
            fail(
                contentRoot,
                path,
                'hero or section file has no directly associated page.yaml',
            );
        if (filename !== 'hero.md' && !sectionPattern.test(filename))
            fail(
                contentRoot,
                path,
                'invalid content filename; expected hero.md or NN-name.md(x)',
            );
        const { frontmatter, tree } = frontmatterAndTree(path);
        const landing =
            pageDataByDirectory.get(directory)?.layout === 'landing';
        if (landing && filename === 'hero.md')
            fail(contentRoot, path, 'landing pages must not contain hero.md');
        const metadata = (
            filename === 'hero.md' ? heroSchema : sectionSchema
        ).safeParse(frontmatter);
        if (!metadata.success)
            fail(
                contentRoot,
                path,
                `invalid frontmatter: ${metadata.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')}`,
            );
        if (filename === 'hero.md') {
            const heroMetadata = heroSchema.parse(frontmatter);
            if (heroMetadata['background-image']?.startsWith('/'))
                validatePublicBackground(
                    heroMetadata['background-image'],
                    path,
                );
            for (const action of heroMetadata.actions ?? []) {
                if (
                    /^(?:javascript:|data:)/i.test(action.href) ||
                    action.href.startsWith('//')
                )
                    fail(
                        contentRoot,
                        path,
                        `disallowed hero action link protocol: ${action.href}`,
                    );
                if (action.href.startsWith('/')) {
                    const [targetWithQuery] = action.href.split('#', 1);
                    const [target] = targetWithQuery.split('?', 1);
                    const normalized =
                        target === ''
                            ? '/'
                            : target.endsWith('/')
                              ? target
                              : `${target}/`;
                    if (!routes.has(normalized))
                        fail(
                            contentRoot,
                            path,
                            `hero action target does not exist: ${action.href}`,
                        );
                }
            }
        }
        if (path.endsWith('.mdx'))
            validateMdxLayout(contentRoot, path, tree, contentComponents);
        const route = routeForDirectory(directory);
        const seen = headingsByRoute.get(route)!;
        const headingSlugger = new GithubSlugger();
        const prefixes = headingIdPrefixes(
            path,
            allFiles
                .filter(
                    (file) => contentDirectory(contentRoot, file) === directory,
                )
                .map((file) => file.split('/').at(-1)!),
        );
        if (prefixes.collision)
            console.warn(
                `[sproutsite] ${relative(contentRoot, path)}: another section of this page has the same name without its number, so its heading IDs keep the number and change when sections are reordered. Rename one of the sections to make its anchors stable.`,
            );
        let firstHeading: number | undefined;
        let previousHeading = 0;
        visit(tree, (node) => {
            if (node.type === 'html')
                fail(contentRoot, path, 'raw HTML is not allowed in Markdown');
            // A rendered Feature heading can introduce a section without an
            // additional Markdown title. Its props have already been validated.
            if (
                firstHeading === undefined &&
                (node.type === 'mdxJsxFlowElement' ||
                    node.type === 'mdxJsxTextElement')
            ) {
                const component = node as unknown as MdxNode;
                if (component.name === 'Feature') {
                    const level = component.attributes?.find(
                        (attribute) => attribute.name === 'headingLevel',
                    )?.value;
                    firstHeading =
                        level && typeof level === 'object'
                            ? Number(level.value)
                            : 3;
                    previousHeading = firstHeading;
                }
            }
            if (node.type === 'heading') {
                firstHeading ??= node.depth;
                if (node.depth === 1 && !landing)
                    fail(contentRoot, path, 'Markdown must not contain an h1');
                if (node.depth === 1 && landing)
                    landingHeadings.set(
                        directory,
                        (landingHeadings.get(directory) ?? 0) + 1,
                    );
                if (previousHeading > 0 && node.depth > previousHeading + 1)
                    fail(
                        contentRoot,
                        path,
                        `heading level jumps from h${previousHeading} to h${node.depth}`,
                    );
                previousHeading = node.depth;
                const text = node.children
                    .map((child) => ('value' in child ? child.value : ''))
                    .join('');
                const slug = headingSlugger.slug(text);
                const id = `${prefixes.stable}-${slug}`;
                if (seen.has(id))
                    fail(
                        contentRoot,
                        path,
                        `duplicate generated heading id ${id}`,
                    );
                seen.add(id);
                // Numbered IDs from before 0.6.4 remain valid link targets.
                seen.add(`${prefixes.legacy}-${slug}`);
            }
            // Links in Markdown and the link props of Feature, CallToAction
            // and LogoStripItem.
            const jsx =
                node.type === 'mdxJsxFlowElement' ||
                node.type === 'mdxJsxTextElement'
                    ? (node as unknown as MdxNode)
                    : undefined;
            const linkProps =
                jsx?.name === 'Feature'
                    ? ['href']
                    : jsx?.name === 'CallToAction'
                      ? ['href', 'secondaryHref']
                      : jsx?.name === 'LogoStripItem'
                        ? ['href']
                        : [];
            const linkTargets =
                node.type === 'link'
                    ? [node.url]
                    : linkProps.flatMap((name) => {
                          const value = jsx?.attributes?.find(
                              (attribute) => attribute.name === name,
                          )?.value;
                          return typeof value === 'string' ? [value] : [];
                      });
            for (const href of linkTargets) {
                if (
                    /^(?:javascript:|data:)/i.test(href) ||
                    href.startsWith('//')
                )
                    fail(
                        contentRoot,
                        path,
                        `disallowed link protocol: ${href}`,
                    );
                if (href.startsWith('/')) {
                    const [targetWithQuery, fragment] = href.split('#', 2);
                    const [target] = targetWithQuery.split('?', 1);
                    const normalized =
                        target === ''
                            ? '/'
                            : target.endsWith('/')
                              ? target
                              : `${target}/`;
                    if (
                        !routes.has(normalized) &&
                        !isPublicFile(
                            resolve(contentRoot, '../../../public'),
                            target,
                        )
                    )
                        fail(
                            contentRoot,
                            path,
                            `internal link target does not exist: ${href}`,
                        );
                    if (fragment)
                        fragmentLinks.push({
                            path,
                            href,
                            route: normalized,
                            fragment,
                        });
                }
            }
        });
        if (
            filename !== 'hero.md' &&
            firstHeading !== 2 &&
            !(landing && firstHeading === 1)
        )
            fail(contentRoot, path, 'a section must begin with an h2');
    }

    for (const { path, href, route, fragment } of fragmentLinks)
        if (!headingsByRoute.get(route)?.has(fragment))
            fail(
                contentRoot,
                path,
                `internal link fragment does not exist: ${href}`,
            );

    for (const directory of pageDirectories) {
        if (
            pageDataByDirectory.get(directory)?.layout === 'landing' &&
            landingHeadings.get(directory) !== 1
        )
            fail(
                contentRoot,
                join(contentRoot, directory, 'page.yaml'),
                'landing pages require exactly one visible h1 in their sections',
            );
        const sections = allFiles.filter(
            (path) =>
                contentDirectory(contentRoot, path) === directory &&
                sectionPattern.test(path.split('/').at(-1)!),
        );
        const numbers = new Set<number>();
        for (const section of sections) {
            const number = Number(
                section.split('/').at(-1)!.match(/^\d+/)?.[0],
            );
            if (numbers.has(number))
                fail(
                    contentRoot,
                    section,
                    `duplicate section number ${number}`,
                );
            numbers.add(number);
        }
    }
    const blogRoot = resolve(process.cwd(), 'src/content/blog');
    if (
        contentRoot === resolve(process.cwd(), 'src/content/pages') &&
        existsSync(blogRoot)
    )
        for (const path of filesIn(blogRoot).filter((file) =>
            file.endsWith('.mdx'),
        )) {
            const { tree } = frontmatterAndTree(path);
            validateMdxLayout(blogRoot, path, tree, contentComponents);
        }
    if (site.base !== '/' && !site.base.endsWith('/'))
        fail(
            contentRoot,
            resolve('src/content/site.yaml'),
            'base must end in /',
        );
}
