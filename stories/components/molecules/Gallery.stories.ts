import heroes from '../../../src/content/pages/showcase/_assets/hero-variants.png';
import cards from '../../../src/content/pages/showcase/_assets/cards.png';
import features from '../../../src/content/pages/showcase/_assets/features.png';
import images from '../../../src/content/pages/showcase/_assets/images.png';
import mockups from '../../../src/content/pages/showcase/_assets/mockups.png';
import typography from '../../../src/content/pages/showcase/_assets/typography.png';
import Gallery from '../../../src/themes/base/components/molecules/Gallery/Gallery.astro';
import GalleryImage from '../../../src/themes/base/components/molecules/GalleryImage/GalleryImage.astro';

// Storybook Astro's configured component slots render the real children.
// GalleryImage only works inside Gallery, so its props are shown in these stories.
const image = (src: typeof heroes, alt: string, caption?: string) => ({
    component: GalleryImage,
    props: { src, alt, ...(caption ? { caption } : {}) },
});
const pictures = [
    image(
        heroes,
        'Browser window with three hero areas of different heights',
        'Hero variants',
    ),
    image(
        cards,
        'Content cards with an image area, text lines and a button',
        'Cards',
    ),
    image(
        features,
        'Feature rows with icons, headings and descriptions',
        'Features',
    ),
    image(images, 'Image frames in wide, square and portrait format', 'Images'),
    image(
        mockups,
        'A browser and a smartphone showing the same website',
        'Mockups',
    ),
    image(typography, 'Typography board with letterforms and text lines'),
];

export default {
    title: 'Molecules/Gallery',
    component: Gallery,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '36rem' } } },
    args: {
        columns: 3,
        aspect: 'square',
        slots: { default: pictures },
    },
    argTypes: {
        columns: {
            control: 'inline-radio',
            options: [2, 3, 4],
            description:
                'Columns from 48rem viewport width; phones always show two.',
        },
        aspect: {
            control: 'inline-radio',
            options: ['square', 'landscape', 'portrait'],
            description:
                'Crop of the previews. The enlarged view always shows the whole picture.',
        },
    },
};

export const Square = {};
export const TwoColumnsLandscape = {
    args: {
        columns: 2,
        aspect: 'landscape',
        slots: { default: pictures.slice(0, 4) },
    },
};
export const FourColumnsPortrait = {
    args: {
        columns: 4,
        aspect: 'portrait',
        slots: { default: pictures.slice(0, 4) },
    },
};
