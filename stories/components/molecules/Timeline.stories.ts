import Timeline from '../../../src/themes/base/components/molecules/Timeline/Timeline.astro';
import TimelineItem from '../../../src/themes/base/components/molecules/TimelineItem/TimelineItem.astro';

// Storybook Astro's configured component slots render the real children.
// TimelineItem only works inside Timeline, so its props are shown here.
const item = (date: string, title: string, text?: string, icon?: string) => ({
    component: TimelineItem,
    props: { date, title, ...(icon ? { icon } : {}) },
    ...(text ? { slots: { default: `<p>${text}</p>` } } : {}),
});
const history = [
    item('2006', 'Founded', 'Two technicians start with five customers.'),
    item('2012', 'First apprentice', 'We begin training our own staff.'),
    item('2019', 'Second office', 'A branch opens in the neighboring town.'),
    item('2024', '150 customers', 'Offices and practices across the region.'),
];

export default {
    title: 'Molecules/Timeline',
    component: Timeline,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '30rem' } } },
    args: {
        layout: 'compact',
        variant: 'plain',
        color: 'primary',
        slots: { default: history },
    },
    argTypes: {
        layout: {
            control: 'inline-radio',
            options: ['compact', 'alternate'],
            description:
                'compact: line at the start edge. alternate: both sides of a center line from a 48rem wide content area, compact below.',
        },
        variant: {
            control: 'inline-radio',
            options: ['plain', 'box'],
            description: 'plain: text only. box: framed surface per entry.',
        },
        color: {
            control: 'text',
            description:
                'Semantic theme color or CSS hex color of markers, line and dates. Default primary.',
        },
    },
};

export const Compact = {};
export const Alternate = { args: { layout: 'alternate' } };
export const Box = { args: { variant: 'box' } };
export const AlternateBox = { args: { layout: 'alternate', variant: 'box' } };
export const WithIcons = {
    args: {
        slots: {
            default: [
                item(
                    'Week 1',
                    'Kickoff',
                    'We agree on goals and contacts.',
                    'Flag',
                ),
                item('Week 2', 'Setup', 'New devices are prepared.', 'Wrench'),
                item('Week 4', 'Go-live', 'Your team switches over.', 'Rocket'),
            ],
        },
    },
};
export const TitlesOnly = {
    args: {
        slots: {
            default: [
                item('2006', 'Founded'),
                item('2019', 'Second office'),
                item('2024', '150 customers'),
            ],
        },
    },
};
export const HexColor = { args: { color: '#527b37', variant: 'box' } };
export const LongText = {
    args: {
        layout: 'alternate',
        slots: {
            default: [
                item(
                    'Spring and summer 2025',
                    'A longer title that wraps onto a second line in a narrow column',
                    'The line still connects the markers, and the entry on the other side stays aligned with its marker.',
                ),
                item('Autumn 2025', 'Short', 'A short entry follows.'),
            ],
        },
    },
};
