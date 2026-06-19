/* ==========================================================================
   Sangfor Technologies — Interactive Layer
   ========================================================================== */
(function () {
    'use strict';

    /* ---------- Sticky header on scroll ---------- */
    const header = document.getElementById('header');
    const onScroll = () => {
        if (window.scrollY > 24) header.classList.add('scrolled');
        else header.classList.remove('scrolled');

        // Back-to-top visibility
        const toTop = document.getElementById('toTop');
        if (window.scrollY > 600) toTop.classList.add('visible');
        else toTop.classList.remove('visible');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Mobile navigation ---------- */
    const navToggle = document.getElementById('navToggle');
    const nav = document.getElementById('nav');
    const body = document.body;

    const closeNav = () => {
        nav.classList.remove('open');
        navToggle.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        body.style.overflow = '';
    };

    navToggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        navToggle.classList.toggle('active', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
        body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close mobile nav when a link is tapped
    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeNav);
    });

    // Close on Escape
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeNav();
    });

    /* ---------- Announcement dismiss ---------- */
    const announcement = document.getElementById('announcement');
    const closeBtn = document.getElementById('closeAnnouncement');
    if (closeBtn && announcement) {
        closeBtn.addEventListener('click', () => {
            announcement.style.maxHeight = announcement.offsetHeight + 'px';
            requestAnimationFrame(() => {
                announcement.style.transition = 'max-height .35s ease, opacity .35s ease';
                announcement.style.maxHeight = '0';
                announcement.style.opacity = '0';
                announcement.style.overflow = 'hidden';
            });
            setTimeout(() => announcement.remove(), 360);
        });
    }

    /* ---------- Scroll reveal animations ---------- */
    const revealEls = document.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.getAttribute('data-reveal-delay') || 0;
                    setTimeout(() => entry.target.classList.add('revealed'), delay);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

        revealEls.forEach(el => io.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('revealed'));
    }

    /* ---------- Animated number counters ---------- */
    const counters = document.querySelectorAll('[data-count]');
    const animateCount = el => {
        const target = parseFloat(el.getAttribute('data-count'));
        const duration = 1800;
        const start = performance.now();
        const startVal = 0;

        const tick = now => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // easeOutExpo
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            const current = Math.round(startVal + (target - startVal) * eased);
            el.textContent = current.toLocaleString();
            if (progress < 1) requestAnimationFrame(tick);
            else el.textContent = target.toLocaleString();
        };
        requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
        const countIO = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        counters.forEach(c => countIO.observe(c));
    } else {
        counters.forEach(c => { c.textContent = c.getAttribute('data-count'); });
    }

    /* ---------- Smooth scroll with header offset ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const id = this.getAttribute('href');
            if (id === '#' || id.length < 2) return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            const headerH = header.offsetHeight;
            const top = target.getBoundingClientRect().top + window.scrollY - headerH - 12;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    /* ---------- Back to top ---------- */
    const toTop = document.getElementById('toTop');
    if (toTop) {
        toTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------- CTA form handling ---------- */
    const ctaForm = document.getElementById('ctaForm');
    const ctaNote = document.getElementById('ctaNote');
    if (ctaForm && ctaNote) {
        ctaForm.addEventListener('submit', e => {
            e.preventDefault();
            const email = document.getElementById('ctaEmail');
            const value = email.value.trim();

            // Simple email validation
            const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRe.test(value)) {
                email.style.borderColor = '#FF5C8A';
                ctaNote.textContent = 'Please enter a valid work email address.';
                ctaNote.style.color = '#FF5C8A';
                email.focus();
                return;
            }

            email.style.borderColor = '';
            const submitBtn = ctaForm.querySelector('button[type="submit"]');
            const originalHTML = submitBtn.innerHTML;
            submitBtn.innerHTML = '✓ Request received';
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.85';
            ctaNote.textContent = 'Thank you! A Sangfor specialist will reach out within one business day.';
            ctaNote.style.color = 'var(--teal)';

            setTimeout(() => {
                submitBtn.innerHTML = originalHTML;
                submitBtn.disabled = false;
                submitBtn.style.opacity = '';
                ctaForm.reset();
                ctaNote.textContent = 'No spam. Privacy guaranteed. Our team replies within one business day.';
                ctaNote.style.color = '';
            }, 5000);
        });
    }

    /* ---------- Subtle parallax on hero orbit ---------- */
    const orbit = document.querySelector('.orbit');
    const heroVisual = document.querySelector('.hero__visual');
    if (orbit && heroVisual && window.matchMedia('(min-width: 861px)').matches) {
        heroVisual.addEventListener('mousemove', e => {
            const rect = heroVisual.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            orbit.style.transform = `translate(${x * 18}px, ${y * 18}px)`;
        });
        heroVisual.addEventListener('mouseleave', () => {
            orbit.style.transform = '';
        });
    }

    /* ---------- Footer year ---------- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
