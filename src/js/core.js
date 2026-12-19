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

  // Würfeln, bis eine Bedingung erfüllt ist
  BW.roll = function (make, ok) {
    for (let i = 0; i < 5000; i++) { const v = make(); if (ok(v)) return v; }
    throw new Error('Keine passende Aufgabe gefunden');
  };
})(typeof window !== 'undefined' ? window : globalThis);
