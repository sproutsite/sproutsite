import poster from '../../../src/content/pages/showcase/videos/_assets/video-poster.png';
import VideoEmbed from '../../../src/themes/base/components/molecules/VideoEmbed/VideoEmbed.astro';

// Nothing is requested from YouTube until “Play video” is clicked.
export default {
    title: 'Molecules/VideoEmbed',
    component: VideoEmbed,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '36rem' } } },
    args: {
        provider: 'youtube',
        id: '37aEF6uFIPs',
        title: 'Sproutsite logo animation',
        image: poster,
        privacyPolicy: '/privacy-policy/',
    },
    argTypes: {
        provider: {
            control: 'inline-radio',
            options: ['youtube'],
            description: 'Video service.',
        },
        id: {
            control: 'text',
            description:
                'The 11-character video ID, for example from youtube.com/watch?v=….',
        },
        title: {
            control: 'text',
            description:
                'What the video shows; shown on the placeholder and names the player.',
        },
        start: {
            control: { type: 'number', min: 0 },
            description: 'Second at which playback starts.',
        },
        image: {
            control: false,
            description: 'Local preview image behind the notice.',
        },
        privacyPolicy: {
            control: 'text',
            description: 'Website path of the privacy policy.',
        },
    },
};

export const WithPreviewImage = {};
export const WithoutImage = {
    args: {
        image: undefined,
        title: 'Sproutsite logo animation from 0:02',
        start: 2,
    },
};
