import './style.css';

// ==========================================
// Particle System
// ==========================================
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationId = null;
  let isHeroVisible = true;
  let isTabVisible = true;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + Math.random() * 100;
      this.size = Math.random() * 3 + 1;
      this.speedY = -(Math.random() * 0.5 + 0.2);
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.color = ['#00ff88', '#ffdd00', '#ff6600'][Math.floor(Math.random() * 3)];
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX;

      if (this.y < -10) {
        this.reset();
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.opacity;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // Create particles
  const particleCount = Math.min(80, Math.floor(window.innerWidth / 15));
  for (let i = 0; i < particleCount; i++) {
    const p = new Particle();
    p.y = Math.random() * canvas.height; // Start spread across screen
    particles.push(p);
  }

  function startLoop() {
    if (animationId === null && isHeroVisible && isTabVisible) {
      animationId = requestAnimationFrame(animate);
    }
  }

  function stopLoop() {
    if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    animationId = requestAnimationFrame(animate);
  }

  // Pause when hero section is off-screen
  const heroSection = document.getElementById('hero');
  if (heroSection) {
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        isHeroVisible = entry.isIntersecting;
        if (isHeroVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      });
    }, { threshold: 0 });
    heroObserver.observe(heroSection);
  }

  // Pause when tab is hidden
  document.addEventListener('visibilitychange', () => {
    isTabVisible = !document.hidden;
    if (isTabVisible) {
      startLoop();
    } else {
      stopLoop();
    }
  });

  startLoop();
}

// ==========================================
// Scroll Animations (IntersectionObserver)
// ==========================================
function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll');

  // Assign stable stagger delays based on sibling position within parent
  elements.forEach(el => {
    const parent = el.parentElement;
    const siblings = Array.from(parent.querySelectorAll(':scope > .animate-on-scroll'));
    const stableIndex = siblings.indexOf(el);
    el.setAttribute('data-delay', String(stableIndex * 100));
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

// ==========================================
// Smooth Scrolling
// ==========================================
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const offsetTop = target.offsetTop - 70; // Account for fixed nav
        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });
}

// ==========================================
// Copy to Clipboard
// ==========================================
function initCopyToClipboard() {
  const copyBtn = document.getElementById('copy-btn');
  const contractAddress = document.getElementById('contract-address');

  if (!copyBtn || !contractAddress) return;

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(contractAddress.textContent);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = contractAddress.textContent;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }

    copyBtn.classList.add('copied');
    setTimeout(() => {
      copyBtn.classList.remove('copied');
    }, 2000);
  });
}

// ==========================================
// Mobile Menu
// ==========================================
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });
}

// ==========================================
// Counter Animation
// ==========================================
function initCounterAnimation() {
  const counters = document.querySelectorAll('.tokenomics-value[data-target]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-target'));
        if (isNaN(target)) return;

        animateCounter(el, target);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el, target) {
  const duration = 2000;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);

    if (target === 0) {
      el.textContent = '0%';
    } else {
      el.textContent = formatNumber(current);
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      if (target === 0) {
        el.textContent = '0%';
      } else {
        el.textContent = formatNumber(target);
      }
    }
  }

  requestAnimationFrame(update);
}

function formatNumber(num) {
  if (num >= 1000000000000) {
    return '1,000,000,000,000';
  }
  return num.toLocaleString();
}

// ==========================================
// Parallax Effect
// ==========================================
function initParallax() {
  const heroElements = document.querySelectorAll('.floating-element');
  const heroContent = document.querySelector('.hero-content');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const heroHeight = window.innerHeight;

        if (scrollY <= heroHeight) {
          heroElements.forEach((el, index) => {
            const speed = 0.3 + (index * 0.1);
            el.style.transform = `translateY(${scrollY * speed}px)`;
          });

          if (heroContent) {
            heroContent.style.transform = `translateY(${scrollY * 0.2}px)`;
            heroContent.style.opacity = 1 - (scrollY / heroHeight);
          }
        }

        ticking = false;
      });
      ticking = true;
    }
  });
}

// ==========================================
// Initialize Everything
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initScrollAnimations();
  initSmoothScroll();
  initCopyToClipboard();
  initMobileMenu();
  initCounterAnimation();
  initParallax();
});
