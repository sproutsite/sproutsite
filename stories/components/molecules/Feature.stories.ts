import Feature from '../../../src/themes/base/components/molecules/Feature/Feature.astro';

export default {
    title: 'Molecules/Feature',
    component: Feature,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '9rem' } } },
    args: {
        icon: 'Zap',
        title: 'Static output',
        layout: 'horizontal',
        variant: 'soft',
        color: 'primary',
        headingLevel: 3,
        slots: {
            default: 'Prebuilt pages that can be served by static hosting.',
        },
    },
    argTypes: {
        icon: {
            control: 'text',
            description: 'Canonical PascalCase Lucide name.',
        },
        title: { control: 'text' },
        backgroundColor: {
            control: 'text',
            description: 'Optional explicit CSS hex background.',
        },
        layout: {
            control: 'select',
            options: ['horizontal', 'vertical', 'card'],
        },
        iconSize: {
            control: 'select',
            options: ['xs', 'sm', 'md', 'lg', 'xl'],
        },
        variant: { control: 'select', options: ['soft', 'solid', 'plain'] },
        color: {
            control: 'text',
            description:
                'Semantic theme color or CSS hex value. Hex colors use a soft background and ignore variant.',
        },
        headingLevel: { control: 'select', options: [2, 3, 4, 5, 6] },
        href: {
            control: 'text',
            description:
                'Link target below the description; requires linkLabel.',
        },
        linkLabel: {
            control: 'text',
            description: 'Visible link text; requires href.',
        },
    },
};

export const Soft = {};
export const Vertical = {
    args: { layout: 'vertical' },
    parameters: { docs: { story: { height: '14rem' } } },
};
export const VerticalSolid = {
    args: { layout: 'vertical', variant: 'solid', color: 'secondary' },
    parameters: { docs: { story: { height: '14rem' } } },
};
export const VerticalCustomColor = {
    args: { layout: 'vertical', color: '#527b37' },
    parameters: { docs: { story: { height: '14rem' } } },
};
export const HexColor = { args: { color: '#527b37' } };
export const HexIgnoresVariant = {
    args: { color: '#527b37', variant: 'solid' },
};
export const Solid = {
    args: {
        icon: 'Layers',
        title: 'Reusable components',
        variant: 'solid',
        color: 'secondary',
    },
};
export const Plain = {
    args: {
        icon: 'Code',
        title: 'Markdown and Astro',
        variant: 'plain',
        color: 'accent',
    },
};
export const LongDescription = {
    args: {
        title: 'Content maintained in version control',
        slots: {
            default:
                'A longer description demonstrates how the feature wraps within the available width while keeping its icon aligned beside the text.',
        },
    },
};

export const LargeVertical = {
    args: { layout: 'vertical', iconSize: 'xl' },
    parameters: { docs: { story: { height: '18rem' } } },
};

export const ExtraSmall = { args: { iconSize: 'xs' } };
export const Small = { args: { iconSize: 'sm' } };
export const MediumLarge = { args: { iconSize: 'lg', layout: 'vertical' } };

export const CardLayout = {
    args: {
        layout: 'card',
        icon: 'Rocket',
        title: 'Focus on what matters',
        color: '#527b37',
        slots: {
            default: 'Less tooling overhead. More time for content and ideas.',
        },
    },
    parameters: { docs: { story: { height: '16rem' } } },
};
export const CardCustomBackground = {
    args: { ...CardLayout.args, backgroundColor: '#E9EFDF', iconSize: 'lg' },
    parameters: CardLayout.parameters,
};
export const CardIgnoresVariant = {
    args: { layout: 'card', variant: 'solid', color: 'secondary' },
    parameters: CardLayout.parameters,
};
export const CardWithLink = {
    args: {
        layout: 'card',
        color: '#527b37',
        href: '/showcase/cards/',
        linkLabel: 'See the cards',
    },
    parameters: { docs: { story: { height: '16rem' } } },
};
