document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // SHARED: THEME / LANG / SIDEBAR / NOTIF / PROFILE CHIP
    // =========================================================
    const html = document.documentElement;
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeToggleIcon = document.getElementById('themeToggleIcon');

    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('adminTheme', theme);
        if (themeToggleIcon) themeToggleIcon.className = theme === 'dark' ? 'bi bi-moon-stars' : 'bi bi-sun';
        // Sync theme cards inside Settings > Appearance
        document.querySelectorAll('.theme-option').forEach(opt => {
            const active = opt.getAttribute('data-theme') === theme;
            opt.classList.toggle('active', active);
            const check = opt.querySelector('.check-icon');
            if (check) check.style.display = active ? 'block' : 'none';
        });
    }
    applyTheme(localStorage.getItem('adminTheme') || 'dark');
    if (themeToggleBtn) themeToggleBtn.addEventListener('click', () => {
        applyTheme((html.getAttribute('data-theme') || 'dark') === 'dark' ? 'light' : 'dark');
    });

    const langToggleBtn = document.getElementById('langToggleBtn');
    const langLabel = document.getElementById('langLabel');
    function applyLang(lang) {
        localStorage.setItem('adminLang', lang);
        if (langLabel) langLabel.textContent = lang.toUpperCase();
    }
    applyLang(localStorage.getItem('adminLang') || 'en');
    if (langToggleBtn) langToggleBtn.addEventListener('click', () => {
        applyLang((localStorage.getItem('adminLang') || 'en') === 'en' ? 'sw' : 'en');
    });

    // Sidebar (mobile + desktop collapse)
    const sidebarToggler = document.getElementById('sidebarToggler');
    const adminSidebar = document.getElementById('adminSidebar');
    const adminOverlay = document.getElementById('adminOverlay');
    const hamburger = document.getElementById('adminHamburger');

    function closeMobileSidebar() {
        adminSidebar.classList.remove('open');
        if (adminOverlay) adminOverlay.classList.remove('active');
        document.body.classList.remove('no-scroll');
    }
    function openMobileSidebar() {
        adminSidebar.classList.add('open');
        if (adminOverlay) adminOverlay.classList.add('active');
        document.body.classList.add('no-scroll');
    }
    if (sidebarToggler) {
        if (localStorage.getItem('adminSidebarCollapsed') === 'true') {
            document.body.classList.add('sidebar-collapsed');
        }
        sidebarToggler.addEventListener('click', () => {
            if (window.matchMedia('(max-width: 900px)').matches) return;
            document.body.classList.toggle('sidebar-collapsed');
            localStorage.setItem('adminSidebarCollapsed', document.body.classList.contains('sidebar-collapsed'));
        });
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                if (window.matchMedia('(max-width: 900px)').matches) return;
                document.body.classList.toggle('sidebar-collapsed');
                localStorage.setItem('adminSidebarCollapsed', document.body.classList.contains('sidebar-collapsed'));
            }
        });
    }
    if (hamburger) hamburger.addEventListener('click', () => {
        if (adminSidebar.classList.contains('open')) closeMobileSidebar();
        else openMobileSidebar();
    });
    if (adminOverlay) adminOverlay.addEventListener('click', closeMobileSidebar);
    document.querySelectorAll('.admin-nav a').forEach(l => l.addEventListener('click', () => {
        if (window.matchMedia('(max-width: 900px)').matches) closeMobileSidebar();
    }));

    // Notifications
    const notifBtn = document.getElementById('notifBtn');
    const notifPanel = document.getElementById('notifPanel');
    const closeNotif = document.getElementById('closeNotif');
    const notifOverlay = document.getElementById('notifOverlay');
    if (notifBtn) notifBtn.addEventListener('click', () => {
        notifPanel.classList.add('open');
        if (notifOverlay) notifOverlay.classList.add('active');
    });
    if (closeNotif) closeNotif.addEventListener('click', () => {
        notifPanel.classList.remove('open');
        if (notifOverlay) notifOverlay.classList.remove('active');
    });
    if (notifOverlay) notifOverlay.addEventListener('click', () => {
        notifPanel.classList.remove('open');
        notifOverlay.classList.remove('active');
    });

    // =========================================================
    // SETTINGS TABS
    // =========================================================
    const navBtns = document.querySelectorAll('.s-nav-btn');
    const panels = document.querySelectorAll('.settings-panel');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            const target = document.getElementById('panel-' + btn.getAttribute('data-panel'));
            if (target) target.classList.add('active');
        });
    });

    // =========================================================
    // PROFILE — avatar + name + email
    // =========================================================
    const avatarPreview = document.getElementById('adminAvatarPreview');
    const avatarFileInput = document.getElementById('adminAvatarFileInput');
    const uploadBtn = document.getElementById('adminUploadAvatarBtn');
    const editBtn = document.getElementById('adminAvatarEditBtn');

    // Load saved avatar/name/email
    const savedAvatar = localStorage.getItem('adminAvatar');
    const savedName = localStorage.getItem('adminName');
    const savedEmail = localStorage.getItem('adminEmail');

    if (savedAvatar && avatarPreview) avatarPreview.src = savedAvatar;
    if (savedName) {
        const n = document.getElementById('adminName');
        if (n) n.value = savedName;
    }
    if (savedEmail) {
        const e = document.getElementById('adminEmail');
        if (e) e.value = savedEmail;
    }

    // Also update the top-right profile chip
    const chipName = document.getElementById('dashProfileName');
    const chipAvatar = document.getElementById('dashProfileAvatar');
    if (savedName && chipName) chipName.textContent = savedName;
    if (savedAvatar && chipAvatar) chipAvatar.src = savedAvatar;

    function handleAvatar(file) {
        if (!file) return;
        if (!file.type.startsWith('image/')) { showToast('Please select an image file', 'danger'); return; }
        if (file.size > 2 * 1024 * 1024) { showToast('Image must be less than 2MB', 'danger'); return; }
        const reader = new FileReader();
        reader.onload = (e) => {
            avatarPreview.src = e.target.result;
            localStorage.setItem('adminAvatar', e.target.result);
            if (chipAvatar) chipAvatar.src = e.target.result;
            showToast('Avatar updated');
        };
        reader.readAsDataURL(file);
    }
    if (uploadBtn) uploadBtn.addEventListener('click', () => avatarFileInput.click());
    if (editBtn) editBtn.addEventListener('click', () => avatarFileInput.click());
    if (avatarFileInput) avatarFileInput.addEventListener('change', (e) => handleAvatar(e.target.files[0]));

    // =========================================================
    // PROFILE FORM
    // =========================================================
    const profileForm = document.getElementById('adminProfileForm');
    const profileErrors = { adminName: document.querySelector('.form-error[data-for="adminName"]'), adminEmail: document.querySelector('.form-error[data-for="adminEmail"]') };

    function setFormError(key, msg) {
        const el = profileErrors[key];
        const input = document.getElementById(key);
        if (!el || !input) return;
        if (msg) {
            el.textContent = msg;
            el.classList.add('show');
            input.closest('.form-group').classList.add('invalid');
        } else {
            el.textContent = '';
            el.classList.remove('show');
            input.closest('.form-group').classList.remove('invalid');
        }
    }

    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('adminName').value.trim();
            const email = document.getElementById('adminEmail').value.trim();

            setFormError('adminName', '');
            setFormError('adminEmail', '');

            let valid = true;
            if (!name) { setFormError('adminName', 'Name is required'); valid = false; }
            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setFormError('adminEmail', 'Please enter a valid email');
                valid = false;
            }
            if (!valid) return;

            localStorage.setItem('adminName', name);
            localStorage.setItem('adminEmail', email);
            if (chipName) chipName.textContent = name;

            const btn = document.getElementById('saveProfileBtn');
            const orig = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Saving...';

            setTimeout(() => {
                btn.innerHTML = '<i class="bi bi-check2"></i> Saved!';
                showToast('Profile updated successfully');
                setTimeout(() => {
                    btn.innerHTML = orig;
                    btn.disabled = false;
                }, 1800);
            }, 500);
        });
    }

    // =========================================================
    // PASSWORD FORM
    // =========================================================
    const pwForm = document.getElementById('adminPasswordForm');
    const pwErrors = {
        currentAdminPw: document.querySelector('.form-error[data-for="currentAdminPw"]'),
        newAdminPw: document.querySelector('.form-error[data-for="newAdminPw"]'),
        confirmAdminPw: document.querySelector('.form-error[data-for="confirmAdminPw"]')
    };

    function setPwError(key, msg) {
        const el = pwErrors[key];
        const input = document.getElementById(key);
        if (!el || !input) return;
        if (msg) {
            el.textContent = msg;
            el.classList.add('show');
            input.closest('.form-group').classList.add('invalid');
        } else {
            el.textContent = '';
            el.classList.remove('show');
            input.closest('.form-group').classList.remove('invalid');
        }
    }

    if (pwForm) {
        pwForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const current = document.getElementById('currentAdminPw').value;
            const newPw = document.getElementById('newAdminPw').value;
            const confirm = document.getElementById('confirmAdminPw').value;

            setPwError('currentAdminPw', '');
            setPwError('newAdminPw', '');
            setPwError('confirmAdminPw', '');

            let valid = true;
            if (!current) { setPwError('currentAdminPw', 'Current password is required'); valid = false; }
            if (!newPw) { setPwError('newAdminPw', 'New password is required'); valid = false; }
            else if (newPw.length < 8) { setPwError('newAdminPw', 'Must be at least 8 characters'); valid = false; }
            if (newPw !== confirm) { setPwError('confirmAdminPw', 'Passwords do not match'); valid = false; }
            if (!valid) return;

            const btn = document.getElementById('updatePasswordBtn');
            const orig = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Updating...';

            setTimeout(() => {
                btn.innerHTML = '<i class="bi bi-check2"></i> Updated!';
                showToast('Password updated successfully');
                pwForm.reset();
                setTimeout(() => {
                    btn.innerHTML = orig;
                    btn.disabled = false;
                }, 1800);
            }, 600);
        });
    }

    // =========================================================
    // APPEARANCE — theme cards
    // =========================================================
    document.querySelectorAll('.theme-option').forEach(opt => {
        opt.addEventListener('click', () => {
            applyTheme(opt.getAttribute('data-theme'));
            showToast('Theme updated');
        });
    });

    // =========================================================
    // PREFERENCES — persisted toggles
    // =========================================================
    const prefs = document.querySelectorAll('[data-pref]');
    prefs.forEach(input => {
        const key = 'adminPref_' + input.dataset.pref;
        const saved = localStorage.getItem(key);
        if (saved !== null) input.checked = saved === 'true';
        input.addEventListener('change', () => {
            localStorage.setItem(key, input.checked);
            showToast('Preference updated');
        });
    });

    // =========================================================
    // TOAST
    // =========================================================
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `settings-toast ${type}`;
        toast.innerHTML = `<i class="bi ${type === 'danger' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'}"></i> ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2800);
    }

});