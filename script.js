/**
 * CODIN - Landing Pages Profissionais
 * JavaScript - Interatividade e Animações
 */

(function() {
    'use strict';

    // ========================================
    // DOM Elements
    // ========================================
    const DOM = {
        header: document.getElementById('header'),
        navToggle: document.querySelector('.nav-toggle'),
        navMenu: document.getElementById('nav-menu'),
        navLinks: document.querySelectorAll('.nav-link'),
        faqItems: document.querySelectorAll('.faq-item'),
        sliderTrack: document.querySelector('.depoimentos-track'),
        sliderPrev: document.querySelector('.slider-prev'),
        sliderNext: document.querySelector('.slider-next'),
        sliderDotsContainer: document.querySelector('.slider-dots'),
        statNumbers: document.querySelectorAll('.stat-number'),
        currentYear: document.getElementById('current-year'),
        animateElements: document.querySelectorAll('.feature-card, .servico-card, .portfolio-item, .faq-item')
    };

    // ========================================
    // State
    // ========================================
    const state = {
        isMenuOpen: false,
        currentSlide: 0,
        totalSlides: 0,
        slidesPerView: 1,
        isAnimating: false,
        hasAnimatedStats: false
    };

    // ========================================
    // Utilities
    // ========================================
    const utils = {
        throttle(func, limit) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        debounce(func, wait) {
            let timeout;
            return function(...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), wait);
            };
        }
    };

    // ========================================
    // Header Scroll Effect
    // ========================================
    function initHeaderScroll() {
        const handleScroll = utils.throttle(() => {
            if (window.scrollY > 50) {
                DOM.header.classList.add('scrolled');
            } else {
                DOM.header.classList.remove('scrolled');
            }
        }, 100);

        window.addEventListener('scroll', handleScroll, { passive: true });
    }

    // ========================================
    // Mobile Navigation
    // ========================================
    function initMobileNav() {
        if (!DOM.navToggle || !DOM.navMenu) return;

        function toggleMenu() {
            state.isMenuOpen = !state.isMenuOpen;
            DOM.navToggle.setAttribute('aria-expanded', state.isMenuOpen);
            DOM.navMenu.classList.toggle('active', state.isMenuOpen);
            document.body.style.overflow = state.isMenuOpen ? 'hidden' : '';
        }

        function closeMenu() {
            if (state.isMenuOpen) {
                state.isMenuOpen = false;
                DOM.navToggle.setAttribute('aria-expanded', 'false');
                DOM.navMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        }

        DOM.navToggle.addEventListener('click', toggleMenu);

        DOM.navLinks.forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        // Close menu on outside click
        document.addEventListener('click', (e) => {
            if (state.isMenuOpen && 
                !DOM.navMenu.contains(e.target) && 
                !DOM.navToggle.contains(e.target)) {
                closeMenu();
            }
        });

        // Close menu on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && state.isMenuOpen) {
                closeMenu();
                DOM.navToggle.focus();
            }
        });
    }

    // ========================================
    // Smooth Scroll for Anchor Links
    // ========================================
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href === '#') return;

                if (href === '#header') {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                }

                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const headerHeight = DOM.header ? DOM.header.offsetHeight : 0;
                    const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // ========================================
    // FAQ Accordion
    // ========================================
    function initFAQ() {
        DOM.faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            const answer = item.querySelector('.faq-answer');

            if (!question || !answer) return;

            question.addEventListener('click', () => {
                const isExpanded = question.getAttribute('aria-expanded') === 'true';

                // Close all other items
                DOM.faqItems.forEach(otherItem => {
                    const otherQuestion = otherItem.querySelector('.faq-question');
                    const otherAnswer = otherItem.querySelector('.faq-answer');
                    if (otherItem !== item && otherQuestion && otherAnswer) {
                        otherQuestion.setAttribute('aria-expanded', 'false');
                        otherAnswer.hidden = true;
                    }
                });

                // Toggle current item
                question.setAttribute('aria-expanded', !isExpanded);
                answer.hidden = isExpanded;
            });
        });
    }

    // ========================================
    // Testimonials Slider
    // ========================================
    function initSlider() {
        if (!DOM.sliderTrack) return;

        const slides = DOM.sliderTrack.querySelectorAll('.depoimento-card');
        if (slides.length === 0) return;

        state.totalSlides = slides.length;

        function updateSlidesPerView() {
            const width = window.innerWidth;
            if (width >= 1024) {
                state.slidesPerView = 3;
            } else if (width >= 768) {
                state.slidesPerView = 2;
            } else {
                state.slidesPerView = 1;
            }
        }

        function createDots() {
            if (!DOM.sliderDotsContainer) return;
            
            DOM.sliderDotsContainer.innerHTML = '';
            const dotsCount = Math.ceil(state.totalSlides / state.slidesPerView);

            for (let i = 0; i < dotsCount; i++) {
                const dot = document.createElement('button');
                dot.className = `slider-dot${i === 0 ? ' active' : ''}`;
                dot.setAttribute('role', 'tab');
                dot.setAttribute('aria-label', `Ir para slide ${i + 1}`);
                dot.addEventListener('click', () => goToSlide(i));
                DOM.sliderDotsContainer.appendChild(dot);
            }
        }

        function updateDots() {
            if (!DOM.sliderDotsContainer) return;
            
            const dots = DOM.sliderDotsContainer.querySelectorAll('.slider-dot');
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === state.currentSlide);
            });
        }

        function goToSlide(index) {
            if (state.isAnimating) return;
            state.isAnimating = true;

            const maxSlide = Math.ceil(state.totalSlides / state.slidesPerView) - 1;
            state.currentSlide = Math.max(0, Math.min(index, maxSlide));

            const slideWidth = slides[0].offsetWidth + parseInt(getComputedStyle(slides[0]).marginRight || 0);
            const gap = parseInt(getComputedStyle(DOM.sliderTrack).gap) || 24;
            const offset = state.currentSlide * (slideWidth + gap) * state.slidesPerView;

            DOM.sliderTrack.style.transform = `translateX(-${offset}px)`;
            updateDots();

            setTimeout(() => {
                state.isAnimating = false;
            }, 500);
        }

        function nextSlide() {
            const maxSlide = Math.ceil(state.totalSlides / state.slidesPerView) - 1;
            goToSlide(state.currentSlide >= maxSlide ? 0 : state.currentSlide + 1);
        }

        function prevSlide() {
            const maxSlide = Math.ceil(state.totalSlides / state.slidesPerView) - 1;
            goToSlide(state.currentSlide <= 0 ? maxSlide : state.currentSlide - 1);
        }

        // Initialize
        updateSlidesPerView();
        createDots();

        // Event Listeners
        if (DOM.sliderPrev) DOM.sliderPrev.addEventListener('click', prevSlide);
        if (DOM.sliderNext) DOM.sliderNext.addEventListener('click', nextSlide);

        // Handle resize
        window.addEventListener('resize', utils.debounce(() => {
            const prevSlidesPerView = state.slidesPerView;
            updateSlidesPerView();
            
            if (prevSlidesPerView !== state.slidesPerView) {
                state.currentSlide = 0;
                createDots();
                goToSlide(0);
            }
        }, 250));

        // Touch/Swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        DOM.sliderTrack.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        DOM.sliderTrack.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    nextSlide();
                } else {
                    prevSlide();
                }
            }
        }, { passive: true });

        // Auto-play (optional)
        let autoplayInterval;
        
        function startAutoplay() {
            autoplayInterval = setInterval(nextSlide, 5000);
        }

        function stopAutoplay() {
            clearInterval(autoplayInterval);
        }

        // Start autoplay
        startAutoplay();

        // Pause on hover
        DOM.sliderTrack.addEventListener('mouseenter', stopAutoplay);
        DOM.sliderTrack.addEventListener('mouseleave', startAutoplay);
    }

    // ========================================
    // Counter Animation
    // ========================================
    function initCounters() {
        const animateCounter = (element) => {
            const target = parseInt(element.dataset.count, 10);
            const duration = 2000;
            const start = 0;
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Easing function (ease-out)
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const current = Math.floor(start + (target - start) * easeOut);

                element.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    element.textContent = target;
                }
            }

            requestAnimationFrame(updateCounter);
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !state.hasAnimatedStats) {
                    state.hasAnimatedStats = true;
                    DOM.statNumbers.forEach(counter => {
                        animateCounter(counter);
                    });
                }
            });
        }, { threshold: 0.5 });

        const statsSection = document.querySelector('.hero-stats');
        if (statsSection) {
            observer.observe(statsSection);
        }
    }

    // ========================================
    // Scroll Animations
    // ========================================
    function initScrollAnimations() {
        DOM.animateElements.forEach(el => {
            el.classList.add('animate-on-scroll');
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add('animated');
                    }, index * 100);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        DOM.animateElements.forEach(el => {
            observer.observe(el);
        });
    }

    // ========================================
    // Update Current Year
    // ========================================
    function initYear() {
        if (DOM.currentYear) {
            DOM.currentYear.textContent = new Date().getFullYear();
        }
    }

    // ========================================
    // Lazy Loading Images (native + fallback)
    // ========================================
    function initLazyLoading() {
        const images = document.querySelectorAll('img[loading="lazy"]');
        
        if ('loading' in HTMLImageElement.prototype) {
            // Browser supports native lazy loading
            return;
        }

        // Fallback for browsers without native lazy loading
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                    }
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => {
            imageObserver.observe(img);
        });
    }

    // ========================================
    // Keyboard Navigation Enhancement
    // ========================================
    function initKeyboardNav() {
        // Add visual focus indicator
        document.body.addEventListener('mousedown', () => {
            document.body.classList.add('using-mouse');
        });

        document.body.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.remove('using-mouse');
            }
        });
    }

    // ========================================
    // Performance: Passive Event Listeners
    // ========================================
    function initPassiveEvents() {
        // Check for passive event listener support
        let passiveSupported = false;
        try {
            const options = {
                get passive() {
                    passiveSupported = true;
                    return false;
                }
            };
            window.addEventListener('test', null, options);
            window.removeEventListener('test', null, options);
        } catch (err) {
            passiveSupported = false;
        }

        return passiveSupported;
    }

    // ========================================
    // Initialize All
    // ========================================
    function init() {
        // Check for required elements
        if (!document.body) return;

        // Initialize all modules
        initPassiveEvents();
        initHeaderScroll();
        initMobileNav();
        initSmoothScroll();
        initFAQ();
        initSlider();
        initCounters();
        initScrollAnimations();
        initYear();
        initLazyLoading();
        initKeyboardNav();

        // Log initialization
        console.log('Codin: Site initialized successfully!');
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
