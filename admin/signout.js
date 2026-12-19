document.addEventListener('DOMContentLoaded', () => {

    // ===============================================
    // 1. LOAD SAVED ADMIN INFO (name + avatar)
    // ===============================================
    const nameEl = document.getElementById('signoutName');
    const avatarEl = document.getElementById('signoutAvatar');

    const savedName = localStorage.getItem('adminName');
    const savedAvatar = localStorage.getItem('adminAvatar');

    if (savedName && nameEl) nameEl.textContent = savedName;
    if (savedAvatar && avatarEl) avatarEl.src = savedAvatar;

    // ===============================================
    // 2. CONFIRM SIGN OUT
    // ===============================================
    const confirmBtn = document.getElementById('confirmSignOutBtn');

    confirmBtn.addEventListener('click', () => {
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = '<span class="spinner"></span> Signing out...';

        // Clear all admin session data
        try {
            localStorage.removeItem('adminTheme');
            localStorage.removeItem('adminAvatar');
            localStorage.removeItem('adminName');
            localStorage.removeItem('adminEmail');
            localStorage.removeItem('adminSidebarCollapsed');
            // Remove any other admin keys
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith('adminPref_')) localStorage.removeItem(key);
            });
        } catch (err) { /* ignore */ }

        // Brief delay for the spinner, then redirect
        setTimeout(() => {
            window.location.href = '../auth/signin.html';
        }, 900);
    });

});