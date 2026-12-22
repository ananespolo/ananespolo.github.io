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

  // menu no celular: fecha no X, no Esc, ao tocar fora ou ao sair com o Tab
  const mb = $('.menu-btn'), nav = $('.nav');
  const menu = open => { nav.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); mb.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); };
  if (mb && nav) {
    const isOpen = () => nav.classList.contains('open');
    mb.addEventListener('click', e => { menu(!isOpen()); if (isOpen() && e.detail === 0) $('a', nav).focus(); });
    nav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
    document.addEventListener('pointerdown', e => { if (isOpen() && !e.target.closest('.nav,.menu-btn')) menu(false); });
    nav.addEventListener('focusout', e => { if (isOpen() && e.relatedTarget && !e.relatedTarget.closest('.nav,.menu-btn')) menu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { menu(false); mb.focus(); } });
  }

  // aparecer ao rolar
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));

  // seção ativa no menu
  const links = $$('.nav a[href^="#"], .toc a');
  const secIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) secIO.observe(s); });

  // aviso rápido (toast)
  const toast = $('.toast');
  let tt;
  window.say = (msg, ms = 4000) => { if (!toast) return; toast.classList.add('show'); toast.textContent = msg; clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), ms); };

  // copiar e-mail
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say('E-mail copiado! Agora é só colar.'); }
    catch { say('Não deu pra copiar. O e-mail é ' + b.dataset.copy, 9000); }
  }));

  // stickers arrastáveis (mouse, toque e teclado)
  $$('.drag').forEach(s => {
    s.dataset.x = 0; s.dataset.y = 0; s.dataset.ox = 0; s.dataset.oy = 0;
    const move = (x, y) => { s.dataset.x = x; s.dataset.y = y; s.dataset.moved = 1; s.style.translate = `${x + +s.dataset.ox}px ${y + +s.dataset.oy}px`; };
    s.addEventListener('pointerdown', e => {
      e.preventDefault(); s.setPointerCapture(e.pointerId); s.classList.add('grabbing');
      const sx = e.clientX - s.dataset.x, sy = e.clientY - s.dataset.y;
      const mv = ev => move(ev.clientX - sx, ev.clientY - sy);
      const up = () => { s.classList.remove('grabbing'); s.removeEventListener('pointermove', mv); s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', up); };
      s.addEventListener('pointermove', mv); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    });
  });
  $$('[data-tidy]').forEach(b => b.addEventListener('click', () => {
    $$('.drag').forEach(s => { s.style.transition = calm ? 'none' : 'translate .5s cubic-bezier(.3,1.5,.5,1)'; s.dataset.x = s.dataset.y = 0; delete s.dataset.moved; s.style.translate = `${s.dataset.ox}px ${s.dataset.oy}px`; setTimeout(() => s.style.transition = '', 600); });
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
    lb.innerHTML = '<div><img alt=""><p aria-live="polite"></p></div><button class="round x" aria-label="Fechar">✕</button><button class="round nv prev" aria-label="Imagem anterior">‹</button><button class="round nv next" aria-label="Próxima imagem">›</button>';
    document.body.append(lb);
    let i = 0, last;
    const show = n => { i = (n + zooms.length) % zooms.length; const im = zooms[i].querySelector('img'); $('img', lb).src = im.src; $('img', lb).alt = im.alt; $('p', lb).textContent = (zooms.length > 1 ? `${i + 1} de ${zooms.length} · ` : '') + ((zooms[i].closest('figure')?.querySelectorAll('.zoom').length === 1 && zooms[i].closest('figure').querySelector('figcaption')?.textContent) || im.alt); };
    const rest = [...document.body.children].filter(e => e !== lb && e.tagName !== 'SCRIPT');
    const hold = on => { rest.forEach(e => e.inert = on); document.documentElement.classList.toggle('trava', on); };
    const close = () => { lb.classList.remove('open'); hold(false); last?.focus({ preventScroll: true }); };
    if (zooms.length < 2) $$('.nv', lb).forEach(b => b.remove());
    zooms.forEach((z, n) => z.addEventListener('click', () => { last = z; show(n); lb.classList.add('open'); hold(true); $('.x', lb).focus(); }));
    $('.x', lb).onclick = close; if ($('.nv', lb)) { $('.prev', lb).onclick = () => show(i - 1); $('.next', lb).onclick = () => show(i + 1); }
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Tab') { const f = $$('button', lb), k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
      if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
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

// stickers nunca em cima de texto: se a posição original cobre alguma letra,
// o sticker procura o lugar livre mais perto; se não houver, fica escondido
{
  const stickers = [...document.querySelectorAll('img.st')];
  const lag = el => (el.closest('.reveal:not(.in)') && !matchMedia('(prefers-reduced-motion: reduce)').matches) ? 28 : 0;
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const textRects = box => {
    const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), rg = document.createRange();
    let n;
    while ((n = w.nextNode())) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || el.closest('.st,.toast,script,style,[hidden]')) continue;
      rg.selectNodeContents(n);
      const g = lag(el);
      for (const q of rg.getClientRects()) {
        if (q.width < 2 || q.height < 2) continue;
        const r = { left: q.left - 8, right: q.right + 8, top: q.top - g - 6, bottom: q.bottom - g + 6 };
        if (hit(r, box)) out.push(r);
      }
    }
    const bar = document.querySelector('.top');
    if (bar && scrollY < 5) { const q = bar.getBoundingClientRect(); out.push({ left: -1e4, right: 1e4, top: q.top - 1e4, bottom: q.bottom + 8 }); }
    document.querySelectorAll('button:not(.st),input,select,textarea,.btn').forEach(el => {
      const q = el.getBoundingClientRect(), g = lag(el);
      if (q.width && hit(q, box)) out.push({ left: q.left - 6, right: q.right + 6, top: q.top - g - 6, bottom: q.bottom - g + 6 });
    });
    return out;
  };
  const place = s => {
    if (s.dataset.moved || s.classList.contains('grabbing')) return;
    s.dataset.ox = s.dataset.oy = 0; s.style.translate = ''; s.style.visibility = '';
    if (getComputedStyle(s).display === 'none') return;
    const q = s.getBoundingClientRect(), g = lag(s);
    if (!q.width) return;
    const bob = s.classList.contains('bob') ? 11 : 0;
    const r = { left: q.left, right: q.right, top: q.top - g - bob, bottom: q.bottom - g + bob };
    const R = 280, vw = document.documentElement.clientWidth;
    const area = { left: r.left - R, right: r.right + R, top: r.top - R, bottom: r.bottom + R };
    const obs = textRects(area);
    for (const o of stickers) if (o !== s && o.dataset.placed && o.style.visibility !== 'hidden') { const b = o.getBoundingClientRect(), h = lag(o); if (b.width) obs.push({ left: b.left, right: b.right, top: b.top - h, bottom: b.bottom - h }); }
    const free = (dx, dy) => {
      const c = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy };
      if (c.left < 4 || c.right > vw - 4) return false;
      return !obs.some(o => hit(c, o));
    };
    let best = null;
    if (!free(0, 0)) {
      for (let d = 12; d <= R && !best; d += 12)
        for (let i = -d; i <= d && !best; i += 12)
          for (const [dx, dy] of [[i, -d], [i, d], [-d, i], [d, i]]) if (free(dx, dy)) { best = [dx, dy]; break; }
      if (best) { s.dataset.ox = best[0]; s.dataset.oy = best[1]; s.style.translate = `${best[0]}px ${best[1]}px`; }
      else s.style.visibility = 'hidden';
    }
    s.dataset.placed = 1;
  };
  const run = () => { stickers.forEach(s => delete s.dataset.placed); stickers.forEach(place); };
  let t;
  const later = () => { clearTimeout(t); t = setTimeout(run, 150); };
  addEventListener('resize', later);
  addEventListener('load', later);
  (document.fonts?.ready || Promise.resolve()).then(later);
  setTimeout(run, 1200);
}
