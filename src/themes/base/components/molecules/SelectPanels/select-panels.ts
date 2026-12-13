/** Text of the visible panel's code block, or of the whole panel without one. */
function panelText(panel: HTMLElement): string {
    // With a toggle, copy only the version that is currently shown.
    const variant = panel.querySelector<HTMLElement>(
        '.ss-select-panel-variant:not([hidden])',
    );
    if (variant) panel = variant;
    // Expressive Code keeps the exact source on its copy button, with U+007F for line breaks.
    const source =
        panel.querySelector<HTMLElement>('button[data-code]')?.dataset.code;
    if (source) return source.replace(/\u007f/g, '\n');
    const content =
        panel.querySelector<HTMLElement>('pre') ??
        panel.querySelector<HTMLElement>('.ss-select-panel__content');
    return content?.innerText.trim() ?? '';
}

function setUpCopy(group: HTMLElement, panels: HTMLElement[]): void {
    const copy = group.querySelector<HTMLElement>(
        ':scope > .ss-select-panels__copy',
    );
    const button = copy?.querySelector('button');
    const status = copy?.querySelector<HTMLElement>(
        '.ss-select-panels__copy-status',
    );
    if (!copy || !button || !status || !navigator.clipboard) return;
    let reset: number | undefined;
    button.addEventListener('click', async () => {
        const panel = panels.find((item) => !item.hidden);
        if (!panel) return;
        try {
            await navigator.clipboard.writeText(panelText(panel));
            status.textContent = copy.dataset.copied ?? '';
        } catch {
            status.textContent = copy.dataset.failed ?? '';
        }
        window.clearTimeout(reset);
        reset = window.setTimeout(() => (status.textContent = ''), 4000);
    });
    copy.hidden = false;
}

/** Switches every panel between its first (off) and second (on) version. */
function setUpToggle(group: HTMLElement, panels: HTMLElement[]): void {
    const label = group.querySelector<HTMLLabelElement>(
        ':scope > .ss-select-panels__toggle',
    );
    const input = label?.querySelector('input');
    if (!label || !input) return;
    const versions = panels.map((panel) =>
        Array.from(
            panel.querySelectorAll<HTMLElement>(
                ':scope > .ss-select-panel__content > .ss-select-panel-variant',
            ),
        ),
    );
    if (versions.some((items) => items.length !== 2)) return;
    const text = label.querySelector<HTMLElement>(
        '.ss-select-panels__toggle-text',
    );
    function show(on: boolean): void {
        // The label names what the current position does.
        if (text)
            text.textContent = (on ? text.dataset.on : text.dataset.off) ?? '';
        for (const [off, onVersion] of versions) {
            off.hidden = on;
            onVersion.hidden = !on;
        }
    }
    input.addEventListener('change', () => show(input.checked));
    show(input.checked);
    label.hidden = false;
}

export function initializeSelectPanels(root: ParentNode = document): void {
    for (const group of root.querySelectorAll<HTMLElement>(
        '.ss-select-panels',
    )) {
        if (group.dataset.enhanced) continue;
        const panels = Array.from(
            group.querySelectorAll<HTMLElement>(':scope > .ss-select-panel'),
        );
        if (panels.length === 0) continue;

        const values = panels.map((panel) => panel.dataset.value ?? '');
        const initial = group.dataset.initial ?? values[0];
        if (
            values.some((value) => !value) ||
            new Set(values).size !== values.length ||
            !initial ||
            !values.includes(initial)
        )
            continue;

        function showSelectedPanel(value: string): void {
            for (const panel of panels) {
                panel.hidden = panel.dataset.value !== value;
            }
        }

        const buttons = group.querySelector<HTMLElement>(
            ':scope > .ss-select-panels__buttons',
        );
        const control = group.querySelector<HTMLLabelElement>(
            ':scope > .ss-select-panels__control',
        );
        const select = control?.querySelector('select');
        if (buttons) {
            const check = buttons.querySelector<HTMLTemplateElement>(
                ':scope > template.ss-select-panels__check',
            );
            const items = panels.map((panel, index) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'ss-select-panels__button';
                button.dataset.value = values[index];
                const icon = panel.querySelector<HTMLTemplateElement>(
                    ':scope > template.ss-select-panel__icon',
                );
                if (icon) button.append(icon.content.cloneNode(true));
                const text = document.createElement('span');
                text.className = 'ss-select-panels__button-label';
                text.textContent = panel.dataset.label ?? '';
                button.append(text);
                if (check) {
                    const mark = document.createElement('span');
                    mark.className = 'ss-select-panels__button-check';
                    mark.append(check.content.cloneNode(true));
                    button.append(mark);
                }
                return button;
            });
            function choose(value: string): void {
                for (const button of items)
                    button.setAttribute(
                        'aria-pressed',
                        String(button.dataset.value === value),
                    );
                showSelectedPanel(value);
            }
            for (const button of items)
                button.addEventListener('click', () =>
                    choose(button.dataset.value ?? ''),
                );
            buttons.append(...items);
            choose(initial);
            buttons.hidden = false;
        } else if (control && select) {
            select.append(
                ...panels.map(
                    (panel, index) =>
                        new Option(panel.dataset.label ?? '', values[index]),
                ),
            );
            select.value = initial;
            select.addEventListener('change', () =>
                showSelectedPanel(select.value),
            );
            showSelectedPanel(initial);
            control.hidden = false;
        } else continue;
        setUpToggle(group, panels);
        setUpCopy(group, panels);
        group.dataset.enhanced = 'true';
    }
}

initializeSelectPanels();
