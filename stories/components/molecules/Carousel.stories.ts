import heroes from '../../../src/content/pages/showcase/_assets/hero-variants.png';
import cards from '../../../src/content/pages/showcase/_assets/cards.png';
import features from '../../../src/content/pages/showcase/_assets/features.png';
import images from '../../../src/content/pages/showcase/_assets/images.png';
import mockups from '../../../src/content/pages/showcase/_assets/mockups.png';
import typography from '../../../src/content/pages/showcase/_assets/typography.png';
import Carousel from '../../../src/themes/base/components/molecules/Carousel/Carousel.astro';
import CarouselImage from '../../../src/themes/base/components/molecules/CarouselImage/CarouselImage.astro';

// Storybook Astro's configured component slots render the real children.
// CarouselImage only works inside Carousel, so its props are shown in these stories.
const image = (src: typeof heroes, alt: string, caption?: string) => ({
    component: CarouselImage,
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
    title: 'Molecules/Carousel',
    component: Carousel,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '32rem' } } },
    args: {
        columns: 2,
        aspect: 'landscape',
        slots: { default: pictures },
    },
    argTypes: {
        layout: {
            control: 'inline-radio',
            options: ['row', 'center'],
            description:
                'row shows columns pictures side by side; center shows the current picture large with smaller, dimmed neighbors.',
        },
        columns: {
            control: 'inline-radio',
            options: [1, 2, 3],
            description:
                'Pictures visible from 48rem viewport width; phones show one and a part of the next.',
        },
        aspect: {
            control: 'inline-radio',
            options: ['square', 'landscape', 'portrait'],
            description:
                'Crop of the pictures. The enlarged view always shows the whole picture.',
        },
        autoplay: {
            control: { type: 'number', min: 3, max: 30 },
            description:
                'Seconds until the row moves on by itself, with a progress bar and a pause button. Omitted, it never moves on its own.',
        },
        label: {
            control: 'text',
            description:
                'Accessible name; defaults to a localized “Image carousel”.',
        },
    },
};

export const TwoLandscape = {};
export const OneAtATime = {
    args: { columns: 1, slots: { default: pictures.slice(0, 4) } },
};
export const ThreeSquare = {
    args: { columns: 3, aspect: 'square', label: 'Showcase illustrations' },
};
// columns applies only to the row layout.
export const Center = {
    args: { layout: 'center', columns: undefined },
};
export const Autoplay = {
    args: { columns: 1, autoplay: 6, slots: { default: pictures.slice(0, 4) } },
};
