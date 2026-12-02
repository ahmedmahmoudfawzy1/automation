(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Header, progress bar, mobile CTA ---------------- */
  const header = $('#header');
  const progress = $('#progress');
  const SHADOW = 'shadow-[0_10px_30px_-15px_rgba(0,0,0,.6)]';
  let ticking = false;

  // Outcomes roadmap: the road fills and stations light up as the reader scrolls past them
  const roadmap = $('#roadmapList');
  const rmNodes = roadmap ? $$('.rm-step', roadmap).map(step => [step, $('.rm-node', step)]) : [];
  const updateRoadmap = () => {
    const mark = window.innerHeight * 0.55;
    const r = roadmap.getBoundingClientRect();
    if (r.top > window.innerHeight || r.bottom < 0) return; // off-screen: nothing to do
    const p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
    roadmap.style.setProperty('--p', p.toFixed(4));
    rmNodes.forEach(([step, node]) => {
      const n = node.getBoundingClientRect();
      step.classList.toggle('reached', n.top + n.height / 2 < mark);
    });
  };

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    header.classList.toggle(SHADOW, y > 10);
    if (roadmap) updateRoadmap();
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const menuBtn = $('#menuBtn');
  const mobileNav = $('#mobileNav');
  menuBtn.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('hidden') === false;
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('a', mobileNav).forEach(a => a.addEventListener('click', () => {
    mobileNav.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
  }));

  // Mobile sticky CTA: visible after hero, hidden while the form is on screen
  const mobileCta = $('#mobileCta');
  const visible = { hero: true, register: false };
  const ctaObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { visible[e.target.id === 'top' ? 'hero' : 'register'] = e.isIntersecting; });
    mobileCta.classList.toggle('translate-y-full', visible.hero || visible.register);
  });
  ctaObserver.observe($('#top'));
  ctaObserver.observe($('#register'));

  /* ---------------- Reveal on scroll + counters + bars ---------------- */
  const animateCount = el => {
    const target = Number(el.dataset.count);
    if (reduceMotion || !target) return;
    const start = performance.now();
    const dur = 1400;
    const step = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('in');
      // Once revealed, drop the reveal styles so the element's own transitions
      // (hover lift, etc.) run without the stagger delay.
      const done = e => {
        if (e.target !== el) return; // ignore transitions bubbling from children
        el.removeEventListener('transitionend', done);
        el.classList.remove('reveal', 'in');
        el.style.removeProperty('--d');
      };
      el.addEventListener('transitionend', done);
      $$('[data-count]', el).forEach(animateCount);
      if (el.id === 'bars') $$('.bar', el).forEach(b => { b.style.width = b.dataset.w + '%'; });
      obs.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => revealObserver.observe(el));

  /* ---------------- Smooth accordion (<details>) ----------------
     Native <details> stays (accessible + content indexed by search engines);
     we only animate its height between the closed and open sizes. */
  const EASE = 'cubic-bezier(.4,0,.2,1)';
  $$('details.session').forEach(d => {
    const summary = $('summary', d);
    let anim = null;
    if (d.open) d.classList.add('is-open');

    summary.addEventListener('click', e => {
      e.preventDefault();
      const startH = d.offsetHeight;
      if (anim) anim.cancel();

      const closing = d.classList.contains('is-open');
      d.classList.toggle('is-open', !closing);

      if (reduceMotion) { d.open = !closing; return; }

      let endH;
      if (closing) {
        endH = summary.offsetHeight + (d.offsetHeight - d.clientHeight); // summary + borders
      } else {
        d.open = true;
        endH = d.offsetHeight;
      }

      anim = d.animate({ height: [`${startH}px`, `${endH}px`] }, { duration: closing ? 300 : 380, easing: EASE });
      anim.onfinish = () => { anim = null; if (closing) d.open = false; };
      anim.oncancel = () => { anim = null; };
    });
  });

  /* ---------------- Community gallery lightbox ---------------- */
  const lb = $('#lightbox');
  if (lb && typeof lb.showModal === 'function') {
    const shots = $$('.g-btn');
    const lbImg = $('#lbImg');
    const lbCap = $('#lbCap');
    let current = 0;
    const show = i => {
      current = (i + shots.length) % shots.length;
      const btn = shots[current];
      lbImg.src = btn.dataset.full;
      lbImg.alt = $('img', btn).alt;
      lbCap.textContent = btn.dataset.caption;
    };
    shots.forEach((btn, i) => btn.addEventListener('click', () => {
      show(i);
      lb.showModal();
    }));
    lb.addEventListener('click', e => {
      const action = e.target.closest('[data-lb]')?.dataset.lb;
      if (action === 'close' || e.target === lb) lb.close();       // close button or backdrop
      else if (action === 'next') show(current + 1);
      else if (action === 'prev') show(current - 1);
    });
    lb.addEventListener('keydown', e => {
      // RTL: the left arrow moves forward
      if (e.key === 'ArrowLeft') show(current + 1);
      if (e.key === 'ArrowRight') show(current - 1);
    });
    lb.addEventListener('close', () => { shots[current].focus({ preventScroll: true }); });
  }

  /* ---------------- Lead form ---------------- */
  const form = $('#leadForm');
  if (!form) return;

  const fields = {
    name: $('#name'),
    email: $('#email'),
    phone: $('#phone'),
    message: $('#message'),
  };

  // Arabic script ranges (letters, diacritics, Arabic-Indic digits, presentation forms)
  const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/g;
  const EASTERN_DIGITS = /[٠-٩۰-۹]/g;
  const toLatinDigits = s => s.replace(EASTERN_DIGITS, d => String((d.charCodeAt(0) & 0xF) % 10));

  /* Email: Arabic characters are silently blocked — no message, they just don't get typed. */
  const cleanEmail = v => v.replace(ARABIC, '').replace(/\s+/g, '');
  fields.email.addEventListener('beforeinput', e => {
    if (e.data && (ARABIC.test(e.data) || /\s/.test(e.data))) e.preventDefault();
    ARABIC.lastIndex = 0;
  });
  const sanitizeEmail = () => {
    const cleaned = cleanEmail(fields.email.value);
    if (cleaned !== fields.email.value) fields.email.value = cleaned;
  };
  fields.email.addEventListener('input', sanitizeEmail);
  fields.email.addEventListener('compositionend', sanitizeEmail);

  /* Phone: convert ٠١٢ → 012, keep digits and one leading + only. */
  const cleanPhone = v => {
    let s = toLatinDigits(v).replace(/[^\d+]/g, '');
    const plus = s.startsWith('+');
    s = s.replace(/\+/g, '');
    return (plus ? '+' : '') + s;
  };
  fields.phone.addEventListener('input', () => {
    const cleaned = cleanPhone(fields.phone.value);
    if (cleaned !== fields.phone.value) fields.phone.value = cleaned;
  });

  /* Message counter */
  const counter = $('#message-count');
  fields.message.addEventListener('input', () => {
    counter.textContent = `${fields.message.value.length} / 500`;
  });

  /* Validators — return '' when valid, otherwise an Arabic error message */
  const normalizePhone = v => {
    let p = cleanPhone(v);
    if (p.startsWith('00')) p = '+' + p.slice(2);
    return p;
  };
  const validators = {
    name: v => {
      v = v.trim().replace(/\s+/g, ' ');
      if (!v) return 'من فضلك اكتب اسمك.';
      if (v.length < 3) return 'الاسم لازم يكون 3 حروف على الأقل.';
      if (!/^[\p{L}\p{M}][\p{L}\p{M}\s'.-]*$/u.test(v)) return 'الاسم لازم يكون حروف بس، من غير أرقام أو رموز.';
      return '';
    },
    email: v => {
      v = v.trim();
      if (!v) return 'اكتب الإيميل بتاعك.';
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v) || v.includes('..'))
        return 'الإيميل مش مظبوط، اكتبه كده مثلًا: name@example.com';
      return '';
    },
    phone: v => {
      const p = normalizePhone(v);
      if (!p) return 'من فضلك اكتب رقم موبايلك.';
      const egypt = /^01[0125]\d{8}$/;          // 010 / 011 / 012 / 015 + 8 digits
      const intl = /^\+[1-9]\d{7,14}$/;         // E.164
      if (!egypt.test(p) && !intl.test(p)) return 'الرقم مش مظبوط. اكتبه كده مثلًا: 01012345678 أو ‎+201012345678';
      return '';
    },
  };

  const touched = new Set();
  const validateField = key => {
    const input = fields[key];
    const msg = validators[key](input.value);
    const errEl = $(`#${key}-error`);
    errEl.textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    input.classList.toggle('is-valid', !msg);
    return !msg;
  };

  Object.keys(validators).forEach(key => {
    const input = fields[key];
    input.addEventListener('blur', () => {
      if (input.value.trim()) touched.add(key);
      if (touched.has(key)) validateField(key);
    });
    input.addEventListener('input', () => { if (touched.has(key)) validateField(key); });
  });

  /* Submit */
  const submitBtn = $('#submitBtn');
  const statusEl = $('#formStatus');
  const setLoading = on => {
    submitBtn.disabled = on;
    $('.spinner', submitBtn).classList.toggle('hidden', !on);
    $('.btn-label', submitBtn).textContent = on ? 'جاري التسجيل…' : 'التسجيل الآن';
  };
  const showSuccess = name => {
    $('#successName').textContent = name.split(' ')[0];
    form.classList.add('hidden');
    const ok = $('#formSuccess');
    ok.classList.remove('hidden');
    ok.focus({ preventScroll: true });
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    statusEl.classList.add('hidden');

    const keys = Object.keys(validators);
    keys.forEach(k => touched.add(k));
    const results = keys.map(validateField);
    const firstInvalid = keys[results.indexOf(false)];
    if (firstInvalid) { fields[firstInvalid].focus(); return; }

    const payload = {
      name: fields.name.value.trim().replace(/\s+/g, ' '),
      email: fields.email.value.trim().toLowerCase(),
      phone: normalizePhone(fields.phone.value),
      message: fields.message.value.trim(),
      source: 'landing-page',
      page: location.href,
      submittedAt: new Date().toISOString(),
    };

    // Honeypot filled → bot. Pretend success, send nothing.
    if ($('#website').value) { showSuccess(payload.name); return; }

    setLoading(true);
    try {
      const endpoint = form.dataset.endpoint;
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        // No endpoint configured yet — demo mode.
        console.info('[leadForm] No data-endpoint set. Payload:', payload);
        await new Promise(r => setTimeout(r, 900));
      }
      showSuccess(payload.name);
    } catch (err) {
      console.error(err);
      statusEl.textContent = 'حصلت مشكلة في الإرسال. جرّب تاني بعد لحظات.';
      statusEl.classList.remove('hidden');
    } finally {
      setLoading(false);
    }
  });

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
