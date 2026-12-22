/* Ian Furlan · interações e animações */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Entrada do hero
  requestAnimationFrame(() => document.body.classList.add('loaded'));

  /* ---------- Menu mobile ---------- */
  function initMenu() {
    const btn = $('#menuBtn');
    const close = () => { document.body.classList.remove('menu-open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      $('.header').classList.remove('hide');
      btn.setAttribute('aria-expanded', String(open));
    });
    $$('#nav a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* ---------- Header: fundo ao rolar e some ao descer ---------- */
  function initHeader() {
    const header = $('.header');
    let last = 0, ticking = false;
    const update = () => {
      const y = window.scrollY;
      header.classList.toggle('scrolled', y > 40);
      if (!document.body.classList.contains('menu-open')) {
        header.classList.toggle('hide', y > 400 && y > last + 4);
        if (y < last - 4) header.classList.remove('hide');
      }
      last = y; ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Reveal ao rolar ---------- */
  function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Contadores ---------- */
  function initCounters() {
    const els = $$('[data-count]');
    const run = el => {
      const target = +el.dataset.count;
      if (reduce) { el.textContent = target; return; }
      const dur = 1800, t0 = performance.now();
      const step = now => {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.textContent = el.dataset.count); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Quiz ---------- */
  const PLANS = {
    avulsa: {
      title: 'Consulta Avulsa',
      id: 'plan-avulsa',
      list: ['Avaliação completa com adipômetro', 'Plano alimentar individualizado', 'Suporte via WhatsApp'],
    },
    trimestral: {
      title: 'Plano Trimestral',
      id: 'plan-trimestral',
      list: ['3 consultas de acompanhamento', 'Ajustes a cada retorno', 'Suporte via WhatsApp durante os 3 meses'],
    },
    semestral: {
      title: 'Plano Semestral',
      id: 'plan-semestral',
      list: ['6 consultas de acompanhamento', 'Ajustes conforme sua evolução', 'Suporte via WhatsApp o período todo'],
    },
    anual: {
      title: 'Plano Anual',
      id: 'plan-anual',
      list: ['12 consultas de acompanhamento', 'Estratégia ajustada a cada fase', 'eBook exclusivo de bônus (em breve)'],
    },
  };
  const GOAL_TEXT = {
    performance: 'Pra render mais no treino, a estratégia muda com a fase: base, competição, recuperação.',
    saude: 'Pra cuidar da saúde de verdade, a gente acompanha seus exames e ajusta o plano ao longo do tempo.',
    estetica: 'Mudar o corpo pede constância e ajustes conforme ele responde.',
  };
  const HISTORY_TEXT = {
    first: 'Como é sua primeira vez, começar com acompanhamento evita os erros mais comuns.',
    relapse: 'Como você já começou e parou antes, ter retornos marcados é o que mantém o ritmo.',
    plateau: 'Como você estagnou, o que falta é reavaliar e mudar a estratégia na hora certa.',
  };

  function recommend({ goal, history, horizon }) {
    let plan = horizon === 'long' ? 'anual' : horizon === 'mid' ? 'semestral' : 'avulsa';
    if (plan === 'avulsa' && (history === 'relapse' || history === 'plateau')) plan = 'trimestral';
    let text = `${GOAL_TEXT[goal]} ${HISTORY_TEXT[history]}`;
    if (plan === 'avulsa') text += ' Uma consulta avulsa já te dá o ponto de partida e um plano em mãos.';
    if (plan === 'trimestral') text += ' Três meses dão tempo de testar, ajustar e ver o corpo responder.';
    if (plan === 'semestral') text += ' Seis meses é o tempo pra mudança aparecer e se firmar.';
    if (plan === 'anual') text += ' Um ano inteiro permite passar por todas as fases com a estratégia certa.';
    return { plan, text };
  }

  function initQuiz() {
    const card = $('#quizCard');
    const steps = $$('.quiz-step', card);
    const bar = $('#quizBar'), count = $('#quizCount'), back = $('#quizBack');
    const result = $('#quizResult');
    const answers = {};
    let current = 0;

    const show = i => {
      current = i;
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
      result.hidden = true;
      bar.style.width = `${((i + 1) / steps.length) * 100}%`;
      count.textContent = `${i + 1} / ${steps.length}`;
      count.hidden = false;
      back.hidden = i === 0;
      const picked = steps[i].querySelector('.picked');
      steps[i].querySelectorAll('button').forEach(b => b.classList.toggle('picked', b === picked));
    };

    const finish = () => {
      const { plan, text } = recommend(answers);
      const p = PLANS[plan];
      steps.forEach(s => s.classList.remove('is-active'));
      $('#resTitle').textContent = p.title;
      $('#resText').textContent = text;
      $('#resList').innerHTML = p.list.map(li => `<li>${li}</li>`).join('');
      $('#resSee').dataset.target = p.id;
      bar.style.width = '100%';
      count.hidden = true;
      back.hidden = false;
      result.hidden = false;
      current = steps.length;
    };

    steps.forEach((step, i) => {
      step.addEventListener('click', e => {
        const btn = e.target.closest('button[data-key]');
        if (!btn) return;
        answers[btn.dataset.key] = btn.dataset.value;
        step.querySelectorAll('button').forEach(b => b.classList.toggle('picked', b === btn));
        setTimeout(() => (i < steps.length - 1 ? show(i + 1) : finish()), 260);
      });
    });
    back.addEventListener('click', () => show(Math.max(0, current - 1)));
    $('#quizRestart').addEventListener('click', () => {
      Object.keys(answers).forEach(k => delete answers[k]);
      $$('.picked', card).forEach(b => b.classList.remove('picked'));
      show(0);
    });
    $('#resSee').addEventListener('click', e => {
      const plan = document.getElementById(e.currentTarget.dataset.target);
      if (!plan) return;
      setTimeout(() => { plan.classList.remove('flash'); void plan.offsetWidth; plan.classList.add('flash'); }, 700);
    });
  }

  /* ---------- Jornada em scroll ---------- */
  function initJourney() {
    const list = $('.journey-steps');
    const steps = $$('.jstep'), scenes = $$('.jv-scene'), segs = $$('.jv-segs i');
    const num = $('#jvNum'), label = $('#jvLabel'), card = $('.jv-card');
    const n = steps.length;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    let active = -1, swapT, railTop = 0, railH = 1, ticking = false;

    const set = i => {
      if (i === active) return;
      active = i;
      steps.forEach((s, k) => { s.classList.toggle('active', k === i); s.classList.toggle('done', k < i); });
      scenes.forEach((s, k) => s.classList.toggle('on', k === i));
      card.classList.add('jv-swap');
      clearTimeout(swapT);
      swapT = setTimeout(() => {
        num.textContent = String(i + 1).padStart(2, '0');
        label.textContent = steps[i].dataset.label;
        card.classList.remove('jv-swap');
      }, 200);
    };

    // trilha vai do 1º ao último marcador
    const measure = () => {
      const dot = parseFloat(getComputedStyle(list).getPropertyValue('--dot-y')) || 14;
      railTop = steps[0].offsetTop + dot;
      railH = Math.max(1, steps[n - 1].offsetTop + dot - railTop);
      list.style.setProperty('--rail-top', railTop + 'px');
      list.style.setProperty('--rail-h', railH + 'px');
      update();
    };

    // progresso contínuo conforme a rolagem
    const update = () => {
      ticking = false;
      const line = innerHeight * (innerWidth <= 900 ? 0.68 : 0.5);
      let i = 0;
      steps.forEach((s, k) => { if (s.getBoundingClientRect().top < line) i = k; });
      set(i);
      const p = clamp((line - list.getBoundingClientRect().top - railTop) / railH, 0, 1);
      list.style.setProperty('--p', p.toFixed(4));
      segs.forEach((g, k) => g.style.setProperty('--f', clamp(p * (n - 1) - k + 1, 0, 1).toFixed(3)));
    };

    measure();
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
  }

  /* ---------- Efeitos de mouse (só desktop) ---------- */
  function initPointerFx() {
    if (!finePointer || reduce) return;

    const glow = $('.cursor-glow');
    let gx = 0, gy = 0, tx = 0, ty = 0;
    window.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; glow.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('on'));
    const loop = () => {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.transform = `translate(${gx - 210}px, ${gy - 210}px)`;
      requestAnimationFrame(loop);
    };
    loop();

    // Logo do hero segue levemente o mouse
    const hero = $('.hero'), logo = $('.hero-logo');
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      logo.style.transform = `translate(${x * 24}px, ${y * 24}px) rotate(${x * 4}deg)`;
    });
    hero.addEventListener('pointerleave', () => { logo.style.transform = ''; });

    // Botões magnéticos
    $$('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    // Cards com inclinação 3D
    $$('.tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- Onde atendo: troca de mapa ---------- */
  function initWhere() {
    const items = $$('.where-item'), box = $('.where-map'), frame = $('#mapFrame');
    const addr = $('#mapAddr'), go = $('#mapGo');
    if (!box) return;
    frame.addEventListener('load', () => box.classList.remove('loading'));
    items.forEach(item => item.addEventListener('click', () => {
      if (item.classList.contains('active')) return;
      items.forEach(i => { const on = i === item; i.classList.toggle('active', on); i.setAttribute('aria-selected', String(on)); });
      addr.style.opacity = 0;
      setTimeout(() => { addr.style.opacity = 1; }, 250);
      if (item.hasAttribute('data-online')) {
        box.classList.add('is-online');
        addr.textContent = 'Videochamada + acompanhamento no WhatsApp';
        go.href = 'https://tinyurl.com/consulta-ian';
        go.firstChild.textContent = 'Agendar online ';
        return;
      }
      const q = encodeURIComponent(item.dataset.q);
      box.classList.remove('is-online');
      box.classList.add('loading');
      setTimeout(() => { frame.src = 'https://www.google.com/maps?q=' + q + '&output=embed'; }, 300);
      setTimeout(() => box.classList.remove('loading'), 2500); // se o load não vier
      addr.textContent = item.dataset.addr;
      go.href = 'https://www.google.com/maps/dir/?api=1&destination=' + q;
      go.firstChild.textContent = 'Como chegar ';
    }));
  }

  /* ---------- Copiar e-mail ---------- */
  function initCopy() {
    $$('.copy').forEach(btn => btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); }
      catch { window.location.href = 'mailto:' + btn.dataset.copy; return; }
      btn.textContent = 'Copiado ✓'; btn.classList.add('ok');
      setTimeout(() => { btn.textContent = 'Copiar'; btn.classList.remove('ok'); }, 1800);
    }));
  }

  /* ---------- Nome gigante do rodapé se preenche ao rolar ---------- */
  function initGiant() {
    const el = $('.footer-giant');
    if (!el) return;
    if (reduce) { el.style.setProperty('--fp', 1); return; }
    let ticking = false;
    const update = () => {
      ticking = false;
      // 0 quando o rodapé aparece, 1 no fim da página
      const r = el.parentElement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / Math.max(1, r.height - 4)));
      el.style.setProperty('--fp', p.toFixed(3));
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- O que você recebe: abas do celular ---------- */
  function initKit() {
    const kit = $('.kit');
    if (!kit) return;
    const tabs = $$('.kit-tab'), screens = $$('.ks');
    const show = i => {
      tabs.forEach((t, k) => {
        t.classList.toggle('active', k === i);
        t.setAttribute('aria-selected', k === i);
        t.tabIndex = k === i ? 0 : -1;
      });
      screens.forEach((s, k) => s.classList.toggle('on', k === i));
    };
    const pick = i => { kit.classList.remove('auto'); show(i); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const n = (i + step + tabs.length) % tabs.length;
        pick(n); tabs[n].focus();
      });
      // a barrinha da aba ativa terminou: passa para a próxima
      t.addEventListener('animationend', e => { if (e.animationName === 'kitbar') show((i + 1) % tabs.length); });
    });
    show(0);
    if (reduce || !('IntersectionObserver' in window)) return;
    kit.classList.add('auto');
    new IntersectionObserver(([e]) => kit.classList.toggle('seen', e.isIntersecting), { threshold: .3 }).observe($('.phone'));
  }

  initKit();
  initWhere();
  initCopy();
  initGiant();
  initMenu();
  initHeader();
  initReveal();
  initCounters();
  initQuiz();
  initJourney();
  initPointerFx();
})();
