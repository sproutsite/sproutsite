import Pricing from '../../../src/themes/base/components/molecules/Pricing/Pricing.astro';
import PricingPlan from '../../../src/themes/base/components/molecules/PricingPlan/PricingPlan.astro';

// Storybook Astro's configured component slots render the real children.
// PricingPlan only works inside Pricing, so its props are shown here.
const plan = (props: Record<string, unknown>, services: string[]) => ({
    component: PricingPlan,
    props,
    slots: {
        default: `<ul>${services.map((service) => `<li>${service}</li>`).join('')}</ul>`,
    },
});
const plans = [
    plan(
        {
            name: 'Basic',
            price: '€49',
            period: 'per workplace and month',
            description: 'For small offices with a few computers.',
            actionLabel: 'Request an offer',
            actionHref: '/contact/',
        },
        ['Updates and virus protection', 'Daily backups', 'Support by email'],
    ),
    plan(
        {
            name: 'Business',
            price: '€79',
            period: 'per workplace and month',
            description: 'For offices that depend on their IT every day.',
            featured: true,
            badge: 'Most popular',
            actionLabel: 'Request an offer',
            actionHref: '/contact/',
        },
        [
            'Everything in Basic',
            'Support by phone within 4 hours',
            'Network and firewall care',
        ],
    ),
    plan(
        {
            name: 'Custom',
            price: 'On request',
            description: 'For practices and firms with special software.',
            actionLabel: 'Talk to us',
            actionHref: '/contact/',
        },
        ['Everything in Business', 'On-site visits', 'A fixed contact person'],
    ),
];

export default {
    title: 'Molecules/Pricing',
    component: Pricing,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '36rem' } } },
    args: { color: 'primary', slots: { default: plans } },
    argTypes: {
        color: {
            control: 'text',
            description:
                'Semantic theme color or CSS hex color of the checkmarks and the featured plan. Default primary.',
        },
    },
};

export const ThreePlans = {};
export const TwoPlans = { args: { slots: { default: plans.slice(0, 2) } } };
export const SinglePlan = {
    args: { slots: { default: [plans[1]] } },
};
export const WithoutActions = {
    args: {
        slots: {
            default: plans.map((entry) => ({
                ...entry,
                props: {
                    ...entry.props,
                    actionLabel: undefined,
                    actionHref: undefined,
                },
            })),
        },
    },
};
export const SecondaryColor = { args: { color: 'secondary' } };
export const HexColor = { args: { color: '#527b37' } };
