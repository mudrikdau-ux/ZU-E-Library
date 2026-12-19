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
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    revealElements.forEach(el => revealObserver.observe(el));

    // =======================================================
    // 2. FORM VALIDATION & SUBMISSION
    // =======================================================
    const form = document.getElementById('contactForm');
    const successModal = document.getElementById('successModal');
    const closeSuccess = document.getElementById('closeSuccess');

    function markInvalid(input) {
        input.style.borderColor = '#e53935';
        input.style.animation = 'shake 0.4s ease';
        setTimeout(() => {
            input.style.animation = '';
            input.style.borderColor = '';
        }, 400);
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const subject = document.getElementById('subject').value.trim();
            const message = document.getElementById('message').value.trim();

            // Required fields
            if (!name || !email || !subject || !message) {
                form.querySelectorAll('input, textarea').forEach(input => {
                    if (!input.value.trim()) markInvalid(input);
                });
                return;
            }

            // Email format
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                markInvalid(document.getElementById('email'));
                return;
            }

            // Loading state
            const btn = document.getElementById('submitBtn');
            const originalHTML = btn.innerHTML;
            btn.innerHTML = `<i class="bi bi-hourglass-split"></i> <span>${t('contact.sending', 'Sending...')}</span>`;
            btn.disabled = true;

            // Simulate backend request
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.disabled = false;
                form.reset();
                successModal.classList.add('active');
            }, 1500);
        });
    }

    // =======================================================
    // 3. CLOSE SUCCESS MODAL
    // =======================================================
    if (closeSuccess) {
        closeSuccess.addEventListener('click', () => {
            successModal.classList.remove('active');
        });
    }
    if (successModal) {
        successModal.addEventListener('click', (e) => {
            if (e.target === successModal) successModal.classList.remove('active');
        });
    }

    // Esc closes the modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && successModal && successModal.classList.contains('active')) {
            successModal.classList.remove('active');
        }
    });

    // =======================================================
    // 4. SHAKE ANIMATION KEYFRAMES (injected once)
    // =======================================================
    if (!document.getElementById('contactShakeStyle')) {
        const style = document.createElement('style');
        style.id = 'contactShakeStyle';
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                50% { transform: translateX(5px); }
                75% { transform: translateX(-5px); }
            }
        `;
        document.head.appendChild(style);
    }

    // =======================================================
    // 5. LANGUAGE CHANGE — nothing to re-render here
    //    (all strings are data-i18n, so i18n.js handles them)
    // =======================================================
    document.addEventListener('zu:langchange', () => {
        // If the success modal is open when language changes,
        // i18n.js will already have re-translated it via data-i18n
    });

});