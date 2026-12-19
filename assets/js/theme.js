/* =========================================================
   E-LIBRARY — THEME MANAGER
   Handles dark/light theme switching, persistence, and sync
   ========================================================= */
(function () {
    'use strict';

    const STORAGE_KEY = 'theme';          // 'dark' | 'light'
    const SYSTEM_DARK = window.matchMedia('(prefers-color-scheme: dark)');

    // Prevent flash of wrong theme — must run synchronously
    function applyThemeImmediately(theme) {
        const html = document.documentElement;
        html.classList.add('no-transition');
        html.setAttribute('data-theme', theme);
        // Remove no-transition after a frame
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                html.classList.remove('no-transition');
            });
        });
    }

    // Determine initial theme: saved → system → default dark
    function getInitialTheme() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'dark' || saved === 'light') return saved;
        return SYSTEM_DARK.matches ? 'dark' : 'light';
    }

    const currentTheme = getInitialTheme();
    applyThemeImmediately(currentTheme);

    // ---- Public API ----
    window.DL = window.DL || {};

    window.DL.theme = {
        /**
         * Get current theme ('dark' or 'light')
         */
        get() {
            return document.documentElement.getAttribute('data-theme') || 'light';
        },

        /**
         * Set theme explicitly
         * @param {'dark'|'light'} theme
         */
        set(theme) {
            if (theme !== 'dark' && theme !== 'light') return;
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem(STORAGE_KEY, theme);
            syncAllToggles(theme);
            window.dispatchEvent(new CustomEvent('dl:themechange', { detail: { theme } }));
        },

        /**
         * Toggle between dark and light
         */
        toggle() {
            this.set(this.get() === 'dark' ? 'light' : 'dark');
        },

        /**
         * Check if dark mode is active
         */
        isDark() {
            return this.get() === 'dark';
        }
    };

    // ---- Sync toggle elements ----
    function syncAllToggles(theme) {
        // Old style: checkbox switches
        document.querySelectorAll('#themeSwitch, [data-theme-switch]').forEach(el => {
            if (el.type === 'checkbox') {
                el.checked = (theme === 'dark');
            }
        });

        // New style: .theme-switch buttons
        document.querySelectorAll('.theme-switch').forEach(btn => {
            btn.setAttribute('aria-checked', String(theme === 'dark'));
        });
    }

    // ---- Wire up toggles on DOMContentLoaded ----
    document.addEventListener('DOMContentLoaded', () => {
        const initial = window.DL.theme.get();
        syncAllToggles(initial);

        // Old checkbox toggles
        document.querySelectorAll('#themeSwitch, [data-theme-switch]').forEach(el => {
            if (el.type !== 'checkbox') return;
            el.checked = (initial === 'dark');
            el.addEventListener('change', (e) => {
                window.DL.theme.set(e.target.checked ? 'dark' : 'light');
            });
        });

        // New .theme-switch button toggles
        document.querySelectorAll('.theme-switch').forEach(btn => {
            btn.setAttribute('aria-checked', String(initial === 'dark'));
            btn.addEventListener('click', () => {
                window.DL.theme.toggle();
            });
        });
    });

    // ---- Listen to system preference changes ----
    if (SYSTEM_DARK.addEventListener) {
        SYSTEM_DARK.addEventListener('change', (e) => {
            // Only auto-switch if user hasn't explicitly set a preference
            if (!localStorage.getItem(STORAGE_KEY)) {
                window.DL.theme.set(e.matches ? 'dark' : 'light');
            }
        });
    }

    // ---- Sync across tabs ----
    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
            document.documentElement.setAttribute('data-theme', e.newValue);
            syncAllToggles(e.newValue);
        }
    });
})();