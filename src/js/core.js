/* Blockwerk – Grundfunktionen: Zufall, Formatierung, Antwortprüfung */
(function (g) {
  'use strict';
  const BW = (g.BW = g.BW || {});

  BW.topics = { k2: [], k4: [] };
  BW.addTopic = function (cls, topic) { BW.topics[cls].push(topic); };
  BW.findTopic = function (cls, id) { return BW.topics[cls].find(t => t.id === id) || null; };

  // Zufallszahlen; mit Startwert reproduzierbar (für das Testskript)
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  BW.rng = function (seed) {
    const next = seed == null ? Math.random : mulberry32(seed);
    return {
      next,
      int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
      pick(arr) { return arr[Math.floor(next() * arr.length)]; },
      chance(p) { return next() < p; },
      shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
      }
    };
  };

  // Zahlen ab 5 Stellen mit Leerzeichen gruppieren: 372 415
  BW.fmt = function (n) {
    const s = String(Math.abs(n));
    const out = s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0') : s;
    return (n < 0 ? '−' : '') + out;
  };

  BW.esc = function (s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };

  BW.sayBtn = function (text) {
    return `<button class="say" type="button" data-act="say" data-t="${BW.esc(text)}" aria-label="Vorlesen">🔊</button>`;
  };

  const normText = s => String(s).toLowerCase().replace(/[’`]/g, "'").replace(/-/g, ' ')
    .replace(/[.,!?;:]/g, '').replace(/\s+/g, ' ').trim();
  const normNum = s => String(s).replace(/[\s\u00A0\u202F.]/g, '').replace(/^0+(?=\d)/, '');

  BW.isCorrect = function (task, input) {
    if (input == null) return false;
    if (task.type === 'choice') return input === task.answer;
    if (task.type === 'num') return normNum(input) !== '' && normNum(input) === normNum(task.answer);
    const v = normText(input);
    return v === normText(task.answer) || (task.accept || []).some(a => normText(a) === v);
  };

  // Antwortmöglichkeiten: richtige Zahl plus passende Ablenker, ohne Doppelte
  BW.numChoices = function (R, answer, count, makeWrong) {
    const set = new Set([answer]);
    for (let i = 0; i < 200 && set.size < count; i++) {
      const c = makeWrong();
      if (c !== answer && c >= 0) set.add(c);
    }
    for (let d = 1; set.size < count; d++) set.add(answer + d);
    return R.shuffle([...set]);
  };

  // Zufallsbeutel: jede Vorlage kommt einmal dran, bevor sich eine wiederholt.
  // Der Beutel liegt im Spielstand (BW.ctx.st); ohne Spielstand (Tests) einfach zufällig.
  BW.ctx = null;
  BW.bag = function (key, n, R) {
    const st = BW.ctx && BW.ctx.st;
    if (!st || n <= 1) return R.int(0, Math.max(0, n - 1));
    const bags = st.bags || (st.bags = {});
    let b = bags[key];
    if (!b || b.n !== n || !Array.isArray(b.left) || !b.left.length) {
      const last = b ? b.last : -1;
      const left = R.shuffle([...Array(n).keys()]);
      if (left[left.length - 1] === last) [left[0], left[left.length - 1]] = [left[left.length - 1], left[0]];
      b = bags[key] = { n, left, last };
    }
    const i = b.left.pop();
    b.last = i;
    return i;
  };
  BW.bagPick = (key, arr, R) => arr[BW.bag(key, arr.length, R)];

  // Bild zur Sachaufgabe: Vorlagen dürfen ein eigenes Bild liefern (5. Wert), sonst Gegenstände aus dem Text
  const sachPic = q => (BW.sachPic ? BW.sachPic(q) : '');

  // Sachaufgabe wählen: im Bauprojekt meist eine Aufgabe zum Projekt, sonst eine allgemeine
  BW.sachPick = function (cls, SACH, L, R) {
    const P = BW.ctx && BW.ctx.project;
    const own = P && P.sach && P.sach[cls] ? P.sach[cls].filter(x => L >= x[0] && L <= x[1]) : [];
    if (own.length && R.chance(0.6)) {
      const [q, ans, hint, expr, pic] = BW.bagPick(`p:${P.id}:${cls}:${L}`, own, R)[2](R);
      return { q, answer: String(ans), hint, meta: { kind: 'expr', expr },
        html: `<div class="projtag">🔨 Bauprojekt: ${BW.esc(P.name)}</div>` + (pic || sachPic(q)) };
    }
    const [q, ans, hint, expr, pic] = BW.bagPick(`s:${cls}:${L}`, SACH[L], R)(R);
    return { q, answer: String(ans), hint, meta: { kind: 'expr', expr }, html: pic || sachPic(q) };
  };

  // Weitere Aufgabenformen an ein Thema hängen: { stufe: [R => aufgabe, …] }.
  // Die alte Form bleibt eine von mehreren; der Zufallsbeutel wechselt zwischen allen.
  BW.extendTopic = function (cls, id, levels) {
    const t = BW.findTopic(cls, id);
    if (!t) throw new Error('Thema fehlt: ' + id);
    if (t.formats) { for (const L in levels) (t.formats[L] = t.formats[L] || []).push(...levels[L]); return; }
    const base = t.gen;
    t.formats = levels;
    t.gen = function (L, R) {
      const more = levels[L] || [];
      if (!more.length) return base.call(t, L, R);
      const i = BW.bag(`x:${cls}:${id}:${L}`, more.length + 1, R);
      return i === 0 ? base.call(t, L, R) : more[i - 1](R);
    };
  };

  // Kurzer Fingerabdruck einer Aufgabe, um Wiederholungen zu erkennen
  BW.taskKey = function (t) {
    const s = t.q + '|' + (t.plain || '') + '|' + (t.html || '') + '|' + t.answer;
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };

  // Würfeln, bis eine Bedingung erfüllt ist
  BW.roll = function (make, ok) {
    for (let i = 0; i < 5000; i++) { const v = make(); if (ok(v)) return v; }
    throw new Error('Keine passende Aufgabe gefunden');
  };
})(typeof window !== 'undefined' ? window : globalThis);
