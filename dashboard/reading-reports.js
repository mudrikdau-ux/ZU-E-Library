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

    // --- 2. GATHER REPORT DATA ---
    // Pull real data from localStorage if available
    function gatherReportData() {
        const myBooks = JSON.parse(localStorage.getItem('myBooks') || '[]');
        const goals = JSON.parse(localStorage.getItem('readingGoals') || '[]');
        const weekData = JSON.parse(localStorage.getItem('weeklyReading') || '[]');
        const goalHistory = JSON.parse(localStorage.getItem('goalHistory') || '[]');
        const user = JSON.parse(localStorage.getItem('userProfile') || 'null') || { name: 'John Doe', email: 'john@example.com' };

        // Compute stats
        const totalBooks = myBooks.filter(b => b.status === 'completed').length;
        const readingBooks = myBooks.filter(b => b.status === 'reading').length;
        const totalMinutes = weekData.reduce((sum, d) => sum + (d.minutes || 0), 0);
        const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

        // Compute streak
        let streak = 0;
        const today = new Date().getDay();
        const todayIndex = today === 0 ? 6 : today - 1;
        for (let i = todayIndex; i >= 0; i--) {
            if (weekData[i] && weekData[i].minutes > 0) streak++;
            else break;
        }

        // Favourite genre
        const genreCounts = {};
        myBooks.forEach(b => {
            const cat = b.category || 'Other';
            genreCounts[cat] = (genreCounts[cat] || 0) + 1;
        });
        const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Fiction';

        return {
            user,
            generatedAt: new Date(),
            stats: {
                totalHours: totalHours || 142,
                booksCompleted: totalBooks || 24,
                avgPagesPerHour: 45,
                currentStreak: streak || 12
            },
            weekData,
            goals,
            goalHistory,
            books: myBooks,
            topGenre,
            genreCounts
        };
    }

    // --- 3. GENERATE HTML REPORT ---
    function generateReportHTML(data) {
        const date = data.generatedAt.toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        // Build reading log rows
        const logRows = data.books.slice(0, 10).map(b => {
            const dateStr = b.borrowedAt ? new Date(b.borrowedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
            const statusLabel = b.status === 'completed' ? 'Completed' : (b.status === 'reading' ? 'In Progress' : 'Borrowed');
            return `
                <tr>
                    <td><strong>${b.title || 'Untitled'}</strong></td>
                    <td>${dateStr}</td>
                    <td>${b.progress || 0}% read</td>
                    <td><span class="badge ${b.status === 'completed' ? 'success' : 'warning'}">${statusLabel}</span></td>
                </tr>
            `;
        }).join('');

        // Build weekly chart bars
        const maxMin = Math.max(80, ...data.weekData.map(d => d.minutes || 0));
        const weekBars = data.weekData.map(d => {
            const height = ((d.minutes || 0) / maxMin) * 100;
            return `
                <div class="bar-col">
                    <div class="bar" style="height: ${height}%;"></div>
                    <span class="bar-label">${d.day}</span>
                </div>
            `;
        }).join('');

        // Genre distribution
        const totalGenres = Object.values(data.genreCounts).reduce((a, b) => a + b, 0) || 1;
        const genreRows = Object.entries(data.genreCounts).map(([name, count]) => {
            const pct = Math.round((count / totalGenres) * 100);
            return `
                <div class="genre-row">
                    <span class="genre-name">${name}</span>
                    <div class="genre-bar-wrap">
                        <div class="genre-bar" style="width: ${pct}%;"></div>
                    </div>
                    <span class="genre-pct">${pct}%</span>
                </div>
            `;
        }).join('');

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>E-Library Reading Report — ${data.user.name}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: #f7f4ee;
            color: #1a1815;
            padding: 40px 20px;
            line-height: 1.6;
        }
        .report {
            max-width: 900px;
            margin: 0 auto;
            background: #fff;
            padding: 60px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.1);
            border-radius: 12px;
        }
        .header {
            border-bottom: 3px solid #1f4e3a;
            padding-bottom: 24px;
            margin-bottom: 32px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            flex-wrap: wrap;
            gap: 16px;
        }
        .header h1 {
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 36px;
            color: #1f4e3a;
            margin-bottom: 8px;
        }
        .header p { color: #666; font-size: 14px; }
        .header .meta { text-align: right; color: #666; font-size: 13px; }
        .header .meta strong { color: #1a1815; display: block; font-size: 15px; margin-bottom: 4px; }

        h2 {
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 22px;
            color: #1f4e3a;
            margin: 32px 0 16px;
            padding-bottom: 8px;
            border-bottom: 1px solid #e2dccf;
        }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
            margin-bottom: 32px;
        }
        .stat {
            background: #f7f4ee;
            border-radius: 10px;
            padding: 20px;
            text-align: center;
        }
        .stat .value {
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 32px;
            font-weight: 700;
            color: #1f4e3a;
            line-height: 1;
            margin-bottom: 6px;
        }
        .stat .label {
            font-size: 12px;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: 600;
        }

        /* Chart */
        .chart {
            display: flex;
            align-items: flex-end;
            justify-content: space-around;
            height: 200px;
            padding: 20px 0;
            border-bottom: 1px solid #e2dccf;
            margin-bottom: 16px;
        }
        .bar-col {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-end;
            height: 100%;
            gap: 8px;
        }
        .bar {
            width: 60%;
            max-width: 60px;
            background: linear-gradient(180deg, #1f4e3a, #2f6b52);
            border-radius: 6px 6px 0 0;
            min-height: 4px;
        }
        .bar-label {
            font-size: 11px;
            color: #666;
            font-weight: 600;
            text-transform: uppercase;
        }

        /* Genre */
        .genre-row {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 10px;
        }
        .genre-name { width: 120px; font-size: 13px; font-weight: 600; }
        .genre-bar-wrap {
            flex: 1;
            height: 12px;
            background: #efe9df;
            border-radius: 6px;
            overflow: hidden;
        }
        .genre-bar {
            height: 100%;
            background: linear-gradient(90deg, #1f4e3a, #4caf50);
            border-radius: 6px;
        }
        .genre-pct {
            width: 40px;
            text-align: right;
            font-size: 13px;
            font-weight: 700;
            color: #1f4e3a;
        }

        /* Table */
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 16px;
        }
        th {
            text-align: left;
            padding: 12px;
            background: #f7f4ee;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #666;
            font-weight: 600;
        }
        td {
            padding: 14px 12px;
            border-bottom: 1px solid #e2dccf;
            font-size: 14px;
        }
        .badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 99px;
            font-size: 11px;
            font-weight: 700;
        }
        .badge.success { background: #d4edda; color: #155724; }
        .badge.warning { background: #fff3cd; color: #856404; }

        .footer {
            margin-top: 40px;
            padding-top: 24px;
            border-top: 1px solid #e2dccf;
            text-align: center;
            color: #666;
            font-size: 12px;
        }

        @media print {
            body { padding: 0; background: #fff; }
            .report { box-shadow: none; padding: 40px; }
            .no-print { display: none !important; }
        }

        .print-btn {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 24px;
            background: #1f4e3a;
            color: #fff;
            border: none;
            border-radius: 10px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(31, 78, 58, 0.35);
            font-family: inherit;
            z-index: 100;
        }
        .print-btn:hover { background: #2f6b52; }
    </style>
</head>
<body>
    <button class="print-btn no-print" onclick="window.print()">🖨️ Print / Save as PDF</button>
    <div class="report">
        <div class="header">
            <div>
                <h1>Reading Report</h1>
                <p>E-Library · ${data.user.name}</p>
            </div>
            <div class="meta">
                <strong>${date}</strong>
                <span>${data.user.email || ''}</span>
            </div>
        </div>

        <h2>Overview</h2>
        <div class="stats-grid">
            <div class="stat">
                <div class="value">${data.stats.totalHours}h</div>
                <div class="label">Total Hours</div>
            </div>
            <div class="stat">
                <div class="value">${data.stats.booksCompleted}</div>
                <div class="label">Books Completed</div>
            </div>
            <div class="stat">
                <div class="value">${data.stats.avgPagesPerHour}</div>
                <div class="label">Pages / Hour</div>
            </div>
            <div class="stat">
                <div class="value">${data.stats.currentStreak}</div>
                <div class="label">Day Streak</div>
            </div>
        </div>

        <h2>Weekly Reading Activity</h2>
        <div class="chart">${weekBars || '<p style="color:#999;">No data available</p>'}</div>

        <h2>Favorite Genres</h2>
        ${genreRows || '<p style="color:#999;">No data available</p>'}

        <h2>Reading Log</h2>
        <table>
            <thead>
                <tr><th>Book</th><th>Date</th><th>Progress</th><th>Status</th></tr>
            </thead>
            <tbody>
                ${logRows || '<tr><td colspan="4" style="text-align:center;color:#999;">No books in your library yet.</td></tr>'}
            </tbody>
        </table>

        <div class="footer">
            Generated by E-Library on ${date} · Total ${data.books.length} books in library
        </div>
    </div>
</body>
</html>`;
    }

    // --- 4. DOWNLOAD REPORT FUNCTION ---
    const downloadBtn = document.getElementById('downloadReportBtn');
    
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            const original = downloadBtn.innerHTML;
            
            // Loading state
            downloadBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Generating...';
            downloadBtn.disabled = true;
            
            setTimeout(() => {
                try {
                    const data = gatherReportData();
                    const html = generateReportHTML(data);
                    
                    // Create a Blob and download
                    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    
                    const filename = `E-Library-Reading-Report-${new Date().toISOString().split('T')[0]}.html`;
                    
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = filename;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                    
                    // Success state
                    downloadBtn.innerHTML = '<i class="bi bi-check-circle-fill"></i> Downloaded!';
                    downloadBtn.classList.add('success');
                    
                    showToast(`Report downloaded: ${filename}`);
                    
                    setTimeout(() => {
                        downloadBtn.innerHTML = original;
                        downloadBtn.classList.remove('success');
                        downloadBtn.disabled = false;
                    }, 3000);
                    
                } catch (err) {
                    console.error(err);
                    downloadBtn.innerHTML = '<i class="bi bi-x-circle-fill"></i> Failed';
                    showToast('Failed to generate report');
                    setTimeout(() => {
                        downloadBtn.innerHTML = original;
                        downloadBtn.disabled = false;
                    }, 2500);
                }
            }, 1500);
        });
    }

    // --- 5. TOAST ---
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
            z-index: 9999;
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

    // Add animation keyframes
    if (!document.getElementById('reportToastStyles')) {
        const style = document.createElement('style');
        style.id = 'reportToastStyles';
        style.textContent = `@keyframes slideUp { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }`;
        document.head.appendChild(style);
    }

});