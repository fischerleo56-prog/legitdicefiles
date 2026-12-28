// Verlaufskasten: Statistik und die letzten Würfe.
(function () {
  const HEX = { red: 'red', orange: 'darkorange', gold: 'gold', green: 'green', blue: 'blue', purple: 'purple' };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function chip(color, count, icon) {
    const c = el('span', 'hb-chip'); c.style.color = HEX[color]; c.title = color;
    c.append(el('i'), 'x' + count + (icon ? ' ' + icon : ''));
    return c;
  }

  // rolls: neueste zuerst
  function render(box, rolls) {
    const colorRolls = rolls.filter(r => r.mode !== 'coinflip');
    const names = Object.keys(HEX);
    const counts = names.map(c => [c, colorRolls.reduce((n, r) => n + r.results.filter(v => v === c).length, 0)])
      .filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    const parts = [];
    if (counts.length) {
      const stats = el('div', 'hb-stats');
      const all = el('div', 'hb-chips');
      counts.forEach(([c, n], i) => all.append(chip(c, n, i === 0 ? '🏆' : '')));
      stats.append(el('div', '', 'STATS:'), all);
      parts.push(stats);
    }
    rolls.forEach((r, i) => {
      if (i === 0) parts.push(el('div', 'hb-label', 'THIS ROLL:'));
      if (i === 1) parts.push(el('div', 'hb-label', 'PREVIOUS ROLLS:'));
      const row = el('div', 'hb-row');
      row.append(el('span', 'hb-nr', (i + 1) + '.'));
      r.results.forEach(v => {
        if (r.mode === 'coinflip') return row.append(el('span', 'hb-coin', v.toUpperCase()));
        const d = el('span', 'hb-die'); d.style.backgroundColor = HEX[v]; d.title = v; d.setAttribute('role', 'img'); d.setAttribute('aria-label', v); row.append(d);
      });
      row.append(el('span', 'hb-time', new Date(r.t).toLocaleTimeString('de-DE')));
      parts.push(row);
    });
    if (!rolls.length) parts.push(el('p', 'hb-note', 'Noch keine Würfe.'));
    box.replaceChildren(...parts);
  }
  window.historyBox = { render };
})();
