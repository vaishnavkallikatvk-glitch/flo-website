document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // FAQ Accordion with aria-expanded support
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentElement;
            const isActive = item.classList.toggle('active');
            question.setAttribute('aria-expanded', String(isActive));
        });
    });

    // Touch & keyboard flip support for Flavor cards
    document.querySelectorAll('.flavor-card').forEach(card => {
        if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
        card.setAttribute('aria-expanded', 'false');

        const toggleFlip = (event) => {
            if (event.target.closest('a, button')) return;
            const isFlipped = card.classList.toggle('flipped');
            card.setAttribute('aria-expanded', String(isFlipped));
        };

        card.addEventListener('click', toggleFlip);
        card.addEventListener('keydown', (event) => {
            if (event.target !== card) return;
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleFlip(event);
            } else if (event.key === 'Escape' && card.classList.contains('flipped')) {
                card.classList.remove('flipped');
                card.setAttribute('aria-expanded', 'false');
            }
        });
    });

    // Touch & keyboard support for Nutrition Facts tooltips
    const tooltipItems = document.querySelectorAll('.tooltip-container');
    tooltipItems.forEach(item => {
        if (!item.hasAttribute('tabindex')) item.setAttribute('tabindex', '0');
        item.addEventListener('click', (event) => {
            event.stopPropagation();
            const willOpen = !item.classList.contains('active');
            tooltipItems.forEach(other => other.classList.remove('active'));
            if (willOpen) item.classList.add('active');
        });
        item.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                item.classList.remove('active');
                item.blur();
            }
        });
    });
    document.addEventListener('click', () => {
        tooltipItems.forEach(item => item.classList.remove('active'));
    });

    // Hero Video pause/play control & reduced-motion handling
    const heroVideo = document.querySelector('.video-showcase video');
    const videoToggle = document.querySelector('[data-video-toggle]');
    if (heroVideo && videoToggle) {
        const syncToggleLabel = () => {
            const isPaused = heroVideo.paused;
            videoToggle.textContent = isPaused ? 'Play Video' : 'Pause Video';
            videoToggle.setAttribute('aria-pressed', String(isPaused));
        };

        if (prefersReducedMotion) {
            heroVideo.pause();
        }
        syncToggleLabel();
        // Autoplay can start after this script runs, so follow the video's real state
        heroVideo.addEventListener('play', syncToggleLabel);
        heroVideo.addEventListener('pause', syncToggleLabel);

        videoToggle.addEventListener('click', () => {
            if (heroVideo.paused) {
                heroVideo.play().catch(() => {});
            } else {
                heroVideo.pause();
            }
            syncToggleLabel();
        });
    }

    // Rising bubbles behind the hero cans (paused off-screen, in hidden tabs and with reduced motion)
    const canvas = document.getElementById('bubbleCanvas');
    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let bubbles = [];
        let animId = null;
        let onScreen = true;

        const makeBubble = (y) => ({
            x: 18 + Math.random() * (width - 36), // keep whole bubbles inside the canvas
            y,
            r: 1.5 + Math.random() ** 3 * 11,
            sway: Math.random() * Math.PI * 2
        });

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            bubbles = Array.from({ length: Math.round(width / 14) }, () => makeBubble(Math.random() * height));
        };

        const animate = () => {
            animId = null;
            if (document.hidden || !onScreen) return;
            ctx.clearRect(0, 0, width, height);
            bubbles.forEach((b, i) => {
                b.y -= 0.25 + b.r * 0.07;
                b.sway += 0.02;
                if (b.y < -b.r) {
                    b = bubbles[i] = makeBubble(height + 12);
                }
                const x = b.x + Math.sin(b.sway) * 4;
                // Fade in at the bottom and out near the top
                const fade = Math.max(0, Math.min(1, b.y / (height * 0.3), (height - b.y) / (height * 0.15)));
                ctx.beginPath();
                ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(190, 242, 220, ${0.1 * fade})`;
                ctx.fill();
                ctx.lineWidth = 1;
                ctx.strokeStyle = `rgba(215, 255, 240, ${0.45 * fade})`;
                ctx.stroke();
                if (b.r > 4) {
                    ctx.beginPath();
                    ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.18, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * fade})`;
                    ctx.fill();
                }
            });
            animId = requestAnimationFrame(animate);
        };
        const start = () => {
            if (!animId) animId = requestAnimationFrame(animate);
        };

        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', start);
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                onScreen = entry.isIntersecting;
                start();
            }).observe(canvas);
        }
        resize();
        start();
    }

    // Hydration Fill Mouse Hover Tracking
    const nutritionLabel = document.querySelector('.nutrition-label');
    const hydrationFill = document.querySelector('.hydration-fill');
    if (nutritionLabel && hydrationFill && !prefersReducedMotion) {
        let lastMouseY = 0;
        let isHovered = false;

        const updateFill = () => {
            if (!isHovered) return;
            const rect = nutritionLabel.getBoundingClientRect();
            const yOffset = lastMouseY - rect.top;
            const fillPercentage = Math.max(0, Math.min(100, ((rect.height - yOffset) / rect.height) * 100));
            hydrationFill.style.height = `${fillPercentage}%`;
        };

        nutritionLabel.addEventListener('mousemove', (e) => {
            isHovered = true;
            lastMouseY = e.clientY;
            updateFill();
        });

        window.addEventListener('scroll', () => {
            if (isHovered) updateFill();
        }, { passive: true });

        nutritionLabel.addEventListener('mouseleave', () => {
            isHovered = false;
            hydrationFill.style.height = '0%';
        });
    }

    // Accessible Mobile Menu Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (mobileToggle && navLinks) {
        const navItems = navLinks.querySelectorAll('a');

        const setMenuOpen = (open) => {
            mobileToggle.classList.toggle('active', open);
            navLinks.classList.toggle('active', open);
            mobileToggle.setAttribute('aria-expanded', String(open));
            document.body.classList.toggle('nav-open', open);
        };

        mobileToggle.setAttribute('aria-expanded', 'false');
        if (navLinks.id) {
            mobileToggle.setAttribute('aria-controls', navLinks.id);
        }

        mobileToggle.addEventListener('click', () => {
            setMenuOpen(!navLinks.classList.contains('active'));
        });

        navItems.forEach(item => {
            item.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navLinks.classList.contains('active')) {
                setMenuOpen(false);
                mobileToggle.focus();
            }
        });
    }
});
