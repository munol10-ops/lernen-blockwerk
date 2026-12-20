/* Blockwerk – Bau-Bilder: Werkbank-Rezepte, Ofen, Baupläne (von oben / von vorne), Materiallisten */
(function (g) {
  'use strict';
  const BW = g.BW, W = BW.world, I = BW.items, esc = BW.esc;
  const V = (BW.bv = {});
  const INK = '#1f1a17';

  // Eingebettetes Pixelbild an Position x, y in Größe s
  const sprite = (id, x, y, s) => {
    const p = W.pixelRects(I.rows(id));
    return `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 ${p.w} ${p.h}" shape-rendering="crispEdges">${p.body}</svg>`;
  };
  const svg = (w, h, body, label) =>
    `<svg class="vis bv" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label || '')}">${body}</svg>`;
  const icon = (id, cls) => I.icon(id, cls);

  // ---------- Werkbank: 3·3-Raster → Ergebnis ----------
  // rows: ['bbb', '.s.', '.s.'], key: { b: 'brett', s: 'stock' }
  V.craft = function (rows, key, out, n, note) {
    const s = 44, pad = 4, gx = 6, gy = 6;
    let body = `<rect x="0" y="0" width="${3 * s + 2 * gx}" height="${3 * s + 2 * gy}" fill="#8b8b8b" stroke="${INK}" stroke-width="3"/>`;
    const used = [];
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      const x = gx + c * s, y = gy + r * s;
      body += `<rect x="${x + 2}" y="${y + 2}" width="${s - 4}" height="${s - 4}" fill="#c6c6c6" stroke="#555" stroke-width="2"/>`;
      if (ch !== '.') {
        const id = key[ch];
        if (!id) throw new Error('Rezept ohne Zutat für ' + ch);
        body += sprite(id, x + pad + 2, y + pad + 2, s - 2 * pad - 4);
        if (!used.includes(id)) used.push(id);
      }
    }));
    const ax = 3 * s + 2 * gx + 10, cy = (3 * s + 2 * gy) / 2;
    body += `<path d="M${ax} ${cy - 8}h22v-10l18 18-18 18v-10h-22z" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>`;
    const ox = ax + 52, os = 60;
    body += `<rect x="${ox}" y="${cy - os / 2}" width="${os}" height="${os}" fill="#c6c6c6" stroke="${INK}" stroke-width="3"/>`;
    body += sprite(out, ox + 8, cy - os / 2 + 8, os - 16);
    if (n > 1) body += `<text x="${ox + os - 4}" y="${cy + os / 2 - 4}" text-anchor="end" font-size="20" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="4" paint-order="stroke">${n}</text>`;
    const w = ox + os + 2, h = 3 * s + 2 * gy;
    const text = `${used.map(I.name).join(' + ')} → ${n > 1 ? n + ' ' : ''}${I.plural(out, n)}`;
    return `<div class="visbox bv-craft">${svg(w, h, body, text)}<div class="legend">${esc(note || text)}</div></div>`;
  };

  // ---------- Ofen: Zutat oben, Brennstoff unten → Ergebnis ----------
  V.smelt = function (input, out, fuel, note) {
    const s = 52, f = fuel || 'kohle';
    let body = `<rect x="0" y="0" width="${s + 12}" height="${2 * s + 40}" fill="#8b8b8b" stroke="${INK}" stroke-width="3"/>`;
    body += `<rect x="6" y="6" width="${s}" height="${s}" fill="#c6c6c6" stroke="#555" stroke-width="2"/>` + sprite(input, 12, 12, s - 12);
    body += `<path d="M${6 + s / 2} ${s + 12}l-9 14 6 0-4 10 14-16-6 0 6-8z" fill="#f38b25" stroke="${INK}" stroke-width="2"/>`;
    body += `<rect x="6" y="${s + 34}" width="${s}" height="${s}" fill="#c6c6c6" stroke="#555" stroke-width="2"/>` + sprite(f, 12, s + 40, s - 12);
    const ax = s + 22, cy = s + 20;
    body += `<path d="M${ax} ${cy - 8}h22v-10l18 18-18 18v-10h-22z" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>`;
    const ox = ax + 52, os = 60;
    body += `<rect x="${ox}" y="${cy - os / 2}" width="${os}" height="${os}" fill="#c6c6c6" stroke="${INK}" stroke-width="3"/>` + sprite(out, ox + 8, cy - os / 2 + 8, os - 16);
    const text = `Ofen: ${I.name(input)} + ${I.name(f)} → ${I.name(out)}`;
    return `<div class="visbox bv-craft">${svg(ox + os + 2, 2 * s + 40, body, text)}<div class="legend">${esc(note || text)}</div></div>`;
  };

  // ---------- Blöcke für Baupläne ----------
  const B = (n, f, t, more) => Object.assign({ n, f, t }, more || {});
  const SPB = (n, sp, more) => Object.assign({ n, sp }, more || {});
  const BLK = (V.BLK = {
    g: B('Gras', '#5fae3a', '#3e7d25'), d: B('Erde', '#8a5a3c', '#664028'), b: B('Bretter', '#b9854a', '#8b5a2b', { pat: 'plank' }),
    B: B('Holzstamm', '#6b4423', '#4a2e15', { pat: 'log' }), s: B('Bruchstein', '#9a9a9a', '#666666'),
    S: B('Steinziegel', '#8f8f8f', '#5c5c5c', { pat: 'brick' }), q: B('Glas', '#e4f5fd', '#8cc9e8', { pat: 'glass' }),
    w: B('Wasser', '#3a74d8', '#7fb0f0', { pat: 'wave' }), f: B('Ackerboden', '#5e3a1a', '#3f260f', { pat: 'rows' }),
    L: B('Laub', '#3e7d25', '#2c5c19'), n: B('Sand', '#e8d79a', '#cdb977'), Q: B('Kies', '#8a8580', '#5e5a55'),
    m: B('Obsidian', '#2a1840', '#5a3f8a'), v: B('Portal', '#a25ce8', '#d9b3ff', { pat: 'wave' }), a: B('Lava', '#f38b25', '#ffe15a', { pat: 'wave' }),
    u: B('Weiße Wolle', '#fbfbfb', '#c4c4c4'), U: B('Rote Wolle', '#d0402f', '#80251c'), G: B('Leuchtstein', '#ffd96a', '#d99a2b'),
    h: B('Heuballen', '#e3c35a', '#a5801f', { pat: 'rows' }), '#': B('Grundgestein', '#3a3a3a', '#111111'),
    p: B('Stufe', '#b9854a', '#8b5a2b', { half: true }), e: B('Treppe', '#b9854a', '#8b5a2b', { stair: 'r' }),
    E: B('Treppe', '#b9854a', '#8b5a2b', { stair: 'l' }),
    W: SPB('Weizen', 'weizen', { bg: '#5e3a1a' }), k: SPB('Karotten', 'karotte', { bg: '#5e3a1a' }), y: SPB('Zuckerrohr', 'zuckerrohr'),
    j: SPB('Setzling', 'setzling'), z: SPB('Zaun', 'zaun'), Z: SPB('Zauntor', 'tor'), l: SPB('Leiter', 'leiter'), D: SPB('Falltür', 'falltuer'),
    F: SPB('Fackel', 'fackel'), J: SPB('Redstone-Fackel', 'rsfackel'), c: SPB('Laterne', 'laterne'), T: SPB('Holztür', 'tuer'),
    I: SPB('Eisentür', 'eisentuer'), C: SPB('Truhe', 'truhe'), O: SPB('Ofen', 'ofen'), A: SPB('Werkbank', 'werkbank'), Y: SPB('Bett', 'bett'),
    H: SPB('Hebel', 'hebel'), K: SPB('Knopf', 'knopf'), P: SPB('Druckplatte', 'druckplatte'), R: SPB('Redstone-Lampe', 'lampe'),
    V: SPB('Verstärker', 'verstaerker'), X: SPB('Kolben', 'kolben'), M: SPB('Tageslichtsensor', 'sensor'), o: SPB('Beobachter', 'beobachter'),
    N: SPB('Trichter', 'trichter'), '@': SPB('Du', 'du'), 1: SPB('Kuh', 'kuh'), 2: SPB('Schwein', 'schwein'), 3: SPB('Schaf', 'schaf'),
    4: SPB('Huhn', 'huhn'), 5: SPB('Kohleerz', 'kohleerz'), 6: SPB('Eisenerz', 'eisenerz'), 7: SPB('Diamanterz', 'diamanterz'),
    8: SPB('Redstone-Erz', 'redstoneerz'), 9: SPB('Golderz', 'golderz'),
    r: { n: 'Redstone-Staub', wire: true }, x: { n: 'Hier', mark: true }
  });
  const WIRE = 'rHKPRVXIJTMo';

  function cell(ch, x, y, s, bg, rows, r, c) {
    const b = BLK[ch];
    if (!b) throw new Error('Unbekannter Block: ' + ch);
    if (b.sp) {
      return `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${b.bg || bg}"/>` + sprite(b.sp, x + s * 0.08, y + s * 0.08, s * 0.84);
    }
    if (b.mark) {
      return `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${bg}"/><rect x="${x + 3}" y="${y + 3}" width="${s - 6}" height="${s - 6}" fill="#fff3b0" stroke="#b8860b" stroke-width="3" stroke-dasharray="5 3"/>`;
    }
    if (b.wire) {
      let o = `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${bg}"/>`;
      const cx = x + s / 2, cy = y + s / 2, wd = Math.max(3, s / 6);
      const nb = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([dr, dc]) => {
        const ch2 = (rows[r + dr] || '')[c + dc];
        return ch2 && WIRE.includes(ch2);
      });
      for (const [dr, dc] of nb) o += `<line x1="${cx}" y1="${cy}" x2="${cx + dc * s / 2}" y2="${cy + dr * s / 2}" stroke="#d0201a" stroke-width="${wd}"/>`;
      if (!nb.length) o += `<line x1="${x + 4}" y1="${cy}" x2="${x + s - 4}" y2="${cy}" stroke="#d0201a" stroke-width="${wd}"/><line x1="${cx}" y1="${y + 4}" x2="${cx}" y2="${y + s - 4}" stroke="#d0201a" stroke-width="${wd}"/>`;
      return o + `<rect x="${cx - wd}" y="${cy - wd}" width="${2 * wd}" height="${2 * wd}" fill="#ff3322"/>`;
    }
    if (b.half) {
      return `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${bg}"/><rect x="${x}" y="${y + s / 2}" width="${s}" height="${s / 2}" fill="${b.f}" stroke="${INK}" stroke-width="1"/>`;
    }
    if (b.stair) {
      const h = s / 2, R = b.stair === 'r';
      const pts = R ? [[0, s], [s, s], [s, 0], [h, 0], [h, h], [0, h]] : [[0, s], [s, s], [s, h], [h, h], [h, 0], [0, 0]];
      return `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${bg}"/><polygon points="${pts.map(([a, d]) => `${x + a},${y + d}`).join(' ')}" fill="${b.f}" stroke="${INK}" stroke-width="1"/>`;
    }
    let o = `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${b.f}" stroke="${INK}" stroke-width="1"/>`;
    const k = s / 8, t = b.t;
    if (b.pat === 'plank') o += `<rect x="${x}" y="${y + 3 * k}" width="${s}" height="${k * 0.7}" fill="${t}"/><rect x="${x}" y="${y + 6 * k}" width="${s}" height="${k * 0.7}" fill="${t}"/>`;
    else if (b.pat === 'log') o += `<rect x="${x + 2 * k}" y="${y}" width="${k}" height="${s}" fill="${t}"/><rect x="${x + 5 * k}" y="${y}" width="${k}" height="${s}" fill="${t}"/>`;
    else if (b.pat === 'brick') o += `<rect x="${x}" y="${y + 4 * k}" width="${s}" height="${k * 0.7}" fill="${t}"/><rect x="${x + 4 * k}" y="${y}" width="${k * 0.7}" height="${4 * k}" fill="${t}"/>`;
    else if (b.pat === 'glass') o += `<line x1="${x + 2 * k}" y1="${y + 5 * k}" x2="${x + 5 * k}" y2="${y + 2 * k}" stroke="#fff" stroke-width="${k}"/>`;
    else if (b.pat === 'wave') o += `<rect x="${x + k}" y="${y + 2 * k}" width="${3 * k}" height="${k}" fill="${t}"/><rect x="${x + 4 * k}" y="${y + 5 * k}" width="${3 * k}" height="${k}" fill="${t}"/>`;
    else if (b.pat === 'rows') o += `<rect x="${x}" y="${y + 2 * k}" width="${s}" height="${k}" fill="${t}"/><rect x="${x}" y="${y + 5 * k}" width="${s}" height="${k}" fill="${t}"/>`;
    else {
      const h = (r * 7 + c * 13) % 5;
      o += `<rect x="${x + (1 + h) * k}" y="${y + (1 + (h * 3) % 5) * k}" width="${k * 1.5}" height="${k * 1.5}" fill="${t}"/><rect x="${x + (5 - h % 3) * k}" y="${y + (5 - h % 2) * k}" width="${k * 1.5}" height="${k * 1.5}" fill="${t}"/>`;
    }
    return o;
  }

  function planSVG(rows, o) {
    const cols = Math.max(...rows.map(r => r.length));
    const s = o.size || Math.max(16, Math.min(34, Math.floor((o.maxW || 320) / cols)));
    const bg = o.side ? '#cfe8fb' : '#f4f1e8';
    let body = `<rect x="0" y="0" width="${cols * s}" height="${rows.length * s}" fill="${bg}"/>`;
    if (!o.side) {
      for (let i = 1; i < cols; i++) body += `<line x1="${i * s}" y1="0" x2="${i * s}" y2="${rows.length * s}" stroke="#ddd5c0" stroke-width="1"/>`;
      for (let i = 1; i < rows.length; i++) body += `<line x1="0" y1="${i * s}" x2="${cols * s}" y2="${i * s}" stroke="#ddd5c0" stroke-width="1"/>`;
    }
    rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '.') body += cell(ch, c * s, r * s, s, bg, rows, r, c); }));
    body += `<rect x="0" y="0" width="${cols * s}" height="${rows.length * s}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    return svg(cols * s, rows.length * s, body, o.label || 'Bauplan');
  }

  // Legende: jeder Block einmal, mit kleinem Bild
  function legend(allRows) {
    const seen = new Map();
    for (const rows of allRows) for (const row of rows) for (const ch of row) {
      if (ch === '.' || ch === 'x') continue;
      const b = BLK[ch];
      if (b && !seen.has(b.n)) seen.set(b.n, ch);
    }
    return `<div class="bv-legend">${[...seen].map(([n, ch]) => `<span class="chip">${planSVG([ch], { size: 22, side: true, label: n })}${esc(n)}</span>`).join('')}</div>`;
  }

  // Ein Bauplan. o.side = Ansicht von vorne (Himmel), sonst von oben (Kästchenpapier)
  V.plan = function (rows, o) {
    o = o || {};
    const head = o.title === false ? '' : o.title || (o.side ? 'Von vorne' : 'Von oben');
    return `<div class="visbox bv-plan">${head ? `<div class="bv-title">${esc(head)}</div>` : ''}${planSVG(rows, o)}${o.cap ? `<div class="legend">${esc(o.cap)}</div>` : ''}${o.legend === false ? '' : legend([rows])}</div>`;
  };

  // Mehrere Pläne nebeneinander (z. B. Ebene für Ebene)
  V.layers = function (list, o) {
    o = o || {};
    const n = list.length;
    const inner = list.map(([label, rows]) => `<figure class="bv-layer"><figcaption>${esc(label)}</figcaption>${planSVG(rows, Object.assign({ maxW: n > 2 ? 150 : 200 }, o, { label }))}</figure>`).join('');
    return `<div class="visbox bv-plan"><div class="bv-layers">${inner}</div>${o.cap ? `<div class="legend">${esc(o.cap)}</div>` : ''}${legend(list.map(x => x[1]))}</div>`;
  };

  // Materialliste: [[gegenstand, anzahl], …]; anzahl darf fehlen
  V.mats = function (list, title) {
    return `<div class="visbox"><div class="bv-title">${esc(title || 'Du brauchst')}</div><div class="bv-mats">${list.map(([id, n]) =>
      `<span class="chip">${icon(id)}${n ? `<b>${esc(String(n))} ×</b> ` : ''}${esc(I.name(id))}</span>`).join('')}</div></div>`;
  };

  // Paare: [[von (oder Liste), zu, Text], …]
  V.pairs = function (list) {
    const ic = a => (Array.isArray(a) ? a : [a]).map(id => icon(id)).join('<span class="plus">+</span>');
    return `<div class="visbox"><div class="bv-pairs">${list.map(([a, b, t]) =>
      `<div class="pair"><span class="ics">${ic(a)}</span><span class="arr">→</span><span class="ics">${ic(b)}</span>${t ? `<span class="ptxt">${esc(t)}</span>` : ''}</div>`).join('')}</div></div>`;
  };

  // Reihe von Gegenständen mit Beschriftung: [[gegenstand, text], …]
  V.row = function (list, cap) {
    return `<div class="visbox"><div class="bv-row">${list.map(([id, t]) => `<figure>${icon(id)}<figcaption>${esc(t || I.name(id))}</figcaption></figure>`).join('')}</div>${cap ? `<div class="legend">${esc(cap)}</div>` : ''}</div>`;
  };

  // Balken zum Vergleichen: [[gegenstand, text, wert], …]
  V.bars = function (list, unit, cap) {
    const max = Math.max(...list.map(x => x[2]));
    return `<div class="visbox"><div class="bv-bars">${list.map(([id, t, v]) => `<div class="brow">${icon(id)}<span class="bl">${esc(t)}</span>
      <span class="bbar"><span style="width:${Math.max(3, Math.round(100 * v / max))}%"></span></span><b>${esc(BW.fmt(v))}${unit ? ' ' + esc(unit) : ''}</b></div>`).join('')}</div>${cap ? `<div class="legend">${esc(cap)}</div>` : ''}</div>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
