/* ═══════════════════════════════════════
   YOUSSEF MUSTAFA — Portfolio JavaScript
   ═══════════════════════════════════════ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbar();
  initMobileNav();
  initTypingAnimation();
  initScrollAnimations();
  initContactForm();
  initSmoothScroll();
  initCursorGlow();
  initScrollProgress();
  initCountUp();
  initTilt();
  initOpsLog();
});

/* ══════════════════════════════
   1. THEME TOGGLE
══════════════════════════════ */
function initTheme() {
  const toggle = document.getElementById('theme-toggle');
  const html = document.documentElement;
  const stored = localStorage.getItem('theme') || 'dark';

  html.setAttribute('data-theme', stored);

  toggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });
}

/* ══════════════════════════════
   2. NAVBAR SCROLL EFFECT
══════════════════════════════ */
function initNavbar() {
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a => {
          a.classList.remove('active');
          if (a.getAttribute('href') === `#${entry.target.id}`) {
            a.classList.add('active');
          }
        });
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(s => observer.observe(s));
}

/* ══════════════════════════════
   3. MOBILE NAV
══════════════════════════════ */
function initMobileNav() {
  const menuBtn = document.getElementById('menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const closeBtn = document.getElementById('mobile-close');
  const overlay = document.getElementById('overlay');

  function openMenu() {
    mobileNav.classList.add('open');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileNav.classList.remove('open');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  menuBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  overlay.addEventListener('click', closeMenu);

  document.querySelectorAll('#mobile-nav a').forEach(a => {
    a.addEventListener('click', closeMenu);
  });
}

/* ══════════════════════════════
   4. TYPING ANIMATION
══════════════════════════════ */
function initTypingAnimation() {
  const el = document.getElementById('typed-text');
  if (!el) return;

  const phrases = [
    'Cloud & DevSecOps Engineer',
    'Telecom × Cloud-Native × Security',
    'SIEM · CI/CD · Infrastructure-as-Code',
    '5G Core + AWS + Kubernetes',
    'Securing the Next-Gen Network',
  ];

  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let delay = 100;

  function type() {
    const current = phrases[phraseIdx];

    if (isDeleting) {
      el.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      delay = 45;
    } else {
      el.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      delay = 90;
    }

    if (!isDeleting && charIdx === current.length) {
      isDeleting = true;
      delay = 1800;
    }

    if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      delay = 300;
    }

    setTimeout(type, delay);
  }

  setTimeout(type, 600);
}

/* ══════════════════════════════
   5. SCROLL REVEAL
══════════════════════════════ */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.fade-up');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.08,
  });

  elements.forEach(el => observer.observe(el));
}

/* ══════════════════════════════
   6. CONTACT FORM (EmailJS)
══════════════════════════════ */
const EMAILJS_PUBLIC_KEY = 'LsvBy0n0DqhpYHLOl';
const EMAILJS_SERVICE_ID = 'service_f6yq9zj';
const EMAILJS_TEMPLATE_ID = 'template_gfs8ehd';

function initContactForm() {
  const btn = document.getElementById('submit-btn');
  if (!btn) return;
  const originalLabel = btn.textContent;

  if (window.emailjs) {
    window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  btn.addEventListener('click', (e) => {
    e.preventDefault();

    const name = document.getElementById('name')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const message = document.getElementById('message')?.value.trim();
    const subject = document.getElementById('subject')?.value || 'Portfolio inquiry';

    if (!name || !email || !message) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    btn.textContent = 'Sending...';
    btn.disabled = true;

    window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      name,
      email,
      subject,
      message,
      from_name: name,
      from_email: email,
      reply_to: email,
    })
      .then(() => {
        btn.textContent = 'Message Sent!';
        showToast("Message sent! I'll get back to you within 24 hours.", 'success');

        setTimeout(() => {
          btn.textContent = originalLabel;
          btn.disabled = false;
          document.getElementById('name').value = '';
          document.getElementById('email').value = '';
          document.getElementById('message').value = '';
          if (document.getElementById('subject')) document.getElementById('subject').selectedIndex = 0;
        }, 2500);
      })
      .catch((err) => {
        console.error('EmailJS error:', err);
        btn.textContent = originalLabel;
        btn.disabled = false;
        showToast('Something went wrong. Please try again.', 'error');
      });
  });
}

/* ══════════════════════════════
   7. TOAST NOTIFICATIONS
══════════════════════════════ */
function showToast(message, type = 'success') {
  document.querySelectorAll('.toast').forEach(t => t.remove());

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 350);
  }, 3800);
}

/* ══════════════════════════════
   8. SMOOTH SCROLL
══════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ══════════════════════════════
   9. CURSOR GLOW
══════════════════════════════ */
function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow || window.matchMedia('(pointer: coarse)').matches) return;

  window.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}

/* ══════════════════════════════
   10. SCROLL PROGRESS BAR
══════════════════════════════ */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
}

/* ══════════════════════════════
   11. STAT COUNT-UP
══════════════════════════════ */
function initCountUp() {
  const stats = document.querySelectorAll('.stat-num[data-count]');
  if (!stats.length) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.count);
    const isDecimal = el.dataset.decimal === 'true';
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = isDecimal ? value.toFixed(2) : Math.round(value);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = isDecimal ? target.toFixed(2) : target;
    }
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  stats.forEach(el => observer.observe(el));
}

/* ══════════════════════════════
   13. TILT EFFECT
══════════════════════════════ */
function initTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const cards = document.querySelectorAll('.project-card:not(.featured), .skill-category, .service-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const tiltX = ((y - centerY) / centerY) * -4;
      const tiltY = ((x - centerX) / centerX) * 4;

      card.style.transition = 'none';
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s ease-out';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });
}

/* ══════════════════════════════
   14. OPS LOG ROTATION
══════════════════════════════ */
function initOpsLog() {
  const log = document.getElementById('ops-log');
  if (!log) return;

  const messages = [
    '[OK] terraform apply — 12 resources',
    '[OK] splunk :: 0 anomalies detected',
    '[INFO] k8s rollout — api-gateway',
    '[OK] prometheus :: all targets up',
    '[INFO] ansible-playbook :: converged',
    '[OK] grafana :: SLA within bounds',
  ];

  let idx = 3;

  setInterval(() => {
    const lines = log.querySelectorAll('.log-line');
    if (lines.length) lines[0].remove();

    const newLine = document.createElement('div');
    newLine.className = 'log-line';
    newLine.textContent = messages[idx % messages.length];
    newLine.style.animationDelay = '0s';
    log.appendChild(newLine);
    idx++;
  }, 3200);
}
