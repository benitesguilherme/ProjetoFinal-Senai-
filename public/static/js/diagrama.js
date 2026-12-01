const diagram = document.querySelector('[data-diagram]');

if (diagram) {
    const controls = diagram.querySelector('.diagram-controls');
    const viewport = diagram.querySelector('.diagram-viewport');
    const image = viewport.querySelector('img');
    const buttons = [...controls.querySelectorAll('button')];

    controls.hidden = false;
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const fit = button.dataset.width === 'fit';

            viewport.classList.toggle('diagram-zoomed', !fit);
            image.style.width = fit ? '' : button.dataset.width + 'px';
            viewport.scrollTo(0, 0);
            buttons.forEach(option => {
                option.setAttribute('aria-pressed', String(option === button));
            });
        });
    });
}
