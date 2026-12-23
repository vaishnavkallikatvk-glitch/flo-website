document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Gracefully hide broken bento background images (CSP-safe replacement for inline onerror)
    document.querySelectorAll('.bento-bg').forEach(img => {
        img.addEventListener('error', () => {
            img.style.display = 'none';
        });
    });

    // FAQ Accordion with aria-expanded support
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentElement;
            const isActive = item.classList.toggle('active');
            question.setAttribute('aria-expanded', String(isActive));
        });
    });

    // Touch & keyboard flip support for Bento and Flavor cards
    document.querySelectorAll('.bento-item, .flavor-card').forEach(card => {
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

    // Procedural Lightning Canvas Engine (paused when hidden or reduced motion requested)
    const canvas = document.getElementById('lightningCanvas');
    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let bolts = [];
        let animId = null;
        let strikeTimer = null;

        function resize() {
            width = canvas.parentElement.clientWidth * 1.5;
            height = canvas.parentElement.clientHeight * 1.5;
            canvas.width = width;
            canvas.height = height;
        }
        window.addEventListener('resize', resize);
        resize();

        class Bolt {
            constructor(startX, startY, endY, branchProbability, thickness) {
                this.path = [{ x: startX, y: startY }];
                this.thickness = thickness;
                this.alpha = 1.0;
                this.branches = [];

                let currentX = startX;
                let currentY = startY;

                while (currentY < endY) {
                    currentY += Math.random() * 25 + 10;
                    currentX -= Math.random() * 35 + 5;
                    this.path.push({ x: currentX, y: currentY });

                    if (Math.random() < branchProbability && thickness > 1) {
                        const branchEndY = currentY + (endY - currentY) * (Math.random() * 0.6 + 0.2);
                        this.branches.push(new Bolt(currentX, currentY, branchEndY, branchProbability * 0.4, thickness - 0.8));
                    }
                }
            }

            draw() {
                if (this.alpha <= 0) return;

                ctx.beginPath();
                ctx.moveTo(this.path[0].x, this.path[0].y);
                for (let i = 1; i < this.path.length; i++) {
                    ctx.lineTo(this.path[i].x, this.path[i].y);
                }

                ctx.strokeStyle = `rgba(220, 245, 255, ${this.alpha})`;
                ctx.lineWidth = this.thickness;
                ctx.lineJoin = 'miter';
                ctx.shadowBlur = this.thickness * 4;
                ctx.shadowColor = `rgba(100, 200, 255, ${this.alpha})`;
                ctx.stroke();

                this.branches.forEach(branch => {
                    branch.alpha = this.alpha;
                    branch.draw();
                });

                this.alpha -= 0.08;
            }
        }

        function animateLightning() {
            if (document.hidden) {
                animId = null;
                return;
            }

            if (bolts.length === 0) {
                ctx.clearRect(0, 0, width, height);
                animId = null;
                return;
            }

            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.fillRect(0, 0, width, height);
            ctx.globalCompositeOperation = 'source-over';

            for (let i = bolts.length - 1; i >= 0; i--) {
                bolts[i].draw();
                if (bolts[i].alpha <= 0) {
                    bolts.splice(i, 1);
                }
            }

            animId = requestAnimationFrame(animateLightning);
        }

        function scheduleStrike(delay) {
            clearTimeout(strikeTimer);
            strikeTimer = setTimeout(() => {
                if (!document.hidden && width > 0 && height > 0) {
                    const numBolts = Math.floor(Math.random() * 3) + 1;
                    for (let i = 0; i < numBolts; i++) {
                        const startX = width * (0.6 + Math.random() * 0.4);
                        bolts.push(new Bolt(startX, 0, height, 0.15, 3));
                    }
                    if (!animId) {
                        animId = requestAnimationFrame(animateLightning);
                    }
                }
                scheduleStrike(Math.random() * 6000 + 2500);
            }, delay);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                if (animId) {
                    cancelAnimationFrame(animId);
                    animId = null;
                }
            } else if (bolts.length > 0 && !animId) {
                animId = requestAnimationFrame(animateLightning);
            }
        });

        scheduleStrike(1500);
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
