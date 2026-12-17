import Steps from '../../../src/themes/base/components/molecules/Steps/Steps.astro';
import Step from '../../../src/themes/base/components/molecules/Step/Step.astro';

// Storybook Astro's configured component slots render the real children.
// Step only works inside Steps, so its props are shown in these stories.
const step = (title: string, text?: string, icon?: string) => ({
    component: Step,
    props: { title, ...(icon ? { icon } : {}) },
    ...(text ? { slots: { default: `<p>${text}</p>` } } : {}),
});
const process = [
    step('First call', 'We listen and clarify what you need.'),
    step('Analysis', 'We review your systems and suggest a plan.'),
    step('Implementation', 'We carry out the plan and keep you informed.'),
    step('Support', 'We stay available for questions and updates.'),
];

export default {
    title: 'Molecules/Steps',
    component: Steps,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '22rem' } } },
    args: {
        layout: 'horizontal',
        color: 'primary',
        slots: { default: process },
    },
    argTypes: {
        layout: {
            control: 'inline-radio',
            options: ['horizontal', 'vertical'],
            description:
                'horizontal: side by side from a 40rem wide content area, stacked below. vertical: always stacked.',
        },
        color: {
            control: 'text',
            description:
                'Semantic theme color or CSS hex color of markers and connectors. Default primary.',
        },
    },
};

export const Horizontal = {};
export const Vertical = { args: { layout: 'vertical' } };
export const WithIcons = {
    args: {
        slots: {
            default: [
                step('Order', 'Choose a package online.', 'ShoppingCart'),
                step('Setup', 'We install the devices.', 'Wrench'),
                step('Ready', 'Your team starts working.', 'CircleCheck'),
            ],
        },
    },
};
export const TitlesOnly = {
    args: {
        slots: {
            default: [
                step('Cart'),
                step('Address'),
                step('Payment'),
                step('Done'),
            ],
        },
    },
};
export const SecondaryColor = { args: { color: 'secondary' } };
export const HexColor = { args: { color: '#527b37', layout: 'vertical' } };
export const LongTitles = {
    args: {
        layout: 'vertical',
        slots: {
            default: [
                step(
                    'A longer step title that wraps onto a second line on small screens',
                    'The connector still reaches the next marker.',
                ),
                step('Short', 'Followed by a short step.'),
            ],
        },
    },
};
