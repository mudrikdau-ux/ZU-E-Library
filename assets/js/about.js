document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // 1. SCROLL REVEAL
    // =========================================================
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    revealElements.forEach(el => revealObserver.observe(el));

    // =========================================================
    // 2. NUMBER COUNTERS
    // =========================================================
    const counters = document.querySelectorAll('.counter');
    const speed = 200;

    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = +counter.getAttribute('data-target');
                const updateCount = () => {
                    const count = +counter.innerText.replace(/,/g, '');
                    const inc = target / speed;
                    if (count < target) {
                        counter.innerText = Math.ceil(count + inc).toLocaleString();
                        setTimeout(updateCount, 15);
                    } else {
                        counter.innerText = target.toLocaleString();
                    }
                };
                updateCount();
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => counterObserver.observe(counter));

    // =========================================================
    // 3. PARALLAX
    // =========================================================
    const parallaxBg = document.querySelector('.hero-parallax-bg');
    if (parallaxBg) {
        window.addEventListener('scroll', () => {
            parallaxBg.style.transform = `translateY(${window.pageYOffset * 0.4}px)`;
        }, { passive: true });
    }

    // =========================================================
    // 4. TILT EFFECT
    // =========================================================
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -3;
            const rotateY = ((x - centerX) / centerX) * 3;
            card.style.transform = `translateY(-10px) perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // =========================================================
    // 5. LANGUAGE CHANGE — re-render counters so they don't get wiped
    //    (data-i18n on siblings re-applies text but counters stay intact)
    // =========================================================
    document.addEventListener('zu:langchange', () => {
        // nothing destructive — counters keep their numeric values.
        // Optional: re-run i18n.apply() is already done by i18n.js
    });

});