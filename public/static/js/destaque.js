(() => {
    const feature = document.querySelector('[data-featured-films]');
    if (!feature) return;

    const picker = feature.querySelector('.feature-picker');
    const status = feature.querySelector('[data-featured-status]');
    const buttons = [...picker.querySelectorAll('button')];
    if (buttons.length < 2) return;

    picker.hidden = false;
    for (const button of buttons) {
        button.addEventListener('click', () => {
            if (button.getAttribute('aria-pressed') === 'true') return;

            for (const option of buttons) {
                const selected = option === button;
                option.setAttribute('aria-pressed', String(selected));
                document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
            }
            status.textContent = `Em destaque: ${button.textContent.trim()}`;
        });
    }
})();
