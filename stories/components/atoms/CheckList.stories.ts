import CheckList from '../../../src/themes/base/components/atoms/CheckList/CheckList.astro';

export default {
    title: 'Atoms/CheckList',
    component: CheckList,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: {
        slots: {
            default:
                '<ul><li>Quick start with example prompts</li><li>For Claude Code, Codex, and other agents</li><li>Local preview right in your browser</li></ul>',
        },
    },
};

export const Default = {};
