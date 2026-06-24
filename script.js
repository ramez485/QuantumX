/* ============================================================
   QuantumX — Advanced JavaScript Engine
   Developer: Ramez
   ============================================================ */

(function () {
    'use strict';

    /* ==================== LOADING SCREEN ==================== */
    const LoadingScreen = {
        el: document.getElementById('loading-screen'),
        bar: document.getElementById('loader-bar'),
        percent: document.getElementById('loader-percent'),
        progress: 0,

        init() {
            this.animate();
        },

        animate() {
            const interval = setInterval(() => {
                this.progress += Math.random() * 15 + 5;
                if (this.progress > 100) this.progress = 100;

                this.bar.style.width = this.progress + '%';
                this.percent.textContent = Math.floor(this.progress) + '%';

                if (this.progress >= 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        this.el.classList.add('hidden');
                        document.body.style.overflow = '';
                        ScrollReveal.init();
                        CounterEngine.init();
                        ProgressTracker.init();
                    }, 500);
                }
            }, 120);
        }
    };

    /* ==================== SPACE CANVAS (Dynamic Stars) ==================== */
    const SpaceCanvas = {
        canvas: document.getElementById('space-canvas'),
        ctx: null,
        stars: [],
        shootingStars: [],
        width: 0,
        height: 0,
        animationId: null,

        init() {
            this.ctx = this.canvas.getContext('2d');
            this.resize();
            this.createStars();
            this.animate();
            window.addEventListener('resize', () => this.resize());
        },

        resize() {
            this.width = this.canvas.width = window.innerWidth;
            this.height = this.canvas.height = window.innerHeight;
        },

        createStars() {
            this.stars = [];
            const count = Math.floor((this.width * this.height) / 4000);
            for (let i = 0; i < count; i++) {
                this.stars.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    size: Math.random() * 2 + 0.5,
                    speed: Math.random() * 0.3 + 0.05,
                    opacity: Math.random() * 0.8 + 0.2,
                    twinkleSpeed: Math.random() * 0.02 + 0.005,
                    twinklePhase: Math.random() * Math.PI * 2,
                    color: this.getStarColor()
                });
            }
        },

        getStarColor() {
            const colors = [
                'rgba(255, 255, 255,',
                'rgba(0, 240, 255,',
                'rgba(123, 47, 255,',
                'rgba(255, 45, 149,',
                'rgba(0, 255, 136,'
            ];
            const weights = [0.6, 0.15, 0.1, 0.08, 0.07];
            let r = Math.random();
            let cumulative = 0;
            for (let i = 0; i < colors.length; i++) {
                cumulative += weights[i];
                if (r <= cumulative) return colors[i];
            }
            return colors[0];
        },

        spawnShootingStar() {
            if (Math.random() < 0.003) {
                this.shootingStars.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height * 0.5,
                    length: Math.random() * 80 + 40,
                    speed: Math.random() * 8 + 4,
                    angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
                    opacity: 1,
                    life: 1
                });
            }
        },

        animate() {
            this.ctx.clearRect(0, 0, this.width, this.height);
            const time = Date.now() * 0.001;

            // Draw stars
            this.stars.forEach(star => {
                const twinkle = Math.sin(time * star.twinkleSpeed * 60 + star.twinklePhase) * 0.4 + 0.6;
                const alpha = star.opacity * twinkle;

                this.ctx.beginPath();
                this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                this.ctx.fillStyle = star.color + alpha + ')';
                this.ctx.fill();

                // Subtle glow for larger stars
                if (star.size > 1.5) {
                    this.ctx.beginPath();
                    this.ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
                    this.ctx.fillStyle = star.color + (alpha * 0.15) + ')';
                    this.ctx.fill();
                }

                // Slow drift
                star.y += star.speed;
                if (star.y > this.height + 5) {
                    star.y = -5;
                    star.x = Math.random() * this.width;
                }
            });

            // Shooting stars
            this.spawnShootingStar();
            this.shootingStars = this.shootingStars.filter(ss => {
                ss.x += Math.cos(ss.angle) * ss.speed;
                ss.y += Math.sin(ss.angle) * ss.speed;
                ss.life -= 0.015;
                ss.opacity = ss.life;

                if (ss.life <= 0) return false;

                const tailX = ss.x - Math.cos(ss.angle) * ss.length;
                const tailY = ss.y - Math.sin(ss.angle) * ss.length;

                const gradient = this.ctx.createLinearGradient(tailX, tailY, ss.x, ss.y);
                gradient.addColorStop(0, `rgba(0, 240, 255, 0)`);
                gradient.addColorStop(1, `rgba(0, 240, 255, ${ss.opacity})`);

                this.ctx.beginPath();
                this.ctx.moveTo(tailX, tailY);
                this.ctx.lineTo(ss.x, ss.y);
                this.ctx.strokeStyle = gradient;
                this.ctx.lineWidth = 1.5;
                this.ctx.stroke();

                // Head glow
                this.ctx.beginPath();
                this.ctx.arc(ss.x, ss.y, 2, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(255, 255, 255, ${ss.opacity})`;
                this.ctx.fill();

                return true;
            });

            this.animationId = requestAnimationFrame(() => this.animate());
        }
    };

    /* ==================== SCROLL REVEAL ENGINE ==================== */
    const ScrollReveal = {
        elements: [],
        observer: null,

        init() {
            this.elements = document.querySelectorAll('.reveal-element');
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');

                        // Trigger counters inside
                        const counters = entry.target.querySelectorAll('[data-count]');
                        counters.forEach(counter => CounterEngine.animateCounter(counter));

                        // Trigger progress bars inside
                        const progressBars = entry.target.querySelectorAll('.progress-fill, .benchmark-fill, .traffic-fill, .accuracy-fill');
                        progressBars.forEach(bar => {
                            const width = bar.getAttribute('data-width');
                            if (width) {
                                setTimeout(() => {
                                    bar.style.width = width + '%';
                                }, 300);
                            }
                        });
                    }
                });
            }, {
                threshold: 0.15,
                rootMargin: '0px 0px -50px 0px'
            });

            this.elements.forEach((el, index) => {
                // Add staggered delay classes
                const parent = el.parentElement;
                if (parent) {
                    const siblings = parent.querySelectorAll(':scope > .reveal-element');
                    const siblingIndex = Array.from(siblings).indexOf(el);
                    if (siblingIndex > 0 && siblingIndex <= 5) {
                        el.classList.add('reveal-delay-' + siblingIndex);
                    }
                }
                this.observer.observe(el);
            });
        }
    };

    /* ==================== COUNTER ENGINE ==================== */
    const CounterEngine = {
        animated: new Set(),

        init() {
            // Initial check for visible counters
            document.querySelectorAll('[data-count]').forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight && rect.bottom > 0) {
                    this.animateCounter(el);
                }
            });
        },

        animateCounter(el) {
            if (this.animated.has(el)) return;
            this.animated.add(el);

            const target = parseInt(el.getAttribute('data-count'));
            const prefix = el.getAttribute('data-prefix') || '';
            const suffix = el.getAttribute('data-suffix') || '';
            const duration = 2000;
            const startTime = performance.now();

            const easeOutExpo = (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

            const update = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easedProgress = easeOutExpo(progress);
                const current = Math.floor(easedProgress * target);

                el.textContent = prefix + this.formatNumber(current) + suffix;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    el.textContent = prefix + this.formatNumber(target) + suffix;
                }
            };

            requestAnimationFrame(update);
        },

        formatNumber(num) {
            return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        }
    };

    /* ==================== PROGRESS TRACKER ==================== */
    const ProgressTracker = {
        observer: null,

        init() {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const fills = entry.target.querySelectorAll('.progress-fill, .benchmark-fill, .traffic-fill, .accuracy-fill');
                        fills.forEach((fill, index) => {
                            const width = fill.getAttribute('data-width');
                            if (width) {
                                setTimeout(() => {
                                    fill.style.width = width + '%';
                                }, index * 100 + 200);
                            }
                        });
                    }
                });
            }, { threshold: 0.3 });

            document.querySelectorAll('.quantum-feature, .ai-showcase, .dash-card, .benchmark-item').forEach(el => {
                this.observer.observe(el);
            });
        }
    };

    /* ==================== NAVIGATION ==================== */
    const Navigation = {
        nav: document.getElementById('main-nav'),
        toggle: document.getElementById('nav-toggle'),
        links: document.getElementById('nav-links'),
        navLinks: document.querySelectorAll('.nav-link'),
        sections: [],

        init() {
            // Collect sections
            this.navLinks.forEach(link => {
                const sectionId = link.getAttribute('data-section');
                const section = document.getElementById(sectionId);
                if (section) this.sections.push({ id: sectionId, el: section, link: link });
            });

            // Scroll events
            window.addEventListener('scroll', () => {
                this.handleScroll();
                this.updateActiveLink();
            }, { passive: true });

            // Toggle mobile nav
            this.toggle.addEventListener('click', () => {
                this.toggle.classList.toggle('active');
                this.links.classList.toggle('open');
            });

            // Close mobile nav on link click
            this.navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    this.toggle.classList.remove('active');
                    this.links.classList.remove('open');
                });
            });
        },

        handleScroll() {
            if (window.scrollY > 80) {
                this.nav.classList.add('scrolled');
            } else {
                this.nav.classList.remove('scrolled');
            }
        },

        updateActiveLink() {
            const scrollPos = window.scrollY + window.innerHeight / 3;

            let currentSection = this.sections[0];
            this.sections.forEach(section => {
                if (section.el.offsetTop <= scrollPos) {
                    currentSection = section;
                }
            });

            this.navLinks.forEach(link => link.classList.remove('active'));
            if (currentSection) {
                currentSection.link.classList.add('active');
            }
        }
    };

    /* ==================== BACK TO TOP ==================== */
    const BackToTop = {
        btn: document.getElementById('back-to-top'),

        init() {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 600) {
                    this.btn.classList.add('visible');
                } else {
                    this.btn.classList.remove('visible');
                }
            }, { passive: true });

            this.btn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    };

    /* ==================== FAQ SYSTEM ==================== */
    const FAQSystem = {
        items: document.querySelectorAll('.faq-item'),

        init() {
            this.items.forEach(item => {
                const question = item.querySelector('.faq-question');
                const answer = item.querySelector('.faq-answer');

                question.addEventListener('click', () => {
                    const isActive = item.classList.contains('active');

                    // Close all
                    this.items.forEach(i => {
                        i.classList.remove('active');
                        i.querySelector('.faq-answer').style.maxHeight = '0';
                    });

                    // Open clicked if it was closed
                    if (!isActive) {
                        item.classList.add('active');
                        answer.style.maxHeight = answer.scrollHeight + 'px';
                    }
                });
            });
        }
    };

    /* ==================== TECHNOLOGY FILTER ==================== */
    const TechFilter = {
        buttons: document.querySelectorAll('.filter-btn'),
        cards: document.querySelectorAll('.tech-card'),

        init() {
            this.buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    this.buttons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');

                    const filter = btn.getAttribute('data-filter');

                    this.cards.forEach(card => {
                        const category = card.getAttribute('data-category');
                        if (filter === 'all' || category === filter) {
                            card.style.display = '';
                            card.style.opacity = '0';
                            card.style.transform = 'translateY(20px)';
                            setTimeout(() => {
                                card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                                card.style.opacity = '1';
                                card.style.transform = 'translateY(0)';
                            }, 50);
                        } else {
                            card.style.opacity = '0';
                            card.style.transform = 'scale(0.95)';
                            setTimeout(() => {
                                card.style.display = 'none';
                            }, 300);
                        }
                    });
                });
            });
        }
    };

    /* ==================== INTERACTIVE DASHBOARD ==================== */
    const DashboardEngine = {
        dashJobs: document.getElementById('dash-jobs'),
        updateInterval: null,

        init() {
            this.animateJobs();
        },

        animateJobs() {
            if (!this.dashJobs) return;

            setInterval(() => {
                const current = parseInt(this.dashJobs.textContent.replace(/,/g, ''));
                const change = Math.floor(Math.random() * 20) - 8;
                const newVal = Math.max(10000, current + change);
                this.dashJobs.textContent = newVal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            }, 3000);
        }
    };

    /* ==================== CONTACT FORM ==================== */
    const ContactForm = {
        form: document.getElementById('contact-form'),

        init() {
            if (!this.form) return;

            this.form.addEventListener('submit', (e) => {
                e.preventDefault();

                const btn = this.form.querySelector('button[type="submit"]');
                const originalText = btn.innerHTML;

                btn.innerHTML = '<span class="btn-icon">✓</span> Message Sent!';
                btn.style.background = 'linear-gradient(135deg, #00ff88, #00cc6a)';

                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.background = '';
                    this.form.reset();
                }, 3000);
            });
        }
    };

    /* ==================== FLOATING ELEMENTS ==================== */
    const FloatingElements = {
        init() {
            const floaters = document.querySelectorAll('.about-orb, .qubit-system, .network-globe');
            floaters.forEach(el => {
                el.style.animation = 'none'; // Reset any inline
                el.style.transition = 'transform 0.3s ease';
            });

            // Add floating keyframes dynamically
            const style = document.createElement('style');
            style.textContent = `
                @keyframes floatY {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-15px); }
                }
                .floating-element {
                    animation: floatY 6s ease-in-out infinite;
                }
            `;
            document.head.appendChild(style);

            floaters.forEach((el, i) => {
                el.classList.add('floating-element');
                el.style.animationDelay = (i * 0.5) + 's';
            });
        }
    };

    /* ==================== SECTION ANIMATION CONTROLLER ==================== */
    const SectionController = {
        sections: document.querySelectorAll('.section'),
        observer: null,

        init() {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('section-active');

                        // Animate chart bars when dashboard becomes visible
                        if (entry.target.id === 'dashboard') {
                            this.animateDashboard(entry.target);
                        }
                    }
                });
            }, { threshold: 0.1 });

            this.sections.forEach(section => this.observer.observe(section));
        },

        animateDashboard(section) {
            const bars = section.querySelectorAll('.chart-bar');
            bars.forEach((bar, i) => {
                bar.style.animationDelay = (i * 0.1) + 's';
            });

            // Trigger traffic fills
            const trafficFills = section.querySelectorAll('.traffic-fill');
            trafficFills.forEach((fill, i) => {
                const width = fill.getAttribute('data-width');
                if (width) {
                    setTimeout(() => {
                        fill.style.width = width + '%';
                    }, i * 150 + 500);
                }
            });

            // Trigger accuracy fills
            const accuracyFills = section.querySelectorAll('.accuracy-fill');
            accuracyFills.forEach((fill, i) => {
                const width = fill.getAttribute('data-width');
                if (width) {
                    setTimeout(() => {
                        fill.style.width = width + '%';
                    }, i * 200 + 800);
                }
            });
        }
    };

    /* ==================== SMOOTH SCROLL ENHANCEMENT ==================== */
    const SmoothScroll = {
        init() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    const target = document.querySelector(targetId);
                    if (target) {
                        const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
                        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                    }
                });
            });
        }
    };

    /* ==================== PARALLAX ON SCROLL ==================== */
    const ParallaxScroll = {
        layers: [],

        init() {
            this.layers = [
                { el: document.querySelector('.parallax-layer-1'), speed: 0.02 },
                { el: document.querySelector('.parallax-layer-2'), speed: 0.04 },
                { el: document.querySelector('.energy-core-bg'), speed: 0.03 }
            ];

            window.addEventListener('scroll', () => {
                const scrollY = window.scrollY;
                this.layers.forEach(layer => {
                    if (layer.el) {
                        layer.el.style.transform = `translateY(${scrollY * layer.speed}px)`;
                    }
                });
            }, { passive: true });
        }
    };

    /* ==================== DYNAMIC BACKGROUND INTENSITY ==================== */
    const BackgroundIntensity = {
        bgEngine: document.getElementById('bg-engine'),

        init() {
            window.addEventListener('scroll', () => {
                if (!this.bgEngine) return;
                const scrollPercent = window.scrollY / (document.body.scrollHeight - window.innerHeight);
                const opacity = Math.max(0.3, 1 - scrollPercent * 0.7);
                this.bgEngine.style.opacity = opacity;
            }, { passive: true });
        }
    };

    /* ==================== HERO PARTICLES ==================== */
    const HeroParticles = {
        container: document.getElementById('hero-particles'),

        init() {
            if (!this.container) return;
            const count = 30;
            for (let i = 0; i < count; i++) {
                const particle = document.createElement('div');
                const size = Math.random() * 4 + 1;
                particle.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    background: rgba(0, 240, 255, ${Math.random() * 0.4 + 0.1});
                    border-radius: 50%;
                    left: ${Math.random() * 100}%;
                    top: ${Math.random() * 100}%;
                    animation: heroParticleFloat ${Math.random() * 10 + 10}s ease-in-out infinite;
                    animation-delay: ${Math.random() * 5}s;
                    pointer-events: none;
                `;
                this.container.appendChild(particle);
            }

            const style = document.createElement('style');
            style.textContent = `
                @keyframes heroParticleFloat {
                    0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.3; }
                    25% { transform: translate(${Math.random() * 60 - 30}px, ${Math.random() * 60 - 30}px) scale(1.2); opacity: 0.6; }
                    50% { transform: translate(${Math.random() * 80 - 40}px, ${Math.random() * 80 - 40}px) scale(0.8); opacity: 0.4; }
                    75% { transform: translate(${Math.random() * 50 - 25}px, ${Math.random() * 50 - 25}px) scale(1.1); opacity: 0.5; }
                }
            `;
            document.head.appendChild(style);
        }
    };

    /* ==================== STATISTICS ENGINE ==================== */
    const StatisticsEngine = {
        observer: null,

        init() {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const statNumbers = entry.target.querySelectorAll('.stat-number');
                        statNumbers.forEach(num => CounterEngine.animateCounter(num));

                        const networkStats = entry.target.querySelectorAll('.network-stat-value');
                        networkStats.forEach(num => CounterEngine.animateCounter(num));

                        const aiMetrics = entry.target.querySelectorAll('.ai-metric-value');
                        aiMetrics.forEach(num => CounterEngine.animateCounter(num));
                    }
                });
            }, { threshold: 0.2 });

            document.querySelectorAll('.stats-grid, .network-stats, .ai-feature-card').forEach(el => {
                this.observer.observe(el);
            });
        }
    };

    /* ==================== TYPING EFFECT FOR HERO ==================== */
    const TypingEffect = {
        init() {
            const badge = document.querySelector('.hero-badge');
            if (!badge) return;

            const texts = [
                'Next Generation Technology Platform',
                'Quantum Computing Revolution',
                'AI-Powered Future Solutions',
                'Building Tomorrow\'s Infrastructure'
            ];

            let textIndex = 0;
            let charIndex = 0;
            let isDeleting = false;
            const textNode = badge.childNodes[badge.childNodes.length - 1];

            const type = () => {
                const currentText = texts[textIndex];

                if (isDeleting) {
                    charIndex--;
                } else {
                    charIndex++;
                }

                if (textNode) {
                    textNode.textContent = ' ' + currentText.substring(0, charIndex);
                }

                let typeSpeed = isDeleting ? 30 : 60;

                if (!isDeleting && charIndex === currentText.length) {
                    typeSpeed = 2500;
                    isDeleting = true;
                } else if (isDeleting && charIndex === 0) {
                    isDeleting = false;
                    textIndex = (textIndex + 1) % texts.length;
                    typeSpeed = 500;
                }

                setTimeout(type, typeSpeed);
            };

            setTimeout(type, 3000);
        }
    };

    /* ==================== GLOW CARD EFFECT ==================== */
    const GlowCards = {
        init() {
            const cards = document.querySelectorAll('.tech-card, .product-card, .lab-card, .stat-card');
            cards.forEach(card => {
                card.addEventListener('mouseenter', () => {
                    card.style.setProperty('--glow-opacity', '1');
                });
                card.addEventListener('mouseleave', () => {
                    card.style.setProperty('--glow-opacity', '0');
                });
            });
        }
    };

    /* ==================== SVG GRADIENT DEFINITION ==================== */
    const SVGDefs = {
        init() {
            const svgNS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(svgNS, 'svg');
            svg.setAttribute('width', '0');
            svg.setAttribute('height', '0');
            svg.style.position = 'absolute';

            const defs = document.createElementNS(svgNS, 'defs');
            const gradient = document.createElementNS(svgNS, 'linearGradient');
            gradient.setAttribute('id', 'healthGradient');
            gradient.setAttribute('x1', '0%');
            gradient.setAttribute('y1', '0%');
            gradient.setAttribute('x2', '100%');
            gradient.setAttribute('y2', '0%');

            const stop1 = document.createElementNS(svgNS, 'stop');
            stop1.setAttribute('offset', '0%');
            stop1.setAttribute('stop-color', '#00ff88');

            const stop2 = document.createElementNS(svgNS, 'stop');
            stop2.setAttribute('offset', '100%');
            stop2.setAttribute('stop-color', '#00f0ff');

            gradient.appendChild(stop1);
            gradient.appendChild(stop2);
            defs.appendChild(gradient);
            svg.appendChild(defs);
            document.body.appendChild(svg);
        }
    };

    /* ==================== PERFORMANCE MONITOR ==================== */
    const PerformanceMonitor = {
        init() {
            // Reduce animation complexity on low-end devices
            if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) {
                document.documentElement.style.setProperty('--transition-slow', '0.4s ease');
                const canvas = document.getElementById('space-canvas');
                if (canvas) {
                    canvas.style.opacity = '0.5';
                }
            }

            // Pause animations when tab is not visible
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    document.body.classList.add('animations-paused');
                } else {
                    document.body.classList.remove('animations-paused');
                }
            });

            const pauseStyle = document.createElement('style');
            pauseStyle.textContent = `
                .animations-paused *,
                .animations-paused *::before,
                .animations-paused *::after {
                    animation-play-state: paused !important;
                }
            `;
            document.head.appendChild(pauseStyle);
        }
    };

    /* ==================== INITIALIZE ALL MODULES ==================== */
    const App = {
        init() {
            document.body.style.overflow = 'hidden';

            // Core systems
            LoadingScreen.init();
            SpaceCanvas.init();
            Navigation.init();
            BackToTop.init();
            SmoothScroll.init();
            FAQSystem.init();
            TechFilter.init();
            ContactForm.init();
            SVGDefs.init();

            // Visual effects
            FloatingElements.init();
            HeroParticles.init();
            GlowCards.init();
            ParallaxScroll.init();
            BackgroundIntensity.init();
            TypingEffect.init();

            // Data engines
            DashboardEngine.init();
            SectionController.init();
            StatisticsEngine.init();
            PerformanceMonitor.init();

            // Log
            console.log('%c⬡ QuantumX System Initialized', 'color: #00f0ff; font-size: 16px; font-weight: bold;');
            console.log('%cDeveloped by Ramez', 'color: #7b2fff; font-size: 12px;');
        }
    };

    // Boot
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => App.init());
    } else {
        App.init();
    }

})();