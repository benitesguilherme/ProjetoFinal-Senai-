(() => {
    const preference = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!window.IntersectionObserver) return;

    const iframeHosts = new Set(['www.youtube.com', 'www.youtube-nocookie.com']);
    const visible = new WeakSet();
    const navbar = document.querySelector('.navbar');
    let active;
    let apiPromise;

    function loadPlayerApi() {
        if (window.YT?.Player) return Promise.resolve(window.YT);
        if (apiPromise) return apiPromise;

        apiPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            const timeout = setTimeout(unavailable, 7000);

            function unavailable() {
                clearTimeout(timeout);
                delete window.onYouTubeIframeAPIReady;
                script.remove();
                reject(new Error('Player do YouTube indisponível'));
            }

            window.onYouTubeIframeAPIReady = () => {
                clearTimeout(timeout);
                delete window.onYouTubeIframeAPIReady;
                resolve(window.YT);
            };
            script.addEventListener('error', unavailable, { once: true });
            script.src = 'https://www.youtube.com/iframe_api';
            document.head.append(script);
        }).catch(error => {
            apiPromise = undefined;
            throw error;
        });

        return apiPromise;
    }

    function stop(preview = active) {
        if (!preview || active !== preview) return;

        active = undefined;
        clearTimeout(preview.timer);
        preview.player?.destroy();
        preview.frame?.remove();
    }

    function positionPlayer(frame, card) {
        const bounds = card.getBoundingClientRect();
        const leftSpace = bounds.left - 8;
        const rightSpace = document.documentElement.clientWidth - bounds.right - 8;
        const showOnRight = rightSpace >= 356 || rightSpace >= leftSpace;
        const width = Math.floor(Math.min(384, showOnRight ? rightSpace : leftSpace));
        const height = Math.max(200, Math.round(width * 9 / 16));
        const topLimit = Math.max(8, navbar?.getBoundingClientRect().bottom || 0);
        const bottomLimit = window.innerHeight - height - 8;
        if (width < 200 || bottomLimit < topLimit) return false;

        const top = Math.min(bottomLimit, Math.max(topLimit, bounds.top));
        frame.style.width = `${width}px`;
        frame.style.height = `${height}px`;
        frame.style.left = `${showOnRight ? bounds.width : -width}px`;
        frame.style.top = `${top - bounds.top}px`;
        return true;
    }

    async function play(preview, videoId) {
        const { card } = preview;
        try {
            const youtube = await loadPlayerApi();
            if (active !== preview || document.hidden) return;
            if (!visible.has(card) || card.clientWidth < 200 || card.clientHeight < 200) {
                stop(preview);
                return;
            }

            const frame = document.createElement('iframe');
            if (!positionPlayer(frame, card)) {
                stop(preview);
                return;
            }
            const source = new URL(`https://www.youtube-nocookie.com/embed/${videoId}`);
            source.search = new URLSearchParams({ enablejsapi: '1', playsinline: '1', origin: location.origin, rel: '0' });
            frame.src = source.href;
            frame.title = `Trailer de ${card.dataset.filmTitle}`;
            frame.className = 'film-trailer-player';
            frame.allow = 'autoplay';
            frame.referrerPolicy = 'strict-origin-when-cross-origin';
            card.append(frame);
            preview.frame = frame;
            preview.timer = setTimeout(() => stop(preview), 8000);

            preview.player = new youtube.Player(frame, {
                events: {
                    onReady(event) {
                        if (active !== preview) return;
                        event.target.mute();
                        event.target.playVideo();
                    },
                    onStateChange(event) {
                        if (event.data === youtube.PlayerState.PLAYING) clearTimeout(preview.timer);
                        if (event.data === youtube.PlayerState.ENDED) stop(preview);
                    },
                    onError: () => stop(preview),
                    onAutoplayBlocked: () => stop(preview),
                },
            });
        } catch {
            stop(preview);
        }
    }

    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.intersectionRatio >= .51) {
                visible.add(entry.target);
            } else {
                visible.delete(entry.target);
                if (active?.card === entry.target) stop();
            }
        }
    }, { threshold: .51 });

    for (const card of document.querySelectorAll('[data-trailer]')) {
        let url;
        try {
            url = new URL(card.dataset.trailer);
        } catch {
            continue;
        }
        const id = url?.pathname.match(/^\/embed\/([\w-]{11})\/?$/)?.[1];
        if (!id || url.protocol !== 'https:' || !iframeHosts.has(url.host)) continue;

        observer.observe(card);
        card.addEventListener('pointerenter', event => {
            if (event.pointerType !== 'mouse' || !preference.matches || document.hidden
                || !visible.has(card) || card.clientWidth < 200 || card.clientHeight < 200) return;

            stop();
            const preview = { card };
            active = preview;
            preview.timer = setTimeout(() => play(preview, id), 400);
        });
        card.addEventListener('pointerleave', () => {
            if (active?.card === card) stop();
        });
    }

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') stop();
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
    });
    preference.addEventListener('change', () => stop());
    window.addEventListener('resize', () => stop());
    window.addEventListener('scroll', () => {
        if (active?.frame) stop();
    }, { passive: true });
    window.addEventListener('pagehide', () => stop());
})();
