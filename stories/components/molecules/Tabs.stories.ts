import Tab from '../../../src/themes/base/components/atoms/Tab/Tab.astro';
import Tabs from '../../../src/themes/base/components/molecules/Tabs/Tabs.astro';

// Each Tab is passed with its own default slot, as in MDX.
const tab = (title: string, text: string) => ({
    component: Tab,
    props: { title },
    slots: { default: `<p>${text}</p>` },
});
const tabs = [
    tab(
        'Opening hours',
        'Monday to Friday from 8:00 to 18:00, Saturday from 9:00 to 13:00.',
    ),
    tab('Contact', 'Call us during opening hours or write to us.'),
    tab('Directions', 'Five minutes on foot from the main station.'),
];

export default {
    title: 'Molecules/Tabs',
    component: Tabs,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '16rem' } } },
    args: {
        label: 'Opening hours and contact',
        variant: 'border',
        initial: 1,
        surface: 'box',
        slots: { default: tabs },
    },
    argTypes: {
        label: {
            control: 'text',
            description: 'Accessible name of the tab group.',
        },
        variant: {
            control: 'inline-radio',
            options: ['border', 'box', 'lift'],
            description: 'Look of the tab list.',
        },
        initial: {
            control: { type: 'number', min: 1, max: 3 },
            description: 'Number of the tab that is open first.',
        },
        surface: {
            control: 'inline-radio',
            options: ['box', 'inherit'],
            description:
                'box keeps a light box in brand sections; inherit uses the section surface and text color.',
        },
    },
};

export const Border = {};

export const Box = { args: { variant: 'box', initial: 2 } };

export const Lifted = { args: { variant: 'lift' } };
