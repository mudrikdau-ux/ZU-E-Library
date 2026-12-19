document.addEventListener('DOMContentLoaded', () => {
    
    // ===============================================
    // 1. CLOCK & SIDEBAR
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
    // 2. THEME TOGGLE — REAL WORKING
    // ===============================================
    const themeSwitch = document.getElementById('themeSwitch');
    const html = document.documentElement;
    
    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        if (themeSwitch) themeSwitch.checked = (theme === 'dark');
    }
    
    const savedTheme = localStorage.getItem('theme') || 'dark';
    applyTheme(savedTheme);
    
    if (themeSwitch) {
        themeSwitch.addEventListener('change', (e) => {
            applyTheme(e.target.checked ? 'dark' : 'light');
        });
    }

    // ===============================================
    // 3. LANGUAGE TOGGLE
    // ===============================================
    const langToggle = document.getElementById('langToggle');
    let currentLang = localStorage.getItem('language') || 'en';
    
    function updateLangUI() {
        if (langToggle) {
            const span = langToggle.querySelector('span');
            if (span) span.textContent = currentLang === 'sw' ? 'SW' : 'EN';
        }
        document.documentElement.setAttribute('lang', currentLang);
    }
    updateLangUI();
    
    if (langToggle) {
        langToggle.addEventListener('click', () => {
            currentLang = currentLang === 'en' ? 'sw' : 'en';
            localStorage.setItem('language', currentLang);
            updateLangUI();
        });
    }

    // ===============================================
    // 4. LOAD PROFILE (Mudrik Dau)
    // ===============================================
    function loadProfile() {
        const profile = JSON.parse(localStorage.getItem('userProfile') || 'null') || {
            name: 'Mudrik Dau',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80'
        };
        const headerName = document.getElementById('headerName');
        const headerAvatar = document.getElementById('headerAvatar');
        if (headerName) headerName.textContent = profile.name;
        if (headerAvatar && profile.avatar) headerAvatar.src = profile.avatar;
    }
    loadProfile();

    // ===============================================
    // 5. LOAD FAVOURITES FROM STORAGE
    // ===============================================
    const demoFavourites = [
        { id: 1, title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', rating: 4.9, cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=300&q=80', dateAdded: '2024-12-01' },
        { id: 3, title: 'The Psychology of Money', author: 'Morgan Housel', category: 'Business', rating: 4.7, cover: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&w=300&q=80', dateAdded: '2024-12-03' },
        { id: 7, title: 'Sapiens', author: 'Yuval Noah Harari', category: 'History', rating: 4.9, cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80', dateAdded: '2024-11-28' },
        { id: 5, title: 'Clean Code', author: 'Robert C. Martin', category: 'Technology', rating: 4.8, cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=300&q=80', dateAdded: '2024-12-05' },
        { id: 6, title: 'Milk and Honey', author: 'Rupi Kaur', category: 'Fiction', rating: 4.5, cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=300&q=80', dateAdded: '2024-11-20' }
    ];

    let favourites = JSON.parse(localStorage.getItem('favourites') || 'null');
    if (!favourites || favourites.length === 0) {
        favourites = demoFavourites;
        localStorage.setItem('favourites', JSON.stringify(favourites));
    }

    // ===============================================
    // 6. RENDER FAVOURITES
    // ===============================================
    const grid = document.getElementById('favGrid');
    const emptyState = document.getElementById('emptyState');
    const favCount = document.getElementById('favCount');
    const searchInput = document.getElementById('favSearchInput');
    const sortBy = document.getElementById('favSortBy');

    function renderFavourites() {
        if (favCount) favCount.textContent = favourites.length;

        let filtered = [...favourites];
        if (searchInput) {
            const query = searchInput.value.toLowerCase();
            filtered = filtered.filter(b =>
                b.title.toLowerCase().includes(query) ||
                b.author.toLowerCase().includes(query)
            );
        }

        if (sortBy) {
            const sortVal = sortBy.value;
            if (sortVal === 'title-asc') filtered.sort((a, b) => a.title.localeCompare(b.title));
            if (sortVal === 'rating-desc') filtered.sort((a, b) => b.rating - a.rating);
            if (sortVal === 'recent') filtered.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
        }

        if (filtered.length === 0) {
            grid.style.display = 'none';
            if (emptyState) emptyState.style.display = 'block';
            return;
        }

        grid.style.display = 'grid';
        if (emptyState) emptyState.style.display = 'none';

        grid.innerHTML = filtered.map(book => `
            <div class="fav-card fade-up" data-id="${book.id}">
                <button class="fav-heart-btn is-fav" onclick="removeFavourite(event, ${book.id})" title="Remove from favourites">
                    <i class="bi bi-heart-fill"></i>
                </button>
                <img src="${book.cover}" alt="${book.title}" class="fav-cover">
                <div class="fav-info">
                    <h4>${book.title}</h4>
                    <p>${book.author}</p>
                    <div class="fav-meta">
                        <span class="fav-rating"><i class="bi bi-star-fill"></i> ${book.rating}</span>
                        <span class="fav-genre">${book.category}</span>
                    </div>
                    <div class="fav-actions">
                        <a href="workspace.html" class="fav-read-btn" onclick="openInWorkspace(event, ${book.id})">
                            <i class="bi bi-book-half"></i> Read Now
                        </a>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // ===============================================
    // 7. OPEN IN WORKSPACE
    // ===============================================
    window.openInWorkspace = function(event, id) {
        event.stopPropagation();
        const book = favourites.find(b => b.id === id);
        if (!book) return;
        
        // Save to My Books as "reading" so it appears in workspace
        let myBooks = JSON.parse(localStorage.getItem('myBooks') || '[]');
        const existing = myBooks.find(b => b.id === book.id);
        if (existing) {
            existing.status = 'reading';
        } else {
            myBooks.push({
                id: book.id,
                title: book.title,
                author: book.author,
                cover: book.cover,
                status: 'reading',
                progress: 1,
                currentPage: 1,
                totalPages: 300,
                borrowedAt: new Date().toISOString(),
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                rating: book.rating,
                category: book.category
            });
        }
        localStorage.setItem('myBooks', JSON.stringify(myBooks));
        localStorage.setItem('currentBookId', book.id);
        
        // Small delay for visual feedback
        const link = event.currentTarget;
        link.innerHTML = '<i class="bi bi-hourglass-split"></i> Opening...';
        
        setTimeout(() => {
            window.location.href = 'workspace.html';
        }, 400);
    };

    // ===============================================
    // 8. REMOVE FAVOURITE
    // ===============================================
    window.removeFavourite = function(event, id) {
        event.stopPropagation();
        event.preventDefault();
        
        const book = favourites.find(b => b.id === id);
        favourites = favourites.filter(b => b.id !== id);
        localStorage.setItem('favourites', JSON.stringify(favourites));
        
        renderFavourites();
        
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--bg-surface);
            color: var(--text-main);
            padding: 12px 24px;
            border-radius: 99px;
            border: 1px solid var(--glass-border);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            z-index: 9999;
            font-size: 14px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
            animation: slideUp 0.3s ease;
        `;
        toast.innerHTML = `<i class="bi bi-check-circle-fill" style="color:var(--primary-green);"></i> Removed from favourites`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2500);
    };

    // ===============================================
    // 9. EVENTS
    // ===============================================
    if (searchInput) searchInput.addEventListener('input', renderFavourites);
    if (sortBy) sortBy.addEventListener('change', renderFavourites);

    // Toast animation
    if (!document.getElementById('favToastStyles')) {
        const style = document.createElement('style');
        style.id = 'favToastStyles';
        style.textContent = `@keyframes slideUp { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }`;
        document.head.appendChild(style);
    }

    // Initial render
    renderFavourites();
});