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

    // --- 2. LOAD MY BOOKS FROM STORAGE ---
    // Fallback demo data if localStorage is empty
    const demoBooks = [
        { id: 1, title: 'Atomic Habits', author: 'James Clear', cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=300&q=80', status: 'reading', progress: 68, currentPage: 147, totalPages: 320, dueDate: '2024-12-15', rating: 4.9, category: 'Self-Help' },
        { id: 3, title: 'The Psychology of Money', author: 'Morgan Housel', cover: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&w=300&q=80', status: 'reading', progress: 25, currentPage: 64, totalPages: 256, dueDate: '2024-12-20', rating: 4.7, category: 'Finance' },
        { id: 2, title: 'Think Like a Billionaire', author: 'Donald Trump', cover: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&w=300&q=80', status: 'borrowed', progress: 0, currentPage: 1, totalPages: 240, dueDate: '2024-12-10', rating: 4.2, category: 'Business' },
        { id: 5, title: 'Clean Code', author: 'Robert C. Martin', cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=300&q=80', status: 'borrowed', progress: 0, currentPage: 1, totalPages: 464, dueDate: '2024-12-05', rating: 4.8, category: 'Technology' },
        { id: 7, title: 'Sapiens', author: 'Yuval Noah Harari', cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80', status: 'completed', progress: 100, currentPage: 498, totalPages: 498, rating: 4.9, category: 'History' }
    ];

    let myBooks = JSON.parse(localStorage.getItem('myBooks') || '[]');
    
    // If empty, seed with demo data
    if (myBooks.length === 0) {
        myBooks = demoBooks;
        localStorage.setItem('myBooks', JSON.stringify(myBooks));
    }

    // --- 3. RENDER ---
    const grid = document.getElementById('myBooksGrid');
    const emptyState = document.getElementById('emptyState');
    const tabs = document.querySelectorAll('.tab-btn');
    let activeTab = 'reading';

    function updateCounts() {
        document.getElementById('countReading').textContent = myBooks.filter(b => b.status === 'reading').length;
        document.getElementById('countBorrowed').textContent = myBooks.filter(b => b.status === 'borrowed').length;
        document.getElementById('countCompleted').textContent = myBooks.filter(b => b.status === 'completed').length;
    }

    function getStatusClass(status) {
        if (status === 'reading') return 'status-reading';
        if (status === 'borrowed') return 'status-borrowed';
        if (status === 'completed') return 'status-completed';
        return '';
    }

    function getStatusText(status) {
        if (status === 'reading') return 'Currently Reading';
        if (status === 'borrowed') return 'Borrowed';
        if (status === 'completed') return 'Completed';
        return '';
    }

    function getDueStatus(dateStr) {
        if (!dateStr) return { class: '', text: '' };
        const due = new Date(dateStr);
        const now = new Date();
        const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
        if (diffDays < 0) return { class: 'overdue', text: `Overdue by ${Math.abs(diffDays)} days` };
        if (diffDays <= 3) return { class: 'urgent', text: `Due in ${diffDays} days` };
        return { class: '', text: `Due: ${due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` };
    }

    function renderBooks(filter) {
        const filtered = myBooks.filter(b => b.status === filter);

        if (filtered.length === 0) {
            grid.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        grid.style.display = 'grid';
        emptyState.style.display = 'none';

        grid.innerHTML = filtered.map(book => {
            const dueInfo = getDueStatus(book.dueDate);
            const progress = book.progress || 0;
            const showProgress = book.status === 'reading' || book.status === 'completed';
            const progressText = book.status === 'completed' ? 'Finished' : `${progress}% complete`;

            return `
            <div class="my-book-card fade-up" data-id="${book.id}">
                <div class="mb-cover">
                    <img src="${book.cover}" alt="${book.title}">
                </div>
                <div class="mb-info">
                    <h4>${book.title}</h4>
                    <p class="author">${book.author}</p>
                    
                    <span class="mb-status ${getStatusClass(book.status)}">
                        <i class="bi bi-circle-fill" style="font-size: 7px;"></i> ${getStatusText(book.status)}
                    </span>

                    ${showProgress ? `
                        <div class="mb-progress">
                            <div class="progress-text-row">
                                <span>Progress</span>
                                <span>${progressText}</span>
                            </div>
                            <div class="progress-track">
                                <div class="progress-fill" style="width: ${progress}%"></div>
                            </div>
                        </div>
                    ` : ''}

                    ${book.dueDate && book.status === 'borrowed' ? `
                        <div class="mb-due ${dueInfo.class}">
                            <i class="bi bi-calendar-event"></i> ${dueInfo.text}
                        </div>
                    ` : ''}

                    <div class="mb-actions">
                        ${book.status === 'reading' ? `
                            <button class="btn btn-primary" onclick="continueReading(${book.id})">
                                <i class="bi bi-book-half"></i> Continue
                            </button>
                        ` : ''}
                        ${book.status === 'borrowed' ? `
                            <button class="btn btn-primary" onclick="startReading(${book.id})">
                                <i class="bi bi-book"></i> Read Now
                            </button>
                            <button class="btn btn-outline" onclick="returnBook(${book.id})">
                                <i class="bi bi-arrow-return-left"></i> Return
                            </button>
                        ` : ''}
                        ${book.status === 'completed' ? `
                            <button class="btn btn-outline" onclick="readAgain(${book.id})">
                                <i class="bi bi-arrow-repeat"></i> Read Again
                            </button>
                        ` : ''}
                        <button class="mb-menu-btn" onclick="toggleMenu(event, ${book.id})">
                            <i class="bi bi-three-dots-vertical"></i>
                        </button>
                    </div>
                </div>

                <!-- 3-Dot Menu -->
                <div class="mb-menu" id="menu-${book.id}">
                    ${book.status !== 'reading' ? `<button onclick="startReading(${book.id})"><i class="bi bi-book"></i> Open Book</button>` : ''}
                    <button onclick="viewBookDetails(${book.id})"><i class="bi bi-info-circle"></i> View Details</button>
                    <button onclick="addToFavourites(${book.id})"><i class="bi bi-heart"></i> Add to Favourites</button>
                    ${book.status === 'borrowed' ? `<button onclick="returnBook(${book.id})"><i class="bi bi-arrow-return-left"></i> Return Book</button>` : ''}
                    <button class="danger" onclick="removeBook(${book.id})"><i class="bi bi-trash"></i> Remove from Library</button>
                </div>
            </div>
            `;
        }).join('');
    }

    // --- 4. GLOBAL ACTIONS ---
    window.toggleMenu = (e, id) => {
        e.stopPropagation();
        // Close all others
        document.querySelectorAll('.mb-menu').forEach(m => {
            if (m.id !== `menu-${id}`) m.classList.remove('open');
        });
        const menu = document.getElementById(`menu-${id}`);
        if (menu) menu.classList.toggle('open');
    };

    // Close menus when clicking outside
    document.addEventListener('click', () => {
        document.querySelectorAll('.mb-menu').forEach(m => m.classList.remove('open'));
    });

    window.continueReading = (id) => {
        const book = myBooks.find(b => b.id === id);
        if (!book) return;
        localStorage.setItem('currentBookId', id);
        window.location.href = 'workspace.html';
    };

    window.startReading = (id) => {
        const book = myBooks.find(b => b.id === id);
        if (!book) return;
        // Update to reading status
        book.status = 'reading';
        book.progress = book.progress || 1;
        localStorage.setItem('myBooks', JSON.stringify(myBooks));
        localStorage.setItem('currentBookId', id);
        window.location.href = 'workspace.html';
    };

    window.returnBook = (id) => {
        if (!confirm('Are you sure you want to return this book?')) return;
        myBooks = myBooks.filter(b => b.id !== id);
        localStorage.setItem('myBooks', JSON.stringify(myBooks));
        updateCounts();
        renderBooks(activeTab);
        showToast('Book returned successfully');
    };

    window.readAgain = (id) => {
        const book = myBooks.find(b => b.id === id);
        if (!book) return;
        book.status = 'reading';
        book.progress = 0;
        book.currentPage = 1;
        localStorage.setItem('myBooks', JSON.stringify(myBooks));
        localStorage.setItem('currentBookId', id);
        window.location.href = 'workspace.html';
    };

    window.removeBook = (id) => {
        if (!confirm('Remove this book from your library?')) return;
        myBooks = myBooks.filter(b => b.id !== id);
        localStorage.setItem('myBooks', JSON.stringify(myBooks));
        updateCounts();
        renderBooks(activeTab);
        showToast('Book removed');
    };

    window.addToFavourites = (id) => {
        const book = myBooks.find(b => b.id === id);
        if (!book) return;
        let favs = JSON.parse(localStorage.getItem('favourites') || '[]');
        if (!favs.find(f => f.id === id)) {
            favs.push(book);
            localStorage.setItem('favourites', JSON.stringify(favs));
            showToast('Added to favourites');
        } else {
            showToast('Already in favourites');
        }
    };

    window.viewBookDetails = (id) => {
        window.location.href = 'explore-books.html';
    };

    // --- 5. TAB SWITCHING ---
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeTab = tab.getAttribute('data-tab');
            renderBooks(activeTab);
        });
    });

    // --- 6. TOAST ---
    function showToast(msg) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position:fixed; bottom:24px; left:50%; transform:translateX(-50%) translateY(100px);
            background:var(--primary-green); color:#fff; padding:12px 24px; border-radius:99px;
            font-size:14px; font-weight:600; box-shadow:0 10px 30px rgba(76,175,80,0.4);
            z-index:9999; opacity:0; transition:0.4s cubic-bezier(0.34,1.56,0.64,1);
            display:flex; align-items:center; gap:8px;
        `;
        toast.innerHTML = `<i class="bi bi-check-circle-fill"></i> ${msg}`;
        document.body.appendChild(toast);
        requestAnimationFrame(() => {
            toast.style.transform = 'translateX(-50%) translateY(0)';
            toast.style.opacity = '1';
        });
        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(100px)';
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 2500);
    }

    // --- 7. INITIALIZE ---
    updateCounts();
    renderBooks(activeTab);
});