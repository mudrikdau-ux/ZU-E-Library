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
    // STORAGE KEYS + SHARED DATA
    // =========================================================
    const BOOKS_KEY = 'elibrary_books';
    const USERS_KEY = 'elibrary_users';
    const BORROW_KEY = 'elibrary_borrowings';

    function readBooks() {
        try {
            const raw = localStorage.getItem(BOOKS_KEY);
            if (raw) {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr)) return arr;
            }
        } catch (err) {}
        return [];
    }
    function writeBooks(books) {
        try { localStorage.setItem(BOOKS_KEY, JSON.stringify(books)); } catch (err) {}
    }
    function readUsers() {
        try {
            const raw = localStorage.getItem(USERS_KEY);
            if (raw) {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr)) return arr;
            }
        } catch (err) {}
        return [];
    }
    function readBorrowings() {
        try {
            const raw = localStorage.getItem(BORROW_KEY);
            if (raw) {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr)) return arr;
            }
        } catch (err) {}
        return [];
    }
    function writeBorrowings(b) {
        try { localStorage.setItem(BORROW_KEY, JSON.stringify(b)); } catch (err) {}
    }

    // Seed sample borrowings once, only if books & users exist and no borrowings yet
    let borrowings = readBorrowings();
    const booksCache = readBooks();
    const usersCache = readUsers();

    if (!borrowings.length && booksCache.length && usersCache.length) {
        const now = Date.now();
        const d = (offsetDays) => new Date(now + offsetDays * 86400000).toISOString().slice(0, 10);
        borrowings = [
            {
                id: 'BRW-1001',
                userId: usersCache[0]?.id || 'USR-1001',
                bookId: booksCache[0]?.id || 'BK-001',
                borrowedOn: d(-5),
                dueDate: d(9),
                returnedOn: null,
                status: 'active'
            },
            {
                id: 'BRW-1002',
                userId: usersCache[1]?.id || 'USR-1002',
                bookId: booksCache[1]?.id || 'BK-002',
                borrowedOn: d(-10),
                dueDate: d(2),
                returnedOn: null,
                status: 'active'
            },
            {
                id: 'BRW-1003',
                userId: usersCache[2]?.id || 'USR-1003',
                bookId: booksCache[2]?.id || 'BK-003',
                borrowedOn: d(-20),
                dueDate: d(-4),
                returnedOn: null,
                status: 'active'
            },
            {
                id: 'BRW-1004',
                userId: usersCache[3]?.id || 'USR-1004',
                bookId: booksCache[3]?.id || 'BK-004',
                borrowedOn: d(-3),
                dueDate: d(11),
                returnedOn: null,
                status: 'active'
            },
            {
                id: 'BRW-1005',
                userId: usersCache[4]?.id || 'USR-1005',
                bookId: booksCache[4]?.id || 'BK-005',
                borrowedOn: d(-30),
                dueDate: d(-16),
                returnedOn: d(-14),
                status: 'returned'
            }
        ];
        writeBorrowings(borrowings);
    }

    let activeTab = 'active';
    let filtered = [];
    let currentPage = 1;
    const perPage = 8;
    let deleteTargetId = null;
    let returnTargetId = null;
    let extendTargetId = null;

    // =========================================================
    // ELEMENTS
    // =========================================================
    const tbody = document.getElementById('borrowingsTableBody');
    const emptyState = document.getElementById('borrowingsEmptyState');
    const tableScroll = document.querySelector('.borrowings-table-scroll');
    const tableHeader = document.querySelector('.borrowings-table-header');
    const pagination = document.getElementById('borrowingsPagination');
    const pageInfo = document.getElementById('pageInfo');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const countLabel = document.getElementById('borrowingsCountLabel');
    const activeFiltersEl = document.getElementById('activeFilters');
    const tableTitle = document.getElementById('tableTitle');

    const searchInput = document.getElementById('borrowSearchInput');
    const filterStatus = document.getElementById('filterStatus');
    const filterMember = document.getElementById('filterMember');

    // =========================================================
    // HELPERS
    // =========================================================
    function escapeHtml(s) {
        if (s == null) return '';
        return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
    }
    function formatDate(dateStr) {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        if (isNaN(d)) return dateStr;
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    function daysBetween(a, b) {
        const d1 = new Date(a); d1.setHours(0, 0, 0, 0);
        const d2 = new Date(b); d2.setHours(0, 0, 0, 0);
        return Math.round((d2 - d1) / 86400000);
    }
    function todayStr() {
        return new Date().toISOString().slice(0, 10);
    }
    function nextBorrowingId() {
        let max = 0;
        borrowings.forEach(b => {
            const m = /^BRW-(\d+)$/.exec(b.id || '');
            if (m) max = Math.max(max, parseInt(m[1], 10));
        });
        return 'BRW-' + (max + 1);
    }
    function findUser(id) {
        return readUsers().find(u => u.id === id) || null;
    }
    function findBook(id) {
        return readBooks().find(b => b.id === id) || null;
    }
    function computeStatus(b) {
        if (b.status === 'returned') return 'returned';
        const today = todayStr();
        const diff = daysBetween(today, b.dueDate);
        if (diff < 0) return 'overdue';
        if (diff <= 3) return 'due-soon';
        return 'active';
    }
    function statusLabel(st) {
        return st === 'due-soon' ? 'Due Soon' : st.charAt(0).toUpperCase() + st.slice(1);
    }

    // =========================================================
    // POPULATE FILTER MEMBER DROPDOWN
    // =========================================================
    function populateMemberFilter() {
        const users = readUsers();
        const current = filterMember.value;
        filterMember.innerHTML = '<option value="all">All Members</option>' +
            users.map(u => `<option value="${u.id}">${escapeHtml(u.name)}</option>`).join('');
        if (current && [...filterMember.options].some(o => o.value === current)) {
            filterMember.value = current;
        }
    }

    // =========================================================
    // STATS
    // =========================================================
    function updateStats() {
        const active = borrowings.filter(b => b.status !== 'returned');
        const overdue = active.filter(b => computeStatus(b) === 'overdue').length;
        const dueSoon = active.filter(b => computeStatus(b) === 'due-soon').length;
        const returnedToday = borrowings.filter(b => b.status === 'returned' && b.returnedOn === todayStr()).length;

        animateNumber('statActive', active.length);
        animateNumber('statOverdue', overdue);
        animateNumber('statDueSoon', dueSoon);
        animateNumber('statReturnedToday', returnedToday);

        const navBadge = document.getElementById('navActiveCount');
        if (navBadge) navBadge.textContent = active.length;

        const tabActive = document.getElementById('tabActiveCount');
        const tabHistory = document.getElementById('tabHistoryCount');
        if (tabActive) tabActive.textContent = active.length;
        if (tabHistory) tabHistory.textContent = borrowings.length - active.length;
    }
    function animateNumber(elId, target) {
        const el = document.getElementById(elId);
        if (!el) return;
        const from = parseInt(el.textContent.replace(/[^0-9]/g, '') || '0', 10);
        const dur = 450;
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
    // FILTER + RENDER
    // =========================================================
    function applyFilters(resetPage = true) {
        const q = searchInput.value.trim().toLowerCase();
        const st = filterStatus.value;
        const member = filterMember.value;

        // Tab base
        let base = borrowings.filter(b => {
            if (activeTab === 'active') return b.status !== 'returned';
            return b.status === 'returned';
        });

        filtered = base.filter(b => {
            const user = findUser(b.userId);
            const book = findBook(b.bookId);
            const stNow = computeStatus(b);

            const hay = [b.id, user?.name, user?.email, book?.title, book?.author].filter(Boolean).join(' ').toLowerCase();
            const matchQ = !q || hay.includes(q);
            const matchSt = st === 'all' || stNow === st;
            const matchMember = member === 'all' || b.userId === member;
            return matchQ && matchSt && matchMember;
        });

        // Sort: newest borrowed on top
        filtered.sort((a, b) => (b.borrowedOn || '').localeCompare(a.borrowedOn || ''));

        if (resetPage) currentPage = 1;
        renderActiveChips();
        renderTable();
        updateStats();
    }

    function renderActiveChips() {
        const chips = [];
        if (searchInput.value.trim()) chips.push({ key: 'q', label: `Search: "${searchInput.value.trim()}"` });
        if (filterStatus.value !== 'all') chips.push({ key: 'st', label: `Status: ${filterStatus.value}` });
        if (filterMember.value !== 'all') {
            const u = findUser(filterMember.value);
            chips.push({ key: 'mb', label: `Member: ${u ? u.name : filterMember.value}` });
        }
        if (!chips.length) {
            activeFiltersEl.style.display = 'none';
            activeFiltersEl.innerHTML = '';
            return;
        }
        activeFiltersEl.style.display = 'flex';
        activeFiltersEl.innerHTML = chips.map(c =>
            `<span class="borrowings-chip">${escapeHtml(c.label)} <button data-clear="${c.key}"><i class="bi bi-x-lg"></i></button></span>`
        ).join('');
        activeFiltersEl.querySelectorAll('[data-clear]').forEach(btn => {
            btn.addEventListener('click', () => {
                const k = btn.dataset.clear;
                if (k === 'q') searchInput.value = '';
                if (k === 'st') filterStatus.value = 'all';
                if (k === 'mb') filterMember.value = 'all';
                applyFilters();
            });
        });
    }

    function renderTable() {
        tableTitle.textContent = activeTab === 'active' ? 'Active Borrowings' : 'Borrowing History';

        if (filtered.length === 0) {
            tableScroll.style.display = 'none';
            pagination.style.display = 'none';
            tableHeader.style.display = 'flex';
            emptyState.style.display = 'block';
            countLabel.textContent = '0 records';
            tbody.innerHTML = '';
            return;
        }

        tableScroll.style.display = '';
        pagination.style.display = 'flex';
        emptyState.style.display = 'none';
        tableHeader.style.display = 'flex';

        const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
        if (currentPage > totalPages) currentPage = totalPages;
        const start = (currentPage - 1) * perPage;
        const page = filtered.slice(start, start + perPage);

        countLabel.textContent = `${filtered.length} record${filtered.length !== 1 ? 's' : ''}`;

        tbody.innerHTML = page.map(b => {
            const user = findUser(b.userId);
            const book = findBook(b.bookId);
            const st = computeStatus(b);
            const stLabel = statusLabel(st);

            const actions = [];
            if (st === 'returned') {
                actions.push(`<button class="baction-btn danger" data-action="delete" data-id="${b.id}" title="Delete record"><i class="bi bi-trash"></i></button>`);
            } else {
                actions.push(`<button class="baction-btn success" data-action="return" data-id="${b.id}" title="Mark as returned"><i class="bi bi-check2"></i></button>`);
                actions.push(`<button class="baction-btn warning" data-action="extend" data-id="${b.id}" title="Extend due date"><i class="bi bi-calendar-plus"></i></button>`);
                actions.push(`<button class="baction-btn danger" data-action="delete" data-id="${b.id}" title="Delete record"><i class="bi bi-trash"></i></button>`);
            }

            const memberAvatar = user?.avatar || `https://i.pravatar.cc/100?u=${encodeURIComponent(b.userId)}`;
            const bookCover = book?.cover ? `<img src="${book.cover}" alt="">` : `<div style="width:32px;height:44px;border-radius:4px;background:var(--admin-surface-2);display:flex;align-items:center;justify-content:center;color:var(--admin-text-muted);font-size:14px;"><i class="bi bi-book"></i></div>`;

            return `
                <tr>
                    <td>
                        <div class="bmember-cell">
                            <img src="${memberAvatar}" alt="">
                            <div class="bmember-info">
                                <h4>${escapeHtml(user?.name || b.userId)}</h4>
                                <span>${escapeHtml(user?.email || '')}</span>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div class="bbook-cell">
                            ${bookCover}
                            <div class="bbook-info">
                                <h4 title="${escapeHtml(book?.title || b.bookId)}">${escapeHtml(book?.title || b.bookId)}</h4>
                                <span>${escapeHtml(book?.author || '')}</span>
                            </div>
                        </div>
                    </td>
                    <td>${formatDate(b.borrowedOn)}</td>
                    <td>${formatDate(b.dueDate)}</td>
                    <td><span class="bstatus-badge bstatus-${st}">${stLabel}</span></td>
                    <td><div class="bactions">${actions.join('')}</div></td>
                </tr>
            `;
        }).join('');

        pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
        prevBtn.disabled = currentPage === 1;
        nextBtn.disabled = currentPage === totalPages;

        tbody.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                const id = btn.dataset.id;
                if (action === 'return') openReturnConfirm(id);
                else if (action === 'extend') openExtendModal(id);
                else if (action === 'delete') openDeleteConfirm(id);
            });
        });
    }

    // =========================================================
    // TABS
    // =========================================================
    document.querySelectorAll('.borrowings-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.borrowings-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeTab = tab.dataset.tab;
            // When switching tabs, reset status filter because returned/active statuses differ
            if (activeTab === 'active' && (filterStatus.value === 'returned')) filterStatus.value = 'all';
            if (activeTab === 'history') filterStatus.value = 'all';
            applyFilters();
        });
    });

    // =========================================================
    // FILTER BINDINGS
    // =========================================================
    searchInput.addEventListener('input', () => applyFilters());
    filterStatus.addEventListener('change', () => applyFilters());
    filterMember.addEventListener('change', () => applyFilters());

    document.getElementById('emptyClearBtn').addEventListener('click', () => {
        searchInput.value = '';
        filterStatus.value = 'all';
        filterMember.value = 'all';
        applyFilters();
    });

    // Pagination
    prevBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
    nextBtn.addEventListener('click', () => {
        const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
        if (currentPage < totalPages) { currentPage++; renderTable(); }
    });

    // =========================================================
    // NEW BORROWING MODAL
    // =========================================================
    const newBorrowingOverlay = document.getElementById('newBorrowingOverlay');
    const newBorrowingForm = document.getElementById('newBorrowingForm');
    const nbMember = document.getElementById('nbMember');
    const nbBook = document.getElementById('nbBook');
    const nbBorrowDate = document.getElementById('nbBorrowDate');
    const nbDueDate = document.getElementById('nbDueDate');
    const nbInfoBox = document.getElementById('nbInfoBox');
    const newBorrowingSubmit = document.getElementById('newBorrowingSubmit');

    function openNewBorrowing() {
        newBorrowingForm.reset();
        clearFormErrors();

        // Populate members (active + pending only, not suspended)
        const users = readUsers();
        const eligibleUsers = users.filter(u => u.status !== 'suspended');
        nbMember.innerHTML = '<option value="">Select member...</option>' +
            eligibleUsers.map(u => `<option value="${u.id}">${escapeHtml(u.name)} (${escapeHtml(u.email)})</option>`).join('');

        // Populate books (only those with available copies)
        const books = readBooks();
        const availableBooks = books.filter(b => b.availableCopies > 0);
        nbBook.innerHTML = '<option value="">Select book...</option>' +
            availableBooks.map(b => `<option value="${b.id}">${escapeHtml(b.title)} — ${b.availableCopies} available</option>`).join('');

        // Default dates: today → today + 14
        nbBorrowDate.value = todayStr();
        const due = new Date(); due.setDate(due.getDate() + 14);
        nbDueDate.value = due.toISOString().slice(0, 10);

        nbInfoBox.style.display = 'none';
        nbInfoBox.className = 'borrowings-form-info';

        newBorrowingOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeNewBorrowing() {
        newBorrowingOverlay.classList.remove('active');
        document.body.style.overflow = '';
        clearFormErrors();
    }

    document.getElementById('addBorrowingBtn').addEventListener('click', openNewBorrowing);
    document.getElementById('addBorrowingTopBtn').addEventListener('click', openNewBorrowing);
    document.getElementById('newBorrowingClose').addEventListener('click', closeNewBorrowing);
    document.getElementById('newBorrowingCancel').addEventListener('click', closeNewBorrowing);
    newBorrowingOverlay.addEventListener('click', (e) => {
        if (e.target === newBorrowingOverlay) closeNewBorrowing();
    });

    function showNbInfo(msg, kind = '') {
        nbInfoBox.style.display = 'block';
        nbInfoBox.className = 'borrowings-form-info' + (kind ? ' ' + kind : '');
        nbInfoBox.innerHTML = msg;
    }
    nbBook.addEventListener('change', () => {
        const b = findBook(nbBook.value);
        if (b) showNbInfo(`<i class="bi bi-info-circle"></i> <strong>${escapeHtml(b.title)}</strong> — ${b.availableCopies}/${b.totalCopies} copies available`);
        else nbInfoBox.style.display = 'none';
    });

    const nbErrors = {
        nbMember: document.querySelector('.form-error[data-for="nbMember"]'),
        nbBook: document.querySelector('.form-error[data-for="nbBook"]'),
        nbDueDate: document.querySelector('.form-error[data-for="nbDueDate"]')
    };
    function setNbError(key, msg) {
        const el = nbErrors[key];
        const input = document.getElementById(key);
        if (!el || !input) return;
        if (msg) {
            el.textContent = msg;
            el.classList.add('show');
            input.closest('.borrowings-form-group').classList.add('invalid');
        } else {
            el.textContent = '';
            el.classList.remove('show');
            input.closest('.borrowings-form-group').classList.remove('invalid');
        }
    }
    function clearFormErrors() {
        setNbError('nbMember', ''); setNbError('nbBook', ''); setNbError('nbDueDate', '');
    }

    newBorrowingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearFormErrors();

        const memberId = nbMember.value;
        const bookId = nbBook.value;
        const borrowDate = nbBorrowDate.value || todayStr();
        const dueDate = nbDueDate.value;

        let valid = true;
        if (!memberId) { setNbError('nbMember', 'Please select a member'); valid = false; }
        if (!bookId) { setNbError('nbBook', 'Please select a book'); valid = false; }
        if (!dueDate) { setNbError('nbDueDate', 'Due date is required'); valid = false; }
        else if (dueDate < borrowDate) { setNbError('nbDueDate', 'Due date cannot be before borrow date'); valid = false; }
        if (!valid) return;

        // Check user doesn't already have active borrowing of this book
        const alreadyBorrowing = borrowings.some(b =>
            b.userId === memberId && b.bookId === bookId && b.status !== 'returned'
        );
        if (alreadyBorrowing) {
            setNbError('nbBook', 'This member already has this book on loan');
            return;
        }

        // Check book availability
        const books = readBooks();
        const bookIdx = books.findIndex(b => b.id === bookId);
        if (bookIdx === -1) { setNbError('nbBook', 'Book not found'); return; }
        if (books[bookIdx].availableCopies <= 0) { setNbError('nbBook', 'No copies available'); return; }

        newBorrowingSubmit.disabled = true;
        const origHtml = newBorrowingSubmit.innerHTML;
        newBorrowingSubmit.innerHTML = '<i class="bi bi-hourglass-split"></i> <span>Creating...</span>';

        setTimeout(() => {
            // Create borrowing
            borrowings.unshift({
                id: nextBorrowingId(),
                userId: memberId,
                bookId,
                borrowedOn: borrowDate,
                dueDate,
                returnedOn: null,
                status: 'active'
            });

            // Decrement availableCopies
            books[bookIdx].availableCopies = Math.max(0, books[bookIdx].availableCopies - 1);
            writeBooks(books);
            writeBorrowings(borrowings);

            newBorrowingSubmit.innerHTML = origHtml;
            newBorrowingSubmit.disabled = false;
            closeNewBorrowing();

            // Switch to Active tab so the new record is visible
            document.querySelector('.borrowings-tab[data-tab="active"]').click();
            populateMemberFilter();
            applyFilters();
            showToast('Borrowing created successfully');
        }, 350);
    });

    // =========================================================
    // RETURN CONFIRM
    // =========================================================
    const returnConfirmOverlay = document.getElementById('returnConfirmOverlay');
    const returnConfirmMessage = document.getElementById('returnConfirmMessage');

    function openReturnConfirm(id) {
        const b = borrowings.find(x => x.id === id);
        if (!b) return;
        const user = findUser(b.userId);
        const book = findBook(b.bookId);
        returnTargetId = id;
        returnConfirmMessage.innerHTML = `Mark <strong>${escapeHtml(book?.title || b.bookId)}</strong> as returned by <strong>${escapeHtml(user?.name || b.userId)}</strong>? Available copies will increase by 1.`;
        returnConfirmOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeReturnConfirm() {
        returnConfirmOverlay.classList.remove('active');
        document.body.style.overflow = '';
        returnTargetId = null;
    }
    document.getElementById('returnCancelBtn').addEventListener('click', closeReturnConfirm);
    returnConfirmOverlay.addEventListener('click', (e) => {
        if (e.target === returnConfirmOverlay) closeReturnConfirm();
    });
    document.getElementById('returnConfirmBtn').addEventListener('click', () => {
        if (!returnTargetId) return;
        const b = borrowings.find(x => x.id === returnTargetId);
        if (!b) return;

        b.status = 'returned';
        b.returnedOn = todayStr();

        // Increment availableCopies (capped at totalCopies)
        const books = readBooks();
        const idx = books.findIndex(x => x.id === b.bookId);
        if (idx > -1) {
            books[idx].availableCopies = Math.min(books[idx].totalCopies, (books[idx].availableCopies || 0) + 1);
            writeBooks(books);
        }

        writeBorrowings(borrowings);
        closeReturnConfirm();
        applyFilters(false);
        showToast('Book marked as returned');
    });

    // =========================================================
    // EXTEND DUE DATE
    // =========================================================
    const extendOverlay = document.getElementById('extendOverlay');
    const extendBookTitle = document.getElementById('extendBookTitle');

    function openExtendModal(id) {
        const b = borrowings.find(x => x.id === id);
        if (!b) return;
        const book = findBook(b.bookId);
        extendTargetId = id;
        extendBookTitle.textContent = book?.title || b.bookId;
        extendOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeExtendModal() {
        extendOverlay.classList.remove('active');
        document.body.style.overflow = '';
        extendTargetId = null;
    }
    document.getElementById('extendClose').addEventListener('click', closeExtendModal);
    document.getElementById('extendCancel').addEventListener('click', closeExtendModal);
    extendOverlay.addEventListener('click', (e) => {
        if (e.target === extendOverlay) closeExtendModal();
    });

    extendOverlay.querySelectorAll('.extend-option').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!extendTargetId) return;
            const days = parseInt(btn.dataset.days, 10);
            const b = borrowings.find(x => x.id === extendTargetId);
            if (!b) return;

            const current = new Date(b.dueDate);
            current.setDate(current.getDate() + days);
            b.dueDate = current.toISOString().slice(0, 10);

            writeBorrowings(borrowings);
            closeExtendModal();
            applyFilters(false);
            showToast(`Due date extended by ${days} days`);
        });
    });

    // =========================================================
    // DELETE CONFIRM
    // =========================================================
    const deleteConfirmOverlay = document.getElementById('deleteConfirmOverlay');
    const deleteConfirmMessage = document.getElementById('deleteConfirmMessage');

    function openDeleteConfirm(id) {
        const b = borrowings.find(x => x.id === id);
        if (!b) return;
        const user = findUser(b.userId);
        const book = findBook(b.bookId);
        deleteTargetId = id;
        const note = b.status !== 'returned'
            ? ' <strong>The book will be marked available again.</strong>'
            : '';
        deleteConfirmMessage.innerHTML = `You're about to delete the borrowing record for <strong>${escapeHtml(book?.title || b.bookId)}</strong> by <strong>${escapeHtml(user?.name || b.userId)}</strong>.${note}`;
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
        const b = borrowings.find(x => x.id === deleteTargetId);
        if (!b) return;

        // If active, restore book availability
        if (b.status !== 'returned') {
            const books = readBooks();
            const idx = books.findIndex(x => x.id === b.bookId);
            if (idx > -1) {
                books[idx].availableCopies = Math.min(books[idx].totalCopies, (books[idx].availableCopies || 0) + 1);
                writeBooks(books);
            }
        }

        borrowings = borrowings.filter(x => x.id !== deleteTargetId);
        writeBorrowings(borrowings);
        closeDeleteConfirm();
        applyFilters(false);
        showToast('Record deleted', 'danger');
    });

    // =========================================================
    // KEYBOARD
    // =========================================================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (newBorrowingOverlay.classList.contains('active')) closeNewBorrowing();
            if (returnConfirmOverlay.classList.contains('active')) closeReturnConfirm();
            if (extendOverlay.classList.contains('active')) closeExtendModal();
            if (deleteConfirmOverlay.classList.contains('active')) closeDeleteConfirm();
        }
        if (e.ctrlKey && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            searchInput.focus();
        }
    });

    // =========================================================
    // TOAST
    // =========================================================
    function showToast(message, type = 'success') {
        const t = document.createElement('div');
        t.className = `borrowings-toast ${type}`;
        const icon = type === 'danger' ? 'bi-exclamation-circle-fill' : type === 'warning' ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill';
        t.innerHTML = `<i class="bi ${icon}"></i> ${escapeHtml(message)}`;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 2800);
    }

    // =========================================================
    // INIT
    // =========================================================
    populateMemberFilter();
    applyFilters();
});