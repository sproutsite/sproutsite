import CallToAction from '../../../src/themes/base/components/molecules/CallToAction/CallToAction.astro';

export default {
    title: 'Molecules/CallToAction',
    component: CallToAction,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '24rem' } } },
    args: {
        href: '/contact/',
        label: 'Get in touch',
        tone: 'brand',
        slots: {
            default:
                '<h2>Ready for the next step?</h2><p>Tell us what you are planning. We will reply with a suggestion for how to proceed.</p>',
        },
    },
    argTypes: {
        href: { control: 'text', description: 'Target of the main button.' },
        label: { control: 'text', description: 'Label of the main button.' },
        secondaryHref: {
            control: 'text',
            description:
                'Optional target of a second button; set it together with secondaryLabel.',
        },
        secondaryLabel: {
            control: 'text',
            description: 'Label of the optional second button.',
        },
        tone: {
            control: 'inline-radio',
            options: ['brand', 'muted'],
            description:
                "brand: the theme's dark brand surface. muted: a light surface with a border.",
        },
    },
};

export const Brand = {};
export const TwoButtons = {
    args: { secondaryHref: '/showcase/pricing/', secondaryLabel: 'See prices' },
};
export const Muted = { args: { tone: 'muted' } };
