import SelectPanels from '../../../src/themes/base/components/molecules/SelectPanels/SelectPanels.astro';
import SelectPanel from '../../../src/themes/base/components/atoms/SelectPanel/SelectPanel.astro';

// Storybook Astro's configured component slots render the real children.
const panel = (value: string, label: string, icon: string, text: string) => ({
    component: SelectPanel,
    props: { value, label, icon },
    slots: { default: `<p>${text}</p>` },
});
const panels = [
    panel(
        'repair',
        'Repair',
        'Wrench',
        'Most repairs are done within two working days.',
    ),
    panel(
        'inspection',
        'Inspection',
        'ClipboardCheck',
        'We check brakes, gears, lights, and tires.',
    ),
    panel(
        'e-bike',
        'E-bike check',
        'BatteryCharging',
        'We read the error log and test the battery.',
    ),
    panel(
        'pickup',
        'Pickup service',
        'Truck',
        'We pick up your bike within the city.',
    ),
];

export default {
    title: 'Molecules/SelectPanels',
    component: SelectPanels,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '20rem' } } },
    args: {
        label: 'Choose a service',
        control: 'select',
        slots: { default: panels },
    },
    argTypes: {
        control: {
            control: 'inline-radio',
            options: ['select', 'buttons'],
            description:
                'A select field, or one button per panel with its optional icon.',
        },
        initial: {
            control: 'text',
            description: 'Value of the panel shown first.',
        },
    },
};

export const Select = {};
export const Buttons = { args: { control: 'buttons' } };
export const ButtonsWithInitial = {
    args: { control: 'buttons', initial: 'inspection' },
};
export const FramedWithCopy = {
    args: {
        control: 'buttons',
        labelIcon: 'Layers',
        framed: true,
        panelTitle: 'Details',
        panelTitleIcon: 'Info',
        copy: 'Copy text',
        copyHint: 'Paste it wherever you need it.',
    },
};
