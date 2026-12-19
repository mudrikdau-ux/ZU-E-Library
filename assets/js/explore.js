document.addEventListener('DOMContentLoaded', () => {

    // =======================================================
    // Translation helper — safe if i18n.js isn't loaded
    // =======================================================
    const t = (key, fallback) => {
        if (window.ZU_I18N && typeof ZU_I18N.t === 'function') {
            const val = ZU_I18N.t(key);
            return (val && val !== key) ? val : (fallback || '');
        }
        return fallback || '';
    };

    // =======================================================
    // 0. AUTH STATUS
    // =======================================================
    function isSignedIn() {
        return !!(localStorage.getItem('zu_user') || localStorage.getItem('userLoggedIn') || sessionStorage.getItem('isLoggedIn'));
    }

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
    // 2. FILTER & SORT
    // =======================================================
    const searchInput = document.getElementById('bookSearch');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortFilter = document.getElementById('sortFilter');
    const booksGrid = document.getElementById('booksGrid');
    const emptyState = document.getElementById('emptyState');
    const resultsBar = document.getElementById('resultsBar');
    const resultsSummary = document.getElementById('resultsSummary');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');
    const emptyClearBtn = document.getElementById('emptyClearBtn');

    const bookCards = Array.from(document.querySelectorAll('.book-card'));

    function filterBooks() {
        const query = (searchInput.value || '').toLowerCase().trim();
        const category = categoryFilter.value;
        let visibleCount = 0;
        const visibleCards = [];

        bookCards.forEach(card => {
            const title = (card.dataset.title || '').toLowerCase();
            const author = (card.dataset.author || '').toLowerCase();
            const isbn = (card.dataset.isbn || '').toLowerCase();
            const cardCategory = card.dataset.category || '';

            const matchesSearch = !query || title.includes(query) || author.includes(query) || isbn.includes(query);
            const matchesCategory = category === 'all' || cardCategory === category;

            if (matchesSearch && matchesCategory) {
                card.style.display = 'block';
                visibleCount++;
                visibleCards.push(card);
            } else {
                card.style.display = 'none';
            }
        });

        // Sorting
        const sortVal = sortFilter.value;
        visibleCards.sort((a, b) => {
            if (sortVal === 'rating') return parseFloat(b.dataset.rating) - parseFloat(a.dataset.rating);
            if (sortVal === 'newest') return (b.dataset.newest || '').localeCompare(a.dataset.newest || '');
            return parseFloat(b.dataset.popularity) - parseFloat(a.dataset.popularity);
        });
        visibleCards.forEach(card => booksGrid.appendChild(card));

        // Empty state
        if (visibleCount === 0) {
            emptyState.classList.add('active');
        } else {
            emptyState.classList.remove('active');
        }

        // Results bar — translated
        const hasFilters = query || category !== 'all';
        if (hasFilters) {
            const filterLabels = [];
            if (query) filterLabels.push(`"${escapeHtml(query)}"`);
            if (category !== 'all') filterLabels.push(category);

            const bookWord = visibleCount === 1
                ? t('explore.book', 'book')
                : t('explore.books', 'books');
            const resultsForWord = t('home.searchResultsFor', 'found for');

            resultsSummary.innerHTML = `<strong>${visibleCount}</strong> ${bookWord} ${resultsForWord} ${filterLabels.join(' · ')}`;
            resultsBar.style.display = 'flex';
        } else {
            resultsBar.style.display = 'none';
        }
    }

    function clearFilters() {
        searchInput.value = '';
        categoryFilter.value = 'all';
        sortFilter.value = 'popular';
        filterBooks();
    }

    if (searchInput) searchInput.addEventListener('input', filterBooks);
    if (categoryFilter) categoryFilter.addEventListener('change', filterBooks);
    if (sortFilter) sortFilter.addEventListener('change', filterBooks);
    if (clearFiltersBtn) clearFiltersBtn.addEventListener('click', clearFilters);
    if (emptyClearBtn) emptyClearBtn.addEventListener('click', clearFilters);

    // =======================================================
    // 3. PREFILL FROM URL (?search=...) or (?category=...)
    // =======================================================
    const params = new URLSearchParams(window.location.search);
    const qFromUrl = params.get('search');
    const catFromUrl = params.get('category');
    if (qFromUrl) {
        searchInput.value = qFromUrl;
        filterBooks();
        window.history.replaceState({}, document.title, window.location.pathname);
    } else if (catFromUrl) {
        // Try to set category filter if it matches an option
        const opts = Array.from(categoryFilter.options).map(o => o.value.toLowerCase());
        const match = opts.find(v => v === catFromUrl.toLowerCase());
        if (match) {
            const actual = Array.from(categoryFilter.options).find(o => o.value.toLowerCase() === match).value;
            categoryFilter.value = actual;
            filterBooks();
        }
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    // =======================================================
    // 4. SIGN-IN REQUIRED MODAL
    // =======================================================
    const lockModal = document.getElementById('lockModal');
    const lockModalClose = document.getElementById('lockModalClose');
    const lockModalBook = document.getElementById('lockModalBook');
    const lockModalCover = document.getElementById('lockModalCover');
    const lockModalTitle = document.getElementById('lockModalTitle');
    const lockModalAuthor = document.getElementById('lockModalAuthor');
    const lockModalDesc = document.getElementById('lockModalDesc');

    function openLockModal(card) {
        if (card) {
            const title = card.dataset.title || t('explore.book', 'book');
            const author = card.dataset.author || '';
            const img = card.querySelector('.book-cover img');

            lockModalTitle.textContent = title;
            lockModalAuthor.textContent = author ? `By ${author}` : '';
            if (img) lockModalCover.src = img.src;
            lockModalBook.style.display = 'flex';

            // Dynamic translated description with {title} replaced
            if (window.ZU_I18N) {
                lockModalDesc.textContent = ZU_I18N.t('explore.lockDescBook', { title: title });
            } else {
                lockModalDesc.textContent = `Sign in to your Zanzibar University account to read "${title}" and access all its content.`;
            }
        } else {
            lockModalBook.style.display = 'none';
            lockModalDesc.textContent = t('explore.lockDesc',
                'Please sign in to your Zanzibar University account to read books from the E-Library.');
        }

        lockModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLockModal() {
        lockModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (lockModalClose) lockModalClose.addEventListener('click', closeLockModal);
    if (lockModal) lockModal.addEventListener('click', (e) => {
        if (e.target === lockModal) closeLockModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lockModal.classList.contains('active')) {
            closeLockModal();
        }
    });

    // =======================================================
    // 5. CARD CLICKS → SIGN IN REQUIRED
    // =======================================================
    bookCards.forEach(card => {
        card.addEventListener('click', (e) => {
            e.preventDefault();

            if (isSignedIn()) {
                const title = card.dataset.title;
                localStorage.setItem('openBook', title);
                window.location.href = 'workspace.html';
                return;
            }

            openLockModal(card);
        });
    });

    // =======================================================
    // 6. ESCAPE HELPER
    // =======================================================
    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    // =======================================================
    // 7. RE-RENDER ON LANGUAGE CHANGE
    // =======================================================
    document.addEventListener('zu:langchange', () => {
        // Re-run filter so the results summary uses the new language
        filterBooks();
    });

    // =======================================================
    // 8. INIT
    // =======================================================
    filterBooks();

});