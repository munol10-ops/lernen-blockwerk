/* Blockwerk – Mathe Klasse 4 (Kerncurriculum Hessen: Zahlenraum bis 1 000 000, schriftliche Verfahren, Größen, Fläche/Umfang) */
(function (g) {
  'use strict';
  const BW = g.BW, V = BW.vis, roll = BW.roll, f = BW.fmt, M = '−';
  const add = t => { t.subject = 'math'; BW.addTopic('k4', t); };
  const ex = expr => ({ kind: 'expr', expr });
  const digits = n => String(n).split('').map(Number);

  // ---------- Zahlen bis 1 000 000 ----------
  const PLACES = ['HT', 'ZT', 'T', 'H', 'Z', 'E'];
  const PLACE_NAMES = ['Hunderttausender', 'Zehntausender', 'Tausender', 'Hunderter', 'Zehner', 'Einer'];
  add({
    id: 'z1m', title: 'Zahlen bis 1 Million',
    intro: 'Jede Stelle einer Zahl ist 10-mal so viel wert wie die Stelle rechts daneben. Von rechts heißen sie: Einer (E), Zehner (Z), Hunderter (H), Tausender (T), Zehntausender (ZT) und Hunderttausender (HT).',
    example: 'In 352 418 steht die 5 für 50 000.',
    gen(L, R) {
      if (L === 1 || (L === 3 && R.chance(0.5))) {
        const len = L === 1 ? 4 : 6;
        const ds = Array.from({ length: len }, (_, i) => i === 0 ? R.int(1, 9) : (L === 3 && R.chance(0.3) ? 0 : R.int(0, 9)));
        const labels = PLACES.slice(6 - len), n = Number(ds.join(''));
        return { q: 'Welche Zahl steht in der Stellenwerttafel?', html: V.placeTable(labels, ds),
          plain: labels.map((l, i) => `${ds[i]} ${l}`).join(' '), answer: String(n),
          hint: 'Schreibe die Ziffern von links nach rechts hintereinander. Eine 0 musst du mitschreiben!',
          meta: { kind: 'place', parts: ds.map((d, i) => [d, 10 ** (len - 1 - i)]) } };
      }
      if (L === 2) {
        const ok = (s, p) => s[p] !== '0' && s.indexOf(s[p]) === s.lastIndexOf(s[p]); // Ziffer kommt nur einmal vor
        const n = roll(() => R.int(10000, 99999), n => [0, 1, 2, 3, 4].some(p => ok(String(n), p))), s = String(n);
        const pos = roll(() => R.int(0, 4), p => ok(s, p));
        const d = Number(s[pos]);
        return { q: `Welchen Wert hat die Ziffer ${d} in ${f(n)}?`, answer: String(d * 10 ** (4 - pos)),
          hint: `Zähle die Stellen von rechts: E, Z, H, T, ZT. Die ${d} steht bei den ${PLACE_NAMES[pos + 1]}.`,
          meta: { kind: 'digitValue', n, d } };
      }
      if (L === 3) {
        const step = R.pick([1, 1, 10, 100, 1000]), after = R.chance(0.5);
        const base = R.int(1, 98) * R.pick([1000, 10000]);
        const n = after ? base - step : base;
        const ans = after ? n + step : n - step;
        const what = step === 1 ? 'direkt' : `${f(step)}`;
        return { q: after ? (step === 1 ? `Welche Zahl kommt direkt nach ${f(n)}?` : `Welche Zahl ist ${what} mehr als ${f(n)}?`)
          : (step === 1 ? `Welche Zahl kommt direkt vor ${f(n)}?` : `Welche Zahl ist ${what} weniger als ${f(n)}?`),
          answer: String(ans), hint: 'Achte auf die Stellen, an denen ein Übergang passiert: Aus 9 wird 0, die Stelle links davon wird um 1 größer.',
          meta: ex(after ? `${n}+${step}` : `${n}-${step}`) };
      }
      if (L === 4) {
        const to = R.pick([1000, 10000, 100000]), name = { 1000: 'Tausender', 10000: 'Zehntausender', 100000: 'Hunderttausender' }[to];
        const n = roll(() => R.int(100001, 989999), n => n % to !== 0);
        return { q: `Runde ${f(n)} auf ${name}.`, answer: String(Math.round(n / to) * to),
          hint: `Schau auf die Ziffer rechts neben der ${name}-Stelle: Ist sie 5 oder größer, rundest du auf, sonst ab.`, meta: { kind: 'round', n, to } };
      }
      const v = R.int(0, 2);
      if (v === 0) {
        const n = R.int(1, 999) * 1000;
        return { q: `Wie viel fehlt von ${f(n)} bis 1 000 000?`, answer: String(1000000 - n), hint: `Ergänze zuerst bis zum nächsten Hunderttausender, dann bis 1 000 000.`, meta: ex(`1000000-${n}`) };
      }
      if (v === 1) {
        const step = R.pick([2500, 5000, 25000, 50000]), a = R.int(1, Math.floor((1000000 - 3 * step) / step)) * step;
        return { q: `Zähle weiter: ${f(a)}, ${f(a + step)}, ${f(a + 2 * step)}, … Welche Zahl kommt als Nächstes?`, answer: String(a + 3 * step),
          hint: `Der Abstand ist immer ${f(step)}.`, meta: ex(`${a}+3*${step}`) };
      }
      const a = R.int(100000, 999999);
      const ds = digits(a), i = R.int(1, 5), j = R.int(0, i - 1);
      [ds[i], ds[j]] = [ds[j], ds[i]];
      const b = R.chance(0.15) ? a : Number(ds.join(''));
      return { type: 'choice', q: `Welches Zeichen passt? ${f(a)} ☐ ${f(b)}`, choices: ['<', '>', '='], answer: a < b ? '<' : a > b ? '>' : '=',
        hint: 'Vergleiche von links nach rechts. Die erste Stelle, die verschieden ist, entscheidet.', meta: { kind: 'cmp', a, b } };
    }
  });

  // ---------- Schriftlich addieren ----------
  function firstColumnHint(nums) {
    const s = nums.reduce((a, n) => a + (n % 10), 0);
    return `Fang rechts bei den Einern an: ${nums.map(n => n % 10).join(' + ')} = ${s}. ` +
      (s >= 10 ? `Schreibe ${s % 10} und merke dir ${Math.floor(s / 10)} für die Zehner.` : `Schreibe ${s}.`);
  }
  add({
    id: 'add', title: 'Schriftlich addieren',
    intro: 'Schreibe die Zahlen genau untereinander: Einer unter Einer, Zehner unter Zehner. Rechne von rechts nach links und schreibe den Übertrag klein dazu.',
    example: '456 + 278: 6 + 8 = 14, schreibe 4, merke 1 … Ergebnis 734.',
    gen(L, R) {
      const spec = { 1: [2, 100, 899, 999], 2: [2, 1000, 8999, 9999], 3: [3, 100, 4999, 9999], 4: [2, 10000, 599999, 1000000], 5: [3, 1000, 399999, 1000000] }[L];
      const nums = roll(() => Array.from({ length: spec[0] }, () => R.int(spec[1], spec[2])),
        ns => ns.reduce((a, b) => a + b, 0) <= spec[3] && ns.reduce((a, n) => a + (n % 10), 0) >= 10);
      const s = nums.reduce((a, b) => a + b, 0);
      return { q: 'Rechne schriftlich.', html: V.columns(nums, '+'), plain: nums.map(f).join(' + '), answer: String(s),
        hint: firstColumnHint(nums), meta: { kind: 'sum', parts: nums } };
    }
  });

  // ---------- Schriftlich subtrahieren ----------
  add({
    id: 'sub', title: 'Schriftlich subtrahieren',
    intro: 'Schreibe die kleinere Zahl genau unter die größere. Rechne von rechts nach links und denke an den Übertrag.',
    example: '523 − 187 = 336, Probe: 336 + 187 = 523.',
    gen(L, R) {
      let a, parts;
      if (L === 1) { a = roll(() => R.int(300, 999), x => x % 10 < 9); parts = [roll(() => R.int(100, a - 20), b => b % 10 > a % 10)]; }
      else if (L === 2) { a = roll(() => R.int(3000, 9999), x => x % 10 < 9); parts = [roll(() => R.int(1000, a - 100), b => b % 10 > a % 10)]; }
      else if (L === 3) { a = R.int(2, 9) * 1000 + R.pick([0, 0, R.int(1, 9) * 10, R.int(1, 9)]); parts = [R.int(1000, a - 100)]; }
      else if (L === 4) { a = R.int(100000, 999999); parts = [R.int(10000, a - 1000)]; }
      else { a = R.int(300000, 999999); const b = R.int(10000, Math.floor(a / 3)); parts = [b, R.int(10000, a - b - 1000)]; }
      const d = a - parts.reduce((x, y) => x + y, 0), b0 = parts[0];
      const ones = a % 10 < b0 % 10
        ? `Bei den Einern: ${a % 10} ${M} ${b0 % 10} geht nicht. Hol dir einen Zehner: ${a % 10 + 10} ${M} ${b0 % 10} = ${a % 10 + 10 - b0 % 10}.`
        : `Bei den Einern: ${a % 10} ${M} ${b0 % 10} = ${a % 10 - b0 % 10}.`;
      return { q: 'Rechne schriftlich.', html: V.columns([a, ...parts], M), plain: [a, ...parts].map(f).join(` ${M} `), answer: String(d),
        hint: parts.length > 1 ? `Zieh beide Zahlen nacheinander ab. Probe: Dein Ergebnis + ${f(parts[0])} + ${f(parts[1])} muss ${f(a)} ergeben.`
          : `${ones} Probe: Ergebnis + ${f(b0)} = ${f(a)}.`,
        meta: { kind: 'sub', a, parts } };
    }
  });

  // ---------- Schriftlich multiplizieren ----------
  add({
    id: 'mul', title: 'Schriftlich multiplizieren',
    intro: 'Multipliziere jede Stelle der großen Zahl mit der kleinen Zahl, von rechts nach links. Den Übertrag zählst du bei der nächsten Stelle dazu.',
    example: '234 · 3: 4 · 3 = 12, schreibe 2, merke 1 … Ergebnis 702.',
    gen(L, R) {
      const [a, b] = roll(() => {
        if (L === 1) return [R.int(12, 99), R.int(2, 9)];
        if (L === 2) return [R.int(100, 2500), R.int(3, 9)];
        if (L === 3) return [R.int(21, 999), R.int(11, 19)];
        if (L === 4) return [R.int(100, 999), R.int(21, 99)];
        return [R.int(1000, 9999), R.int(11, 99)];
      }, ([a, b]) => a * b <= 1000000);
      let hint;
      if (b < 10) { const p = (a % 10) * b; hint = `Fang rechts an: ${a % 10} · ${b} = ${p}. ` + (p >= 10 ? `Schreibe ${p % 10} und merke ${Math.floor(p / 10)}.` : `Schreibe ${p}.`); }
      else { const bt = b - b % 10; hint = `Zerlege ${b} in ${bt} und ${b % 10}: ${f(a)} · ${bt} = ${f(a * bt)}. Rechne noch ${f(a)} · ${b % 10} und addiere beide Ergebnisse.`; }
      return { q: 'Rechne schriftlich.', html: V.inline(`${a} · ${b}`), plain: `${f(a)} · ${b}`, answer: String(a * b), hint, meta: { kind: 'mul', a, b } };
    }
  });

  // ---------- Schriftlich dividieren ----------
  add({
    id: 'div', title: 'Schriftlich dividieren',
    intro: 'Teile von links nach rechts, Stelle für Stelle. Was übrig bleibt, nimmst du mit zur nächsten Stelle.',
    example: '856 : 4 = 214, Probe: 214 · 4 = 856.',
    gen(L, R) {
      const d = L === 1 || L === 2 ? R.int(2, 9) : R.int(3, 9);
      let q;
      if (L === 1) q = R.int(11, 49);
      else if (L === 2) q = R.int(50, 199);
      else if (L === 3) q = R.int(200, 1999);
      else if (L === 4) q = R.int(1, 9) * 1000 + R.pick([R.int(1, 9) * 10, R.int(1, 9), R.int(1, 9) * 100 + R.int(1, 9)]); // mit 0 im Ergebnis
      else q = R.int(2000, Math.floor(999999 / d));
      const a = q * d, s = String(a);
      let k = 1; while (Number(s.slice(0, k)) < d) k++;
      return { q: 'Rechne schriftlich.', html: V.inline(`${a} : ${d}`), plain: `${f(a)} : ${d}`, answer: String(q),
        hint: `Fang links an: Wie oft passt die ${d} in ${s.slice(0, k)}? Vergiss keine 0 im Ergebnis. Probe: Ergebnis · ${d} = ${f(a)}.`,
        meta: { kind: 'div', a, b: d } };
    }
  });

  // ---------- Größen: Gewicht, Zeit, Längen ----------
  const UNIT = { mm: 1, cm: 10, m: 1000, km: 1000000, g: 1, kg: 1000, t: 1000000, s: 1, min: 60, h: 3600, d: 86400 };
  const PAIRS = [['kg', 'g'], ['t', 'kg'], ['km', 'm'], ['m', 'cm'], ['cm', 'mm'], ['min', 's'], ['h', 'min'], ['d', 'h']];
  const UNIT_LABEL = { d: 'Tage' }; // „d“ ist für Kinder ungewohnt
  const u = x => UNIT_LABEL[x] || x;
  const factorHint = (big, small) => `1 ${u(big) === 'Tage' ? 'Tag' : u(big)} = ${f(UNIT[big] / UNIT[small])} ${u(small)}.`;
  const hhmm = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
  add({
    id: 'groessen', title: 'Größen: Gewicht, Zeit, Längen',
    intro: 'Eine Größe besteht aus Zahl und Einheit. Zum Umrechnen musst du wissen, wie viele kleine Einheiten in eine große passen.',
    example: '1 kg = 1000 g, also sind 3 kg = 3000 g.',
    gen(L, R) {
      const [big, small] = R.pick(PAIRS), k = UNIT[big] / UNIT[small];
      if (L === 1) {
        const v = R.int(2, big === 'd' ? 7 : 9);
        return { q: `${v} ${u(big)} = ? ${u(small)}`, answer: String(v * k), unit: u(small), hint: factorHint(big, small), meta: { kind: 'conv', parts: [[v, big]], to: small } };
      }
      if (L === 2) {
        const v = R.int(1, big === 'd' ? 6 : 9), w = R.int(1, k - 1);
        return { q: `${v} ${u(big)} ${w} ${u(small)} = ? ${u(small)}`, answer: String(v * k + w), unit: u(small),
          hint: `${factorHint(big, small)} Rechne ${v} · ${f(k)} und zähle ${w} dazu.`, meta: { kind: 'conv', parts: [[v, big], [w, small]], to: small } };
      }
      if (L === 3) {
        const v = R.int(2, big === 'd' ? 7 : 12);
        return { q: `${f(v * k)} ${u(small)} = ? ${u(big)}`, answer: String(v), unit: u(big),
          hint: `${factorHint(big, small)} Wie oft passen ${f(k)} in ${f(v * k)}?`, meta: { kind: 'conv', parts: [[v * k, small]], to: big } };
      }
      if (L === 4) {
        if (R.chance(0.5)) {
          const h1 = R.int(8, 17), m1 = R.int(0, 11) * 5, dur = R.int(5, 30) * 5, tot = h1 * 60 + m1 + dur;
          const from = hhmm(h1, m1), to = hhmm(Math.floor(tot / 60), tot % 60);
          return { q: `Ein Bauprojekt beginnt um ${from} Uhr und ist um ${to} Uhr fertig. Wie viele Minuten dauert es?`, answer: String(dur), unit: 'min',
            hint: 'Rechne erst bis zur nächsten vollen Stunde, dann weiter bis zum Ende.', meta: { kind: 'span', from, to } };
        }
        const a = R.int(1, 5), b = R.int(1, 19) * 50, c = R.int(1, 19) * 50;
        return { q: `Eine Lore hat ${a} kg ${b} g Erz geladen. Du legst noch ${c} g dazu. Wie viel Gramm sind es jetzt?`, answer: String(a * 1000 + b + c), unit: 'g',
          hint: `1 kg = 1000 g. Rechne alles in Gramm um: ${a * 1000 + b} g + ${c} g.`, meta: { kind: 'conv', parts: [[a, 'kg'], [b, 'g'], [c, 'g']], to: 'g' } };
      }
      const v = R.int(0, 2);
      if (v === 0) {
        const a = R.int(1, 8), b = R.int(1, 19) * 50;
        return { q: `Wie viel Gramm fehlen von ${a} kg ${b} g bis ${a + 1} kg?`, answer: String(1000 - b), unit: 'g',
          hint: `1 kg = 1000 g. Ergänze ${b} g bis 1000 g.`, meta: { kind: 'convDiff', a: [[a, 'kg'], [b, 'g']], b: [[a + 1, 'kg']], to: 'g' } };
      }
      if (v === 1) {
        const a = R.int(2, 9), b = R.int(1, 9) * 100, c = R.int(1, a) * 1000 - R.int(1, 9) * 100;
        return { q: `Ein Weg ist ${a} km ${b} m lang. Du bist schon ${f(c)} m gelaufen. Wie viele Meter fehlen noch?`, answer: String(a * 1000 + b - c), unit: 'm',
          hint: `1 km = 1000 m. Der ganze Weg ist ${f(a * 1000 + b)} m lang.`, meta: { kind: 'convDiff', a: [[c, 'm']], b: [[a, 'km'], [b, 'm']], to: 'm' } };
      }
      const h1 = R.int(13, 18), m1 = R.int(0, 11) * 5, dh = R.int(1, 2), dm = R.int(1, 11) * 5, tot = h1 * 60 + m1 + dh * 60 + dm;
      const ans = `${Math.floor(tot / 60)}:${String(tot % 60).padStart(2, '0')} Uhr`;
      const set = new Set([ans]);
      for (const delta of R.shuffle([-60, 60, -30, 30, -5, 5, 10])) { if (set.size >= 4) break; const t2 = tot + delta; set.add(`${Math.floor(t2 / 60)}:${String(t2 % 60).padStart(2, '0')} Uhr`); }
      return { type: 'choice', q: `Ein Film beginnt um ${hhmm(h1, m1)} Uhr und dauert ${dh} h ${dm} min. Wann endet er?`, choices: R.shuffle([...set]), answer: ans,
        hint: `Rechne zuerst ${dh} Stunde${dh > 1 ? 'n' : ''} dazu, dann die ${dm} Minuten.`, meta: { kind: 'clock24', start: hhmm(h1, m1), add: dh * 60 + dm } };
    }
  });

  // ---------- Fläche und Umfang ----------
  add({
    id: 'flaeche', title: 'Fläche und Umfang',
    intro: 'Die Fläche zählt die Kästchen innen: Länge mal Breite. Der Umfang ist der Weg einmal außen herum: alle Seiten zusammen.',
    example: 'Rechteck 4 cm × 3 cm: Fläche 12 cm², Umfang 14 cm.',
    gen(L, R) {
      if (L === 1 || L === 2) {
        const w = R.int(2, L === 1 ? 6 : 8), h = R.int(2, L === 1 ? 5 : 6);
        const what = L === 1 ? 'area' : R.pick(['area', 'perimeter', 'perimeter']);
        return what === 'area'
          ? { q: 'Wie viele Kästchen groß ist die Fläche?', html: V.grid(w, h), plain: `Rechteck ${w} × ${h} Kästchen, Fläche`, answer: String(w * h), unit: 'Kästchen',
            hint: `Zähle die Kästchen in einer Reihe (${w}) und die Reihen (${h}). Dann rechne ${h} · ${w}.`, meta: { kind: 'rect', w, h, what } }
          : { q: 'Wie lang ist der Umfang? Zähle die Kästchenseiten einmal außen herum.', html: V.grid(w, h), plain: `Rechteck ${w} × ${h} Kästchen, Umfang`,
            answer: String(2 * (w + h)), unit: 'Kästchenseiten', hint: `Oben und unten je ${w}, links und rechts je ${h}: ${w} + ${h} + ${w} + ${h}.`, meta: { kind: 'rect', w, h, what } };
      }
      if (L === 3) {
        const w = R.int(3, 15), h = R.int(2, 12), what = R.pick(['area', 'perimeter']);
        return what === 'area'
          ? { q: `Ein Beet ist ${w} m lang und ${h} m breit. Wie groß ist seine Fläche?`, html: V.rectLabeled(w, h, 'm'), answer: String(w * h), unit: 'm²',
            hint: 'Fläche = Länge · Breite.', meta: { kind: 'rect', w, h, what } }
          : { q: `Ein Beet ist ${w} m lang und ${h} m breit. Wie viele Meter Zaun brauchst du rundherum?`, html: V.rectLabeled(w, h, 'm'), answer: String(2 * (w + h)), unit: 'm',
            hint: 'Umfang = alle vier Seiten zusammen: Länge + Breite + Länge + Breite.', meta: { kind: 'rect', w, h, what } };
      }
      if (L === 4) {
        const w = R.int(4, 7), h = R.int(3, 6), cw = R.int(1, w - 2), ch = R.int(1, h - 2), what = R.pick(['area', 'perimeter']);
        return what === 'area'
          ? { q: 'Wie viele Kästchen groß ist diese Fläche?', html: V.grid(w, h, [cw, ch]), plain: `L-Form ${w} × ${h} ohne Ecke ${cw} × ${ch}, Fläche`, answer: String(w * h - cw * ch), unit: 'Kästchen',
            hint: `Denk dir das ganze Rechteck (${w} · ${h}) und zieh die fehlende Ecke (${cw} · ${ch}) ab.`, meta: { kind: 'lshape', w, h, cw, ch, what } }
          : { q: 'Wie lang ist der Umfang dieser Form? Zähle die Kästchenseiten außen herum.', html: V.grid(w, h, [cw, ch]), plain: `L-Form ${w} × ${h} ohne Ecke ${cw} × ${ch}, Umfang`,
            answer: String(2 * (w + h)), unit: 'Kästchenseiten', hint: 'Zähle Seite für Seite einmal ganz herum. Tipp: Die Treppe an der Ecke ist zusammen so lang wie die fehlenden Seiten.', meta: { kind: 'lshape', w, h, cw, ch, what } };
      }
      const v = R.int(0, 2);
      if (v === 0) {
        const w = R.int(3, 12), h = R.int(3, 12);
        return { q: `Eine rechteckige Plattform ist ${w * h} m² groß und ${w} m lang. Wie breit ist sie?`, answer: String(h), unit: 'm',
          hint: `Fläche = Länge · Breite. Also: ${w} · ? = ${w * h}.`, meta: { kind: 'rectSide', area: w * h, w } };
      }
      if (v === 1) {
        const s = R.int(3, 25);
        return { q: `Ein quadratischer Hof hat einen Umfang von ${4 * s} m. Wie lang ist eine Seite?`, answer: String(s), unit: 'm',
          hint: 'Ein Quadrat hat 4 gleich lange Seiten. Teile den Umfang durch 4.', meta: { kind: 'square', perimeter: 4 * s } };
      }
      const w = R.int(11, 25), h = R.int(11, 20);
      return { q: `Du baust einen Boden aus Blöcken, ${w} Blöcke lang und ${h} Blöcke breit. Wie viele Blöcke brauchst du?`, answer: String(w * h),
        hint: `Rechne ${w} · ${h}. Tipp: ${w} · 10 + ${w} · ${h - 10}.`, meta: { kind: 'rect', w, h, what: 'area' } };
    }
  });

  // ---------- Sachaufgaben ----------
  const SACH = {
    1: [
      R => { const k = R.int(2, 9); return [`Ein Stapel hat 64 Blöcke. Wie viele Blöcke sind ${k} Stapel?`, 64 * k, `Rechne ${k} · 64. Tipp: ${k} · 60 + ${k} · 4.`, `${k}*64`]; },
      R => { const a = R.int(12, 95); return [`Du sammelst jeden Tag ${a} Erze. Wie viele Erze sind das in einer Woche?`, 7 * a, `Eine Woche hat 7 Tage: 7 · ${a}.`, `7*${a}`]; },
      R => { const a = R.int(1200, 6000), b = R.int(300, 3000); return [`In deiner Basis sind ${f(a)} Blöcke verbaut. Du baust ${f(b)} dazu. Wie viele Blöcke sind es dann?`, a + b, `Rechne ${f(a)} + ${f(b)}.`, `${a}+${b}`]; }
    ],
    2: [
      R => { const k = R.int(3, 9), q = R.int(12, 99); return [`Du verteilst ${f(k * q)} Pfeile gleichmäßig auf ${k} Truhen. Wie viele Pfeile kommen in jede Truhe?`, q, `Rechne ${f(k * q)} : ${k}.`, `${k * q}/${k}`]; },
      R => { const r = R.int(4, 12), p = R.int(15, 80); return [`Eine Mauer hat ${r} Reihen mit je ${p} Blöcken. Wie viele Blöcke sind das?`, r * p, `Rechne ${r} · ${p}.`, `${r}*${p}`]; },
      R => { const k = R.int(12, 99); return [`Aus einem Holzstamm werden 4 Bretter. Wie viele Bretter bekommst du aus ${k} Stämmen?`, 4 * k, `Rechne ${k} · 4.`, `${k}*4`]; }
    ],
    3: [
      R => { const k = R.int(2, 9), b = R.int(20, 64 * k - 10); return [`Du hast ${k} Stapel mit je 64 Steinen. Du verbaust ${b} Steine. Wie viele Steine bleiben übrig?`, 64 * k - b, `Rechne zuerst ${k} · 64, dann ziehst du ${b} ab.`, `${k}*64-${b}`]; },
      R => { const k = R.int(3, 9), p = R.int(2, 9), s = R.int(10, 40); return [`Du kaufst ${k} Brote für je ${p} Smaragde und ein Schwert für ${s} Smaragde. Wie viele Smaragde bezahlst du?`, k * p + s, `Rechne zuerst ${k} · ${p} für die Brote, dann + ${s}.`, `${k}*${p}+${s}`]; },
      R => { const a = R.int(250, 900), b = R.int(100, 400), c = R.int(50, 300); return [`Du hast ${a} Holz. Du findest noch ${b} Holz und verbaust dann ${c}. Wie viel Holz hast du jetzt?`, a + b - c, `Rechne ${a} + ${b}, dann ${M} ${c}.`, `${a}+${b}-${c}`]; }
    ],
    4: [
      R => { const a = R.int(12, 60), w = R.int(2, 4); return [`Du sammelst jeden Tag ${a} Erze. Wie viele Erze sind das in ${w} Wochen?`, 7 * w * a, `${w} Wochen sind ${7 * w} Tage. Rechne ${7 * w} · ${a}.`, `7*${w}*${a}`]; },
      R => { const v = R.int(15, 95); return [`Eine Lore fährt ${v} m in jeder Minute. Wie viele Meter fährt sie in einer Stunde?`, 60 * v, `Eine Stunde hat 60 Minuten: 60 · ${v}.`, `60*${v}`]; },
      R => { const n = R.int(3, 6), q = R.int(15, 60), gg = R.int(3, q - 2); return [`${n} Freunde teilen sich ${n * q} Smaragde gerecht. Dann gibt jeder ${gg} Smaragde aus. Wie viele hat jeder noch?`, q - gg, `Rechne zuerst ${n * q} : ${n}, dann ${M} ${gg}.`, `${n * q}/${n}-${gg}`]; }
    ],
    5: [
      R => { const [N, k, e] = roll(() => [R.int(8, 30) * 50, R.int(2, 9), R.int(20, 400)], ([N, k, e]) => N - 64 * k - e > 0); return [`Ein Turm braucht ${f(N)} Blöcke. Du hast ${k} Stapel zu je 64 Blöcken und ${e} einzelne Blöcke. Wie viele Blöcke fehlen noch?`, N - 64 * k - e, `Rechne zuerst, was du hast: ${k} · 64 + ${e}. Zieh das von ${f(N)} ab.`, `${N}-${k}*64-${e}`]; },
      R => { const [L2, H, b] = roll(() => [R.int(20, 60), R.int(4, 12), R.int(50, 400)], ([L2, H, b]) => L2 * H - b > 0); return [`Eine Mauer soll ${L2} Blöcke lang und ${H} Blöcke hoch werden. ${b} Blöcke sind schon verbaut. Wie viele fehlen noch?`, L2 * H - b, `Die ganze Mauer hat ${L2} · ${H} Blöcke. Davon ziehst du ${b} ab.`, `${L2}*${H}-${b}`]; },
      R => { const [fe, p] = roll(() => [R.int(3, 12), R.int(12, 60)], ([fe, p]) => (fe * p) % 3 === 0); return [`Ein Bauernhof hat ${fe} Felder mit je ${p} Weizen. Für ein Brot brauchst du 3 Weizen. Wie viele Brote kannst du backen?`, fe * p / 3, `Rechne zuerst ${fe} · ${p}, dann teile durch 3.`, `${fe}*${p}/3`]; }
    ]
  };
  add({
    id: 'sach4', title: 'Sachaufgaben',
    intro: 'Lies genau und überlege, was du weißt und was gefragt ist. Oft brauchst du zwei Rechenschritte.',
    example: '3 Truhen mit je 64 Blöcken, 50 verbaut: 3 · 64 − 50 = 142.',
    gen(L, R) {
      const [q, ans, hint, expr] = R.pick(SACH[L])(R);
      return { q, answer: String(ans), hint, meta: ex(expr) };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
