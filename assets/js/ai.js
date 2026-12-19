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
    // 2. 3D TILT ON FEATURE CARDS
    // =======================================================
    const tiltCards = document.querySelectorAll('.tilt-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;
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
    // 3. ANIMATED CHAT DEMO — TRANSLATED
    // =======================================================
    const chatBody = document.getElementById('chatBody');

    if (chatBody && !chatBody.dataset.loaded) {
        chatBody.dataset.loaded = 'true';

        // Build conversation using translated strings at runtime
        function getConversation() {
            return [
                { type: 'user', text: t('ai.demoUser1', 'Can you summarize Chapter 3 of this economics book?') },
                { type: 'typing', delay: 1000 },
                { type: 'ai', text: t('ai.demoAi1', 'Chapter 3 focuses on "Market Dynamics." It explains how supply and demand interact to set prices, and introduces the concept of elasticity.') },
                { type: 'user', text: t('ai.demoUser2', 'Generate 3 flashcards based on that.') },
                { type: 'typing', delay: 800 },
                { type: 'ai', text: t('ai.demoAi2', 'Done! I\'ve created 3 flashcards and saved them to your dashboard:\n1. Market Dynamics\n2. Supply & Demand\n3. Price Elasticity') }
            ];
        }

        let index = 0;
        let conversation = [];

        function playChat() {
            if (index >= conversation.length) return;

            const step = conversation[index];

            if (step.type === 'typing') {
                const typingEl = document.createElement('div');
                typingEl.className = 'msg msg-ai typing-indicator';
                typingEl.innerHTML = `<div class="bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>`;
                chatBody.appendChild(typingEl);
                chatBody.scrollTop = chatBody.scrollHeight;

                setTimeout(() => {
                    chatBody.removeChild(typingEl);
                    index++;
                    playChat();
                }, step.delay);
                return;
            }

            const msgEl = document.createElement('div');
            msgEl.className = `msg msg-${step.type}`;
            const formattedText = step.text.replace(/\n/g, '<br>');
            msgEl.innerHTML = `<div class="bubble">${formattedText}</div>`;

            chatBody.appendChild(msgEl);
            chatBody.scrollTop = chatBody.scrollHeight;

            index++;
            setTimeout(playChat, 1200);
        }

        // Start the chat when the section is scrolled into view
        const demoSection = document.getElementById('demo');
        const demoObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                conversation = getConversation();
                index = 0;
                setTimeout(playChat, 800);
                demoObserver.disconnect();
            }
        }, { threshold: 0.3 });

        if (demoSection) demoObserver.observe(demoSection);

        // If language changes, restart the demo conversation with new language
        // (only if the demo hasn't been fully played yet)
        document.addEventListener('zu:langchange', () => {
            // Only restart if demo is still animating or hasn't started
            if (index < conversation.length) {
                chatBody.innerHTML = '';
                conversation = getConversation();
                index = 0;
                if (demoSection) {
                    const rect = demoSection.getBoundingClientRect();
                    const inView = rect.top < window.innerHeight && rect.bottom > 0;
                    if (inView) {
                        setTimeout(playChat, 400);
                    } else {
                        // Re-attach observer
                        const obs = new IntersectionObserver((entries) => {
                            if (entries[0].isIntersecting) {
                                setTimeout(playChat, 400);
                                obs.disconnect();
                            }
                        }, { threshold: 0.3 });
                        obs.observe(demoSection);
                    }
                }
            }
        });

        // If the language changes BEFORE the demo starts, update conversation
        document.addEventListener('zu:langchange', () => {
            if (!conversation.length) {
                conversation = getConversation();
            }
        });
    }

});