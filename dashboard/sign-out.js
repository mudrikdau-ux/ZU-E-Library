document.addEventListener('DOMContentLoaded', () => {
    
    const confirmStage = document.getElementById('confirmStage');
    const bookStage = document.getElementById('bookStage');
    const bookShadow = document.getElementById('bookShadow');
    const message = document.getElementById('signoutMessage');
    const cancelBtn = document.getElementById('cancelSignOutBtn');
    const confirmBtn = document.getElementById('confirmSignOutBtn');
    
    // ===============================================
    // 1. CANCEL BUTTON — return to dashboard
    // ===============================================
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
    }
    
    // ===============================================
    // 2. CONFIRM BUTTON — play the closing animation
    // ===============================================
    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            // Disable button to prevent double-click
            confirmBtn.disabled = true;
            confirmBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Signing out...';
            
            // Hide the confirmation card
            confirmStage.classList.add('hidden');
            
            // Show the book stage
            setTimeout(() => {
                bookStage.style.display = '';
                bookShadow.style.display = '';
            }, 400);
            
            // Timeline:
            // 0.4s - Book appears
            // 1.0s - Cover starts closing (CSS animation starts automatically)
            // 4.0s - Cover fully closed (CSS animation ends)
            // 4.5s - Shadow grows
            // 5.0s - Book fades away
            // 6.0s - Message appears
            
            setTimeout(() => {
                bookShadow.classList.add('active');
            }, 4500);
            
            setTimeout(() => {
                bookStage.classList.add('fade-away');
            }, 5000);
            
            setTimeout(() => {
                message.classList.add('active');
            }, 6000);
        });
    }
    
    // ===============================================
    // 3. KEYBOARD SUPPORT
    // ===============================================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            // Escape = cancel
            window.location.href = 'index.html';
        }
        if (e.key === 'Enter' && document.activeElement === confirmBtn) {
            confirmBtn.click();
        }
    });
    
});