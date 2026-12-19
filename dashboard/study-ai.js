document.addEventListener('DOMContentLoaded', () => {
    
    // ===============================================
    // 1. CLOCK & SIDEBAR
    // ===============================================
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

    // ===============================================
    // 2. LOAD BOOKS FROM USER'S LIBRARY
    // ===============================================
    const docList = document.getElementById('docList');
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadArea');
    const browseBtn = document.getElementById('browseBtn');
    const chatBody = document.getElementById('chatBody');
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const chips = document.querySelectorAll('.chip');
    const clearChatBtn = document.getElementById('clearChat');
    const currentBookStatus = document.getElementById('currentBookStatus');

    // Demo fallback books if user has no books in My Books yet
    const demoBooks = [
        { id: 1, title: 'Atomic Habits', author: 'James Clear', format: 'EPUB', cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=100&q=80' },
        { id: 3, title: 'The Psychology of Money', author: 'Morgan Housel', format: 'EPUB', cover: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&w=100&q=80' },
        { id: 4, title: 'Deep Work', author: 'Cal Newport', format: 'Audiobook', cover: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=100&q=80' }
    ];

    // Load books from localStorage (from My Books / Explore)
    let myBooks = JSON.parse(localStorage.getItem('myBooks') || '[]');
    
    // If user has no books, use demo data
    const booksToShow = myBooks.length > 0 ? myBooks : demoBooks;
    
    // Normalize each book to have consistent fields
    const studyMaterials = booksToShow.map(b => ({
        id: b.id,
        title: b.title,
        author: b.author,
        format: b.format || 'EPUB',
        cover: b.cover || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=100&q=80',
        source: 'library'
    }));

    // Track which book is currently loaded
    let currentBook = studyMaterials[0];
    let uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');

    // ===============================================
    // 3. RENDER DOCUMENT LIST
    // ===============================================
    function getIconForFormat(format) {
        const f = (format || '').toLowerCase();
        if (f.includes('pdf')) return { cls: 'icon-pdf', icon: 'bi-file-earmark-pdf' };
        if (f.includes('audio')) return { cls: 'icon-audio', icon: 'bi-headphones' };
        if (f.includes('epub')) return { cls: 'icon-ebook', icon: 'bi-file-earmark-text' };
        return { cls: 'icon-ebook', icon: 'bi-file-earmark-text' };
    }

    function renderDocList() {
        if (!docList) return;
        
        let html = '';
        
        // Library books
        if (studyMaterials.length === 0) {
            html += `<div class="doc-empty-state"><i class="bi bi-journal-x"></i>No books in your library yet.<br>Borrow a book from Explore or upload a file.</div>`;
        } else {
            html += studyMaterials.map((book, idx) => {
                const { cls, icon } = getIconForFormat(book.format);
                return `
                    <div class="doc-item ${idx === 0 ? 'active' : ''}" data-book-id="${book.id}" data-source="library">
                        <div class="doc-icon ${cls}"><i class="bi ${icon}"></i></div>
                        <div class="doc-info">
                            <h4>${book.title}</h4>
                            <p>By ${book.author} · ${book.format}</p>
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        // Uploaded files
        if (uploadedFiles.length > 0) {
            html += `<div style="padding: 8px 4px; font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Your Uploads</div>`;
            html += uploadedFiles.map(file => `
                <div class="doc-item" data-book-id="${file.id}" data-source="upload">
                    <div class="doc-icon icon-uploaded"><i class="bi bi-file-earmark-check"></i></div>
                    <div class="doc-info">
                        <h4>${file.name}</h4>
                        <p>Uploaded · ${file.size}</p>
                    </div>
                </div>
            `).join('');
        }

        docList.innerHTML = html;
        attachDocListeners();
    }

    function attachDocListeners() {
        const docItems = docList.querySelectorAll('.doc-item');
        docItems.forEach(doc => {
            doc.addEventListener('click', () => {
                docItems.forEach(d => d.classList.remove('active'));
                doc.classList.add('active');
                
                const id = doc.getAttribute('data-book-id');
                const source = doc.getAttribute('data-source');
                const title = doc.querySelector('h4').textContent;
                
                if (source === 'library') {
                    currentBook = studyMaterials.find(b => String(b.id) === String(id));
                } else {
                    currentBook = uploadedFiles.find(f => String(f.id) === String(id));
                }
                
                if (currentBookStatus) {
                    currentBookStatus.textContent = `Reading: ${title}`;
                }
                
                chatBody.innerHTML = '';
                addMessage('ai', `Great! I've loaded <strong>${title}</strong>. What would you like to study? You can ask me to summarize chapters, explain concepts, generate quizzes, or test your knowledge.`);
            });
        });
    }

    // ===============================================
    // 4. FILE UPLOAD
    // ===============================================
    if (browseBtn) {
        browseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.click();
        });
    }
    if (uploadArea) {
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });
    }

    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            // Show uploading state
            uploadArea.classList.add('uploading');
            const originalHTML = uploadArea.innerHTML;
            uploadArea.innerHTML = `
                <i class="bi bi-hourglass-split" style="font-size:32px; color:var(--primary-green); animation: spin 1s linear infinite;"></i>
                <p style="color:var(--primary-green); font-weight:600;">Processing "${file.name}"...</p>
            `;
            
            // Simulate processing delay
            setTimeout(() => {
                // Create uploaded file record
                const uploadedFile = {
                    id: 'upload-' + Date.now(),
                    name: file.name,
                    size: formatFileSize(file.size),
                    type: file.type,
                    uploadedAt: new Date().toISOString()
                };
                
                uploadedFiles.push(uploadedFile);
                localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles));
                
                // Reset upload area
                uploadArea.classList.remove('uploading');
                uploadArea.innerHTML = originalHTML;
                
                // Re-render document list
                renderDocList();
                
                // Select the uploaded file
                setTimeout(() => {
                    const newDoc = docList.querySelector(`[data-book-id="${uploadedFile.id}"]`);
                    if (newDoc) newDoc.click();
                }, 200);
                
                // Reset file input
                fileInput.value = '';
            }, 1500);
        });
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    // ===============================================
    // 5. CHAT LOGIC
    // ===============================================
    function addMessage(type, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message msg-${type}`;
        
        if (type === 'ai') {
            msgDiv.innerHTML = `
                <div style="width:36px;height:36px;border-radius:50%;background:var(--primary-green);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    <i class="bi bi-robot"></i>
                </div>
                <div class="msg-bubble">${text}</div>
            `;
        } else {
            msgDiv.innerHTML = `<div class="msg-bubble">${text}</div>`;
        }

        chatBody.appendChild(msgDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    function showTyping() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message msg-ai typing-indicator';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div style="width:36px;height:36px;border-radius:50%;background:var(--primary-green);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                <i class="bi bi-robot"></i>
            </div>
            <div class="msg-bubble">
                <div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>
            </div>
        `;
        chatBody.appendChild(typingDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    function removeTyping() {
        const typing = document.getElementById('typingIndicator');
        if (typing) typing.remove();
    }

    function generateAIResponse(userText) {
        const lower = userText.toLowerCase();
        const bookTitle = currentBook?.title || 'this book';
        
        if (lower.includes('summarize') || lower.includes('summary')) {
            return `Based on <strong>${bookTitle}</strong>, here is a summary: The author explores how consistent small actions compound into massive results over time. Key chapters focus on building identity-based habits, using the 2-minute rule, and designing environments that make good habits obvious and bad habits invisible.`;
        }
        if (lower.includes('quiz') || lower.includes('test')) {
            return `Here is a quiz based on <strong>${bookTitle}</strong>:<br><br><strong>Q1.</strong> What is the "2-Minute Rule" and why does it work?<br><br><strong>Q2.</strong> How do habits shape identity?<br><br><strong>Q3.</strong> What's the difference between outcome-based and identity-based habits?<br><br>Would you like me to provide the answers?`;
        }
        if (lower.includes('explain') || lower.includes('what is') || lower.includes('define')) {
            return `Great question about <strong>${bookTitle}</strong>! The key concept here is that <em>habits are the compound interest of self-improvement</em>. Instead of focusing on achieving a specific goal, the author argues you should focus on building the systems that make success inevitable.`;
        }
        if (lower.includes('hello') || lower.includes('hi')) {
            return `Hi there! I've read <strong>${bookTitle}</strong>. What chapter or concept are we diving into today?`;
        }
        
        return `That's an interesting question about <strong>${bookTitle}</strong>! Based on the text, the author emphasizes focusing on systems rather than goals. Would you like me to expand on that idea or explain a specific chapter?`;
    }

    function handleUserMessage(text) {
        if (!text.trim()) return;
        addMessage('user', text);
        chatInput.value = '';
        showTyping();
        setTimeout(() => {
            removeTyping();
            addMessage('ai', generateAIResponse(text));
        }, 1500);
    }

    if (sendBtn) sendBtn.addEventListener('click', () => handleUserMessage(chatInput.value));
    if (chatInput) chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleUserMessage(chatInput.value); });

    chips.forEach(chip => {
        chip.addEventListener('click', () => handleUserMessage(chip.textContent));
    });

    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', () => {
            chatBody.innerHTML = '';
            addMessage('ai', `Chat cleared. I'm still connected to <strong>${currentBook?.title || 'your book'}</strong>. Ready for a new question!`);
        });
    }

    // ===============================================
    // 6. INITIALIZE
    // ===============================================
    renderDocList();
    
    // Initial greeting
    setTimeout(() => {
        if (currentBook) {
            addMessage('ai', `Hello John! 👋 I've analyzed <strong>${currentBook.title}</strong>${currentBook.author ? ` by ${currentBook.author}` : ''}. What would you like to know? You can ask me to summarize a chapter, explain a concept, or generate a quiz.`);
            if (currentBookStatus) {
                currentBookStatus.textContent = `Reading: ${currentBook.title}`;
            }
        }
    }, 500);

    // Add spin animation for the upload loading state
    const style = document.createElement('style');
    style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
    document.head.appendChild(style);

});