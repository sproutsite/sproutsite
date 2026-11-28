import Form from '../../../src/themes/default/components/molecules/Form/Form.astro';

export default {
    title: 'Molecules/Form',
    component: Form,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: { variant: 'contact', test: true, locale: 'en' },
    argTypes: {
        action: { control: 'text' },
        variant: {
            control: 'select',
            options: ['contact', 'image', 'store', 'lookup'],
        },
        locale: { control: 'select', options: ['en', 'de'] },
        test: { control: 'boolean' },
    },
};

export const Contact = {};
export const ImageUpload = { args: { variant: 'image' } };
export const StoreValue = { args: { variant: 'store' } };
export const RetrieveValue = { args: { variant: 'lookup' } };
export const GermanContact = { args: { locale: 'de' } };
