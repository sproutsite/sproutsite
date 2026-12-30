import ContactCard from '../../../src/themes/base/components/molecules/ContactCard/ContactCard.astro';
import OpeningTime from '../../../src/themes/base/components/molecules/OpeningTime/OpeningTime.astro';

// OpeningTime rows are passed as the default slot.
export default {
    title: 'Molecules/ContactCard',
    component: ContactCard,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: {
        title: 'Ferncastle IT',
        address: 'Altmarkt 1, 01067 Dresden',
        phone: '+49 351 1234567',
        email: 'hello@example.com',
        note: 'Closed on public holidays.',
        headingLevel: 3,
    },
    argTypes: {
        title: { control: 'text', description: 'Heading of the card.' },
        address: {
            control: 'text',
            description: 'Postal address; each comma starts a new line.',
        },
        phone: {
            control: 'text',
            description: 'Phone number as written; becomes a tel: link.',
        },
        email: {
            control: 'text',
            description: 'Email address; becomes a mailto: link.',
        },
        note: {
            control: 'text',
            description: 'Short line below the opening hours.',
        },
        headingLevel: {
            control: 'inline-radio',
            options: [2, 3, 4, 5, 6],
            description: 'Heading level of the title.',
        },
    },
};

const time = (days: string, hours: string) => ({
    component: OpeningTime,
    props: { days, hours },
});

export const WithOpeningHours = {
    args: {
        slots: {
            default: [
                time('Monday to Friday', '8:00–17:00'),
                time('Saturday', '9:00–12:00'),
                time('Sunday', 'Closed'),
            ],
        },
    },
};

export const ContactDetailsOnly = {
    args: { note: undefined, slots: {} },
};
