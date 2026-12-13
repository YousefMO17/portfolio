// YOUSSEF / ENGINEERING — progressive enhancement. The site works without this file.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)').matches;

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
  header?.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  let lastY = scrollY;
  const onScroll = () => {
    header?.classList.toggle('is-scrolled', scrollY > 8);
    const navOpen = navList?.classList.contains('is-open');
    if (!navOpen) header?.classList.toggle('is-hidden', scrollY > 260 && scrollY > lastY + 2);
    if (scrollY < lastY - 2 || scrollY < 260) header?.classList.remove('is-hidden');
    lastY = scrollY;
    if (bar && document.body.classList.contains('is-case')) {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--read', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0);
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Headline word split
  $$('[data-split]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    const full = el.textContent.trim().replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    el.innerHTML = `<span class="sr-only">${full}</span>` + words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span></span>`).join(' ');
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

  // Hero headline: words fade in from blur (text-generate effect)
  $$('[data-generate]').forEach((el) => {
    const text = el.textContent.trim();
    const e = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    el.innerHTML = `<span class="sr-only">${e(text)}</span>` + text.split(/\s+/).map((w, i) => `<span class="gw" aria-hidden="true" style="--i:${i}">${e(w)}</span>`).join(' ');
    requestAnimationFrame(() => el.classList.add('is-generated'));
  });

  // Spotlight cards follow the pointer
  if (finePointer) {
    document.addEventListener('pointermove', (e) => {
      const c = e.target.closest?.('[data-spot]');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--x', `${e.clientX - r.left}px`);
      c.style.setProperty('--y', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  // Architecture tabs (WAI-ARIA tabs pattern with arrow keys)
  $$('[data-tabs]').forEach((wrap) => {
    const tabs = $$('[role="tab"]', wrap);
    const activate = (t, focus) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activate(t));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); activate(tabs[(i + k + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); activate(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); activate(tabs[tabs.length - 1], true); }
      });
    });
  });

  // Reels: silent hover preview (fine pointers); tap or click opens the preview dialog. Video files
  // load only on demand, only one plays at a time and nothing autoplays with sound.
  const reelBtns = $$('[data-reel-open]');
  let playing = null;
  const stopPreview = () => { if (playing) { $('video', playing).pause(); playing.classList.remove('is-playing'); playing = null; } };
  if (finePointer && !reduce.matches) reelBtns.forEach((b) => {
    b.addEventListener('mouseenter', () => {
      stopPreview();
      const v = $('video', b);
      if (!v.getAttribute('src')) v.src = v.dataset.src;
      v.currentTime = 0;
      v.play().then(() => {
        if (document.querySelector('[data-reelbox]')?.open || !b.matches(':hover')) { v.pause(); return; }
        b.classList.add('is-playing'); playing = b;
      }).catch(() => {});
    });
    b.addEventListener('mouseleave', stopPreview);
  });
  const rb = $('[data-reelbox]');
  if (rb) {
    const rv = $('[data-rb-video]', rb), rt = $('[data-rb-text]', rb);
    let opener = null;
    const safe = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    reelBtns.forEach((b) => b.addEventListener('click', () => {
      stopPreview(); opener = b;
      rv.src = b.dataset.preview; rv.setAttribute('aria-label', `Silent preview: ${b.dataset.title}`);
      rt.innerHTML = `<p class="kicker">5-second silent preview</p><h2>${safe(b.dataset.title)}</h2><p>${safe(b.dataset.summary)}</p><p class="note">The full episode, with Arabic voice-over, is on the channel.</p><div class="cta-row"><a class="btn btn--primary" href="https://www.instagram.com/3al_server/" target="_blank" rel="noopener noreferrer">Instagram<span class="sr-only"> (opens in a new tab)</span></a><a class="btn" href="https://www.youtube.com/@3alserver" target="_blank" rel="noopener noreferrer">YouTube<span class="sr-only"> (opens in a new tab)</span></a></div>`;
      rb.showModal();
      if (!reduce.matches) rv.play().catch(() => {});
    }));
    $('[data-rb-close]', rb).addEventListener('click', () => rb.close());
    rb.addEventListener('click', (e) => { if (e.target === rb) rb.close(); });
    rb.addEventListener('close', () => { rv.pause(); rv.src = ''; opener?.focus(); });
  }
  const rf = $('[data-reel-filter]');
  if (rf) {
    const btns = $$('[data-topic-filter]', rf);
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $$('[data-reel]', rf).forEach((r) => { r.hidden = b.dataset.topicFilter !== 'all' && r.dataset.topic !== b.dataset.topicFilter; if (!r.hidden) r.classList.add('is-revealed'); });
    }));
  }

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

  // Contact form → /api/contact (server-side validation, rate limiting, delivery through Resend).
  // If that function is not configured yet (503) or absent (404/405), the browser falls back to
  // EmailJS's REST API so messages still arrive. The EmailJS public key is designed to be public.
  const form = $('[data-contact-form]');
  if (form) {
    const EMAILJS = { service_id: 'service_f6yq9zj', template_id: 'template_gfs8ehd', user_id: 'LsvBy0n0DqhpYHLOl' };
    const status = $('[data-form-status]', form);
    const started = Date.now();
    let sending = false;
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
      check(form.subject, form.subject.value.trim().length >= 2, 'Please add a subject.');
      check(form.message, form.message.value.trim().length >= 20, 'Please write at least 20 characters.');
      return first;
    };
    const say = (html, ok) => { status.className = 'form__status ' + (ok ? 'is-ok' : 'is-err'); status.innerHTML = html; };
    const fail = 'Sorry, the message did not send. Please email me at <a href="mailto:yousefmustafa446@gmail.com">yousefmustafa446@gmail.com</a>.';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return; // no duplicate submissions while one is in flight
      status.className = 'form__status'; status.textContent = '';
      const bad = validate();
      if (bad) { bad.focus(); return; }
      const v = (k) => form[k].value.trim();
      const payload = { name: v('name'), email: v('email'), organization: v('organization'), subject: v('subject'), message: v('message'), website: form.website.value, elapsed: Date.now() - started };
      const btn = form.querySelector('button[type="submit"]');
      sending = true; btn.disabled = true; btn.textContent = 'Sending…';
      try {
        let res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).catch(() => null);
        let data = res ? await res.json().catch(() => ({})) : {};
        if (!res || [404, 405, 503].includes(res.status)) {
          if (payload.website || payload.elapsed < 3000) throw new Error('spam');
          const message = `${payload.organization ? 'Organization: ' + payload.organization + '\n\n' : ''}${payload.message}`;
          res = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...EMAILJS, template_params: { name: payload.name, email: payload.email, subject: payload.subject, message, from_name: payload.name, from_email: payload.email, reply_to: payload.email } }) });
          data = {};
        }
        if (!res.ok) {
          if (data.fields) Object.entries(data.fields).forEach(([k, m]) => { if (form[k]) setErr(form[k], m); });
          say(data.error ? data.error.replace(/[<>&]/g, '') : fail, false);
          return;
        }
        form.reset();
        say('Thank you. Your message was sent and I will reply by email.', true);
      } catch (err) { say(fail, false); }
      finally { sending = false; btn.disabled = false; btn.textContent = 'Send message'; }
    });
  }
})();
