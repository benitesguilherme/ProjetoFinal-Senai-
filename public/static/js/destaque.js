(() => {
    const feature = document.querySelector('[data-featured-films]');
    if (!feature) return;

    const picker = feature.querySelector('.feature-picker');
    const status = feature.querySelector('[data-featured-status]');
    const buttons = [...picker.querySelectorAll('.feature-choice')];
    if (buttons.length < 2) return;

    const slides = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
        if (reducedMotion.matches || !visible || document.hidden || feature.querySelector('.feature-slide:focus-within, .hero-actions:hover')) return;

        timer = setTimeout(() => {
            showSlide((index + 1) % slides.length);
            schedule();
        }, 4000);
    }

    picker.hidden = false;
    buttons.forEach((button, position) => {
        button.addEventListener('click', () => {
            showSlide(position, true);
            schedule();
        });
    });
    reducedMotion.addEventListener('change', schedule);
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
    schedule();
})();
