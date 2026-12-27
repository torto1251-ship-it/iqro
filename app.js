(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Nav ---- */
  const nav = $('#nav'), burger = $('#burger'), hero = $('.hero');
  const onScroll = () => nav.classList.toggle('solid', scrollY > hero.offsetHeight - 90);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const closeMenu = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('.nav-links a').forEach(a => a.addEventListener('click', closeMenu));

  /* ---- Hero: sichqonchaga ergashuvchi chuqurlik ---- */
  const art = $('#heroArt');
  if (!calm && matchMedia('(hover:hover)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      art.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      art.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
  }

  /* ---- Skroll bilan chiqish (guruh ichida navbat bilan) ---- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: .18 });
  $$('[data-reveal]').forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
    el.style.setProperty('--d', (sib.indexOf(el) % 4) * .09 + 's');
    io.observe(el);
  });

  /* ---- Raqamlar sanalishi ---- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count;
    if (calm) return;
    const t0 = performance.now(), dur = 1400;
    const tick = t => {
      const k = Math.min(1, (t - t0) / dur), v = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(to * v);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---- Ustozlar yoyi ---- */
  const B = 'img/';
  const T = [
    ['Zuxra Olimova', 'Matematika', '5 yil tajriba', 't-zuxra.jpg', '50% 30%'],
    ['Abdulloh Shukurullayev', 'Ingliz tili', '15 yil tajriba', 't-abdulloh.jpg', '50% 20%'],
    ['Sobirjonova Muhayyo', 'Boshlang‘ich sinf', '7 yil tajriba, 3 ta sertifikat', 't-muhayyo.jpg', '50% 35%'],
    ['Timurbek Mallaboyev', 'Jismoniy tarbiya', '4 yil tajriba, 15 ta sertifikat', 't-timurbek.jpg', '50% 30%'],
    ['Gulshoda To‘rayeva', 'Ingliz tili', '15 yil tajriba', 't-gulshoda.jpg', '50% 25%'],
    ['Mamirjonov Muhammadali', 'Biologiya', '3 yil tajriba', 't-muhammadali.jpg', '50% 25%'],
    ['Gulyuzro Nurmatova', 'Boshlang‘ich sinf', '7 yil tajriba, 5 ta sertifikat', 't-gulyuzro.jpg', '50% 30%'],
    ['Shohjahon Zulunov', 'Jismoniy tarbiya', '4 yil tajriba', 't-shohjahon.jpg', '50% 25%'],
    ['Saodat Mirzajonova', 'Boshlang‘ich sinf', '3 yil tajriba, 3 ta sertifikat', 't-saodat.jpg', '50% 30%'],
  ];
  const arc = $('#arc'), stage = $('#arcStage'), nameEl = $('#arcName'), metaEl = $('#arcMeta');
  const N = T.length;
  const cards = T.map(([n, s, , f, pos], i) => {
    const b = document.createElement('button');
    b.className = 'tcard'; b.type = 'button'; b.setAttribute('aria-label', `${n}, ${s}`);
    b.innerHTML = `<img src="${B + f}" alt="" loading="lazy" style="object-position:${pos}">`;
    b.addEventListener('click', () => { if (!dragged) goTo(i); });
    stage.appendChild(b); return b;
  });
  let pos = 0, target = 0, active = -1, dragged = false, hold = false, last = performance.now();
  const step = () => (innerWidth < 760 ? 18 : 15.500);
  const wrap = v => ((v % N) + N) % N;
  const goTo = i => { let d = wrap(i - target); if (d > N / 2) d -= N; target += d; rest(); };
  let restT; const rest = () => { hold = true; clearTimeout(restT); restT = setTimeout(() => hold = false, 5000); };
  const render = now => {
    const dt = Math.min(60, now - last); last = now;
    if (!hold && !calm && arcSeen) target += dt * .00016;
    pos += (target - pos) * Math.min(1, dt * .008);
    const st = step();
    cards.forEach((c, i) => {
      let d = wrap(i - pos); if (d > N / 2) d -= N;
      c.style.transform = `rotate(${(d * st).toFixed(3)}deg) scale(${(1 - Math.min(.16, Math.abs(d) * .05)).toFixed(3)})`;
      c.style.zIndex = 20 - Math.round(Math.abs(d) * 2);
    });
    const a = wrap(Math.round(pos));
    if (a !== active) {
      active = a;
      cards.forEach((c, i) => c.classList.toggle('on', i === a));
      nameEl.textContent = T[a][0]; metaEl.textContent = `${T[a][1]} — ${T[a][2]}`;
    }
    requestAnimationFrame(render);
  };
  let arcSeen = false;
  new IntersectionObserver(es => arcSeen = es[0].isIntersecting).observe(arc);
  requestAnimationFrame(render);
  $('#arcPrev').addEventListener('click', () => { target = Math.round(target) - 1; rest(); });
  $('#arcNext').addEventListener('click', () => { target = Math.round(target) + 1; rest(); });
  let sx = null, st0 = 0;
  arc.addEventListener('pointerdown', e => { sx = e.clientX; st0 = target; dragged = false; hold = true; });
  addEventListener('pointermove', e => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 6) dragged = true;
    target = st0 - dx / (innerWidth < 760 ? 190 : 240);
  });
  addEventListener('pointerup', () => { if (sx === null) return; sx = null; target = Math.round(target); rest(); });
  arc.addEventListener('pointerenter', () => hold = true);
  arc.addEventListener('pointerleave', () => { if (sx === null) hold = false; });

  /* ---- Yutuqlar chizig‘i skroll bilan to‘ladi ---- */
  const tl = $('#timeline'), tli = $$('li', tl);
  const tlTick = () => {
    const r = tl.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * .68 - r.top) / r.height));
    tl.style.setProperty('--p', p.toFixed(3));
    tli.forEach((li, i) => li.classList.toggle('on', p >= i / tli.length + .02));
  };
  addEventListener('scroll', tlTick, { passive: true }); tlTick();

  /* ---- Skroll chizig'i ---- */
  const prog = $('#progress');
  const spTick = () => prog.style.setProperty('--sp', (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4));
  addEventListener('scroll', spTick, { passive: true }); spTick();

  /* ---- Kartalarda sichqoncha ortidan nur ---- */
  $$('.b:not(.b-photo), .price, .price-notes, .quotes blockquote, .medal-list li, .track').forEach(el => {
    el.classList.add('glow');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gx', e.clientX - r.left + 'px');
      el.style.setProperty('--gy', e.clientY - r.top + 'px');
    });
  });

  /* ---- Savol-javob ---- */
  $$('#faq .q').forEach(q => {
    const b = $('button', q);
    b.addEventListener('click', () => {
      const open = !q.classList.contains('open');
      $$('#faq .q.open').forEach(o => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      q.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    });
  });

  /* ---- Ariza formasi ---- */
  const form = $('#form'), phone = form.phone, perr = $('#phoneErr');
  const fmt = v => {
    let d = v.replace(/\D/g, ''); if (d.startsWith('998')) d = d.slice(3); d = d.slice(0, 9);
    return '+998 ' + [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
  };
  phone.addEventListener('input', () => { phone.value = fmt(phone.value); phone.classList.remove('bad'); perr.hidden = true; });
  $$('[data-plan]').forEach(a => a.addEventListener('click', () => { form.grade.value = a.dataset.plan; }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const digits = phone.value.replace(/\D/g, '');
    if (digits.length !== 12) { phone.classList.add('bad'); perr.hidden = false; phone.focus(); return; }
    if (!form.name.value.trim()) { form.name.focus(); return; }
    if (!form.grade.value) { form.grade.focus(); return; }
    /* NAMOYISH: bu yerda ariza maktab CRM/Telegram botiga yuboriladi. Hozircha faqat tasdiq ko‘rsatiladi. */
    $('#donePhone').textContent = phone.value;
    $('.form-body', form).hidden = true; $('#formDone').hidden = false;
  });
})();
