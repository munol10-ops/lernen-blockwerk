/* Blockwerk – zusätzliche Aufgabenformen für Klasse 4 (gleiche Themen, viel mehr Abwechslung) */
(function (g) {
  'use strict';
  const BW = g.BW, V = BW.vis, roll = BW.roll, f = BW.fmt, M = '−', H = BW.helpers;
  const { pickMax, pickExpr, fact, distinct } = H;
  const ex = expr => ({ kind: 'expr', expr });
  const N = (q, ans, hint, expr, x) => Object.assign({ q, answer: String(ans), hint, meta: ex(expr) }, x || {});
  const C = (q, choices, answer, hint, meta, x) => Object.assign({ type: 'choice', q, choices, answer: String(answer), hint, meta }, x || {});
  const val = e => Function(`return (${e})`)();
  const showE = e => e.replace(/\d+/g, d => f(Number(d))).replace(/\*/g, ' · ').replace(/-/g, ` ${M} `).replace(/\+/g, ' + ').replace(/\//g, ' : ');

  // Überschlag: welches gerundete Ergebnis passt am besten?
  // Die falschen Angebote liegen mindestens 2 Rundungsschritte daneben: So passt dieselbe Antwort,
  // egal ob das Kind die Zahlen vorher rundet oder das genaue Ergebnis rundet.
  const estimate = (R, expr, step, hint) => {
    const v = val(expr);
    while (Math.round(v / step) < 1) step /= 10;
    const r = Math.round(v / step) * step;
    const vals = R.shuffle([r + 2 * step, r - 2 * step, r + 3 * step, r - 3 * step, r + 10 * step].filter(x => x > 0)).slice(0, 2).concat([r]);
    const sh = R.shuffle(vals), labels = sh.map(x => `etwa ${f(x)}`);
    return C(`Überschlage: Welches Ergebnis ist ungefähr richtig? ${showE(expr)}`, labels, labels[sh.indexOf(r)], hint,
      { kind: 'closest', expr, vals: sh, labels });
  };
  // Fehler finden: Stimmt das Ergebnis?
  const check = (R, expr, hint) => {
    const v = val(expr), shown = R.chance(0.5) ? v : v + R.pick([10, -10, 100, -100, 1, -1, 1000, -1000, 2, -2].filter(d => Math.abs(d) * 4 < v));
    return H.claim(expr, shown, hint || 'Rechne selbst nach: erst ein Überschlag, dann genau.', showE(expr));
  };
  const yesNo = (n, d, hint) => C(`Ist ${f(n)} durch ${d} teilbar?`, ['Ja', 'Nein'], n % d === 0 ? 'Ja' : 'Nein', hint, { kind: 'divisible', n, d });
  const DIV_HINT = { 2: 'Durch 2 teilbar: Die letzte Ziffer ist gerade (0, 2, 4, 6, 8).', 3: 'Durch 3 teilbar: Die Quersumme (alle Ziffern zusammengezählt) ist durch 3 teilbar.',
    4: 'Durch 4 teilbar: Die letzten beiden Ziffern ergeben eine Zahl aus der 4er-Reihe.', 5: 'Durch 5 teilbar: Die letzte Ziffer ist 0 oder 5.',
    9: 'Durch 9 teilbar: Die Quersumme ist durch 9 teilbar.', 10: 'Durch 10 teilbar: Die letzte Ziffer ist 0.' };
  const digitCards = (R, len, want, withZero) => {
    const ds = roll(() => distinct(R, len, 0, 9), d => withZero ? d.includes(0) : !d.includes(0));
    const sorted = ds.slice().sort((a, b) => want === 'max' ? b - a : a - b);
    if (want === 'min' && sorted[0] === 0) { const i = sorted.findIndex(d => d > 0); [sorted[0], sorted[i]] = [sorted[i], sorted[0]]; }
    return { q: `Lege mit den Ziffernkarten ${ds.join(', ')} die ${want === 'max' ? 'größte' : 'kleinste'} ${len}-stellige Zahl. Jede Karte einmal.`,
      answer: sorted.join(''), hint: want === 'max' ? 'Ordne die Ziffern von groß nach klein.' : 'Ordne von klein nach groß. Aber die 0 darf nicht ganz vorne stehen!',
      meta: { kind: 'digits', digits: ds, want, len } };
  };

  // ===================== Zahlen bis 1 Million =====================
  const PN = [[100000, 'Hunderttausender'], [10000, 'Zehntausender'], [1000, 'Tausender'], [100, 'Hunderter'], [10, 'Zehner'], [1, 'Einer']];
  BW.extendTopic('k4', 'z1m', {
    1: [
      R => { const n = R.int(1000, 9999); return N(`Wie viele volle Tausender hat ${f(n)}?`, Math.floor(n / 1000), 'Die Tausender-Ziffer steht ganz links.', `(${n}-${n % 1000})/1000`); },
      R => { const v = distinct(R, 3, 1000, 9999); return pickMax('Welche Zahl ist am größten?', v, v.map(f), 'max', 'Vergleiche von links: zuerst die Tausender, dann die Hunderter.'); },
      R => { const n = R.int(1000, 8999), s = R.pick([1, 10, 100, 1000]); return N(`Welche Zahl ist ${f(s)} mehr als ${f(n)}?`, n + s, 'Achte darauf, welche Stelle sich ändert.', `${n}+${s}`); },
      R => { const ds = [R.int(1, 9), R.int(0, 9), R.int(0, 9), R.int(0, 9)], parts = ds.map((d, i) => [d, 10 ** (3 - i)]).filter(([d]) => d);
        return { q: `${parts.map(([d, v]) => f(d * v)).join(' + ')} = ?`, answer: String(parts.reduce((s, [d, v]) => s + d * v, 0)), hint: 'Schreibe jede Zahl an ihre Stelle: T, H, Z, E. Fehlt eine Stelle, schreibst du 0.', meta: { kind: 'place', parts } }; }
    ],
    2: [
      R => { const n = R.int(10000, 99999), [p, name] = R.pick([[100, 'Hunderter'], [1000, 'Tausender'], [10, 'Zehner']]);
        return N(`Wie viele ${name} hat ${f(n)} insgesamt?`, Math.floor(n / p), `Streiche hinten so viele Ziffern weg, wie ${f(p)} Nullen hat.`, `(${n}-${n % p})/${p}`); },
      R => { const v = distinct(R, 4, 10000, 99999); return pickMax('Welche Zahl ist am kleinsten?', v, v.map(f), 'min', 'Vergleiche von links nach rechts.'); },
      R => { if (R.chance(0.5)) { const n = 2 * R.int(10, 499) * 100; return N(`Halbiere ${f(n)}.`, n / 2, 'Halbiere Stelle für Stelle, zum Beispiel erst die Tausender.', `${n}/2`); }
        const n = R.int(101, 4999) * 10; return N(`Verdopple ${f(n)}.`, 2 * n, 'Verdopple Stelle für Stelle.', `2*${n}`); },
      R => { const n = roll(() => R.int(10000, 99999), x => String(x).slice(1).indexOf('0') < 0), s = String(n), i = R.int(1, 4), v = Number(s[i]) * 10 ** (4 - i);
        const parts = [...s].map((d, j) => j === i ? '☐' : f(Number(d) * 10 ** (4 - j)));
        return N(`${f(n)} = ${parts.join(' + ')}`, v, `Die fehlende Stelle sind die ${PN[i + 1][1]}.`, `${s[i]}*${10 ** (4 - i)}`); }
    ],
    3: [
      R => { const a = R.int(1, 80) * 1000, d = 2 * R.int(1, 10) * 1000; return N(`Welche Zahl liegt genau in der Mitte zwischen ${f(a)} und ${f(a + d)}?`, a + d / 2, `Der Abstand ist ${f(d)}. Die Hälfte davon gehst du von ${f(a)} aus weiter.`, `(${a}+${a + d})/2`); },
      R => { const s = R.pick([10000, 100000]), n = R.int(s, 999999); return N(`Welche Zahl ist ${f(s)} weniger als ${f(n)}?`, n - s, s === 10000 ? 'Die Zehntausender-Ziffer wird um 1 kleiner.' : 'Die Hunderttausender-Ziffer wird um 1 kleiner.', `${n}-${s}`); },
      R => { const to = R.pick([10, 100]), n = roll(() => R.int(1000, 99999), x => x % to !== 0); return { q: `Runde ${f(n)} auf ${to === 10 ? 'Zehner' : 'Hunderter'}.`, answer: String(Math.round(n / to) * to),
        hint: `Schau auf die Ziffer rechts neben der ${to === 10 ? 'Zehner' : 'Hunderter'}-Stelle: 0–4 abrunden, 5–9 aufrunden.`, meta: { kind: 'round', n, to } }; },
      R => digitCards(R, 4, R.pick(['max', 'min']), false)
    ],
    4: [
      R => digitCards(R, 5, R.pick(['max', 'min']), R.chance(0.5)),
      R => { const tg = R.int(2, 9) * 100000, v = roll(() => [tg - R.int(1, 99) * 1000, tg + R.int(1, 99) * 1000, tg + R.pick([-1, 1]) * R.int(100, 190) * 1000], s => new Set(s.map(x => Math.abs(x - tg))).size === 3);
        const labels = v.map(f), near = v.reduce((b, x) => Math.abs(x - tg) < Math.abs(b - tg) ? x : b);
        return C(`Welche Zahl liegt am nächsten an ${f(tg)}?`, R.shuffle(labels.slice()), f(near), `Rechne bei jeder Zahl den Abstand zu ${f(tg)} aus.`, { kind: 'closest', expr: String(tg), vals: v, labels }); },
      R => { const s = R.pick([1000, 10000]), k = R.int(2, 99); return N(`Wie oft passt ${f(s)} in ${f(k * s)}?`, k, 'Streiche bei beiden Zahlen gleich viele Nullen.', `${k * s}/${s}`); },
      R => { const to = R.pick([10, 100, 1000]), n = roll(() => R.int(100000, 999999), x => x % to !== 0); return { q: `Runde ${f(n)} auf ${{ 10: 'Zehner', 100: 'Hunderter', 1000: 'Tausender' }[to]}.`, answer: String(Math.round(n / to) * to),
        hint: 'Schau auf die Ziffer rechts neben der Rundungsstelle: 0–4 abrunden, 5–9 aufrunden.', meta: { kind: 'round', n, to } }; }
    ],
    5: [
      R => digitCards(R, 6, R.pick(['max', 'min']), true),
      R => { const s = R.int(2, 40) * 500, a = R.int(1, 200) * 1000; return N(`Welche Zahl fehlt? ${f(a)}, ${f(a + s)}, ☐, ${f(a + 3 * s)}`, a + 2 * s, `Der Abstand von ${f(a)} zu ${f(a + s)} ist ${f(s)}.`, `${a}+2*${s}`); },
      R => { const ds = PN.map(() => R.chance(0.35) ? 0 : R.int(1, 9)); ds[0] = R.int(1, 9); const parts = PN.map(([v], i) => [ds[i], v]).filter(([d]) => d);
        return { q: `Welche Zahl ist das? ${parts.map(([d, v]) => `${d} ${PN.find(p => p[0] === v)[1]}`).join(', ')}`, answer: String(parts.reduce((s, [d, v]) => s + d * v, 0)),
          hint: 'Zeichne eine Stellentafel HT ZT T H Z E. Leere Stellen bekommen eine 0.', meta: { kind: 'place', parts } }; },
      R => { const base = R.int(100, 999) * 1000, v = roll(() => [base + R.int(0, 999), base + R.int(0, 999), base - R.int(1, 99) * 1000 + R.int(0, 999), base + R.int(1, 9) * 1000], s => new Set(s).size === 4), want = R.pick(['max', 'min']);
        return pickMax(want === 'max' ? 'Welche Zahl ist am größten?' : 'Welche Zahl ist am kleinsten?', v, v.map(f), want, 'Vergleiche Stelle für Stelle von links. Die erste verschiedene Ziffer entscheidet.'); }
    ]
  });

  // ===================== Addieren =====================
  BW.extendTopic('k4', 'add', {
    1: [
      R => { const [a, b] = roll(() => [R.int(11, 60) * 10, R.int(11, 40) * 10], ([a, b]) => a + b <= 1000); return N(`Rechne im Kopf: ${a} + ${b}`, a + b, 'Rechne erst die Hunderter, dann die Zehner.', `${a}+${b}`); },
      R => { const a = R.int(101, 599), b = R.int(101, 399); return estimate(R, `${a}+${b}`, 100, `Runde beide Zahlen auf Hunderter: ${f(Math.round(a / 100) * 100)} + ${f(Math.round(b / 100) * 100)}.`); },
      R => { const a = R.int(101, 899); return N(`${a} + ☐ = 1 000`, 1000 - a, 'Ergänze erst bis zum nächsten Hunderter, dann bis 1 000.', `1000-${a}`); },
      R => { const [a, b] = roll(() => [R.int(100, 599), R.int(100, 399)], ([a, b]) => a + b < 1000); return check(R, `${a}+${b}`); }
    ],
    2: [
      R => { const [a, b] = roll(() => [R.int(11, 60) * 100, R.int(11, 39) * 100], ([a, b]) => a + b <= 10000); return N(`Rechne im Kopf: ${f(a)} + ${f(b)}`, a + b, 'Rechne mit Hundertern: Lass die zwei Nullen weg und hänge sie am Ende wieder an.', `${a}+${b}`); },
      R => estimate(R, `${R.int(1001, 5999)}+${R.int(1001, 3999)}`, 1000, 'Runde beide Zahlen auf Tausender und addiere dann.'),
      R => { const a = R.int(11, 99) * 100; return N(`${f(a)} + ☐ = 10 000`, 10000 - a, 'Ergänze erst bis zum nächsten Tausender, dann bis 10 000.', `10000-${a}`); },
      R => check(R, `${R.int(1000, 5999)}+${R.int(1000, 3999)}`)
    ],
    3: [
      R => { const a = R.int(1, 9) * 50, c = 1000 - a, b = R.int(11, 89) * 10; return N(`Rechne geschickt: ${a} + ${b} + ${c}`, a + b + c, `Suche zwei Zahlen, die zusammen eine runde Zahl ergeben: ${a} + ${c} = ${f(a + c)}.`, `${a}+${b}+${c}`); },
      R => estimate(R, [R.int(1000, 4999), R.int(1000, 2999), R.int(100, 999)].join('+'), 1000, 'Runde jede Zahl auf Tausender und addiere.'),
      R => check(R, [R.int(100, 3999), R.int(100, 2999), R.int(100, 999)].join('+')),
      R => { const [a, b] = roll(() => [R.int(1000, 6000), R.int(100, 2999)], ([a, b]) => a + b < 10000); return N(`${f(a)} + ☐ = ${f(a + b)}`, b, `Rechne ${f(a + b)} ${M} ${f(a)}.`, `${a + b}-${a}`); }
    ],
    4: [
      R => { const a = R.int(1, 999) * 1000; return N(`${f(a)} + ☐ = 1 000 000`, 1000000 - a, 'Ergänze erst bis zum nächsten Hunderttausender, dann bis 1 000 000.', `1000000-${a}`); },
      R => { const [a, b] = roll(() => [R.int(11, 60) * 10000, R.int(11, 39) * 10000], ([a, b]) => a + b <= 1000000); return N(`Rechne im Kopf: ${f(a)} + ${f(b)}`, a + b, 'Rechne mit Zehntausendern und hänge die Nullen wieder an.', `${a}+${b}`); },
      R => estimate(R, `${R.int(100000, 599999)}+${R.int(10000, 399999)}`, 100000, 'Runde auf Hunderttausender und addiere.'),
      R => check(R, `${R.int(100000, 599999)}+${R.int(10000, 399999)}`)
    ],
    5: [
      R => { const [a, t] = roll(() => [R.int(100000, 450000), R.pick([500000, 600000, 800000, 1000000])], ([a, t]) => t - a > 1000); return N(`${f(a)} + ☐ = ${f(t)}`, t - a, `Rechne ${f(t)} ${M} ${f(a)}.`, `${t}-${a}`); },
      R => check(R, [R.int(10000, 399999), R.int(10000, 299999), R.int(10000, 199999)].join('+')),
      R => estimate(R, [R.int(10000, 399999), R.int(10000, 299999), R.int(10000, 199999)].join('+'), 100000, 'Runde jede Zahl auf Hunderttausender.')
    ]
  });

  // ===================== Subtrahieren =====================
  BW.extendTopic('k4', 'sub', {
    1: [
      R => { const [a, b] = roll(() => [R.int(30, 99) * 10, R.int(11, 60) * 10], ([a, b]) => a > b); return N(`Rechne im Kopf: ${a} ${M} ${b}`, a - b, 'Rechne erst die Hunderter weg, dann die Zehner.', `${a}-${b}`); },
      R => { const a = R.int(101, 999); return N(`1 000 ${M} ${a} = ?`, 1000 - a, `Denk an die Ergänzung: ${a} + ? = 1 000.`, `1000-${a}`); },
      R => { const [a, b] = distinct(R, 2, 100, 999).sort((x, y) => x - y); return N(`Wie groß ist der Unterschied zwischen ${a} und ${b}?`, b - a, 'Rechne große Zahl minus kleine Zahl.', `${b}-${a}`); },
      R => { const a = R.int(400, 999), b = R.int(100, a - 50); return check(R, `${a}-${b}`, `Mach die Probe: Ergebnis + ${b} muss ${a} ergeben.`); }
    ],
    2: [
      R => { const a = R.int(11, 99) * 100; return N(`10 000 ${M} ${f(a)} = ?`, 10000 - a, `Ergänze ${f(a)} bis 10 000.`, `10000-${a}`); },
      R => { const [a, b] = roll(() => [R.int(30, 99) * 100, R.int(11, 60) * 100], ([a, b]) => a > b); return N(`Rechne im Kopf: ${f(a)} ${M} ${f(b)}`, a - b, 'Rechne mit Hundertern.', `${a}-${b}`); },
      R => { const a = R.int(5000, 9999), b = R.int(1000, a - 1500); return estimate(R, `${a}-${b}`, 1000, 'Runde beide Zahlen auf Tausender.'); },
      R => { const a = R.int(3000, 9999), b = R.int(1000, a - 500); return check(R, `${a}-${b}`, `Probe: Ergebnis + ${f(b)} muss ${f(a)} ergeben.`); }
    ],
    3: [
      R => { const a = R.int(2, 9) * 1000, b = R.int(100, a - 100); return N(`${f(a)} ${M} ☐ = ${f(b)}`, a - b, `Rechne ${f(a)} ${M} ${f(b)}.`, `${a}-${b}`); },
      R => { const [a, b] = distinct(R, 2, 1000, 9999).sort((x, y) => x - y); return N(`Wie groß ist der Unterschied zwischen ${f(a)} und ${f(b)}?`, b - a, 'Ziehe die kleinere von der größeren Zahl ab.', `${b}-${a}`); },
      R => { const a = R.int(2000, 9999), b = R.int(100, a - 100); return check(R, `${a}-${b}`, `Probe: Ergebnis + ${f(b)} = ${f(a)}?`); }
    ],
    4: [
      R => { const a = R.int(1, 999) * 1000; return N(`1 000 000 ${M} ${f(a)} = ?`, 1000000 - a, `Ergänze ${f(a)} bis 1 000 000.`, `1000000-${a}`); },
      R => { const a = R.int(400000, 999999), b = R.int(100000, a - 150000); return estimate(R, `${a}-${b}`, 100000, 'Runde beide Zahlen auf Hunderttausender.'); },
      R => { const a = R.int(100000, 999999), b = R.int(10000, a - 1000); return check(R, `${a}-${b}`, `Probe: Ergebnis + ${f(b)} = ${f(a)}?`); },
      R => { const [a, b] = roll(() => [R.int(30, 99) * 10000, R.int(11, 60) * 10000], ([a, b]) => a > b); return N(`Rechne im Kopf: ${f(a)} ${M} ${f(b)}`, a - b, 'Rechne mit Zehntausendern.', `${a}-${b}`); }
    ],
    5: [
      R => { const [a, b, c] = roll(() => [R.int(100000, 600000), R.int(10000, 300000), R.int(10000, 300000)], ([a, b, c]) => a + b - c > 0); return N(`${f(a)} + ${f(b)} ${M} ${f(c)} = ?`, a + b - c, 'Rechne von links nach rechts.', `${a}+${b}-${c}`); },
      R => { const a = R.int(300000, 999999), b = R.int(10000, 200000), c = R.int(10000, a - b - 1000); return check(R, `${a}-${b}-${c}`, 'Ziehe beide Zahlen nacheinander ab und vergleiche dann.'); },
      R => { const [a, b] = distinct(R, 2, 100000, 999999).sort((x, y) => x - y); return N(`Wie groß ist der Unterschied zwischen ${f(a)} und ${f(b)}?`, b - a, 'Ziehe die kleinere Zahl von der größeren ab.', `${b}-${a}`); }
    ]
  });

  // ===================== Multiplizieren =====================
  BW.extendTopic('k4', 'mul', {
    1: [
      R => { const a = R.int(12, 99), k = R.pick([10, 100]); return N(`${a} · ${k} = ?`, a * k, `Mal ${k} heißt: ${k === 10 ? 'eine Null' : 'zwei Nullen'} anhängen.`, `${a}*${k}`); },
      R => { const a = R.int(26, 99); return N(`Verdopple ${a}.`, 2 * a, 'Verdopple erst die Zehner, dann die Einer.', `2*${a}`); },
      R => { const [a, b] = R.pick([[4, 25], [5, 20], [4, 50], [8, 25], [3, 25], [6, 50], [5, 40], [8, 50]]); return N(`Rechne im Kopf: ${a} · ${b}`, a * b, `Denk an Geld: ${a}-mal ${b} Cent.`, `${a}*${b}`); },
      R => check(R, `${R.int(12, 99)}*${R.int(2, 9)}`)
    ],
    2: [
      R => { const a = R.pick([125, 150, 250, 200, 300, 400, 450]), b = R.int(2, 8); return N(`Rechne im Kopf: ${a} · ${b}`, a * b, a % 100 ? `Zerlege: ${a - a % 100} · ${b} und ${a % 100} · ${b}.` : `Rechne ${a / 100} · ${b} und hänge zwei Nullen an.`, `${a}*${b}`); },
      R => { const a = R.int(12, 999); return N(`${f(a)} · 100 = ?`, a * 100, 'Mal 100 heißt: zwei Nullen anhängen.', `${a}*100`); },
      R => { const a = R.int(101, 999), b = R.int(3, 9); return estimate(R, `${a}*${b}`, 1000, `Runde ${f(a)} auf Hunderter und rechne dann mal ${b}.`); },
      R => check(R, `${R.int(100, 999)}*${R.int(3, 9)}`)
    ],
    3: [
      R => { const a = R.pick([25, 50, 15, 35, 45]), b = 2 * R.int(4, 15); return N(`Rechne geschickt: ${a} · ${b}`, a * b, `Halbieren und verdoppeln: ${a * 2} · ${b / 2}.`, `${a}*${b}`); },
      R => { const [p, q] = R.pick([[4, 25], [2, 50], [5, 20], [8, 125]]), m = R.int(3, 99); return N(`Rechne geschickt: ${p} · ${m} · ${q}`, p * m * q, `Rechne zuerst ${p} · ${q} = ${f(p * q)}.`, `${p}*${m}*${q}`); },
      R => { const a = R.int(12, 99); return N(`${a} · 11 = ?`, a * 11, `Rechne ${a} · 10 + ${a}.`, `${a}*11`); },
      R => check(R, `${R.int(21, 99)}*${R.int(11, 19)}`)
    ],
    4: [
      R => { const a = R.int(12, 999); return N(`${f(a)} · 1 000 = ?`, a * 1000, 'Mal 1 000 heißt: drei Nullen anhängen.', `${a}*1000`); },
      R => { const a = R.int(21, 99), b = R.int(21, 99); return estimate(R, `${a}*${b}`, 1000, `Runde beide Zahlen auf Zehner: ${Math.round(a / 10) * 10} · ${Math.round(b / 10) * 10}.`); },
      R => check(R, `${R.int(100, 999)}*${R.int(21, 99)}`),
      R => { const a = R.int(12, 99), k = R.pick([20, 30, 40, 50]); return N(`Rechne im Kopf: ${a} · ${k}`, a * k, `Rechne ${a} · ${k / 10} und hänge eine Null an.`, `${a}*${k}`); }
    ],
    5: [
      R => { const [a, b] = R.pick([[125, 8], [250, 4], [125, 16], [250, 12], [500, 18], [125, 24]]); return N(`Rechne geschickt: ${a} · ${b}`, a * b, `Zerlege ${b}, zum Beispiel ${a} · ${b} = ${a} · 4 · ${b / 4}.`, `${a}*${b}`); },
      R => check(R, `${R.int(1000, 9999)}*${R.int(11, 99)}`),
      R => { const a = R.int(1001, 9999), b = R.int(11, 99); return estimate(R, `${a}*${b}`, 10000, `Runde ${f(a)} auf Tausender und ${b} auf Zehner.`); }
    ]
  });

  // ===================== Dividieren =====================
  BW.extendTopic('k4', 'div', {
    1: [
      R => { const a = R.int(11, 999) * 10; return N(`${f(a)} : 10 = ?`, a / 10, 'Geteilt durch 10 heißt: eine Null streichen.', `${a}/10`); },
      R => { const d = R.pick([2, 5, 10]), n = R.chance(0.5) ? d * R.int(11, 99) : roll(() => R.int(21, 999), x => x % d !== 0); return yesNo(n, d, DIV_HINT[d]); },
      R => { const d = R.int(3, 9), q = R.int(3, 9), r = R.int(1, d - 1), a = d * q + r; return N(`Du verteilst ${a} Erze auf ${d} Truhen, in jede gleich viele. Wie viele Erze bleiben übrig?`, r, `${d} · ${q} = ${d * q}. Wie viel fehlt bis ${a}?`, `${a}-${d}*${q}`); },
      R => { const d = R.int(2, 9), q = R.int(11, 49); return check(R, `${d * q}/${d}`, `Probe: Ergebnis · ${d} muss ${d * q} ergeben.`); }
    ],
    2: [
      R => { const a = R.int(11, 999) * 100; return N(`${f(a)} : 100 = ?`, a / 100, 'Geteilt durch 100 heißt: zwei Nullen streichen.', `${a}/100`); },
      R => { const d = R.int(3, 9), q = R.int(2, 9) * 10; return N(`Rechne im Kopf: ${d * q} : ${d}`, q, `Denk an ${d * q / 10} : ${d} = ${q / 10}. Dann eine Null anhängen.`, `${d * q}/${d}`); },
      R => { const d = R.pick([3, 4, 9]), n = R.chance(0.5) ? d * R.int(12, 111) : roll(() => R.int(100, 999), x => x % d !== 0); return yesNo(n, d, DIV_HINT[d]); },
      R => { const d = R.int(4, 9), q = R.int(11, 30), r = R.int(1, d - 1), a = d * q + r; return N(`${a} : ${d} = ${q} Rest ☐`, r, `${q} · ${d} = ${q * d}. Der Rest ist das, was bis ${a} fehlt.`, `${a}-${d}*${q}`); }
    ],
    3: [
      R => { const n = 2 * R.int(501, 4999); return N(`Halbiere ${f(n)}.`, n / 2, 'Halbiere Stelle für Stelle oder rechne : 2.', `${n}/2`); },
      R => { const a = R.int(2, 999) * 1000; return N(`${f(a)} : 1 000 = ?`, a / 1000, 'Geteilt durch 1 000 heißt: drei Nullen streichen.', `${a}/1000`); },
      R => { const d = R.int(3, 9), q = R.int(101, 999); return check(R, `${d * q}/${d}`, `Probe: Ergebnis · ${d} = ${f(d * q)}?`); },
      R => { const d = R.int(6, 9), q = R.int(101, 300), r = R.int(1, d - 1), a = d * q + r; return N(`Wie viel bleibt übrig? ${f(a)} : ${d}`, r, 'Rechne schriftlich. Was am Ende übrig bleibt, ist der Rest.', `${a}-${d}*${q}`); }
    ],
    4: [
      R => { const d = R.int(3, 9), q = R.int(2, 9) * 100; return N(`Rechne im Kopf: ${f(d * q)} : ${d}`, q, `Denk an ${d * q / 100} : ${d} = ${q / 100}. Dann zwei Nullen anhängen.`, `${d * q}/${d}`); },
      R => { const d = R.pick([3, 9, 4, 5]), n = R.chance(0.5) ? d * R.int(1112, 11111) : roll(() => R.int(10000, 99999), x => x % d !== 0); return yesNo(n, d, DIV_HINT[d]); },
      R => { const d = R.int(3, 9), q = R.int(1001, 9999); return estimate(R, `${d * q}/${d}`, 1000, `Suche eine Zahl in der Nähe von ${f(d * q)}, die sich leicht durch ${d} teilen lässt.`); },
      R => { const d = R.int(3, 9), q = R.int(1001, 9999); return check(R, `${d * q}/${d}`, `Probe: Ergebnis · ${d} = ${f(d * q)}?`); }
    ],
    5: [
      R => { const gr = R.pick([25, 50, 20, 125]), k = R.int(4, 80); return N(`Wie viele Gruppen zu je ${gr} kannst du aus ${f(gr * k)} bilden?`, k, `Rechne ${f(gr * k)} : ${gr}. Tipp: Wie oft passt ${gr} in ${gr === 125 ? '1 000' : '100'}?`, `${gr * k}/${gr}`); },
      R => { const d = R.int(3, 9), q = R.int(10001, 99999); return check(R, `${d * q}/${d}`, `Probe: Ergebnis · ${d} = ${f(d * q)}?`); },
      R => { const d = R.int(3, 9), q = R.int(1001, 9999), r = R.int(1, d - 1), a = d * q + r; return N(`Wie viel bleibt übrig? ${f(a)} : ${d}`, r, 'Rechne schriftlich bis zum Ende. Was übrig bleibt, ist der Rest.', `${a}-${d}*${q}`); }
    ]
  });

  // ===================== Größen =====================
  const OBJ = {
    w: [['Wie schwer ist ungefähr', 'ein Apfel', '150 g', ['150 kg', '15 g']], ['Wie schwer ist ungefähr', 'eine Tafel Schokolade', '100 g', ['100 kg', '1 kg']],
      ['Wie schwer ist ungefähr', 'ein Fahrrad', '15 kg', ['15 g', '150 kg']], ['Wie schwer ist ungefähr', 'ein Auto', '1 t', ['1 kg', '10 kg']],
      ['Wie schwer ist ungefähr', 'eine Milchtüte (1 Liter)', '1 kg', ['1 g', '1 t']], ['Wie schwer ist ungefähr', 'ein Elefant', '5 t', ['5 kg', '50 kg']],
      ['Wie schwer ist ungefähr', 'ein Hund', '20 kg', ['20 g', '2 t']], ['Wie schwer ist ungefähr', 'eine Feder', '1 g', ['1 kg', '100 g']],
      ['Wie schwer ist ungefähr', 'ein Schulranzen', '5 kg', ['5 g', '50 kg']], ['Wie schwer ist ungefähr', 'ein Brot', '500 g', ['500 kg', '5 g']]],
    l: [['Wie lang ist ungefähr', 'ein Marathonlauf', '42 km', ['42 m', '420 cm']], ['Wie lang ist ungefähr', 'ein Fußballfeld', '100 m', ['100 cm', '100 km']],
      ['Wie breit ist ungefähr', 'ein Fingernagel', '1 cm', ['1 m', '1 mm']], ['Wie lang ist ungefähr', 'eine Ameise', '5 mm', ['5 cm', '5 m']],
      ['Wie hoch ist ungefähr', 'ein Haus mit 3 Stockwerken', '10 m', ['10 cm', '10 km']]],
    t: [['Wie lange dauert ungefähr', 'einmal Zähneputzen', '3 min', ['3 h', '3 s']], ['Wie lange dauert ungefähr', 'eine Nacht Schlaf', '10 h', ['10 min', '10 Tage']],
      ['Wie lange dauert ungefähr', 'ein Wimpernschlag', '1 s', ['1 min', '1 h']], ['Wie lange dauert', 'eine Schulstunde', '45 min', ['45 s', '45 h']]]
  };
  const est = (R, kinds) => { const [q, o, a, w] = R.pick(kinds.flatMap(k => OBJ[k])); return C(`${q} ${o}?`, R.shuffle([a, ...w]), a,
    'Denk an Dinge, die du kennst: 1 Liter Milch wiegt 1 kg, ein Lineal ist 30 cm lang, eine Schulstunde dauert 45 min.', { kind: 'estimate', obj: o }); };
  const wLabel = gr => gr >= 1000000 && gr % 1000000 === 0 ? `${f(gr / 1000000)} t` : gr >= 1000 && gr % 1000 === 0 ? `${f(gr / 1000)} kg` : `${f(gr)} g`;
  const lLabel = mm => mm >= 1000 && mm % 1000 === 0 ? `${f(mm / 1000)} m` : mm % 10 === 0 ? `${f(mm / 10)} cm` : `${f(mm)} mm`;
  const tLabel = min => min % 60 === 0 ? `${min / 60} h` : min > 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
  BW.extendTopic('k4', 'groessen', {
    1: [
      R => est(R, ['w']),
      R => fact(R, ['kgg', 'halbkg', 'kmm', 'hmin'], '1 kg = 1 000 g · ein halbes kg = 500 g · 1 km = 1 000 m · 1 h = 60 min.'),
      R => { const v = R.int(2, 9); return { q: `${v} t = ? kg`, answer: String(v * 1000), unit: 'kg', hint: '1 t = 1 000 kg.', meta: { kind: 'conv', parts: [[v, 't']], to: 'kg' } }; }
    ],
    2: [
      R => est(R, ['l', 'w']),
      R => { const v = roll(() => [R.pick([250, 500, 750, 900]), R.pick([1, 2, 3]) * 1000, R.pick([1200, 1500, 2500]), R.pick([50, 100, 400])], s => new Set(s).size === 4).slice(0, 3), want = R.pick(['max', 'min']);
        return pickMax(want === 'max' ? 'Was ist am schwersten?' : 'Was ist am leichtesten?', v, v.map(wLabel), want, 'Rechne alles in Gramm um: 1 kg = 1 000 g.'); },
      R => { const a = R.int(1, 9), b = R.int(1, 9) * 100; return { q: `${a} km ${b} m = ? m`, answer: String(a * 1000 + b), unit: 'm', hint: '1 km = 1 000 m.', meta: { kind: 'conv', parts: [[a, 'km'], [b, 'm']], to: 'm' } }; }
    ],
    3: [
      R => { const h = R.int(1, 5); return N(`Ein Spieltag dauert 20 Minuten. Wie viele Spieltage passen in ${h} Stunde${h > 1 ? 'n' : ''}?`, 3 * h, `1 Stunde = 60 Minuten = 3 Spieltage. Rechne ${h} · 3.`, `${h}*60/20`); },
      R => est(R, ['t', 'l']),
      R => { const h = R.int(1, 5), m = R.int(1, 11) * 5; return { q: `${h} h ${m} min = ? min`, answer: String(h * 60 + m), unit: 'min', hint: `1 h = 60 min. Rechne ${h} · 60 + ${m}.`, meta: { kind: 'conv', parts: [[h, 'h'], [m, 'min']], to: 'min' } }; },
      R => { const v = roll(() => [R.int(2, 9) * 100, R.int(1, 3) * 1000, R.int(11, 29) * 100, R.int(1, 9) * 10], s => new Set(s).size === 4), want = R.pick(['max', 'min']);
        return pickMax(want === 'max' ? 'Was ist am längsten?' : 'Was ist am kürzesten?', v, v.map(lLabel), want, 'Rechne alles in die gleiche Einheit um, zum Beispiel in mm oder cm.'); }
    ],
    4: [
      R => { const v = R.int(2, 15); return { q: `${v} min = ? s`, answer: String(v * 60), unit: 's', hint: '1 min = 60 s.', meta: { kind: 'conv', parts: [[v, 'min']], to: 's' } }; },
      R => { const a = R.int(1, 8), b = R.int(1, 9) * 100; return { q: `Wie viele Meter fehlen von ${a} km ${b} m bis ${a + 1} km?`, answer: String(1000 - b), unit: 'm', hint: `1 km = 1 000 m. Ergänze ${b} m bis 1 000 m.`, meta: { kind: 'convDiff', a: [[a, 'km'], [b, 'm']], b: [[a + 1, 'km']], to: 'm' } }; },
      R => { const v = roll(() => [R.int(13, 30) * 5, R.int(1, 2) * 60, R.int(2, 9) * 15], s => new Set(s).size === 3), want = R.pick(['max', 'min']);
        return pickMax(want === 'max' ? 'Was dauert am längsten?' : 'Was dauert am kürzesten?', v, v.map(tLabel), want, 'Rechne alles in Minuten um: 1 h = 60 min.'); }
    ],
    5: [
      R => { const h1 = R.int(6, 18), m1 = R.int(0, 11) * 5, dur = R.int(5, 30) * 5, t = h1 * 60 + m1 + dur, from = `${h1}:${String(m1).padStart(2, '0')}`, to = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
        return { q: `Ein Zug fährt um ${from} Uhr ab und kommt um ${to} Uhr an. Wie viele Minuten ist er unterwegs?`, answer: String(dur), unit: 'min', hint: 'Rechne erst bis zur nächsten vollen Stunde, dann weiter.', meta: { kind: 'span', from, to } }; },
      R => { const a = R.int(2, 9), b = R.int(1, 9) * 100, c = R.int(1, 9) * 100; return { q: `Ein Sack wiegt ${a} kg ${b} g. Du nimmst ${c} g heraus. Wie viel Gramm wiegt er jetzt?`, answer: String(a * 1000 + b - c), unit: 'g',
        hint: `Rechne alles in Gramm: ${f(a * 1000 + b)} g ${M} ${c} g.`, meta: { kind: 'convDiff', a: [[c, 'g']], b: [[a, 'kg'], [b, 'g']], to: 'g' } }; },
      R => { const v = roll(() => [R.int(2, 9) * 1000000, R.int(1500, 9500) * 1000, R.int(101, 999) * 1000, R.int(1, 9) * 100000], s => new Set(s).size === 4), want = R.pick(['max', 'min']);
        return pickMax(want === 'max' ? 'Was ist am schwersten?' : 'Was ist am leichtesten?', v, v.map(wLabel), want, '1 t = 1 000 kg und 1 kg = 1 000 g. Rechne alles in kg um.'); }
    ]
  });

  // ===================== Fläche und Umfang =====================
  BW.extendTopic('k4', 'flaeche', {
    1: [
      R => { const s = R.int(2, 12); return { q: `Ein Quadrat hat Seiten von ${s} cm. Wie lang ist der Umfang?`, answer: String(4 * s), unit: 'cm', hint: 'Ein Quadrat hat 4 gleich lange Seiten: 4 · Seite.', meta: { kind: 'rect', w: s, h: s, what: 'perimeter' } }; },
      R => { const s = R.int(2, 9); return { q: `Wie viele Kästchen hat dieses Quadrat?`, html: V.grid(s, s), plain: `Quadrat ${s} × ${s}`, answer: String(s * s), unit: 'Kästchen', hint: `Rechne ${s} · ${s}.`, meta: { kind: 'rect', w: s, h: s, what: 'area' } }; },
      R => { const d = roll(() => [[R.int(2, 8), R.int(2, 8)], [R.int(2, 8), R.int(2, 8)], [R.int(2, 8), R.int(2, 8)]], s => new Set(s.map(([a, b]) => a * b)).size === 3), v = d.map(([a, b]) => a * b), want = R.pick(['max', 'min']);
        return pickMax(`Welches Rechteck hat die ${want === 'max' ? 'größte' : 'kleinste'} Fläche?`, v, d.map(([a, b]) => `${a} × ${b} Kästchen`), want, 'Rechne bei jedem Rechteck Länge · Breite.'); }
    ],
    2: [
      R => { const w = R.int(3, 8), h = R.int(2, 6); return { q: `Ein Zimmer ist ${w} m lang und ${h} m breit. Wie viele m² Teppich brauchst du?`, html: V.rectLabeled(w, h, 'm'), answer: String(w * h), unit: 'm²', hint: 'Fläche = Länge · Breite.', meta: { kind: 'rect', w, h, what: 'area' } }; },
      R => { const s = R.int(3, 25); return { q: `Ein quadratischer Garten hat einen Umfang von ${4 * s} m. Wie lang ist eine Seite?`, answer: String(s), unit: 'm', hint: 'Teile den Umfang durch 4.', meta: { kind: 'square', perimeter: 4 * s } }; },
      R => { const w = R.int(5, 15), h = R.int(5, 12); return { q: `Du legst einen Boden aus Blöcken: ${w} Blöcke lang, ${h} Blöcke breit. Wie viele Blöcke brauchst du?`, answer: String(w * h), hint: `Rechne ${w} · ${h}.`, meta: { kind: 'rect', w, h, what: 'area' } }; }
    ],
    3: [
      R => { const w = R.int(4, 15), h = R.int(2, w - 1); return N(`Ein Rechteck hat einen Umfang von ${2 * (w + h)} m. Es ist ${w} m lang. Wie breit ist es?`, h, `Länge + Breite ist die Hälfte vom Umfang: ${w + h} m. Dann ${w + h} ${M} ${w}.`, `(${2 * (w + h)}-2*${w})/2`, { unit: 'm' }); },
      R => { const p = R.pick([12, 16, 18, 20, 24, 30, 36]), divs = []; for (let a = 2; a * a <= p; a++) if (p % a === 0) divs.push([a, p / a]);
        const [a, b] = R.pick(divs);
        return pickExpr(R, `Welches Rechteck hat eine Fläche von ${p} Kästchen?`, `${a}*${b}`, [`${a + 1}*${b}`, `${a}*${b + 1}`, `${a + 1}*${b - 1}`, `${a - 1}*${b + 1}`, `${a + 2}*${b - 1}`], 'Rechne bei jedem Rechteck Länge · Breite.'); },
      R => { const w = R.int(3, 9), h = R.int(3, 9), k = R.int(2, 4); return { q: `Ein Beet ist ${w * k} m lang und ${h} m breit. Wie viele m² sind das?`, html: V.rectLabeled(w * k, h, 'm'), answer: String(w * k * h), unit: 'm²', hint: 'Fläche = Länge · Breite.', meta: { kind: 'rect', w: w * k, h, what: 'area' } }; }
    ],
    4: [
      R => { const [a, b, c, d] = [R.int(3, 8), R.int(3, 6), R.int(3, 8), R.int(2, 5)]; return N(`Dein Haus hat zwei Räume: ${a} m × ${b} m und ${c} m × ${d} m. Wie viele m² sind beide zusammen?`, a * b + c * d, 'Rechne jede Fläche einzeln aus und zähle dann zusammen.', `${a}*${b}+${c}*${d}`, { unit: 'm²' }); },
      R => { const w = R.int(5, 12), h = R.int(5, 10); return N(`Ein Bild ist ${w} Blöcke breit und ${h} Blöcke hoch. Außen herum legst du einen Rahmen aus Holz, 1 Block breit. Wie viele Holzblöcke brauchst du?`, (w + 2) * (h + 2) - w * h,
        `Bild mit Rahmen: ${w + 2} · ${h + 2}. Davon ziehst du das Bild ab: ${w} · ${h}.`, `(${w}+2)*(${h}+2)-${w}*${h}`); },
      R => { const w = R.int(3, 12), h = R.int(2, 10); return N(`Ein Rechteck hat eine Fläche von ${w * h} m² und ist ${w} m lang. Wie lang ist sein Umfang?`, 2 * (w + h), `Finde zuerst die Breite: ${w * h} : ${w}. Dann rechne den Umfang aus.`, `2*(${w}+${w * h}/${w})`, { unit: 'm' }); }
    ],
    5: [
      R => { const h = 4 * R.int(1, 6); return N(`Ein Boden ist 16 Blöcke lang und ${h} Blöcke breit. Ein Stapel hat 64 Blöcke. Wie viele volle Stapel brauchst du?`, h * 16 / 64, `Rechne zuerst 16 · ${h} = ${16 * h}. Dann : 64.`, `16*${h}/64`); },
      R => { const w = R.int(6, 12), h = R.int(3, 5), fw = R.int(1, 3), fh = R.int(1, 2); return N(`Eine Wand ist ${w} m lang und ${h} m hoch. Darin ist ein Fenster, ${fw} m breit und ${fh} m hoch. Wie viele m² Wand musst du streichen?`, w * h - fw * fh,
        'Rechne die ganze Wand aus und ziehe das Fenster ab.', `${w}*${h}-${fw}*${fh}`, { unit: 'm²' }); },
      R => { const s = R.int(4, 15); return N(`Ein quadratischer Platz hat eine Fläche von ${s * s} m². Wie lang ist eine Seite?`, s, 'Welche Zahl mal sich selbst ergibt die Fläche?', `${s * s}/${s}`, { unit: 'm' }); }
    ]
  });

  // ===================== mehr Sachaufgaben =====================
  const S = BW.findTopic('k4', 'sach4').sach;
  const more = {
    1: [
      R => { const k = R.int(3, 9); return [`In einen Stapel passen 16 Eier. Wie viele Eier sind ${k} volle Stapel?`, 16 * k, `Rechne ${k} · 16 = ${k} · 10 + ${k} · 6.`, `${k}*16`]; },
      R => { const a = R.int(120, 480), b = R.int(120, 480); return [`Du hast ${a} Steine und ${b} Bruchsteine. Wie viele Blöcke sind das zusammen?`, a + b, `Rechne ${a} + ${b}.`, `${a}+${b}`]; },
      R => { const a = R.int(500, 999), b = R.int(100, a - 50); return [`In deinem Lager liegen ${a} Pfeile. Du verbrauchst ${b}. Wie viele sind übrig?`, a - b, `Rechne ${a} ${M} ${b}.`, `${a}-${b}`]; },
      R => { const k = R.int(3, 12); return [`Ein Spieltag dauert 20 Minuten. Wie viele Minuten dauern ${k} Spieltage?`, 20 * k, `Rechne ${k} · 20.`, `${k}*20`]; },
      R => { const k = R.int(4, 15); return [`Eine Truhe hat 27 Plätze. Wie viele Plätze haben ${k} Truhen?`, 27 * k, `Rechne ${k} · 27 = ${k} · 30 ${M} ${k} · 3.`, `${k}*27`]; },
      R => { const a = R.int(2000, 7000), b = R.int(500, 1999); return [`Dein Freund hat ${f(a)} Punkte. Du hast ${f(b)} Punkte weniger. Wie viele Punkte hast du?`, a - b, `Rechne ${f(a)} ${M} ${f(b)}.`, `${a}-${b}`]; }
    ],
    2: [
      R => { const k = R.int(3, 9), q = R.int(15, 99); return [`${f(k * q)} Smaragde werden gerecht auf ${k} Spieler verteilt. Wie viele bekommt jeder?`, q, `Rechne ${f(k * q)} : ${k}.`, `${k * q}/${k}`]; },
      R => { const k = R.int(12, 60); return [`Für ein Bett brauchst du 3 Wolle, jedes Schaf gibt dir 1 Wolle. Wie viele Schafe musst du für ${k} Betten scheren?`, 3 * k, `Rechne ${k} · 3.`, `${k}*3`]; },
      R => { const r = R.int(5, 20), p = R.int(12, 40); return [`Dein Feld hat ${r} Reihen mit je ${p} Karotten. Wie viele Karotten sind das?`, r * p, `Rechne ${r} · ${p}.`, `${r}*${p}`]; },
      R => { const k = R.int(11, 99); return [`Aus 1 Eisenbarren werden 9 Eisennuggets. Wie viele Nuggets bekommst du aus ${k} Barren?`, 9 * k, `Rechne ${k} · 9 = ${k} · 10 ${M} ${k}.`, `${k}*9`]; },
      R => { const q = R.int(15, 120); return [`Du hast ${q} volle Stapel Steine. Ein Stapel hat 64 Steine. Wie viele Steine sind das?`, 64 * q, `Rechne ${q} · 64 = ${q} · 60 + ${q} · 4.`, `${q}*64`]; },
      R => { const k = R.int(3, 9), q = R.int(20, 150); return [`Ein Zug aus ${k} Loren bringt ${f(k * q)} Erze. In jeder Lore sind gleich viele. Wie viele Erze sind in einer Lore?`, q, `Rechne ${f(k * q)} : ${k}.`, `${k * q}/${k}`]; }
    ],
    3: [
      R => { const [k, p, b] = roll(() => [R.int(3, 9), R.int(30, 90), R.int(20, 300)], ([k, p, b]) => k * p - b > 0); return [`Du baust ${k} Häuser mit je ${p} Brettern. ${b} Bretter hast du schon verbaut. Wie viele Bretter fehlen noch?`, k * p - b, `Rechne zuerst ${k} · ${p}, dann ${M} ${b}.`, `${k}*${p}-${b}`]; },
      R => { const [a, b, c] = [R.int(200, 900), R.int(100, 600), R.int(100, 600)]; return [`Du hast ${a} Weizen. Du erntest ${b} dazu und kaufst noch ${c}. Wie viel Weizen hast du jetzt?`, a + b + c, `Rechne ${a} + ${b} + ${c}.`, `${a}+${b}+${c}`]; },
      R => { const k = R.int(3, 9), p = R.int(12, 25), e = R.int(5, 40); return [`Ein Händler verkauft ${k} Schwerter zu je ${p} Smaragden und eine Angel für ${e} Smaragde. Wie viele Smaragde nimmt er ein?`, k * p + e, `Rechne zuerst ${k} · ${p}, dann + ${e}.`, `${k}*${p}+${e}`]; },
      R => { const [Hh, k] = roll(() => [R.int(200, 900), R.int(3, 9)], ([Hh, k]) => Hh - 64 * k > 0); return [`Du hast ${Hh} Steine und baust ${k} Mauern zu je 64 Steinen. Wie viele Steine bleiben übrig?`, Hh - 64 * k, `Rechne zuerst ${k} · 64, dann ziehe das von ${Hh} ab.`, `${Hh}-${k}*64`]; },
      R => { const k = R.int(4, 9), q = R.int(12, 60), b = R.int(5, q - 2); return [`${k} Freunde sammeln zusammen ${k * q} Äpfel und teilen sie gerecht. Jeder isst ${b} davon. Wie viele hat jeder noch?`, q - b, `Rechne zuerst ${k * q} : ${k}, dann ${M} ${b}.`, `${k * q}/${k}-${b}`]; },
      R => { const w = R.int(3, 6), p = R.int(12, 50); return [`Deine Farm bringt jeden Tag ${p} Kartoffeln. Wie viele sind es in ${w} Wochen?`, 7 * w * p, `${w} Wochen sind ${7 * w} Tage. Rechne ${7 * w} · ${p}.`, `7*${w}*${p}`]; }
    ],
    4: [
      R => { const h = R.int(2, 8); return [`Ein Spieltag dauert 20 Minuten. Wie viele Spieltage erlebst du in ${h} Stunden?`, 3 * h, `In 1 Stunde (60 Minuten) sind es 3 Spieltage. Rechne ${h} · 3.`, `${h}*60/20`]; },
      R => { const v = R.int(4, 9), m = R.int(5, 20); return [`Du läufst ${v} Blöcke in jeder Sekunde. Wie viele Blöcke schaffst du in ${m} Minuten?`, v * 60 * m, `1 Minute = 60 Sekunden. Rechne ${v} · 60 · ${m}.`, `${v}*60*${m}`]; },
      R => { const st = R.int(2, 9), e = R.int(1, 63); return [`Du hast ${st} volle Stapel und ${e} einzelne Blöcke. Ein Stapel hat 64 Blöcke. Wie viele Blöcke sind das?`, 64 * st + e, `Rechne ${st} · 64 + ${e}.`, `${st}*64+${e}`]; },
      R => { const k = R.int(3, 8), q = R.int(100, 999); return [`${k} Spieler teilen sich ${f(k * q)} Erfahrungspunkte gerecht. Wie viele bekommt jeder?`, q, `Rechne schriftlich ${f(k * q)} : ${k}.`, `${k * q}/${k}`]; },
      R => { const L2 = R.int(10, 30), B = R.int(10, 30), Hh = R.int(3, 6); return [`Eine Halle soll ${L2} Blöcke lang, ${B} breit und ${Hh} hoch werden. Wie viele Blöcke brauchst du nur für den Boden?`, L2 * B, `Für den Boden zählt nur Länge · Breite: ${L2} · ${B}.`, `${L2}*${B}`]; },
      R => { const p = R.int(3, 9), k = R.int(12, 40), b = R.int(2, 9); return [`Ein Brot kostet ${p} Smaragde, ein Kuchen ${b} Smaragde mehr. Wie viel kosten ${k} Kuchen?`, k * (p + b), `Ein Kuchen kostet ${p} + ${b} = ${p + b}. Rechne dann ${k} · ${p + b}.`, `${k}*(${p}+${b})`]; }
    ],
    5: [
      R => { const w = R.int(10, 25), h = R.int(4, 10), n = R.int(2, 5); return [`Eine Mauer ist ${w} Blöcke lang und ${h} Blöcke hoch. Du baust ${n} solche Mauern. Wie viele Blöcke brauchst du?`, n * w * h, `Eine Mauer hat ${w} · ${h} Blöcke. Rechne das mal ${n}.`, `${n}*${w}*${h}`]; },
      R => { const [N2, k] = roll(() => [R.int(5, 20) * 100, R.int(2, 9)], ([N2, k]) => N2 - 128 * k > 0); return [`Für dein Schloss brauchst du ${f(N2)} Steine. Du hast ${k} Truhen mit je 2 Stapeln zu 64 Steinen. Wie viele Steine fehlen noch?`, N2 - 128 * k, `In einer Truhe sind 2 · 64 = 128 Steine. Rechne ${k} · 128 und ziehe das von ${f(N2)} ab.`, `${N2}-${k}*2*64`]; },
      R => { const [kuh, schaf] = [R.int(5, 30), R.int(5, 30)]; return [`Auf deinem Hof sind ${kuh} Kühe und ${schaf} Schafe. Jede Kuh frisst 3 Weizen am Tag, jedes Schaf 2. Wie viel Weizen brauchst du für eine Woche?`, 7 * (3 * kuh + 2 * schaf), `Rechne erst einen Tag: ${kuh} · 3 + ${schaf} · 2. Dann mal 7.`, `7*(3*${kuh}+2*${schaf})`]; },
      R => { const [s, k, p] = roll(() => [R.int(200, 900), R.int(3, 8), R.int(15, 60)], ([s, k, p]) => s - k * p > 0); return [`Du hast ${s} Smaragde. Du kaufst ${k} Diamantschwerter zu je ${p} Smaragden. Danach verdoppelt ein Händler deinen Rest. Wie viele Smaragde hast du dann?`, 2 * (s - k * p), `Rechne erst ${s} ${M} ${k} · ${p}. Dann verdopple das Ergebnis.`, `2*(${s}-${k}*${p})`]; },
      R => { const [L2, B] = [R.int(8, 20), R.int(6, 15)]; return [`Ein rechteckiges Feld ist ${L2} m lang und ${B} m breit. Du baust einen Zaun ganz herum. Für jeden Meter Zaun brauchst du 2 Stöcke. Wie viele Stöcke brauchst du?`, 4 * (L2 + B), `Der Umfang ist 2 · (${L2} + ${B}) m. Für jeden Meter 2 Stöcke.`, `2*2*(${L2}+${B})`]; },
      R => { const [a, d] = [R.int(12, 40), R.int(5, 9)]; return [`Ein Huhn legt alle ${d} Minuten ein Ei. Wie viele Eier legen ${a} Hühner in ${d * 12} Minuten?`, a * 12, `Ein Huhn legt in ${d * 12} Minuten 12 Eier. Rechne ${a} · 12.`, `${a}*${d * 12}/${d}`]; }
    ]
  };
  for (const L in more) S[L].push(...more[L]);
})(typeof window !== 'undefined' ? window : globalThis);
