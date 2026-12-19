document.addEventListener('DOMContentLoaded', () => {

    // ===============================================
    // 1. THEME (persist)
    // ===============================================
    const html = document.documentElement;
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeToggleIcon = document.getElementById('themeToggleIcon');

    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('adminTheme', theme);
        if (themeToggleIcon) {
            themeToggleIcon.className = theme === 'dark' ? 'bi bi-moon-stars' : 'bi bi-sun';
        }
    }

    const savedTheme = localStorage.getItem('adminTheme') || 'dark';
    applyTheme(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const current = html.getAttribute('data-theme') || 'dark';
            applyTheme(current === 'dark' ? 'light' : 'dark');
        });
    }

    // ===============================================
    // 2. LANGUAGE (EN / SW) — lightweight i18n
    // ===============================================
    const translations = {
        en: {
            liveSession: 'Live Session',
            welcomeText: 'Here\'s what\'s happening in your library today.',
            addNewBook: 'Add New Book',
            viewBorrowings: 'View Borrowings',
            totalUsers: 'Total Users',
            totalBooks: 'Total Books',
            activeBorrowings: 'Active Borrowings',
            overdueReturns: 'Overdue Returns',
            recentBorrowings: 'Recent Borrowing Activity',
            liveActivity: 'Live Activity',
            manageUsers: 'Manage Users',
            reviewAccounts: 'Review new accounts',
            generateReport: 'Generate Report',
            monthlyAnalytics: 'Monthly library analytics',
            expandCatalogue: 'Expand the catalogue',
            notifications: 'Notifications'
        },
        sw: {
            liveSession: 'Kipindi cha Moja Kwa Moja',
            welcomeText: 'Haya ndiyo yanayoendelea katika maktaba yako leo.',
            addNewBook: 'Ongeza Kitabu Kipya',
            viewBorrowings: 'Tazama Mikopo',
            totalUsers: 'Watumiaji Wote',
            totalBooks: 'Vitabu Vyote',
            activeBorrowings: 'Mikopo Hai',
            overdueReturns: 'Marejesho Yaliyochelewa',
            recentBorrowings: 'Shughuli za Hivi Karibuni za Mikopo',
            liveActivity: 'Shughuli za Moja Kwa Moja',
            manageUsers: 'Simamia Watumiaji',
            reviewAccounts: 'Kagua akaunti mpya',
            generateReport: 'Tengeneza Ripoti',
            monthlyAnalytics: 'Uchambuzi wa maktaba wa mwezi',
            expandCatalogue: 'Panua orodha ya vitabu',
            notifications: 'Arifa'
        }
    };

    const langToggleBtn = document.getElementById('langToggleBtn');
    const langLabel = document.getElementById('langLabel');

    function applyLanguage(lang) {
        localStorage.setItem('adminLang', lang);
        if (langLabel) langLabel.textContent = lang.toUpperCase();

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const dict = translations[lang] || translations.en;
            if (dict[key]) {
                // Preserve inner <strong> if it exists — only replace text node fallback
                if (el.children.length === 0) {
                    el.textContent = dict[key];
                } else {
                    el.innerHTML = dict[key];
                }
            }
        });
    }

    const savedLang = localStorage.getItem('adminLang') || 'en';
    applyLanguage(savedLang);

    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', () => {
            const current = localStorage.getItem('adminLang') || 'en';
            applyLanguage(current === 'en' ? 'sw' : 'en');
        });
    }

    // ===============================================
    // 3. CLOCK + GREETING + ADMIN NAME
    // ===============================================
    const clockTime = document.getElementById('clockTime');
    const clockDate = document.getElementById('clockDate');
    const greetingText = document.getElementById('greetingText');

    function updateClock() {
        const now = new Date();
        if (clockTime) clockTime.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        if (clockDate) clockDate.textContent = now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
    }
    if (clockTime) { updateClock(); setInterval(updateClock, 1000); }

    if (greetingText) {
        const hour = new Date().getHours();
        let greeting = 'Good evening';
        if (hour < 12) greeting = 'Good morning';
        else if (hour < 18) greeting = 'Good afternoon';
        greetingText.textContent = greeting;
    }

    // Load saved admin name/avatar
    const savedName = localStorage.getItem('adminName');
    const savedAvatar = localStorage.getItem('adminAvatar');
    if (savedName) {
        const wName = document.getElementById('welcomeAdminName');
        const pName = document.getElementById('dashProfileName');
        if (wName) wName.textContent = savedName;
        if (pName) pName.textContent = savedName;
    }
    if (savedAvatar) {
        const pAvatar = document.getElementById('dashProfileAvatar');
        if (pAvatar) pAvatar.src = savedAvatar;
    }

    // ===============================================
    // 4. SIDEBAR TOGGLE + MOBILE HAMBURGER
    // ===============================================
    const sidebarToggler = document.getElementById('sidebarToggler');
    const adminSidebar = document.getElementById('adminSidebar');
    const adminOverlay = document.getElementById('adminOverlay');
    const hamburger = document.getElementById('adminHamburger');

    if (sidebarToggler) {
        const savedState = localStorage.getItem('adminSidebarCollapsed');
        if (savedState === 'true') document.body.classList.add('sidebar-collapsed');

        sidebarToggler.addEventListener('click', () => {
            document.body.classList.toggle('sidebar-collapsed');
            localStorage.setItem('adminSidebarCollapsed', document.body.classList.contains('sidebar-collapsed'));
        });

        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                document.body.classList.toggle('sidebar-collapsed');
                localStorage.setItem('adminSidebarCollapsed', document.body.classList.contains('sidebar-collapsed'));
            }
        });
    }

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            adminSidebar.classList.add('open');
            if (adminOverlay) adminOverlay.classList.add('active');
        });
    }
    if (adminOverlay) {
        adminOverlay.addEventListener('click', () => {
            adminSidebar.classList.remove('open');
            adminOverlay.classList.remove('active');
        });
    }

    // ===============================================
    // 5. COUNT-UP
    // ===============================================
    document.querySelectorAll('.count-up').forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'), 10);
        const duration = 1600;
        const start = performance.now();

        function tick(now) {
            const p = Math.min((now - start) / duration, 1);
            const easeOut = 1 - Math.pow(1 - p, 3);
            counter.textContent = Math.floor(target * easeOut).toLocaleString();
            if (p < 1) requestAnimationFrame(tick);
            else counter.textContent = target.toLocaleString();
        }
        setTimeout(() => requestAnimationFrame(tick), 250);
    });

    // ===============================================
    // 6. NOTIFICATIONS PANEL
    // ===============================================
    const notifBtn = document.getElementById('notifBtn');
    const notifPanel = document.getElementById('notifPanel');
    const closeNotif = document.getElementById('closeNotif');
    const notifOverlay = document.getElementById('notifOverlay');

    if (notifBtn) {
        notifBtn.addEventListener('click', () => {
            notifPanel.classList.add('open');
            if (notifOverlay) notifOverlay.classList.add('active');
        });
    }
    if (closeNotif) {
        closeNotif.addEventListener('click', () => {
            notifPanel.classList.remove('open');
            if (notifOverlay) notifOverlay.classList.remove('active');
        });
    }
    if (notifOverlay) {
        notifOverlay.addEventListener('click', () => {
            notifPanel.classList.remove('open');
            notifOverlay.classList.remove('active');
        });
    }
    document.querySelectorAll('.notif-item.unread').forEach(item => {
        item.addEventListener('click', () => item.classList.remove('unread'));
    });

    // ===============================================
    // 7. GLOBAL SEARCH — searches all admin pages/features
    // ===============================================
    const pagesIndex = [
        { title: 'Dashboard', desc: 'Overview, stats and activity', icon: 'bi-grid-1x2', href: 'index.html', keywords: 'home overview stats' },
        { title: 'Book Management', desc: 'Manage, organize and monitor your library collection', icon: 'bi-book', href: 'books.html', keywords: 'books catalogue library add edit delete' },
        { title: 'User Management', desc: 'Registered users and accounts', icon: 'bi-people', href: 'users.html', keywords: 'users members accounts register' },
        { title: 'Borrowings', desc: 'Active and historical borrowings', icon: 'bi-arrow-left-right', href: 'borrowings.html', keywords: 'loans borrow return overdue' },
        { title: 'Analytics & Reports', desc: 'Statistics, charts and insights', icon: 'bi-bar-chart', href: 'analytics.html', keywords: 'reports charts insights statistics' },
        { title: 'Settings', desc: 'Admin profile, security, appearance', icon: 'bi-gear', href: 'settings.html', keywords: 'settings profile password theme preferences' },
        { title: 'Sign Out', desc: 'End your admin session', icon: 'bi-box-arrow-right', href: 'signout.html', keywords: 'logout exit sign out' }
    ];

    const searchInput = document.getElementById('globalSearchInput');
    const searchResults = document.getElementById('globalSearchResults');
    const searchWrap = document.getElementById('globalSearchWrap');

    function renderSearch(query) {
        const q = query.trim().toLowerCase();
        const filtered = q
            ? pagesIndex.filter(p =>
                p.title.toLowerCase().includes(q) ||
                p.desc.toLowerCase().includes(q) ||
                p.keywords.toLowerCase().includes(q))
            : pagesIndex.slice(0, 5);

        if (!filtered.length) {
            searchResults.innerHTML = `<div class="search-result-empty">No matches for "${query}"</div>`;
        } else {
            searchResults.innerHTML = filtered.map(p => `
                <a href="${p.href}" class="search-result-item">
                    <div class="search-result-icon"><i class="bi ${p.icon}"></i></div>
                    <div class="search-result-text">
                        <h4>${p.title}</h4>
                        <p>${p.desc}</p>
                    </div>
                </a>
            `).join('');
        }
        searchResults.classList.add('open');
    }

    if (searchInput) {
        searchInput.addEventListener('focus', () => renderSearch(searchInput.value));
        searchInput.addEventListener('input', () => renderSearch(searchInput.value));
        document.addEventListener('click', (e) => {
            if (!searchWrap.contains(e.target)) {
                searchResults.classList.remove('open');
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                searchInput.focus();
            }
            if (e.key === 'Escape') searchResults.classList.remove('open');
        });
    }

});