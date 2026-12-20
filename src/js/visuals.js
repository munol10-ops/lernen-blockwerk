/* Blockwerk – Bilder zu den Aufgaben (SVG/HTML als Text, ohne externe Grafiken) */
(function (g) {
  'use strict';
  const BW = g.BW;
  const V = (BW.vis = {});
  const INK = '#1f1a17';

  const rect = (x, y, w, h, fill, extra) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${INK}" stroke-width="1.5"${extra || ''}/>`;
  const svg = (w, h, body, cls) =>
    `<svg class="vis ${cls || ''}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-hidden="true">${body}</svg>`;

  // Zehnerstangen und einzelne Blöcke
  V.tensOnes = function (tens, ones) {
    const s = 14; let x = 2, body = '';
    for (let t = 0; t < tens; t++) {
      for (let i = 0; i < 10; i++) body += rect(x, 2 + i * s, s, s, '#3d8fd1');
      x += s + 8;
    }
    x += 6;
    for (let i = 0; i < ones; i++) {
      const col = Math.floor(i / 5), row = i % 5;
      body += rect(x + col * (s + 4), 2 + (9 - row) * s, s, s, '#f6c933');
    }
    const w = x + Math.ceil(ones / 5) * (s + 4) + 4;
    return `<div class="visbox">${svg(w, 10 * s + 4, body)}</div>`;
  };

  // Blöcke in Reihen (Malaufgaben)
  V.array = function (rows, cols) {
    const s = 18; let body = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) body += rect(2 + c * (s + 3), 2 + r * (s + 3), s, s, '#6fb246');
    return `<div class="visbox">${svg(cols * (s + 3) + 2, rows * (s + 3) + 2, body)}</div>`;
  };

  // Analoge Uhr
  V.clock = function (h, m) {
    return `<div class="visbox">${V.clockFace(h, m)}<div class="legend"><span class="lh">kurzer Zeiger: Stunden</span> <span class="lm">langer Zeiger: Minuten</span></div></div>`;
  };
  V.clockFace = function (h, m) {
    const c = 100; let body = `<circle cx="${c}" cy="${c}" r="94" fill="#fffbe8" stroke="${INK}" stroke-width="8"/>`;
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, big = i % 5 === 0, r1 = big ? 78 : 84;
      body += `<line x1="${c + r1 * Math.sin(a)}" y1="${c - r1 * Math.cos(a)}" x2="${c + 88 * Math.sin(a)}" y2="${c - 88 * Math.cos(a)}" stroke="${INK}" stroke-width="${big ? 4 : 1.5}"/>`;
    }
    for (let n = 1; n <= 12; n++) {
      const a = n * Math.PI / 6;
      body += `<text x="${c + 63 * Math.sin(a)}" y="${c - 63 * Math.cos(a) + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">${n}</text>`;
    }
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    body += `<line x1="${c}" y1="${c}" x2="${c}" y2="${c - 45}" stroke="#2a5db0" stroke-width="10" stroke-linecap="square" transform="rotate(${ha} ${c} ${c})"/>`;
    body += `<line x1="${c}" y1="${c}" x2="${c}" y2="${c - 76}" stroke="#b3261e" stroke-width="6" stroke-linecap="square" transform="rotate(${ma} ${c} ${c})"/>`;
    body += `<rect x="${c - 7}" y="${c - 7}" width="14" height="14" fill="${INK}"/>`;
    return svg(200, 200, body, 'clock');
  };

  // Zahlenmauer aus Steinblöcken: rows von oben nach unten, Zelle = Zahl oder '?'
  V.wall = function (rows) {
    const w = 64, h = 44, n = rows[rows.length - 1].length, W = n * w + 4;
    let body = '';
    rows.forEach((row, r) => {
      const off = (n - row.length) * w / 2;
      row.forEach((v, i) => {
        const x = 2 + off + i * w, y = 2 + r * h, q = v === '?';
        body += rect(x, y, w, h, q ? '#f6c933' : '#b9b4aa');
        body += `<text x="${x + w / 2}" y="${y + h / 2 + 8}" text-anchor="middle" font-size="24" font-weight="800" fill="${INK}">${v}</text>`;
      });
    });
    return `<div class="visbox">${svg(W, rows.length * h + 4, body, 'wall')}</div>`;
  };

  // Zahlenstrahl: Striche alle o.minor, lange Striche alle o.mid, Zahlen an o.labels, Pfeil mit ? bei o.at
  V.numberLine = function (o) {
    const W0 = 20, Wd = 320, x = v => W0 + (v - o.lo) / (o.hi - o.lo) * Wd, f = BW.fmt;
    let body = `<line x1="${W0 - 8}" y1="56" x2="${W0 + Wd + 8}" y2="56" stroke="${INK}" stroke-width="3"/>`;
    for (let v = o.lo; v <= o.hi + 1e-9; v += o.minor) {
      const big = (v - o.lo) % o.mid === 0;
      body += `<line x1="${x(v)}" y1="${big ? 44 : 50}" x2="${x(v)}" y2="${big ? 68 : 62}" stroke="${INK}" stroke-width="${big ? 3 : 1.5}"/>`;
    }
    for (const v of o.labels) body += `<text x="${x(v)}" y="88" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">${f(v)}</text>`;
    const ax = x(o.at);
    body += `<rect x="${ax - 13}" y="2" width="26" height="24" fill="#f6c933" stroke="${INK}" stroke-width="2"/><text x="${ax}" y="20" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">?</text>`;
    body += `<path d="M${ax} 44 l-7 -12 h14 z" fill="#b3261e"/><line x1="${ax}" y1="26" x2="${ax}" y2="34" stroke="#b3261e" stroke-width="3"/>`;
    return `<div class="visbox">${svg(W0 * 2 + Wd, 96, body, 'numline')}</div>`;
  };

  // Säulendiagramm mit Pixelbildern unter den Säulen: items = [[gegenstand, name, wert], …]
  V.chart = function (items, step, half) {
    const L0 = 56, top = 12, H = 170, n = items.length, slot = Math.min(80, 280 / n), Wd = slot * n, f = BW.fmt;
    const max = Math.ceil(Math.max(...items.map(i => i[2])) / step) * step, y = v => top + H - v / max * H;
    let body = '';
    for (let v = 0; v <= max; v += step / (half ? 2 : 1)) {
      const main = v % step === 0;
      body += `<line x1="${L0}" y1="${y(v)}" x2="${L0 + Wd}" y2="${y(v)}" stroke="${main ? '#a89f8a' : '#d9d2c0'}" stroke-width="1.5"${main ? '' : ' stroke-dasharray="4 4"'}/>`;
      if (main) body += `<text x="${L0 - 6}" y="${y(v) + 5}" text-anchor="end" font-size="14" font-weight="700" fill="${INK}">${f(v)}</text>`;
    }
    items.forEach(([id, name, v], i) => {
      const cx = L0 + slot * i + slot / 2, p = BW.world.pixelRects(BW.items.rows(id));
      body += rect(cx - 17, y(v), 34, top + H - y(v), ['#3d8fd1', '#e0702b', '#6fb246', '#a25ce8'][i % 4]);
      body += `<svg x="${cx - 14}" y="${top + H + 6}" width="28" height="28" viewBox="0 0 ${p.w} ${p.h}" shape-rendering="crispEdges">${p.body}</svg>`;
      body += `<text x="${cx}" y="${top + H + 50}" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">${BW.esc(name)}</text>`;
    });
    body += `<line x1="${L0}" y1="${top}" x2="${L0}" y2="${top + H}" stroke="${INK}" stroke-width="3"/><line x1="${L0}" y1="${top + H}" x2="${L0 + Wd}" y2="${top + H}" stroke="${INK}" stroke-width="3"/>`;
    return `<div class="visbox">${svg(L0 + Wd + 4, top + H + 58, body, 'chart')}</div>`;
  };

  // Münzen und Scheine (eigene, vereinfachte Darstellung)
  V.money = function (cents) {
    const items = cents.map(v => {
      const label = v >= 100 ? `${v / 100} €` : `${v} ct`;
      if (v >= 500) {
        const col = { 500: '#a9b8a9', 1000: '#e08a7a', 2000: '#7fa4dd', 5000: '#f0b060', 10000: '#7cc08a' }[v];
        return svg(112, 60, `<rect x="2" y="2" width="108" height="56" fill="${col}" stroke="${INK}" stroke-width="3"/><rect x="10" y="10" width="92" height="40" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="4 3"/><text x="56" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="${INK}">${label}</text>`);
      }
      const r = { 1: 16, 2: 18, 5: 20, 10: 19, 20: 21, 50: 23, 100: 22, 200: 25 }[v];
      const size = r * 2 + 6, c = size / 2;
      let body;
      if (v >= 100) {
        const outer = v === 100 ? '#d8b03a' : '#c9c9c9', inner = v === 100 ? '#c9c9c9' : '#d8b03a';
        body = `<circle cx="${c}" cy="${c}" r="${r}" fill="${outer}" stroke="${INK}" stroke-width="2.5"/><circle cx="${c}" cy="${c}" r="${r * 0.68}" fill="${inner}" stroke="${INK}" stroke-width="1"/>`;
      } else {
        const col = v >= 10 ? '#e0bb45' : '#c47a45';
        body = `<circle cx="${c}" cy="${c}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="2.5"/>`;
      }
      const big = Math.round(size * 1.5); // größer anzeigen, damit die Schrift gut lesbar ist
      return `<svg class="vis" viewBox="0 0 ${size} ${size}" width="${big}" height="${big}" aria-hidden="true">${body}<text x="${c}" y="${c + 5}" text-anchor="middle" font-size="${r > 18 ? 14 : 12}" font-weight="800" fill="${INK}">${label}</text></svg>`;
    });
    return `<div class="visbox money">${items.join('')}</div>`;
  };

  // Lineal mit Stab
  V.ruler = function (cm) {
    const u = 22, total = Math.max(cm + 2, 8), w = total * u + 24;
    let body = '';
    for (let i = 0; i < cm; i++) body += `<rect x="${12 + i * u}" y="6" width="${u}" height="22" fill="${i % 2 ? '#8b5a2b' : '#b9854a'}"/>`;
    body += `<rect x="12" y="6" width="${cm * u}" height="22" fill="none" stroke="${INK}" stroke-width="2"/>`;
    body += `<rect x="4" y="36" width="${w - 8}" height="44" fill="#f6e7b0" stroke="${INK}" stroke-width="2"/>`;
    for (let i = 0; i <= total; i++) {
      const x = 12 + i * u;
      body += `<line x1="${x}" y1="36" x2="${x}" y2="54" stroke="${INK}" stroke-width="2"/>`;
      if (i < total) body += `<line x1="${x + u / 2}" y1="36" x2="${x + u / 2}" y2="45" stroke="${INK}" stroke-width="1"/>`;
      body += `<text x="${x}" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">${i}</text>`;
    }
    return `<div class="visbox">${svg(w, 84, body)}<div class="legend">Lineal in cm</div></div>`;
  };

  // Rechteck oder L-Form auf Kästchenpapier
  V.grid = function (w, h, cut) {
    const s = 26, cols = w + 2, rows = h + 2;
    let body = `<rect x="0" y="0" width="${cols * s}" height="${rows * s}" fill="#ffffff"/>`;
    for (let i = 0; i <= cols; i++) body += `<line x1="${i * s}" y1="0" x2="${i * s}" y2="${rows * s}" stroke="#c9d3dd" stroke-width="1"/>`;
    for (let i = 0; i <= rows; i++) body += `<line x1="0" y1="${i * s}" x2="${cols * s}" y2="${i * s}" stroke="#c9d3dd" stroke-width="1"/>`;
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (cut && c >= w - cut[0] && r < cut[1]) continue;
      body += `<rect x="${(c + 1) * s}" y="${(r + 1) * s}" width="${s}" height="${s}" fill="#6fb246" stroke="#2f6a18" stroke-width="1"/>`;
    }
    return `<div class="visbox">${svg(cols * s, rows * s, body)}<div class="legend">1 Kästchen = 1 Feld</div></div>`;
  };

  // Rechteck mit Seitenlängen (nicht maßstabsgetreu)
  V.rectLabeled = function (w, h, unit) {
    const W = 80 + Math.min(w, 20) * 7, H = 50 + Math.min(h, 20) * 5;
    const body = `<rect x="20" y="10" width="${W}" height="${H}" fill="#cfe9b8" stroke="${INK}" stroke-width="3"/>` +
      `<text x="${20 + W / 2}" y="${H + 34}" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">${w} ${unit}</text>` +
      `<text x="${W + 28}" y="${10 + H / 2 + 6}" font-size="18" font-weight="700" fill="${INK}">${h} ${unit}</text>`;
    return `<div class="visbox">${svg(W + 90, H + 44, body)}</div>`;
  };

  // Stellenwerttafel
  V.placeTable = function (labels, digits) {
    return `<div class="visbox"><table class="ptable"><tr>${labels.map(l => `<th>${l}</th>`).join('')}</tr>` +
      `<tr>${digits.map(d => `<td>${d}</td>`).join('')}</tr></table></div>`;
  };

  // Schriftliches Rechnen: Zahlen stellengerecht untereinander
  V.columns = function (nums, op) {
    const strs = nums.map(String), width = Math.max(...strs.map(s => s.length)) + 1;
    const row = (s, sign, cls) => {
      const cells = [];
      for (let i = 0; i < width - s.length; i++) cells.push(i === 0 && sign ? sign : '');
      for (const ch of s) cells.push(ch);
      return `<tr${cls ? ` class="${cls}"` : ''}>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
    };
    let html = strs.map((s, i) => row(s, i > 0 ? op : '')).join('');
    html += `<tr class="sum">${'<td></td>'.repeat(width)}</tr>`;
    return `<div class="visbox"><table class="cols">${html}</table></div>`;
  };

  V.inline = function (text) {
    return `<div class="visbox"><div class="calc">${text}</div></div>`;
  };

  V.swatch = function (color) {
    return `<span class="swatch" style="background:${color}"></span>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
