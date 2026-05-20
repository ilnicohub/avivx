/* ============================================================
   AVIVX — Landing Page Script
   - Navbar scroll effect + mobile menu
   - Preview tabs
   - FAQ accordion
   - Scroll reveal animations
   - Contact form validation
   ============================================================ */

(function () {
    'use strict';

    /* ── NAVBAR ── */
    const navbar    = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks  = document.getElementById('navLinks');

    // Scroll effect
    window.addEventListener('scroll', function () {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }, { passive: true });

    // Mobile menu toggle
    navToggle.addEventListener('click', function () {
        const isOpen = navLinks.classList.toggle('open');
        navToggle.classList.toggle('open', isOpen);
        navToggle.setAttribute('aria-expanded', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu on link click
    navLinks.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
            navLinks.classList.remove('open');
            navToggle.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        });
    });

    // Close menu on outside click
    document.addEventListener('click', function (e) {
        if (navLinks.classList.contains('open') &&
            !navLinks.contains(e.target) &&
            !navToggle.contains(e.target)) {
            navLinks.classList.remove('open');
            navToggle.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        }
    });

    /* ── SMOOTH SCROLL ── */
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '68', 10);
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top: top, behavior: 'smooth' });
        });
    });

    /* ── SCROLL REVEAL ── */
    /* ── SCROLL REVEAL — delegato ad AOS ── */
    // AOS è inizializzato nel <script> inline a fine pagina

    /* ── PREVIEW TABS ── */
    const tabs   = document.querySelectorAll('.ptab');
    const panels = document.querySelectorAll('.ptab-panel');

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            const target = this.dataset.tab;
            tabs.forEach(function (t) { t.classList.remove('ptab-active'); });
            this.classList.add('ptab-active');
            panels.forEach(function (p) { p.classList.remove('ptab-panel-active'); });
            const panel = document.getElementById('panel-' + target);
            if (panel) panel.classList.add('ptab-panel-active');
        });
    });

    /* ── FAQ ACCORDION ── */
    document.querySelectorAll('.faq-q').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const item = this.closest('.faq-item');
            const isOpen = item.classList.contains('open');

            // Close all
            document.querySelectorAll('.faq-item.open').forEach(function (openItem) {
                openItem.classList.remove('open');
            });

            // Toggle current
            if (!isOpen) {
                item.classList.add('open');
            }
        });
    });

    /* ── CONTACT FORM ── */
    const form        = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    const submitBtn   = document.getElementById('submitBtn');

    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();

            // Basic validation
            let valid = true;
            const required = form.querySelectorAll('[required]');

            required.forEach(function (field) {
                field.classList.remove('error');
                if (!field.value.trim() || (field.type === 'checkbox' && !field.checked)) {
                    field.classList.add('error');
                    valid = false;
                }
            });

            // Email format check
            const emailField = form.querySelector('#email');
            if (emailField && emailField.value && !isValidEmail(emailField.value)) {
                emailField.classList.add('error');
                valid = false;
            }

            if (!valid) {
                // Scroll to first error
                const firstError = form.querySelector('.error');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    firstError.focus();
                }
                return;
            }

            // Send form via Formspree
            submitBtn.disabled = true;
            submitBtn.textContent = 'Invio in corso...';

            const formData = new FormData(form);

            fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    // Success
                    form.querySelectorAll('input, select, textarea').forEach(function (f) {
                        f.value = '';
                        f.checked = false;
                    });
                    submitBtn.style.display = 'none';
                    formSuccess.style.display = 'flex';
                    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                } else {
                    throw new Error('Errore nell\'invio del form');
                }
            })
            .catch(error => {
                console.error('Errore:', error);
                submitBtn.disabled = false;
                submitBtn.textContent = 'Richiedi la demo gratuita';
                alert('Si è verificato un errore nell\'invio del form. Riprova più tardi.');
            });
        });

        // Remove error class on input
        form.querySelectorAll('input, select, textarea').forEach(function (field) {
            field.addEventListener('input', function () {
                this.classList.remove('error');
            });
            field.addEventListener('change', function () {
                this.classList.remove('error');
            });
        });
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    /* ── ANIMATED COUNTER (Stats) ── */
    const counters = document.querySelectorAll('.stat-val');
    let countersStarted = false;

    const statsObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting && !countersStarted) {
            countersStarted = true;
            counters.forEach(function (counter) {
                animateCounter(counter);
            });
        }
    }, { threshold: 0.5 });

    const statsBar = document.querySelector('.stats-bar');
    if (statsBar) statsObserver.observe(statsBar);

    function animateCounter(el) {
        const text  = el.textContent.trim();
        const numMatch = text.match(/[\d.]+/);
        if (!numMatch) return;

        const target  = parseFloat(numMatch[0]);
        const suffix  = text.replace(numMatch[0], '');
        const prefix  = text.indexOf(numMatch[0]) > 0 ? text.slice(0, text.indexOf(numMatch[0])) : '';
        const isFloat = text.includes('.');
        const duration = 1600;
        const start = performance.now();

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out expo
            const eased = 1 - Math.pow(1 - progress, 4);
            const current = target * eased;
            el.textContent = prefix + (isFloat ? current.toFixed(1) : Math.floor(current)) + suffix;
            if (progress < 1) requestAnimationFrame(update);
            else el.textContent = prefix + (isFloat ? target.toFixed(1) : target) + suffix;
        }
        requestAnimationFrame(update);
    }

    /* ── CHART BAR ANIMATION ── */
    const chartObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.querySelectorAll('.bar-fill').forEach(function (bar, i) {
                    const targetH = bar.style.height;
                    bar.style.height = '0%';
                    setTimeout(function () {
                        bar.style.transition = 'height 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
                        bar.style.height = targetH;
                    }, i * 80 + 200);
                });
                chartObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });

    document.querySelectorAll('.dash-chart-area, .chart-bars').forEach(function (el) {
        chartObserver.observe(el);
    });

    /* ── ACTIVE NAV LINK (scroll spy) ── */
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', function () {
        let current = '';
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '68', 10) + 20;

        sections.forEach(function (section) {
            const top = section.getBoundingClientRect().top;
            if (top <= offset) {
                current = section.id;
            }
        });

        document.querySelectorAll('.nav-link').forEach(function (link) {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    }, { passive: true });

    // Back to top
    var backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', function () {
            if (window.scrollY > 400) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }, { passive: true });
        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

})();
