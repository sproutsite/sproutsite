export const formVariants = ['contact', 'image', 'store', 'lookup'] as const;
export type FormVariant = (typeof formVariants)[number];

export function isFormAction(value: string): boolean {
    if (/[\u0000-\u0020\u007f\\?#]/.test(value) || value.startsWith('//'))
        return false;
    if (value.startsWith('/')) return true;
    if (!value.startsWith('https://')) return false;
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password;
    } catch {
        return false;
    }
}
