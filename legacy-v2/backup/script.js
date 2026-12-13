/* ═══════════════════════════════════════
   YOUSSEF MUSTAFA — Portfolio JavaScript
   ═══════════════════════════════════════ */

'use strict';

/* ── DOM Ready ── */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbar();
  initMobileNav();
  initTypingAnimation();
  initScrollAnimations();
  initContactForm();
  initSmoothScroll();
  initInteractiveTerminal();
  initMouseAura();
  init3DTilt();
});

/* ══════════════════════════════
   1. THEME TOGGLE
══════════════════════════════ */
function initTheme() {
  const toggle = document.getElementById('theme-toggle');
  const html   = document.documentElement;
  const stored = localStorage.getItem('theme') || 'dark';

  html.setAttribute('data-theme', stored);
  updateToggleIcon(toggle, stored);

  toggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateToggleIcon(toggle, next);
  });
}

function updateToggleIcon(btn, theme) {
  btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  btn.title       = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
}

/* ══════════════════════════════
   2. NAVBAR SCROLL EFFECT
══════════════════════════════ */
function initNavbar() {
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // Highlight active nav link
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a');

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
  const menuBtn   = document.getElementById('menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const closeBtn  = document.getElementById('mobile-close');
  const overlay   = document.getElementById('overlay');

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

  // Close on link click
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
    'Cloud & DevOps Engineer',
    'Telecom × Cloud-Native',
    'Infrastructure Automation',
    '5G + AWS + Kubernetes',
    'Building the Future Stack',
  ];

  let phraseIdx = 0;
  let charIdx   = 0;
  let isDeleting = false;
  let delay      = 100;

  function type() {
    const current = phrases[phraseIdx];

    if (isDeleting) {
      el.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      delay = 50;
    } else {
      el.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      delay = 100;
    }

    if (!isDeleting && charIdx === current.length) {
      isDeleting = true;
      delay = 1800;
    }

    if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx  = (phraseIdx + 1) % phrases.length;
      delay = 300;
    }

    setTimeout(type, delay);
  }

  setTimeout(type, 600);
}

/* ══════════════════════════════
   5. SCROLL ANIMATIONS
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
   6. CONTACT FORM
══════════════════════════════ */
function initContactForm() {
  const btn = document.getElementById('submit-btn');
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();

    const name    = document.getElementById('name')?.value.trim();
    const email   = document.getElementById('email')?.value.trim();
    const message = document.getElementById('message')?.value.trim();

    if (!name || !email || !message) {
      showToast('⚠️ Please fill in all required fields.', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('⚠️ Please enter a valid email address.', 'error');
      return;
    }

    // AJAX form submission for Netlify
    btn.textContent = '⏳ Sending...';
    btn.disabled = true;

    const subject = document.getElementById('subject')?.value || '';
    const formData = new URLSearchParams();
    formData.append('form-name', 'contact');
    formData.append('name', name);
    formData.append('email', email);
    formData.append('subject', subject);
    formData.append('message', message);

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString()
    })
    .then(() => {
      btn.textContent = '✅ Message Sent!';
      showToast('🚀 Message sent! I\'ll get back to you within 24 hours.', 'success');

      // Reset
      setTimeout(() => {
        btn.textContent = '⚡ Send Message';
        btn.disabled = false;
        document.getElementById('name').value    = '';
        document.getElementById('email').value   = '';
        document.getElementById('message').value = '';
        if (document.getElementById('subject')) document.getElementById('subject').selectedIndex = 0;
      }, 2500);
    })
    .catch((error) => {
      btn.textContent = '⚡ Send Message';
      btn.disabled = false;
      showToast('⚠️ Oops! Something went wrong. Please try again.', 'error');
    });
  });
}

/* ══════════════════════════════
   7. TOAST NOTIFICATIONS
══════════════════════════════ */
function showToast(message, type = 'success') {
  // Remove existing
  document.querySelectorAll('.toast').forEach(t => t.remove());

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  Object.assign(toast.style, {
    position:     'fixed',
    bottom:       '28px',
    right:        '28px',
    background:   type === 'success' ? '#00e5c3' : '#ff6b35',
    color:        '#07090f',
    padding:      '14px 24px',
    borderRadius: '8px',
    fontFamily:   "'Outfit', sans-serif",
    fontWeight:   '600',
    fontSize:     '0.9rem',
    zIndex:       '9999',
    boxShadow:    '0 8px 32px #00000060',
    transform:    'translateY(20px)',
    opacity:      '0',
    transition:   'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
    maxWidth:     '360px',
  });

  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity   = '1';
    });
  });

  setTimeout(() => {
    toast.style.transform = 'translateY(20px)';
    toast.style.opacity   = '0';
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
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ══════════════════════════════
   9. INTERACTIVE TERMINAL
══════════════════════════════ */
function initInteractiveTerminal() {
  const input = document.getElementById('term-input');
  const termBody = document.querySelector('.terminal-body');
  const inputLine = document.getElementById('term-input-line');
  
  if (!input || !termBody || !inputLine) return;

  // Keep focus on input when clicking terminal
  termBody.addEventListener('click', () => {
    input.focus();
  });

  const commands = {
    'help': 'Available commands: whoami, skills, hire, clear',
    'whoami': 'Youssef Mustafa, Cloud & DevOps Engineer building the future.',
    'skills': 'AWS, Docker, K8s, Terraform, Python, CCNA, 5G Core.',
    'hire': 'Great choice! Reach out at yousefmustafa446@gmail.com',
    'sudo': 'Nice try. You do not have root privileges here! 🔒'
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = input.value.trim().toLowerCase();
      if (val === '') return;

      // Reset input
      input.value = '';

      // Create previous command line visually
      const historyLine = document.createElement('div');
      historyLine.className = 't-line';
      historyLine.innerHTML = `<span class="t-prompt">$</span><span class="t-cmd"> ${val}</span>`;
      termBody.insertBefore(historyLine, inputLine);

      // Handle command
      if (val === 'clear') {
        // Find all lines except the last input line and the first few static ones if desired?
        // Let's just remove all lines except the input line to truly clear!
        const lines = termBody.querySelectorAll('.t-line');
        lines.forEach(line => {
          if (line !== inputLine) line.remove();
        });
        return;
      }

      // Output response
      const response = commands[val] || `bash: ${val}: command not found`;
      const outputLine = document.createElement('div');
      outputLine.className = 't-line';
      let outputClass = commands[val] ? 't-string' : 't-comment';
      if(val==='sudo') outputClass = 't-key';
      
      outputLine.innerHTML = `<span class="t-output ${outputClass}">${response}</span>`;
      termBody.insertBefore(outputLine, inputLine);
    }
  });
}

/* ══════════════════════════════
   10. MOUSE AURA
══════════════════════════════ */
function initMouseAura() {
  const aura = document.getElementById('mouse-aura');
  if (!aura) return;

  window.addEventListener('mousemove', (e) => {
    aura.style.left = e.clientX + 'px';
    aura.style.top = e.clientY + 'px';
  });
}

/* ══════════════════════════════
   11. 3D TILT EFFECT
══════════════════════════════ */
function init3DTilt() {
  const cards = document.querySelectorAll('.project-card, .skill-category, .service-card');
  
  cards.forEach(card => {
    card.classList.add('tilt-card');
    
    // Add inner wrapper for depth if needed but just applying transform works too
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const tiltX = ((y - centerY) / centerY) * -5;
      const tiltY = ((x - centerX) / centerX) * 5;
      
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
      card.style.transition = 'transform 0.5s ease-out';
    });
    
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
}

