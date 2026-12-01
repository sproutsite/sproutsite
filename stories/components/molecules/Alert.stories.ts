import Alert from '../../../src/themes/default/components/molecules/Alert/Alert.astro';

export default {
    title: 'Molecules/Alert',
    component: Alert,
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: ['default', 'info', 'success', 'warning', 'error'],
        },
        style: {
            control: 'select',
            options: ['normal', 'soft', 'outline', 'dash'],
        },
        spacing: {
            control: 'select',
            options: ['small', 'default', 'big'],
        },
    },
};

export const Information = {
    args: {
        variant: 'info',
        slots: {
            default:
                '<strong>Information:</strong> This component is rendered from an Astro story.',
        },
    },
};

export const Success = {
    args: {
        variant: 'success',
        style: 'soft',
        slots: {
            default: '<strong>Success:</strong> The static build completed.',
        },
    },
};

export const Warning = {
    args: {
        variant: 'warning',
        style: 'outline',
        slots: {
            default:
                '<strong>Warning:</strong> Review content and links before publishing.',
        },
    },
};

export const Spacing = {
    args: {
        variant: 'info',
        spacing: 'default',
        slots: {
            default:
                'Use the spacing control to change the vertical space inside the alert.',
        },
    },
};
