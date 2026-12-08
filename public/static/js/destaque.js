(() => {
    const feature = document.querySelector('[data-featured-films]');
    if (!feature) return;

    const picker = feature.querySelector('.feature-picker');
    const status = feature.querySelector('[data-featured-status]');
    const rotation = picker.querySelector('[data-featured-rotation]');
    const buttons = [...picker.querySelectorAll('.feature-choice')];
    if (buttons.length < 2) return;

    const slides = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reducedMotion.matches;
    let visible = !('IntersectionObserver' in window);
    let index = 0;
    let timer;

    function showSlide(next, announce = false) {
        index = next;
        buttons.forEach((button, position) => {
            const selected = position === index;
            button.setAttribute('aria-pressed', String(selected));
            slides[position].hidden = !selected;
        });
        if (announce) status.textContent = `Em destaque: ${buttons[index].textContent.trim()}`;
    }

    function schedule() {
        clearTimeout(timer);
        if (paused || !visible || document.hidden || feature.querySelector('.feature-slide:focus-within, .hero-actions:hover')) return;

        timer = setTimeout(() => {
            showSlide((index + 1) % slides.length);
            schedule();
        }, 4000);
    }

    function updateRotation() {
        rotation.setAttribute('aria-label', paused ? 'Iniciar troca automática de filmes' : 'Pausar troca automática de filmes');
        rotation.querySelector('i').className = paused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
        schedule();
    }

    picker.hidden = false;
    buttons.forEach((button, position) => {
        button.addEventListener('click', () => {
            showSlide(position, true);
            schedule();
        });
    });
    rotation.addEventListener('click', () => {
        paused = !paused;
        updateRotation();
    });
    reducedMotion.addEventListener('change', event => {
        paused = event.matches;
        updateRotation();
    });
    document.addEventListener('visibilitychange', schedule);
    feature.addEventListener('focusin', schedule);
    feature.addEventListener('focusout', () => requestAnimationFrame(schedule));
    for (const actions of feature.querySelectorAll('.hero-actions')) {
        actions.addEventListener('pointerenter', schedule);
        actions.addEventListener('pointerleave', schedule);
    }
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.intersectionRatio >= .35;
            schedule();
        }, { threshold: .35 });
        observer.observe(feature);
    }
    updateRotation();
})();
