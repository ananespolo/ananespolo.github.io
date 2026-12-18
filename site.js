// Interações compartilhadas do portfólio
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // cabeçalho sólido + barra de progresso de leitura
  const top = $('.top'), bar = $('.progress');
  const onScroll = () => {
    top?.classList.toggle('solid', scrollY > 20);
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // menu no celular
  const mb = $('.menu-btn'), nav = $('.nav');
  mb?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', open);
  });
  nav?.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); mb?.setAttribute('aria-expanded', 'false'); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav?.classList.contains('open')) { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.focus(); } });

  // aparecer ao rolar
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));

  // seção ativa no menu
  const links = $$('.nav a[href^="#"], .toc a');
  const secIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) secIO.observe(s); });

  // aviso rápido (toast)
  const toast = $('.toast');
  let tt;
  window.say = msg => { if (!toast) return; toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2400); };

  // copiar e-mail
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say('E-mail copiado! Agora é só colar.'); }
    catch { say('Não deu pra copiar. O e-mail é ' + b.dataset.copy); }
  }));

  // stickers arrastáveis (mouse, toque e teclado)
  $$('.drag').forEach(s => {
    s.tabIndex = 0; s.setAttribute('role', 'button');
    s.setAttribute('aria-label', (s.alt || 'Sticker') + '. Arraste ou use as setas para mover');
    s.dataset.x = 0; s.dataset.y = 0;
    const move = (x, y) => { s.dataset.x = x; s.dataset.y = y; s.style.translate = `${x}px ${y}px`; };
    s.addEventListener('pointerdown', e => {
      e.preventDefault(); s.setPointerCapture(e.pointerId); s.classList.add('grabbing');
      const sx = e.clientX - s.dataset.x, sy = e.clientY - s.dataset.y;
      const mv = ev => move(ev.clientX - sx, ev.clientY - sy);
      const up = () => { s.classList.remove('grabbing'); s.removeEventListener('pointermove', mv); s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', up); };
      s.addEventListener('pointermove', mv); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    });
    s.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
      if (d) { e.preventDefault(); move(+s.dataset.x + d[0], +s.dataset.y + d[1]); }
    });
  });
  $$('[data-tidy]').forEach(b => b.addEventListener('click', () => {
    $$('.drag').forEach(s => { s.style.transition = calm ? 'none' : 'translate .5s cubic-bezier(.3,1.5,.5,1)'; s.dataset.x = s.dataset.y = 0; s.style.translate = '0 0'; setTimeout(() => s.style.transition = '', 600); });
    say('Tudo no lugar de novo ✦');
  }));

  // estrelinhas ao clicar no fundo da capa
  const play = $('[data-play]');
  if (play && !calm) {
    const pics = ['s-estrela-pequena', 's-brilho-lilas-1', 's-brilho-laranja', 's-asterisco-lilas'];
    play.addEventListener('click', e => {
      if (e.target.closest('a,button,.drag,img,p,h1')) return;
      const r = play.getBoundingClientRect(), img = new Image();
      img.src = `${pics[Math.random() * pics.length | 0]}.webp`; img.alt = ''; img.className = 'pop';
      img.style.cssText = `left:${e.clientX - r.left - 28}px;top:${e.clientY - r.top - 28}px;--rot:${(Math.random() * 60 - 30) | 0}deg`;
      play.append(img); setTimeout(() => img.remove(), 1600);
    });
  }

  // lightbox das imagens
  const zooms = $$('.zoom');
  if (zooms.length) {
    const lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Imagem ampliada');
    lb.innerHTML = '<div><img alt=""><p></p></div><button class="round x" aria-label="Fechar">✕</button><button class="round nv prev" aria-label="Imagem anterior">‹</button><button class="round nv next" aria-label="Próxima imagem">›</button>';
    document.body.append(lb);
    let i = 0, last;
    const show = n => { i = (n + zooms.length) % zooms.length; const im = zooms[i].querySelector('img'); $('img', lb).src = im.src; $('img', lb).alt = im.alt; $('p', lb).textContent = zooms[i].closest('figure')?.querySelector('figcaption')?.textContent || im.alt; };
    const close = () => { lb.classList.remove('open'); last?.focus(); };
    zooms.forEach((z, n) => z.addEventListener('click', () => { last = z; show(n); lb.classList.add('open'); $('.x', lb).focus(); }));
    $('.x', lb).onclick = close; $('.prev', lb).onclick = () => show(i - 1); $('.next', lb).onclick = () => show(i + 1);
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }

  // carrosséis: botões e setas
  $$('[data-rail]').forEach(ctl => {
    const rail = document.getElementById(ctl.dataset.rail);
    const go = d => rail.scrollBy({ left: d * rail.clientWidth * .8, behavior: calm ? 'auto' : 'smooth' });
    $('.prev', ctl).onclick = () => go(-1); $('.next', ctl).onclick = () => go(1);
    rail.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
  });

  // números que contam
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (calm) { el.textContent = end + suf; return; }
    const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));
}

// tema claro/escuro: segue o celular, com botão para trocar
{
  const root = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)');
  const cur = () => root.dataset.tema || 'dark';
  document.querySelectorAll('.theme').forEach(b => {
    const sync = () => b.setAttribute('aria-label', cur() === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
    sync(); dark.addEventListener('change', sync);
    b.addEventListener('click', () => {
      const next = cur() === 'dark' ? 'light' : 'dark';
      root.dataset.tema = next; sync();
      try { localStorage.setItem('tema', next); } catch (e) {}
      window.say?.(next === 'dark' ? 'Tema escuro ligado' : 'Tema claro ligado');
    });
  });
}
