import ColorSwatch from '../../../src/themes/base/components/atoms/ColorSwatch/ColorSwatch.astro';

export default {
    title: 'Atoms/ColorSwatch',
    component: ColorSwatch,
    tags: ['autodocs'],
    parameters: {
        layout: 'centered',
        docs: {
            story: {
                height: '6rem',
            },
        },
    },
    argTypes: {
        color: { control: 'color' },
        label: { control: 'text' },
        fill: { control: 'boolean' },
        hideValue: { control: 'boolean' },
    },
};

export const Dot = {
    args: {
        color: '#134b70',
    },
};

export const WithLabel = {
    args: {
        color: '#a63d24',
        label: 'Brick red',
    },
};

export const Fill = {
    args: {
        color: '#a63d24',
        label: 'Brick red',
        fill: true,
    },
};

export const DotOnly = {
    args: {
        color: '#566b2c',
        hideValue: true,
    },
};

export const FillWithoutValue = {
    args: {
        color: '#566b2c',
        label: 'Olive',
        fill: true,
        hideValue: true,
    },
};

export const LightFill = {
    args: {
        color: '#fffaf4',
        label: 'Cream',
        fill: true,
    },
};
