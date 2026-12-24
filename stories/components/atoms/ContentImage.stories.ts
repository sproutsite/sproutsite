import layoutLandscape from '../../../src/content/pages/showcase/_assets/layout-landscape.png';
import layoutPortrait from '../../../src/content/pages/showcase/_assets/layout-portrait.png';
import ContentImage from '../../../src/themes/base/components/atoms/ContentImage/ContentImage.astro';

export default {
    title: 'Atoms/ContentImage',
    component: ContentImage,
    tags: ['autodocs'],
    args: {
        src: layoutLandscape,
        alt: 'Abstract blue representation of a modular website layout',
        width: undefined,
        height: undefined,
        fullWidth: false,
        shape: 'rounded',
        border: 'none',
        zoom: false,
    },
    argTypes: {
        alt: {
            control: 'text',
        },
        width: {
            control: 'number',
        },
        height: {
            control: 'number',
        },
        fullWidth: {
            control: 'inline-radio',
            options: [false, true],
        },
        shape: {
            control: 'select',
            options: ['rounded', 'square'],
        },
        border: {
            control: 'select',
            options: ['default', 'none'],
        },
        zoom: {
            control: 'inline-radio',
            options: [false, true],
            description:
                'Opens the image enlarged on click or tap, with zoom up to its original size.',
        },
    },
};

export const Standard = {
    args: {
        src: layoutLandscape,
        alt: 'Abstract blue representation of a modular website layout',
        width: 640,
    },
};

export const CoverCrop = {
    args: {
        src: layoutLandscape,
        alt: 'Abstract blue representation of a modular website layout',
        width: 520,
        height: 220,
        border: 'default',
    },
};

export const FullWidth = {
    args: {
        src: layoutLandscape,
        alt: 'Abstract blue representation of a modular website layout',
        fullWidth: true,
        border: 'default',
    },
};

export const SquareWithoutBorder = {
    args: {
        src: layoutPortrait,
        alt: 'Editorial representation of modular content blocks',
        width: 320,
        height: 320,
        shape: 'square',
        border: 'none',
    },
};

export const Zoom = {
    args: {
        src: layoutPortrait,
        alt: 'Abstract illustration of a page layout stacked for a phone screen',
        width: 320,
        zoom: true,
    },
};
