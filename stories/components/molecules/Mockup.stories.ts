import desktop from '../../../src/content/pages/showcase/mockups/_assets/demo-default-desktop.jpg';
import phone from '../../../src/content/pages/showcase/mockups/_assets/demo-immersive-phone.jpg';
import Mockup from '../../../src/themes/base/components/molecules/Mockup/Mockup.astro';

export default {
    title: 'Molecules/Mockup',
    component: Mockup,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '40rem' } } },
    args: {
        type: 'browser',
        image: desktop,
        imageAlt:
            'Homepage of the Ferncastle IT demo website in the Default theme',
        url: 'https://demo-default.sproutsite.dev',
    },
    argTypes: {
        type: {
            control: 'inline-radio',
            options: ['browser', 'phone', 'window'],
            description:
                'browser: address bar. phone: smartphone frame. window: plain program window.',
        },
        imageAlt: {
            control: 'text',
            description: 'Meaningful alternative text for the screenshot.',
        },
        url: {
            control: 'text',
            description: 'Decorative address bar text; only for type browser.',
        },
    },
};

export const Browser = {};
export const BrowserWithoutAddress = { args: { url: undefined } };
export const Window = { args: { type: 'window', url: undefined } };
export const Phone = {
    args: {
        type: 'phone',
        image: phone,
        imageAlt:
            'Homepage of the Ferncastle IT demo website on a phone in the Immersive theme',
        url: undefined,
    },
};
