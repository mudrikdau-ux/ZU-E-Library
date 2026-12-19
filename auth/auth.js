document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // Translation helper — safe fallback if i18n.js isn't loaded
    // =========================================================
    const t = (key, fallback) => {
        if (window.ZU_I18N && typeof ZU_I18N.t === 'function') {
            const val = ZU_I18N.t(key);
            return (val && val !== key) ? val : (fallback || '');
        }
        return fallback || '';
    };

    // =========================================================
    // CONSTANTS
    // =========================================================
    const DASHBOARD_URL = '../dashboard/index.html';

    // =========================================================
    // 1. PASSWORD VISIBILITY TOGGLE
    // =========================================================
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.getAttribute('data-target'));
            if (!input) return;
            const icon = btn.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('bi-eye', 'bi-eye-slash');
                btn.setAttribute('aria-label', 'Hide password');
            } else {
                input.type = 'password';
                icon.classList.replace('bi-eye-slash', 'bi-eye');
                btn.setAttribute('aria-label', 'Show password');
            }
        });
    });

    // =========================================================
    // 2. VALIDATION HELPERS
    // =========================================================
    function showError(input) {
        const group = input.closest('.input-group');
        if (group) group.classList.add('error');
    }
    function clearError(input) {
        const group = input.closest('.input-group');
        if (group) group.classList.remove('error');
    }

    document.querySelectorAll('.input-group input').forEach(input => {
        input.addEventListener('input', () => clearError(input));
    });

    // =========================================================
    // 3. SIGN UP PAGE
    // =========================================================
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        const termsModal = document.getElementById('termsModal');
        const openTerms = document.getElementById('openTerms');
        const closeTerms = document.getElementById('closeTerms');
        const termsScroll = document.getElementById('termsScroll');
        const acceptTermsBtn = document.getElementById('acceptTermsBtn');
        const termsCheckbox = document.getElementById('termsCheckbox');
        const successOverlay = document.getElementById('successOverlay');
        const submitBtn = document.getElementById('submitBtn');

        // Open/close terms modal
        openTerms.addEventListener('click', (e) => {
            e.preventDefault();
            termsModal.classList.add('active');
            termsScroll.scrollTop = 0;
            acceptTermsBtn.classList.remove('enabled');
        });
        closeTerms.addEventListener('click', () => termsModal.classList.remove('active'));
        termsModal.addEventListener('click', (e) => {
            if (e.target === termsModal) termsModal.classList.remove('active');
        });

        // Enable "I Accept" when scrolled to bottom
        termsScroll.addEventListener('scroll', () => {
            const isAtBottom = termsScroll.scrollHeight - termsScroll.scrollTop <= termsScroll.clientHeight + 10;
            if (isAtBottom) acceptTermsBtn.classList.add('enabled');
        });

        // Accept terms
        acceptTermsBtn.addEventListener('click', () => {
            termsCheckbox.checked = true;
            termsModal.classList.remove('active');
            termsCheckbox.style.accentColor = 'var(--primary-green)';
        });

        // Submit sign-up form
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            let isValid = true;

            const fullname = document.getElementById('fullname');
            const email = document.getElementById('email');
            const username = document.getElementById('username');
            const password = document.getElementById('password');
            const confirmPassword = document.getElementById('confirmPassword');

            if (!fullname.value.trim()) { showError(fullname); isValid = false; }
            if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) { showError(email); isValid = false; }
            if (username.value.trim().length < 3) { showError(username); isValid = false; }
            if (password.value.length < 8) { showError(password); isValid = false; }
            if (password.value !== confirmPassword.value) { showError(confirmPassword); isValid = false; }

            if (!termsCheckbox.checked) {
                const label = termsCheckbox.closest('.checkbox-group');
                if (label) {
                    label.style.color = '#ef4444';
                    setTimeout(() => { label.style.color = ''; }, 2500);
                }
                isValid = false;
            }

            if (!isValid) return;

            // Save user data
            try {
                const user = {
                    fullname: fullname.value.trim(),
                    email: email.value.trim().toLowerCase(),
                    username: username.value.trim().toLowerCase(),
                    password: password.value,
                    createdAt: Date.now()
                };

                const users = JSON.parse(localStorage.getItem('zu_users') || '[]');

                // Prevent duplicate email/username
                if (users.some(u => u.email === user.email || u.username === user.username)) {
                    showError(email);
                    showError(username);
                    return;
                }

                users.push(user);
                localStorage.setItem('zu_users', JSON.stringify(users));
            } catch (err) { /* ignore storage errors */ }

            // Show success animation
            submitBtn.disabled = true;
            successOverlay.classList.add('active');

            // After signup, send to sign-in so the user can log in
            setTimeout(() => {
                window.location.href = 'signin.html';
            }, 3000);
        });
    }

    // =========================================================
    // 4. SIGN IN PAGE
    // =========================================================
    const signinForm = document.getElementById('signinForm');
    if (signinForm) {
        const successOverlay = document.getElementById('successOverlay');
        const submitBtn = document.getElementById('submitBtn');
        const rememberCheckbox = document.getElementById('rememberMe');

        signinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            let isValid = true;

            const loginId = document.getElementById('loginId');
            const password = document.getElementById('password');

            if (!loginId.value.trim()) { showError(loginId); isValid = false; }
            if (!password.value) { showError(password); isValid = false; }

            if (!isValid) return;

            const users = JSON.parse(localStorage.getItem('zu_users') || '[]');
            const id = loginId.value.trim().toLowerCase();
            const user = users.find(u =>
                (u.email === id || u.username === id) && u.password === password.value
            );

            let loggedInUser = null;

            if (!user) {
                // Demo-friendly fallback: if no accounts exist yet, allow login
                if (users.length === 0) {
                    loggedInUser = {
                        fullname: loginId.value.trim(),
                        email: loginId.value.trim(),
                        username: loginId.value.trim(),
                        loggedInAt: Date.now()
                    };
                } else {
                    showError(loginId);
                    showError(password);
                    return;
                }
            } else {
                loggedInUser = {
                    fullname: user.fullname,
                    email: user.email,
                    username: user.username,
                    loggedInAt: Date.now()
                };
            }

            // Save session
            try {
                localStorage.setItem('zu_user', JSON.stringify(loggedInUser));
                if (rememberCheckbox && rememberCheckbox.checked) {
                    localStorage.setItem('zu_remember', 'true');
                } else {
                    localStorage.removeItem('zu_remember');
                }
            } catch (err) { /* ignore storage errors */ }

            // Show success + redirect to dashboard
            submitBtn.disabled = true;
            successOverlay.classList.add('active');

            setTimeout(() => {
                window.location.href = DASHBOARD_URL;
            }, 3000);
        });

        // Forgot password modal
        const forgotLink = document.getElementById('forgotLink');
        const forgotModal = document.getElementById('forgotModal');
        const closeForgot = document.getElementById('closeForgot');
        const sendResetBtn = document.getElementById('sendResetBtn');
        const resetEmail = document.getElementById('resetEmail');

        if (forgotLink) {
            forgotLink.addEventListener('click', (e) => {
                e.preventDefault();
                forgotModal.classList.add('active');
            });
        }
        if (closeForgot) {
            closeForgot.addEventListener('click', () => forgotModal.classList.remove('active'));
        }
        if (forgotModal) {
            forgotModal.addEventListener('click', (e) => {
                if (e.target === forgotModal) forgotModal.classList.remove('active');
            });
        }
        if (sendResetBtn) {
            sendResetBtn.addEventListener('click', () => {
                const email = (resetEmail.value || '').trim();
                if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
                    resetEmail.closest('.input-group').classList.add('error');
                    return;
                }
                resetEmail.closest('.input-group').classList.remove('error');

                sendResetBtn.textContent = t('auth.resetSent', 'Reset link sent ✓');
                sendResetBtn.disabled = true;

                setTimeout(() => {
                    forgotModal.classList.remove('active');
                    sendResetBtn.textContent = t('auth.sendResetLink', 'Send Reset Link');
                    sendResetBtn.disabled = false;
                    resetEmail.value = '';
                }, 1800);
            });
        }
    }

    // =========================================================
    // 5. ESC CLOSES MODALS
    // =========================================================
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        ['termsModal', 'forgotModal'].forEach(id => {
            const m = document.getElementById(id);
            if (m && m.classList.contains('active')) m.classList.remove('active');
        });
    });

});