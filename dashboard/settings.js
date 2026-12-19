document.addEventListener('DOMContentLoaded', () => {
    
    // ===============================================
    // 1. CLOCK & SIDEBAR & THEME
    // ===============================================
    const clockTime = document.getElementById('clockTime');
    const clockDate = document.getElementById('clockDate');
    function updateClock() {
        const now = new Date();
        if (clockTime) clockTime.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        if (clockDate) clockDate.textContent = now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
    }
    updateClock(); setInterval(updateClock, 1000);

    const sidebarToggle = document.getElementById('sidebarToggle');
    const hamburger = document.getElementById('hamburger');
    const overlay = document.getElementById('sidebarOverlay');
    const sidebar = document.getElementById('sidebar');

    if (sidebarToggle) sidebarToggle.addEventListener('click', () => document.body.classList.toggle('sidebar-collapsed'));
    if (hamburger) hamburger.addEventListener('click', () => { sidebar.classList.add('open'); if(overlay) overlay.classList.add('active'); });
    if (overlay) overlay.addEventListener('click', () => { sidebar.classList.remove('open'); overlay.classList.remove('active'); });
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); document.body.classList.toggle('sidebar-collapsed'); }
    });

    // ===============================================
    // 2. LOAD SAVED PROFILE
    // ===============================================
    let userProfile = JSON.parse(localStorage.getItem('userProfile') || 'null') || {
        name: 'John Doe',
        username: 'johndoe',
        email: 'johndoe@example.com',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
    };

    function applyProfileToUI() {
        const avatarImg = document.getElementById('avatarPreview');
        const headerAvatar = document.getElementById('headerAvatar');
        const nameInput = document.getElementById('profileName');
        const usernameInput = document.getElementById('profileUsername');
        const emailInput = document.getElementById('profileEmail');
        const headerName = document.getElementById('headerName');

        if (avatarImg && userProfile.avatar) avatarImg.src = userProfile.avatar;
        if (headerAvatar && userProfile.avatar) headerAvatar.src = userProfile.avatar;
        if (nameInput) nameInput.value = userProfile.name;
        if (usernameInput) usernameInput.value = userProfile.username || '';
        if (emailInput) emailInput.value = userProfile.email;
        if (headerName) headerName.textContent = userProfile.name;
    }
    applyProfileToUI();

    // ===============================================
    // 3. THEME TOGGLE — WORKS EVERYWHERE
    // ===============================================
    const themeSwitch = document.getElementById('themeSwitch');
    const html = document.documentElement;
    let savedTheme = localStorage.getItem('theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);
    if (themeSwitch) themeSwitch.checked = (savedTheme === 'dark');

    function updateThemeOptionUI(theme) {
        document.querySelectorAll('.theme-option').forEach(opt => {
            const optTheme = opt.getAttribute('data-theme');
            const check = opt.querySelector('.check-icon');
            const isActive = optTheme === theme;
            opt.classList.toggle('active', isActive);
            if (check) check.style.display = isActive ? 'block' : 'none';
        });
    }

    function setTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        savedTheme = theme;
        if (themeSwitch) themeSwitch.checked = (theme === 'dark');
        updateThemeOptionUI(theme);
    }

    if (themeSwitch) {
        themeSwitch.addEventListener('change', (e) => {
            setTheme(e.target.checked ? 'dark' : 'light');
        });
    }

    document.querySelectorAll('.theme-option').forEach(opt => {
        opt.addEventListener('click', () => {
            setTheme(opt.getAttribute('data-theme'));
        });
    });

    updateThemeOptionUI(savedTheme);

    // ===============================================
    // 4. SETTINGS TAB SWITCHING
    // ===============================================
    const navBtns = document.querySelectorAll('.s-nav-btn');
    const panels = document.querySelectorAll('.settings-panel');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            const targetPanel = document.getElementById('panel-' + btn.getAttribute('data-panel'));
            if (targetPanel) targetPanel.classList.add('active');
        });
    });

    // ===============================================
    // 5. AVATAR UPLOAD (from browser)
    // ===============================================
    const avatarFileInput = document.getElementById('avatarFileInput');
    const avatarCameraInput = document.getElementById('avatarCameraInput');
    const uploadAvatarBtn = document.getElementById('uploadAvatarBtn');
    const cameraAvatarBtn = document.getElementById('cameraAvatarBtn');
    const avatarEditBtn = document.getElementById('avatarEditBtn');

    function handleAvatarChange(file) {
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            showToast('Image must be less than 2MB', 'danger');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            userProfile.avatar = e.target.result;
            applyProfileToUI();
            saveProfile();
            showToast('Avatar updated');
        };
        reader.readAsDataURL(file);
    }

    if (uploadAvatarBtn && avatarFileInput) {
        uploadAvatarBtn.addEventListener('click', () => avatarFileInput.click());
    }
    if (avatarEditBtn && avatarFileInput) {
        avatarEditBtn.addEventListener('click', () => avatarFileInput.click());
    }
    if (cameraAvatarBtn && avatarCameraInput) {
        cameraAvatarBtn.addEventListener('click', () => avatarCameraInput.click());
    }
    if (avatarFileInput) {
        avatarFileInput.addEventListener('change', (e) => handleAvatarChange(e.target.files[0]));
    }
    if (avatarCameraInput) {
        avatarCameraInput.addEventListener('change', (e) => handleAvatarChange(e.target.files[0]));
    }

    // ===============================================
    // 6. AVATAR PRESETS (icon-based)
    // ===============================================
    const avatarPresets = document.getElementById('avatarPresets');
    const presetAvatars = [
        { id: 'icon-user', color: '#10b981', icon: 'bi-person-fill' },
        { id: 'icon-book', color: '#3b82f6', icon: 'bi-book-fill' },
        { id: 'icon-star', color: '#f59e0b', icon: 'bi-star-fill' },
        { id: 'icon-heart', color: '#e91e63', icon: 'bi-heart-fill' },
        { id: 'icon-robot', color: '#9c27b0', icon: 'bi-robot' },
        { id: 'icon-rocket', color: '#ef4444', icon: 'bi-rocket-fill' },
        { id: 'icon-trophy', color: '#fbc02d', icon: 'bi-trophy-fill' },
        { id: 'icon-lightning', color: '#06b6d4', icon: 'bi-lightning-fill' }
    ];

    function generatePresetAvatar(preset) {
        // Generate an SVG data URI for the preset
        const svg = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="50" fill="${preset.color}"/>
                <text x="50" y="50" text-anchor="middle" dominant-baseline="central" 
                      font-family="system-ui" font-size="50" fill="#fff">
                    ${preset.icon === 'bi-person-fill' ? '👤' : ''}
                </text>
            </svg>
        `;
        return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    }

    // Render avatar presets as colored icon circles
    if (avatarPresets) {
        avatarPresets.innerHTML = presetAvatars.map(p => `
            <button type="button" class="avatar-preset" 
                    data-avatar-id="${p.id}"
                    style="background: ${p.color};" 
                    title="Use this avatar">
                <i class="bi ${p.icon}"></i>
            </button>
        `).join('');

        avatarPresets.querySelectorAll('.avatar-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-avatar-id');
                const preset = presetAvatars.find(p => p.id === id);
                // Generate data URI using a temporary canvas-like approach
                // Since we can't render SVG back easily, use the icon as CSS-only
                const canvas = document.createElement('canvas');
                canvas.width = 200;
                canvas.height = 200;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = preset.color;
                ctx.beginPath();
                ctx.arc(100, 100, 100, 0, Math.PI * 2);
                ctx.fill();
                // Draw the icon as text (works for basic icons)
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 100px system-ui';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const emojis = {
                    'icon-user': '👤',
                    'icon-book': '📚',
                    'icon-star': '⭐',
                    'icon-heart': '❤️',
                    'icon-robot': '🤖',
                    'icon-rocket': '🚀',
                    'icon-trophy': '🏆',
                    'icon-lightning': '⚡'
                };
                ctx.fillText(emojis[id] || '👤', 100, 110);
                
                userProfile.avatar = canvas.toDataURL('image/png');
                applyProfileToUI();
                saveProfile();
                showToast('Avatar changed to preset');
            });
        });
    }

    // ===============================================
    // 7. PROFILE FORM SAVE
    // ===============================================
    const profileForm = document.getElementById('profileForm');
    const saveProfileBtn = document.getElementById('saveProfileBtn');

    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('profileName').value.trim();
            const username = document.getElementById('profileUsername').value.trim();
            const email = document.getElementById('profileEmail').value.trim();

            if (!name || !email) {
                showToast('Name and email are required', 'danger');
                return;
            }

            userProfile.name = name;
            userProfile.username = username;
            userProfile.email = email;
            
            const original = saveProfileBtn.innerHTML;
            saveProfileBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Saving...';
            saveProfileBtn.disabled = true;

            setTimeout(() => {
                saveProfile();
                applyProfileToUI();
                saveProfileBtn.innerHTML = '<i class="bi bi-check2"></i> Saved!';
                showToast('Profile saved successfully');
                setTimeout(() => {
                    saveProfileBtn.innerHTML = original;
                    saveProfileBtn.disabled = false;
                }, 2000);
            }, 600);
        });
    }

    function saveProfile() {
        localStorage.setItem('userProfile', JSON.stringify(userProfile));
    }

    // ===============================================
    // 8. PASSWORD UPDATE
    // ===============================================
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const current = document.getElementById('currentPassword').value;
            const newPw = document.getElementById('newPassword').value;
            const confirm = document.getElementById('confirmPassword').value;

            if (!current || !newPw || !confirm) {
                showToast('Please fill all password fields', 'danger');
                return;
            }
            if (newPw.length < 8) {
                showToast('New password must be at least 8 characters', 'danger');
                return;
            }
            if (newPw !== confirm) {
                showToast('Passwords do not match', 'danger');
                return;
            }

            const btn = document.getElementById('updatePasswordBtn');
            const original = btn.innerHTML;
            btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Updating...';
            btn.disabled = true;

            setTimeout(() => {
                btn.innerHTML = '<i class="bi bi-check2"></i> Updated!';
                showToast('Password updated successfully');
                passwordForm.reset();
                setTimeout(() => {
                    btn.innerHTML = original;
                    btn.disabled = false;
                }, 2000);
            }, 800);
        });
    }

    // ===============================================
    // 9. FONT SIZE — ACTUALLY WORKS
    // ===============================================
    const fontSizeSelect = document.getElementById('fontSizeSelect');
    const fontSizeMap = {
        small: '14px',
        medium: '16px',
        large: '18px',
        xlarge: '20px'
    };

    function applyFontSize(sizeKey) {
        const size = fontSizeMap[sizeKey] || '16px';
        document.documentElement.style.setProperty('--font-body-size', size);
        // Apply to key elements directly
        document.body.style.fontSize = size;
        // Save
        localStorage.setItem('fontSize', sizeKey);
        // Also update main content elements
        document.querySelectorAll('.main-content, .main-content *').forEach(el => {
            if (el.tagName === 'SPAN' || el.tagName === 'P' || el.tagName === 'A' || el.tagName === 'BUTTON') {
                el.style.fontSize = size;
            }
        });
    }

    if (fontSizeSelect) {
        const savedFontSize = localStorage.getItem('fontSize') || 'medium';
        fontSizeSelect.value = savedFontSize;
        applyFontSize(savedFontSize);
        
        fontSizeSelect.addEventListener('change', (e) => {
            applyFontSize(e.target.value);
            showToast('Font size updated');
        });
    }

    // ===============================================
    // 10. LANGUAGE SWITCHING — FULL UI TRANSLATION
    // ===============================================
    const translations = {
        en: {
            'nav.home': 'Home',
            'nav.workspace': 'Reading Workspace',
            'nav.new': 'New',
            'nav.explore': 'Explore Books',
            'nav.categories': 'Categories',
            'nav.myLibrary': 'My Library',
            'nav.myBooks': 'My Books',
            'nav.favourites': 'Favourites',
            'nav.studyAI': 'Study with AI',
            'nav.goals': 'Reading Goals',
            'nav.reports': 'Reading Reports',
            'nav.notifications': 'Notifications',
            'nav.settings': 'Settings',
            'nav.signout': 'Sign Out',
            'settings.title': 'Settings',
            'settings.subtitle': 'Manage your account preferences and security.',
            'settings.profile': 'Profile',
            'settings.security': 'Security',
            'settings.appearance': 'Appearance',
            'settings.language': 'Language',
            'settings.notifications': 'Notifications',
            'settings.privacy': 'Privacy'
        },
        sw: {
            'nav.home': 'Nyumbani',
            'nav.workspace': 'Nafasi ya Kusoma',
            'nav.new': 'Mpya',
            'nav.explore': 'Chunguza Vitabu',
            'nav.categories': 'Aina',
            'nav.myLibrary': 'Maktaba Yangu',
            'nav.myBooks': 'Vitabu Vyangu',
            'nav.favourites': 'Vipendwa',
            'nav.studyAI': 'Soma na AI',
            'nav.goals': 'Malengo ya Kusoma',
            'nav.reports': 'Ripoti za Kusoma',
            'nav.notifications': 'Arifa',
            'nav.settings': 'Mipangilio',
            'nav.signout': 'Toka',
            'settings.title': 'Mipangilio',
            'settings.subtitle': 'Simamia mapendeleo ya akaunti yako na usalama.',
            'settings.profile': 'Wasifu',
            'settings.security': 'Usalama',
            'settings.appearance': 'Mwonekano',
            'settings.language': 'Lugha',
            'settings.notifications': 'Arifa',
            'settings.privacy': 'Faragha'
        }
    };

    function applyLanguage(lang) {
        const dict = translations[lang] || translations.en;
        
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) el.textContent = dict[key];
        });

        // Update language option UI
        document.querySelectorAll('.language-option').forEach(opt => {
            const optLang = opt.getAttribute('data-lang');
            const check = opt.querySelector('.lang-check');
            const isActive = optLang === lang;
            opt.classList.toggle('active', isActive);
            if (check) check.style.display = isActive ? 'block' : 'none';
        });

        localStorage.setItem('language', lang);
        document.documentElement.setAttribute('lang', lang);
    }

    document.querySelectorAll('.language-option').forEach(opt => {
        opt.addEventListener('click', () => {
            applyLanguage(opt.getAttribute('data-lang'));
            showToast(`Language: ${opt.getAttribute('data-lang') === 'sw' ? 'Kiswahili' : 'English'}`);
        });
    });

    const savedLang = localStorage.getItem('language') || 'en';
    applyLanguage(savedLang);

    // ===============================================
    // 11. TOGGLE SETTINGS PERSIST
    // ===============================================
    document.querySelectorAll('[data-setting]').forEach(toggle => {
        const key = toggle.getAttribute('data-setting');
        const saved = localStorage.getItem('setting_' + key);
        if (saved !== null) toggle.checked = saved === 'true';

        toggle.addEventListener('change', (e) => {
            localStorage.setItem('setting_' + key, String(e.target.checked));
            showToast('Setting updated');
        });
    });

    // ===============================================
    // 12. DELETE ACCOUNT
    // ===============================================
    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete your account? This cannot be undone.')) {
                if (confirm('This will delete all your books, progress, and history. Continue?')) {
                    localStorage.clear();
                    showToast('Account deleted. Redirecting...', 'danger');
                    setTimeout(() => window.location.href = '../auth/signin.html', 1500);
                }
            }
        });
    }

    // ===============================================
    // 13. TOAST
    // ===============================================
    function showToast(message, type = 'success') {
        const bgColor = type === 'danger' ? '#ef4444' : 'var(--primary-green)';
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            background: ${bgColor};
            color: #fff;
            padding: 12px 24px;
            border-radius: 99px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            z-index: 99999;
            font-size: 14px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
            max-width: calc(100% - 32px);
            animation: slideUp 0.3s ease;
        `;
        const icon = type === 'danger' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill';
        toast.innerHTML = `<i class="bi ${icon}"></i> ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    if (!document.getElementById('settingsToastStyles')) {
        const style = document.createElement('style');
        style.id = 'settingsToastStyles';
        style.textContent = `@keyframes slideUp { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }`;
        document.head.appendChild(style);
    }

});