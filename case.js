// Abas de telas dos estudos de caso (clique e setas do teclado)
{
  document.querySelectorAll('[data-tabs]').forEach(list => {
    const panel = document.getElementById(list.dataset.tabs), img = panel.querySelector('img');
    const tabs = [...list.querySelectorAll('[role=tab]')];
    tabs.forEach(t => t.setAttribute('aria-controls', panel.id));
    const pick = t => {
      tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; });
      img.style.opacity = .2;
      const n = new Image(); n.src = t.dataset.src;
      n.onload = () => { img.src = t.dataset.src; img.alt = t.dataset.alt; img.style.opacity = 1; };
      const addr = panel.querySelector('.bar span'); if (addr && t.dataset.addr) addr.textContent = t.dataset.addr;
    };
    tabs.forEach((t, i) => {
      t.tabIndex = i ? -1 : 0;
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n); }
      });
    });
  });
  // rótulos das tabelas no celular
  document.querySelectorAll('table.stack').forEach(tb => {
    const heads = [...tb.querySelectorAll('thead th')].map(h => h.textContent);
    tb.querySelectorAll('tbody tr').forEach(r => [...r.cells].forEach((c, i) => c.dataset.l = heads[i] || ''));
  });
}
