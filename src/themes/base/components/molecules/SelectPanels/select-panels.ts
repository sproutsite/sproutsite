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
        group.dataset.enhanced = 'true';
    }
}

initializeSelectPanels();
