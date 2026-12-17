import anna from '../../../src/content/pages/showcase/avatars/_assets/portrait-anna.png';
import TeamMember from '../../../src/themes/base/components/molecules/TeamMember/TeamMember.astro';

export default {
    title: 'Molecules/TeamMember',
    component: TeamMember,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '24rem' } } },
    args: {
        name: 'Anna Berger',
        role: 'Managing director',
        image: anna,
        layout: 'vertical',
        variant: 'box',
        headingLevel: 3,
        slots: {
            default:
                '<p>Founded the company in 2006 and still answers the phone on Mondays.</p>',
        },
    },
    argTypes: {
        name: { control: 'text' },
        role: { control: 'text', description: 'Job title or responsibility.' },
        layout: {
            control: 'inline-radio',
            options: ['vertical', 'horizontal'],
            description:
                'vertical: centered with a large avatar. horizontal: avatar beside the text.',
        },
        variant: {
            control: 'inline-radio',
            options: ['box', 'plain'],
            description: 'box: framed white surface. plain: no frame.',
        },
        color: {
            control: 'text',
            description:
                'Semantic theme color or CSS hex color behind the initials without an image.',
        },
        headingLevel: {
            control: 'inline-radio',
            options: [2, 3, 4, 5, 6],
            description: 'Heading level of the name. Default 3.',
        },
    },
};

export const Vertical = {};
export const Horizontal = { args: { layout: 'horizontal' } };
export const Plain = { args: { variant: 'plain' } };
export const Initials = {
    args: { image: undefined, name: 'Jonas Weber', role: 'Technician' },
};
export const WithoutText = { args: { slots: undefined } };
export const LongName = {
    args: {
        layout: 'horizontal',
        name: 'Dr. Maximiliane Schulze-Hohenstein',
        role: 'Data protection officer and head of compliance',
    },
};
