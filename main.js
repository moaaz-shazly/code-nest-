/* ============================================
   CodeNest — Main JavaScript
   Handles: language switching, theme, mobile nav, animations
   ============================================ */

(function () {
    'use strict';

    const STORAGE_LANG = 'codenest-lang';
    const STORAGE_THEME = 'codenest-theme';

    /* -------- Translation -------- */
    const translations = {
        // Page meta
        'meta-desc': {
            en: 'Learn HTML & CSS from scratch — bilingual tutorial in English and Arabic',
            ar: 'تعلّم HTML و CSS من الصفر — دروس ثنائية اللغة بالإنجليزية والعربية'
        }
    };

    function applyLanguage(lang) {
        const body = document.body;
        body.setAttribute('data-lang', lang);
        body.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        body.setAttribute('lang', lang);

        // Translate all elements with data-en / data-ar
        document.querySelectorAll('[data-en][data-ar]').forEach(el => {
            const text = el.getAttribute(`data-${lang}`);
            if (text !== null) {
                el.textContent = text;
            }
        });

        // Placeholders
        document.querySelectorAll(`[data-placeholder-${lang}]`).forEach(el => {
            el.setAttribute('placeholder', el.getAttribute(`data-placeholder-${lang}`));
        });

        // Update document title (uses data-en-ar attributes via lang on body)
        document.title = lang === 'ar'
            ? 'كود نيست — تعلّم HTML و CSS'
            : 'CodeNest — Learn HTML & CSS';

        // Meta description
        const meta = document.querySelector('meta[name="description"]');
        if (meta && translations['meta-desc'][lang]) {
            meta.setAttribute('content', translations['meta-desc'][lang]);
        }

        // Update lang toggle button labels
        const langActive = document.querySelector('.lang-active');
        const langOther = document.querySelector('.lang-other');
        if (langActive && langOther) {
            if (lang === 'ar') {
                langActive.textContent = 'ع';
                langOther.textContent = 'EN';
            } else {
                langActive.textContent = 'EN';
                langOther.textContent = 'ع';
            }
        }

        localStorage.setItem(STORAGE_LANG, lang);
    }

    /* -------- Theme -------- */
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(STORAGE_THEME, theme);
    }

    /* -------- Mobile Nav -------- */
    function setupMobileNav() {
        const toggle = document.getElementById('navToggle');
        const menu = document.getElementById('navMenu');
        if (!toggle || !menu) return;

        toggle.addEventListener('click', () => {
            menu.classList.toggle('open');
            toggle.classList.toggle('active');
        });

        // Close on link click (mobile)
        menu.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                menu.classList.remove('open');
                toggle.classList.remove('active');
            });
        });
    }

    /* -------- Stats Counter -------- */
    function animateCounters() {
        const counters = document.querySelectorAll('[data-count]');
        if (!counters.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-count'), 10);
                const duration = 1500;
                const startTime = performance.now();

                function tick(now) {
                    const progress = Math.min((now - startTime) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = Math.floor(eased * target);
                    el.textContent = current + (target === 100 ? '%' : '+');
                    if (progress < 1) requestAnimationFrame(tick);
                    else el.textContent = target + (target === 100 ? '%' : '+');
                }
                requestAnimationFrame(tick);
                observer.unobserve(el);
            });
        }, { threshold: 0.5 });

        counters.forEach(c => observer.observe(c));
    }

    /* -------- Smooth-scroll active nav -------- */
    function setupScrollSpy() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');

        if (!sections.length || !navLinks.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach(link => {
                        link.classList.toggle('active',
                            link.getAttribute('href') === `#${id}` ||
                            link.getAttribute('href') === `${id}.html`
                        );
                    });
                }
            });
        }, { threshold: 0.3 });

        sections.forEach(s => observer.observe(s));
    }

    /* -------- Navbar shadow on scroll -------- */
    function setupNavScroll() {
        const nav = document.getElementById('navbar');
        if (!nav) return;

        const update = () => {
            if (window.scrollY > 10) {
                nav.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
            } else {
                nav.style.boxShadow = 'none';
            }
        };
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    /* -------- Init -------- */
    function init() {
        // Restore preferences
        const savedLang = localStorage.getItem(STORAGE_LANG) || 'en';
        const savedTheme = localStorage.getItem(STORAGE_THEME) ||
            (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

        applyTheme(savedTheme);
        applyLanguage(savedLang);

        // Language toggle
        const langBtn = document.getElementById('langToggle');
        if (langBtn) {
            langBtn.addEventListener('click', () => {
                const current = document.body.getAttribute('data-lang') || 'en';
                applyLanguage(current === 'en' ? 'ar' : 'en');
            });
        }

        // Theme toggle
        const themeBtn = document.getElementById('themeToggle');
        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme') || 'light';
                applyTheme(current === 'dark' ? 'light' : 'dark');
            });
        }

        setupMobileNav();
        animateCounters();
        setupScrollSpy();
        setupNavScroll();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
