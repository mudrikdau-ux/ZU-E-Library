document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // SHARED: THEME + LANGUAGE + SIDEBAR + NOTIF
    // =========================================================
    const html = document.documentElement;
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeToggleIcon = document.getElementById('themeToggleIcon');

    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('adminTheme', theme);
        if (themeToggleIcon) themeToggleIcon.className = theme === 'dark' ? 'bi bi-moon-stars' : 'bi bi-sun';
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

    // Sidebar / mobile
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
        if (localStorage.getItem('adminSidebarCollapsed') === 'true') document.body.classList.add('sidebar-collapsed');
        sidebarToggler.addEventListener('click', () => {
            if (window.matchMedia('(max-width: 900px)').matches) return;
            document.body.classList.toggle('sidebar-collapsed');
            localStorage.setItem('adminSidebarCollapsed', document.body.classList.contains('sidebar-collapsed'));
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

    // Admin name / avatar
    const savedName = localStorage.getItem('adminName');
    const savedAvatar = localStorage.getItem('adminAvatar');
    if (savedName) {
        const p = document.getElementById('dashProfileName');
        if (p) p.textContent = savedName;
    }
    if (savedAvatar) {
        const pa = document.getElementById('dashProfileAvatar');
        if (pa) pa.src = savedAvatar;
    }

    // =========================================================
    // BOOK MANAGEMENT STATE
    // =========================================================
    const STORAGE_KEY = 'elibrary_books';

    // Default sample books
    const defaultBooks = [
        { id: 'BK-001', title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', publisher: 'Penguin Random House', year: '2018', isbn: '9780735211292', pages: '320', edition: '1st Edition', editor: '—', language: 'English', totalCopies: 12, availableCopies: 8, summary: 'An easy & proven way to build good habits and break bad ones.', keywords: ['habits', 'productivity', 'self-help'], subjects: ['Psychology', 'Personal Development'], cover: null, createdAt: Date.now() - 86400000 * 30 },
        { id: 'BK-002', title: 'Clean Code', author: 'Robert C. Martin', category: 'Programming', publisher: 'Prentice Hall', year: '2008', isbn: '9780132350884', pages: '464', edition: '1st Edition', editor: '—', language: 'English', totalCopies: 10, availableCopies: 4, summary: 'A handbook of agile software craftsmanship.', keywords: ['code', 'programming', 'software'], subjects: ['Computer Science', 'Software Engineering'], cover: null, createdAt: Date.now() - 86400000 * 25 },
        { id: 'BK-003', title: 'The Psychology of Money', author: 'Morgan Housel', category: 'Finance', publisher: 'Harriman House', year: '2020', isbn: '9780857197689', pages: '256', edition: '1st Edition', editor: '—', language: 'English', totalCopies: 8, availableCopies: 3, summary: 'Timeless lessons on wealth, greed, and happiness.', keywords: ['money', 'finance', 'wealth'], subjects: ['Economics', 'Personal Finance'], cover: null, createdAt: Date.now() - 86400000 * 20 },
        { id: 'BK-004', title: 'Deep Work', author: 'Cal Newport', category: 'Productivity', publisher: 'Grand Central Publishing', year: '2016', isbn: '9781455586691', pages: '304', edition: '1st Edition', editor: '—', language: 'English', totalCopies: 7, availableCopies: 5, summary: 'Rules for focused success in a distracted world.', keywords: ['focus', 'productivity'], subjects: ['Productivity', 'Self-Help'], cover: null, createdAt: Date.now() - 86400000 * 15 },
        { id: 'BK-005', title: 'Sapiens', author: 'Yuval Noah Harari', category: 'History', publisher: 'Harper', year: '2015', isbn: '9780062316097', pages: '464', edition: '1st Edition', editor: '—', language: 'English', totalCopies: 9, availableCopies: 6, summary: 'A brief history of humankind.', keywords: ['history', 'evolution'], subjects: ['History', 'Anthropology'], cover: null, createdAt: Date.now() - 86400000 * 10 },
        { id: 'BK-006', title: 'Educated', author: 'Tara Westover', category: 'Biography', publisher: 'Random House', year: '2018', isbn: '9780399590504', pages: '352', edition: '1st Edition', editor: '—', language: 'English', totalCopies: 6, availableCopies: 0, summary: 'A memoir about a woman who leaves her survivalist family.', keywords: ['memoir', 'biography'], subjects: ['Biography', 'Memoir'], cover: null, createdAt: Date.now() - 86400000 * 5 }
    ];

    let books = loadBooks();
    let view = localStorage.getItem('booksView') || 'grid';
    let editingId = null;
    let deleteTargetId = null;
    let currentDrawerId = null;
    let coverDataUrl = null;

    function loadBooks() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length) return parsed;
            }
        } catch (err) {}
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultBooks));
        return defaultBooks.slice();
    }
    function saveBooks() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(books)); } catch (err) {}
    }

    function nextBookId() {
        let max = 0;
        books.forEach(b => {
            const m = /^BK-(\d+)$/.exec(b.id || '');
            if (m) max = Math.max(max, parseInt(m[1], 10));
        });
        return 'BK-' + String(max + 1).padStart(3, '0');
    }

    // =========================================================
    // FILTERS
    // =========================================================
    const searchInput = document.getElementById('bookSearchInput');
    const filterCategory = document.getElementById('filterCategory');
    const filterAvailability = document.getElementById('filterAvailability');
    const filterLanguage = document.getElementById('filterLanguage');
    const filterYear = document.getElementById('filterYear');
    const sortBy = document.getElementById('sortBy');
    const activeFiltersEl = document.getElementById('activeFilters');

    function populateFilters() {
        const cats = [...new Set(books.map(b => b.category).filter(Boolean))].sort();
        const langs = [...new Set(books.map(b => b.language).filter(Boolean))].sort();
        const years = [...new Set(books.map(b => b.year).filter(Boolean))].sort((a, b) => b - a);

        filterCategory.innerHTML = '<option value="all">All Categories</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join('');
        filterLanguage.innerHTML = '<option value="all">All Languages</option>' + langs.map(l => `<option value="${l}">${l}</option>`).join('');
        filterYear.innerHTML = '<option value="all">All Years</option>' + years.map(y => `<option value="${y}">${y}</option>`).join('');

        // datalist for form
        const dl = document.getElementById('categorySuggestions');
        if (dl) dl.innerHTML = cats.map(c => `<option value="${c}">`).join('');
    }

    function getFilteredBooks() {
        const q = (searchInput.value || '').trim().toLowerCase();
        const cat = filterCategory.value;
        const avail = filterAvailability.value;
        const lang = filterLanguage.value;
        const year = filterYear.value;
        const sort = sortBy.value;

        let list = books.filter(b => {
            if (q) {
                const hay = [b.title, b.author, b.isbn, b.publisher, b.category, b.edition, (b.keywords || []).join(' '), (b.subjects || []).join(' ')].join(' ').toLowerCase();
                if (!hay.includes(q)) return false;
            }
            if (cat !== 'all' && b.category !== cat) return false;
            if (avail === 'available' && b.availableCopies <= 0) return false;
            if (avail === 'unavailable' && b.availableCopies > 0) return false;
            if (lang !== 'all' && b.language !== lang) return false;
            if (year !== 'all' && String(b.year) !== year) return false;
            return true;
        });

        switch (sort) {
            case 'title': list.sort((a, b) => a.title.localeCompare(b.title)); break;
            case 'author': list.sort((a, b) => a.author.localeCompare(b.author)); break;
            case 'year-desc': list.sort((a, b) => (b.year || 0) - (a.year || 0)); break;
            case 'year-asc': list.sort((a, b) => (a.year || 0) - (b.year || 0)); break;
            case 'copies-desc': list.sort((a, b) => b.totalCopies - a.totalCopies); break;
            default: list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        }
        return list;
    }

    function renderActiveChips() {
        const chips = [];
        if (searchInput.value.trim()) chips.push({ key: 'q', label: `Search: "${searchInput.value.trim()}"` });
        if (filterCategory.value !== 'all') chips.push({ key: 'cat', label: filterCategory.value });
        if (filterAvailability.value !== 'all') chips.push({ key: 'avail', label: `Availability: ${filterAvailability.value}` });
        if (filterLanguage.value !== 'all') chips.push({ key: 'lang', label: filterLanguage.value });
        if (filterYear.value !== 'all') chips.push({ key: 'year', label: `Year: ${filterYear.value}` });

        if (!chips.length) {
            activeFiltersEl.style.display = 'none';
            activeFiltersEl.innerHTML = '';
            return;
        }
        activeFiltersEl.style.display = 'flex';
        activeFiltersEl.innerHTML = chips.map(c => `
            <span class="books-chip">${c.label} <button data-clear="${c.key}"><i class="bi bi-x-lg"></i></button></span>
        `).join('');

        activeFiltersEl.querySelectorAll('[data-clear]').forEach(btn => {
            btn.addEventListener('click', () => {
                const k = btn.dataset.clear;
                if (k === 'q') searchInput.value = '';
                if (k === 'cat') filterCategory.value = 'all';
                if (k === 'avail') filterAvailability.value = 'all';
                if (k === 'lang') filterLanguage.value = 'all';
                if (k === 'year') filterYear.value = 'all';
                render();
            });
        });
    }

    // =========================================================
    // STATS
    // =========================================================
    function updateStats() {
        const totalTitles = books.length;
        const totalCopies = books.reduce((s, b) => s + (Number(b.totalCopies) || 0), 0);
        const available = books.reduce((s, b) => s + (Number(b.availableCopies) || 0), 0);
        const onLoan = Math.max(0, totalCopies - available);

        animateNumber('statTotalTitles', totalTitles);
        animateNumber('statTotalCopies', totalCopies);
        animateNumber('statAvailable', available);
        animateNumber('statOnLoan', onLoan);
    }

    function animateNumber(elId, target) {
        const el = document.getElementById(elId);
        if (!el) return;
        const from = parseInt(el.textContent.replace(/[^0-9]/g, '') || '0', 10);
        const dur = 500;
        const start = performance.now();
        function tick(now) {
            const p = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.floor(from + (target - from) * eased).toLocaleString();
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = target.toLocaleString();
        }
        requestAnimationFrame(tick);
    }

    // =========================================================
    // RENDER CATALOGUE
    // =========================================================
    const catalogue = document.getElementById('booksCatalogue');
    const emptyNoBooks = document.getElementById('emptyNoBooks');
    const emptyNoResults = document.getElementById('emptyNoResults');

    function escapeHtml(s) {
        if (s == null) return '';
        return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
    }

    function render() {
        renderActiveChips();

        if (books.length === 0) {
            catalogue.style.display = 'none';
            emptyNoBooks.style.display = 'block';
            emptyNoResults.style.display = 'none';
            updateStats();
            return;
        }

        const list = getFilteredBooks();
        if (list.length === 0) {
            catalogue.style.display = 'none';
            emptyNoBooks.style.display = 'none';
            emptyNoResults.style.display = 'block';
            updateStats();
            return;
        }

        emptyNoBooks.style.display = 'none';
        emptyNoResults.style.display = 'none';
        catalogue.style.display = 'block';

        if (view === 'list') {
            catalogue.className = 'books-catalogue list-view fade-up delay-3';
            catalogue.innerHTML = renderListView(list);
            bindCardActions();
        } else {
            catalogue.className = 'books-catalogue grid-view fade-up delay-3';
            catalogue.innerHTML = list.map((b, i) => renderGridCard(b, i)).join('');
            bindCardActions();
        }
        updateStats();
    }

    function statusOf(b) {
        return b.availableCopies > 0 ? 'available' : 'unavailable';
    }
    function statusLabel(b) {
        return b.availableCopies > 0 ? 'Available' : 'Unavailable';
    }

    function renderCover(b) {
        if (b.cover) return `<img src="${b.cover}" alt="${escapeHtml(b.title)}">`;
        return `<div class="book-cover-placeholder"><i class="bi bi-book"></i></div>`;
    }

    function renderGridCard(b, idx) {
        const st = statusOf(b);
        return `
            <article class="book-card" data-id="${b.id}" style="animation-delay:${Math.min(idx * 40, 300)}ms;">
                <div class="book-cover-wrap">
                    ${renderCover(b)}
                    <span class="book-status-badge book-status-${st}">${statusLabel(b)}</span>
                    <div class="book-quick-actions">
                        <button class="book-quick-btn" data-action="view" title="Details"><i class="bi bi-eye"></i></button>
                        <button class="book-quick-btn" data-action="edit" title="Edit"><i class="bi bi-pencil"></i></button>
                        <button class="book-quick-btn danger" data-action="delete" title="Delete"><i class="bi bi-trash"></i></button>
                    </div>
                </div>
                <div class="book-body">
                    <h3 class="book-title">${escapeHtml(b.title)}</h3>
                    <p class="book-author">${escapeHtml(b.author)}</p>
                    <div class="book-meta-row">
                        <span class="book-category-badge">${escapeHtml(b.category || 'Uncategorized')}</span>
                        <span class="book-year">${escapeHtml(b.year || '—')}</span>
                    </div>
                    <div class="book-bottom-row">
                        <span class="book-isbn">${escapeHtml(b.isbn || '—')}</span>
                        <span class="book-copies">${b.availableCopies}/${b.totalCopies}</span>
                    </div>
                </div>
            </article>
        `;
    }

    function renderListView(list) {
        return `
            <div class="books-list-table-wrap">
                <table class="books-list-table">
                    <thead>
                        <tr>
                            <th>Book</th>
                            <th>Category</th>
                            <th>Publisher</th>
                            <th>Year</th>
                            <th>ISBN</th>
                            <th>Copies</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${list.map(b => `
                            <tr data-id="${b.id}">
                                <td>
                                    <div class="list-title-cell">
                                        ${b.cover ? `<img class="list-cover" src="${b.cover}" alt="">` : `<div class="list-cover" style="display:flex;align-items:center;justify-content:center;color:var(--admin-text-muted);"><i class="bi bi-book"></i></div>`}
                                        <div class="list-title-info">
                                            <h4>${escapeHtml(b.title)}</h4>
                                            <span>${escapeHtml(b.author)}</span>
                                        </div>
                                    </div>
                                </td>
                                <td>${escapeHtml(b.category || '—')}</td>
                                <td>${escapeHtml(b.publisher || '—')}</td>
                                <td>${escapeHtml(b.year || '—')}</td>
                                <td>${escapeHtml(b.isbn || '—')}</td>
                                <td>${b.availableCopies}/${b.totalCopies}</td>
                                <td><span class="admin-badge badge-${b.availableCopies > 0 ? 'success' : 'danger'}">${statusLabel(b)}</span></td>
                                <td>
                                    <div class="list-actions">
                                        <button class="list-action-btn" data-action="view" title="Details"><i class="bi bi-eye"></i></button>
                                        <button class="list-action-btn" data-action="edit" title="Edit"><i class="bi bi-pencil"></i></button>
                                        <button class="list-action-btn danger" data-action="delete" title="Delete"><i class="bi bi-trash"></i></button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    function bindCardActions() {
        catalogue.querySelectorAll('.book-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('[data-action]')) return;
                openDrawer(card.dataset.id);
            });
        });
        catalogue.querySelectorAll('.books-list-table tbody tr').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.closest('[data-action]')) return;
                openDrawer(row.dataset.id);
            });
        });
        catalogue.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                const id = btn.closest('[data-id]').dataset.id;
                if (action === 'view') openDrawer(id);
                else if (action === 'edit') openBookForm(id);
                else if (action === 'delete') openDeleteConfirm(id);
            });
        });
    }

    // =========================================================
    // VIEW TOGGLE
    // =========================================================
    const viewGridBtn = document.getElementById('viewGridBtn');
    const viewListBtn = document.getElementById('viewListBtn');

    function setView(v) {
        view = v;
        localStorage.setItem('booksView', v);
        if (v === 'grid') {
            viewGridBtn.classList.add('active');
            viewListBtn.classList.remove('active');
        } else {
            viewListBtn.classList.add('active');
            viewGridBtn.classList.remove('active');
        }
        render();
    }

    viewGridBtn.addEventListener('click', () => setView('grid'));
    viewListBtn.addEventListener('click', () => setView('list'));

    // =========================================================
    // FILTER BINDINGS
    // =========================================================
    searchInput.addEventListener('input', render);
    filterCategory.addEventListener('change', render);
    filterAvailability.addEventListener('change', render);
    filterLanguage.addEventListener('change', render);
    filterYear.addEventListener('change', render);
    sortBy.addEventListener('change', render);

    const clearFiltersBtn = document.getElementById('clearFiltersBtn');
    if (clearFiltersBtn) clearFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        filterCategory.value = 'all';
        filterAvailability.value = 'all';
        filterLanguage.value = 'all';
        filterYear.value = 'all';
        sortBy.value = 'newest';
        render();
    });

    // =========================================================
    // FORM MODAL
    // =========================================================
    const bookFormOverlay = document.getElementById('bookFormOverlay');
    const bookForm = document.getElementById('bookForm');
    const bookFormTitle = document.getElementById('bookFormTitle');
    const bookFormSubtitle = document.getElementById('bookFormSubtitle');
    const bookFormSubmit = document.getElementById('bookFormSubmit');
    const coverDropzone = document.getElementById('coverDropzone');
    const coverInput = document.getElementById('bfCover');
    const coverEmpty = document.getElementById('coverEmpty');
    const coverPreviewWrap = document.getElementById('coverPreviewWrap');
    const coverPreviewImg = document.getElementById('coverPreviewImg');
    const coverRemoveBtn = document.getElementById('coverRemoveBtn');
    const availabilityPreview = document.getElementById('availabilityPreview');

    function openBookForm(id = null) {
        editingId = id || null;
        clearErrors();
        bookForm.reset();
        coverDataUrl = null;
        coverPreviewWrap.style.display = 'none';
        coverEmpty.style.display = 'flex';
        coverInput.value = '';
        updateAvailabilityPreview();

        if (editingId) {
            const b = books.find(x => x.id === editingId);
            if (!b) return;
            bookFormTitle.textContent = 'Edit Book';
            bookFormSubtitle.textContent = 'Update the details for this book.';
            bookFormSubmit.querySelector('span').textContent = 'Save Changes';
            document.getElementById('bfTitle').value = b.title;
            document.getElementById('bfAuthor').value = b.author;
            document.getElementById('bfCategory').value = b.category || '';
            document.getElementById('bfPublisher').value = b.publisher || '';
            document.getElementById('bfYear').value = b.year || '';
            document.getElementById('bfIsbn').value = b.isbn || '';
            document.getElementById('bfEdition').value = b.edition || '';
            document.getElementById('bfPages').value = b.pages || '';
            document.getElementById('bfLanguage').value = b.language || 'English';
            document.getElementById('bfEditor').value = b.editor || '';
            document.getElementById('bfTotalCopies').value = b.totalCopies || 1;
            document.getElementById('bfAvailableCopies').value = b.availableCopies || 0;
            document.getElementById('bfSummary').value = b.summary || '';
            document.getElementById('bfKeywords').value = (b.keywords || []).join(', ');
            document.getElementById('bfSubjects').value = (b.subjects || []).join(', ');
            if (b.cover) {
                coverDataUrl = b.cover;
                coverPreviewImg.src = b.cover;
                coverPreviewWrap.style.display = 'flex';
                coverEmpty.style.display = 'none';
            }
        } else {
            bookFormTitle.textContent = 'Add New Book';
            bookFormSubtitle.textContent = 'Fill in the details below to add a book to your catalogue.';
            bookFormSubmit.querySelector('span').textContent = 'Save Book';
        }
        bookFormOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        setTimeout(() => document.getElementById('bfTitle').focus(), 150);
    }

    function closeBookForm() {
        bookFormOverlay.classList.remove('active');
        document.body.style.overflow = '';
        editingId = null;
        coverDataUrl = null;
        clearErrors();
    }

    document.getElementById('bookFormClose').addEventListener('click', closeBookForm);
    document.getElementById('bookFormCancel').addEventListener('click', closeBookForm);
    bookFormOverlay.addEventListener('click', (e) => {
        if (e.target === bookFormOverlay) closeBookForm();
    });

    document.getElementById('addBookBtn').addEventListener('click', () => openBookForm(null));
    document.getElementById('addBookTopBtn').addEventListener('click', () => openBookForm(null));
    document.getElementById('emptyAddBtn').addEventListener('click', () => openBookForm(null));

    // Availability preview
    const totalCopiesInput = document.getElementById('bfTotalCopies');
    const availableCopiesInput = document.getElementById('bfAvailableCopies');
    function updateAvailabilityPreview() {
        const av = parseInt(availableCopiesInput.value, 10) || 0;
        if (av > 0) {
            availabilityPreview.classList.remove('unavailable');
            availabilityPreview.innerHTML = `<span class="dot"></span> Status: <strong>Available</strong> (${av} copies)`;
        } else {
            availabilityPreview.classList.add('unavailable');
            availabilityPreview.innerHTML = `<span class="dot"></span> Status: <strong>Unavailable</strong>`;
        }
    }
    [totalCopiesInput, availableCopiesInput].forEach(inp => inp.addEventListener('input', updateAvailabilityPreview));

    // Clamp availableCopies <= totalCopies when total changes
    totalCopiesInput.addEventListener('input', () => {
        const t = parseInt(totalCopiesInput.value, 10) || 0;
        const a = parseInt(availableCopiesInput.value, 10) || 0;
        if (a > t) availableCopiesInput.value = t;
        updateAvailabilityPreview();
    });

    // Cover upload
    coverDropzone.addEventListener('click', (e) => {
        if (e.target.closest('.books-cover-remove')) return;
        coverInput.click();
    });
    coverDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        coverDropzone.classList.add('dragover');
    });
    coverDropzone.addEventListener('dragleave', () => coverDropzone.classList.remove('dragover'));
    coverDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        coverDropzone.classList.remove('dragover');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) handleCoverFile(e.dataTransfer.files[0]);
    });
    coverInput.addEventListener('change', (e) => {
        if (e.target.files[0]) handleCoverFile(e.target.files[0]);
    });
    coverRemoveBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        coverDataUrl = null;
        coverInput.value = '';
        coverPreviewWrap.style.display = 'none';
        coverEmpty.style.display = 'flex';
    });

    function handleCoverFile(file) {
        if (!file.type.startsWith('image/')) {
            showToast('Please select a valid image file', 'danger');
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            showToast('Image must be less than 2MB', 'danger');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            coverDataUrl = e.target.result;
            coverPreviewImg.src = coverDataUrl;
            coverPreviewWrap.style.display = 'flex';
            coverEmpty.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }

    // Validation
    function setError(id, msg) {
        const group = document.getElementById(id).closest('.books-form-group');
        const errEl = group.querySelector(`.books-error[data-for="${id}"]`);
        if (group) group.classList.add('invalid');
        if (errEl) { errEl.textContent = msg; errEl.classList.add('show'); }
    }
    function clearErrors() {
        bookForm.querySelectorAll('.books-form-group').forEach(g => g.classList.remove('invalid'));
        bookForm.querySelectorAll('.books-error').forEach(e => { e.classList.remove('show'); e.textContent = ''; });
    }

    bookForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();

        const title = document.getElementById('bfTitle').value.trim();
        const author = document.getElementById('bfAuthor').value.trim();
        const category = document.getElementById('bfCategory').value.trim();
        const isbn = document.getElementById('bfIsbn').value.trim();
        const totalCopies = parseInt(totalCopiesInput.value, 10);
        const availableCopies = parseInt(availableCopiesInput.value, 10);

        let valid = true;

        if (!title) { setError('bfTitle', 'Title is required'); valid = false; }
        if (!author) { setError('bfAuthor', 'Author is required'); valid = false; }
        if (!category) { setError('bfCategory', 'Category is required'); valid = false; }
        if (!isbn) { setError('bfIsbn', 'ISBN is required'); valid = false; }
        if (!totalCopies || totalCopies < 1) { setError('bfTotalCopies', 'Total copies must be at least 1'); valid = false; }
        if (isNaN(availableCopies) || availableCopies < 0) { setError('bfAvailableCopies', 'Available copies cannot be negative'); valid = false; }
        if (availableCopies > totalCopies) { setError('bfAvailableCopies', 'Available cannot exceed total copies'); valid = false; }

        // Duplicate ISBN check (case-insensitive, excluding current editing book)
        if (isbn) {
            const dup = books.find(b => b.isbn && b.isbn.toLowerCase() === isbn.toLowerCase() && b.id !== editingId);
            if (dup) { setError('bfIsbn', 'This ISBN already exists in the catalogue'); valid = false; }
        }

        if (!valid) return;

        const data = {
            title, author, category,
            publisher: document.getElementById('bfPublisher').value.trim(),
            year: document.getElementById('bfYear').value.trim(),
            isbn,
            edition: document.getElementById('bfEdition').value.trim(),
            pages: document.getElementById('bfPages').value.trim(),
            language: document.getElementById('bfLanguage').value,
            editor: document.getElementById('bfEditor').value.trim(),
            totalCopies,
            availableCopies,
            summary: document.getElementById('bfSummary').value.trim(),
            keywords: document.getElementById('bfKeywords').value.split(',').map(s => s.trim()).filter(Boolean),
            subjects: document.getElementById('bfSubjects').value.split(',').map(s => s.trim()).filter(Boolean),
            cover: coverDataUrl || null
        };

        bookFormSubmit.disabled = true;
        bookFormSubmit.querySelector('span').textContent = 'Saving...';

        setTimeout(() => {
            if (editingId) {
                const idx = books.findIndex(b => b.id === editingId);
                if (idx > -1) {
                    books[idx] = { ...books[idx], ...data };
                    showToast('Book updated successfully');
                }
            } else {
                books.unshift({ id: nextBookId(), ...data, createdAt: Date.now() });
                showToast('Book added successfully');
            }
            saveBooks();
            populateFilters();
            render();
            bookFormSubmit.disabled = false;
            closeBookForm();
        }, 300);
    });

    // =========================================================
    // DETAILS DRAWER
    // =========================================================
    const drawerOverlay = document.getElementById('drawerOverlay');
    const bookDrawer = document.getElementById('bookDrawer');
    const drawerBody = document.getElementById('drawerBody');

    function openDrawer(id) {
        const b = books.find(x => x.id === id);
        if (!b) return;
        currentDrawerId = id;

        const st = statusOf(b);
        drawerBody.innerHTML = `
            <div class="drawer-cover">${b.cover ? `<img src="${b.cover}" alt="">` : `<div class="book-cover-placeholder"><i class="bi bi-book"></i></div>`}</div>
            <h2 class="drawer-title">${escapeHtml(b.title)}</h2>
            <p class="drawer-author">by ${escapeHtml(b.author)}</p>
            <div class="drawer-badges">
                <span class="book-category-badge">${escapeHtml(b.category || 'Uncategorized')}</span>
                <span class="admin-badge badge-${st === 'available' ? 'success' : 'danger'}">${statusLabel(b)}</span>
            </div>

            ${b.summary ? `<div class="drawer-section"><h4>Summary</h4><p>${escapeHtml(b.summary)}</p></div>` : ''}

            <div class="drawer-section">
                <h4>Book Details</h4>
                <div class="drawer-meta-grid">
                    <div class="drawer-meta-item"><span>Book ID</span><strong>${escapeHtml(b.id)}</strong></div>
                    <div class="drawer-meta-item"><span>ISBN</span><strong>${escapeHtml(b.isbn || '—')}</strong></div>
                    <div class="drawer-meta-item"><span>Publisher</span><strong>${escapeHtml(b.publisher || '—')}</strong></div>
                    <div class="drawer-meta-item"><span>Year</span><strong>${escapeHtml(b.year || '—')}</strong></div>
                    <div class="drawer-meta-item"><span>Edition</span><strong>${escapeHtml(b.edition || '—')}</strong></div>
                    <div class="drawer-meta-item"><span>Pages</span><strong>${escapeHtml(b.pages || '—')}</strong></div>
                    <div class="drawer-meta-item"><span>Language</span><strong>${escapeHtml(b.language || '—')}</strong></div>
                    <div class="drawer-meta-item"><span>Editor</span><strong>${escapeHtml(b.editor || '—')}</strong></div>
                </div>
            </div>

            <div class="drawer-section">
                <h4>Inventory</h4>
                <div class="drawer-meta-grid">
                    <div class="drawer-meta-item"><span>Total Copies</span><strong>${b.totalCopies}</strong></div>
                    <div class="drawer-meta-item"><span>Available</span><strong>${b.availableCopies}</strong></div>
                    <div class="drawer-meta-item"><span>On Loan</span><strong>${b.totalCopies - b.availableCopies}</strong></div>
                    <div class="drawer-meta-item"><span>Date Added</span><strong>${new Date(b.createdAt).toLocaleDateString()}</strong></div>
                </div>
            </div>

            ${(b.keywords && b.keywords.length) ? `<div class="drawer-section"><h4>Keywords</h4><div class="drawer-tags">${b.keywords.map(k => `<span class="drawer-tag">${escapeHtml(k)}</span>`).join('')}</div></div>` : ''}
            ${(b.subjects && b.subjects.length) ? `<div class="drawer-section"><h4>Subjects</h4><div class="drawer-tags">${b.subjects.map(k => `<span class="drawer-tag">${escapeHtml(k)}</span>`).join('')}</div></div>` : ''}
        `;

        bookDrawer.classList.add('open');
        drawerOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        bookDrawer.classList.remove('open');
        drawerOverlay.classList.remove('active');
        document.body.style.overflow = '';
        currentDrawerId = null;
    }

    document.getElementById('drawerClose').addEventListener('click', closeDrawer);
    drawerOverlay.addEventListener('click', closeDrawer);

    document.getElementById('drawerEditBtn').addEventListener('click', () => {
        if (!currentDrawerId) return;
        const id = currentDrawerId;
        closeDrawer();
        openBookForm(id);
    });
    document.getElementById('drawerDeleteBtn').addEventListener('click', () => {
        if (!currentDrawerId) return;
        const id = currentDrawerId;
        closeDrawer();
        openDeleteConfirm(id);
    });

    // =========================================================
    // DELETE CONFIRM
    // =========================================================
    const deleteConfirmOverlay = document.getElementById('deleteConfirmOverlay');
    const deleteConfirmMessage = document.getElementById('deleteConfirmMessage');

    function openDeleteConfirm(id) {
        const b = books.find(x => x.id === id);
        if (!b) return;
        deleteTargetId = id;
        deleteConfirmMessage.innerHTML = `You're about to delete <strong>${escapeHtml(b.title)}</strong>. This cannot be undone.`;
        deleteConfirmOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeDeleteConfirm() {
        deleteConfirmOverlay.classList.remove('active');
        document.body.style.overflow = '';
        deleteTargetId = null;
    }

    document.getElementById('deleteCancelBtn').addEventListener('click', closeDeleteConfirm);
    deleteConfirmOverlay.addEventListener('click', (e) => {
        if (e.target === deleteConfirmOverlay) closeDeleteConfirm();
    });
    document.getElementById('deleteConfirmBtn').addEventListener('click', () => {
        if (!deleteTargetId) return;
        const b = books.find(x => x.id === deleteTargetId);
        books = books.filter(x => x.id !== deleteTargetId);
        saveBooks();
        populateFilters();
        render();
        closeDeleteConfirm();
        showToast(`${b ? b.title : 'Book'} deleted`, 'danger');
    });

    // =========================================================
    // IMPORT (demo)
    // =========================================================
    document.getElementById('importBooksBtn').addEventListener('click', () => {
        showToast('Import feature coming soon', 'danger');
    });

    // =========================================================
    // KEYBOARD SHORTCUTS
    // =========================================================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (bookFormOverlay.classList.contains('active')) closeBookForm();
            if (deleteConfirmOverlay.classList.contains('active')) closeDeleteConfirm();
            if (bookDrawer.classList.contains('open')) closeDrawer();
        }
        if (e.ctrlKey && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            searchInput.focus();
        }
        if (e.ctrlKey && e.key.toLowerCase() === 'n') {
            e.preventDefault();
            openBookForm(null);
        }
    });

    // =========================================================
    // TOAST
    // =========================================================
    function showToast(message, type = 'success') {
        const t = document.createElement('div');
        t.className = `books-toast ${type}`;
        t.innerHTML = `<i class="bi ${type === 'danger' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'}"></i> ${message}`;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 2800);
    }

    // =========================================================
    // INIT
    // =========================================================
    populateFilters();
    setView(view);
});