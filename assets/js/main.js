/**
 * WiFi HiFi - Main JavaScript
 * Handles: Mobile menu, FAQ accordion, smooth scroll, form validation
 */

(function() {
    'use strict';

    // ============== Mobile Menu Toggle ==============
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function() {
            menuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
            const isExpanded = navMenu.classList.contains('active');
            menuToggle.setAttribute('aria-expanded', isExpanded);
        });

        // Close menu when clicking a link
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!menuToggle.contains(e.target) && !navMenu.contains(e.target)) {
                menuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }

    // ============== FAQ Accordion ==============
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                // Optional: close others
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        const otherBtn = otherItem.querySelector('.faq-question');
                        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                    }
                });
                item.classList.toggle('active');
                question.setAttribute('aria-expanded', !isActive);
            });
        }
    });

    // ============== Smooth Scroll for Anchor Links ==============
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || href === '#!') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const headerOffset = 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ============== Contact Form Handler ==============
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Basic validation
            const formData = new FormData(contactForm);
            const name = formData.get('name')?.trim();
            const phone = formData.get('phone')?.trim();
            const email = formData.get('email')?.trim();
            const message = formData.get('message')?.trim();
            const consent = formData.get('consent');

            if (!name || !phone || !message) {
                showAlert('Mohon lengkapi nama, nomor HP, dan pesan Anda.', 'error');
                return;
            }

            if (!consent) {
                showAlert('Mohon centang persetujuan kebijakan privasi.', 'error');
                return;
            }

            // Phone validation (Indonesia)
            const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
            if (!phoneRegex.test(phone.replace(/[\s-]/g, ''))) {
                showAlert('Format nomor HP tidak valid. Contoh: 081234567890', 'error');
                return;
            }

            // Email validation (optional but if provided)
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showAlert('Format email tidak valid.', 'error');
                return;
            }

            // Forward to WhatsApp (since no backend)
            const waNumber = contactForm.dataset.whatsapp || '6281234567890';
            const waMessage = encodeURIComponent(
                `*Pendaftaran WiFi HiFi*\n\n` +
                `Nama: ${name}\n` +
                `No. HP: ${phone}\n` +
                (email ? `Email: ${email}\n` : '') +
                (formData.get('package') ? `Paket: ${formData.get('package')}\n` : '') +
                (formData.get('address') ? `Alamat: ${formData.get('address')}\n` : '') +
                `\nPesan:\n${message}`
            );

            showAlert('Mengarahkan ke WhatsApp untuk menyelesaikan pendaftaran...', 'success');
            setTimeout(() => {
                window.open(`https://wa.me/${waNumber}?text=${waMessage}`, '_blank');
                contactForm.reset();
            }, 1000);
        });
    }

    function showAlert(message, type) {
        const existing = document.querySelector('.form-alert');
        if (existing) existing.remove();

        const alert = document.createElement('div');
        alert.className = `alert form-alert ${type === 'success' ? 'alert-success' : 'alert-info'}`;
        alert.style.borderColor = type === 'error' ? '#ef4444' : '';
        alert.style.background = type === 'error' ? '#fee2e2' : '';
        alert.style.color = type === 'error' ? '#991b1b' : '';
        alert.textContent = message;
        alert.setAttribute('role', 'alert');

        if (contactForm) {
            contactForm.insertBefore(alert, contactForm.firstChild);
            setTimeout(() => alert.remove(), 6000);
        }
    }

    // ============== Header scroll shadow ==============
    const header = document.querySelector('.header');
    if (header) {
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            if (currentScroll > 10) {
                header.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
            } else {
                header.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
            }
            lastScroll = currentScroll;
        }, { passive: true });
    }

    // ============== Active nav highlight ==============
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-menu a').forEach(link => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath || (currentPath === '' && linkPath === 'index.html')) {
            link.classList.add('active');
        }
    });

    // ============== Lazy load fade-in (optional simple) ==============
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '50px' });

        document.querySelectorAll('.feature-card, .pricing-card, .testimonial-card, .why-item').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }

    // ============== Update copyright year ==============
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

})();
