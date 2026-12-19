document.addEventListener('DOMContentLoaded', () => {

    // =======================================================
    // Translation helper — safe fallback if i18n.js isn't loaded
    // =======================================================
    const t = (key, fallback) => {
        if (window.ZU_I18N && typeof ZU_I18N.t === 'function') {
            const val = ZU_I18N.t(key);
            return (val && val !== key) ? val : (fallback || '');
        }
        return fallback || '';
    };

    // =======================================================
    // 1. SCROLL REVEAL
    // =======================================================
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    revealElements.forEach(el => revealObserver.observe(el));

    // =======================================================
    // 2. SMOOTH SCROLL FROM SERVICE CARDS TO DETAIL SECTIONS
    // =======================================================
    document.querySelectorAll('.service-link').forEach(link => {
        link.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || !targetId.startsWith('#')) return;

            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;

            e.preventDefault();

            // Smooth scroll with offset for sticky header
            const offsetTop = targetElement.getBoundingClientRect().top + window.pageYOffset - 100;
            window.scrollTo({ top: offsetTop, behavior: 'smooth' });

            // Highlight pulse
            document.querySelectorAll('.detail-row.highlight').forEach(el => el.classList.remove('highlight'));
            targetElement.classList.add('highlight');
            setTimeout(() => targetElement.classList.remove('highlight'), 1600);
        });
    });

    // =======================================================
    // 3. STEP LINKS — FALLBACK NAVIGATION (safety)
    // =======================================================
    document.querySelectorAll('.step-link').forEach(step => {
        if (!step.getAttribute('href')) {
            step.addEventListener('click', () => {
                const number = step.querySelector('.step-number')?.textContent.trim();
                if (number === '1') window.location.href = 'auth/signup.html';
                else if (number === '2') window.location.href = 'explore.html';
                else if (number === '3') window.location.href = 'workspace.html';
            });
        }
    });

    // =======================================================
    // 4. LANGUAGE CHANGE — refresh dynamic content if needed
    // =======================================================
    document.addEventListener('zu:langchange', () => {
        // Nothing to re-render here — all strings are data-i18n
        // But if anything dynamic is added in future, use t() inside this handler.
    });

});