/* ============================================================
   E-LIBRARY — MAIN SHARED SCRIPT
   Theme · Sidebar · Language · Smooth scroll · Particles
   Counters · Parallax · Toast · Year

   Integrates with assets/js/i18n.js (ZU_I18N) when present.
   ============================================================ */

/* ---------- TOAST HELPER (global, subtle notifications) ---------- */
function showToast(message) {
    const existing = document.getElementById('globalToast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        background: var(--c-primary, #1f4e3a);
        color: #fff;
        padding: 14px 28px;
        border-radius: 50px;
        font-size: 14px;
        font-weight: 500;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 100000;
        transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        font-family: 'Inter', sans-serif;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
        toast.style.transform = 'translateX(-50%) translateY(100px)';
        setTimeout(() => toast.remove(), 400);
    }, 2000);
}

document.addEventListener('DOMContentLoaded', () => {

    /* ============================================================
       1. THEME TOGGLE
       ============================================================ */
    const themeSwitch = document.getElementById('themeSwitch')
                     || document.getElementById('themeToggle');
    const html = document.documentElement;

    const savedTheme = localStorage.getItem('theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);

    if (themeSwitch) {
        // Support both checkbox-style and switch-style controls
        if (themeSwitch.type === 'checkbox') {
            themeSwitch.checked = (savedTheme === 'dark');
        } else {
            themeSwitch.setAttribute('aria-checked', savedTheme === 'dark' ? 'true' : 'false');
        }

        const applyTheme = (isDark) => {
            const theme = isDark ? 'dark' : 'light';
            html.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
            // Also keep admin theme in sync if used by admin pages
            localStorage.setItem('adminTheme', theme);
            document.dispatchEvent(new CustomEvent('zu:themechange', { detail: { theme } }));
        };

        if (themeSwitch.type === 'checkbox') {
            themeSwitch.addEventListener('change', (e) => applyTheme(e.target.checked));
        } else {
            themeSwitch.addEventListener('click', () => {
                const isDark = html.getAttribute('data-theme') === 'dark';
                const next = !isDark;
                themeSwitch.setAttribute('aria-checked', next ? 'true' : 'false');
                applyTheme(next);
            });
        }
    }

    /* ============================================================
       2. SIDEBAR / DRAWER MENU
       ============================================================ */
    const hamburger = document.getElementById('hamburger')
                   || document.getElementById('mobileMenuBtn');
    const sidebar   = document.getElementById('sidebar')
                   || document.getElementById('mobileDrawer');
    const closeMenu = document.getElementById('closeMenu');
    const overlay   = document.getElementById('menuOverlay');
    const navLinks  = document.querySelectorAll('.sidebar-nav a, .drawer-nav a');

    function toggleMenu() {
        if (!sidebar) return;
        const isOpen = sidebar.classList.toggle('active')
                    || sidebar.classList.toggle('is-open');
        overlay?.classList.toggle('active');
        hamburger?.classList.toggle('is-open');
        hamburger?.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    hamburger?.addEventListener('click', toggleMenu);
    closeMenu?.addEventListener('click', toggleMenu);
    overlay?.addEventListener('click', toggleMenu);

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar &&
            (sidebar.classList.contains('active') || sidebar.classList.contains('is-open'))) {
            toggleMenu();
        }
    });

    // Highlight active link & close on click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(l => l.classList.remove('active'));
            const href = link.getAttribute('href') || '';
            if (href.startsWith('#') || link.classList.contains('is-active')) {
                link.classList.add('active');
            }
            if (sidebar && (sidebar.classList.contains('active') || sidebar.classList.contains('is-open'))) {
                toggleMenu();
            }
        });
    });

    /* ============================================================
       3. LANGUAGE TOGGLE — synced with i18n.js (ZU_I18N)
       ============================================================ */
    const langBtn = document.getElementById('langToggle')
                 || document.getElementById('langSwitch');
    const LANG_KEY = 'e-library-lang';

    // Initialize current language: prefer i18n's storage, fall back to legacy key
    let currentLang = 'EN';
    if (window.ZU_I18N && typeof ZU_I18N.getLang === 'function') {
        currentLang = ZU_I18N.getLang().toUpperCase();
    } else {
        currentLang = (localStorage.getItem(LANG_KEY) || 'EN').toUpperCase();
    }

    function updateLangLabel(lang) {
        if (!langBtn) return;
        // Simple label button (e.g. <button><i class="bi bi-globe"></i> <span>EN</span></button>)
        if (!langBtn.classList.contains('lang-switch')) {
            const label = langBtn.querySelector('span');
            if (label) label.textContent = lang;
        } else {
            // Multi-button group (EN / SW)
            langBtn.querySelectorAll('.lang-btn').forEach(b => {
                const isActive = (b.dataset.lang || '').toUpperCase() === lang;
                b.classList.toggle('is-active', isActive);
                b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });
            langBtn.setAttribute('data-active', lang.toLowerCase());
        }
    }

    // Apply initial label
    updateLangLabel(currentLang);

    if (langBtn) {
        langBtn.addEventListener('click', (e) => {
            if (langBtn.classList.contains('lang-switch')) {
                // Multi-button: user clicked a specific language button
                const btn = e.target.closest('.lang-btn');
                if (!btn) return;
                const lang = (btn.dataset.lang || 'EN').toUpperCase();
                currentLang = lang;
                if (window.ZU_I18N && typeof ZU_I18N.setLang === 'function') {
                    ZU_I18N.setLang(lang.toLowerCase());
                } else {
                    localStorage.setItem(LANG_KEY, lang);
                }
            } else {
                // Single toggle button
                if (window.ZU_I18N && typeof ZU_I18N.toggleLang === 'function') {
                    const next = ZU_I18N.toggleLang(); // returns 'en' or 'sw'
                    currentLang = next.toUpperCase();
                } else {
                    currentLang = currentLang === 'EN' ? 'SW' : 'EN';
                    localStorage.setItem(LANG_KEY, currentLang);
                }
            }

            updateLangLabel(currentLang);

            // Toast confirmation
            const isSw = currentLang === 'SW';
            if (window.ZU_I18N && typeof ZU_I18N.t === 'function') {
                showToast(ZU_I18N.t(isSw ? 'common.success' : 'common.success') + ' — ' + (isSw ? 'Kiswahili' : 'English'));
            } else {
                showToast(isSw ? 'Lugha: Kiswahili' : 'Language: English');
            }
        });
    }

    // If ZU_I18N exists and its language changes elsewhere, sync the label
    document.addEventListener('zu:langchange', (e) => {
        const lang = (e.detail && e.detail.lang ? e.detail.lang : 'en').toUpperCase();
        currentLang = lang;
        updateLangLabel(lang);
    });

    /* ============================================================
       4. SMOOTH SCROLL
       ============================================================ */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    /* ============================================================
       5. ABOUT HERO — FLOATING PARTICLES
       ============================================================ */
    const particleLayer = document.getElementById('particles');
    if (particleLayer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const count = 24;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('span');
            p.style.left = Math.random() * 100 + '%';
            p.style.top = (60 + Math.random() * 40) + '%';
            p.style.animationDelay = (Math.random() * 12) + 's';
            p.style.animationDuration = (10 + Math.random() * 8) + 's';
            p.style.opacity = 0;
            particleLayer.appendChild(p);
        }
    }

    /* ============================================================
       6. NUMBER COUNTERS
       ============================================================ */
    const counters = document.querySelectorAll('[data-count]');
    if (counters.length) {
        const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

        const animateCount = (el) => {
            const target = parseInt(el.dataset.count, 10) || 0;
            const suffix = el.dataset.suffix || '';
            const duration = 1600;
            const start = performance.now();

            const step = (now) => {
                const t = Math.min((now - start) / duration, 1);
                const val = Math.round(target * easeOutCubic(t));
                el.textContent = val.toLocaleString() + suffix;
                if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        };

        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });

        counters.forEach(c => io.observe(c));
    }

    /* ============================================================
       7. HERO PARALLAX (glows)
       ============================================================ */
    const hero = document.querySelector('.about-hero');
    if (hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const g1 = hero.querySelector('.about-hero__glow--1');
        const g2 = hero.querySelector('.about-hero__glow--2');
        let rafId = null;

        const onScroll = () => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                const y = window.scrollY;
                if (y < hero.offsetHeight) {
                    if (g1) g1.style.transform = `translate(${y * 0.06}px, ${y * 0.08}px)`;
                    if (g2) g2.style.transform = `translate(${-y * 0.05}px, ${-y * 0.06}px)`;
                }
                rafId = null;
            });
        };

        window.addEventListener('scroll', onScroll, { passive: true });
    }

    /* ============================================================
       8. CURRENT YEAR
       ============================================================ */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ============================================================
       9. HEADER SCROLL STATE
       (adds 'scrolled' class for compact sticky look)
       ============================================================ */
    const header = document.querySelector('.header');
    if (header) {
        const updateHeader = () => {
            header.classList.toggle('scrolled', window.scrollY > 40);
        };
        updateHeader();
        window.addEventListener('scroll', updateHeader, { passive: true });
    }

});