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
    // SAMPLE CATALOGUE (Zanzibar University E-Library)
    // =======================================================
    const catalogue = [
        { title: 'Research Methods for University Students', author: 'Prof. A. Mwinyi', category: 'Education', format: 'E-Book', isbn: '978-9987-01-001-1', cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=400&q=80' },
        { title: 'Uchambuzi wa Fasihi ya Kiswahili', author: 'Dr. S. Abdulrahman', category: 'Literature', format: 'E-Book', isbn: '978-9987-01-002-2', cover: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=400&q=80' },
        { title: 'Islamic Finance: Theory and Practice', author: 'Dr. H. Al-Busaidi', category: 'Business', format: 'E-Book', isbn: '978-9987-01-003-3', cover: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&w=400&q=80' },
        { title: 'Introduction to Computer Science', author: 'Dr. F. Juma', category: 'Technology', format: 'E-Book', isbn: '978-9987-01-004-4', cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80' },
        { title: 'Principles of Management', author: 'Prof. M. Hamad', category: 'Business', format: 'E-Book', isbn: '978-9987-01-005-5', cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80' },
        { title: 'African History: A Comprehensive Survey', author: 'Dr. J. Kimambo', category: 'History', format: 'E-Book', isbn: '978-9987-01-006-6', cover: 'https://images.unsplash.com/photo-1509021436665-8f07dbf5bf1d?auto=format&fit=crop&w=400&q=80' },
        { title: 'Introduction to Public Health', author: 'Dr. Z. Mohammed', category: 'Medicine & Health', format: 'E-Book', isbn: '978-9987-01-007-7', cover: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=400&q=80' },
        { title: 'The Holy Qur\'an: Translation and Commentary', author: 'Abdullah Yusuf Ali', category: 'Islamic Studies', format: 'E-Book', isbn: '978-9987-01-008-8', cover: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=400&q=80' },
        { title: 'Fundamentals of Physics', author: 'Dr. K. Mwamba', category: 'Science', format: 'E-Book', isbn: '978-9987-01-009-9', cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80' },
        { title: 'Kiswahili Grammar for Beginners', author: 'Mwalimu A. Hassan', category: 'Literature', format: 'E-Book', isbn: '978-9987-01-010-0', cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80' },
        { title: 'Digital Marketing Strategy', author: 'Dr. R. Said', category: 'Business', format: 'Audiobook', isbn: '978-9987-01-011-1', cover: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=400&q=80' },
        { title: 'Journal of East African Studies', author: 'ZU Research Dept.', category: 'History', format: 'Journal', isbn: '2410-0123', cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80' },
        { title: 'Marine Biology of the Indian Ocean', author: 'Dr. L. Baraka', category: 'Science', format: 'E-Book', isbn: '978-9987-01-013-3', cover: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=400&q=80' },
        { title: 'Introduction to Islamic Law', author: 'Prof. Y. Othman', category: 'Islamic Studies', format: 'E-Book', isbn: '978-9987-01-014-4', cover: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&w=400&q=80' },
        { title: 'Statistics for Researchers', author: 'Dr. N. Suleiman', category: 'Education', format: 'E-Book', isbn: '978-9987-01-015-5', cover: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80' }
    ];

    // =======================================================
    // SEARCH ELEMENTS
    // =======================================================
    const searchInput = document.getElementById('mainSearch');
    const searchBtn = document.getElementById('searchBtn');
    const categoryFilter = document.getElementById('searchCategory');
    const formatFilter = document.getElementById('searchFormat');
    const resultsPanel = document.getElementById('searchResultsPanel');
    const advancedSearch = document.getElementById('advancedSearch');

    let activeIndex = -1;
    let currentResults = [];

    // =======================================================
    // SEARCH LOGIC
    // =======================================================
    function normalize(str) {
        return (str || '').toLowerCase().trim();
    }

    function runSearch(query, category, format, showAll = false) {
        const q = normalize(query);
        const cat = normalize(category);
        const fmt = normalize(format);

        const results = catalogue.filter(item => {
            const hay = [item.title, item.author, item.isbn, item.category, item.format].join(' ').toLowerCase();
            const matchesQuery = !q || hay.includes(q);
            const matchesCat = !cat || normalize(item.category).includes(cat) || cat.includes(normalize(item.category));
            const matchesFmt = !fmt || normalize(item.format) === fmt || normalize(item.format).includes(fmt);
            return matchesQuery && matchesCat && matchesFmt;
        });

        if (!q && !cat && !fmt) {
            renderResults(showAll ? catalogue : catalogue.slice(0, 5), '', t('home.popularInLibrary', 'Popular in the library'));
            return;
        }

        renderResults(results, query, null);
    }

    function highlightMatch(text, query) {
        if (!query) return escapeHtml(text);
        const q = query.trim();
        if (!q) return escapeHtml(text);
        const re = new RegExp('(' + escapeRegExp(q) + ')', 'gi');
        return escapeHtml(text).replace(re, '<mark>$1</mark>');
    }

    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
    function escapeRegExp(s) {
        return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function renderResults(results, query, customHeadline) {
        activeIndex = -1;
        currentResults = results;

        const resultsWord = results.length === 1
            ? t('home.result', 'result')
            : t('home.results', 'results');
        const noResultsLabel = t('home.noResults', 'No results for');
        const tryDifferent = t('home.tryDifferent', 'Try a different keyword, or browse');
        const exploreBooks = t('home.exploreBooks', 'Explore Books');
        const bookWord = results.length === 1
            ? t('home.book', 'book')
            : t('home.books', 'books');

        if (!results.length) {
            resultsPanel.innerHTML = `
                <div class="search-results-head">
                    <span><strong>0</strong> ${resultsWord}</span>
                    <button class="sr-close" id="srCloseBtn" aria-label="Close"><i class="bi bi-x-lg"></i></button>
                </div>
                <div class="search-results-empty">
                    <i class="bi bi-search"></i>
                    <p>${escapeHtml(noResultsLabel)} "${escapeHtml(query || '')}"</p>
                    <small>${escapeHtml(tryDifferent)} <a href="explore.html" style="color:var(--primary-green); font-weight:600;">${escapeHtml(exploreBooks)}</a>.</small>
                </div>
            `;
            resultsPanel.classList.add('open');
            bindResultsPanel();
            return;
        }

        const headText = customHeadline
            ? `<strong>${results.length}</strong> ${bookWord} · ${escapeHtml(customHeadline)}`
            : `<strong>${results.length}</strong> ${resultsWord} ${t('home.searchResultsFor', 'for')} "${escapeHtml(query)}"`;

        resultsPanel.innerHTML = `
            <div class="search-results-head">
                <span>${headText}</span>
                <button class="sr-close" id="srCloseBtn" aria-label="Close"><i class="bi bi-x-lg"></i></button>
            </div>
            ${results.map((item, i) => `
                <a class="search-result-item" data-index="${i}" href="explore.html?search=${encodeURIComponent(item.title)}">
                    <div class="search-result-cover">
                        <img src="${item.cover}" alt="${escapeHtml(item.title)}" onerror="this.parentNode.innerHTML='<i class=\\'bi bi-book\\'></i>';">
                    </div>
                    <div class="search-result-text">
                        <h4>${highlightMatch(item.title, query)}</h4>
                        <p>${highlightMatch(item.author, query)} · ${escapeHtml(item.category)}</p>
                        <small><i class="bi bi-book"></i> ${escapeHtml(item.format)} · ISBN ${escapeHtml(item.isbn)}</small>
                    </div>
                </a>
            `).join('')}
            <div class="search-results-footer">
                <kbd>↑</kbd><kbd>↓</kbd> navigate · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close
            </div>
        `;

        resultsPanel.classList.add('open');
        bindResultsPanel();
    }

    function bindResultsPanel() {
        const closeBtn = document.getElementById('srCloseBtn');
        if (closeBtn) closeBtn.addEventListener('click', closeResults);

        resultsPanel.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('mouseenter', () => {
                const idx = parseInt(item.dataset.index, 10);
                setActive(idx);
            });
            item.addEventListener('click', () => {
                closeResults();
            });
        });
    }

    function setActive(idx) {
        activeIndex = idx;
        resultsPanel.querySelectorAll('.search-result-item').forEach((el, i) => {
            el.classList.toggle('active', i === idx);
        });
    }

    function closeResults() {
        resultsPanel.classList.remove('open');
        activeIndex = -1;
    }

    // =======================================================
    // SEARCH TRIGGERS
    // =======================================================
    function performSearch() {
        const q = searchInput.value.trim();
        const cat = categoryFilter.value;
        const fmt = formatFilter.value;
        if (!q && !cat && !fmt) {
            runSearch('', '', '', true);
            searchInput.focus();
            return;
        }
        runSearch(q, cat, fmt);
    }

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); performSearch(); }
    });

    categoryFilter.addEventListener('change', () => {
        if (searchInput.value.trim() || categoryFilter.value || formatFilter.value) performSearch();
    });
    formatFilter.addEventListener('change', () => {
        if (searchInput.value.trim() || categoryFilter.value || formatFilter.value) performSearch();
    });

    let debounceTimer;
    searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        const q = searchInput.value.trim();
        if (q.length === 0 && !categoryFilter.value && !formatFilter.value) {
            closeResults();
            return;
        }
        debounceTimer = setTimeout(() => {
            if (q.length >= 2 || categoryFilter.value || formatFilter.value) performSearch();
        }, 200);
    });

    searchInput.addEventListener('focus', () => {
        if (!resultsPanel.classList.contains('open') && !searchInput.value.trim()) {
            runSearch('', categoryFilter.value, formatFilter.value, true);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (!resultsPanel.classList.contains('open')) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            closeResults();
            searchInput.blur();
        }
        else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!currentResults.length) return;
            setActive((activeIndex + 1) % currentResults.length);
            scrollActiveIntoView();
        }
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!currentResults.length) return;
            setActive((activeIndex - 1 + currentResults.length) % currentResults.length);
            scrollActiveIntoView();
        }
        else if (e.key === 'Enter') {
            if (activeIndex >= 0 && currentResults[activeIndex]) {
                e.preventDefault();
                const active = resultsPanel.querySelector('.search-result-item.active');
                if (active) active.click();
            }
        }
    });

    function scrollActiveIntoView() {
        const active = resultsPanel.querySelector('.search-result-item.active');
        if (active) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    document.addEventListener('click', (e) => {
        if (!advancedSearch.contains(e.target)) {
            closeResults();
        }
    });

    // =======================================================
    // QUICK CHIPS
    // =======================================================
    document.querySelectorAll('.quick-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            searchInput.value = chip.dataset.search || chip.textContent.trim();
            searchInput.focus();
            performSearch();
        });
    });

    // =======================================================
    // LOGIN REQUIRED MODAL
    // =======================================================
    const modal = document.getElementById('loginModal');
    const closeModal = document.getElementById('closeModal');
    const bookCards = document.querySelectorAll('.book-card');

    bookCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.view-details-btn')) e.preventDefault();
            e.preventDefault();
            const bookTitle = card.getAttribute('data-title');

            // Use translated headings via i18n
            const modalH2 = modal.querySelector('h2');
            const modalP = modal.querySelector('p');

            if (modalH2) modalH2.textContent = t('home.signInRequired', 'Sign In Required');
            if (modalP) modalP.innerHTML = t('home.signInRequiredDesc', 'You need a Zanzibar University account to view book details and start reading. Join E-Library for free to unlock full access.')
                + ` <strong>"${escapeHtml(bookTitle)}"</strong>`;

            modal.classList.add('active');
        });
    });

    if (closeModal) {
        closeModal.addEventListener('click', () => modal.classList.remove('active'));
    }
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('active');
        });
    }

    // =======================================================
    // /explore.html?search= redirect helper
    // =======================================================
    const urlParams = new URLSearchParams(window.location.search);
    const qFromUrl = urlParams.get('search');
    if (qFromUrl) {
        searchInput.value = qFromUrl;
        performSearch();
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    // =======================================================
    // Re-render on language change
    // =======================================================
    document.addEventListener('zu:langchange', () => {
        // If results panel is open, re-run with current inputs so headings translate
        if (resultsPanel.classList.contains('open')) {
            performSearch();
        }
    });

});