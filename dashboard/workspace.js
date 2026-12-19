document.addEventListener('DOMContentLoaded', () => {
    const isMobile = () => window.innerWidth <= 900;

    // ===============================================
    // LOAD CURRENT BOOK FROM STORAGE
    // ===============================================
    const myBooks = JSON.parse(localStorage.getItem('myBooks') || '[]');
    const currentBookId = parseInt(localStorage.getItem('currentBookId') || '1');
    const currentBook = myBooks.find(b => b.id === currentBookId) || myBooks[0] || {
        id: 1, title: 'Atomic Habits', author: 'James Clear',
        cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=60&q=80'
    };

    document.getElementById('topbarBookTitle').textContent = currentBook.title;
    document.getElementById('topbarBookAuthor').textContent = `${currentBook.author} · Chapter 3`;
    if (currentBook.cover) document.getElementById('topbarBookCover').src = currentBook.cover;

    // Wire the "Switch Book" button
    document.getElementById('switchBookBtn')?.addEventListener('click', () => {
        document.querySelectorAll('[data-panel]').forEach(b => {
            b.classList.toggle('active', b.getAttribute('data-panel') === 'mybooks');
        });
        renderPanel('mybooks');
        contextPanel.classList.add('open');
        if (isMobile() && panelBackdrop) panelBackdrop.classList.add('active');
    });

    // ===============================================
    // 1. PANEL NAVIGATION
    // ===============================================
    const allPanelBtns = document.querySelectorAll('[data-panel]');
    const contextPanel = document.getElementById('contextPanel');
    const panelTitle = document.getElementById('panelTitle');
    const panelBody = document.getElementById('panelBody');
    const closePanelBtn = document.getElementById('closePanelBtn');
    const panelBackdrop = document.getElementById('panelBackdrop');

    function renderPanel(panel) {
        if (panel === 'mybooks') {
            panelTitle.textContent = 'My Books';
            if (myBooks.length === 0) {
                panelBody.innerHTML = `<div style="text-align:center; padding:40px 20px; color:var(--ws-muted);"><i class="bi bi-journal-x" style="font-size:48px; opacity:0.3; display:block; margin-bottom:16px;"></i>No books in your library yet.</div>`;
                return;
            }
            panelBody.innerHTML = `<div class="mybooks-panel-list">${myBooks.map(book => `
                <div class="mybook-panel-item ${book.id === currentBook.id ? 'active' : ''}" data-book-id="${book.id}">
                    <div class="mybook-panel-cover"><img src="${book.cover}" alt=""></div>
                    <div class="mybook-panel-info">
                        <h4>${book.title}</h4>
                        <p>${book.author}</p>
                        <div class="mybook-panel-progress">
                            <div class="mybook-panel-progress-fill" style="width:${book.progress || 0}%"></div>
                        </div>
                        <span class="mybook-panel-badge">${book.progress || 0}% Read</span>
                    </div>
                </div>
            `).join('')}</div>`;

            panelBody.querySelectorAll('.mybook-panel-item').forEach(item => {
                item.addEventListener('click', () => {
                    const id = parseInt(item.getAttribute('data-book-id'));
                    if (id === currentBook.id) { closePanel(); return; }
                    localStorage.setItem('currentBookId', id);
                    showToast('Opening ' + myBooks.find(b => b.id === id).title);
                    setTimeout(() => window.location.reload(), 600);
                });
            });
        }
        else if (panel === 'toc') {
            panelTitle.textContent = 'Table of Contents';
            panelBody.innerHTML = `
                <div class="toc-item"><h4>Chapter 1: The Surprising Power of Tiny Habits</h4><p>Page 1</p></div>
                <div class="toc-item"><h4>Chapter 2: How Your Habits Shape Your Identity</h4><p>Page 47</p></div>
                <div class="toc-item active"><h4>Chapter 3: The Man in the Mirror</h4><p>Page 147</p></div>
                <div class="toc-item"><h4>Chapter 4: The 2-Minute Rule</h4><p>Page 202</p></div>
                <div class="toc-item"><h4>Chapter 5: Habit Stacking</h4><p>Page 245</p></div>
            `;
            panelBody.querySelectorAll('.toc-item').forEach((item, i) => {
                item.addEventListener('click', () => {
                    const pages = [1, 47, 147, 202, 245];
                    jumpToPage(pages[i] || 1);
                    closePanel();
                });
            });
        }
        else if (panel === 'ai') {
            panelTitle.textContent = 'AI Study Assistant';
            panelBody.innerHTML = `
                <div class="ai-chat">
                    <div class="ai-messages" id="aiMessages">
                        <div class="ai-msg ai-msg-ai">Hi! I've read <strong>${currentBook.title}</strong>. Select any text in the book and I'll explain it, or ask me anything about the chapter.</div>
                    </div>
                    <div class="ai-input-area">
                        <input type="text" id="aiInput" placeholder="Ask about this chapter...">
                        <button id="aiSendBtn"><i class="bi bi-send"></i></button>
                    </div>
                </div>
            `;
            const sendBtn = document.getElementById('aiSendBtn');
            const input = document.getElementById('aiInput');
            if (sendBtn) sendBtn.addEventListener('click', () => sendAIMessage(input.value));
            if (input) input.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendAIMessage(input.value); });
        }
        else if (panel === 'dictionary') {
            panelTitle.textContent = 'Dictionary';
            panelBody.innerHTML = `<div style="color:var(--ws-muted); font-size:14px; text-align:center; padding:40px 20px;"><i class="bi bi-book" style="font-size:48px; opacity:0.3; margin-bottom:16px; display:block;"></i>Select any word in the book to look up its definition.</div>`;
        }
        else if (panel === 'highlights') {
            panelTitle.textContent = 'My Highlights';
            panelBody.innerHTML = `
                <div class="highlight-item">
                    <p>"You do not rise to the level of your goals. You fall to the level of your systems."</p>
                    <small>Chapter 3 · Page 147</small>
                </div>
                <div class="highlight-item">
                    <p>"True behavior change is identity change."</p>
                    <small>Chapter 3 · Page 148</small>
                </div>
            `;
        }
    }

    function openPanel(panel) {
        allPanelBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-panel') === panel));
        renderPanel(panel);
        contextPanel.classList.add('open');
        if (isMobile() && panelBackdrop) panelBackdrop.classList.add('active');
    }

    function closePanel() {
        contextPanel.classList.remove('open');
        if (panelBackdrop) panelBackdrop.classList.remove('active');
    }

    allPanelBtns.forEach(btn => {
        btn.addEventListener('click', () => openPanel(btn.getAttribute('data-panel')));
    });

    if (closePanelBtn) closePanelBtn.addEventListener('click', closePanel);
    if (panelBackdrop) panelBackdrop.addEventListener('click', closePanel);

    if (!isMobile()) {
        setTimeout(() => openPanel('mybooks'), 400);
    }

    // ===============================================
    // 2. AI CHAT
    // ===============================================
    function sendAIMessage(text) {
        if (!text.trim()) return;
        const aiMessages = document.getElementById('aiMessages');
        const aiInput = document.getElementById('aiInput');
        if (!aiMessages || !aiInput) return;
        aiMessages.innerHTML += `<div class="ai-msg ai-msg-user">${escapeHtml(text)}</div>`;
        aiInput.value = '';
        aiMessages.scrollTop = aiMessages.scrollHeight;
        const typingId = 'typing-' + Date.now();
        aiMessages.innerHTML += `<div class="ai-msg ai-msg-ai" id="${typingId}"><i>Thinking...</i></div>`;
        aiMessages.scrollTop = aiMessages.scrollHeight;
        setTimeout(() => {
            const el = document.getElementById(typingId);
            if (el) { el.innerHTML = generateAIResponse(text); aiMessages.scrollTop = aiMessages.scrollHeight; }
        }, 1200);
    }

    function generateAIResponse(text) {
        const lower = text.toLowerCase();
        if (lower.includes('identity') || lower.includes('become')) return 'The author argues that <strong>identity is the foundation of habits</strong>. Instead of trying to change what you do, change who you are.';
        if (lower.includes('system') || lower.includes('goal')) return 'Central idea: <strong>you don\'t rise to the level of your goals, you fall to the level of your systems</strong>.';
        if (lower.includes('summary') || lower.includes('summarize')) return 'Chapter 3 summary: <strong>true behavior change is identity change</strong>. Every action you take is a vote for the person you wish to become.';
        return 'Based on this chapter, the author emphasizes that <strong>habits are identity-based</strong>. Focus not on what you want to achieve, but on who you wish to become.';
    }

    // ===============================================
    // 3. TEXT HIGHLIGHTING
    // ===============================================
    const highlightMenu = document.getElementById('highlightMenu');
    let selectedText = '';
    let selectionRange = null;

    document.addEventListener('mouseup', (e) => {
        if (isMobile()) return;
        setTimeout(() => {
            const selection = window.getSelection();
            const text = selection.toString().trim();
            if (text.length > 0 && text.length < 300) {
                selectedText = text;
                selectionRange = selection.getRangeAt(0).cloneRange();
                const rect = selection.getRangeAt(0).getBoundingClientRect();
                const menuWidth = 340;
                let left = rect.left + (rect.width / 2) - (menuWidth / 2);
                let top = rect.top - 58;
                if (left < 10) left = 10;
                if (left + menuWidth > window.innerWidth - 10) left = window.innerWidth - menuWidth - 10;
                if (top < 10) top = rect.bottom + 10;
                highlightMenu.style.left = left + 'px';
                highlightMenu.style.top = top + 'px';
                highlightMenu.classList.add('active');
            }
        }, 10);
    });

    document.addEventListener('touchend', () => {
        if (!isMobile()) return;
        setTimeout(() => {
            const selection = window.getSelection();
            const text = selection.toString().trim();
            if (text.length > 0 && text.length < 300) {
                selectedText = text;
                selectionRange = selection.getRangeAt(0).cloneRange();
                highlightMenu.classList.add('active');
            }
        }, 150);
    });

    document.addEventListener('mousedown', (e) => {
        if (!highlightMenu.contains(e.target)) highlightMenu.classList.remove('active');
    });

    document.querySelectorAll('.hm-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            const color = btn.getAttribute('data-color');
            if (action === 'highlight' && selectionRange) {
                try {
                    const mark = document.createElement('mark');
                    mark.className = 'highlight';
                    mark.style.background = color;
                    selectionRange.surroundContents(mark);
                    showToast('Text highlighted');
                } catch (err) { showToast('Cannot highlight selection'); }
            }
            else if (action === 'ai') { openPanel('ai'); setTimeout(() => sendAIMessage(`Explain: "${selectedText}"`), 400); }
            else if (action === 'dictionary') {
                openPanel('dictionary');
                panelTitle.textContent = 'Dictionary';
                panelBody.innerHTML = `<div class="dict-result"><div class="dict-word">${escapeHtml(selectedText)}</div><div class="dict-phonetic">/${selectedText.toLowerCase()}/ · noun</div><div class="dict-def"><strong>Definition:</strong> A habit or quality deeply ingrained in an individual's character.</div></div>`;
            }
            else if (action === 'google') window.open(`https://www.google.com/search?q=${encodeURIComponent(selectedText)}`, '_blank');
            else if (action === 'note') { const note = prompt(`Add note for: "${selectedText}"`); if (note) showToast('Note saved'); }
            highlightMenu.classList.remove('active');
            window.getSelection().removeAllRanges();
        });
    });

    // ===============================================
    // 4. PAGE NAVIGATION
    // ===============================================
    let currentPage = currentBook.currentPage || 147;
    const totalPages = currentBook.totalPages || 294;
    const pageCounter = document.getElementById('currentPageNum');
    const totalPagesEl = document.getElementById('totalPagesNum');
    const progress = document.getElementById('readingProgressMini');

    if (totalPagesEl) totalPagesEl.textContent = totalPages;
    if (pageCounter) pageCounter.textContent = currentPage;

    function updateProgress() {
        if (progress) progress.style.width = ((currentPage / totalPages) * 100) + '%';
        const idx = myBooks.findIndex(b => b.id === currentBook.id);
        if (idx >= 0) {
            myBooks[idx].currentPage = currentPage;
            myBooks[idx].progress = Math.round((currentPage / totalPages) * 100);
            localStorage.setItem('myBooks', JSON.stringify(myBooks));
        }
    }
    updateProgress();

    function updatePageNumbers() {
        // Update static page numbers shown on the two visible pages
        const leftNum = document.querySelector('.book-page-left .page-number');
        const rightNum = document.querySelector('.book-page-right .page-number');
        if (leftNum) leftNum.textContent = currentPage;
        if (rightNum) rightNum.textContent = currentPage + 1;
    }
    updatePageNumbers();

    function goNext() {
        if (currentPage < totalPages - 1) {
            currentPage += 2;
            if (pageCounter) pageCounter.textContent = currentPage;
            updatePageNumbers();
            updateProgress();
        }
    }
    function goPrev() {
        if (currentPage > 2) {
            currentPage -= 2;
            if (pageCounter) pageCounter.textContent = currentPage;
            updatePageNumbers();
            updateProgress();
        }
    }

    function jumpToPage(page) {
        if (!page || page < 1) page = 1;
        if (page > totalPages) page = totalPages;
        currentPage = page;
        if (pageCounter) pageCounter.textContent = currentPage;
        updatePageNumbers();
        updateProgress();
    }
    window.jumpToPage = jumpToPage;

    document.getElementById('nextPageBtn')?.addEventListener('click', goNext);
    document.getElementById('prevPageBtn')?.addEventListener('click', goPrev);

    document.addEventListener('keydown', (e) => {
        // Ignore shortcuts while typing in inputs
        const tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;

        if (e.key === 'ArrowRight') goNext();
        if (e.key === 'ArrowLeft') goPrev();
        if (e.key === 'Escape') closePanel();
    });

    let startX = 0;
    const reader = document.getElementById('readerArea');
    if (reader) {
        reader.addEventListener('touchstart', (e) => { startX = e.changedTouches[0].screenX; }, { passive: true });
        reader.addEventListener('touchend', (e) => {
            const diff = startX - e.changedTouches[0].screenX;
            if (Math.abs(diff) > 60) { if (diff > 0) goNext(); else goPrev(); }
        }, { passive: true });
    }

    // ===============================================
    // 5. SETTINGS
    // ===============================================
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsPanel = document.getElementById('settingsPanel');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', (e) => { e.stopPropagation(); settingsPanel.classList.toggle('open'); });
    }
    document.addEventListener('click', (e) => {
        if (settingsPanel && !settingsPanel.contains(e.target) && e.target !== settingsBtn) settingsPanel.classList.remove('open');
    });

    const fSlider = document.getElementById('fontSizeSlider');
    const fValue = document.getElementById('fontSizeValue');
    if (fSlider) fSlider.addEventListener('input', (e) => {
        document.documentElement.style.setProperty('--page-font-size', e.target.value + 'px');
        if (fValue) fValue.textContent = e.target.value + 'px';
    });

    const lSlider = document.getElementById('lineHeightSlider');
    const lValue = document.getElementById('lineHeightValue');
    if (lSlider) lSlider.addEventListener('input', (e) => {
        document.documentElement.style.setProperty('--page-line-height', e.target.value);
        if (lValue) lValue.textContent = e.target.value;
    });

    document.querySelectorAll('.theme-swatch').forEach(sw => {
        sw.addEventListener('click', () => {
            document.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
            sw.classList.add('active');
            document.documentElement.style.setProperty('--page-bg', sw.getAttribute('data-bg'));
            document.documentElement.style.setProperty('--page-text', sw.getAttribute('data-text'));
        });
    });

    // ===============================================
    // 6. TOAST & BOOKMARK
    // ===============================================
    function showToast(msg) {
        const toast = document.getElementById('wsToast');
        if (!toast) return;
        toast.innerHTML = `<i class="bi bi-check-circle-fill"></i> ${msg}`;
        toast.classList.add('show');
        clearTimeout(window._tt);
        window._tt = setTimeout(() => toast.classList.remove('show'), 2500);
    }

    const bookmarkBtn = document.getElementById('bookmarkBtn');
    if (bookmarkBtn) {
        bookmarkBtn.addEventListener('click', () => {
            bookmarkBtn.classList.toggle('active');
            bookmarkBtn.innerHTML = bookmarkBtn.classList.contains('active') ? '<i class="bi bi-bookmark-fill"></i>' : '<i class="bi bi-bookmark"></i>';
            showToast(bookmarkBtn.classList.contains('active') ? 'Page bookmarked' : 'Bookmark removed');
        });
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }

    // ===============================================
    // 7. IN-BOOK SEARCH
    // ===============================================
    const searchBtn = document.getElementById('searchBtn');
    const searchOverlay = document.getElementById('searchOverlay');
    const searchInput = document.getElementById('wsSearchInput');
    const searchClear = document.getElementById('wsSearchClear');
    const searchClose = document.getElementById('wsSearchClose');
    const searchSummary = document.getElementById('wsSearchSummary');
    const searchResults = document.getElementById('wsSearchResults');

    // Snapshot of original page HTML so we can clear highlights between searches
    const originalPageHtml = new Map();
    document.querySelectorAll('.page-content').forEach(pc => {
        const pageEl = pc.closest('.book-page');
        const key = pageEl ? (pageEl.dataset.page || pageEl.className) : Math.random();
        originalPageHtml.set(pc, pc.innerHTML);
    });

    let activeResultIndex = -1;
    let currentResults = [];

    function clearSearchHighlights() {
        document.querySelectorAll('mark.ws-search-match').forEach(m => {
            const parent = m.parentNode;
            if (!parent) return;
            // Replace mark with its text content
            const text = document.createTextNode(m.textContent);
            parent.replaceChild(text, m);
            // If it left the surrounding span, we don't remove it — page content stays intact
        });
        // Normalize to merge adjacent text nodes
        document.querySelectorAll('.page-content').forEach(pc => {
            if (pc.normalize) pc.normalize();
        });
    }

    function highlightInPage(pageContentEl, term) {
        if (!term) return 0;
        const lowerTerm = term.toLowerCase();
        let count = 0;
        const walker = document.createTreeWalker(pageContentEl, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                // Skip if inside a script/style/mark already
                const p = node.parentNode;
                if (!p) return NodeFilter.FILTER_REJECT;
                if (p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') return NodeFilter.FILTER_REJECT;
                if (p.nodeName === 'MARK' && p.classList && p.classList.contains('ws-search-match')) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        const textNodes = [];
        let n;
        while ((n = walker.nextNode())) textNodes.push(n);

        textNodes.forEach(node => {
            const text = node.nodeValue;
            const lower = text.toLowerCase();
            let idx = lower.indexOf(lowerTerm);
            if (idx === -1) return;

            const frag = document.createDocumentFragment();
            let lastIndex = 0;
            while (idx !== -1) {
                if (idx > lastIndex) frag.appendChild(document.createTextNode(text.slice(lastIndex, idx)));
                const mark = document.createElement('mark');
                mark.className = 'ws-search-match';
                mark.textContent = text.slice(idx, idx + term.length);
                frag.appendChild(mark);
                count++;
                lastIndex = idx + term.length;
                idx = lower.indexOf(lowerTerm, lastIndex);
            }
            if (lastIndex < text.length) frag.appendChild(document.createTextNode(text.slice(lastIndex)));
            node.parentNode.replaceChild(frag, node);
        });
        return count;
    }

    function runSearch(term) {
        clearSearchHighlights();
        const q = (term || '').trim();
        searchResults.innerHTML = '';
        activeResultIndex = -1;
        currentResults = [];

        if (!q) {
            searchSummary.textContent = 'Type to search the book';
            return;
        }

        // Check if query is a page number
        const pageMatch = /^(\d+)$/.exec(q);
        const isPageQuery = !!pageMatch;

        const pages = [];
        document.querySelectorAll('.page-content').forEach(pc => {
            const pageEl = pc.closest('.book-page');
            const pageNum = pageEl ? parseInt(pageEl.dataset.page, 10) : 0;
            pages.push({ el: pc, page: pageNum });
        });

        if (isPageQuery) {
            const targetPage = parseInt(pageMatch[1], 10);
            const found = pages.find(p => p.page === targetPage);
            if (found) {
                currentResults.push({ type: 'page', page: targetPage, el: found.el });
                searchSummary.innerHTML = `<strong>1</strong> page · go to page ${targetPage}`;
                renderSearchResults(q, true);
            } else {
                searchSummary.innerHTML = `No page <strong>${targetPage}</strong> in this book`;
                renderNoResults(q);
            }
            return;
        }

        // Text search
        pages.forEach(({ el, page }) => {
            const pageText = el.textContent || '';
            if (pageText.toLowerCase().includes(q.toLowerCase())) {
                const count = highlightInPage(el, q);
                if (count > 0) {
                    // Store a result per page (with first occurrence context)
                    currentResults.push({ type: 'text', page, el, count, term: q });
                }
            }
        });

        if (currentResults.length === 0) {
            searchSummary.innerHTML = `No results for "<strong>${escapeHtml(q)}</strong>"`;
            renderNoResults(q);
            return;
        }

        const totalMatches = currentResults.reduce((s, r) => s + r.count, 0);
        searchSummary.innerHTML = `<strong>${totalMatches}</strong> match${totalMatches !== 1 ? 'es' : ''} on <strong>${currentResults.length}</strong> page${currentResults.length !== 1 ? 's' : ''}`;
        renderSearchResults(q, false);
    }

    function renderSearchResults(q, isPageQuery) {
        searchResults.innerHTML = '';
        if (currentResults.length === 0) return;

        currentResults.forEach((r, i) => {
            const item = document.createElement('div');
            item.className = 'ws-search-result';
            item.dataset.index = i;

            if (r.type === 'page') {
                item.innerHTML = `
                    <div class="ws-search-result-page">
                        <strong>${r.page}</strong>
                        pg
                    </div>
                    <div class="ws-search-result-text">
                        <p>Go to page <strong>${r.page}</strong></p>
                        <small>Jump directly to this page</small>
                    </div>
                `;
            } else {
                // Build a snippet from the page text around the first match
                const pageText = (r.el.textContent || '').replace(/\s+/g, ' ').trim();
                const lower = pageText.toLowerCase();
                const idx = lower.indexOf(q.toLowerCase());
                const start = Math.max(0, idx - 32);
                const end = Math.min(pageText.length, idx + q.length + 32);
                let before = pageText.slice(start, idx);
                let after = pageText.slice(idx + q.length, end);
                let snippet = (start > 0 ? '…' : '') + before + '<mark>' + pageText.slice(idx, idx + q.length) + '</mark>' + after + (end < pageText.length ? '…' : '');
                item.innerHTML = `
                    <div class="ws-search-result-page">
                        <strong>${r.page}</strong>
                        pg
                    </div>
                    <div class="ws-search-result-text">
                        <p>${snippet}</p>
                        <small>${r.count} match${r.count !== 1 ? 'es' : ''} on this page</small>
                    </div>
                `;
            }

            item.addEventListener('click', () => {
                jumpToResult(i);
            });

            searchResults.appendChild(item);
        });
    }

    function renderNoResults(q) {
        searchResults.innerHTML = `
            <div class="ws-search-empty">
                <i class="bi bi-search"></i>
                <p>No matches for "<strong>${escapeHtml(q)}</strong>"</p>
                <small>Try a different word or phrase.</small>
            </div>
        `;
    }

    function jumpToResult(index) {
        if (index < 0 || index >= currentResults.length) return;
        const r = currentResults[index];

        // Mark result active in list
        searchResults.querySelectorAll('.ws-search-result').forEach((el, i) => {
            el.classList.toggle('active', i === index);
        });

        // Make the matching mark current and scroll to it
        document.querySelectorAll('mark.ws-search-match.current').forEach(m => m.classList.remove('current'));

        // Find the first highlight mark in the target page
        const pageEl = r.el.closest('.book-page');
        if (pageEl) {
            const mark = pageEl.querySelector('mark.ws-search-match');
            if (mark) {
                mark.classList.add('current');
                // Wait a frame so highlight renders before scroll
                requestAnimationFrame(() => {
                    mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
                });
            }
        }

        // Jump page counter (and update displayed page numbers)
        jumpToPage(r.page);

        // Close modal after a tiny delay so user sees the jump
        setTimeout(() => {
            closeSearch();
            showToast(r.type === 'page' ? `Jumped to page ${r.page}` : `Found on page ${r.page}`);
        }, 200);
    }

    function openSearch() {
        searchOverlay.classList.add('active');
        setTimeout(() => {
            searchInput.focus();
            if (searchInput.value) runSearch(searchInput.value);
        }, 100);
    }
    function closeSearch() {
        searchOverlay.classList.remove('active');
        searchInput.blur();
    }

    if (searchBtn) searchBtn.addEventListener('click', openSearch);
    if (searchClose) searchClose.addEventListener('click', closeSearch);
    searchOverlay.addEventListener('click', (e) => {
        if (e.target === searchOverlay) closeSearch();
    });

    let searchDebounce;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => runSearch(e.target.value), 180);
    });

    searchClear.addEventListener('click', () => {
        searchInput.value = '';
        runSearch('');
        searchInput.focus();
    });

    // Keyboard nav inside search
    document.addEventListener('keydown', (e) => {
        if (!searchOverlay.classList.contains('active')) {
            // Global shortcut: Ctrl/Cmd + F opens search
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
                e.preventDefault();
                openSearch();
            }
            return;
        }

        // Inside search modal
        if (e.key === 'Escape') {
            e.preventDefault();
            closeSearch();
        }
        else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!currentResults.length) return;
            activeResultIndex = (activeResultIndex + 1) % currentResults.length;
            highlightResultRow(activeResultIndex);
            scrollResultRowIntoView(activeResultIndex);
        }
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!currentResults.length) return;
            activeResultIndex = (activeResultIndex - 1 + currentResults.length) % currentResults.length;
            highlightResultRow(activeResultIndex);
            scrollResultRowIntoView(activeResultIndex);
        }
        else if (e.key === 'Enter') {
            e.preventDefault();
            if (activeResultIndex >= 0 && currentResults[activeResultIndex]) {
                jumpToResult(activeResultIndex);
            } else if (currentResults.length > 0) {
                jumpToResult(0);
            }
        }
    });

    function highlightResultRow(index) {
        searchResults.querySelectorAll('.ws-search-result').forEach((el, i) => {
            el.classList.toggle('active', i === index);
        });
    }
    function scrollResultRowIntoView(index) {
        const row = searchResults.querySelectorAll('.ws-search-result')[index];
        if (row) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    // Mobile quick "open search" from topbar works the same way since searchBtn is in the topbar
});