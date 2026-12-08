export function initializeSelectPanels(root: ParentNode = document): void {
    for (const group of root.querySelectorAll<HTMLElement>(
        '.ss-select-panels',
    )) {
        if (group.dataset.enhanced) continue;
        const control = group.querySelector<HTMLLabelElement>(
            ':scope > .ss-select-panels__control',
        );
        const select = control?.querySelector('select');
        const panels = Array.from(
            group.querySelectorAll<HTMLElement>(':scope > .ss-select-panel'),
        );
        if (!control || !select || panels.length === 0) continue;

        const values = panels.map((panel) => panel.dataset.value ?? '');
        const initial = group.dataset.initial ?? values[0];
        if (
            values.some((value) => !value) ||
            new Set(values).size !== values.length ||
            !values.includes(initial)
        )
            continue;

        select.append(
            ...panels.map(
                (panel, index) =>
                    new Option(panel.dataset.label ?? '', values[index]),
            ),
        );
        function showSelectedPanel(value: string): void {
            for (const panel of panels) {
                panel.hidden = panel.dataset.value !== value;
            }
        }

        select.value = initial;
        select.addEventListener('change', () =>
            showSelectedPanel(select.value),
        );
        showSelectedPanel(initial);
        group.dataset.enhanced = 'true';
        control.hidden = false;
    }
}

initializeSelectPanels();
