document.addEventListener('DOMContentLoaded', () => {

    // =======================================================
    // Translation helper — safe fallback if i18n.js isn't loaded
    // =======================================================
    const t = (key, fallback) => {
        if (window.ZU_I18N && typeof ZU_I18N.t === 'function') {
            const val = ZU_I18N.t(key);
            return (val && val !== key) ? val : (fallback || '');
        }
        return fallback || '';
    };

    // =======================================================
    // 0. AUTH STATUS
    // =======================================================
    function isSignedIn() {
        return !!(localStorage.getItem('zu_user')
            || localStorage.getItem('userLoggedIn')
            || sessionStorage.getItem('isLoggedIn'));
    }

    // =======================================================
    // 1. SCROLL REVEAL
    // =======================================================
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    revealElements.forEach(el => revealObserver.observe(el));

    // =======================================================
    // 2. LIVE SEARCH FILTER
    // =======================================================
    const searchInput = document.getElementById('categorySearch');
    const categoryCards = document.querySelectorAll('.category-card');
    const emptyState = document.getElementById('emptyState');
    const emptyClearBtn = document.getElementById('emptyClearBtn');

    function filterCategories() {
        const query = (searchInput.value || '').toLowerCase().trim();
        let visibleCount = 0;

        categoryCards.forEach(card => {
            // Match against canonical data-name AND current visible text (works in either language)
            const nameAttr = (card.getAttribute('data-name') || '').toLowerCase();
            const titleEl = card.querySelector('h3');
            const titleText = titleEl ? titleEl.textContent.toLowerCase() : '';
            const descEl = card.querySelector('p');
            const descText = descEl ? descEl.textContent.toLowerCase() : '';

            const haystack = `${nameAttr} ${titleText} ${descText}`;

            if (!query || haystack.includes(query)) {
                card.style.display = 'block';
                if (query) card.style.animation = 'fadeUp 0.4s ease forwards';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        if (visibleCount === 0) {
            emptyState.classList.add('active');
        } else {
            emptyState.classList.remove('active');
        }
    }

    if (searchInput) searchInput.addEventListener('input', filterCategories);

    if (emptyClearBtn) {
        emptyClearBtn.addEventListener('click', () => {
            searchInput.value = '';
            filterCategories();
            searchInput.focus();
        });
    }

    // =======================================================
    // 3. 3D TILT EFFECT
    // =======================================================
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            card.style.transition = 'transform 0.5s ease';
        });
        card.addEventListener('mouseenter', () => {
            card.style.transition = 'none';
        });
    });

    // =======================================================
    // 4. SIGN-IN REQUIRED MODAL
    // =======================================================
    const lockModal = document.getElementById('lockModal');
    const lockModalClose = document.getElementById('lockModalClose');
    const lockModalCategory = document.getElementById('lockModalCategory');
    const lockModalCategoryIcon = document.getElementById('lockModalCategoryIcon');
    const lockModalCategoryName = document.getElementById('lockModalCategoryName');
    const lockModalCategoryCount = document.getElementById('lockModalCategoryCount');
    const lockModalDesc = document.getElementById('lockModalDesc');

    function openLockModal(card) {
        const nameAttr = card.getAttribute('data-name') || '';
        const titleEl = card.querySelector('h3');
        const categoryName = titleEl ? titleEl.textContent.trim() : nameAttr;

        // Book count text: re-read count number + translated "Books" word
        const countNumEl = card.querySelector('.book-count');
        let countText = '';
        if (countNumEl) {
            // Extract just the number from the original text
            const numMatch = countNumEl.textContent.match(/([\d,]+)/);
            const num = numMatch ? numMatch[1] : '0';
            const booksWord = t('categories.bookCount', 'Books');
            countText = `${num} ${booksWord}`;
        }

        const iconEl = card.querySelector('.card-icon i');
        const iconClass = iconEl ? iconEl.className : 'bi bi-grid';

        lockModalCategoryName.textContent = categoryName;
        lockModalCategoryCount.textContent = countText;
        lockModalCategoryIcon.innerHTML = `<i class="${iconClass}"></i>`;

        // Dynamic translated description with {name} replaced
        if (window.ZU_I18N) {
            lockModalDesc.textContent = ZU_I18N.t('categories.lockDescCategory', { name: categoryName });
        } else {
            lockModalDesc.textContent = `Sign in to your Zanzibar University account to browse all books in the "${categoryName}" category.`;
        }

        lockModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLockModal() {
        lockModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (lockModalClose) lockModalClose.addEventListener('click', closeLockModal);
    if (lockModal) {
        lockModal.addEventListener('click', (e) => {
            if (e.target === lockModal) closeLockModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lockModal.classList.contains('active')) {
            closeLockModal();
        }
    });

    // =======================================================
    // 5. CATEGORY CARD CLICK → SIGN IN REQUIRED
    // =======================================================
    categoryCards.forEach(card => {
        card.addEventListener('click', (e) => {
            e.preventDefault();

            if (isSignedIn()) {
                const name = card.getAttribute('data-name') || '';
                window.location.href = `explore.html?category=${encodeURIComponent(name)}`;
                return;
            }

            openLockModal(card);
        });
    });

    // =======================================================
    // 6. RE-RUN FILTER ON LANGUAGE CHANGE
    // =======================================================
    document.addEventListener('zu:langchange', () => {
        if (searchInput && searchInput.value.trim()) {
            filterCategories();
        }
    });

});