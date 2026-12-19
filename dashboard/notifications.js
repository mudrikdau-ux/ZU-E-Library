document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. CLOCK & SIDEBAR ---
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

    const themeSwitch = document.getElementById('themeSwitch');
    const html = document.documentElement;
    const savedTheme = localStorage.getItem('theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);
    if(themeSwitch) themeSwitch.checked = (savedTheme === 'dark');
    if (themeSwitch) {
        themeSwitch.addEventListener('change', (e) => {
            const theme = e.target.checked ? 'dark' : 'light';
            html.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
        });
    }

    // --- 2. NOTIFICATIONS DATA ---
    let notifications = [
        { 
            id: 1, 
            type: 'reminder', 
            title: 'Return Reminder', 
            desc: 'Your borrowed book "Clean Code" is due in 2 days. Please return or renew it soon.', 
            time: '2 hours ago', 
            unread: true,
            actionText: 'View Book',
            body: 'This is an automated reminder from E-Library regarding your borrowed book "Clean Code" by Robert C. Martin. The book was borrowed on December 5, 2024, and is due on December 19, 2024.',
            instructions: [
                'Return the book to the main library before December 19',
                'Or renew the book through the Reading Workspace (1 renewal allowed)',
                'Late returns incur a fine of $0.50 per day'
            ],
            action: () => { window.location.href = 'my-books.html'; }
        },
        { 
            id: 2, 
            type: 'success', 
            title: 'Goal Completed!', 
            desc: 'Congratulations! You have reached your daily reading goal of 45 minutes today.', 
            time: '5 hours ago', 
            unread: true,
            actionText: null,
            body: 'Amazing work! You have successfully completed your daily reading goal. You read for 45 minutes today, achieving 100% of your daily target.',
            instructions: [
                'Your reading streak has been extended by 1 day',
                'Your progress has been saved to your Reading Reports',
                'Keep going! Consistency is the key to building a strong reading habit'
            ],
            action: () => { window.location.href = 'reading-goals.html'; }
        },
        { 
            id: 3, 
            type: 'update', 
            title: 'Library Visit Confirmed', 
            desc: 'Your visit for Study Group on Dec 18 at 02:00 PM has been confirmed.', 
            time: '1 day ago', 
            unread: true,
            actionText: 'View Visit',
            body: 'Great news! Your library visit has been confirmed by our staff. Please arrive 5 minutes before your scheduled time to check in at the front desk.',
            instructions: [
                'Date: December 18, 2024',
                'Time: 2:00 PM - 4:00 PM',
                'Location: Main Library, Study Room B',
                'Bring your student ID and this confirmation',
                'Cancellations must be made at least 4 hours in advance'
            ],
            action: () => { window.location.href = 'library-visits.html'; }
        },
        { 
            id: 4, 
            type: 'system', 
            title: 'New Arrivals', 
            desc: '10 new books have been added to the Technology category. Check them out!', 
            time: '2 days ago', 
            unread: false,
            actionText: 'Browse Books',
            body: 'We\'ve just expanded our collection! 10 brand new books have been added to our Technology category. From AI to web development, there\'s something for every tech enthusiast.',
            instructions: [
                'Browse the Technology category to see the new arrivals',
                'Filter by "New Arrivals" to see all recently added books',
                'Borrow or download any book you find interesting'
            ],
            action: () => { window.location.href = 'categories.html'; }
        },
        { 
            id: 5, 
            type: 'reminder', 
            title: 'Reading Goal Alert', 
            desc: 'You are 2 books behind your monthly goal. Keep reading to stay on track!', 
            time: '3 days ago', 
            unread: false,
            actionText: null,
            body: 'We noticed you\'re behind on your reading goal. You\'ve read 3 of 5 books this month, and there are only 4 days left. Don\'t worry — you can still catch up!',
            instructions: [
                'Try setting aside 20-30 minutes daily for reading',
                'Choose shorter books to help you catch up quickly',
                'Use our "Quick Read" filter in Explore Books for shorter titles',
                'Consider adjusting your goal if needed (Settings → Reading Goals)'
            ],
            action: () => { window.location.href = 'reading-goals.html'; }
        }
    ];

    // --- 3. ELEMENTS ---
    const listContainer = document.getElementById('notifList');
    const emptyState = document.getElementById('emptyState');
    const unreadCountText = document.getElementById('unreadCountText');
    const headerBadge = document.getElementById('headerBadge');
    const markAllReadBtn = document.getElementById('markAllReadBtn');
    const tabs = document.querySelectorAll('.tab-btn');
    
    // Modal elements
    const detailModal = document.getElementById('notifDetailModal');
    const closeModalBtn = document.getElementById('closeNotifModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalIcon = document.getElementById('modalIcon');
    const modalType = document.getElementById('modalType');
    const modalTitle = document.getElementById('modalTitle');
    const modalTime = document.getElementById('modalTime');
    const modalBody = document.getElementById('modalBody');
    const modalInstructions = document.getElementById('modalInstructions');
    const modalActionBtn = document.getElementById('modalActionBtn');

    let currentFilter = 'all';
    let currentModalNotif = null;

    // --- 4. HELPERS ---
    function getIconClass(type) {
        if (type === 'reminder') return 'icon-reminder';
        if (type === 'update') return 'icon-update';
        if (type === 'success') return 'icon-success';
        return 'icon-system';
    }

    function getIcon(type) {
        if (type === 'reminder') return 'bi-alarm';
        if (type === 'update') return 'bi-info-circle';
        if (type === 'success') return 'bi-trophy';
        return 'bi-megaphone';
    }

    function getTypeLabel(type) {
        if (type === 'reminder') return 'Reminder';
        if (type === 'update') return 'Update';
        if (type === 'success') return 'Success';
        return 'Announcement';
    }

    function updateBadges() {
        const unreadCount = notifications.filter(n => n.unread).length;
        if (unreadCountText) unreadCountText.textContent = unreadCount;
        if (headerBadge) {
            headerBadge.textContent = unreadCount;
            headerBadge.style.display = unreadCount > 0 ? 'flex' : 'none';
        }
        if (markAllReadBtn) {
            markAllReadBtn.disabled = unreadCount === 0;
        }
    }

    // --- 5. RENDER LIST ---
    function renderNotifications() {
        let filtered = [...notifications];
        if (currentFilter === 'unread') {
            filtered = filtered.filter(n => n.unread);
        } else if (currentFilter !== 'all') {
            filtered = filtered.filter(n => n.type === currentFilter);
        }

        if (filtered.length === 0) {
            listContainer.style.display = 'none';
            emptyState.style.display = 'block';
            updateBadges();
            return;
        }

        listContainer.style.display = 'flex';
        emptyState.style.display = 'none';

        listContainer.innerHTML = filtered.map(n => {
            const unreadClass = n.unread ? 'unread' : '';
            const dot = n.unread ? '<div class="unread-dot"></div>' : '';
            const actionBtn = n.actionText ? `<button class="btn" onclick="event.stopPropagation(); handleAction(${n.id})">${n.actionText}</button>` : '';

            return `
                <div class="notif-card ${unreadClass} fade-up" data-id="${n.id}" onclick="openNotificationDetail(${n.id})">
                    ${dot}
                    <div class="notif-icon ${getIconClass(n.type)}">
                        <i class="bi ${getIcon(n.type)}"></i>
                    </div>
                    <div class="notif-content">
                        <h4>${n.title}</h4>
                        <p>${n.desc}</p>
                        <div class="notif-meta">
                            <span><i class="bi bi-clock"></i> ${n.time}</span>
                        </div>
                    </div>
                    ${actionBtn ? `<div class="notif-action">${actionBtn}</div>` : ''}
                </div>
            `;
        }).join('');

        updateBadges();
    }

    // --- 6. OPEN DETAIL MODAL ---
    window.openNotificationDetail = function(id) {
        const n = notifications.find(x => x.id === id);
        if (!n) return;
        currentModalNotif = n;

        // Mark as read
        if (n.unread) {
            n.unread = false;
            renderNotifications();
        }

        // Populate modal
        modalIcon.className = `notif-modal-icon ${getIconClass(n.type)}`;
        modalIcon.innerHTML = `<i class="bi ${getIcon(n.type)}"></i>`;
        
        modalType.textContent = getTypeLabel(n.type);
        modalType.className = `notif-modal-type type-${n.type}`;
        
        modalTitle.textContent = n.title;
        modalTime.textContent = n.time;
        modalBody.textContent = n.body || n.desc;
        
        // Instructions
        if (n.instructions && n.instructions.length > 0) {
            modalInstructions.innerHTML = `
                <h4><i class="bi bi-list-check"></i> What to do next</h4>
                <ul>
                    ${n.instructions.map(step => `<li>${step}</li>`).join('')}
                </ul>
            `;
        } else {
            modalInstructions.innerHTML = '';
        }
        
        // Action button
        if (n.actionText) {
            modalActionBtn.style.display = 'flex';
            modalActionBtn.innerHTML = `<i class="bi bi-arrow-right"></i> ${n.actionText}`;
            modalActionBtn.onclick = () => {
                closeModal();
                n.action && n.action();
            };
        } else {
            modalActionBtn.style.display = 'none';
        }
        
        detailModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    function closeModal() {
        detailModal.classList.remove('active');
        document.body.style.overflow = '';
        currentModalNotif = null;
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (detailModal) detailModal.addEventListener('click', (e) => {
        if (e.target === detailModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // --- 7. HANDLE ACTION FROM CARD ---
    window.handleAction = function(id) {
        const n = notifications.find(x => x.id === id);
        if (!n) return;
        n.unread = false;
        renderNotifications();
        n.action && n.action();
    };

    // --- 8. MARK ALL AS READ ---
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', () => {
            notifications.forEach(n => n.unread = false);
            renderNotifications();
            showToast('All notifications marked as read');
        });
    }

    // --- 9. TABS ---
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.getAttribute('data-filter');
            renderNotifications();
        });
    });

    // --- 10. TOAST ---
    function showToast(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--primary-green);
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
        toast.innerHTML = `<i class="bi bi-check-circle-fill"></i> ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    if (!document.getElementById('notifToastStyles')) {
        const style = document.createElement('style');
        style.id = 'notifToastStyles';
        style.textContent = `@keyframes slideUp { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }`;
        document.head.appendChild(style);
    }

    // --- 11. INIT ---
    renderNotifications();
});