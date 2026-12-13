// YOUSSEF / ENGINEERING — progressive enhancement. The site works without this file.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)').matches;

  // Theme toggle
  const themeBtn = $('[data-theme-toggle]');
  const syncThemeLabel = () => {
    const t = document.documentElement.getAttribute('data-theme');
    themeBtn?.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  };
  syncThemeLabel();
  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const apply = () => { document.documentElement.setAttribute('data-theme', next); syncThemeLabel(); };
    if (document.startViewTransition && !reduce.matches) document.startViewTransition(apply); else apply();
    try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
  });

  // Mobile navigation
  const navBtn = $('[data-nav-toggle]'), navList = $('[data-nav-list]');
  const closeNav = () => { navBtn?.setAttribute('aria-expanded', 'false'); navList?.classList.remove('is-open'); };
  navBtn?.addEventListener('click', () => {
    const open = navBtn.getAttribute('aria-expanded') !== 'true';
    navBtn.setAttribute('aria-expanded', String(open));
    navList.classList.toggle('is-open', open);
    if (open) navList.querySelector('a')?.focus();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && navList?.classList.contains('is-open')) { closeNav(); navBtn.focus(); } });
  navList?.addEventListener('click', (e) => { if (e.target.closest('a')) closeNav(); });

  // Header state + reading progress
  const header = $('[data-header]'), bar = $('[data-progress]');
  const onScroll = () => {
    header?.classList.toggle('is-scrolled', scrollY > 8);
    if (bar && document.body.classList.contains('is-case')) {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--read', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0);
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Headline word split
  $$('[data-split]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span></span>`).join(' ');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-split')));
  });

  // Scroll reveal with stagger among siblings
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-revealed'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }) : null;
  $$('[data-reveal]').forEach((el) => {
    const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.hasAttribute('data-reveal')) : [];
    el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 6) * 0.07}s`);
    if (io && !reduce.matches) io.observe(el); else el.classList.add('is-revealed');
  });

  // Magnetic primary buttons (fine pointers only)
  if (finePointer && !reduce.matches) {
    $$('[data-magnetic]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', `${((e.clientX - r.left) / r.width - 0.5) * 8}px`);
        b.style.setProperty('--my', `${((e.clientY - r.top) / r.height - 0.5) * 8}px`);
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }

  // Pause SVG flow animations when reduced motion is requested
  const syncMotion = () => $$('svg').forEach((s) => { if (reduce.matches && s.pauseAnimations) s.pauseAnimations(); else if (s.unpauseAnimations) s.unpauseAnimations(); });
  syncMotion(); reduce.addEventListener?.('change', syncMotion);

  // Hero system map details
  $$('[data-heromap]').forEach((fig) => {
    const show = (id) => {
      $$('[data-hm-detail]', fig).forEach((p) => { p.hidden = p.dataset.hmDetail !== id; });
      $$('[data-hm]', fig).forEach((n) => n.classList.toggle('is-active', n.dataset.hm === id));
    };
    $$('[data-hm]', fig).forEach((n) => {
      n.addEventListener('mouseenter', () => show(n.dataset.hm));
      n.addEventListener('focus', () => show(n.dataset.hm));
    });
    fig.addEventListener('mouseleave', () => show('default'));
  });

  // Architecture diagrams
  $$('[data-diagram]').forEach((fig) => {
    const detail = $('.diagram__detail', fig);
    const items = Object.fromEntries($$('.diagram__text li', fig).map((li) => [li.dataset.node, li.innerHTML]));
    const select = (id) => {
      fig.classList.toggle('has-active', !!id);
      const near = new Set();
      $$('.dg-edge', fig).forEach((e) => {
        const lit = id && (e.dataset.from === id || e.dataset.to === id);
        e.classList.toggle('is-lit', !!lit);
        if (lit) { near.add(e.dataset.from); near.add(e.dataset.to); }
      });
      $$('.dg-node', fig).forEach((n) => {
        n.classList.toggle('is-active', n.dataset.node === id);
        n.classList.toggle('is-near', near.has(n.dataset.node));
        n.setAttribute('aria-pressed', String(n.dataset.node === id));
      });
      detail.innerHTML = id ? `<p>${items[id]}</p>` : '<p class="diagram__placeholder">Select a component to see what it does and how it connects.</p>';
    };
    let current = null;
    $$('.dg-node', fig).forEach((n) => {
      n.setAttribute('aria-pressed', 'false');
      const act = () => { current = current === n.dataset.node ? null : n.dataset.node; select(current); };
      n.addEventListener('click', act);
      n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      if (finePointer) n.addEventListener('mouseenter', () => { if (!current) select(n.dataset.node); });
    });
    $('svg', fig).addEventListener('mouseleave', () => { if (!current) select(null); });
    const fs = $('[data-fullscreen]', fig);
    if (!fig.requestFullscreen) fs?.remove();
    fs?.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : fig.requestFullscreen()));
  });

  // Lightbox (native <dialog>: focus trap and Escape handled by the browser)
  const lb = $('[data-lightbox]');
  if (lb) {
    const lbImg = $('[data-lb-img]', lb), lbCap = $('[data-lb-cap]', lb);
    const prev = $('[data-lb-prev]', lb), next = $('[data-lb-next]', lb);
    let group = [], idx = 0, opener = null;
    const render = () => {
      const b = group[idx];
      lbImg.src = b.dataset.lightboxOpen;
      lbImg.alt = b.querySelector('img')?.alt || b.dataset.caption || '';
      lbCap.textContent = b.dataset.caption || '';
      prev.hidden = next.hidden = group.length < 2;
    };
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lightbox-open]');
      if (!b) return;
      opener = b;
      const g = b.dataset.group;
      group = g ? $$(`[data-lightbox-open][data-group="${g}"]`).filter((x) => x.offsetParent !== null) : [b];
      if (!group.includes(b)) group = [b];
      idx = group.indexOf(b);
      render();
      lb.showModal();
    });
    prev.addEventListener('click', () => { idx = (idx - 1 + group.length) % group.length; render(); });
    next.addEventListener('click', () => { idx = (idx + 1) % group.length; render(); });
    $('[data-lb-close]', lb).addEventListener('click', () => lb.close());
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', (e) => {
      if (group.length < 2) return;
      if (e.key === 'ArrowRight') next.click();
      if (e.key === 'ArrowLeft') prev.click();
    });
    lb.addEventListener('close', () => { lbImg.removeAttribute('src'); opener?.focus(); });
  }

  // Generic single-select filter group helper
  const pressGroup = (buttons, active) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === active)));

  // Project explorer
  const ex = $('[data-explorer]');
  if (ex) {
    const cards = $$('[data-project]', ex);
    const statusBtns = $$('[data-filter-status]', ex), catBtns = $$('[data-filter-cat]', ex);
    const search = $('[data-filter-search]', ex), count = $('[data-filter-count]', ex), empty = $('[data-filter-empty]', ex);
    let st = 'all', cat = 'all';
    const params = new URLSearchParams(location.search);
    const apply = () => {
      const q = search.value.trim().toLowerCase();
      let n = 0;
      cards.forEach((c) => {
        const ok = (st === 'all' || c.dataset.status === st) && (cat === 'all' || c.dataset.cats.split('|').includes(cat)) &&
          (!q || c.dataset.tech.includes(q) || c.dataset.title.includes(q));
        c.hidden = !ok; if (ok) { n++; c.classList.add('is-revealed'); }
      });
      count.textContent = `${n} project${n === 1 ? '' : 's'}`;
      empty.hidden = n > 0;
    };
    statusBtns.forEach((b) => b.addEventListener('click', () => { st = b.dataset.filterStatus; pressGroup(statusBtns, b); apply(); }));
    catBtns.forEach((b) => b.addEventListener('click', () => { cat = b.dataset.filterCat; pressGroup(catBtns, b); apply(); }));
    search.addEventListener('input', apply);
    if (params.get('q')) { search.value = params.get('q'); apply(); }
  }

  // Skills filter
  $$('[data-skills]').forEach((wrap) => {
    const btns = $$('[data-skill-filter]', wrap);
    btns.forEach((b) => b.addEventListener('click', () => {
      pressGroup(btns, b);
      const lvl = b.dataset.skillFilter;
      $$('.skill', wrap).forEach((s) => s.classList.toggle('is-dim', lvl !== 'all' && s.dataset.level !== lvl));
    }));
  });

  // Credentials filter
  const ce = $('[data-cred-explorer]');
  if (ce) {
    const btns = $$('[data-cred-filter]', ce);
    btns.forEach((b) => b.addEventListener('click', () => {
      pressGroup(btns, b);
      $$('.cred', ce).forEach((c) => { c.hidden = b.dataset.credFilter !== 'all' && c.dataset.cat !== b.dataset.credFilter; if (!c.hidden) c.classList.add('is-revealed'); });
    }));
  }

  // Case-study table of contents with current-section tracking
  const toc = $('[data-toc]');
  if (toc) {
    const secs = $$('.cs-section');
    toc.innerHTML = secs.map((s) => `<li><a href="#${s.id}">${s.querySelector('h2').textContent}</a></li>`).join('');
    const links = $$('a', toc);
    const tio = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${en.target.id}`));
    }), { rootMargin: '-30% 0px -60% 0px' });
    secs.forEach((s) => tio.observe(s));
  }

  // Contact form → EmailJS REST API (no third-party script). Public key is designed to be public.
  const form = $('[data-contact-form]');
  if (form) {
    const EMAILJS = { service_id: 'service_f6yq9zj', template_id: 'template_gfs8ehd', user_id: 'LsvBy0n0DqhpYHLOl' };
    const status = $('[data-form-status]', form);
    const started = Date.now();
    const setErr = (field, msg) => {
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      let el = field.parentElement.querySelector('.err');
      if (msg) {
        if (!el) { el = document.createElement('p'); el.className = 'err'; el.id = field.id + '-err'; field.parentElement.appendChild(el); }
        el.textContent = msg; field.setAttribute('aria-describedby', el.id);
      } else if (el) { el.remove(); field.removeAttribute('aria-describedby'); }
    };
    const validate = () => {
      let first = null;
      const check = (f, ok, msg) => { setErr(f, ok ? '' : msg); if (!ok && !first) first = f; };
      check(form.name, form.name.value.trim().length >= 2, 'Please enter your name.');
      check(form.email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.value.trim()), 'Please enter a valid email address.');
      check(form.subject, !!form.subject.value, 'Please choose a topic.');
      check(form.message, form.message.value.trim().length >= 20, 'Please write at least 20 characters.');
      return first;
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form__status'; status.textContent = '';
      const bad = validate();
      if (bad) { bad.focus(); return; }
      // Simple anti-spam: honeypot field and a minimum time on page.
      if (form.website.value || Date.now() - started < 3000) { status.textContent = 'Message could not be sent. Please email me directly.'; status.classList.add('is-err'); return; }
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Sending…';
      const v = (k) => form[k].value.trim();
      try {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...EMAILJS, template_params: { name: v('name'), email: v('email'), subject: v('subject'), message: v('message'), from_name: v('name'), from_email: v('email'), reply_to: v('email') } }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        form.reset();
        status.textContent = 'Thank you. Your message was sent and I will reply by email.';
        status.classList.add('is-ok');
      } catch (err) {
        status.innerHTML = 'Sorry, the message did not send. Please email me at <a href="mailto:yousefmustafa446@gmail.com">yousefmustafa446@gmail.com</a>.';
        status.classList.add('is-err');
      } finally { btn.disabled = false; btn.textContent = 'Send message'; }
    });
  }
})();
