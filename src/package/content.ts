import { defineCollection, type ImageFunction } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { heroTypes, sectionSpacings, tones } from '../lib/sproutsite/types.js';
import {
    backgroundPositionFields,
    publicBackgroundImage,
} from '../lib/sproutsite/hero-background.js';
import { optionalBlogLoader } from './optional-blog-loader.js';
import { createBlogReadinessLoader } from './blog-state.js';
import { blogAuthorSchema } from '../lib/sproutsite/blog-author.js';

function blogDirectoryId(entry: string): string {
    const match = entry.match(
        /^(\d{4}-\d{2}-\d{2}\.([a-z0-9]+(?:-[a-z0-9]+)*))\/page(?:\.([a-z]{2}))?\.yaml$/,
    );
    if (!match)
        throw new Error(
            `Invalid blog page path ${entry}; expected YYYY-MM-DD.article-slug/page.yaml`,
        );
    return `${match[1]}${match[3] ? `.${match[3]}` : ''}`;
}

/** Creates the Astro collections required by the Sproutsite content contract. */
export function createSproutsiteCollections(
    contentDirectory = './src/content/pages',
    blogDirectory = './src/content/blog',
) {
    const readiness = createBlogReadinessLoader();
    const sproutsiteBlogState = defineCollection({
        loader: readiness.loader,
        schema: z.object({
            blogPages: z.boolean(),
            blogDocuments: z.boolean(),
        }),
    });
    const tone = z
        .union(
            [
                z.enum(tones),
                z.object({ odd: z.enum(tones), even: z.enum(tones) }).strict(),
            ],
            {
                error: 'Expected default, muted, or brand, or a YAML object with both odd and even set to those tones (not a list).',
            },
        )
        .default('default');
    const heroClass = z.string().regex(/^ss-[a-z0-9][a-z0-9_-]*$/, {
        message:
            'Hero classes must start with ss- and contain only lowercase letters, digits, underscores, or hyphens',
    });
    const heroAction = z
        .object({
            label: z.string().trim().min(1),
            href: z.string().trim().min(1),
            variant: z.enum(['primary', 'secondary']),
        })
        .strict();

    const pages = defineCollection({
        loader: glob({
            base: contentDirectory,
            pattern: '**/page*.yaml',
            generateId: ({ entry }) => entry.replace(/\.yaml$/, ''),
        }),
        schema: z.object({
            title: z.string().trim().min(1),
            description: z.string().trim().min(1),
            layout: z.enum(['default', 'landing']).default('default'),
            breadcrumb: z.string().trim().min(1).max(40).optional(),
            noindex: z.boolean().default(false),
            url: z
                .string()
                .trim()
                .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
                    message:
                        'URL segments must use lowercase letters, digits, and hyphens',
                })
                .optional(),
        }),
    });

    // Local images in hero.md resolve relative to the file and are optimized by Astro.
    const relativeImage = (image: ImageFunction) =>
        z.preprocess((value, context) => {
            if (
                typeof value !== 'string' ||
                !(value.startsWith('./') || value.startsWith('../'))
            ) {
                context.addIssue({
                    code: 'custom',
                    message: 'must be a relative local image path',
                });
                return z.NEVER;
            }
            return value;
        }, image());

    const documentSchema = ({ image }: { image: ImageFunction }) =>
        z.object({
            title: z.string().trim().min(1).optional(),
            type: z.enum(heroTypes).default('small'),
            titleHighlight: z.string().trim().min(1).optional(),
            eyebrow: z.string().trim().min(1).optional(),
            classes: z.array(heroClass).max(8).nullable().optional(),
            'background-image': z
                .union([
                    z
                        .string()
                        .refine(
                            (src) =>
                                publicBackgroundImage.safeParse(src).success,
                            'must be a public image path',
                        ),
                    relativeImage(image),
                ])
                .nullable()
                .optional(),
            ...backgroundPositionFields,
            image: relativeImage(image).optional(),
            imageAlt: z.string().trim().min(1).optional(),
            actions: z.array(heroAction).min(1).max(2).optional(),
            claim: z.string().trim().min(1).optional(),
            tagline: z.string().trim().min(1).optional(),
            tone,
            fullWidth: z.boolean().default(false),
            spacing: z.enum(sectionSpacings).default('default'),
        });

    const documents = defineCollection({
        loader: glob({
            base: contentDirectory,
            pattern: '**/*.{md,mdx}',
            generateId: ({ entry }) => entry.replace(/\.(?:md|mdx)$/, ''),
        }),
        schema: documentSchema,
    });

    const blogPages = defineCollection({
        loader: optionalBlogLoader(
            'blogPages',
            blogDirectory,
            ({ entry }) => blogDirectoryId(entry),
            (ready) => readiness.setReady('blogPages', ready),
        ),
        schema: ({ image }: { image: ImageFunction }) =>
            z.object({
                title: z.string().trim().min(1),
                description: z.string().trim().min(1),
                pubDate: z.coerce.date(),
                author: blogAuthorSchema.optional(),
                image: image(),
                imageAlt: z.string().trim().min(1),
            }),
    });

    const blogDocuments = defineCollection({
        loader: optionalBlogLoader(
            'blogDocuments',
            blogDirectory,
            ({ entry }) => entry.replace(/\.(?:md|mdx)$/, ''),
            (ready) => readiness.setReady('blogDocuments', ready),
        ),
        schema: documentSchema,
    });

    return { pages, documents, blogPages, blogDocuments, sproutsiteBlogState };
}
