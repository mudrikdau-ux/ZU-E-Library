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

    // --- 2. MOCK DATA ---
    const categories = [
        { id: 'fiction', name: 'Fiction', count: 1240, icon: 'bi-book', colorClass: 'icon-fiction' },
        { id: 'science', name: 'Science', count: 850, icon: 'bi-eyedropper', colorClass: 'icon-science' },
        { id: 'technology', name: 'Technology', count: 920, icon: 'bi-cpu', colorClass: 'icon-technology' },
        { id: 'history', name: 'History', count: 640, icon: 'bi-bank', colorClass: 'icon-history' },
        { id: 'self-help', name: 'Self-Help', count: 480, icon: 'bi-flower1', colorClass: 'icon-selfhelp' },
        { id: 'business', name: 'Business', count: 780, icon: 'bi-briefcase', colorClass: 'icon-business' },
        { id: 'art', name: 'Art & Design', count: 320, icon: 'bi-palette', colorClass: 'icon-art' },
        { id: 'math', name: 'Mathematics', count: 410, icon: 'bi-calculator', colorClass: 'icon-math' },
        { id: 'language', name: 'Language', count: 290, icon: 'bi-translate', colorClass: 'icon-language' },
        { id: 'medicine', name: 'Medicine', count: 560, icon: 'bi-heart-pulse', colorClass: 'icon-medicine' },
        { id: 'law', name: 'Law', count: 380, icon: 'bi-shield-check', colorClass: 'icon-law' },
        { id: 'philosophy', name: 'Philosophy', count: 210, icon: 'bi-lightbulb', colorClass: 'icon-philosophy' }
    ];

    const books = [
        { id: 1, title: 'Atomic Habits', author: 'James Clear', category: 'self-help', rating: 4.9, pages: 320, year: 2018, publisher: 'Penguin', isbn: '978-0735211292', lang: 'English', format: 'EPUB', totalCopies: 12, borrowedCopies: 3, cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=300&q=80', desc: 'An easy & proven way to build good habits & break bad ones.' },
        { id: 2, title: 'Think Like a Billionaire', author: 'Donald Trump', category: 'business', rating: 4.2, pages: 240, year: 2004, publisher: 'Random House', isbn: '978-0345481429', lang: 'English', format: 'PDF', totalCopies: 8, borrowedCopies: 8, cover: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&w=300&q=80', desc: 'Everything you need to know about success, real estate, and life.' },
        { id: 3, title: 'The Psychology of Money', author: 'Morgan Housel', category: 'business', rating: 4.7, pages: 256, year: 2020, publisher: 'Harriman House', isbn: '978-0857197689', lang: 'English', format: 'EPUB', totalCopies: 10, borrowedCopies: 4, cover: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&w=300&q=80', desc: 'Timeless lessons on wealth, greed, and happiness.' },
        { id: 4, title: 'Deep Work', author: 'Cal Newport', category: 'self-help', rating: 4.8, pages: 304, year: 2016, publisher: 'Grand Central', isbn: '978-1455586691', lang: 'English', format: 'Audiobook', totalCopies: 6, borrowedCopies: 2, cover: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=300&q=80', desc: 'Rules for focused success in a distracted world.' },
        { id: 5, title: 'Clean Code', author: 'Robert C. Martin', category: 'technology', rating: 4.8, pages: 464, year: 2008, publisher: 'Prentice Hall', isbn: '978-0132350884', lang: 'English', format: 'PDF', totalCopies: 15, borrowedCopies: 15, cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=300&q=80', desc: 'A handbook of agile software craftsmanship.' },
        { id: 6, title: 'Milk and Honey', author: 'Rupi Kaur', category: 'fiction', rating: 4.5, pages: 208, year: 2014, publisher: 'Andrews McMeel', isbn: '978-1449474256', lang: 'English', format: 'EPUB', totalCopies: 9, borrowedCopies: 1, cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=300&q=80', desc: 'A collection of poetry and prose about survival.' },
        { id: 7, title: 'Sapiens', author: 'Yuval Noah Harari', category: 'history', rating: 4.9, pages: 498, year: 2011, publisher: 'Harper', isbn: '978-0062316097', lang: 'English', format: 'Audiobook', totalCopies: 7, borrowedCopies: 3, cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80', desc: 'A brief history of humankind.' },
        { id: 8, title: 'The Lean Startup', author: 'Eric Ries', category: 'business', rating: 4.6, pages: 336, year: 2011, publisher: 'Crown Business', isbn: '978-0307887894', lang: 'English', format: 'EPUB', totalCopies: 5, borrowedCopies: 2, cover: 'https://images.unsplash.com/photo-1553729784-e91953dec042?auto=format&fit=crop&w=300&q=80', desc: 'How today\'s entrepreneurs use continuous innovation.' },
        { id: 9, title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'science', rating: 4.7, pages: 212, year: 1988, publisher: 'Bantam', isbn: '978-0553380163', lang: 'English', format: 'EPUB', totalCopies: 6, borrowedCopies: 1, cover: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&w=300&q=80', desc: 'A landmark volume in science writing.' },
        { id: 10, title: 'The Art of War', author: 'Sun Tzu', category: 'philosophy', rating: 4.8, pages: 273, year: 1995, publisher: 'Basic Books', isbn: '978-1599869773', lang: 'English', format: 'PDF', totalCopies: 10, borrowedCopies: 3, cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80', desc: 'Ancient Chinese military treatise.' }
    ];

    // --- 3. RENDER CATEGORIES ---
    const grid = document.getElementById('categoryGrid');
    const emptyState = document.getElementById('emptyState');
    const categoryBooksSection = document.getElementById('categoryBooksSection');
    const categoryBookGrid = document.getElementById('categoryBookGrid');
    const selectedCategoryTitle = document.getElementById('selectedCategoryTitle');
    const backBtn = document.getElementById('backToCategoriesBtn');
    const searchInput = document.getElementById('categorySearchInput');
    const catFilter = document.getElementById('categoryFilter');
    const sortBy = document.getElementById('sortBy');

    function renderCategories(catsToRender) {
        if (!grid) return;
        if (catsToRender.length === 0) {
            grid.style.display = 'none';
            if(emptyState) emptyState.style.display = 'block';
            return;
        }
        grid.style.display = 'grid';
        if(emptyState) emptyState.style.display = 'none';

        grid.innerHTML = catsToRender.map(cat => `
            <div class="category-card fade-up" data-id="${cat.id}" data-name="${cat.name}">
                <div class="cat-icon-large ${cat.colorClass}">
                    <i class="bi ${cat.icon}"></i>
                </div>
                <h3>${cat.name}</h3>
                <p>${cat.count} Books</p>
            </div>
        `).join('');

        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                openCategoryBooks(card.getAttribute('data-id'), card.getAttribute('data-name'));
            });
        });
    }

    // --- 4. FILTERS ---
    function applyCategoryFilters() {
        let filtered = [...categories];
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        if (query) filtered = filtered.filter(cat => cat.name.toLowerCase().includes(query));
        const catVal = catFilter ? catFilter.value : 'all';
        if (catVal !== 'all') filtered = filtered.filter(cat => cat.id === catVal);
        if (sortBy) {
            const sortVal = sortBy.value;
            if (sortVal === 'name-asc') filtered.sort((a, b) => a.name.localeCompare(b.name));
            if (sortVal === 'count-desc') filtered.sort((a, b) => b.count - a.count);
        }
        renderCategories(filtered);
    }

    if (searchInput) searchInput.addEventListener('input', applyCategoryFilters);
    if (catFilter) catFilter.addEventListener('change', applyCategoryFilters);
    if (sortBy) sortBy.addEventListener('change', applyCategoryFilters);

    // --- 5. OPEN CATEGORY BOOKS ---
    function openCategoryBooks(catId, catName) {
        grid.style.display = 'none';
        if(emptyState) emptyState.style.display = 'none';
        document.querySelector('.explore-filters').style.display = 'none';

        categoryBooksSection.style.display = 'block';
        selectedCategoryTitle.textContent = `${catName} Books`;

        const filteredBooks = books.filter(b => b.category === catId);

        if (filteredBooks.length === 0) {
            categoryBookGrid.innerHTML = `<p style="color:var(--text-muted); grid-column: 1/-1; text-align: center; padding: 40px;">No books currently available in this category.</p>`;
        } else {
            categoryBookGrid.innerHTML = filteredBooks.map(book => {
                const available = book.totalCopies - book.borrowedCopies;
                const statusClass = available > 0 ? 'available' : 'unavailable';
                const statusText = available > 0 ? `${available} Available` : 'Not Available';
                return `
                <div class="book-card fade-up" data-id="${book.id}">
                    <img src="${book.cover}" alt="${book.title}">
                    <div class="book-info">
                        <h4>${book.title}</h4>
                        <p>${book.author}</p>
                        <div class="book-meta-row">
                            <span class="rating"><i class="bi bi-star-fill"></i> ${book.rating}</span>
                            <span style="color:${available > 0 ? 'var(--primary-green)' : '#e53935'}; font-weight:600; font-size:12px;">${statusText}</span>
                        </div>
                        <div class="book-actions">
                            <button class="btn btn-outline" onclick="borrowAndDownload(event, ${book.id})"><i class="bi bi-download"></i> Borrow</button>
                            <button class="btn btn-primary" onclick="readNow(event, ${book.id})"><i class="bi bi-book-half"></i> Read Now</button>
                        </div>
                    </div>
                </div>
                `;
            }).join('');

            // Click anywhere else on card opens modal
            document.querySelectorAll('#categoryBookGrid .book-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    if (e.target.closest('.book-actions')) return;
                    openModal(parseInt(card.getAttribute('data-id')));
                });
            });
        }
    }

    // --- 6. ACTIONS ---
    window.borrowAndDownload = (e, id) => {
        e.stopPropagation();
        const book = books.find(b => b.id === id);
        if (!book) return;
        
        const available = book.totalCopies - book.borrowedCopies;
        if (available <= 0) {
            alert('Sorry, all copies are currently borrowed.');
            return;
        }
        
        saveToMyBooks(book, 'borrowed');
        book.borrowedCopies++;
        
        // Animate the button
        const btn = e.currentTarget;
        btn.innerHTML = '<i class="bi bi-hourglass-split"></i> ...';
        btn.disabled = true;
        
        setTimeout(() => {
            window.location.href = 'my-books.html';
        }, 800);
    };

    window.readNow = (e, id) => {
        e.stopPropagation();
        const book = books.find(b => b.id === id);
        if (!book) return;
        
        saveToMyBooks(book, 'reading');
        
        const btn = e.currentTarget;
        btn.innerHTML = '<i class="bi bi-hourglass-split"></i> ...';
        btn.disabled = true;
        
        setTimeout(() => {
            window.location.href = 'workspace.html';
        }, 600);
    };

    function saveToMyBooks(book, status) {
        let myBooks = JSON.parse(localStorage.getItem('myBooks') || '[]');
        const existing = myBooks.find(b => b.id === book.id);
        
        if (existing) {
            existing.status = status;
        } else {
            myBooks.push({
                id: book.id,
                title: book.title,
                author: book.author,
                cover: book.cover,
                status: status,
                progress: status === 'reading' ? 1 : 0,
                currentPage: status === 'reading' ? 147 : 1,
                totalPages: book.pages || 300,
                borrowedAt: new Date().toISOString(),
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                rating: book.rating,
                category: book.category
            });
        }
        
        localStorage.setItem('myBooks', JSON.stringify(myBooks));
        localStorage.setItem('currentBookId', book.id);
    }

    // --- 7. MODAL ---
    const modal = document.getElementById('bookDetailsModal');
    const closeModalBtn = document.getElementById('closeBookModal');
    let currentBook = null;

    function openModal(id) {
        const book = books.find(b => b.id === id);
        if (!book) return;
        currentBook = book;

        document.getElementById('modalCoverImg').src = book.cover;
        document.getElementById('modalTitle').textContent = book.title;
        document.getElementById('modalAuthor').textContent = book.author;
        document.getElementById('modalCategory').textContent = book.category;
        document.getElementById('modalRating').textContent = book.rating;
        document.getElementById('modalPages').textContent = book.pages;
        document.getElementById('modalLang').textContent = book.lang;
        document.getElementById('modalDesc').textContent = book.desc;
        document.getElementById('modalPublisher').textContent = book.publisher;
        document.getElementById('modalYear').textContent = book.year;
        document.getElementById('modalISBN').textContent = book.isbn;
        document.getElementById('modalFormat').textContent = book.format;

        const available = book.totalCopies - book.borrowedCopies;
        document.getElementById('modalAvailable').textContent = `${available} / ${book.totalCopies}`;

        const badge = document.getElementById('modalAvailability');
        const borrowBtn = document.getElementById('modalBorrowBtn');
        if (available > 0) {
            badge.textContent = `${available} Copies Available`;
            badge.className = 'availability-badge';
            borrowBtn.disabled = false;
        } else {
            badge.textContent = 'All Copies Borrowed';
            badge.className = 'availability-badge unavailable';
            borrowBtn.disabled = true;
        }

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    });
    if (modal) modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    document.getElementById('modalBorrowBtn')?.addEventListener('click', () => {
        if (!currentBook) return;
        const available = currentBook.totalCopies - currentBook.borrowedCopies;
        if (available <= 0) { alert('All copies borrowed'); return; }
        saveToMyBooks(currentBook, 'borrowed');
        currentBook.borrowedCopies++;
        setTimeout(() => window.location.href = 'my-books.html', 500);
    });

    document.getElementById('modalReadBtn')?.addEventListener('click', () => {
        if (!currentBook) return;
        saveToMyBooks(currentBook, 'reading');
        setTimeout(() => window.location.href = 'workspace.html', 500);
    });

    // --- 8. BACK BUTTON ---
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            categoryBooksSection.style.display = 'none';
            grid.style.display = 'grid';
            document.querySelector('.explore-filters').style.display = 'flex';
            applyCategoryFilters();
        });
    }

    // Initialize
    renderCategories(categories);
});