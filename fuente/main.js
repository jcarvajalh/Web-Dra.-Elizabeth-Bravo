/* Dra. Elizabeth Bravo — demo conceptual · interacciones */
(function () {
  const WA = '573000000000'; // número de WhatsApp por confirmar

  /* ---------- Navegación: tono claro/oscuro según sección ---------- */
  const nav = document.querySelector('[data-nav]');
  const darkSections = [...document.querySelectorAll('.hero, .tour, .foot, .t-hero, .t-cta')];
  function navTone() {
    const y = nav.getBoundingClientRect().top + nav.offsetHeight / 2;
    const onDark = darkSections.some(s => {
      const r = s.getBoundingClientRect();
      return r.top <= y && r.bottom >= y;
    });
    nav.classList.toggle('is-light', !onDark);
    nav.classList.toggle('is-scrolled', scrollY > 24);
  }
  addEventListener('scroll', navTone, { passive: true });
  navTone();

  const burger = document.querySelector('[data-burger]');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('.nav__links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Revelado al hacer scroll ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { threshold: .15 });
    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Tratamientos: carrusel con tarjeta activa ---------- */
  const track = document.querySelector('[data-rail-track]');
  if (track) {
    const cards = [...track.querySelectorAll('[data-card]')];
    const prev = document.querySelector('[data-rail-prev]');
    const next = document.querySelector('[data-rail-next]');
    const bar = document.querySelector('[data-rail-bar]');
    const cur = document.querySelector('[data-rail-cur]');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const setActive = card => cards.forEach(c => c.classList.toggle('is-active', c === card));
    const step = () => cards[0].offsetWidth + parseFloat(getComputedStyle(track).columnGap || 12);
    const firstVisible = () => {
      const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      const left = track.getBoundingClientRect().left + pad;
      let best = cards[0], d = Infinity;
      cards.forEach(c => { const dd = Math.abs(c.getBoundingClientRect().left - left); if (dd < d) { d = dd; best = c; } });
      return best;
    };
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const k = max > 0 ? track.scrollLeft / max : 0;
      const w = Math.max(track.clientWidth / track.scrollWidth, .12);
      bar.style.setProperty('--w', (w * 100) + '%');
      bar.style.setProperty('--x', (k * (1 / w - 1) * 100) + '%');
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
      const first = firstVisible();
      cur.textContent = String(cards.indexOf(first) + 1).padStart(2, '0');
      if (!fine.matches) setActive(first);
    };
    cards.forEach(c => {
      c.addEventListener('mouseenter', () => { if (fine.matches) setActive(c); });
      c.addEventListener('focusin', () => setActive(c));
    });
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });

    // Arrastre libre con el cursor (en táctil ya se desliza de forma nativa)
    let drag = null, dragged = false;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: track.scrollLeft, lx: e.clientX, t: performance.now(), v: 0 }; dragged = false;
    });
    addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!dragged && Math.abs(dx) > 5) { dragged = true; track.classList.add('is-dragging'); }
      if (!dragged) return;
      const now = performance.now();
      drag.v = (e.clientX - drag.lx) / Math.max(now - drag.t, 1); drag.lx = e.clientX; drag.t = now;
      track.scrollLeft = drag.left - dx;
    });
    const endDrag = () => {
      if (!drag) return;
      const v = performance.now() - drag.t < 80 ? drag.v : 0; drag = null;
      if (!dragged) return;
      track.scrollBy({ left: -v * 220, behavior: 'smooth' });
      setTimeout(() => track.classList.remove('is-dragging'), 380);
    };
    addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
    track.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    track.addEventListener('dragstart', e => e.preventDefault());
    addEventListener('resize', update);
    update();
  }

  /* ---------- Reseñas (contenido de ejemplo) ---------- */
  const mq = document.querySelector('[data-marquee-track]');
  if (mq) {
    const G = '<svg class="rcard__g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A11.9 11.9 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
    const R = [
      { n: 'Valentina R.', s: 5, d: 'hace 2 semanas', m: 'Local Guide · 18 reseñas', v: 'quote',
        t: 'Me hice carillas con la Dra. Elizabeth y el resultado es justo lo que buscaba: natural, nada de dientes “de comercial”. Me mostraron el diseño antes de empezar.' },
      { n: 'Andrés G.', s: 5, d: 'hace 1 mes', m: '6 reseñas',
        t: 'Excelente atención desde la valoración. Puntuales y muy claros con los costos.' },
      { n: 'Sofía M.', s: 5, d: 'hace 3 semanas', m: '4 reseñas', v: 'photo', p: '../assets/paciente-1.jpg', pl: 'Foto de la paciente',
        t: 'Mi diseño de sonrisa quedó hermoso. ¡Gracias a todo el equipo! 🤍' },
      { n: 'Camilo O.', s: 5, d: 'hace 5 días', m: 'Local Guide · 41 reseñas', v: 'photo', p: '../assets/paciente-2.jpg', pl: 'Foto del paciente',
        t: 'Llegué con mucho miedo y salí feliz. Se nota la experiencia.' },
      { n: 'Juliana P.', s: 5, d: 'hace 2 meses', m: '3 reseñas',
        t: 'Me rehabilitaron toda la boca con implantes. Volví a comer y a sonreír sin pena.' },
      { n: 'Marcela T.', s: 5, d: 'hace 1 mes', m: '9 reseñas', v: 'accent',
        t: 'Las instalaciones son preciosas y el trato es súper cálido. Te explican cada paso.' },
      { n: 'Daniel C.', s: 5, d: 'hace 2 semanas', m: 'Local Guide', v: 'quote dark',
        t: 'Honestamente la mejor experiencia odontológica que he tenido. Profesionales, detallistas y con un resultado que se ve completamente natural.' },
      { n: 'Luisa F. A.', s: 5, d: 'hace 3 meses', m: '12 reseñas',
        t: 'Me daba miedo la sensibilidad, pero fueron súper cuidadosos. Quedé varios tonos más blanca.' },
      { n: 'Laura V.', s: 5, d: 'hace 1 semana', m: '7 reseñas', v: 'photo', p: '../assets/paciente-3.jpg', pl: 'Foto de la paciente',
        t: 'Pequeños cambios, gran diferencia. ¡Me encanta mi sonrisa!' },
      { n: 'Santiago V.', s: 4, d: 'hace 1 mes', m: '2 reseñas',
        t: 'Muy buen trabajo con mis coronas, cero dolor. Solo esperé un poco en recepción.' },
      { n: 'Natalia Z.', s: 5, d: 'hace 3 semanas', m: '8 reseñas', v: 'photo', p: '../assets/paciente-4.jpg', pl: 'Foto de la paciente',
        t: 'Carillas súper naturales. Todo el mundo me pregunta qué me hice.' },
      { n: 'Felipe R.', s: 5, d: 'hace 4 meses', m: 'Local Guide · 27 reseñas', v: 'photo', p: '../assets/sonrisa-4.jpg', pl: 'Foto del paciente',
        t: 'Atención impecable de principio a fin. 10/10.' }
    ];
    const cols = [['l', 0], ['s', 1, 4], ['m', 2], ['m', 3, 9], ['l', 6], ['s', 5, 7], ['m', 8], ['m', 10], ['m', 11]];
    const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
    const card = r => {
      const v = (r.v || '').split(' ').filter(Boolean).map(x => 'rcard--' + x).join(' ');
      const stars = '★'.repeat(r.s) + (r.s < 5 ? `<span class="off">${'★'.repeat(5 - r.s)}</span>` : '');
      return `<article class="rcard ${v}">
        <header class="rcard__head"><span class="rcard__av" aria-hidden="true">${initials(r.n)}</span>
          <span class="rcard__who"><b class="rcard__name">${r.n}</b><span class="rcard__meta">${r.m}</span></span>${G}</header>
        <div class="rcard__rate"><span class="stars" aria-label="${r.s} / 5">${stars}</span><span>${r.d}</span></div>
        ${r.p ? `<figure class="rcard__photo"><img src="${r.p}" alt="" loading="lazy"><span>${r.pl}</span></figure>` : ''}
        <p class="rcard__text">${r.t}</p>
      </article>`;
    };
    const group = cols.map(([w, ...ids]) => `<div class="rcol rcol--${w}">${ids.map(i => card(R[i])).join('')}</div>`).join('');
    mq.innerHTML = `<div class="marquee__group">${group}</div><div class="marquee__group" aria-hidden="true">${group}</div>`;

    // Movimiento continuo + arrastre libre con inercia
    const host = mq.parentElement;
    const speed = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 36; // px/s
    let x = 0, v = 0, last = performance.now(), hover = false, md = null, moved = false;
    const tick = now => {
      const dt = Math.min((now - last) / 1000, .05); last = now;
      if (!md) {
        if (Math.abs(v) > 8) { x += v * dt; v *= Math.pow(.03, dt); }
        else { v = 0; if (!hover) x -= speed * dt; }
      }
      const h = mq.firstElementChild.offsetWidth;
      if (h) { x %= h; if (x > 0) x -= h; }
      mq.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    host.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    host.addEventListener('pointerleave', () => { hover = false; });
    host.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      md = { x: e.clientX, x0: x, lx: e.clientX, t: performance.now() }; moved = false; v = 0;
    });
    addEventListener('pointermove', e => {
      if (!md) return;
      const dx = e.clientX - md.x;
      if (!moved && Math.abs(dx) > 5) { moved = true; host.classList.add('is-dragging'); }
      if (!moved) return;
      const now = performance.now();
      v = (e.clientX - md.lx) / Math.max((now - md.t) / 1000, .001); md.lx = e.clientX; md.t = now;
      x = md.x0 + dx;
    });
    const endM = () => {
      if (!md) return;
      if (performance.now() - md.t > 80) v = 0;
      v = Math.max(-2200, Math.min(2200, v));
      md = null; host.classList.remove('is-dragging');
    };
    addEventListener('pointerup', endM); addEventListener('pointercancel', endM);
    host.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    host.addEventListener('dragstart', e => e.preventDefault());
  }

  /* ---------- Antes / después ---------- */
  const ba = document.querySelector('[data-ba]');
  if (ba) {
    const range = ba.querySelector('.ba__range');
    const setPos = v => ba.style.setProperty('--pos', v + '%');
    range.addEventListener('input', () => setPos(range.value));

    const cases = [
      { before: '../assets/caso1-antes.jpg', after: '../assets/caso1-despues.jpg', ratio: '1200 / 657',
        t: 'Carillas cerámicas', p: '8', d: '3 semanas', o: 'Color uniforme y proporción' },
      { before: '../assets/caso2-antes.jpg', after: '../assets/caso2-despues.jpg', ratio: '1200 / 390',
        t: 'Rehabilitación oral', p: '20', d: '2 meses', o: 'Función, color y forma' }
    ];
    document.querySelectorAll('[data-case]').forEach(tab => tab.addEventListener('click', () => {
      const c = cases[+tab.dataset.case];
      document.querySelectorAll('[data-case]').forEach(t => t.setAttribute('aria-selected', String(t === tab)));
      ba.classList.remove('is-swapping'); void ba.offsetWidth; ba.classList.add('is-swapping');
      ba.querySelector('[data-before]').src = c.before;
      ba.querySelector('[data-after]').src = c.after;
      ba.style.aspectRatio = c.ratio;
      range.value = 50; setPos(50);
      const f = n => document.querySelector(`[data-case-field="${n}"]`);
      f('t').textContent = c.t; f('p').textContent = c.p; f('d').textContent = c.d; f('o').textContent = c.o;
    }));
    // Pequeña invitación a interactuar cuando el slider entra en pantalla
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const hint = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; hint.disconnect();
        let t0; const dur = 1600;
        const step = ts => {
          t0 = t0 || ts; const k = Math.min((ts - t0) / dur, 1);
          const v = 50 + Math.sin(k * Math.PI * 2) * 22; setPos(v); range.value = v;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: .6 });
      hint.observe(ba);
    }
  }

  /* ---------- Agenda → WhatsApp ---------- */
  const form = document.querySelector('[data-form]');
  if (form) {
    const F = form.elements;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = F.fullname.value.trim();
      if (!name) { F.fullname.classList.add('is-error'); F.fullname.focus(); return; }
      F.fullname.classList.remove('is-error');
      const when = F.when.value.trim();
      const msg = `¡Hola! Soy ${name}. Me interesa ${F.service.value}.${when ? ` Me queda bien: ${when}.` : ''}`;
      window.open(`https://wa.me/${WA}?text=` + encodeURIComponent(msg), '_blank', 'noopener');
    });
    F.fullname.addEventListener('input', () => F.fullname.classList.remove('is-error'));
  }
})();
