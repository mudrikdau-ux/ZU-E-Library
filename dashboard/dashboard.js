document.addEventListener('DOMContentLoaded', () => {

    // ===============================================
    // 0. THEME TOGGLE — INLINE (no external file needed)
    // ===============================================
    const themeSwitch = document.getElementById('themeSwitch');
    const html = document.documentElement;

    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        if (themeSwitch) themeSwitch.checked = (theme === 'dark');
    }

    if (themeSwitch) {
        themeSwitch.checked = (html.getAttribute('data-theme') === 'dark');
        themeSwitch.addEventListener('change', (e) => {
            applyTheme(e.target.checked ? 'dark' : 'light');
        });
    }

    // ===============================================
    // 1. CLOCK
    // ===============================================
    const clockTime = document.getElementById('clockTime');
    const clockDate = document.getElementById('clockDate');
    function updateClock() {
        const now = new Date();
        if (clockTime) clockTime.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        if (clockDate) clockDate.textContent = now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
    }
    updateClock(); setInterval(updateClock, 1000);

    // ===============================================
    // 2. SIDEBAR
    // ===============================================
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
    // 3. LANGUAGE TOGGLE
    // ===============================================
    const langToggle = document.getElementById('langToggle');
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
            'welcome.heading': 'Welcome Back, {name}! 👋'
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
            'welcome.heading': 'Karibu Tena, {name}! 👋'
        }
    };

    function applyLanguage(lang) {
        const dict = translations[lang] || translations.en;
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) {
                const name = localStorage.getItem('userProfile') ?
                    JSON.parse(localStorage.getItem('userProfile')).name.split(' ')[0] : 'Mudrik';
                el.textContent = dict[key].replace('{name}', name);
            }
        });
        if (langToggle) {
            const span = langToggle.querySelector('span');
            if (span) span.textContent = lang === 'sw' ? 'SW' : 'EN';
        }
        document.documentElement.setAttribute('lang', lang);
        localStorage.setItem('language', lang);
    }

    let currentLang = localStorage.getItem('language') || 'en';
    applyLanguage(currentLang);

    if (langToggle) {
        langToggle.addEventListener('click', () => {
            currentLang = currentLang === 'en' ? 'sw' : 'en';
            applyLanguage(currentLang);
        });
    }

    // ===============================================
    // 4. LOAD USER PROFILE
    // ===============================================
    function loadProfile() {
        const profile = JSON.parse(localStorage.getItem('userProfile') || 'null') || {
            name: 'Mudrik Dau',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80'
        };
        const headerName = document.getElementById('headerName');
        const headerAvatar = document.getElementById('headerAvatar');
        const welcomeHeading = document.getElementById('welcomeHeading');
        if (headerName) headerName.textContent = profile.name;
        if (headerAvatar && profile.avatar) headerAvatar.src = profile.avatar;
        if (welcomeHeading) {
            const firstName = profile.name.split(' ')[0];
            const dict = translations[currentLang] || translations.en;
            welcomeHeading.textContent = dict['welcome.heading'].replace('{name}', firstName);
        }
    }
    loadProfile();
    window.addEventListener('storage', (e) => {
        if (e.key === 'userProfile') loadProfile();
    });

    // ===============================================
    // 5. COUNTERS
    // ===============================================
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        let current = 0;
        const increment = Math.ceil(target / 100);
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                counter.textContent = target.toLocaleString() + (target > 1000 ? '+' : '');
                clearInterval(timer);
            } else {
                counter.textContent = current.toLocaleString() + (target > 1000 ? '+' : '');
            }
        }, 20);
    });

    // ===============================================
    // 6. SEARCH BUTTON
    // ===============================================
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.querySelector('.search-input-wrapper input');
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => {
            const query = searchInput.value.trim();
            if (query) {
                window.location.href = `explore-books.html?search=${encodeURIComponent(query)}`;
            } else {
                window.location.href = 'explore-books.html';
            }
        });
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') searchBtn.click();
        });
    }

});