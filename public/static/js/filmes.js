(() => {
    const catalogPath = document.currentScript.dataset.catalogPath;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function preparePosterTransition(transition, activation, incoming) {
        if (!transition) return;

        const previous = activation?.from?.url && new URL(activation.from.url);
        const next = activation?.entry?.url && new URL(activation.entry.url);
        const toDetails = previous?.pathname === catalogPath && next?.pathname !== catalogPath;
        const toCatalog = next?.pathname === catalogPath && previous?.pathname !== catalogPath;
        const detail = toDetails ? next : toCatalog ? previous : null;
        const poster = detail && !detail.hash && [...document.querySelectorAll('[data-film-art]')]
            .find(image => image.dataset.filmArt === detail.pathname);

        if (reducedMotion.matches || !poster || !poster.complete || !poster.naturalWidth) {
            transition.skipTransition();
            return;
        }

        poster.classList.add('film-transition-art');

        // Remove o nome após a captura. O navegador pode preservar a página ao voltar.
        const captured = incoming ? transition.ready : transition.finished;
        const reset = () => poster.classList.remove('film-transition-art');
        captured.then(reset, reset);
    }

    window.addEventListener('pageswap', event => {
        preparePosterTransition(event.viewTransition, event.activation, false);
    });

    window.addEventListener('pagereveal', event => {
        preparePosterTransition(event.viewTransition, window.navigation?.activation, true);
    });
})();
