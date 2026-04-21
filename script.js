/* ═══════════════════════════════════════════════════════════════
   QuantumX Technologies — Premium JavaScript
   3D Atom, Particles, Network, Animations & Interactions
   ═══════════════════════════════════════════════════════════════ */

(function () {
    'use strict';

    // ── Global State ────────────────────────────────────────────
    const mouse = { x: 0, y: 0, nx: 0.5, ny: 0.5 };
    let scrollY = 0;

    // ═══════════════════════════════════════════════════════════
    // 1. PARTICLE BACKGROUND
    // ═══════════════════════════════════════════════════════════
    function initParticles() {
        const canvas = document.getElementById('particleCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let particles = [];
        let w, h;

        function resize() {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        class Particle {
            constructor() {
                this.reset();
            }
            reset() {
                this.x = Math.random() * w;
                this.y = Math.random() * h;
                this.size = Math.random() * 1.5 + 0.3;
                this.speedX = (Math.random() - 0.5) * 0.3;
                this.speedY = (Math.random() - 0.5) * 0.3;
                this.opacity = Math.random() * 0.5 + 0.1;
                this.pulseSpeed = Math.random() * 0.02 + 0.005;
                this.pulsePhase = Math.random() * Math.PI * 2;
            }
            update(t) {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.x < 0 || this.x > w) this.speedX *= -1;
                if (this.y < 0 || this.y > h) this.speedY *= -1;
                this.currentOpacity = this.opacity * (0.5 + 0.5 * Math.sin(t * this.pulseSpeed + this.pulsePhase));
            }
            draw(ctx) {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 212, 255, ${this.currentOpacity})`;
                ctx.fill();
            }
        }

        const count = Math.min(Math.floor((w * h) / 12000), 120);
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }

        let time = 0;
        function animate() {
            ctx.clearRect(0, 0, w, h);
            time++;

            particles.forEach(p => {
                p.update(time);
                p.draw(ctx);
            });

            // Draw subtle connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        const alpha = (1 - dist / 120) * 0.06;
                        ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }

            requestAnimationFrame(animate);
        }
        animate();
    }

    // ═══════════════════════════════════════════════════════════
    // 2. 3D ATOM ANIMATION (Hero)
    // ═══════════════════════════════════════════════════════════
    function initAtom() {
        const canvas = document.getElementById('atomCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let w, h, cx, cy;

        function resize() {
            const rect = canvas.parentElement.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = rect.width;
            h = rect.height;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cx = w / 2;
            cy = h / 2;
        }
        resize();
        window.addEventListener('resize', resize);

        const orbits = [
            { tilt: 0.3, rotation: 0, speed: 0.008, radiusX: 160, radiusY: 55, electrons: [0, Math.PI] },
            { tilt: -0.5, rotation: 1.1, speed: 0.012, radiusX: 150, radiusY: 50, electrons: [Math.PI / 2] },
            { tilt: 0.8, rotation: 2.2, speed: 0.01, radiusX: 155, radiusY: 52, electrons: [Math.PI * 1.3, Math.PI * 0.3] },
        ];

        // Particle trails
        const trails = [];
        class Trail {
            constructor(x, y, color) {
                this.x = x;
                this.y = y;
                this.life = 1;
                this.decay = 0.02 + Math.random() * 0.02;
                this.size = 1 + Math.random() * 1.5;
                this.color = color;
            }
            update() {
                this.life -= this.decay;
            }
            draw(ctx) {
                if (this.life <= 0) return;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size * this.life, 0, Math.PI * 2);
                ctx.fillStyle = this.color.replace('1)', `${this.life * 0.5})`);
                ctx.fill();
            }
        }

        let time = 0;

        function drawOrbitPath(orbit) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(orbit.rotation);

            ctx.beginPath();
            for (let a = 0; a <= Math.PI * 2; a += 0.02) {
                const x = Math.cos(a) * orbit.radiusX;
                const rawY = Math.sin(a) * orbit.radiusY;
                const y = rawY * Math.cos(orbit.tilt);
                if (a === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();

            // Metallic gradient on orbit
            const gradient = ctx.createLinearGradient(-orbit.radiusX, 0, orbit.radiusX, 0);
            gradient.addColorStop(0, 'rgba(192, 200, 216, 0.08)');
            gradient.addColorStop(0.5, 'rgba(192, 200, 216, 0.2)');
            gradient.addColorStop(1, 'rgba(192, 200, 216, 0.08)');
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.8;
            ctx.stroke();

            // Glow on orbit
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.04)';
            ctx.lineWidth = 6;
            ctx.stroke();

            ctx.restore();
        }

        function drawElectron(orbit, angle) {
            const x = Math.cos(angle) * orbit.radiusX;
            const rawY = Math.sin(angle) * orbit.radiusY;
            const y = rawY * Math.cos(orbit.tilt);

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(orbit.rotation);

            // Trail
            const worldX = cx + x * Math.cos(orbit.rotation) - y * Math.sin(orbit.rotation);
            const worldY = cy + x * Math.sin(orbit.rotation) + y * Math.cos(orbit.rotation);
            trails.push(new Trail(worldX, worldY, 'rgba(0, 212, 255, 1)'));

            // Glow
            const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, 20);
            glowGradient.addColorStop(0, 'rgba(0, 212, 255, 0.4)');
            glowGradient.addColorStop(1, 'rgba(0, 212, 255, 0)');
            ctx.fillStyle = glowGradient;
            ctx.fillRect(x - 20, y - 20, 40, 40);

            // Electron sphere - metallic gradient
            const electronGradient = ctx.createRadialGradient(x - 1.5, y - 1.5, 0, x, y, 5);
            electronGradient.addColorStop(0, '#FFFFFF');
            electronGradient.addColorStop(0.3, '#E0E4EC');
            electronGradient.addColorStop(0.7, '#C0C8D8');
            electronGradient.addColorStop(1, '#8892A4');
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fillStyle = electronGradient;
            ctx.fill();

            ctx.restore();
        }

        function drawCore() {
            // Core outer glow
            const outerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80);
            outerGlow.addColorStop(0, 'rgba(0, 212, 255, 0.15)');
            outerGlow.addColorStop(0.5, 'rgba(123, 97, 255, 0.05)');
            outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = outerGlow;
            ctx.fillRect(cx - 80, cy - 80, 160, 160);

            // Core sphere
            const coreSize = 22 + Math.sin(time * 0.03) * 3;
            const coreGradient = ctx.createRadialGradient(cx - 4, cy - 4, 0, cx, cy, coreSize);
            coreGradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            coreGradient.addColorStop(0.2, 'rgba(0, 212, 255, 0.8)');
            coreGradient.addColorStop(0.5, 'rgba(0, 153, 204, 0.6)');
            coreGradient.addColorStop(0.8, 'rgba(123, 97, 255, 0.3)');
            coreGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.beginPath();
            ctx.arc(cx, cy, coreSize, 0, Math.PI * 2);
            ctx.fillStyle = coreGradient;
            ctx.fill();

            // Inner bright spot
            const innerGlow = ctx.createRadialGradient(cx - 3, cy - 3, 0, cx, cy, 10);
            innerGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            innerGlow.addColorStop(1, 'rgba(0, 212, 255, 0)');
            ctx.beginPath();
            ctx.arc(cx, cy, 10, 0, Math.PI * 2);
            ctx.fillStyle = innerGlow;
            ctx.fill();
        }

        // Energy ring around core
        function drawEnergyRing() {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(time * 0.005);
            
            const ringRadius = 35 + Math.sin(time * 0.02) * 3;
            ctx.beginPath();
            ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(0, 212, 255, ${0.1 + Math.sin(time * 0.03) * 0.05})`;
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 8]);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.restore();
        }

        function animate() {
            ctx.clearRect(0, 0, w, h);
            time++;

            // Mouse-based parallax for atom
            const mx = (mouse.nx - 0.5) * 20;
            const my = (mouse.ny - 0.5) * 20;

            ctx.save();
            ctx.translate(mx, my);

            // Draw trails
            for (let i = trails.length - 1; i >= 0; i--) {
                trails[i].update();
                trails[i].draw(ctx);
                if (trails[i].life <= 0) trails.splice(i, 1);
            }

            // Keep trails manageable
            while (trails.length > 200) trails.shift();

            // Draw orbit paths (back)
            orbits.forEach(drawOrbitPath);

            // Draw energy ring
            drawEnergyRing();

            // Draw core
            drawCore();

            // Draw electrons
            orbits.forEach(orbit => {
                orbit.electrons.forEach(baseAngle => {
                    const angle = baseAngle + time * orbit.speed;
                    drawElectron(orbit, angle);
                });
            });

            ctx.restore();

            requestAnimationFrame(animate);
        }
        animate();
    }

    // ═══════════════════════════════════════════════════════════
    // 3. QUANTUM NETWORK VISUALIZATION
    // ═══════════════════════════════════════════════════════════
    function initNetwork() {
        const canvas = document.getElementById('networkCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let w, h, cx, cy;

        function resize() {
            const rect = canvas.parentElement.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = rect.width;
            h = rect.height;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cx = w / 2;
            cy = h / 2;
        }
        resize();
        window.addEventListener('resize', resize);

        let time = 0;
        const nodeAngles = [0, 72, 144, 216, 288].map(d => d * Math.PI / 180);
        let radius = Math.min(w, h) * 0.34;

        function animate() {
            resize();
            radius = Math.min(w, h) * 0.34;
            ctx.clearRect(0, 0, w, h);
            time++;

            // Central glow
            const centerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60);
            centerGlow.addColorStop(0, `rgba(0, 212, 255, ${0.2 + Math.sin(time * 0.02) * 0.1})`);
            centerGlow.addColorStop(0.5, 'rgba(0, 212, 255, 0.05)');
            centerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = centerGlow;
            ctx.beginPath();
            ctx.arc(cx, cy, 60, 0, Math.PI * 2);
            ctx.fill();

            // Core sphere
            const coreGrad = ctx.createRadialGradient(cx - 4, cy - 4, 0, cx, cy, 25);
            coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
            coreGrad.addColorStop(0.3, 'rgba(0, 212, 255, 0.5)');
            coreGrad.addColorStop(1, 'rgba(0, 212, 255, 0)');
            ctx.beginPath();
            ctx.arc(cx, cy, 25, 0, Math.PI * 2);
            ctx.fillStyle = coreGrad;
            ctx.fill();

            // Draw connections to nodes
            nodeAngles.forEach((angle, i) => {
                const nx = cx + Math.cos(angle) * radius;
                const ny = cy + Math.sin(angle) * radius;

                // Connection line with animated pulse
                const gradient = ctx.createLinearGradient(cx, cy, nx, ny);
                gradient.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
                gradient.addColorStop(0.5, `rgba(0, 212, 255, ${0.1 + Math.sin(time * 0.03 + i) * 0.1})`);
                gradient.addColorStop(1, 'rgba(0, 212, 255, 0.2)');

                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(nx, ny);
                ctx.strokeStyle = gradient;
                ctx.lineWidth = 1.5;
                ctx.stroke();

                // Glow line
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(nx, ny);
                ctx.strokeStyle = 'rgba(0, 212, 255, 0.03)';
                ctx.lineWidth = 6;
                ctx.stroke();

                // Traveling pulse along connection
                const pulseProgress = (time * 0.01 + i * 0.2) % 1;
                const px = cx + (nx - cx) * pulseProgress;
                const py = cy + (ny - cy) * pulseProgress;
                const pulseGlow = ctx.createRadialGradient(px, py, 0, px, py, 8);
                pulseGlow.addColorStop(0, 'rgba(0, 212, 255, 0.6)');
                pulseGlow.addColorStop(1, 'rgba(0, 212, 255, 0)');
                ctx.beginPath();
                ctx.arc(px, py, 8, 0, Math.PI * 2);
                ctx.fillStyle = pulseGlow;
                ctx.fill();

                // Node-to-node connections (pentagon)
                const nextAngle = nodeAngles[(i + 1) % nodeAngles.length];
                const nnx = cx + Math.cos(nextAngle) * radius;
                const nny = cy + Math.sin(nextAngle) * radius;
                ctx.beginPath();
                ctx.moveTo(nx, ny);
                ctx.lineTo(nnx, nny);
                ctx.strokeStyle = `rgba(123, 97, 255, ${0.05 + Math.sin(time * 0.02 + i * 0.5) * 0.03})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
            });

            // Outer orbital ring
            ctx.beginPath();
            ctx.arc(cx, cy, radius + 30, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.03)';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 12]);
            ctx.stroke();
            ctx.setLineDash([]);

            requestAnimationFrame(animate);
        }
        animate();
    }

    // ═══════════════════════════════════════════════════════════
    // 4. NAVBAR SCROLL EFFECTS
    // ═══════════════════════════════════════════════════════════
    function initNavbar() {
        const navbar = document.getElementById('navbar');
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('navMenu');
        const navLinks = document.querySelectorAll('.nav-link');

        window.addEventListener('scroll', () => {
            scrollY = window.pageYOffset;
            if (scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

        // Mobile menu
        if (hamburger) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('open');
            });
        }

        // Active nav link on scroll
        const sections = document.querySelectorAll('section[id]');
        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 200;
                if (window.pageYOffset >= sectionTop) {
                    current = section.getAttribute('id');
                }
            });
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });

        // Close mobile menu on link click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger?.classList.remove('active');
                navMenu?.classList.remove('open');
            });
        });
    }

    // ═══════════════════════════════════════════════════════════
    // 5. SCROLL ANIMATIONS
    // ═══════════════════════════════════════════════════════════
    function initScrollAnimations() {
        const elements = document.querySelectorAll('[data-animate]');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.dataset.delay || 0;
                    setTimeout(() => {
                        entry.target.classList.add('animate-in');
                    }, delay * 120);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        elements.forEach(el => observer.observe(el));
    }

    // ═══════════════════════════════════════════════════════════
    // 6. COUNTER ANIMATION
    // ═══════════════════════════════════════════════════════════
    function initCounters() {
        const counters = document.querySelectorAll('.stat-number');
        let animated = false;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animated) {
                    animated = true;
                    counters.forEach(counter => {
                        const target = parseInt(counter.dataset.target);
                        let current = 0;
                        const increment = target / 60;
                        const timer = setInterval(() => {
                            current += increment;
                            if (current >= target) {
                                counter.textContent = target;
                                clearInterval(timer);
                            } else {
                                counter.textContent = Math.floor(current);
                            }
                        }, 25);
                    });
                }
            });
        }, { threshold: 0.5 });

        const statsSection = document.querySelector('.hero-stats');
        if (statsSection) observer.observe(statsSection);
    }

    // ═══════════════════════════════════════════════════════════
    // 7. CURSOR GLOW
    // ═══════════════════════════════════════════════════════════
    function initCursorGlow() {
        const glow = document.getElementById('cursorGlow');
        if (!glow) return;

        let glowX = 0, glowY = 0;

        document.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.nx = e.clientX / window.innerWidth;
            mouse.ny = e.clientY / window.innerHeight;
        });

        function animateGlow() {
            glowX += (mouse.x - glowX) * 0.08;
            glowY += (mouse.y - glowY) * 0.08;
            glow.style.transform = `translate(${glowX - 200}px, ${glowY - 200}px)`;
            requestAnimationFrame(animateGlow);
        }
        animateGlow();
    }

    // ═══════════════════════════════════════════════════════════
    // 8. CARD HOVER GLOW TRACKING
    // ═══════════════════════════════════════════════════════════
    function initCardGlow() {
        const cards = document.querySelectorAll('.service-card');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty('--mouse-x', x + '%');
                card.style.setProperty('--mouse-y', y + '%');
            });
        });
    }

    // ═══════════════════════════════════════════════════════════
    // 9. PROJECT CARD 3D TILT
    // ═══════════════════════════════════════════════════════════
    function initCardTilt() {
        const cards = document.querySelectorAll('.project-card');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                const tiltX = (y - 0.5) * -8;
                const tiltY = (x - 0.5) * 8;
                card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
            });
        });
    }

    // ═══════════════════════════════════════════════════════════
    // 10. BUTTON RIPPLE EFFECT
    // ═══════════════════════════════════════════════════════════
    function initButtonRipple() {
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', function (e) {
                const rect = btn.getBoundingClientRect();
                const ripple = document.createElement('span');
                const size = Math.max(rect.width, rect.height);
                ripple.style.cssText = `
                    position:absolute;
                    border-radius:50%;
                    background:rgba(255,255,255,0.3);
                    width:${size}px;height:${size}px;
                    left:${e.clientX - rect.left - size / 2}px;
                    top:${e.clientY - rect.top - size / 2}px;
                    transform:scale(0);
                    animation:ripple 0.6s ease-out;
                    pointer-events:none;
                `;
                btn.appendChild(ripple);
                setTimeout(() => ripple.remove(), 600);
            });
        });

        // Add ripple animation
        const style = document.createElement('style');
        style.textContent = `@keyframes ripple{to{transform:scale(2.5);opacity:0;}}`;
        document.head.appendChild(style);
    }

    // ═══════════════════════════════════════════════════════════
    // 11. SMOOTH SCROLL
    // ═══════════════════════════════════════════════════════════
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    const offset = 80;
                    const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                    window.scrollTo({ top, behavior: 'smooth' });
                }
            });
        });
    }

    // ═══════════════════════════════════════════════════════════
    // INIT ALL
    // ═══════════════════════════════════════════════════════════
    document.addEventListener('DOMContentLoaded', () => {
        initParticles();
        initAtom();
        initNetwork();
        initNavbar();
        initScrollAnimations();
        initCounters();
        initCursorGlow();
        initCardGlow();
        initCardTilt();
        initButtonRipple();
        initSmoothScroll();
    });

})();
