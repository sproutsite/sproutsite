import anna from '../../../src/content/pages/showcase/avatars/_assets/portrait-anna.png';
import Avatar from '../../../src/themes/base/components/atoms/Avatar/Avatar.astro';

export default {
    title: 'Atoms/Avatar',
    component: Avatar,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '10rem' } } },
    args: {
        name: 'Anna Berger',
        size: 'md',
        shape: 'circle',
        color: 'primary',
        decorative: false,
    },
    argTypes: {
        name: {
            control: 'text',
            description: 'Full name: image alternative text and initials.',
        },
        size: {
            control: 'inline-radio',
            options: ['sm', 'md', 'lg', 'xl'],
            description: '2.5, 3.5, 5 or 7rem.',
        },
        shape: { control: 'inline-radio', options: ['circle', 'rounded'] },
        color: {
            control: 'text',
            description:
                'Semantic theme color or CSS hex color behind the initials. Default primary.',
        },
        decorative: {
            control: 'boolean',
            description:
                'Hide from screen readers when the name is visible beside the avatar.',
        },
    },
};

export const Initials = {};
export const Photo = { args: { image: anna, size: 'lg' } };
export const Rounded = { args: { image: anna, size: 'lg', shape: 'rounded' } };
export const ExtraLarge = { args: { image: anna, size: 'xl' } };
export const SecondaryInitials = {
    args: { name: 'Jonas Weber', color: 'secondary', size: 'lg' },
};
export const HexInitials = {
    args: { name: 'Mira Okafor', color: '#527b37', size: 'lg' },
};
export const SingleName = { args: { name: 'Support', size: 'lg' } };
