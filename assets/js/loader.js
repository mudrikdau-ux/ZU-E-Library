/* Universal 3D Book Loader — runs on every page */
(function () {
    'use strict';

    if (window.__bookLoaderInit) return;
    window.__bookLoaderInit = true;

    const LOADER_ID = 'loader';
    const HIDE_DELAY = 1800;

    function injectLoader() {
        if (document.getElementById(LOADER_ID)) return;

        const loaderHTML = `
            <div id="${LOADER_ID}" class="book-loader" aria-hidden="true">
                <div class="loader-scene">
                    <div class="book">
                        <div class="book__back"></div>
                        <div class="book__pages"></div>
                        <div class="book__cover"></div>
                    </div>
                    <div class="loader-glow"></div>
                </div>
                <div class="loader-text">
                    <h2>E-Library</h2>
                    <p>Opening the doors to knowledge...</p>
                    <div class="loader-progress"><span></span></div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('afterbegin', loaderHTML);
    }

    if (document.body) {
        injectLoader();
    } else {
        document.addEventListener('DOMContentLoaded', injectLoader, { once: true });
    }

    window.addEventListener('DOMContentLoaded', () => {
        const loader = document.getElementById(LOADER_ID);
        if (!loader) return;

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
            loader.classList.add('hidden');
            return;
        }

        document.body.style.overflow = 'hidden';

        setTimeout(() => {
            loader.classList.add('hidden');
            document.body.style.overflow = '';
        }, HIDE_DELAY);
    });
})();