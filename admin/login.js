document.addEventListener('DOMContentLoaded', () => {
    
    // --- STATE ---
    let generatedOTP = '';
    let otpTimer = null;
    let timeLeft = 120;
    
    // --- ELEMENTS ---
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const step1Indicator = document.getElementById('step1Indicator');
    const step2Indicator = document.getElementById('step2Indicator');
    const stepLineFill = document.getElementById('stepLineFill');
    const credentialsForm = document.getElementById('credentialsForm');
    const otpForm = document.getElementById('otpForm');
    const sendOtpBtn = document.getElementById('sendOtpBtn');
    const verifyOtpBtn = document.getElementById('verifyOtpBtn');
    const emailInput = document.getElementById('adminEmail');
    const pwInput = document.getElementById('adminPassword');
    const emailGroup = document.getElementById('emailGroup');
    const passwordGroup = document.getElementById('passwordGroup');
    const togglePw = document.getElementById('togglePw');
    const otpEmailDisplay = document.getElementById('otpEmailDisplay');
    const timerDisplay = document.getElementById('timerDisplay');
    const resendBtn = document.getElementById('resendBtn');
    const backBtn = document.getElementById('backToStep1');
    const otpBoxes = document.querySelectorAll('.otp-box');
    const devToast = document.getElementById('devToast');
    const devOtpCode = document.getElementById('devOtpCode');
    const devEmail = document.getElementById('devEmail');
    const closeDevToast = document.getElementById('closeDevToast');
    const successOverlay = document.getElementById('successOverlay');
    const loaderBar = document.getElementById('loaderBar');
    
    // INPUT VALIDATION
    emailInput.addEventListener('input', (e) => {
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value);
        emailGroup.classList.toggle('valid', isValid);
        emailGroup.classList.remove('error');
    });
    emailInput.addEventListener('blur', () => {
        if (emailInput.value && !emailGroup.classList.contains('valid')) emailGroup.classList.add('error');
    });
    pwInput.addEventListener('input', (e) => {
        const isValid = e.target.value.length >= 6;
        passwordGroup.classList.toggle('valid', isValid);
        passwordGroup.classList.remove('error');
    });
    
    // PASSWORD TOGGLE
    togglePw.addEventListener('click', () => {
        const isPassword = pwInput.type === 'password';
        pwInput.type = isPassword ? 'text' : 'password';
        togglePw.innerHTML = `<i class="bi bi-eye${isPassword ? '-slash' : ''}"></i>`;
        togglePw.classList.add('spin');
        setTimeout(() => togglePw.classList.remove('spin'), 400);
    });
    
    // STEP 1: SEND OTP
    credentialsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!emailGroup.classList.contains('valid') || !passwordGroup.classList.contains('valid')) {
            if (!emailGroup.classList.contains('valid')) emailGroup.classList.add('error');
            if (!passwordGroup.classList.contains('valid')) passwordGroup.classList.add('error');
            return;
        }
        sendOtpBtn.classList.add('loading');
        sendOtpBtn.disabled = true;
        
        setTimeout(() => {
            generatedOTP = String(Math.floor(100000 + Math.random() * 900000));
            otpEmailDisplay.textContent = emailInput.value;
            devEmail.textContent = emailInput.value;
            devOtpCode.textContent = generatedOTP;
            devToast.classList.add('active');
            sendOtpBtn.classList.remove('loading');
            sendOtpBtn.disabled = false;
            goToStep2();
            startTimer();
        }, 1800);
    });
    
    // STEP 2: VERIFY OTP
    otpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const enteredOTP = Array.from(otpBoxes).map(b => b.value).join('');
        if (enteredOTP.length !== 6) { shakeOtpBoxes(); return; }
        
        if (enteredOTP !== generatedOTP) {
            shakeOtpBoxes();
            verifyOtpBtn.querySelector('.btn-text').innerHTML = '<i class="bi bi-x-circle-fill"></i> Invalid Code';
            verifyOtpBtn.style.background = '#ef4444';
            setTimeout(() => {
                verifyOtpBtn.querySelector('.btn-text').innerHTML = '<i class="bi bi-shield-lock-fill"></i> Verify & Enter Dashboard';
                verifyOtpBtn.style.background = '';
                otpBoxes.forEach(b => { b.value = ''; b.classList.remove('filled'); });
                otpBoxes[0].focus();
            }, 1500);
            return;
        }
        
        verifyOtpBtn.classList.add('loading');
        verifyOtpBtn.disabled = true;
        clearInterval(otpTimer);
        step2Indicator.classList.add('completed');
        stepLineFill.classList.add('completed');
        
        setTimeout(() => { showSuccessAndRedirect(); }, 800);
    });
    
    // OTP BOX HANDLING
    otpBoxes.forEach((box, index) => {
        box.addEventListener('input', (e) => {
            const value = e.target.value.replace(/[^0-9]/g, '');
            e.target.value = value;
            if (value) {
                box.classList.add('filled');
                if (index < otpBoxes.length - 1) otpBoxes[index + 1].focus();
            } else {
                box.classList.remove('filled');
            }
        });
        box.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && !box.value && index > 0) otpBoxes[index - 1].focus();
        });
        box.addEventListener('paste', (e) => {
            e.preventDefault();
            const pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/[^0-9]/g, '').slice(0, 6);
            if (pasted.length === 6) {
                otpBoxes.forEach((b, i) => { b.value = pasted[i]; b.classList.add('filled'); });
                otpBoxes[5].focus();
            }
        });
    });
    
    // TIMER
    function startTimer() {
        timeLeft = 120;
        if (otpTimer) clearInterval(otpTimer);
        updateTimerDisplay();
        otpTimer = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            if (timeLeft <= 0) {
                clearInterval(otpTimer);
                timerDisplay.textContent = 'Expired';
                timerDisplay.style.color = '#ef4444';
                verifyOtpBtn.disabled = true;
            }
        }, 1000);
    }
    function updateTimerDisplay() {
        const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
        const secs = String(timeLeft % 60).padStart(2, '0');
        timerDisplay.textContent = `${mins}:${secs}`;
    }
    
    // NAVIGATION
    function goToStep2() {
        step1.classList.remove('active');
        step2.classList.add('active');
        step1Indicator.classList.remove('active');
        step1Indicator.classList.add('completed');
        step2Indicator.classList.add('active');
        stepLineFill.classList.add('completed');
        otpBoxes.forEach(b => { b.value = ''; b.classList.remove('filled'); });
        setTimeout(() => otpBoxes[0].focus(), 500);
    }
    backBtn.addEventListener('click', () => {
        step2.classList.remove('active');
        step1.classList.add('active');
        step2Indicator.classList.remove('active');
        step1Indicator.classList.remove('completed');
        step1Indicator.classList.add('active');
        stepLineFill.classList.remove('completed');
        clearInterval(otpTimer);
        devToast.classList.remove('active');
        verifyOtpBtn.disabled = false;
        timerDisplay.style.color = '';
    });
    
    // RESEND
    resendBtn.addEventListener('click', () => {
        generatedOTP = String(Math.floor(100000 + Math.random() * 900000));
        devOtpCode.textContent = generatedOTP;
        devToast.classList.add('active');
        startTimer();
        verifyOtpBtn.disabled = false;
        timerDisplay.style.color = '';
        resendBtn.textContent = 'Code Sent!';
        resendBtn.disabled = true;
        setTimeout(() => { resendBtn.textContent = 'Resend OTP'; resendBtn.disabled = false; }, 3000);
    });
    
    // DEV TOAST
    closeDevToast.addEventListener('click', () => devToast.classList.remove('active'));
    
    // SHAKE
    function shakeOtpBoxes() {
        otpBoxes.forEach(box => {
            box.style.animation = 'shake 0.5s ease';
            setTimeout(() => box.style.animation = '', 500);
        });
    }
    
    // SUCCESS OVERLAY
    function showSuccessAndRedirect() {
        successOverlay.classList.add('active');
        setTimeout(() => { loaderBar.style.width = '100%'; }, 100);
        setTimeout(() => { window.location.href = 'index.html'; }, 2200);
    }
});