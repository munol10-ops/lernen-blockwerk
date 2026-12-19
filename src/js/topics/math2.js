/* Blockwerk – Mathe Klasse 2 (Kerncurriculum Hessen: Zahlenraum bis 100, Größen Geld/Zeit/Längen) */
(function (g) {
  'use strict';
  const BW = g.BW, V = BW.vis, roll = BW.roll, M = '−';
  const add = t => { t.subject = 'math'; BW.addTopic('k2', t); };
  const ex = expr => ({ kind: 'expr', expr });

  // ---------- Zahlen bis 100 ----------
  add({
    id: 'z100', title: 'Zahlen bis 100',
    intro: 'Jede Zahl besteht aus Zehnern und Einern. Ein Zehner ist eine Stange aus 10 Blöcken.',
    example: '4 Zehner und 7 Einer sind 47.',
    gen(L, R) {
      if (L === 1) {
        const t = R.int(1, 5), o = R.int(1, 9);
        return { q: 'Wie viele Blöcke sind das?', html: V.tensOnes(t, o), plain: `${t} Zehnerstangen und ${o} einzelne Blöcke`,
          answer: String(t * 10 + o), hint: `Zähle zuerst die Stangen: ${t} Zehner sind ${t * 10}. Dann zählst du die einzelnen Blöcke dazu.`,
          meta: { kind: 'place', parts: [[t, 10], [o, 1]] } };
      }
      if (L === 2) {
        const t = R.int(1, 9), o = R.int(0, 9);
        return { q: `Welche Zahl hat ${t} Zehner und ${o} Einer?`, answer: String(t * 10 + o),
          hint: `${t} Zehner sind ${t * 10}. Dazu kommen ${o} Einer.`, meta: { kind: 'place', parts: [[t, 10], [o, 1]] } };
      }
      if (L === 3) {
        const after = R.chance(0.5);
        let n = after ? R.int(10, 98) : R.int(11, 99);
        if (R.chance(0.5)) n = after ? R.int(1, 9) * 10 + 9 : R.int(2, 9) * 10;
        return after
          ? { q: `Welche Zahl kommt direkt nach ${n}?`, answer: String(n + 1), hint: 'Die Zahl danach ist immer um 1 größer.', meta: ex(`${n}+1`) }
          : { q: `Welche Zahl kommt direkt vor ${n}?`, answer: String(n - 1), hint: 'Die Zahl davor ist immer um 1 kleiner.', meta: ex(`${n}-1`) };
      }
      if (L === 4) {
        const a = R.int(12, 98); let b = R.int(10, 99);
        const x = R.next();
        if (x < 0.15) b = a;
        else if (x < 0.5 && a % 10 !== 0 && a % 10 !== Math.floor(a / 10)) b = (a % 10) * 10 + Math.floor(a / 10);
        return { type: 'choice', q: `Welches Zeichen passt? ${a} ☐ ${b}`, choices: ['<', '>', '='],
          answer: a < b ? '<' : a > b ? '>' : '=',
          hint: 'Vergleiche zuerst die Zehner, dann die Einer. Die offene Seite zeigt zur größeren Zahl.', meta: { kind: 'cmp', a, b } };
      }
      if (R.chance(0.5)) {
        const n = R.int(1, 9) * 10 + R.int(1, 9), ten = Math.ceil(n / 10) * 10;
        return { q: `Wie viele fehlen von ${n} bis ${ten}?`, answer: String(ten - n),
          hint: `Zähle von ${n} weiter bis zum nächsten Zehner ${ten}.`, meta: ex(`${ten}-${n}`) };
      }
      const n = R.int(2, 69);
      return { q: `Zähle in Zehnerschritten: ${n}, ${n + 10}, ${n + 20}, … Welche Zahl kommt als Nächstes?`, answer: String(n + 30),
        hint: 'Bei Zehnerschritten wird nur die Zehnerziffer um 1 größer. Die Einer bleiben gleich.', meta: ex(`${n}+30`) };
    }
  });

  // ---------- Plus mit Zehnerübergang ----------
  add({
    id: 'plus', title: 'Plus mit Zehnerübergang',
    intro: 'Rechne zuerst bis zum nächsten Zehner. Dann rechnest du den Rest dazu.',
    example: '8 + 5 = 8 + 2 + 3 = 13',
    gen(L, R) {
      const [a, b] = roll(() => {
        if (L === 1) return [R.int(1, 15), R.int(1, 9)];
        if (L === 2) return [R.int(2, 9), R.int(2, 9)];
        if (L === 3) return [R.int(11, 89), R.int(2, 9)];
        return [R.int(11, 79), R.int(11, 79)];
      }, ([a, b]) => {
        if (L === 1) return (a % 10) + b < 10 && a + b <= 20;
        if (L === 2) return a + b > 10;
        if (L === 3) return a % 10 !== 0 && (a % 10) + b >= 10 && a + b <= 100;
        if (L === 4) return (a % 10) + (b % 10) < 10 && a + b <= 99;
        return (a % 10) + (b % 10) >= 10 && a + b <= 100;
      });
      const s = a + b;
      let hint;
      if (L === 1) hint = a < 10 ? `Zähle von ${a} aus ${b} Schritte weiter.` : `Rechne zuerst die Einer: ${a % 10} + ${b}. Dann noch ${a - a % 10} dazu.`;
      else if (L <= 3) { const fill = 10 - (a % 10); hint = `Zerlege ${b} in ${fill} und ${b - fill}: ${a} + ${fill} = ${a + fill}, dann + ${b - fill}.`; }
      else hint = `Erst die Zehner: ${a} + ${b - b % 10} = ${a + b - b % 10}. Dann die Einer: + ${b % 10}.`;
      if (L >= 3 && R.chance(0.25)) {
        return { q: `${a} + ☐ = ${s}`, answer: String(b), hint: `Rechne rückwärts: ${s} ${M} ${a}.`, meta: ex(`${s}-${a}`) };
      }
      return { q: `${a} + ${b} = ?`, answer: String(s), hint, meta: ex(`${a}+${b}`) };
    }
  });

  // ---------- Minus mit Zehnerübergang ----------
  add({
    id: 'minus', title: 'Minus mit Zehnerübergang',
    intro: 'Rechne zuerst bis zum Zehner zurück. Dann ziehst du den Rest ab.',
    example: `13 ${M} 5 = 13 ${M} 3 ${M} 2 = 8`,
    gen(L, R) {
      const [a, b] = roll(() => {
        if (L === 1) return [R.int(6, 20), R.int(1, 9)];
        if (L === 2) return [R.int(11, 18), R.int(2, 9)];
        if (L === 3) return [R.int(21, 99), R.int(2, 9)];
        if (L === 4) return [R.int(25, 99), R.int(11, 89)];
        return [R.int(30, 99), R.int(11, 89)];
      }, ([a, b]) => {
        if (L === 1) return a !== 10 && a % 10 !== 0 ? b <= a % 10 && a - b >= 1 : false;
        if (L <= 3) return b > a % 10;
        if (L === 4) return b < a - 9 && b % 10 <= a % 10;
        return b < a && b % 10 > a % 10;
      });
      const d = a - b;
      let hint;
      if (L === 1) hint = a < 10 ? `Zähle von ${a} aus ${b} Schritte zurück.` : `Ziehe nur bei den Einern ab: ${a % 10} ${M} ${b}.`;
      else if (L <= 3) { const first = a % 10; hint = `Zerlege ${b} in ${first} und ${b - first}: ${a} ${M} ${first} = ${a - first}, dann ${M} ${b - first}.`; }
      else hint = `Erst die Zehner: ${a} ${M} ${b - b % 10} = ${a - (b - b % 10)}. Dann noch ${M} ${b % 10}.`;
      if (L >= 3 && R.chance(0.25)) {
        return { q: `${a} ${M} ☐ = ${d}`, answer: String(b), hint: `Rechne ${a} ${M} ${d}.`, meta: ex(`${a}-${d}`) };
      }
      return { q: `${a} ${M} ${b} = ?`, answer: String(d), hint, meta: ex(`${a}-${b}`) };
    }
  });

  // ---------- Einmaleins ----------
  add({
    id: 'mal', title: 'Einmaleins',
    intro: 'Mal heißt: gleich große Gruppen zusammenzählen. 3 · 4 bedeutet 3 Gruppen mit je 4 Blöcken.',
    example: '3 · 4 = 4 + 4 + 4 = 12',
    gen(L, R) {
      const rows = L === 1 ? [2, 5, 10] : L === 2 ? [2, 3, 4, 5, 10] : [2, 3, 4, 5, 6, 7, 8, 9, 10];
      const row = R.pick(rows), k = L <= 2 ? R.int(1, 10) : R.int(2, 10), p = k * row;
      const multHint = k <= 5
        ? `Zähle in ${row}er-Schritten: ${[1, 2, 3].slice(0, Math.min(k, 3)).map(i => i * row).join(', ')} …`
        : `Rechne 5 · ${row} = ${5 * row}. Dann noch ${k - 5} · ${row} dazu.`;
      if (L <= 3) {
        return { q: `${k} · ${row} = ?`, html: L === 1 && p <= 40 ? V.array(k, row) : '', answer: String(p), hint: multHint, meta: ex(`${k}*${row}`) };
      }
      if (L === 4) {
        if (R.chance(0.5)) return { q: `${k} · ☐ = ${p}`, answer: String(row), hint: `Wie oft musst du ${k} nehmen, um ${p} zu bekommen? Gehe die ${k}er-Reihe durch.`, meta: ex(`${p}/${k}`) };
        return { q: `☐ · ${row} = ${p}`, answer: String(k), hint: `Gehe die ${row}er-Reihe durch, bis du bei ${p} bist.`, meta: ex(`${p}/${row}`) };
      }
      return { q: `${p} : ${row} = ?`, answer: String(k), hint: `Frage dich: Wie viel mal ${row} ist ${p}?`, meta: ex(`${p}/${row}`) };
    }
  });

  // ---------- Uhrzeit ----------
  const time = (h, m) => `${h}:${String(m).padStart(2, '0')} Uhr`;
  function clockChoices(R, h, m) {
    const ans = time(h, m), set = new Set([ans]);
    const hh = x => ((x - 1 + 12) % 12) + 1;
    const cands = R.shuffle([
      time(hh(h + 1), m), time(hh(h - 1), m), time(m === 0 ? 12 : m / 5, (h % 12) * 5),
      time(h, (m + 15) % 60), time(h, (m + 45) % 60), time(h, (m + 30) % 60), time(hh(h + 1), (m + 30) % 60)
    ].filter(c => /:\d0 |:\d5 /.test(c)));
    for (const c of cands) { if (set.size >= 4) break; set.add(c); }
    return R.shuffle([...set]);
  }
  add({
    id: 'uhr', title: 'Uhrzeit',
    intro: 'Der kurze Zeiger zeigt die Stunde, der lange Zeiger die Minuten. Zeigt der lange Zeiger auf die 12, ist es genau eine volle Stunde.',
    example: 'Kurzer Zeiger auf 3, langer Zeiger auf 12: Es ist 3:00 Uhr.',
    gen(L, R) {
      const h = R.int(1, 12);
      if (L <= 4) {
        const m = L === 1 ? 0 : L === 2 ? R.pick([0, 30, 30]) : L === 3 ? R.pick([0, 15, 30, 45]) : R.int(0, 11) * 5;
        const hints = [
          'Der lange Zeiger steht auf der 12. Schau, wohin der kurze Zeiger zeigt.',
          'Zeigt der lange Zeiger nach unten auf die 6, sind 30 Minuten vergangen. Der kurze Zeiger steht dann zwischen zwei Zahlen – nimm die kleinere.',
          'Langer Zeiger auf der 3: 15 Minuten. Auf der 6: 30 Minuten. Auf der 9: 45 Minuten.',
          'Zähle beim langen Zeiger in 5er-Schritten: 1 → 5, 2 → 10, 3 → 15 …'
        ];
        return { type: 'choice', q: 'Wie spät ist es?', html: V.clock(h, m), plain: `Uhr zeigt ${time(h, m)}`, choices: clockChoices(R, h, m),
          answer: time(h, m), hint: hints[L - 1], meta: { kind: 'clock', h, m, add: 0 } };
      }
      const m = R.int(0, 11) * 5;
      if (R.chance(0.5)) {
        const plus = R.pick([15, 20, 30, 45, 60]);
        const tot = (h % 12) * 60 + m + plus, h2 = Math.floor(tot / 60) % 12 || 12, m2 = tot % 60;
        return { type: 'choice', q: `Es ist ${time(h, m)}. Wie spät ist es in ${plus} Minuten?`, html: V.clock(h, m),
          choices: clockChoices(R, h2, m2), answer: time(h2, m2),
          hint: `Rechne ${m} + ${plus} Minuten. 60 Minuten sind eine Stunde.`, meta: { kind: 'clock', h, m, add: plus } };
      }
      const span = R.int(2, 11) * 5, tot = (h % 12) * 60 + m + span, h2 = Math.floor(tot / 60) % 12 || 12, m2 = tot % 60;
      return { q: `Wie viele Minuten sind es von ${time(h, m)} bis ${time(h2, m2)}?`, answer: String(span), unit: 'min',
        hint: `Zähle von ${time(h, m)} in 5-Minuten-Schritten weiter.`, meta: { kind: 'clockSpan', h, m, h2, m2 } };
    }
  });

  // ---------- Geld ----------
  const ITEMS = [['ein', 'Seil'], ['eine', 'Laterne'], ['ein', 'Helm'], ['eine', 'Schaufel'], ['eine', 'Angel'],
    ['ein', 'Eimer'], ['ein', 'Kompass'], ['ein', 'Bogen'], ['ein', 'Sattel'], ['eine', 'Karte']];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  add({
    id: 'geld', title: 'Geld: Euro und Cent',
    intro: '1 Euro hat 100 Cent. Zähle zuerst die großen Scheine und Münzen, dann die kleinen.',
    example: '2 € und 50 ct sind zusammen 2 € 50 ct, also 250 ct.',
    gen(L, R) {
      if (L === 1) {
        const vals = roll(() => Array.from({ length: R.int(2, 4) }, () => R.pick([1, 2, 5, 10, 20])), v => v.reduce((a, b) => a + b, 0) <= 50)
          .sort((a, b) => b - a);
        return { q: 'Wie viel Euro sind das?', html: V.money(vals.map(v => v * 100)), plain: vals.map(v => v + ' €').join(' + '),
          answer: String(vals.reduce((a, b) => a + b, 0)), unit: '€', hint: 'Fang beim größten Geld an und zähle die anderen dazu.',
          meta: { kind: 'sum', parts: vals } };
      }
      if (L === 2) {
        const vals = roll(() => Array.from({ length: R.int(2, 5) }, () => R.pick([1, 2, 5, 10, 20, 50])), v => v.reduce((a, b) => a + b, 0) < 100)
          .sort((a, b) => b - a);
        return { q: 'Wie viel Cent sind das?', html: V.money(vals), plain: vals.map(v => v + ' ct').join(' + '),
          answer: String(vals.reduce((a, b) => a + b, 0)), unit: 'ct', hint: 'Fang bei der größten Münze an und zähle die anderen dazu.',
          meta: { kind: 'sum', parts: vals } };
      }
      if (L === 3) {
        const [i1, i2] = R.shuffle(ITEMS);
        const [a, b] = roll(() => [R.int(3, 48), R.int(3, 48)], ([a, b]) => a + b <= 100);
        return { q: `${cap(i1[0])} ${i1[1]} kostet ${a} €, ${i2[0]} ${i2[1]} kostet ${b} €. Wie viel kosten beide zusammen?`,
          answer: String(a + b), unit: '€', hint: `Rechne ${a} + ${b}. Erst die Zehner, dann die Einer.`, meta: ex(`${a}+${b}`) };
      }
      if (L === 4) {
        const it = R.pick(ITEMS), note = R.pick([10, 20, 50, 100]), p = R.int(Math.ceil(note / 4), note - 1);
        return { q: `${cap(it[0])} ${it[1]} kostet ${p} €. Du bezahlst mit einem ${note}-€-Schein. Wie viel Geld bekommst du zurück?`,
          answer: String(note - p), unit: '€', hint: `Ergänze von ${p} bis ${note}.`, meta: ex(`${note}-${p}`) };
      }
      const v = R.int(0, 2);
      if (v === 0) { const c = R.int(1, 19) * 5; return { q: `Du hast ${c} ct. Wie viele Cent fehlen bis 1 €?`, answer: String(100 - c), unit: 'ct', hint: `1 € sind 100 ct. Ergänze von ${c} bis 100.`, meta: ex(`100-${c}`) }; }
      if (v === 1) { const p = R.int(11, 95); return { q: `Du hast 1 € und kaufst einen Apfel für ${p} ct. Wie viel Cent bleiben übrig?`, answer: String(100 - p), unit: 'ct', hint: `1 € sind 100 ct. Rechne 100 ${M} ${p}.`, meta: ex(`100-${p}`) }; }
      const coin = R.pick([5, 10, 20, 50]);
      return { q: `Wie viele ${coin}-ct-Münzen ergeben zusammen 1 €?`, answer: String(100 / coin), hint: `1 € sind 100 ct. Zähle in ${coin}er-Schritten bis 100.`, meta: ex(`100/${coin}`) };
    }
  });

  // ---------- Längen ----------
  add({
    id: 'laenge', title: 'Längen: cm und m',
    intro: 'Kurze Dinge misst du in Zentimetern (cm), lange in Metern (m). 1 m sind 100 cm.',
    example: '2 m = 200 cm',
    gen(L, R) {
      if (L === 1) {
        const n = R.int(3, 14);
        return { q: 'Wie lang ist der Stab?', html: V.ruler(n), plain: `Stab über ${n} cm`, answer: String(n), unit: 'cm',
          hint: 'Der Stab beginnt bei der 0. Lies ab, bei welcher Zahl er aufhört.', meta: { kind: 'count', n } };
      }
      if (L === 2) {
        const m = R.int(1, 9);
        if (R.chance(0.5)) return { q: `${m} m = ? cm`, answer: String(m * 100), unit: 'cm', hint: '1 m sind 100 cm.', meta: { kind: 'conv', parts: [[m, 'm']], to: 'cm' } };
        return { q: `${m * 100} cm = ? m`, answer: String(m), unit: 'm', hint: '100 cm sind 1 m.', meta: { kind: 'conv', parts: [[m * 100, 'cm']], to: 'm' } };
      }
      if (L === 3) {
        const c = R.int(1, 99);
        if (R.chance(0.5)) return { q: `1 m ${c} cm = ? cm`, answer: String(100 + c), unit: 'cm', hint: `1 m sind 100 cm. Dazu kommen ${c} cm.`, meta: { kind: 'conv', parts: [[1, 'm'], [c, 'cm']], to: 'cm' } };
        return { q: `${100 + c} cm sind 1 m und wie viele cm?`, answer: String(c), unit: 'cm', hint: `1 m sind 100 cm. Was bleibt von ${100 + c} cm übrig?`, meta: ex(`${100 + c}-100`) };
      }
      if (L === 4) {
        const fmtLen = cm => { if (cm % 100 === 0 && R.chance(0.6)) return `${cm / 100} m`; if (cm > 100 && R.chance(0.5)) return `${Math.floor(cm / 100)} m ${cm % 100} cm`; return `${cm} cm`; };
        let a, b, sa, sb;
        if (R.chance(0.2)) { a = b = R.int(1, 3) * 100; sa = `${a / 100} m`; sb = `${a} cm`; }
        else {
          a = R.pick([100, 200, R.int(20, 99), R.int(101, 199), R.int(1, 3) * 100]);
          b = roll(() => R.pick([R.int(20, 99), R.int(101, 250), R.int(1, 2) * 100]), x => x !== a);
          sa = fmtLen(a); sb = fmtLen(b);
        }
        if (R.chance(0.5)) { [a, b, sa, sb] = [b, a, sb, sa]; }
        return { type: 'choice', q: 'Was ist länger?', choices: [sa, sb, 'gleich lang'], answer: a > b ? sa : a < b ? sb : 'gleich lang',
          hint: 'Rechne beide Längen in cm um. 1 m sind 100 cm.', meta: { kind: 'cmpLen', a, b, sa, sb } };
      }
      const v = R.int(0, 2);
      if (v === 0) { const c = R.int(5, 95); return { q: `Du hast ein Seil, das 1 m lang ist. Du schneidest ${c} cm ab. Wie viele cm bleiben übrig?`, answer: String(100 - c), unit: 'cm', hint: `1 m sind 100 cm. Rechne 100 ${M} ${c}.`, meta: ex(`100-${c}`) }; }
      if (v === 1) { const h = R.pick([5, 10]), k = R.int(2, 9); return { q: `Ein Block ist ${h} cm hoch. Du stapelst ${k} Blöcke übereinander. Wie hoch ist der Turm?`, answer: String(h * k), unit: 'cm', hint: `${k} Blöcke mit je ${h} cm: ${k} · ${h}.`, meta: ex(`${k}*${h}`) }; }
      const [a, b] = roll(() => [R.int(15, 70), R.int(15, 70)], ([a, b]) => a + b <= 100);
      return { q: `Ein Zaun ist ${a} cm lang, ein zweiter ${b} cm. Wie lang sind beide zusammen?`, answer: String(a + b), unit: 'cm', hint: `Rechne ${a} + ${b}.`, meta: ex(`${a}+${b}`) };
    }
  });

  // ---------- Sachaufgaben ----------
  const SACH = {
    1: [
      R => { const [a, b] = roll(() => [R.int(3, 12), R.int(2, 8)], ([a, b]) => a + b <= 20); return [`Du hast ${a} Kohle. Du findest noch ${b} Kohle. Wie viel Kohle hast du jetzt?`, a + b, 'Du bekommst etwas dazu – also rechnest du plus.', `${a}+${b}`]; },
      R => { const a = R.int(8, 20), b = R.int(2, a - 2); return [`Du hast ${a} Fackeln. Du hängst ${b} Fackeln an die Wand. Wie viele Fackeln hast du noch?`, a - b, 'Es werden weniger – also rechnest du minus.', `${a}-${b}`]; },
      R => { const [a, b] = roll(() => [R.int(3, 12), R.int(2, 8)], ([a, b]) => a + b <= 20); return [`In der Truhe liegen ${a} Äpfel. Du legst ${b} Äpfel dazu. Wie viele Äpfel sind jetzt in der Truhe?`, a + b, 'Es kommen Äpfel dazu – also rechnest du plus.', `${a}+${b}`]; }
    ],
    2: [
      R => { const k = R.int(2, 9); return [`Für eine Spitzhacke brauchst du 2 Stöcke. Wie viele Stöcke brauchst du für ${k} Spitzhacken?`, 2 * k, `Für jede Spitzhacke 2 Stöcke: ${k} · 2.`, `${k}*2`]; },
      R => { const k = R.int(2, 9); return [`Für eine Spitzhacke brauchst du 3 Steine. Wie viele Steine brauchst du für ${k} Spitzhacken?`, 3 * k, `Für jede Spitzhacke 3 Steine: ${k} · 3.`, `${k}*3`]; },
      R => { const p = R.int(2, 10), k = R.int(2, 10); return [`In jede Reihe deiner Mauer passen ${p} Blöcke. Du baust ${k} Reihen. Wie viele Blöcke brauchst du?`, p * k, `${k} Reihen mit je ${p} Blöcken: ${k} · ${p}.`, `${k}*${p}`]; }
    ],
    3: [
      R => { const [a, b] = roll(() => [R.int(15, 70), R.int(11, 45)], ([a, b]) => a + b <= 100); return [`Dein Turm ist ${a} Blöcke hoch. Du baust noch ${b} Blöcke darauf. Wie hoch ist der Turm jetzt?`, a + b, `Rechne ${a} + ${b}.`, `${a}+${b}`]; },
      R => { const a = R.int(30, 99), b = R.int(11, a - 5); return [`Du hast ${a} Eisenerz. Du schmilzt ${b} davon im Ofen. Wie viel Eisenerz ist noch übrig?`, a - b, `Rechne ${a} ${M} ${b}.`, `${a}-${b}`]; },
      R => { const [a, b] = roll(() => [R.int(12, 60), R.int(12, 50)], ([a, b]) => a + b <= 100); return [`Du sammelst am Morgen ${a} Steine und am Abend ${b} Steine. Wie viele Steine sind das zusammen?`, a + b, `Rechne ${a} + ${b}.`, `${a}+${b}`]; }
    ],
    4: [
      R => { const k = R.int(2, 5), e = R.int(2, 10); return [`Du teilst ${k * e} Äpfel gerecht an ${k} Freunde auf. Wie viele Äpfel bekommt jeder?`, e, `Frage dich: ${k} mal wie viel ist ${k * e}?`, `${k * e}/${k}`]; },
      R => { const k = R.int(2, 10); return [`Für einen Eimer brauchst du 3 Eisenbarren. Du hast ${3 * k} Eisenbarren. Wie viele Eimer kannst du bauen?`, k, `Wie oft passt die 3 in ${3 * k}?`, `${3 * k}/3`]; },
      R => { const r = R.int(2, 6); return [`Eine Truhe hat ${r} Reihen mit je 9 Fächern. Wie viele Fächer hat die Truhe?`, r * 9, `Rechne ${r} · 9.`, `${r}*9`]; }
    ],
    5: [
      R => { const [H, k, p] = roll(() => [R.int(30, 100), R.int(2, 5), R.int(3, 8)], ([H, k, p]) => H - k * p >= 1); return [`Du hast ${H} Holz. Du baust ${k} Zäune. Jeder Zaun braucht ${p} Holz. Wie viel Holz bleibt übrig?`, H - k * p, `Rechne zuerst, wie viel Holz die Zäune brauchen: ${k} · ${p}. Dann ziehst du das von ${H} ab.`, `${H}-${k}*${p}`]; },
      R => { const [k, p, b] = roll(() => [R.int(2, 6), R.int(3, 10), R.int(2, 15)], ([k, p, b]) => k * p + b <= 100); return [`Du hast ${k} Kisten mit je ${p} Erzen. Dann findest du noch ${b} Erze. Wie viele Erze hast du jetzt?`, k * p + b, `Rechne zuerst ${k} · ${p}. Dann kommen ${b} dazu.`, `${k}*${p}+${b}`]; },
      R => { const [a, b, c] = roll(() => [R.int(8, 35), R.int(8, 35), R.int(40, 100)], ([a, b, c]) => c - a - b >= 1); return [`Ein Schwert kostet ${a} Smaragde, ein Schild ${b} Smaragde. Du hast ${c} Smaragde. Wie viele Smaragde hast du nach dem Kauf noch?`, c - a - b, `Rechne zuerst, was beides zusammen kostet: ${a} + ${b}. Dann ziehst du das von ${c} ab.`, `${c}-${a}-${b}`]; }
    ]
  };
  add({
    id: 'sach2', title: 'Sachaufgaben',
    intro: 'Lies die Aufgabe genau und finde die Frage. Überlege dann: Plus, Minus, Mal oder Geteilt?',
    example: '3 Kisten mit je 4 Erzen: 3 · 4 = 12 Erze.',
    gen(L, R) {
      const [q, ans, hint, expr] = R.pick(SACH[L])(R);
      return { q, answer: String(ans), hint, meta: ex(expr) };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
