document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. CLOCK & SIDEBAR & THEME ---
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

    // --- 2. MOCK DATABASE (with multiple copies) ---
    const books = [
        { id: 1, title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', format: 'EPUB', rating: 4.9, pages: 320, year: 2018, publisher: 'Penguin', isbn: '978-0735211292', lang: 'English', totalCopies: 12, borrowedCopies: 3, cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=400&q=80', desc: 'An easy & proven way to build good habits & break bad ones.' },
        { id: 2, title: 'Think Like a Billionaire', author: 'Donald Trump', category: 'Business', format: 'PDF', rating: 4.2, pages: 240, year: 2004, publisher: 'Random House', isbn: '978-0345481429', lang: 'English', totalCopies: 8, borrowedCopies: 8, cover: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&w=400&q=80', desc: 'Everything you need to know about success, real estate, and life.' },
        { id: 3, title: 'The Psychology of Money', author: 'Morgan Housel', category: 'Finance', format: 'EPUB', rating: 4.7, pages: 256, year: 2020, publisher: 'Harriman House', isbn: '978-0857197689', lang: 'English', totalCopies: 10, borrowedCopies: 4, cover: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&w=400&q=80', desc: 'Timeless lessons on wealth, greed, and happiness.' },
        { id: 4, title: 'Deep Work', author: 'Cal Newport', category: 'Productivity', format: 'Audiobook', rating: 4.8, pages: 304, year: 2016, publisher: 'Grand Central', isbn: '978-1455586691', lang: 'English', totalCopies: 6, borrowedCopies: 2, cover: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=400&q=80', desc: 'Rules for focused success in a distracted world.' },
        { id: 5, title: 'Clean Code', author: 'Robert C. Martin', category: 'Technology', format: 'PDF', rating: 4.8, pages: 464, year: 2008, publisher: 'Prentice Hall', isbn: '978-0132350884', lang: 'English', totalCopies: 15, borrowedCopies: 15, cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80', desc: 'A handbook of agile software craftsmanship.' },
        { id: 6, title: 'Milk and Honey', author: 'Rupi Kaur', category: 'Fiction', format: 'EPUB', rating: 4.5, pages: 208, year: 2014, publisher: 'Andrews McMeel', isbn: '978-1449474256', lang: 'English', totalCopies: 9, borrowedCopies: 1, cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80', desc: 'A collection of poetry and prose about survival.' },
        { id: 7, title: 'Sapiens', author: 'Yuval Noah Harari', category: 'History', format: 'Audiobook', rating: 4.9, pages: 498, year: 2011, publisher: 'Harper', isbn: '978-0062316097', lang: 'English', totalCopies: 7, borrowedCopies: 3, cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80', desc: 'A brief history of humankind.' },
        { id: 8, title: 'The Lean Startup', author: 'Eric Ries', category: 'Business', format: 'EPUB', rating: 4.6, pages: 336, year: 2011, publisher: 'Crown Business', isbn: '978-0307887894', lang: 'English', totalCopies: 5, borrowedCopies: 2, cover: 'https://images.unsplash.com/photo-1553729784-e91953dec042?auto=format&fit=crop&w=400&q=80', desc: 'How today\'s entrepreneurs use continuous innovation.' },
        { id: 9, title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', format: 'PDF', rating: 4.8, pages: 208, year: 1988, publisher: 'HarperOne', isbn: '978-0062315007', lang: 'English', totalCopies: 20, borrowedCopies: 5, cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80', desc: 'A magical fable about following your dream.' },
        { id: 10, title: 'Educated', author: 'Tara Westover', category: 'Biography', format: 'EPUB', rating: 4.7, pages: 352, year: 2018, publisher: 'Random House', isbn: '978-0399590504', lang: 'English', totalCopies: 10, borrowedCopies: 4, cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80', desc: 'A memoir about a young girl who leaves her survivalist family to pursue education.' },
    ];

    // --- 3. POPULATE CATEGORY FILTERS ---
    const categories = [...new Set(books.map(b => b.category))];
    const globalCatFilter = document.getElementById('globalCategoryFilter');
    const filterCategorySelect = document.getElementById('filterCategory');
    
    categories.forEach(cat => {
        if (globalCatFilter) {
            const opt = document.createElement('option');
            opt.value = cat.toLowerCase();
            opt.textContent = cat;
            globalCatFilter.appendChild(opt);
        }
        if (filterCategorySelect) {
            const opt = document.createElement('option');
            opt.value = cat.toLowerCase();
            opt.textContent = cat;
            filterCategorySelect.appendChild(opt);
        }
    });

    // --- 4. VIEW TOGGLE ---
    const btnGrid = document.getElementById('viewGrid');
    const btnList = document.getElementById('viewList');
    const gridContainer = document.getElementById('bookGrid');
    const listContainer = document.getElementById('bookList');

    function switchToGrid() {
        btnGrid.classList.add('active');
        btnList.classList.remove('active');
        gridContainer.style.display = 'grid';
        listContainer.style.display = 'none';
    }
    function switchToList() {
        btnList.classList.add('active');
        btnGrid.classList.remove('active');
        gridContainer.style.display = 'none';
        listContainer.style.display = 'flex';
    }
    if(btnGrid) btnGrid.addEventListener('click', switchToGrid);
    if(btnList) btnList.addEventListener('click', switchToList);

    // --- 5. RENDER BOOKS ---
    function renderBooks(booksToRender) {
        if (!gridContainer || !listContainer) return;
        if (booksToRender.length === 0) {
            gridContainer.style.display = 'none';
            listContainer.style.display = 'none';
            document.getElementById('emptyState').style.display = 'block';
            return;
        }
        document.getElementById('emptyState').style.display = 'none';

        const getStatus = (book) => {
            const available = book.totalCopies - book.borrowedCopies;
            if (available <= 0) return { class: 'unavailable', text: 'Not Available', available };
            return { class: 'available', text: `${available} Available`, available };
        };

        gridContainer.innerHTML = booksToRender.map(book => {
            const status = getStatus(book);
            return `
            <div class="book-card fade-up" data-id="${book.id}">
                <img src="${book.cover}" alt="${book.title}">
                <div class="book-info">
                    <h4>${book.title}</h4>
                    <p>${book.author}</p>
                    <div class="book-meta-row">
                        <span class="rating"><i class="bi bi-star-fill"></i> ${book.rating}</span>
                        <span class="status-badge ${status.class}"><i class="bi bi-circle-fill" style="font-size:8px;"></i> ${status.text}</span>
                    </div>
                </div>
            </div>
            `;
        }).join('');

        listContainer.innerHTML = booksToRender.map(book => {
            const status = getStatus(book);
            return `
            <div class="list-card fade-up" data-id="${book.id}">
                <div class="list-cover"><img src="${book.cover}" alt="${book.title}"></div>
                <div class="list-info">
                    <h4>${book.title}</h4>
                    <p class="author">${book.author}</p>
                    <p class="desc">${book.desc}</p>
                    <div class="list-meta">
                        <span class="rating"><i class="bi bi-star-fill"></i> ${book.rating}</span>
                        <span class="status-badge ${status.class}"><i class="bi bi-circle-fill" style="font-size:8px;"></i> ${status.text}</span>
                        <span><i class="bi bi-file-text"></i> ${book.pages} pages</span>
                        <span><i class="bi bi-calendar"></i> ${book.year}</span>
                    </div>
                </div>
            </div>
            `;
        }).join('');

        document.querySelectorAll('.book-card, .list-card').forEach(card => {
            card.addEventListener('click', () => openModal(parseInt(card.getAttribute('data-id'))));
        });
    }

    // --- 6. FILTER LOGIC ---
    const pills = document.querySelectorAll('.pill');
    let currentFilter = 'all';
    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentFilter = pill.getAttribute('data-filter');
            applyFilters();
        });
    });

    const searchInput = document.getElementById('advancedSearchInput');
    const filterCategory = document.getElementById('filterCategory');
    const filterFormat = document.getElementById('filterFormat');
    const filterYear = document.getElementById('filterYear');
    const filterAvailability = document.getElementById('filterAvailability');
    const sortBy = document.getElementById('sortBy');
    const applyFiltersBtn = document.getElementById('applyFiltersBtn');
    const globalSearchInput = document.getElementById('globalSearchInput');
    const globalCategoryFilter = document.getElementById('globalCategoryFilter');
    const globalFormatFilter = document.getElementById('globalFormatFilter');
    const globalSearchBtn = document.getElementById('globalSearchBtn');

    function applyFilters() {
        let filtered = [...books];

        // Text search (advanced input OR global input)
        const q1 = searchInput ? searchInput.value.toLowerCase() : '';
        const q2 = globalSearchInput ? globalSearchInput.value.toLowerCase() : '';
        const query = (q1 || q2).trim();
        if (query) {
            filtered = filtered.filter(b => 
                b.title.toLowerCase().includes(query) ||
                b.author.toLowerCase().includes(query) ||
                b.isbn.toLowerCase().includes(query) ||
                b.publisher.toLowerCase().includes(query) ||
                b.category.toLowerCase().includes(query)
            );
        }

        // Category
        const cat = (filterCategory?.value || globalCategoryFilter?.value || '').toLowerCase();
        if (cat) filtered = filtered.filter(b => b.category.toLowerCase() === cat);

        // Format
        const fmt = (filterFormat?.value || globalFormatFilter?.value || '').toLowerCase();
        if (fmt) filtered = filtered.filter(b => b.format.toLowerCase() === fmt);

        // Year
        const yr = filterYear?.value;
        if (yr) filtered = filtered.filter(b => b.year == yr);

        // Availability
        const avail = filterAvailability?.value;
        if (avail === 'available') filtered = filtered.filter(b => (b.totalCopies - b.borrowedCopies) > 0);
        if (avail === 'borrowed') filtered = filtered.filter(b => (b.totalCopies - b.borrowedCopies) <= 0);

        // Filter pills
        if (currentFilter === 'available') filtered = filtered.filter(b => (b.totalCopies - b.borrowedCopies) > 0);
        if (currentFilter === 'popular') filtered.sort((a, b) => b.rating - a.rating);

        // Sort
        if (sortBy) {
            const sortVal = sortBy.value;
            if (sortVal === 'title-asc') filtered.sort((a, b) => a.title.localeCompare(b.title));
            if (sortVal === 'rating-desc') filtered.sort((a, b) => b.rating - a.rating);
            if (sortVal === 'date-new') filtered.sort((a, b) => b.year - a.year);
        }

        renderBooks(filtered);
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (filterCategory) filterCategory.addEventListener('change', applyFilters);
    if (filterFormat) filterFormat.addEventListener('change', applyFilters);
    if (filterYear) filterYear.addEventListener('change', applyFilters);
    if (filterAvailability) filterAvailability.addEventListener('change', applyFilters);
    if (sortBy) sortBy.addEventListener('change', applyFilters);
    if (applyFiltersBtn) applyFiltersBtn.addEventListener('click', applyFilters);
    if (globalSearchBtn) globalSearchBtn.addEventListener('click', (e) => { e.preventDefault(); applyFilters(); });
    if (globalSearchInput) globalSearchInput.addEventListener('input', applyFilters);
    if (globalCategoryFilter) globalCategoryFilter.addEventListener('change', applyFilters);
    if (globalFormatFilter) globalFormatFilter.addEventListener('change', applyFilters);

    applyFilters();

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
        const downloadBtn = document.getElementById('modalDownloadBtn');
        const readBtn = document.getElementById('modalReadBtn');
        
        if (available > 0) {
            badge.textContent = `${available} Copies Available`;
            badge.className = 'availability-badge';
            if (downloadBtn) downloadBtn.disabled = false;
            if (readBtn) readBtn.disabled = false;
        } else {
            badge.textContent = 'All Copies Borrowed';
            badge.className = 'availability-badge unavailable';
            if (downloadBtn) downloadBtn.disabled = true;
            if (readBtn) readBtn.disabled = true;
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

    // --- 8. BORROW & DOWNLOAD (Left) + READ NOW (Right) ---

    // LEFT BUTTON: Borrow & Download → saves to My Books, then redirects
    document.getElementById('modalDownloadBtn')?.addEventListener('click', () => {
        if (!currentBook) return;
        
        const btn = document.getElementById('modalDownloadBtn');
        btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Processing...';
        btn.disabled = true;
        
        // Save book to localStorage
        saveToMyBooks(currentBook, 'borrowed');
        
        // Increment borrowed counter
        currentBook.borrowedCopies++;
        
        // Show toast and redirect
        setTimeout(() => {
            window.location.href = 'my-books.html';
        }, 1000);
    });

    // RIGHT BUTTON: Read Now → saves AND goes directly to workspace
    document.getElementById('modalReadBtn')?.addEventListener('click', () => {
        if (!currentBook) return;
        
        const btn = document.getElementById('modalReadBtn');
        btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Opening...';
        btn.disabled = true;
        
        // Save to My Books as currently reading (so it appears in workspace)
        saveToMyBooks(currentBook, 'reading');
        
        // Navigate to workspace after a brief loading animation
        setTimeout(() => {
            window.location.href = 'workspace.html';
        }, 800);
    });

    // Helper: save book to my books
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
                status: status, // 'borrowed', 'downloaded', 'reading', or 'completed'
                progress: status === 'reading' ? 1 : 0,
                borrowedAt: new Date().toISOString(),
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                rating: book.rating,
                category: book.category,
                totalPages: book.pages,
                currentPage: status === 'reading' ? 147 : 1
            });
        }
        
        localStorage.setItem('myBooks', JSON.stringify(myBooks));
        
        // Also save the currently-open book so workspace knows which one to load
        localStorage.setItem('currentBookId', book.id);
    }

});