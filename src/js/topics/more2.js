/* Blockwerk – zusätzliche Aufgabenformen für Klasse 2 (gleiche Themen, viel mehr Abwechslung) */
(function (g) {
  'use strict';
  const BW = g.BW, V = BW.vis, I = BW.items, roll = BW.roll, M = '−';
  const ex = expr => ({ kind: 'expr', expr });
  const N = (q, ans, hint, expr, x) => Object.assign({ q, answer: String(ans), hint, meta: ex(expr) }, x || {});
  const C = (q, choices, answer, hint, meta, x) => Object.assign({ type: 'choice', q, choices, answer: String(answer), hint, meta }, x || {});
  const show = e => e.replace(/\*/g, ' · ').replace(/-/g, ` ${M} `).replace(/\+/g, ' + ').replace(/\//g, ' : ');
  const val = e => Function(`return (${e})`)();
  const H = BW.helpers = BW.helpers || {};

  // Bildreihe aus Pixel-Gegenständen (z. B. 6 Hühner)
  H.icons = (id, n) => `<div class="visbox iconrow">${Array.from({ length: n }, () => I.icon(id)).join('')}</div>`;
  // Größte/kleinste Zahl auswählen
  H.pickMax = (q, vals, labels, want, hint) => {
    const ext = want === 'min' ? Math.min(...vals) : Math.max(...vals);
    return C(q, labels, labels[vals.indexOf(ext)], hint, { kind: 'maxOf', vals, labels, want });
  };
  // Welches Zeichen passt? (zwei Rechnungen)
  H.cmpExpr = (a, b, hint) => {
    const va = val(a), vb = val(b);
    return C(`Welches Zeichen passt? ${show(a)} ☐ ${show(b)}`, ['<', '>', '='], va < vb ? '<' : va > vb ? '>' : '=', hint, { kind: 'cmpExpr', a, b });
  };
  // Welche Aufgabe ergibt …? (genau eine passt)
  H.pickExpr = (R, q, right, cands, hint) => {
    const target = val(right), bad = e => /(^|[-+*/])-/.test(e);
    const wrong = R.shuffle(cands).filter((e, i, a) => !bad(e) && val(e) !== target && val(e) >= 0 && a.indexOf(e) === i).slice(0, 2);
    if (wrong.length < 2) throw new Error('zu wenig Auswahl für ' + right);
    const exprs = R.shuffle([right, ...wrong]);
    return C(q, exprs.map(show), show(right), hint, { kind: 'pickExpr', exprs, labels: exprs.map(show), target });
  };
  // Stimmt das?
  H.claim = (expr, shown, hint, disp) => C(`Stimmt das? ${disp || show(expr)} = ${BW.fmt(shown)}`, ['stimmt', 'stimmt nicht'],
    val(expr) === shown ? 'stimmt' : 'stimmt nicht', hint, { kind: 'claim', expr, shown });
  // Merkwissen (Zeit, Längen …) – die Tests haben eine eigene Tabelle
  H.FACTS = {
    hmin: ['Wie viele Minuten hat eine Stunde?', 60, 'min'], tagh: ['Wie viele Stunden hat ein Tag?', 24, 'h'],
    woche: ['Wie viele Tage hat eine Woche?', 7, 'Tage'], jahr: ['Wie viele Monate hat ein Jahr?', 12, 'Monate'],
    halbh: ['Wie viele Minuten hat eine halbe Stunde?', 30, 'min'], viertelh: ['Wie viele Minuten hat eine Viertelstunde?', 15, 'min'],
    dreiv: ['Wie viele Minuten hat eine Dreiviertelstunde?', 45, 'min'], minsek: ['Wie viele Sekunden hat eine Minute?', 60, 's'],
    halbm: ['Wie viele Zentimeter sind ein halber Meter?', 50, 'cm'], viertelm: ['Wie viele Zentimeter sind ein viertel Meter?', 25, 'cm'],
    mcm: ['Wie viele Zentimeter hat ein Meter?', 100, 'cm'], eurct: ['Wie viele Cent hat ein Euro?', 100, 'ct'],
    kmm: ['Wie viele Meter hat ein Kilometer?', 1000, 'm'], kgg: ['Wie viele Gramm hat ein Kilogramm?', 1000, 'g'],
    halbkg: ['Wie viele Gramm sind ein halbes Kilogramm?', 500, 'g'], tagmin: ['Ein Spieltag dauert 20 Minuten. Wie viele Spieltage passen in eine Stunde?', 3, 'Tage']
  };
  H.fact = (R, keys, hint) => {
    const k = R.pick(keys), [q, a, unit] = H.FACTS[k];
    return { q, answer: String(a), unit, hint: hint || 'Das ist Merkwissen. Wenn du es nicht weißt, schau dir den Tipp genau an und merke es dir.', meta: { kind: 'fact', key: k } };
  };
  // n verschiedene Zahlen
  H.distinct = (R, n, lo, hi) => roll(() => Array.from({ length: n }, () => R.int(lo, hi)), v => new Set(v).size === n);
  // Antwortmöglichkeiten rund um die Lösung
  H.near = (R, ans, cands, n) => {
    const set = [ans];
    for (const c of R.shuffle(cands)) { if (set.length >= (n || 3)) break; if (c >= 0 && !set.includes(c)) set.push(c); }
    for (let d = 1; set.length < (n || 3); d++) { if (!set.includes(ans + d)) set.push(ans + d); else if (ans - d >= 0 && !set.includes(ans - d)) set.push(ans - d); }
    return R.shuffle(set);
  };
  const { icons, pickMax, cmpExpr, pickExpr, claim, fact, distinct } = H;
  const wallQ = 'Zahlenmauer: Jeder Stein ist die Summe der beiden Steine darunter. Welche Zahl gehört in den gelben Stein?';

  // ===================== Zahlen bis 100 =====================
  BW.extendTopic('k2', 'z100', {
    1: [
      R => { const v = distinct(R, 3, 10, 50); return pickMax('Welche Zahl ist am größten?', v, v.map(String), 'max', 'Vergleiche zuerst die Zehner. Wer mehr Zehner hat, ist größer.'); },
      R => { const s = R.pick([2, 2, 5, 10]), a = s * R.int(0, 3); return N(`Zähle in ${s}er-Schritten: ${a}, ${a + s}, ${a + 2 * s}, … Welche Zahl kommt als Nächstes?`, a + 3 * s, `Zähle immer ${s} dazu: ${a + 2 * s} + ${s}.`, `${a}+3*${s}`); },
      R => { const t = R.int(1, 9), o = R.int(1, 9), n = t * 10 + o;
        return R.chance(0.5) ? N(`Wie viele Einer hat die Zahl ${n}?`, o, 'Die Einer stehen rechts, die Zehner links.', `${n}-${t * 10}`, { html: V.tensOnes(t, o) })
          : N(`Wie viele Zehner hat die Zahl ${n}?`, t, 'Die Zehner stehen links. Jede Stange ist ein Zehner.', `(${n}-${o})/10`, { html: V.tensOnes(t, o) }); },
      R => { const n = R.int(2, 10); return N(`Verdopple ${n}.`, 2 * n, `Verdoppeln heißt: noch einmal so viel. Rechne ${n} + ${n}.`, `${n}+${n}`); }
    ],
    2: [
      R => { const t = R.int(1, 9), o = R.int(1, 9), n = t * 10 + o;
        return R.chance(0.5) ? N(`${n} = ${t * 10} + ☐`, o, `${n} hat ${t} Zehner und ${o} Einer.`, `${n}-${t * 10}`)
          : N(`${n} = ☐ + ${o}`, t * 10, `${n} hat ${t} Zehner. Wie viel sind ${t} Zehner?`, `${n}-${o}`); },
      R => { const v = distinct(R, 4, 10, 99); return pickMax('Welche Zahl ist am kleinsten?', v, v.map(String), 'min', 'Schau zuerst auf die Zehner. Die Zahl mit den wenigsten Zehnern ist am kleinsten.'); },
      R => { const n = 2 * R.int(2, 20); return N(`Halbiere ${n}.`, n / 2, `Halbieren heißt: in zwei gleiche Teile teilen. Welche Zahl plus sich selbst ergibt ${n}?`, `${n}/2`); },
      R => { const n = roll(() => R.int(11, 89), x => x % 10 !== 0), up = R.chance(0.5), lo = n - n % 10;
        return N(up ? `Welcher Zehner kommt nach ${n}?` : `Welcher Zehner kommt vor ${n}?`, up ? lo + 10 : lo,
          `${n} liegt zwischen ${lo} und ${lo + 10}.`, up ? `${lo}+10` : `${n}-${n % 10}`, { meta: { kind: 'nextTen', n, dir: up ? 'up' : 'down' } }); }
    ],
    3: [
      R => { const s = R.pick([2, 5, 10]), a = s * R.int(Math.ceil(30 / s), Math.floor(100 / s));
        return N(`Zähle rückwärts in ${s}er-Schritten: ${a}, ${a - s}, ${a - 2 * s}, … Welche Zahl kommt als Nächstes?`, a - 3 * s, `Nimm jedes Mal ${s} weg: ${a - 2 * s} ${M} ${s}.`, `${a}-3*${s}`); },
      R => { const a = R.int(10, 80), d = 2 * R.int(2, Math.min(10, Math.floor((100 - a) / 2))), b = a + d;
        return N(`Welche Zahl liegt genau in der Mitte zwischen ${a} und ${b}?`, a + d / 2, `Der Abstand ist ${d}. Gehe von ${a} die Hälfte davon weiter.`, `(${a}+${b})/2`); },
      R => { const a = R.int(10, 80), b = a + R.int(3, 12);
        return N(`Wie viele Zahlen liegen zwischen ${a} und ${b}? (${a} und ${b} zählen nicht mit.)`, b - a - 1, `Zähle: ${a + 1}, ${a + 2}, … bis ${b - 1}.`, `${b}-${a}-1`); },
      R => { const n = R.int(11, 50), t = n - n % 10, o = n % 10;
        return N(`Verdopple ${n}.`, 2 * n, `Verdopple erst die Zehner (${t} + ${t}), dann die Einer (${o} + ${o}).`, `2*${n}`); }
    ],
    4: [
      R => { const t = R.int(1, 7), d = R.int(1, 9 - t);
        return N(`Meine Zahl hat ${t} Zehner. Die Einer sind ${d} mehr als die Zehner. Wie heißt meine Zahl?`, t * 10 + t + d, `Die Einer sind ${t} + ${d} = ${t + d}.`, `${t}*10+${t}+${d}`); },
      R => { const [x, y] = distinct(R, 2, 1, 9), v = roll(() => [10 * x + y, 10 * y + x, 10 * x + R.int(0, 9), 10 * y + R.int(0, 9)], s => new Set(s).size === 4), want = R.pick(['max', 'min']);
        return pickMax(want === 'max' ? 'Welche Zahl ist am größten?' : 'Welche Zahl ist am kleinsten?', v, v.map(String), want, 'Vergleiche erst die Zehner. Sind sie gleich, entscheiden die Einer.'); },
      R => { const tg = 10 * R.int(2, 8), v = roll(() => [tg - R.int(1, 9), tg + R.int(1, 9), tg + R.pick([-1, 1]) * R.int(10, 19)], s => new Set(s.map(x => Math.abs(x - tg))).size === 3);
        return C(`Welche Zahl liegt am nächsten an ${tg}?`, R.shuffle(v.map(String)), String(v.reduce((b, x) => Math.abs(x - tg) < Math.abs(b - tg) ? x : b)),
          `Rechne bei jeder Zahl aus, wie weit sie von ${tg} weg ist.`, { kind: 'closest', expr: String(tg), vals: v, labels: v.map(String) }); },
      R => { const s = R.pick([10, 20, 5]), more = R.chance(0.5), n = more ? R.int(1, 100 - s) : R.int(s, 99);
        return N(more ? `Welche Zahl ist ${s} mehr als ${n}?` : `Welche Zahl ist ${s} weniger als ${n}?`, more ? n + s : n - s, s === 5 ? 'Rechne in zwei Schritten bis zum Zehner.' : 'Bei Zehnern ändert sich nur die Zehnerziffer.', more ? `${n}+${s}` : `${n}-${s}`); }
    ],
    5: [
      R => { const t = R.int(1, 8), o = R.int(1, 9);
        return N(`Ich bin größer als ${t * 10} und kleiner als ${t * 10 + 10}. Meine Einer-Ziffer ist ${o}. Wer bin ich?`, t * 10 + o, `Alle Zahlen zwischen ${t * 10} und ${t * 10 + 10} haben ${t} Zehner.`, `${t * 10}+${o}`); },
      R => { const s = R.int(3, 12), a = R.int(1, 100 - 3 * s > 20 ? 20 : 100 - 3 * s);
        return N(`Welche Zahl fehlt? ${a}, ${a + s}, ☐, ${a + 3 * s}`, a + 2 * s, `Wie groß ist der Abstand von ${a} zu ${a + s}?`, `${a}+2*${s}`); },
      R => { const n = 2 * R.int(11, 49), t = n - n % 10;
        return N(`Halbiere ${n}.`, n / 2, t % 20 ? `Zerlege: ${t - 10} und ${n - t + 10}. Halbiere beide Teile.` : `Halbiere ${t} und ${n - t} einzeln.`, `${n}/2`); },
      R => { const ds = distinct(R, 3, 0, 9), want = R.pick(['max', 'min']);
        const q = `Du hast die Ziffernkarten ${ds.join(', ')}. Lege damit die ${want === 'max' ? 'größte' : 'kleinste'} zweistellige Zahl.`;
        const ok = ds.flatMap(a => ds.filter(b => b !== a && a !== 0).map(b => a * 10 + b));
        return { q, answer: String(want === 'max' ? Math.max(...ok) : Math.min(...ok)),
          hint: want === 'max' ? 'Die größte Ziffer kommt nach vorne zu den Zehnern.' : 'Die kleinste Ziffer kommt nach vorne – aber eine 0 darf nicht vorne stehen.',
          meta: { kind: 'digits', digits: ds, want, len: 2 } }; }
    ]
  });

  // ===================== Plus =====================
  BW.extendTopic('k2', 'plus', {
    1: [
      R => { const n = R.int(2, 10); return N(`${n} + ${n} = ?`, 2 * n, `Das ist eine Verdopplung. Kennst du ${n} + ${n} auswendig?`, `${n}+${n}`); },
      R => { const a = R.int(1, 9); return N(`${a} + ☐ = 10`, 10 - a, `Zehnerfreunde: Welche Zahl ergänzt ${a} zu 10? Zeig es mit den Fingern.`, `10-${a}`); },
      R => { const [a, b, c] = roll(() => [R.int(1, 9), R.int(1, 9), R.int(1, 9)], s => s[0] + s[1] + s[2] <= 20); return N(`${a} + ${b} + ${c} = ?`, a + b + c, `Rechne zuerst ${a} + ${b} = ${a + b}. Dann noch + ${c}.`, `${a}+${b}+${c}`); },
      R => { const a = R.int(1, 9), b = R.int(1, 9), c = R.int(1, 9), d = R.chance(0.25) ? a + b - c : R.int(1, 9);
        return cmpExpr(`${a}+${b}`, `${c}+${d >= 1 ? d : 1}`, 'Rechne beide Seiten aus. Die offene Seite zeigt zur größeren Zahl.'); }
    ],
    2: [
      R => { const n = R.int(5, 9); return N(`${n} + ${n + 1} = ?`, 2 * n + 1, `Fast verdoppeln: ${n} + ${n} = ${2 * n}, dann noch 1 dazu.`, `${n}+${n + 1}`); },
      R => { const [b, s] = roll(() => [R.int(3, 9), R.int(11, 18)], ([b, s]) => s - b >= 2 && s - b <= 9); return N(`☐ + ${b} = ${s}`, s - b, `Rechne rückwärts: ${s} ${M} ${b}.`, `${s}-${b}`); },
      R => { const [a, b] = roll(() => [R.int(3, 9), R.int(3, 9)], ([a, b]) => a + b > 10), s = a + b;
        const wrong = [`${a}+${b + 1}`, `${a - 1}+${b - 1}`, `${b + 1}+${a + 1}`];
        return pickExpr(R, `Welche Aufgabe ergibt ${s}?`, `${a}+${b}`, wrong, 'Rechne jede Aufgabe aus. Nur eine ergibt genau die gesuchte Zahl.'); },
      R => { const a = R.int(3, 9), b = R.int(3, 9); return N(wallQ, a + b, `Rechne ${a} + ${b}.`, `${a}+${b}`, { html: V.wall([['?'], [a, b]]), plain: `Mauer unten ${a} und ${b}` }); }
    ],
    3: [
      R => { const [a, b, c] = roll(() => [R.int(21, 79), R.int(2, 9), R.int(2, 9)], s => s[0] + s[1] + s[2] <= 100); return N(`${a} + ${b} + ${c} = ?`, a + b + c, `Rechne erst ${a} + ${b} = ${a + b}, dann + ${c}.`, `${a}+${b}+${c}`); },
      R => { const a = R.int(21, 89), b = R.int(2, 9), c = R.int(21, 89), d = R.chance(0.2) ? a + b - c : R.int(2, 9);
        return cmpExpr(`${a}+${b}`, `${c}+${d >= 1 && d <= 9 ? d : 5}`, 'Rechne beide Seiten aus und vergleiche dann.'); },
      R => { const [a, b, c] = roll(() => [R.int(2, 20), R.int(2, 20), R.int(2, 20)], ([a, b, c]) => a + 2 * b + c <= 100);
        return N(wallQ, a + 2 * b + c, `Rechne zuerst die mittlere Reihe: ${a} + ${b} und ${b} + ${c}. Dann beide zusammen.`, `${a}+${b}+${b}+${c}`,
          { html: V.wall([['?'], [a + b, ''], [a, b, c]]), plain: `Mauer unten ${a}, ${b}, ${c}` }); },
      R => { const [a, b] = roll(() => [R.int(21, 89), R.int(3, 9)], ([a, b]) => a % 10 + b >= 10 && a + b <= 100);
        return N(`Im Lager liegen ${a} Steine. Du bringst ${b} Steine dazu. Wie viele Steine sind es jetzt?`, a + b, `Rechne ${a} + ${b}. Erst bis zum Zehner ${a - a % 10 + 10}, dann weiter.`, `${a}+${b}`); }
    ],
    4: [
      R => { const a = R.int(11, 89), up = a % 10 ? a - a % 10 + 10 : a;
        return N(`${a} + ☐ = 100`, 100 - a, a % 10 ? `Ergänze erst bis ${up}, dann bis 100.` : 'Ergänze in Zehnerschritten bis 100.', `100-${a}`); },
      R => { const [a, b, c] = roll(() => [R.int(1, 6) * 10, R.int(1, 6) * 10, R.int(1, 6) * 10], s => s[0] + s[1] + s[2] <= 100); return N(`${a} + ${b} + ${c} = ?`, a + b + c, `Rechne mit den Zehnern: ${a / 10} + ${b / 10} + ${c / 10} Zehner.`, `${a}+${b}+${c}`); },
      R => { const [a, b] = roll(() => [R.int(11, 60), R.int(11, 39)], ([a, b]) => a + b <= 99 && a % 10 + b % 10 < 10);
        return N(wallQ, b, `Der obere Stein ist die Summe. Rechne ${a + b} ${M} ${a}.`, `${a + b}-${a}`, { html: V.wall([[a + b], [a, '?']]), plain: `Mauer oben ${a + b}, links ${a}` }); },
      R => { const [a, b] = roll(() => [R.int(11, 79), R.int(11, 79)], ([a, b]) => a + b <= 99 && a % 10 + b % 10 < 10), s = a + b;
        const wrong = [`${a + 10}+${b}`, `${a}+${b - 1}`, `${a - 10}+${b + 1}`, `${a + 1}+${b + 1}`];
        return pickExpr(R, `Welche Aufgabe ergibt ${s}?`, `${a}+${b}`, wrong, 'Rechne erst die Zehner, dann die Einer.'); }
    ],
    5: [
      R => { const a = R.int(1, 7) * 10 + 9, b = roll(() => R.int(11, 60), b => a + b <= 100 && b % 10 !== 0);
        return N(`Rechne geschickt: ${a} + ${b} = ?`, a + b, `${a} ist fast ${a + 1}. Rechne ${a + 1} + ${b} und nimm dann 1 weg.`, `${a}+${b}`); },
      R => { const p = () => roll(() => [R.int(15, 60), R.int(15, 40)], ([a, b]) => a + b <= 100); const [a, b] = p(), [c, d] = R.chance(0.2) ? [a + 1, b - 1] : p();
        return cmpExpr(`${a}+${b}`, `${c}+${d}`, 'Rechne beide Seiten aus. Tipp: Manchmal reicht es, die Zahlen zu vergleichen.'); },
      R => { const [a, b, c] = roll(() => [R.int(5, 25), R.int(5, 25), R.int(5, 25)], ([a, b, c]) => a + 2 * b + c <= 100);
        return N(wallQ, a + 2 * b + c, `Rechne zuerst die mittlere Reihe aus: ${a} + ${b} und ${b} + ${c}.`, `${a}+${b}+${b}+${c}`, { html: V.wall([['?'], ['', ''], [a, b, c]]), plain: `Mauer unten ${a}, ${b}, ${c}` }); },
      R => { const [a, b] = roll(() => [R.int(15, 69), R.int(12, 49)], ([a, b]) => a + b <= 100 && a % 10 + b % 10 >= 10);
        return N(`${a} + ☐ = ${a + b}`, b, `Rechne ${a + b} ${M} ${a}. Oder zähle von ${a} aus hoch.`, `${a + b}-${a}`); }
    ]
  });

  // ===================== Minus =====================
  BW.extendTopic('k2', 'minus', {
    1: [
      R => { const a = R.int(1, 9); return N(`10 ${M} ☐ = ${10 - a}`, a, `Zehnerfreunde: ${10 - a} und wie viel ergeben 10?`, `10-${10 - a}`); },
      R => { const [a, b, c] = roll(() => [R.int(10, 20), R.int(1, 6), R.int(1, 6)], ([a, b, c]) => a - b - c >= 0); return N(`${a} ${M} ${b} ${M} ${c} = ?`, a - b - c, `Rechne erst ${a} ${M} ${b} = ${a - b}, dann ${M} ${c}.`, `${a}-${b}-${c}`); },
      R => { const [a, b] = roll(() => [R.int(2, 12), R.int(4, 20)], ([a, b]) => b > a); return N(`Wie viel mehr ist ${b} als ${a}?`, b - a, `Zähle von ${a} bis ${b} hoch, oder rechne ${b} ${M} ${a}.`, `${b}-${a}`); },
      R => { const a = R.int(10, 20), b = R.int(1, 9), c = R.int(10, 20), d = R.chance(0.25) ? c - (a - b) : R.int(1, 9);
        return cmpExpr(`${a}-${b}`, `${c}-${d >= 0 && d <= 9 ? d : 4}`, 'Rechne beide Seiten aus und vergleiche.'); }
    ],
    2: [
      R => { const [b, d] = roll(() => [R.int(2, 9), R.int(2, 9)], ([b, d]) => b + d > 10); return N(`☐ ${M} ${b} = ${d}`, b + d, `Rechne rückwärts mit Plus: ${d} + ${b}.`, `${d}+${b}`); },
      R => { const a = R.int(3, 9), b = R.int(11, 18); return N(`Wie groß ist der Unterschied zwischen ${a} und ${b}?`, b - a, `Zähle von ${a} bis ${b}: erst bis 10, dann weiter.`, `${b}-${a}`); },
      R => { const [a, b] = roll(() => [R.int(11, 18), R.int(3, 9)], ([a, b]) => b > a % 10), d = a - b;
        const wrong = [`${a}-${b - 1}`, `${a + 1}-${b - 1}`, `${a - 1}-${b + 1}`];
        return pickExpr(R, `Welche Aufgabe ergibt ${d}?`, `${a}-${b}`, wrong, 'Rechne jede Aufgabe aus.'); },
      R => { const a = R.int(11, 19); return N(`${a} ${M} ☐ = 10`, a - 10, `Wie viele musst du von ${a} wegnehmen, damit 10 übrig bleiben?`, `${a}-10`); }
    ],
    3: [
      R => { const [a, b, c] = roll(() => [R.int(30, 99), R.int(2, 9), R.int(2, 9)], s => s[0] - s[1] - s[2] >= 10); return N(`${a} ${M} ${b} ${M} ${c} = ?`, a - b - c, `Rechne erst ${a} ${M} ${b} = ${a - b}, dann ${M} ${c}.`, `${a}-${b}-${c}`); },
      R => { const a = R.int(20, 80), b = a + R.int(5, 19); return N(`Wie viel fehlt von ${a} bis ${b}?`, b - a, `Gehe von ${a} zum nächsten Zehner und dann weiter bis ${b}.`, `${b}-${a}`); },
      R => { const t = R.int(30, 99), a = R.int(5, t - 5); return N(wallQ, t - a, `Der obere Stein ist die Summe. Also: ${t} ${M} ${a}.`, `${t}-${a}`, { html: V.wall([[t], [a, '?']]), plain: `Mauer oben ${t}, links ${a}` }); },
      R => { const a = R.int(21, 99), b = R.int(2, 9), c = R.int(21, 99), d = R.int(2, 9); return cmpExpr(`${a}-${b}`, `${c}-${d}`, 'Rechne beide Seiten aus und vergleiche.'); }
    ],
    4: [
      R => { const a = R.int(11, 89); return N(`100 ${M} ${a} = ?`, 100 - a, `Denk an die Ergänzung: ${a} + ? = 100.`, `100-${a}`); },
      R => { const [a, b, c] = roll(() => [R.int(5, 10) * 10, R.int(1, 4) * 10, R.int(1, 4) * 10], s => s[0] - s[1] - s[2] >= 0); return N(`${a} ${M} ${b} ${M} ${c} = ?`, a - b - c, 'Rechne mit Zehnern wie mit Einern.', `${a}-${b}-${c}`); },
      R => { const [a, b] = roll(() => [R.int(40, 99), R.int(11, 60)], ([a, b]) => a - b >= 5); return N(`Dein Turm ist ${a} Blöcke hoch, der von deinem Freund ${b} Blöcke. Wie viele Blöcke ist dein Turm höher?`, a - b, `Rechne ${a} ${M} ${b}.`, `${a}-${b}`); },
      R => { const [a, b] = roll(() => [R.int(35, 99), R.int(11, 30)], ([a, b]) => b % 10 <= a % 10), d = a - b;
        const wrong = [`${a}-${b + 10}`, `${a}-${b - 1}`, `${a + 2}-${b}`, `${a - 10}-${b - 1}`];
        return pickExpr(R, `Welche Aufgabe ergibt ${d}?`, `${a}-${b}`, wrong, 'Rechne erst die Zehner, dann die Einer.'); }
    ],
    5: [
      R => { const [a, b, c] = roll(() => [R.int(20, 60), R.int(11, 39), R.int(11, 49)], ([a, b, c]) => a + b <= 100 && a + b - c >= 0); return N(`${a} + ${b} ${M} ${c} = ?`, a + b - c, `Rechne von links nach rechts: erst ${a} + ${b} = ${a + b}.`, `${a}+${b}-${c}`); },
      R => { const b = R.int(1, 7) * 10 + 9, a = roll(() => R.int(b + 5, 99), a => a % 10 < 9); return N(`Rechne geschickt: ${a} ${M} ${b} = ?`, a - b, `${b} ist fast ${b + 1}. Rechne ${a} ${M} ${b + 1} und gib dann 1 dazu.`, `${a}-${b}`); },
      R => { const p = () => roll(() => [R.int(40, 99), R.int(11, 39)], ([a, b]) => a % 10 < b % 10); const [a, b] = p(), [c, d] = p(); return cmpExpr(`${a}-${b}`, `${c}-${d}`, 'Rechne beide Seiten aus und vergleiche.'); },
      R => { const [a, d] = roll(() => [R.int(40, 99), R.int(11, 60)], ([a, d]) => a - d >= 11 && a % 10 < d % 10); return N(`${a} ${M} ☐ = ${d}`, a - d, `Rechne ${a} ${M} ${d}.`, `${a}-${d}`); }
    ]
  });

  // ===================== Einmaleins =====================
  const legs = (R, id, name, plural, n, leg) => N(`${n} ${plural}. ${name === 'Spinne' ? 'Eine' : 'Ein' + (name === 'Kuh' ? 'e' : '')} ${name} hat ${leg} Beine. Wie viele Beine sind das zusammen?`, n * leg,
    `Für jedes Tier ${leg} Beine: ${n} · ${leg}.`, `${n}*${leg}`, id ? { html: icons(id, n), plain: `${n} ${plural}` } : {});
  const repAdd = (R, rows) => {
    const n = R.pick(rows), k = roll(() => R.int(3, 5), k => k !== n), sum = Array(k).fill(n).join(' + ');
    const labels = R.shuffle([`${k} · ${n}`, `${k + 1} · ${n}`, `${k} + ${n}`, `${k - 1} · ${n}`].slice(0, 3));
    return C(`Welche Malaufgabe passt zu ${sum}?`, labels, `${k} · ${n}`, `Zähle, wie oft die ${n} dasteht. So oft nimmst du ${n}.`, { kind: 'repAdd', n, k });
  };
  const claimMul = (R, rows) => {
    const row = R.pick(rows), k = R.int(2, 10), p = k * row, shown = R.chance(0.5) ? p : R.pick([p + row, p - row, p + 1, p - 1, p + 2].filter(x => x > 0));
    return claim(`${k}*${row}`, shown, `Rechne selbst: ${k} · ${row}. Vergleiche dann mit der Zahl.`);
  };
  BW.extendTopic('k2', 'mal', {
    1: [
      R => { const row = R.pick([2, 5, 10]), k = roll(() => R.int(2, 5), k => k * row <= 50); return N('Wie viele Blöcke sind das?', k * row, `${k} Reihen mit je ${row} Blöcken: Zähle in ${row}er-Schritten.`, `${k}*${row}`, { html: V.array(k, row), plain: `${k} Reihen mit je ${row} Blöcken` }); },
      R => legs(R, 'huhn', 'Huhn', 'Hühner', R.int(2, 8), 2),
      R => repAdd(R, [2, 5, 10]),
      R => { const k = R.int(1, 9); return N(`${k} · 10 = ${k * 10}. Wie viel ist ${k + 1} · 10?`, (k + 1) * 10, `Eine 10 mehr: ${k * 10} + 10.`, `${k + 1}*10`); }
    ],
    2: [
      R => legs(R, 'kuh', 'Kuh', 'Kühe', R.int(2, 8), 4),
      R => { const n = R.int(2, 10); return N(`Eine Lore hat 4 Räder. Wie viele Räder haben ${n} Loren?`, 4 * n, `Für jede Lore 4 Räder: ${n} · 4.`, `${n}*4`); },
      R => repAdd(R, [2, 3, 4, 5, 10]),
      R => { const row = R.pick([3, 4]), k = R.int(2, 6); return N('Wie viele Blöcke sind das?', k * row, `Zähle die Reihen (${k}) und die Blöcke in einer Reihe (${row}). Rechne ${k} · ${row}.`, `${k}*${row}`, { html: V.array(k, row), plain: `${k} Reihen mit je ${row} Blöcken` }); }
    ],
    3: [
      R => { const w = R.int(2, 10); return N(`Wie viele Tage haben ${w} Wochen?`, 7 * w, `1 Woche hat 7 Tage. Rechne ${w} · 7.`, `${w}*7`); },
      R => { const [k, row] = distinct(R, 2, 3, 9);
        return pickExpr(R, `Welche Aufgabe hat dasselbe Ergebnis wie ${k} · ${row}?`, `${row}*${k}`, [`${k}+${row}`, `${row}*${row}`], 'Tauschaufgabe: Wenn du die Zahlen tauschst, bleibt das Ergebnis gleich.'); },
      R => { const row = R.int(3, 9), k = R.int(2, 9); return N(`${k} · ${row} = ${k * row}. Wie viel ist ${k + 1} · ${row}?`, (k + 1) * row, `Nachbaraufgabe: Eine ${row} mehr. Rechne ${k * row} + ${row}.`, `${k + 1}*${row}`); },
      R => claimMul(R, [3, 4, 6, 7, 8, 9])
    ],
    4: [
      R => { const row = R.int(3, 9), k = R.int(2, 10); return N(`Ich denke mir eine Zahl. Ich nehme sie mal ${row} und bekomme ${k * row}. Welche Zahl ist es?`, k, `Gehe die ${row}er-Reihe durch, bis du bei ${k * row} bist.`, `${k * row}/${row}`); },
      R => legs(R, null, 'Spinne', 'Spinnen', R.int(2, 10), 8),
      R => { const [k, row] = [R.int(2, 9), R.int(3, 9)], p = k * row;
        const wrong = [`${k}*${row + 1}`, `${k + 1}*${row}`, `${k - 1}*${row + 1}`, `${k + 1}*${row - 1}`];
        return pickExpr(R, `Welche Aufgabe ergibt ${p}?`, `${k}*${row}`, wrong, 'Rechne jede Malaufgabe aus.'); },
      R => claimMul(R, [6, 7, 8, 9])
    ],
    5: [
      R => { const row = R.int(2, 10), k = R.int(2, 10); return N(`${k * row} Äpfel werden gerecht an ${row} Kinder verteilt. Wie viele Äpfel bekommt jedes Kind?`, k, `Frage dich: ${row} mal wie viel ist ${k * row}?`, `${k * row}/${row}`); },
      R => { const row = R.int(3, 9), k = R.int(2, 10), p = k * row, shown = R.chance(0.5) ? k : k + R.pick([1, -1, 2]);
        return claim(`${p}/${row}`, Math.max(1, shown), `Prüfe mit der Malaufgabe: ${row} · Ergebnis muss ${p} ergeben.`); },
      R => { const row = R.int(3, 9), k = R.int(2, 10); return N(`Wie oft passt die ${row} in ${k * row}?`, k, `Zähle in ${row}er-Schritten bis ${k * row}.`, `${k * row}/${row}`); },
      R => { const [k, row] = roll(() => [R.int(2, 9), R.int(2, 9)], ([k, row]) => 2 * k * row <= 100); return N(`Wie viel ist das Doppelte von ${k} · ${row}?`, 2 * k * row, `Rechne erst ${k} · ${row} = ${k * row}, dann verdoppeln.`, `2*${k}*${row}`); }
    ]
  });

  // ===================== Uhrzeit =====================
  const time = (h, m) => `${h}:${String(m).padStart(2, '0')} Uhr`;
  const hh = x => ((x - 1 + 1200) % 12) + 1;
  const shift = (h, m, add) => { const t = ((h % 12) * 60 + m + add + 7200) % 720; return [Math.floor(t / 60) || 12, t % 60]; };
  function clockOpts(R, h, m, n) {
    const set = new Set([time(h, m)]);
    const c = R.shuffle([[hh(h + 1), m], [hh(h - 1), m], [m === 0 ? 12 : m / 5, (h % 12) * 5], shift(h, m, 15), shift(h, m, 30), shift(h, m, -15), shift(h, m, 45), [hh(h + 6), m]]);
    for (const [a, b] of c) { if (set.size >= (n || 4)) break; if (b % 5 === 0 && Number.isInteger(a)) set.add(time(a, b)); }
    return R.shuffle([...set]);
  }
  const parse = s => s.match(/(\d+):(\d+)/).slice(1).map(Number);
  const clockPic = (R, h, m, hint) => {
    const ch = clockOpts(R, h, m, 4);
    return { type: 'choice', q: `Welche Uhr zeigt ${time(h, m)}?`, choices: ch, choiceHTML: ch.map(c => V.clockFace(...parse(c))), plain: `Uhr für ${time(h, m)}`,
      answer: time(h, m), hint, meta: { kind: 'clock', h, m, add: 0 } };
  };
  const later = (R, h, m, add, q, hint) => {
    const [h2, m2] = shift(h, m, add);
    return { type: 'choice', q, html: V.clock(h, m), plain: `${q} (${time(h, m)})`, choices: clockOpts(R, h2, m2, 4), answer: time(h2, m2), hint, meta: { kind: 'clock', h, m, add } };
  };
  BW.extendTopic('k2', 'uhr', {
    1: [
      R => clockPic(R, R.int(1, 12), 0, 'Bei einer vollen Stunde zeigt der lange Zeiger auf die 12. Der kurze Zeiger zeigt die Stunde.'),
      R => { const h = R.int(1, 12); return later(R, h, 0, 60, `Es ist ${time(h, 0)}. Wie spät ist es in einer Stunde?`, 'In einer Stunde geht der kurze Zeiger eine Zahl weiter.'); },
      R => fact(R, ['hmin', 'tagh', 'woche', 'jahr'], '1 Stunde = 60 Minuten · 1 Tag = 24 Stunden · 1 Woche = 7 Tage · 1 Jahr = 12 Monate.')
    ],
    2: [
      R => clockPic(R, R.int(1, 12), R.pick([0, 30, 30]), 'Bei halb zeigt der lange Zeiger nach unten auf die 6.'),
      R => { const h = R.int(1, 12), m = R.pick([0, 30]); return later(R, h, m, 660, `Es ist ${time(h, m)}. Wie spät war es vor einer Stunde?`, 'Vor einer Stunde stand der kurze Zeiger eine Zahl weiter hinten.'); },
      R => { const h = R.int(1, 12), m = R.pick([0, 30]); return later(R, h, m, 30, `Es ist ${time(h, m)}. Wie spät ist es in einer halben Stunde?`, 'Eine halbe Stunde sind 30 Minuten. Der lange Zeiger macht eine halbe Runde.'); },
      R => fact(R, ['hmin', 'halbh', 'tagh', 'woche'], '1 Stunde = 60 Minuten, eine halbe Stunde = 30 Minuten.')
    ],
    3: [
      R => clockPic(R, R.int(1, 12), R.pick([0, 15, 30, 45]), 'Viertel nach: langer Zeiger auf der 3. Halb: auf der 6. Viertel vor: auf der 9.'),
      R => { const h = R.int(1, 12), m = R.pick([0, 15, 30, 45]); return later(R, h, m, 15, `Es ist ${time(h, m)}. Wie spät ist es in einer Viertelstunde?`, 'Eine Viertelstunde sind 15 Minuten. Der lange Zeiger geht 3 Zahlen weiter.'); },
      R => fact(R, ['viertelh', 'dreiv', 'halbh', 'hmin'], 'Viertelstunde = 15 min · halbe Stunde = 30 min · Dreiviertelstunde = 45 min.'),
      R => { const h = R.int(1, 11), m = R.pick([0, 15, 30]), d = R.pick([15, 30, 45].filter(x => m + x <= 60)), [h2, m2] = shift(h, m, d);
        return { q: `Wie viele Minuten sind es von ${time(h, m)} bis ${time(h2, m2)}?`, answer: String(d), unit: 'min', hint: 'Zähle in Viertelstunden: Jede Viertelstunde sind 15 Minuten.', meta: { kind: 'clockSpan', h, m, h2, m2 } }; }
    ],
    4: [
      R => clockPic(R, R.int(1, 12), R.int(0, 11) * 5, 'Zähle beim langen Zeiger in 5er-Schritten: 1 → 5, 2 → 10, 3 → 15 …'),
      R => { const k = R.int(2, 5); return N(`Ein Spieltag dauert 20 Minuten. Wie viele Minuten dauern ${k} Spieltage?`, 20 * k, `Rechne ${k} · 20. Zähle in 20er-Schritten.`, `${k}*20`); },
      R => { const h = R.int(1, 12), m = R.int(0, 11) * 5, x = R.pick([5, 10, 15, 20, 30]); return later(R, h, m, 720 - x, `Es ist ${time(h, m)}. Wie spät war es vor ${x} Minuten?`, `Gehe mit dem langen Zeiger ${x / 5} Striche zurück.`); },
      R => fact(R, ['minsek', 'dreiv', 'tagh', 'tagmin'])
    ],
    5: [
      R => { const a = R.int(1, 9), b = R.int(a + 2, 12); return N(`Wie viele Stunden sind es von ${a} Uhr bis ${b} Uhr?`, b - a, `Zähle die Stunden: ${a}, ${a + 1}, … bis ${b}.`, `${b}-${a}`, { unit: 'h' }); },
      R => { const m = R.int(1, 8) * 5; return N(`Wie viele Minuten sind 1 Stunde und ${m} Minuten?`, 60 + m, `1 Stunde = 60 Minuten. Dazu kommen ${m} Minuten.`, `60+${m}`, { unit: 'min' }); },
      R => clockPic(R, R.int(1, 12), R.int(0, 11) * 5, 'Lies zuerst den kurzen Zeiger (Stunde), dann den langen (Minuten).'),
      R => { const h = R.int(1, 12), m = R.int(0, 11) * 5, x = R.pick([25, 35, 40, 50, 55]); return later(R, h, m, x, `Es ist ${time(h, m)}. Wie spät ist es in ${x} Minuten?`, 'Rechne bis zur nächsten vollen Stunde, dann den Rest.'); }
    ]
  });

  // ===================== Geld =====================
  const eur = v => `${v} €`, money = v => v >= 100 ? `${v / 100} €` : `${v} ct`;
  const coinsQ = (amount, euro) => ({ q: `Du willst genau ${euro ? amount + ' €' : amount + ' ct'} bezahlen. Wie viele ${euro ? 'Scheine und Münzen' : 'Münzen'} brauchst du mindestens?`,
    answer: String([50, 20, 10, 5, 2, 1].reduce((s, c) => { s.n += Math.floor(s.r / c); s.r %= c; return s; }, { n: 0, r: amount }).n),
    hint: `Nimm immer zuerst das größte Geldstück, das noch passt: ${euro ? '50 €, 20 €, 10 €, 5 €, 2 €, 1 €' : '50 ct, 20 ct, 10 ct, 5 ct, 2 ct, 1 ct'}.`,
    meta: { kind: 'coins', amount } });
  BW.extendTopic('k2', 'geld', {
    1: [
      R => { const v = distinct(R, 3, 1, 50); return pickMax('Welcher Betrag ist am größten?', v, v.map(eur), 'max', 'Vergleiche die Zahlen: Wer mehr Zehner hat, ist mehr Geld.'); },
      R => { const c = R.pick([2, 5, 10]), k = roll(() => R.int(2, 10), k => c * k <= 50); return N(`Wie viele ${c}-€-${c >= 5 ? 'Scheine' : 'Münzen'} ergeben zusammen ${c * k} €?`, k, `Zähle in ${c}er-Schritten bis ${c * k}.`, `${c * k}/${c}`); },
      R => { const [a, b] = roll(() => [R.int(2, 15), R.int(2, 9)], ([a, b]) => a + b <= 20); return N(`Du hast ${a} €. Oma schenkt dir ${b} €. Wie viel Geld hast du jetzt?`, a + b, `Es kommt Geld dazu: ${a} + ${b}.`, `${a}+${b}`, { unit: '€' }); }
    ],
    2: [
      R => coinsQ(R.int(3, 99), false),
      R => { const v = roll(() => R.shuffle([5, 10, 20, 50, 100, 200, 500]).slice(0, 3), s => new Set(s).size === 3), want = R.pick(['max', 'min']);
        return pickMax(want === 'max' ? 'Was ist am meisten Geld?' : 'Was ist am wenigsten Geld?', v, v.map(money), want, '1 € sind 100 ct. Ein Euro ist also mehr als jede Cent-Münze.'); },
      R => { const [a, b] = roll(() => [R.int(10, 60), R.int(5, 35)], ([a, b]) => a + b < 100); return N(`Du hast ${a} ct und findest noch ${b} ct. Wie viele Cent hast du jetzt?`, a + b, `Rechne ${a} + ${b}.`, `${a}+${b}`, { unit: 'ct' }); }
    ],
    3: [
      R => { const [k, p] = roll(() => [R.int(2, 6), R.int(3, 15)], ([k, p]) => k * p <= 100); return N(`Ein Brot kostet ${p} €. Wie viel kosten ${k} Brote?`, k * p, `${k} Brote zu je ${p} €: ${k} · ${p}.`, `${k}*${p}`, { unit: '€' }); },
      R => { const v = roll(() => [R.int(5, 40), R.int(5, 40), R.int(5, 30)], s => s[0] + s[1] + s[2] <= 100); return { q: `In deiner Spardose sind ${v[0]} €. Du bekommst noch ${v[1]} € und ${v[2]} € dazu. Wie viel Euro hast du jetzt?`,
        answer: String(v[0] + v[1] + v[2]), unit: '€', hint: 'Zähle die Beträge nacheinander zusammen.', meta: { kind: 'sum', parts: v } }; },
      R => { const [n, b] = roll(() => [R.int(30, 99), R.int(11, 60)], ([n, b]) => n - b >= 3); return N(`Du hast ${n} € gespart. Du kaufst einen Bogen für ${b} €. Wie viel Geld hast du noch?`, n - b, `Rechne ${n} ${M} ${b}.`, `${n}-${b}`, { unit: '€' }); }
    ],
    4: [
      R => { const k = R.pick([2, 3, 4, 5]), q = R.int(2, Math.floor(100 / k)); return N(`${k * q} € werden gerecht an ${k} Kinder verteilt. Wie viel bekommt jedes Kind?`, q, `Frage dich: ${k} mal wie viel ist ${k * q}?`, `${k * q}/${k}`, { unit: '€' }); },
      R => { const p = R.pick([5, 10, 20]), k = roll(() => R.int(2, 9), k => k * p <= 100); return N(`Eine Fackel kostet ${p} ct. Wie viel kosten ${k} Fackeln?`, k * p, `Rechne ${k} · ${p}.`, `${k}*${p}`, { unit: 'ct' }); },
      R => coinsQ(R.int(6, 99), true)
    ],
    5: [
      R => { const [a, p] = roll(() => [R.int(20, 70), R.int(30, 99)], ([a, p]) => p > a + 2); return N(`Du hast ${a} €. Ein Sattel kostet ${p} €. Wie viel Geld fehlt dir noch?`, p - a, `Ergänze von ${a} bis ${p}.`, `${p}-${a}`, { unit: '€' }); },
      R => { const [k, p, c] = roll(() => [R.int(2, 4), R.int(5, 20), R.pick([50, 100])], ([k, p, c]) => c - k * p >= 1); return N(`Du kaufst ${k} Laternen zu je ${p} €. Du bezahlst mit ${c} €. Wie viel Geld bekommst du zurück?`, c - k * p, `Rechne zuerst ${k} · ${p}. Ziehe das dann von ${c} ab.`, `${c}-${k}*${p}`, { unit: '€' }); },
      R => coinsQ(R.int(30, 99), true)
    ]
  });

  // ===================== Längen =====================
  const OBJ = [['ein Bleistift', '15 cm', ['15 m', '1 m']], ['eine Tür (Höhe)', '2 m', ['2 cm', '20 m']], ['ein Radiergummi', '4 cm', ['4 m', '40 cm']],
    ['ein Schulbus', '12 m', ['12 cm', '120 cm']], ['dein Schuh', '20 cm', ['2 m', '2 cm']], ['ein Lineal', '30 cm', ['3 m', '3 cm']],
    ['ein Teelöffel', '12 cm', ['12 m', '1 m']], ['ein Bett (Länge)', '2 m', ['20 cm', '20 m']], ['ein Kind (Größe)', '130 cm', ['13 cm', '13 m']],
    ['ein Klassenzimmer (Länge)', '9 m', ['9 cm', '90 cm']], ['ein Buch (Höhe)', '25 cm', ['25 m', '2 cm']], ['ein Fußballtor (Breite)', '7 m', ['7 cm', '70 cm']]];
  const estimate = R => { const [o, a, w] = R.pick(OBJ); return C(`Wie lang ist ungefähr ${o}?`, R.shuffle([a, ...w]), a, 'Denk an dein Lineal: 30 cm. Und an eine große Tür: etwa 2 m.', { kind: 'estimate', obj: o }); };
  const lenLabel = cm => cm % 100 === 0 ? `${cm / 100} m` : cm > 100 ? `${Math.floor(cm / 100)} m ${cm % 100} cm` : `${cm} cm`;
  BW.extendTopic('k2', 'laenge', {
    1: [
      estimate,
      R => { const v = distinct(R, 3, 3, 30); return pickMax('Welcher Stab ist am längsten?', v, v.map(x => `${x} cm`), 'max', 'Die größte Zahl ist der längste Stab.'); },
      R => { const [a, b] = distinct(R, 2, 3, 20).sort((x, y) => x - y); return N(`Ein Stab ist ${a} cm lang, ein anderer ${b} cm. Wie viele cm ist der lange Stab länger?`, b - a, `Rechne ${b} ${M} ${a}.`, `${b}-${a}`, { unit: 'cm' }); }
    ],
    2: [
      estimate,
      R => { const p = R.pick([10, 20, 25, 50]); return N(`Wie viele ${p}-cm-Stücke ergeben zusammen 1 m?`, 100 / p, `1 m = 100 cm. Zähle in ${p}er-Schritten bis 100.`, `100/${p}`); },
      R => { const k = R.int(2, 9); return N(`Ein Block ist 1 m lang. Du legst ${k} Blöcke in eine Reihe. Wie lang ist die Reihe?`, k, 'Jeder Block ist 1 m lang. Zähle die Blöcke.', `${k}*1`, { unit: 'm', html: icons('stein', k), plain: `${k} Blöcke` }); },
      R => { const [a, b] = roll(() => [R.int(1, 9), R.int(1, 9)], ([a, b]) => a + b <= 15); return N(`${a} m + ${b} m = ?`, a + b, `Rechne ${a} + ${b}. Die Einheit bleibt m.`, `${a}+${b}`, { unit: 'm' }); }
    ],
    3: [
      R => { const c = R.int(1, 19) * 5; return N(`${c} cm + ☐ cm = 1 m`, 100 - c, `1 m = 100 cm. Ergänze ${c} bis 100.`, `100-${c}`, { unit: 'cm' }); },
      R => fact(R, ['halbm', 'viertelm', 'mcm'], '1 m = 100 cm · ein halber Meter = 50 cm · ein viertel Meter = 25 cm.'),
      R => { const v = roll(() => [R.int(20, 99), R.pick([100, 200]), R.int(101, 180)], s => new Set(s).size === 3), want = R.pick(['max', 'min']);
        return pickMax(want === 'max' ? 'Was ist am längsten?' : 'Was ist am kürzesten?', v, v.map(lenLabel), want, 'Rechne alles in cm um: 1 m = 100 cm.'); }
    ],
    4: [
      R => { const p = R.pick([2, 3, 4, 5]), k = R.int(2, 10); return N(`Ein Zaunteil ist ${p} m lang. Wie viele Teile brauchst du für ${p * k} m Zaun?`, k, `Wie oft passt ${p} in ${p * k}?`, `${p * k}/${p}`); },
      R => { const k = R.pick([2, 4, 5, 10]); return N(`Du teilst 1 m Seil in ${k} gleich lange Stücke. Wie lang ist jedes Stück?`, 100 / k, `1 m = 100 cm. Teile 100 durch ${k}.`, `100/${k}`, { unit: 'cm' }); },
      estimate
    ],
    5: [
      R => { const k = R.pick([2, 4, 5]), q = R.int(3, Math.floor(99 / k)); return N(`Ein Seil ist ${k * q} cm lang. Du schneidest es in ${k} gleich lange Stücke. Wie lang ist jedes Stück?`, q, `Rechne ${k * q} : ${k}.`, `${k * q}/${k}`, { unit: 'cm' }); },
      R => { const [k, p] = roll(() => [R.int(2, 5), R.int(10, 40)], ([k, p]) => k * p <= 100); return N(`Du legst ${k} Bretter aneinander. Jedes ist ${p} cm lang. Wie lang ist die Reihe?`, k * p, `Rechne ${k} · ${p}.`, `${k}*${p}`, { unit: 'cm' }); },
      R => { const [a, b] = roll(() => [R.int(40, 99), R.int(15, 80)], ([a, b]) => a - b >= 5); return N(`Dein Weg zur Mine ist ${a} m lang. Du bist schon ${b} m gelaufen. Wie weit ist es noch?`, a - b, `Rechne ${a} ${M} ${b}.`, `${a}-${b}`, { unit: 'm' }); }
    ]
  });

  // ===================== mehr Sachaufgaben =====================
  const S = BW.findTopic('k2', 'sach2').sach;
  const more = {
    1: [
      R => { const [a, b] = roll(() => [R.int(3, 12), R.int(2, 8)], ([a, b]) => a + b <= 20); return [`In deinem Stall stehen ${a} Kühe und ${b} Schweine. Wie viele Tiere sind das zusammen?`, a + b, 'Alle Tiere zusammen: plus.', `${a}+${b}`]; },
      R => { const a = R.int(8, 20), b = R.int(2, a - 2); return [`Auf der Weide stehen ${a} Schafe. ${b} Schafe laufen weg. Wie viele Schafe bleiben?`, a - b, 'Es werden weniger: minus.', `${a}-${b}`]; },
      R => { const a = R.int(8, 20), b = R.int(2, a - 2); return [`Dein Turm ist ${a} Blöcke hoch. Du nimmst ${b} Blöcke wieder ab. Wie hoch ist er jetzt?`, a - b, 'Du nimmst Blöcke weg: minus.', `${a}-${b}`]; },
      R => { const [a, b] = roll(() => [R.int(2, 12), R.int(2, 8)], ([a, b]) => a + b <= 20); return [`Im Ofen liegen ${a} Brote. Du backst noch ${b} Brote. Wie viele Brote hast du?`, a + b, 'Es kommen Brote dazu: plus.', `${a}+${b}`]; },
      R => { const a = R.int(2, 9); return [`Du hast 10 Pfeile. Du schießt ${a} Pfeile ab. Wie viele hast du noch?`, 10 - a, 'Denk an die Zehnerfreunde.', `10-${a}`]; },
      R => { const [a, b] = roll(() => [R.int(2, 12), R.int(2, 8)], ([a, b]) => a + b <= 20); return [`Du findest ${a} Kohle in der Höhle und ${b} Kohle am Berg. Wie viel Kohle ist das?`, a + b, 'Zusammenzählen: plus.', `${a}+${b}`]; }
    ],
    2: [
      R => { const k = R.int(2, 9); return [`Für ein Bett brauchst du 3 Wolle. Wie viel Wolle brauchst du für ${k} Betten?`, 3 * k, `Für jedes Bett 3 Wolle: ${k} · 3.`, `${k}*3`]; },
      R => { const k = R.int(2, 9); return [`Aus 1 Kohle und 1 Stock bekommst du 4 Fackeln. Du machst das ${k}-mal. Wie viele Fackeln hast du?`, 4 * k, `Jedes Mal 4 Fackeln: ${k} · 4.`, `${k}*4`]; },
      R => { const k = R.int(2, 10); return [`Du pflanzt ${k} Reihen Weizen mit je 5 Pflanzen. Wie viele Pflanzen sind das?`, 5 * k, `Rechne ${k} · 5.`, `${k}*5`]; },
      R => { const k = R.int(2, 10); return [`In jede Kiste passen 10 Äpfel. Wie viele Äpfel passen in ${k} Kisten?`, 10 * k, `Rechne ${k} · 10.`, `${k}*10`]; },
      R => { const k = R.int(2, 10); return [`${k} Freunde bekommen je 2 Kekse. Wie viele Kekse sind das?`, 2 * k, `Für jeden 2 Kekse: ${k} · 2.`, `${k}*2`]; },
      R => { const k = R.int(2, 5); return [`Für eine Treppe brauchst du 6 Bretter. Wie viele Bretter brauchst du für ${k} Treppen?`, 6 * k, `Rechne ${k} · 6. Tipp: ${k} · 5 + ${k}.`, `${k}*6`]; }
    ],
    3: [
      R => { const [a, b] = roll(() => [R.int(15, 70), R.int(11, 30)], ([a, b]) => a + b <= 100); return [`Dein Zaun ist ${a} Blöcke lang. Du baust ${b} Blöcke dazu. Wie lang ist er jetzt?`, a + b, `Rechne ${a} + ${b}.`, `${a}+${b}`]; },
      R => { const [a, b] = roll(() => [R.int(12, 60), R.int(12, 39)], ([a, b]) => a + b <= 100); return [`In der Mine findest du ${a} Kohle und ${b} Eisenerz. Wie viele Erze sind das zusammen?`, a + b, `Rechne ${a} + ${b}.`, `${a}+${b}`]; },
      R => { const a = R.int(30, 99), b = R.int(11, a - 5); return [`Auf deiner Farm wachsen ${a} Karotten. Du erntest ${b}. Wie viele wachsen noch?`, a - b, `Rechne ${a} ${M} ${b}.`, `${a}-${b}`]; },
      R => { const a = R.int(15, 59); return [`Ein voller Stapel hat 64 Blöcke. Du hast ${a} Blöcke. Wie viele fehlen bis zum vollen Stapel?`, 64 - a, `Ergänze von ${a} bis 64.`, `64-${a}`]; },
      R => { const [a, b] = roll(() => [R.int(20, 70), R.int(11, 29)], ([a, b]) => a + b <= 100); return [`Ein Händler hat ${a} Smaragde. Du gibst ihm noch ${b} Smaragde. Wie viele hat er jetzt?`, a + b, `Rechne ${a} + ${b}.`, `${a}+${b}`]; },
      R => { const a = R.int(40, 99), b = R.int(12, a - 10); return [`Du hast ${a} Glas. Für dein Gewächshaus verbaust du ${b} Glas. Wie viel Glas bleibt übrig?`, a - b, `Rechne ${a} ${M} ${b}.`, `${a}-${b}`]; }
    ],
    4: [
      R => { const k = R.int(2, 10); return [`Für ein Brot brauchst du 3 Weizen. Du hast ${3 * k} Weizen. Wie viele Brote kannst du backen?`, k, `Wie oft passt die 3 in ${3 * k}?`, `${3 * k}/3`]; },
      R => { const k = R.int(2, 10); return [`Für ein Zauntor brauchst du 4 Stöcke. Du hast ${4 * k} Stöcke. Wie viele Tore kannst du bauen?`, k, `Wie oft passt die 4 in ${4 * k}?`, `${4 * k}/4`]; },
      R => { const k = R.int(2, 9); return [`Ein Fenster hat ${k} Reihen mit je 6 Glasscheiben. Wie viele Scheiben sind das?`, 6 * k, `Rechne ${k} · 6.`, `${k}*6`]; },
      R => { const k = R.int(2, 5), e = R.int(2, 10); return [`Du hängst ${k * e} Fackeln gleichmäßig an ${k} Wände. Wie viele Fackeln hängen an jeder Wand?`, e, `Rechne ${k * e} : ${k}.`, `${k * e}/${k}`]; },
      R => { const k = R.int(2, 5); return [`Ein Tag im Spiel dauert 20 Minuten. Wie viele Minuten dauern ${k} Spieltage?`, 20 * k, `Rechne ${k} · 20.`, `${k}*20`]; },
      R => { const k = R.int(2, 10); return [`Ein Huhn legt alle 5 Minuten ein Ei. Wie viele Eier legt es in ${5 * k} Minuten?`, k, `Wie oft passt die 5 in ${5 * k}?`, `${5 * k}/5`]; }
    ],
    5: [
      R => { const [H, k] = roll(() => [R.int(20, 60), R.int(2, 6)], ([H, k]) => H - 3 * k >= 1); return [`Du hast ${H} Bretter. Du baust ${k} Betten, jedes braucht 3 Bretter. Wie viele Bretter bleiben übrig?`, H - 3 * k, `Rechne zuerst ${k} · 3. Ziehe das von ${H} ab.`, `${H}-${k}*3`]; },
      R => { const [k, b] = roll(() => [R.int(3, 9), R.int(2, 8)], ([k, b]) => 2 * k - b >= 1); return [`Du scherst ${k} Schafe. Jedes Schaf gibt dir 2 Wolle. Für ein Bild verbrauchst du ${b} Wolle. Wie viel Wolle hast du noch?`, 2 * k - b, `Rechne zuerst ${k} · 2, dann ${M} ${b}.`, `${k}*2-${b}`]; },
      R => { const [a, b] = roll(() => [R.int(2, 10), R.int(2, 10)], ([a, b]) => 2 * a + 4 * b <= 100); return [`Im Stall sind ${a} Hühner und ${b} Kühe. Wie viele Beine haben alle zusammen?`, 2 * a + 4 * b, `Hühner haben 2 Beine, Kühe 4. Rechne ${a} · 2 und ${b} · 4, dann zusammen.`, `${a}*2+${b}*4`]; },
      R => { const [a, k, p] = roll(() => [R.int(20, 80), R.int(2, 5), R.int(2, 9)], ([a, k, p]) => a - k * p >= 1); return [`Du hast ${a} Smaragde. Du kaufst ${k} Brote zu je ${p} Smaragden. Wie viele Smaragde hast du noch?`, a - k * p, `Rechne zuerst ${k} · ${p}, dann ziehst du das von ${a} ab.`, `${a}-${k}*${p}`]; },
      R => { const [k, p, d] = roll(() => [R.int(2, 5), R.int(5, 15), R.int(3, 15)], ([k, p, d]) => k * p + d <= 100); return [`Dein Turm hat ${k} Stockwerke mit je ${p} Blöcken. Dazu kommt ein Dach aus ${d} Blöcken. Wie viele Blöcke sind das?`, k * p + d, `Rechne zuerst ${k} · ${p}, dann + ${d}.`, `${k}*${p}+${d}`]; },
      R => { const [a, b, c] = roll(() => [R.int(10, 50), R.int(10, 40), R.int(5, 40)], ([a, b, c]) => a + b <= 100 && a + b - c >= 1); return [`Du erntest ${a} Karotten und ${b} Kartoffeln. ${c} davon gibst du einem Händler. Wie viele behältst du?`, a + b - c, `Rechne zuerst ${a} + ${b}, dann ${M} ${c}.`, `${a}+${b}-${c}`]; }
    ]
  };
  for (const L in more) S[L].push(...more[L]);
})(typeof window !== 'undefined' ? window : globalThis);
