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

    // Load admin profile chip from saved values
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
    // USER DATA
    // =========================================================
    const STORAGE_KEY = 'elibrary_users';

    const defaultUsers = [
        { id: 'USR-1001', name: 'John Doe', email: 'john.doe@example.com', role: 'member', joined: '2024-11-02', borrowings: 14, status: 'active', phone: '+254 700 111 222', avatar: 'https://i.pravatar.cc/100?img=12' },
        { id: 'USR-1002', name: 'Mary Johnson', email: 'mary.j@example.com', role: 'member', joined: '2024-10-18', borrowings: 9, status: 'active', phone: '+254 700 222 333', avatar: 'https://i.pravatar.cc/100?img=32' },
        { id: 'USR-1003', name: 'Peter Mwangi', email: 'peter.m@example.com', role: 'member', joined: '2024-09-05', borrowings: 22, status: 'suspended', phone: '+254 700 333 444', avatar: 'https://i.pravatar.cc/100?img=15' },
        { id: 'USR-1004', name: 'Sarah Kim', email: 'sarah.kim@example.com', role: 'librarian', joined: '2024-08-21', borrowings: 5, status: 'active', phone: '+254 700 444 555', avatar: 'https://i.pravatar.cc/100?img=45' },
        { id: 'USR-1005', name: 'David Ochieng', email: 'david.o@example.com', role: 'member', joined: '2024-12-01', borrowings: 2, status: 'pending', phone: '+254 700 555 666', avatar: 'https://i.pravatar.cc/100?img=53' },
        { id: 'USR-1006', name: 'Grace Wanjiku', email: 'grace.w@example.com', role: 'admin', joined: '2024-06-14', borrowings: 3, status: 'active', phone: '+254 700 666 777', avatar: 'https://i.pravatar.cc/100?img=25' },
        { id: 'USR-1007', name: 'Brian Otieno', email: 'brian.o@example.com', role: 'member', joined: '2024-11-20', borrowings: 7, status: 'active', phone: '+254 700 777 888', avatar: 'https://i.pravatar.cc/100?img=61' },
        { id: 'USR-1008', name: 'Lucy Njeri', email: 'lucy.n@example.com', role: 'member', joined: '2024-07-09', borrowings: 11, status: 'active', phone: '+254 700 888 999', avatar: 'https://i.pravatar.cc/100?img=47' },
        { id: 'USR-1009', name: 'Samuel Kiprop', email: 'samuel.k@example.com', role: 'librarian', joined: '2024-05-30', borrowings: 4, status: 'active', phone: '+254 700 999 000', avatar: 'https://i.pravatar.cc/100?img=68' },
        { id: 'USR-1010', name: 'Faith Achieng', email: 'faith.a@example.com', role: 'member', joined: '2024-12-05', borrowings: 1, status: 'pending', phone: '+254 701 111 222', avatar: 'https://i.pravatar.cc/100?img=44' },
        { id: 'USR-1011', name: 'Kevin Mutua', email: 'kevin.m@example.com', role: 'member', joined: '2024-10-11', borrowings: 6, status: 'active', phone: '+254 701 222 333', avatar: 'https://i.pravatar.cc/100?img=59' },
        { id: 'USR-1012', name: 'Diana Chebet', email: 'diana.c@example.com', role: 'member', joined: '2024-09-25', borrowings: 8, status: 'suspended', phone: '+254 701 333 444', avatar: 'https://i.pravatar.cc/100?img=29' }
    ];

    function loadUsers() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length) return parsed;
            }
        } catch (err) {}
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultUsers));
        return defaultUsers.slice();
    }
    function saveUsers() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(users)); } catch (err) {}
    }

    let users = loadUsers();
    let filteredUsers = [...users];
    let currentPage = 1;
    const perPage = 8;
    let activeModalId = null;
    let deleteTargetId = null;

    // =========================================================
    // ELEMENTS
    // =========================================================
    const tbody = document.getElementById('usersTableBody');
    const emptyState = document.getElementById('usersEmptyState');
    const tableScroll = document.querySelector('.users-table-scroll');
    const tableHeader = document.querySelector('.users-table-header');
    const pagination = document.getElementById('usersPagination');
    const pageInfo = document.getElementById('pageInfo');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const countLabel = document.getElementById('usersCountLabel');
    const activeFiltersEl = document.getElementById('activeFilters');

    const searchInput = document.getElementById('userSearchInput');
    const statusFilter = document.getElementById('userStatusFilter');
    const roleFilter = document.getElementById('userRoleFilter');

    // =========================================================
    // UTIL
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
    function nextUserId() {
        let max = 0;
        users.forEach(u => {
            const m = /^USR-(\d+)$/.exec(u.id || '');
            if (m) max = Math.max(max, parseInt(m[1], 10));
        });
        return 'USR-' + (max + 1);
    }

    // =========================================================
    // FILTER / SEARCH
    // =========================================================
    function applyFilters(resetPage = true) {
        const q = searchInput.value.trim().toLowerCase();
        const st = statusFilter.value;
        const rl = roleFilter.value;

        filteredUsers = users.filter(u => {
            const matchQ = !q ||
                (u.name || '').toLowerCase().includes(q) ||
                (u.email || '').toLowerCase().includes(q) ||
                (u.id || '').toLowerCase().includes(q);
            const matchSt = st === 'all' || u.status === st;
            const matchRl = rl === 'all' || u.role === rl;
            return matchQ && matchSt && matchRl;
        });

        if (resetPage) currentPage = 1;
        renderActiveChips();
        renderTable();
        updateStats();
    }

    function renderActiveChips() {
        const chips = [];
        if (searchInput.value.trim()) chips.push({ key: 'q', label: `Search: "${searchInput.value.trim()}"` });
        if (statusFilter.value !== 'all') chips.push({ key: 'st', label: `Status: ${statusFilter.value}` });
        if (roleFilter.value !== 'all') chips.push({ key: 'rl', label: `Role: ${roleFilter.value}` });

        if (!chips.length) {
            activeFiltersEl.style.display = 'none';
            activeFiltersEl.innerHTML = '';
            return;
        }
        activeFiltersEl.style.display = 'flex';
        activeFiltersEl.innerHTML = chips.map(c =>
            `<span class="users-chip">${escapeHtml(c.label)} <button data-clear="${c.key}"><i class="bi bi-x-lg"></i></button></span>`
        ).join('');

        activeFiltersEl.querySelectorAll('[data-clear]').forEach(btn => {
            btn.addEventListener('click', () => {
                const k = btn.dataset.clear;
                if (k === 'q') searchInput.value = '';
                if (k === 'st') statusFilter.value = 'all';
                if (k === 'rl') roleFilter.value = 'all';
                applyFilters();
            });
        });
    }

    searchInput.addEventListener('input', () => applyFilters());
    statusFilter.addEventListener('change', () => applyFilters());
    roleFilter.addEventListener('change', () => applyFilters());

    // =========================================================
    // STATS
    // =========================================================
    function updateStats() {
        const total = users.length;
        const active = users.filter(u => u.status === 'active').length;
        const suspended = users.filter(u => u.status === 'suspended').length;

        // "New this month" — joined date in current month/year
        const now = new Date();
        const newUsers = users.filter(u => {
            if (!u.joined) return false;
            const d = new Date(u.joined);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length;

        animateNumber('statTotalUsers', total);
        animateNumber('statActiveUsers', active);
        animateNumber('statSuspendedUsers', suspended);
        animateNumber('statNewUsers', newUsers);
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
    // RENDER TABLE
    // =========================================================
    function renderTable() {
        if (filteredUsers.length === 0) {
            tableScroll.style.display = 'none';
            pagination.style.display = 'none';
            tableHeader.style.display = 'flex';
            emptyState.style.display = 'block';
            countLabel.textContent = '0 users';
            tbody.innerHTML = '';
            return;
        }

        tableScroll.style.display = '';
        pagination.style.display = 'flex';
        emptyState.style.display = 'none';
        tableHeader.style.display = 'flex';

        const totalPages = Math.max(1, Math.ceil(filteredUsers.length / perPage));
        if (currentPage > totalPages) currentPage = totalPages;
        const start = (currentPage - 1) * perPage;
        const pageUsers = filteredUsers.slice(start, start + perPage);

        countLabel.textContent = `${filteredUsers.length} user${filteredUsers.length !== 1 ? 's' : ''}`;

        tbody.innerHTML = pageUsers.map(u => {
            const roleIcon = u.role === 'admin' ? 'bi-shield-lock' : u.role === 'librarian' ? 'bi-book' : 'bi-person';
            return `
                <tr data-id="${u.id}">
                    <td>
                        <div class="user-cell">
                            <img src="${u.avatar}" alt="${escapeHtml(u.name)}" onerror="this.style.display='none'">
                            <div class="user-cell-info">
                                <h4>${escapeHtml(u.name)}</h4>
                                <span>${escapeHtml(u.id)}</span>
                            </div>
                        </div>
                    </td>
                    <td>${escapeHtml(u.email)}</td>
                    <td><span class="role-badge role-${u.role}"><i class="bi ${roleIcon}"></i>${escapeHtml(u.role)}</span></td>
                    <td>${formatDate(u.joined)}</td>
                    <td>${u.borrowings ?? 0}</td>
                    <td><span class="status-badge status-${u.status}">${escapeHtml(u.status)}</span></td>
                    <td>
                        <div class="user-actions">
                            <button class="icon-action-btn" data-action="view" data-id="${u.id}" title="View"><i class="bi bi-eye"></i></button>
                            <button class="icon-action-btn danger" data-action="delete" data-id="${u.id}" title="Delete"><i class="bi bi-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
        prevBtn.disabled = currentPage === 1;
        nextBtn.disabled = currentPage === totalPages;

        // Row click opens detail modal (except clicks on action buttons)
        tbody.querySelectorAll('tr').forEach(tr => {
            tr.addEventListener('click', (e) => {
                if (e.target.closest('[data-action]')) return;
                openUserModal(tr.dataset.id);
            });
        });
        tbody.querySelectorAll('[data-action="view"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openUserModal(btn.dataset.id);
            });
        });
        tbody.querySelectorAll('[data-action="delete"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openDeleteConfirm(btn.dataset.id);
            });
        });
    }

    // =========================================================
    // PAGINATION
    // =========================================================
    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) { currentPage--; renderTable(); }
    });
    nextBtn.addEventListener('click', () => {
        const totalPages = Math.max(1, Math.ceil(filteredUsers.length / perPage));
        if (currentPage < totalPages) { currentPage++; renderTable(); }
    });

    // =========================================================
    // USER DETAIL MODAL
    // =========================================================
    const userModalOverlay = document.getElementById('userModalOverlay');
    const userModalClose = document.getElementById('userModalClose');

    function openUserModal(id) {
        const u = users.find(x => x.id === id);
        if (!u) return;
        activeModalId = id;

        document.getElementById('modalUserAvatar').src = u.avatar;
        document.getElementById('modalUserName').textContent = u.name;
        document.getElementById('modalUserEmail').textContent = u.email;
        document.getElementById('modalUserId').textContent = u.id;
        document.getElementById('modalUserRole').textContent = u.role;
        document.getElementById('modalUserStatus').textContent = u.status;
        document.getElementById('modalUserJoined').textContent = formatDate(u.joined);
        document.getElementById('modalUserBorrowings').textContent = u.borrowings ?? 0;
        document.getElementById('modalUserPhone').textContent = u.phone || '—';

        const toggleBtn = document.getElementById('modalToggleStatusBtn');
        const span = toggleBtn.querySelector('span');
        const icon = toggleBtn.querySelector('i');
        if (u.status === 'active') {
            span.textContent = 'Suspend User';
            icon.className = 'bi bi-person-dash';
        } else {
            span.textContent = 'Activate User';
            icon.className = 'bi bi-person-check';
        }

        userModalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeUserModal() {
        userModalOverlay.classList.remove('active');
        document.body.style.overflow = '';
        activeModalId = null;
    }
    userModalClose.addEventListener('click', closeUserModal);
    userModalOverlay.addEventListener('click', (e) => {
        if (e.target === userModalOverlay) closeUserModal();
    });

    document.getElementById('modalToggleStatusBtn').addEventListener('click', () => {
        const u = users.find(x => x.id === activeModalId);
        if (!u) return;
        u.status = u.status === 'active' ? 'suspended' : 'active';
        saveUsers();
        applyFilters(false);
        openUserModal(u.id);
        showToast(`${u.name} is now ${u.status}`);
    });

    document.getElementById('modalDeleteUserBtn').addEventListener('click', () => {
        if (!activeModalId) return;
        const id = activeModalId;
        closeUserModal();
        openDeleteConfirm(id);
    });

    // =========================================================
    // ADD USER MODAL
    // =========================================================
    const addUserModalOverlay = document.getElementById('addUserModalOverlay');
    const addUserBtn = document.getElementById('addUserBtn');
    const addUserModalClose = document.getElementById('addUserModalClose');
    const cancelAddUser = document.getElementById('cancelAddUser');
    const addUserForm = document.getElementById('addUserForm');
    const addUserSubmitBtn = document.getElementById('addUserSubmitBtn');

    function openAddUserModal() {
        addUserForm.reset();
        clearFormErrors();
        addUserModalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        setTimeout(() => document.getElementById('newUserName').focus(), 150);
    }
    function closeAddUserModal() {
        addUserModalOverlay.classList.remove('active');
        document.body.style.overflow = '';
        clearFormErrors();
    }
    addUserBtn.addEventListener('click', openAddUserModal);
    addUserModalClose.addEventListener('click', closeAddUserModal);
    cancelAddUser.addEventListener('click', closeAddUserModal);
    addUserModalOverlay.addEventListener('click', (e) => {
        if (e.target === addUserModalOverlay) closeAddUserModal();
    });

    const formErrors = {
        newUserName: document.querySelector('.form-error[data-for="newUserName"]'),
        newUserEmail: document.querySelector('.form-error[data-for="newUserEmail"]')
    };
    function setFormError(key, msg) {
        const el = formErrors[key];
        const input = document.getElementById(key);
        if (!el || !input) return;
        if (msg) {
            el.textContent = msg;
            el.classList.add('show');
            input.closest('.users-form-group').classList.add('invalid');
        } else {
            el.textContent = '';
            el.classList.remove('show');
            input.closest('.users-form-group').classList.remove('invalid');
        }
    }
    function clearFormErrors() {
        setFormError('newUserName', '');
        setFormError('newUserEmail', '');
    }

    addUserForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearFormErrors();

        const name = document.getElementById('newUserName').value.trim();
        const email = document.getElementById('newUserEmail').value.trim();
        const role = document.getElementById('newUserRole').value;
        const phone = document.getElementById('newUserPhone').value.trim() || '—';

        let valid = true;
        if (!name) { setFormError('newUserName', 'Name is required'); valid = false; }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setFormError('newUserEmail', 'Enter a valid email address');
            valid = false;
        }
        if (valid) {
            const dup = users.find(u => (u.email || '').toLowerCase() === email.toLowerCase());
            if (dup) { setFormError('newUserEmail', 'This email is already registered'); valid = false; }
        }
        if (!valid) return;

        addUserSubmitBtn.disabled = true;
        const origHtml = addUserSubmitBtn.innerHTML;
        addUserSubmitBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> <span>Creating...</span>';

        setTimeout(() => {
            const newUser = {
                id: nextUserId(),
                name,
                email,
                role,
                joined: new Date().toISOString().slice(0, 10),
                borrowings: 0,
                status: 'pending',
                phone,
                avatar: `https://i.pravatar.cc/100?u=${encodeURIComponent(email)}`
            };
            users.unshift(newUser);
            saveUsers();
            addUserSubmitBtn.innerHTML = origHtml;
            addUserSubmitBtn.disabled = false;
            closeAddUserModal();
            applyFilters();
            showToast(`${name} added successfully`);
        }, 350);
    });

    // =========================================================
    // DELETE CONFIRM
    // =========================================================
    const deleteConfirmOverlay = document.getElementById('deleteConfirmOverlay');
    const deleteConfirmMessage = document.getElementById('deleteConfirmMessage');

    function openDeleteConfirm(id) {
        const u = users.find(x => x.id === id);
        if (!u) return;
        deleteTargetId = id;
        deleteConfirmMessage.innerHTML = `You're about to delete <strong>${escapeHtml(u.name)}</strong> (${escapeHtml(u.email)}). This action cannot be undone.`;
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
        const u = users.find(x => x.id === deleteTargetId);
        users = users.filter(x => x.id !== deleteTargetId);
        saveUsers();
        closeDeleteConfirm();
        applyFilters();
        showToast(`${u ? u.name : 'User'} deleted`, 'danger');
    });

    // =========================================================
    // EMPTY STATE CLEAR
    // =========================================================
    const emptyClearBtn = document.getElementById('emptyClearBtn');
    if (emptyClearBtn) emptyClearBtn.addEventListener('click', () => {
        searchInput.value = '';
        statusFilter.value = 'all';
        roleFilter.value = 'all';
        applyFilters();
    });

    // =========================================================
    // KEYBOARD SHORTCUTS
    // =========================================================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (userModalOverlay.classList.contains('active')) closeUserModal();
            if (addUserModalOverlay.classList.contains('active')) closeAddUserModal();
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
        t.className = `users-toast ${type}`;
        t.innerHTML = `<i class="bi ${type === 'danger' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'}"></i> ${escapeHtml(message)}`;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 2800);
    }

    // =========================================================
    // INIT
    // =========================================================
    applyFilters();
});