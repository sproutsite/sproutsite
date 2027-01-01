import type { ImageMetadata } from 'astro';
import agency from '../../../src/content/pages/showcase/logo-strip/_assets/logo-agency.png';
import brand from '../../../src/content/pages/showcase/logo-strip/_assets/logo-brand.png';
import company from '../../../src/content/pages/showcase/logo-strip/_assets/logo-company.png';
import network from '../../../src/content/pages/showcase/logo-strip/_assets/logo-network.png';
import partner from '../../../src/content/pages/showcase/logo-strip/_assets/logo-partner.png';
import studio from '../../../src/content/pages/showcase/logo-strip/_assets/logo-studio.png';
import LogoStrip from '../../../src/themes/base/components/molecules/LogoStrip/LogoStrip.astro';
import LogoStripItem from '../../../src/themes/base/components/molecules/LogoStripItem/LogoStripItem.astro';

// LogoStripItem entries are passed as the default slot. The logos are the
// neutral examples from the Showcase page.
const logo = (image: ImageMetadata, name: string, href?: string) => ({
    component: LogoStripItem,
    props: { image, name, href },
});
const logos = [
    logo(company, 'Company', '/'),
    logo(agency, 'Agency', '/'),
    logo(studio, 'Studio', '/'),
    logo(partner, 'Partner', '/'),
    logo(network, 'Network', '/'),
    logo(brand, 'Brand', '/'),
];

export default {
    title: 'Molecules/LogoStrip',
    component: LogoStrip,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: { size: 'md', grayscale: false, slots: { default: logos } },
    argTypes: {
        size: {
            control: 'inline-radio',
            options: ['sm', 'md', 'lg'],
            description: 'Display height of every logo.',
        },
        grayscale: {
            control: 'boolean',
            description:
                'Grayscale logos; linked logos regain their color on hover and focus.',
        },
    },
};

export const Colors = {};
export const Grayscale = { args: { grayscale: true } };
export const Large = { args: { size: 'lg' } };
