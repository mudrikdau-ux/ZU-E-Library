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
    if (themeSwitch) themeSwitch.checked = (savedTheme === 'dark');
    if (themeSwitch) {
        themeSwitch.addEventListener('change', (e) => {
            const theme = e.target.checked ? 'dark' : 'light';
            html.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
        });
    }

    // ===============================================
    // 2. GOALS DATA (from localStorage)
    // ===============================================
    // Default goals if none exist
    const defaultGoals = [
        { id: 'daily', type: 'minutes', target: 60, current: 45, timeframe: 'daily', label: 'Daily Goal', icon: 'bi-sun', colorClass: 'icon-blue', progressClass: 'daily-progress' },
        { id: 'monthly', type: 'books', target: 5, current: 3, timeframe: 'monthly', label: 'Monthly Goal', icon: 'bi-calendar-month', colorClass: 'icon-purple', progressClass: 'monthly-progress' },
        { id: 'yearly', type: 'books', target: 35, current: 24, timeframe: 'monthly', label: 'Yearly Goal', icon: 'bi-trophy', colorClass: 'icon-gold', progressClass: 'yearly-progress' }
    ];

    let goals = JSON.parse(localStorage.getItem('readingGoals') || 'null');
    if (!goals || goals.length === 0) {
        goals = defaultGoals;
        localStorage.setItem('readingGoals', JSON.stringify(goals));
    }

    // Track progress history for Goal History sidebar
    let goalHistory = JSON.parse(localStorage.getItem('goalHistory') || 'null');
    if (!goalHistory) {
        goalHistory = [
            { id: 1, title: 'Daily Goal (45m)', date: 'Completed yesterday', status: 'success' },
            { id: 2, title: 'Monthly Goal (4 books)', date: 'Completed last month', status: 'success' },
            { id: 3, title: 'Weekly Goal (300m)', date: 'Missed by 40m', status: 'fail' }
        ];
        localStorage.setItem('goalHistory', JSON.stringify(goalHistory));
    }

    // Weekly reading data
    let weekData = JSON.parse(localStorage.getItem('weeklyReading') || 'null');
    if (!weekData) {
        weekData = [
            { day: 'Mon', minutes: 45 },
            { day: 'Tue', minutes: 60 },
            { day: 'Wed', minutes: 30 },
            { day: 'Thu', minutes: 50 },
            { day: 'Fri', minutes: 20 },
            { day: 'Sat', minutes: 75 },
            { day: 'Sun', minutes: 45 }
        ];
        localStorage.setItem('weeklyReading', JSON.stringify(weekData));
    }

    // ===============================================
    // 3. RENDER GOAL CARDS
    // ===============================================
    const cardsGrid = document.getElementById('goalCardsGrid');

    function renderGoals() {
        if (!cardsGrid) return;

        if (goals.length === 0) {
            cardsGrid.innerHTML = `
                <div class="goals-empty fade-up">
                    <i class="bi bi-bullseye"></i>
                    <h3>No Reading Goals Yet</h3>
                    <p>Click "New Goal" to start tracking your reading.</p>
                </div>
            `;
            return;
        }

        cardsGrid.innerHTML = goals.map((goal, index) => {
            const percent = Math.min(100, Math.round((goal.current / goal.target) * 100));
            const circumference = 283;
            const offset = circumference - (percent / 100) * circumference;
            const isCompleted = goal.current >= goal.target;
            const remaining = Math.max(0, goal.target - goal.current);
            const unit = goal.type === 'minutes' ? 'm' : (goal.type === 'books' ? ' books' : ' pages');
            const currentDisplay = goal.current + (goal.type === 'minutes' ? 'm' : '');

            return `
                <div class="goal-card fade-up ${isCompleted ? 'completed' : ''}" data-goal-id="${goal.id}">
                    <button class="goal-menu-btn" onclick="toggleGoalMenu(event, '${goal.id}')">
                        <i class="bi bi-three-dots-vertical"></i>
                    </button>
                    <div class="goal-menu" id="goal-menu-${goal.id}">
                        <button onclick="editGoal('${goal.id}')"><i class="bi bi-pencil"></i> Edit Goal</button>
                        <button onclick="resetGoal('${goal.id}')"><i class="bi bi-arrow-counterclockwise"></i> Reset Progress</button>
                        <button class="danger" onclick="deleteGoal('${goal.id}')"><i class="bi bi-trash"></i> Delete Goal</button>
                    </div>
                    <div class="gc-header">
                        <div class="gc-icon ${goal.colorClass}"><i class="bi ${goal.icon}"></i></div>
                        <span>${goal.label}</span>
                    </div>
                    <div class="gc-body">
                        <div class="circular-progress">
                            <svg viewBox="0 0 100 100">
                                <circle class="bg" cx="50" cy="50" r="45"></circle>
                                <circle class="progress ${goal.progressClass}" cx="50" cy="50" r="45"
                                        stroke-dasharray="283" stroke-dashoffset="${offset}"></circle>
                            </svg>
                            <div class="progress-text">
                                <h3>${currentDisplay}</h3>
                                <p>of ${goal.target}${unit}</p>
                            </div>
                        </div>
                        <div class="gc-stats">
                            <p><strong>${percent}%</strong> complete</p>
                            <p>${isCompleted ? '🎉 Goal achieved!' : `${remaining}${unit} to go`}</p>
                        </div>
                    </div>
                    <button class="add-progress-btn" onclick="openProgressModal('${goal.id}')">
                        <i class="bi bi-plus-lg"></i> Log Progress
                    </button>
                </div>
            `;
        }).join('');
    }

    // ===============================================
    // 4. GOAL ACTIONS (global for inline onclick)
    // ===============================================
    window.toggleGoalMenu = (e, id) => {
        e.stopPropagation();
        document.querySelectorAll('.goal-menu').forEach(m => {
            if (m.id !== `goal-menu-${id}`) m.classList.remove('open');
        });
        document.getElementById(`goal-menu-${id}`)?.classList.toggle('open');
    };

    document.addEventListener('click', () => {
        document.querySelectorAll('.goal-menu').forEach(m => m.classList.remove('open'));
    });

    window.editGoal = (id) => {
        const goal = goals.find(g => g.id === id);
        if (!goal) return;
        const newTarget = prompt(`Update target for "${goal.label}":`, goal.target);
        if (newTarget && !isNaN(newTarget) && newTarget > 0) {
            goal.target = parseInt(newTarget);
            localStorage.setItem('readingGoals', JSON.stringify(goals));
            renderGoals();
            showToast('Goal updated');
        }
    };

    window.resetGoal = (id) => {
        if (!confirm('Reset progress to 0?')) return;
        const goal = goals.find(g => g.id === id);
        if (!goal) return;
        goal.current = 0;
        localStorage.setItem('readingGoals', JSON.stringify(goals));
        renderGoals();
        showToast('Progress reset');
    };

    window.deleteGoal = (id) => {
        if (!confirm('Delete this goal?')) return;
        goals = goals.filter(g => g.id !== id);
        localStorage.setItem('readingGoals', JSON.stringify(goals));
        renderGoals();
        showToast('Goal deleted');
    };

    // ===============================================
    // 5. LOG PROGRESS MODAL
    // ===============================================
    const progressModal = document.getElementById('progressModal');
    const closeProgressModal = document.getElementById('closeProgressModal');
    const progressForm = document.getElementById('progressForm');
    const progressAmount = document.getElementById('progressAmount');
    let activeGoalId = null;

    window.openProgressModal = (id) => {
        activeGoalId = id;
        const goal = goals.find(g => g.id === id);
        if (!goal) return;
        
        const label = goal.type === 'minutes' ? 'minutes' : (goal.type === 'books' ? 'books' : 'pages');
        progressAmount.placeholder = `e.g., ${goal.type === 'minutes' ? '30' : '1'}`;
        progressModal.classList.add('active');
        setTimeout(() => progressAmount.focus(), 100);
    };

    if (closeProgressModal) {
        closeProgressModal.addEventListener('click', () => {
            progressModal.classList.remove('active');
            progressAmount.value = '';
        });
    }

    if (progressModal) {
        progressModal.addEventListener('click', (e) => {
            if (e.target === progressModal) {
                progressModal.classList.remove('active');
                progressAmount.value = '';
            }
        });
    }

    if (progressForm) {
        progressForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const amount = parseInt(progressAmount.value);
            if (!amount || amount <= 0) return;

            const goal = goals.find(g => g.id === activeGoalId);
            if (!goal) return;

            goal.current += amount;
            
            // If goal reached, add to history
            if (goal.current >= goal.target && (goal.current - amount) < goal.target) {
                goalHistory.unshift({
                    id: Date.now(),
                    title: `${goal.label} (${goal.target}${goal.type === 'minutes' ? 'm' : ''})`,
                    date: 'Completed today',
                    status: 'success'
                });
                localStorage.setItem('goalHistory', JSON.stringify(goalHistory));
                showToast(`🎉 Goal achieved! ${goal.label} complete!`);
            } else {
                showToast(`+${amount} logged to ${goal.label}`);
            }

            // Update weekly reading data if it's a minutes goal
            if (goal.type === 'minutes') {
                const today = new Date().getDay(); // 0 = Sun, 1 = Mon...
                const dayIndex = today === 0 ? 6 : today - 1; // Mon=0, Sun=6
                if (weekData[dayIndex]) {
                    weekData[dayIndex].minutes += amount;
                    localStorage.setItem('weeklyReading', JSON.stringify(weekData));
                }
            }

            localStorage.setItem('readingGoals', JSON.stringify(goals));
            renderGoals();
            renderWeeklyChart();
            renderHistory();
            
            progressModal.classList.remove('active');
            progressAmount.value = '';
        });
    }

    // ===============================================
    // 6. STREAK TRACKER
    // ===============================================
    function renderStreak() {
        const streakCount = document.getElementById('streakCount');
        const streakMessage = document.getElementById('streakMessage');
        const streakDays = document.getElementById('streakDays');

        // Compute streak from weekData (count consecutive days with minutes > 0)
        let streak = 0;
        const today = new Date().getDay();
        const todayIndex = today === 0 ? 6 : today - 1;
        
        for (let i = todayIndex; i >= 0; i--) {
            if (weekData[i] && weekData[i].minutes > 0) streak++;
            else break;
        }

        if (streakCount) streakCount.textContent = `${streak} Day Reading Streak`;
        if (streakMessage) {
            if (streak === 0) streakMessage.textContent = 'Start reading daily to build your streak!';
            else if (streak < 7) streakMessage.textContent = `You've read for ${streak} days in a row. Keep it up!`;
            else streakMessage.textContent = `Amazing! ${streak} days of consistent reading!`;
        }

        if (streakDays) {
            const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
            streakDays.innerHTML = days.map((d, i) => {
                const isDone = weekData[i] && weekData[i].minutes > 0;
                const isToday = i === todayIndex;
                let cls = 'day';
                if (isDone) cls += ' done';
                if (isToday) cls += ' today';
                return `<span class="${cls}">${d}</span>`;
            }).join('');
        }
    }

    // ===============================================
    // 7. WEEKLY CHART
    // ===============================================
    const chartContainer = document.getElementById('weeklyChart');

    function renderWeeklyChart() {
        if (!chartContainer) return;
        
        const maxMinutes = Math.max(80, ...weekData.map(d => d.minutes));

        chartContainer.innerHTML = weekData.map((d, index) => {
            const heightPercent = (d.minutes / maxMinutes) * 100;
            const today = new Date().getDay();
            const todayIndex = today === 0 ? 6 : today - 1;
            const isToday = index === todayIndex;
            const activeClass = isToday ? 'active' : '';
            
            return `
                <div class="bar-col">
                    <div class="bar ${activeClass}" style="height: 0;" data-height="${heightPercent}%">
                        <span class="bar-value">${d.minutes}m</span>
                    </div>
                </div>
            `;
        }).join('');

        setTimeout(() => {
            document.querySelectorAll('.bar').forEach((bar, i) => {
                setTimeout(() => {
                    bar.style.height = bar.getAttribute('data-height');
                }, i * 80);
            });
        }, 200);
    }

    // ===============================================
    // 8. GOAL HISTORY
    // ===============================================
    function renderHistory() {
        const historyList = document.getElementById('historyList');
        if (!historyList) return;

        if (goalHistory.length === 0) {
            historyList.innerHTML = `<p style="color: var(--text-muted); font-size: 13px; text-align: center; padding: 20px;">No history yet. Complete a goal to see it here!</p>`;
            return;
        }

        historyList.innerHTML = goalHistory.slice(0, 5).map(item => `
            <div class="history-item">
                <div class="hi-icon ${item.status === 'fail' ? 'fail' : ''}">
                    <i class="bi bi-${item.status === 'success' ? 'check-circle-fill' : 'x-circle-fill'}"></i>
                </div>
                <div>
                    <h4>${item.title}</h4>
                    <p>${item.date}</p>
                </div>
            </div>
        `).join('');
    }

    // ===============================================
    // 9. NEW GOAL MODAL
    // ===============================================
    const modal = document.getElementById('newGoalModal');
    const newGoalBtn = document.getElementById('newGoalBtn');
    const closeModalBtn = document.getElementById('closeGoalModal');
    const form = document.getElementById('newGoalForm');

    if (newGoalBtn) newGoalBtn.addEventListener('click', () => modal.classList.add('active'));
    if (closeModalBtn) closeModalBtn.addEventListener('click', () => modal.classList.remove('active'));
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active'); });

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const type = document.getElementById('goalType').value;
            const target = parseInt(document.getElementById('goalTarget').value);
            const timeframe = document.getElementById('goalTimeframe').value;

            if (!target || target <= 0) return;

            // Pick icon based on type
            const icons = {
                minutes: { icon: 'bi-clock', color: 'icon-blue', progressClass: 'daily-progress', label: 'Reading Time' },
                books: { icon: 'bi-book', color: 'icon-purple', progressClass: 'monthly-progress', label: 'Books Goal' },
                pages: { icon: 'bi-file-text', color: 'icon-orange', progressClass: 'weekly-progress', label: 'Pages Goal' }
            };
            const config = icons[type];

            const newGoal = {
                id: 'goal-' + Date.now(),
                type,
                target,
                current: 0,
                timeframe,
                label: `${timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} ${config.label}`,
                icon: config.icon,
                colorClass: config.color,
                progressClass: config.progressClass
            };

            goals.push(newGoal);
            localStorage.setItem('readingGoals', JSON.stringify(goals));
            
            modal.classList.remove('active');
            form.reset();
            renderGoals();
            showToast(`New goal set: ${target} ${type} per ${timeframe.replace('ly', '')}`);
        });
    }

    // ===============================================
    // 10. TOAST
    // ===============================================
    function showToast(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position:fixed; bottom:24px; left:50%; transform:translateX(-50%);
            background:var(--primary-green); color:#fff; padding:12px 24px;
            border-radius:99px; box-shadow:0 10px 30px rgba(0,0,0,0.5);
            z-index:9999; font-size:14px; font-weight:600;
            display:flex; align-items:center; gap:8px;
            animation: slideUp 0.3s ease;
        `;
        toast.innerHTML = `<i class="bi bi-check-circle-fill"></i> ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    // Add keyframes if not present
    if (!document.getElementById('toastStyles')) {
        const style = document.createElement('style');
        style.id = 'toastStyles';
        style.innerHTML = `@keyframes slideUp { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }`;
        document.head.appendChild(style);
    }

    // ===============================================
    // 11. INITIAL RENDER
    // ===============================================
    renderGoals();
    renderStreak();
    renderWeeklyChart();
    renderHistory();

});