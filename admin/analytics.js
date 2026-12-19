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
        // Re-render charts with updated theme colors
        setTimeout(renderAll, 50);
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
    // DATA LOAD
    // =========================================================
    const BOOKS_KEY = 'elibrary_books';
    const USERS_KEY = 'elibrary_users';
    const BORROW_KEY = 'elibrary_borrowings';

    function read(k) {
        try {
            const raw = localStorage.getItem(k);
            if (raw) {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr)) return arr;
            }
        } catch (err) {}
        return [];
    }

    const books = read(BOOKS_KEY);
    const users = read(USERS_KEY);
    const borrowings = read(BORROW_KEY);

    // Update sidebar nav badge with active borrowings count
    const navActiveCount = document.getElementById('navActiveCount');
    if (navActiveCount) {
        const active = borrowings.filter(b => b.status !== 'returned').length;
        navActiveCount.textContent = active;
    }

    // =========================================================
    // HELPERS
    // =========================================================
    const todayStr = () => new Date().toISOString().slice(0, 10);
    function parseDate(s) {
        if (!s) return null;
        const d = new Date(s);
        return isNaN(d) ? null : d;
    }
    function daysBetween(a, b) {
        if (!a || !b) return 0;
        const d1 = new Date(a); d1.setHours(0, 0, 0, 0);
        const d2 = new Date(b); d2.setHours(0, 0, 0, 0);
        return Math.round((d2 - d1) / 86400000);
    }
    function computeStatus(b) {
        if (b.status === 'returned') return 'returned';
        const diff = daysBetween(todayStr(), b.dueDate);
        if (diff < 0) return 'overdue';
        if (diff <= 3) return 'due-soon';
        return 'active';
    }
    function escapeHtml(s) {
        if (s == null) return '';
        return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
    }
    function shortDate(s) {
        const d = parseDate(s);
        if (!d) return '—';
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    function monthShort(d) {
        return d.toLocaleDateString('en-US', { month: 'short' });
    }

    // theme-aware SVG colors
    function themeColors() {
        const isDark = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark';
        return {
            text: isDark ? '#8fa89c' : '#57524a',
            textStrong: isDark ? '#ffffff' : '#17150f',
            grid: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(23,21,15,0.1)',
            surface: isDark ? '#121f1a' : '#ffffff',
            surface2: isDark ? '#1a2d25' : '#efe9df',
            primary: '#10b981',
            primaryLight: '#34d399',
            warning: '#f59e0b',
            danger: '#ef4444',
            info: '#3b82f6'
        };
    }

    // =========================================================
    // RANGE FILTER
    // =========================================================
    let range = '30';
    const rangeSelect = document.getElementById('rangeSelect');

    function inRange(dateStr, days) {
        const d = parseDate(dateStr);
        if (!d) return false;
        const cutoff = new Date();
        cutoff.setHours(0, 0, 0, 0);
        cutoff.setDate(cutoff.getDate() - days + 1);
        return d >= cutoff;
    }

    function filteredBorrowings() {
        if (range === 'all') return borrowings.slice();
        const days = parseInt(range, 10);
        return borrowings.filter(b => inRange(b.borrowedOn, days));
    }

    rangeSelect.addEventListener('change', () => {
        range = rangeSelect.value;
        renderAll();
    });

    // =========================================================
    // KPI COMPUTATION
    // =========================================================
    function animateNumber(el, target, suffix = '') {
        const from = parseFloat(el.textContent.replace(/[^0-9.]/g, '') || '0');
        const dur = 600;
        const start = performance.now();
        function tick(now) {
            const p = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = from + (target - from) * eased;
            el.textContent = (Number.isInteger(target) ? Math.floor(val).toLocaleString() : val.toFixed(1)) + suffix;
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = (Number.isInteger(target) ? target.toLocaleString() : target.toFixed(1)) + suffix;
        }
        requestAnimationFrame(tick);
    }

    function renderKPIs() {
        const fb = filteredBorrowings();
        const total = fb.length;
        const returned = fb.filter(b => b.status === 'returned').length;
        const overdue = fb.filter(b => computeStatus(b) === 'overdue').length;
        const activeCount = fb.filter(b => b.status !== 'returned').length;

        // Return rate = returned / total
        const returnRate = total > 0 ? Math.round((returned / total) * 100) : 0;
        // Overdue rate = overdue / active
        const overdueRate = activeCount > 0 ? Math.round((overdue / activeCount) * 100) : 0;

        // Average loan duration (days): for returned → returnedOn - borrowedOn; for active → today - borrowedOn
        const durations = fb.map(b => {
            const start = parseDate(b.borrowedOn);
            if (!start) return null;
            const end = b.status === 'returned' && b.returnedOn ? parseDate(b.returnedOn) : new Date();
            if (!end) return null;
            return Math.max(0, Math.round((end - start) / 86400000));
        }).filter(v => v !== null);

        const avgDuration = durations.length ? Math.round(durations.reduce((a, c) => a + c, 0) / durations.length) : 0;

        animateNumber(document.getElementById('kpiBorrowings'), total);
        document.getElementById('kpiBorrowingsSub').textContent =
            `${activeCount} active · ${returned} returned`;

        document.getElementById('kpiReturnRate').textContent = returnRate + '%';
        document.getElementById('kpiReturnSub').textContent =
            returned + ' of ' + total + ' returned';

        document.getElementById('kpiOverdueRate').textContent = overdueRate + '%';
        document.getElementById('kpiOverdueSub').textContent =
            overdue + ' overdue of ' + activeCount + ' active';

        document.getElementById('kpiAvgDuration').textContent = avgDuration + 'd';
        document.getElementById('kpiDurationSub').textContent =
            'Based on ' + durations.length + ' records';
    }

    // =========================================================
    // CHART 1 — Monthly line
    // =========================================================
    function renderMonthlyLine() {
        const container = document.getElementById('chartMonthlyLine');
        const c = themeColors();

        // Build last 6 months buckets
        const now = new Date();
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push({
                key: d.getFullYear() + '-' + d.getMonth(),
                label: monthShort(d),
                count: 0
            });
        }
        const map = Object.fromEntries(months.map(m => [m.key, m]));
        borrowings.forEach(b => {
            const d = parseDate(b.borrowedOn);
            if (!d) return;
            const key = d.getFullYear() + '-' + d.getMonth();
            if (map[key]) map[key].count++;
        });

        const W = 560, H = 240;
        const pad = { top: 20, right: 20, bottom: 34, left: 36 };
        const cw = W - pad.left - pad.right;
        const ch = H - pad.top - pad.bottom;
        const maxVal = Math.max(1, ...months.map(m => m.count));

        // Y axis gridlines
        let gridSvg = '';
        const steps = 4;
        for (let i = 0; i <= steps; i++) {
            const y = pad.top + (ch / steps) * i;
            const val = Math.round(maxVal - (maxVal / steps) * i);
            gridSvg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="${c.grid}" stroke-width="1" stroke-dasharray="3 3"/>`;
            gridSvg += `<text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="${c.text}">${val}</text>`;
        }

        // Points
        const stepX = months.length > 1 ? cw / (months.length - 1) : cw;
        const points = months.map((m, i) => {
            const x = pad.left + stepX * i;
            const y = pad.top + ch - (m.count / maxVal) * ch;
            return { x, y, ...m };
        });

        // Smooth path
        const linePath = points.map((p, i) => (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
        const areaPath = linePath + ` L ${points[points.length - 1].x.toFixed(1)} ${pad.top + ch} L ${points[0].x.toFixed(1)} ${pad.top + ch} Z`;

        const xLabels = points.map(p => `<text x="${p.x}" y="${H - 10}" text-anchor="middle" font-size="11" fill="${c.text}">${p.label}</text>`).join('');
        const dots = points.map(p => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="${c.primary}" stroke="${c.surface}" stroke-width="2"/><text x="${p.x}" y="${p.y - 10}" text-anchor="middle" font-size="10" font-weight="700" fill="${c.textStrong}">${p.count}</text>`).join('');

        container.innerHTML = `
            <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Monthly borrowings">
                <defs>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="${c.primary}" stop-opacity="0.35"/>
                        <stop offset="100%" stop-color="${c.primary}" stop-opacity="0"/>
                    </linearGradient>
                </defs>
                ${gridSvg}
                <path d="${areaPath}" fill="url(#lineGrad)"/>
                <path d="${linePath}" fill="none" stroke="${c.primary}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                ${dots}
                ${xLabels}
            </svg>
        `;
    }

    // =========================================================
    // GENERIC DONUT
    // =========================================================
    function renderDonut(containerId, data, opts = {}) {
        const container = document.getElementById(containerId);
        const c = themeColors();
        const palette = opts.palette || [c.primary, c.warning, c.info, c.danger, '#a855f7', '#14b8a6', '#f97316', '#84cc16'];

        const total = data.reduce((s, d) => s + d.value, 0);
        if (total === 0) {
            container.innerHTML = `<div class="chart-empty"><i class="bi bi-pie-chart"></i><span>No data to display</span></div>`;
            return;
        }

        const size = 220;
        const cx = size / 2, cy = size / 2;
        const radius = 82;
        const inner = 52;
        let angle = -Math.PI / 2;

        const slices = data.map((d, i) => {
            const frac = d.value / total;
            const start = angle;
            const end = angle + frac * Math.PI * 2;
            angle = end;

            const x1 = cx + radius * Math.cos(start);
            const y1 = cy + radius * Math.sin(start);
            const x2 = cx + radius * Math.cos(end);
            const y2 = cy + radius * Math.sin(end);
            const xi1 = cx + inner * Math.cos(end);
            const yi1 = cy + inner * Math.sin(end);
            const xi2 = cx + inner * Math.cos(start);
            const yi2 = cy + inner * Math.sin(start);
            const largeArc = frac > 0.5 ? 1 : 0;

            const color = d.color || palette[i % palette.length];
            const path = `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${largeArc} 0 ${xi2.toFixed(1)} ${yi2.toFixed(1)} Z`;
            return `<path d="${path}" fill="${color}" stroke="${c.surface}" stroke-width="2" style="transition:opacity .2s;" data-name="${escapeHtml(d.name)}" data-value="${d.value}"/>`;
        }).join('');

        const legend = data.map((d, i) => {
            const color = d.color || palette[i % palette.length];
            return `
                <div class="donut-legend-item">
                    <div class="donut-legend-left">
                        <span class="donut-legend-dot" style="background:${color}"></span>
                        <span class="donut-legend-name">${escapeHtml(d.name)}</span>
                    </div>
                    <span class="donut-legend-value">${d.value} (${Math.round((d.value / total) * 100)}%)</span>
                </div>
            `;
        }).join('');

        const center = opts.centerText
            ? `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="22" font-weight="700" fill="${c.textStrong}" font-family="Playfair Display, serif">${opts.centerText}</text>
               <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="${c.text}">${escapeHtml(opts.centerSub || '')}</text>`
            : '';

        container.innerHTML = `
            <div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:center;">
                <svg viewBox="0 0 ${size} ${size}" width="220" height="220" role="img" aria-label="${escapeHtml(opts.aria || 'Chart')}">
                    ${slices}
                    ${center}
                </svg>
                <div class="donut-legend" style="flex:1;min-width:160px;">${legend}</div>
            </div>
        `;
    }

    // =========================================================
    // CHART 2 — Category donut
    // =========================================================
    function renderCategoryDonut() {
        const map = {};
        books.forEach(b => {
            const cat = b.category || 'Uncategorized';
            map[cat] = (map[cat] || 0) + 1;
        });
        const data = Object.entries(map)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 8);

        renderDonut('chartCategoryDonut', data, {
            centerText: books.length,
            centerSub: 'titles',
            aria: 'Books by category'
        });
    }

    // =========================================================
    // CHART 3 — Top books (bar list)
    // =========================================================
    function renderTopBooks() {
        const container = document.getElementById('chartTopBooks');
        const counts = {};
        filteredBorrowings().forEach(b => {
            counts[b.bookId] = (counts[b.bookId] || 0) + 1;
        });

        const arr = Object.entries(counts)
            .map(([bookId, count]) => {
                const book = books.find(b => b.id === bookId);
                return { id: bookId, name: book?.title || bookId, count };
            })
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        if (!arr.length) {
            container.innerHTML = `<div class="chart-empty"><i class="bi bi-bar-chart"></i><span>No borrowings in this period</span></div>`;
            return;
        }

        const max = Math.max(...arr.map(x => x.count), 1);
        container.innerHTML = `<div class="bar-list">` + arr.map((x, i) =>
            `<div class="bar-item">
                <div class="bar-head">
                    <span class="bar-name">${i + 1}. ${escapeHtml(x.name)}</span>
                    <span class="bar-value">${x.count} loan${x.count !== 1 ? 's' : ''}</span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill ${i === 0 ? '' : i === 1 ? 'info' : 'alt'}" style="width:${(x.count / max) * 100}%"></div>
                </div>
            </div>`
        ).join('') + `</div>`;
    }

    // =========================================================
    // CHART 4 — Status donut
    // =========================================================
    function renderStatusDonut() {
        const c = themeColors();
        const fb = filteredBorrowings();
        const counts = { active: 0, 'due-soon': 0, overdue: 0, returned: 0 };
        fb.forEach(b => { counts[computeStatus(b)]++; });

        const data = [
            { name: 'Active', value: counts.active, color: c.primary },
            { name: 'Due Soon', value: counts['due-soon'], color: c.warning },
            { name: 'Overdue', value: counts.overdue, color: c.danger },
            { name: 'Returned', value: counts.returned, color: c.info }
        ].filter(d => d.value > 0);

        renderDonut('chartStatusDonut', data, {
            centerText: fb.length,
            centerSub: 'records',
            aria: 'Borrowing status'
        });
    }

    // =========================================================
    // CHART 5 — User roles donut
    // =========================================================
    function renderUserRoles() {
        const c = themeColors();
        const counts = { member: 0, librarian: 0, admin: 0 };
        users.forEach(u => { if (counts[u.role] !== undefined) counts[u.role]++; });

        const data = [
            { name: 'Member', value: counts.member, color: c.info },
            { name: 'Librarian', value: counts.librarian, color: c.warning },
            { name: 'Admin', value: counts.admin, color: c.primary }
        ].filter(d => d.value > 0);

        renderDonut('chartUserRoles', data, {
            centerText: users.length,
            centerSub: 'accounts',
            aria: 'User roles'
        });
    }

    // =========================================================
    // CHART 6 — Top borrowers (bar list)
    // =========================================================
    function renderTopBorrowers() {
        const container = document.getElementById('chartTopBorrowers');
        const counts = {};
        filteredBorrowings().forEach(b => {
            counts[b.userId] = (counts[b.userId] || 0) + 1;
        });

        const arr = Object.entries(counts)
            .map(([userId, count]) => {
                const user = users.find(u => u.id === userId);
                return { id: userId, name: user?.name || userId, count };
            })
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        if (!arr.length) {
            container.innerHTML = `<div class="chart-empty"><i class="bi bi-people"></i><span>No activity in this period</span></div>`;
            return;
        }

        const max = Math.max(...arr.map(x => x.count), 1);
        container.innerHTML = `<div class="bar-list">` + arr.map((x, i) =>
            `<div class="bar-item">
                <div class="bar-head">
                    <span class="bar-name">${i + 1}. ${escapeHtml(x.name)}</span>
                    <span class="bar-value">${x.count} borrowing${x.count !== 1 ? 's' : ''}</span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill ${i === 0 ? '' : i === 1 ? 'info' : 'alt'}" style="width:${(x.count / max) * 100}%"></div>
                </div>
            </div>`
        ).join('') + `</div>`;
    }

    // =========================================================
    // RECENT ACTIVITY
    // =========================================================
    function renderRecentActivity() {
        const list = document.getElementById('recentActivityList');
        const events = [];

        borrowings.forEach(b => {
            const user = users.find(u => u.id === b.userId);
            const book = books.find(x => x.id === b.bookId);
            events.push({
                type: 'borrow',
                date: b.borrowedOn,
                title: `${user?.name || b.userId} borrowed "${book?.title || b.bookId}"`,
                sub: `Due ${shortDate(b.dueDate)}`
            });
            if (b.status === 'returned' && b.returnedOn) {
                events.push({
                    type: 'return',
                    date: b.returnedOn,
                    title: `${user?.name || b.userId} returned "${book?.title || b.bookId}"`,
                    sub: `Returned on time`
                });
            } else if (computeStatus(b) === 'overdue') {
                events.push({
                    type: 'overdue',
                    date: b.dueDate,
                    title: `"${book?.title || b.bookId}" is overdue`,
                    sub: `${user?.name || b.userId} · was due ${shortDate(b.dueDate)}`
                });
            }
        });

        events.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        const top = events.slice(0, 12);

        if (!top.length) {
            list.innerHTML = `<div class="chart-empty"><i class="bi bi-clock-history"></i><span>No recent activity</span></div>`;
            return;
        }

        list.innerHTML = top.map(ev => {
            const icon = ev.type === 'borrow' ? 'bi-book' : ev.type === 'return' ? 'bi-arrow-return-left' : 'bi-exclamation-triangle';
            return `
                <div class="analytics-activity-item">
                    <div class="aa-icon ${ev.type}"><i class="bi ${icon}"></i></div>
                    <div class="aa-content">
                        <h4>${escapeHtml(ev.title)}</h4>
                        <p>${escapeHtml(ev.sub)}</p>
                    </div>
                    <span class="aa-date">${shortDate(ev.date)}</span>
                </div>
            `;
        }).join('');
    }

    // =========================================================
    // RENDER ALL
    // =========================================================
    function renderAll() {
        renderKPIs();
        renderMonthlyLine();
        renderCategoryDonut();
        renderTopBooks();
        renderStatusDonut();
        renderUserRoles();
        renderTopBorrowers();
        renderRecentActivity();
    }

    // =========================================================
    // EXPORT CSV
    // =========================================================
    document.getElementById('exportCsvBtn').addEventListener('click', () => {
        const fb = filteredBorrowings();
        const rows = [
            ['Record ID', 'Member', 'Member Email', 'Book', 'Book Author', 'Borrowed On', 'Due Date', 'Returned On', 'Status']
        ];

        fb.forEach(b => {
            const user = users.find(u => u.id === b.userId);
            const book = books.find(x => x.id === b.bookId);
            rows.push([
                b.id,
                user?.name || b.userId,
                user?.email || '',
                book?.title || b.bookId,
                book?.author || '',
                b.borrowedOn || '',
                b.dueDate || '',
                b.returnedOn || '',
                computeStatus(b)
            ]);
        });

        const csv = rows.map(r =>
            r.map(cell => {
                const s = String(cell ?? '');
                return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
            }).join(',')
        ).join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const rangeLabel = range === 'all' ? 'all-time' : range + 'd';
        a.download = `elibrary-borrowings-${rangeLabel}-${todayStr()}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        showToast('CSV exported');
    });

    // =========================================================
    // PRINT
    // =========================================================
    document.getElementById('printReportBtn').addEventListener('click', () => {
        window.print();
    });

    // =========================================================
    // TOAST
    // =========================================================
    function showToast(message, type = 'success') {
        const t = document.createElement('div');
        t.style.cssText = `
            position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
            background: ${type === 'danger' ? '#ef4444' : 'var(--admin-primary)'};
            color: #fff; padding: 12px 22px; border-radius: 99px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.4); z-index: 100000;
            font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px;
            animation: toastIn 0.3s ease; max-width: calc(100vw - 32px);
        `;
        t.innerHTML = `<i class="bi bi-check-circle-fill"></i> ${escapeHtml(message)}`;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 2400);
    }
    if (!document.getElementById('analyticsToastStyle')) {
        const st = document.createElement('style');
        st.id = 'analyticsToastStyle';
        st.textContent = `@keyframes toastIn { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }`;
        document.head.appendChild(st);
    }

    // =========================================================
    // INIT
    // =========================================================
    renderAll();

    // Re-render charts on window resize (debounced)
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(renderAll, 200);
    });

});