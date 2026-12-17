import Stats from '../../../src/themes/base/components/molecules/Stats/Stats.astro';
import Stat from '../../../src/themes/base/components/molecules/Stat/Stat.astro';

// Storybook Astro's configured component slots render the real children.
// Stat only works inside Stats, so its props are shown in these stories.
const stat = (
    title: string,
    value: string,
    description?: string,
    icon?: string,
) => ({
    component: Stat,
    props: {
        title,
        value,
        ...(description ? { description } : {}),
        ...(icon ? { icon } : {}),
    },
});
const company = [
    stat('Years in business', '20', 'Since 2006'),
    stat('Customers', '150+', 'Offices and practices'),
    stat('Response time', '24 h', 'On working days'),
];

export default {
    title: 'Molecules/Stats',
    component: Stats,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '20rem' } } },
    args: {
        layout: 'horizontal',
        variant: 'box',
        color: 'primary',
        slots: { default: company },
    },
    argTypes: {
        layout: {
            control: 'inline-radio',
            options: ['horizontal', 'vertical'],
            description:
                'horizontal: side by side from a 40rem wide content area, stacked below. vertical: always stacked.',
        },
        variant: {
            control: 'inline-radio',
            options: ['box', 'plain'],
            description: 'box: framed white surface. plain: no frame.',
        },
        color: {
            control: 'text',
            description:
                'Semantic theme color or CSS hex color of values and icons. Default primary.',
        },
    },
};

export const Box = {};
export const Plain = { args: { variant: 'plain' } };
export const Vertical = { args: { layout: 'vertical' } };
export const WithIcons = {
    args: {
        slots: {
            default: [
                stat(
                    'Devices managed',
                    '1,200',
                    'Across all customers',
                    'Laptop',
                ),
                stat('Uptime', '99.9 %', 'Last 12 months', 'Activity'),
                stat('Support tickets', '35', 'Solved per week', 'Headset'),
            ],
        },
    },
};
export const SingleFigure = {
    args: { slots: { default: [stat('Customers', '150+')] } },
};
export const SecondaryColor = { args: { color: 'secondary' } };
export const HexColor = { args: { color: '#527b37', variant: 'plain' } };
export const LongLabels = {
    args: {
        slots: {
            default: [
                stat(
                    'Average time until a technician is on site',
                    '4 h',
                    'In the city area, on working days between 8 and 18',
                ),
                stat('Customers', '150+'),
            ],
        },
    },
};
