import mira from '../../../src/content/pages/showcase/avatars/_assets/portrait-mira.png';
import Testimonial from '../../../src/themes/base/components/molecules/Testimonial/Testimonial.astro';

export default {
    title: 'Molecules/Testimonial',
    component: Testimonial,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '22rem' } } },
    args: {
        name: 'Petra Hofmann',
        role: 'Partner, Hofmann Law',
        layout: 'card',
        color: 'primary',
        slots: {
            default:
                '<p>Since the switch, our office simply works. When something breaks, someone is on site the same day.</p>',
        },
    },
    argTypes: {
        name: { control: 'text', description: 'Name of the person quoted.' },
        role: {
            control: 'text',
            description: 'Optional role and company.',
        },
        layout: {
            control: 'inline-radio',
            options: ['card', 'featured'],
            description:
                'card: framed compact quote. featured: one large centered quote.',
        },
        color: {
            control: 'text',
            description:
                'Semantic theme color or CSS hex color of the quote mark and initials. Default primary.',
        },
    },
};

export const Card = {};
export const WithPhoto = { args: { image: mira, name: 'Mira Okafor' } };
export const Featured = { args: { layout: 'featured', image: mira } };
export const WithoutRole = { args: { role: undefined } };
export const SecondaryColor = { args: { color: 'secondary' } };
export const HexColor = { args: { color: '#527b37' } };
export const LongQuote = {
    args: {
        slots: {
            default:
                '<p>We had three different service providers before, and nobody felt responsible. Now one team knows our devices, our software and our people. They plan updates outside our office hours and explain every invoice.</p><p>We would choose them again.</p>',
        },
    },
};
