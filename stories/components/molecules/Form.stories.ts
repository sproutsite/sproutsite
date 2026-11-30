import Form from '../../../src/themes/default/components/molecules/Form/Form.astro';

export default {
    title: 'Molecules/Form',
    component: Form,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: {
        variant: 'contact',
        action: '/_showcase/forms/contact',
        test: true,
        response: 'inline',
        locale: 'en',
    },
    argTypes: {
        action: { control: 'text' },
        variant: {
            control: 'select',
            options: ['contact', 'image', 'store', 'lookup'],
        },
        locale: { control: 'select', options: ['en', 'de'] },
        test: { control: 'boolean' },
        response: { control: 'select', options: ['page', 'inline'] },
    },
};

export const Contact = {};
export const ImageUpload = {
    args: { variant: 'image', action: '/_showcase/forms/image' },
};
export const StoreValue = {
    args: { variant: 'store', action: '/_showcase/forms/store' },
};
export const RetrieveValue = {
    args: { variant: 'lookup', action: '/_showcase/forms/lookup' },
};
export const GermanContact = { args: { locale: 'de' } };
