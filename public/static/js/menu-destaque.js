(() => {
    const hero = document.querySelector('.cinema-hero, .stage-hero');
    const menu = document.querySelector('.navbar');
    if (!hero || !menu) return;

    const root = document.documentElement;
    let requestedFrame = false;

    function updateVisibility() {
        requestedFrame = false;
        const revealAfter = Math.min(140, hero.offsetHeight / 4);
        root.classList.toggle('hero-menu-hidden', window.scrollY < revealAfter);
    }

    function scheduleUpdate() {
        if (requestedFrame) return;
        requestedFrame = true;
        requestAnimationFrame(updateVisibility);
    }

    root.classList.add('hero-menu-page');
    updateVisibility();

    function updateMenuHeight() {
        root.style.setProperty('--hero-menu-height', `${menu.offsetHeight}px`);
        scheduleUpdate();
    }

    updateMenuHeight();
    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(updateMenuHeight);
        observer.observe(menu);
        observer.observe(hero);
    } else {
        window.addEventListener('resize', updateMenuHeight);
    }

    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('hero-menu-animated')));
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('pageshow', scheduleUpdate);
})();
