/* Blockwerk – Bilder in den Aufgaben: Gegenstände zur Sachaufgabe, Werkbank-Rezepte, Diagramme,
   Zahlenstrahl, Mauern und Grundrisse aus Blöcken */
(function (g) {
  'use strict';
  const BW = g.BW, V = BW.vis, BV = BW.bv, I = BW.items, roll = BW.roll, f = BW.fmt, M = '−';
  const ex = expr => ({ kind: 'expr', expr });
  const N = (q, ans, hint, expr, x) => Object.assign({ q, answer: String(ans), hint, meta: ex(expr) }, x || {});

  // ---------- Gegenstände aus dem Aufgabentext als Bild ----------
  const WORDS = [['Bruchstein', 'bruchstein'], ['Steinziegel|Stein', 'stein'], ['Kohle', 'kohle'], ['Fackel', 'fackel'], ['Äpfel|Apfel', 'apfel'],
    ['Weizen', 'weizen'], ['Brot', 'brot'], ['Smaragd', 'smaragd'], ['Eisenerz|Erz', 'eisenerz'], ['Eisennugget|Nugget', 'nugget'],
    ['Eisenbarren|Eisen(?!erz|nugget|tür)', 'eisen'], ['Diamant', 'diamant'], ['Holzstamm|Holzstämme|Holz|Stamm|Stämme', 'stamm'], ['Brett', 'brett'],
    ['Stöcke|Stock', 'stock'], ['Wolle', 'wolle'], ['Schaf', 'schaf'], ['Kuh|Kühe', 'kuh'], ['Schwein', 'schwein'], ['Huhn|Hühner', 'huhn'],
    ['Eier|Ei(?![a-zäöüß])', 'ei'], ['Karotte', 'karotte'], ['Kartoffel', 'kartoffel'], ['Glas', 'glas'], ['Zaun|Zäune', 'zaun'], ['Truhe', 'truhe'],
    ['Tür', 'tuer'], ['Bett', 'bett'], ['Leiter', 'leiter'], ['Eimer', 'eimer'], ['Schwert', 'schwert:eisen'], ['Spitzhacke', 'spitzhacke:eisen'],
    ['Pfeil|Bogen', 'bogen'], ['Milch', 'milch'], ['Kürbis', 'kuerbis'], ['Laterne', 'laterne'], ['Obsidian', 'obsidian'], ['Sand', 'sand'],
    ['Angel', 'angel'], ['Faden', 'faden'], ['Schild', 'schild'], ['Boot', 'boot'], ['Treppe', 'treppe'], ['Öfen|Ofen', 'ofen'], ['Werkbank', 'werkbank'],
    ['Redstone', 'redstone'], ['Leuchtstein', 'glowstone'], ['Gold', 'gold'], ['Turm|Mauer|Block|Blöcke', 'bruchstein']]
    .map(([w, id]) => [new RegExp(`(?<![A-Za-zÄÖÜäöüß])(${w})`), id]);
  BW.sachPic = q => {
    const hits = [];
    for (const [re, id] of WORDS) { const m = re.exec(q); if (m && !hits.some(h => h[1] === id)) hits.push([m.index, id]); }
    const ids = hits.sort((a, b) => a[0] - b[0]).map(h => h[1]).filter(I.has).slice(0, 3);
    return ids.length ? `<div class="sachpic">${ids.map(id => I.icon(id)).join('')}</div>` : '';
  };

  // ---------- Werkbank-Rezepte (echte Rezepte aus dem Spiel) ----------
  const R3 = {
    werkbank: () => BV.craft(['bb.', 'bb.', '...'], { b: 'brett' }, 'werkbank', 1, '4 Bretter → 1 Werkbank'),
    bretter: () => BV.craft(['...', '.s.', '...'], { s: 'stamm' }, 'brett', 4, '1 Holzstamm → 4 Bretter'),
    stoecke: () => BV.craft(['...', '.b.', '.b.'], { b: 'brett' }, 'stock', 4, '2 Bretter → 4 Stöcke'),
    fackel: () => BV.craft(['...', '.k.', '.s.'], { k: 'kohle', s: 'stock' }, 'fackel', 4, '1 Kohle + 1 Stock → 4 Fackeln'),
    truhe: () => BV.craft(['bbb', 'b.b', 'bbb'], { b: 'brett' }, 'truhe', 1, '8 Bretter → 1 Truhe'),
    ofen: () => BV.craft(['sss', 's.s', 'sss'], { s: 'bruchstein' }, 'ofen', 1, '8 Bruchstein → 1 Ofen'),
    leiter: () => BV.craft(['s.s', 'sss', 's.s'], { s: 'stock' }, 'leiter', 3, '7 Stöcke → 3 Leitern'),
    tuer: () => BV.craft(['bb.', 'bb.', 'bb.'], { b: 'brett' }, 'tuer', 3, '6 Bretter → 3 Türen'),
    zaun: () => BV.craft(['...', 'bsb', 'bsb'], { b: 'brett', s: 'stock' }, 'zaun', 3, '4 Bretter + 2 Stöcke → 3 Zäune'),
    bett: () => BV.craft(['...', 'www', 'bbb'], { w: 'wolle', b: 'brett' }, 'bett', 1, '3 Wolle + 3 Bretter → 1 Bett'),
    eimer: () => BV.craft(['...', 'e.e', '.e.'], { e: 'eisen' }, 'eimer', 1, '3 Eisenbarren → 1 Eimer'),
    eisen: () => BV.smelt('eisenerz', 'eisen', 'kohle', 'Ofen: 1 Eisenerz → 1 Eisenbarren, 1 Kohle reicht für 8 Erze'),
    glas: () => BV.smelt('sand', 'glas', 'kohle', 'Ofen: 1 Sand → 1 Glas, 1 Kohle reicht für 8 Blöcke')
  };
  const S2 = BW.findTopic('k2', 'sach2').sach, S4 = BW.findTopic('k4', 'sach4').sach;
  const add = (S, L, ...fns) => S[L].push(...fns);

  add(S2, 2,
    R => { const k = R.int(2, 9); return [`Für eine Werkbank brauchst du 4 Bretter. Wie viele Bretter brauchst du für ${k} Werkbänke?`, 4 * k, `Für jede Werkbank 4 Bretter: ${k} · 4.`, `${k}*4`, R3.werkbank()]; },
    R => { const k = R.int(2, 9); return [`Aus 1 Holzstamm werden 4 Bretter. Du hast ${k} Holzstämme. Wie viele Bretter bekommst du?`, 4 * k, `Jeder Stamm gibt 4 Bretter: ${k} · 4.`, `${k}*4`, R3.bretter()]; },
    R => { const k = R.int(2, 9); return [`Aus 1 Kohle und 1 Stock werden 4 Fackeln. Du hast ${k} Kohle und genug Stöcke. Wie viele Fackeln kannst du bauen?`, 4 * k, `Jede Kohle gibt 4 Fackeln: ${k} · 4.`, `${k}*4`, R3.fackel()]; }
  );
  add(S2, 4,
    R => { const k = R.int(2, 10); return [`Für eine Truhe brauchst du 8 Bretter. Du hast ${8 * k} Bretter. Wie viele Truhen kannst du bauen?`, k, `Wie oft passt die 8 in ${8 * k}?`, `${8 * k}/8`, R3.truhe()]; },
    R => { const k = R.int(2, 9); return [`Ein Rezept macht aus 7 Stöcken 3 Leitern. Du brauchst ${3 * k} Leitern. Wie oft musst du das Rezept bauen?`, k, `Jedes Mal bekommst du 3 Leitern. Wie oft passt die 3 in ${3 * k}?`, `${3 * k}/3`, R3.leiter()]; },
    R => { const k = R.int(2, 10); return [`Aus 2 Brettern werden 4 Stöcke. Du brauchst ${4 * k} Stöcke. Wie oft musst du das Rezept bauen?`, k, `Wie oft passt die 4 in ${4 * k}?`, `${4 * k}/4`, R3.stoecke()]; }
  );
  add(S2, 5,
    R => { const k = R.int(2, 10); return [`Aus 4 Brettern und 2 Stöcken werden 3 Zäune. Du brauchst ${3 * k} Zäune. Wie viele Bretter brauchst du?`, 4 * k, `Zuerst: Wie oft musst du das Rezept bauen? ${3 * k} : 3 = ${k}. Dann ${k} · 4 Bretter.`, `${3 * k}/3*4`, R3.zaun()]; },
    R => { const k = R.int(2, 9); return [`Ein Bett braucht 3 Wolle und 3 Bretter. Wie viele Blöcke brauchst du zusammen für ${k} Betten?`, 6 * k, `Für ein Bett 3 + 3 = 6 Blöcke. Dann ${k} · 6.`, `${k}*(3+3)`, R3.bett()]; },
    R => { const [Hh, k] = roll(() => [R.int(20, 60), R.int(2, 6)], ([Hh, k]) => Hh - 8 * k >= 1); return [`Ein Ofen braucht 8 Bruchstein. Du hast ${Hh} Bruchstein und baust ${k} Öfen. Wie viel Bruchstein bleibt übrig?`, Hh - 8 * k, `Rechne zuerst ${k} · 8. Ziehe das von ${Hh} ab.`, `${Hh}-${k}*8`, R3.ofen()]; },
    R => { const k = R.int(2, 9); return [`Aus 6 Brettern werden 3 Türen. Du hast ${6 * k} Bretter. Wie viele Türen kannst du bauen?`, 3 * k, `Zuerst: Wie oft passt die 6 in ${6 * k}? Jedes Mal gibt es 3 Türen.`, `${6 * k}/6*3`, R3.tuer()]; }
  );

  add(S4, 1,
    R => { const k = R.int(25, 250); return [`1 Holzstamm gibt 4 Bretter. Wie viele Bretter bekommst du aus ${k} Stämmen?`, 4 * k, `Rechne ${k} · 4.`, `${k}*4`, R3.bretter()]; },
    R => { const k = R.int(20, 99); return [`Aus 1 Kohle und 1 Stock werden 4 Fackeln. Du hast ${k} Kohle und genug Stöcke. Wie viele Fackeln kannst du bauen?`, 4 * k, `Rechne ${k} · 4.`, `${k}*4`, R3.fackel()]; }
  );
  add(S4, 2,
    R => { const k = R.int(10, 60); return [`Aus 4 Brettern und 2 Stöcken werden 3 Zäune. Für deine Weide brauchst du ${3 * k} Zäune. Wie viele Bretter brauchst du?`, 4 * k, `Wie oft baust du das Rezept? ${3 * k} : 3 = ${k}. Dann ${k} · 4.`, `${3 * k}/3*4`, R3.zaun()]; },
    R => { const k = R.int(10, 60); return [`Aus 7 Stöcken werden 3 Leitern. Für einen hohen Turm brauchst du ${3 * k} Leitern. Wie viele Stöcke brauchst du?`, 7 * k, `Wie oft baust du das Rezept? ${3 * k} : 3 = ${k}. Dann ${k} · 7.`, `${3 * k}/3*7`, R3.leiter()]; }
  );
  add(S4, 3,
    R => { const k = R.int(10, 60); return [`Eine Truhe braucht 8 Bretter, und 1 Holzstamm gibt 4 Bretter. Wie viele Stämme brauchst du für ${k} Truhen?`, 2 * k, `Für ${k} Truhen brauchst du ${k} · 8 = ${8 * k} Bretter. Teile durch 4.`, `${k}*8/4`, R3.truhe()]; },
    R => { const k = R.int(12, 99); return [`Ein Ofen braucht 10 Sekunden für 1 Eisenerz. Wie viele Sekunden braucht er für ${k} Eisenerz?`, 10 * k, `Rechne ${k} · 10.`, `${k}*10`, R3.eisen()]; },
    R => { const k = R.int(15, 80); return [`Ein Eimer braucht 3 Eisenbarren. Wie viele Eisenbarren brauchst du für ${k} Eimer?`, 3 * k, `Rechne ${k} · 3.`, `${k}*3`, R3.eimer()]; }
  );
  add(S4, 4,
    R => { const k = R.int(5, 40); return [`1 Kohle reicht im Ofen für 8 Eisenerz. Du willst ${8 * k} Eisenerz schmelzen. Wie viel Kohle brauchst du?`, k, `Wie oft passt die 8 in ${8 * k}?`, `${8 * k}/8`, R3.eisen()]; },
    R => { const k = R.int(5, 30); return [`Für eine Glaskuppel brauchst du ${8 * k} Glas. Aus 1 Sand wird 1 Glas, 1 Kohle reicht für 8 Sand. Wie viel Kohle brauchst du?`, k, `${8 * k} Sand schmelzen. Rechne ${8 * k} : 8.`, `${8 * k}/8`, R3.glas()]; }
  );
  add(S4, 5,
    R => { const m = R.int(3, 25); return [`Aus 6 Brettern werden 3 Türen. Für dein Dorf brauchst du ${6 * m} Türen. 1 Holzstamm gibt 4 Bretter. Wie viele Stämme brauchst du?`, 3 * m, `Rezept: ${6 * m} : 3 = ${2 * m}-mal, das sind ${2 * m} · 6 = ${12 * m} Bretter. Dann : 4.`, `${6 * m}/3*6/4`, R3.tuer()]; },
    R => { const o = R.int(2, 6), n = 6 * R.int(2, 10); return [`Ein Ofen braucht 10 Sekunden pro Erz. Du verteilst ${o * n} Erze gleichmäßig auf ${o} Öfen. Wie viele Minuten dauert es?`, n * 10 / 60, `Jeder Ofen bekommt ${o * n} : ${o} = ${n} Erze, das dauert ${n} · 10 = ${10 * n} Sekunden. 60 Sekunden sind 1 Minute.`, `${o * n}/${o}*10/60`, R3.eisen()]; }
  );

  // ---------- Diagramme lesen ----------
  const ORES = [['kohle', 'Kohle'], ['eisen', 'Eisen'], ['gold', 'Gold'], ['diamant', 'Diamant'], ['smaragd', 'Smaragd'], ['redstone', 'Redstone']];
  const chartData = (R, n, gen) => { const ores = R.shuffle(ORES).slice(0, n); const vals = roll(() => ores.map(() => gen()), v => new Set(v).size === n); return ores.map(([id, nm], i) => [id, nm, vals[i]]); };
  const chartQ = (R, d, step, half, mode) => {
    const pic = V.chart(d, step, half), [a, b] = R.shuffle(d.slice()).slice(0, 2);
    if (mode === 'read') return [`Das Diagramm zeigt, was du in der Mine gefunden hast. Wie viel ${a[1]} ist es?`, a[2], 'Fahre mit dem Finger von der Säulenspitze nach links zur Zahl.', `${a[2]}`, pic];
    if (mode === 'diff') { const [hi, lo] = a[2] > b[2] ? [a, b] : [b, a]; return [`Das Diagramm zeigt deine Funde. Wie viel ${hi[1]} hast du mehr als ${lo[1]}?`, hi[2] - lo[2], `Lies beide Säulen ab: ${hi[1]} und ${lo[1]}. Dann rechne den Unterschied.`, `${hi[2]}-${lo[2]}`, pic]; }
    if (mode === 'sum2') return [`Das Diagramm zeigt deine Funde. Wie viel ${a[1]} und ${b[1]} hast du zusammen?`, a[2] + b[2], `Lies beide Säulen ab und zähle sie zusammen.`, `${a[2]}+${b[2]}`, pic];
    return [`Das Diagramm zeigt deine Funde. Wie viele Erze sind es insgesamt?`, d.reduce((s, x) => s + x[2], 0), 'Lies jede Säule ab und zähle alle zusammen.', d.map(x => x[2]).join('+'), pic];
  };
  add(S2, 1, R => chartQ(R, chartData(R, 3, () => R.int(1, 10)), 1, false, 'read'));
  add(S2, 3, R => chartQ(R, chartData(R, 3, () => R.int(1, 9) * 10), 10, false, R.pick(['diff', 'read'])));
  add(S2, 4, R => chartQ(R, chartData(R, 3, () => R.int(1, 10) * 5), 10, true, 'sum2'));
  add(S2, 5, R => chartQ(R, chartData(R, 4, () => R.int(1, 5) * 5), 5, false, R.pick(['diff', 'all'])));
  add(S4, 1, R => chartQ(R, chartData(R, 3, () => R.int(1, 10) * 100), 100, false, R.pick(['diff', 'sum2'])));
  add(S4, 3, R => chartQ(R, chartData(R, 4, () => R.int(1, 19) * 50), 100, true, R.pick(['all', 'diff'])));
  add(S4, 5, R => chartQ(R, chartData(R, 4, () => R.int(1, 19) * 500), 1000, true, R.pick(['all', 'diff', 'sum2'])));

  // ---------- Zahlenstrahl ----------
  const nl = (q, o, hint) => N(q, o.at, hint, `${o.lo}+${(o.at - o.lo) / o.minor}*${o.minor}`, { html: V.numberLine(o), plain: `Zahlenstrahl ${o.lo}–${o.hi}, Pfeil` });
  const NLQ = 'Welche Zahl zeigt der Pfeil?';
  BW.extendTopic('k2', 'z100', {
    1: [R => nl(NLQ, { lo: 0, hi: 10, minor: 1, mid: 5, labels: [0, 5, 10], at: R.pick([1, 2, 3, 4, 6, 7, 8, 9]) }, 'Zähle die Striche von der 0 oder von der 5 aus.')],
    2: [R => nl(NLQ, { lo: 0, hi: 20, minor: 1, mid: 5, labels: [0, 10, 20], at: roll(() => R.int(1, 19), x => x % 5 !== 0) }, 'Die langen Striche sind 5, 10 und 15. Zähle von dort weiter.')],
    3: [R => nl(NLQ, { lo: 0, hi: 100, minor: 10, mid: 50, labels: [0, 50, 100], at: R.pick([10, 20, 30, 40, 60, 70, 80, 90]) }, 'Jeder Strich ist ein Zehner. Zähle in Zehnerschritten.')],
    4: [R => { const lo = 10 * R.int(0, 8); return nl(NLQ, { lo, hi: lo + 20, minor: 1, mid: 5, labels: [lo, lo + 10, lo + 20], at: roll(() => R.int(lo + 1, lo + 19), x => x % 5 !== 0) }, 'Jeder kleine Strich ist 1. Zähle vom nächsten langen Strich aus.'); }],
    5: [R => nl(NLQ, { lo: 0, hi: 100, minor: 5, mid: 10, labels: [0, 50, 100], at: roll(() => R.int(1, 19) * 5, x => x !== 50) }, 'Lange Striche sind Zehner, kurze Striche liegen genau dazwischen.')]
  });
  BW.extendTopic('k4', 'z1m', {
    1: [R => nl(NLQ, { lo: 0, hi: 1000, minor: 100, mid: 500, labels: [0, 500, 1000], at: R.pick([100, 200, 300, 400, 600, 700, 800, 900]) }, 'Jeder Strich ist 100.')],
    2: [R => nl(NLQ, { lo: 0, hi: 10000, minor: 500, mid: 1000, labels: [0, 5000, 10000], at: roll(() => R.int(1, 19) * 500, x => x !== 5000) }, 'Lange Striche sind Tausender, kurze liegen genau dazwischen.')],
    3: [R => { const lo = 1000 * R.int(1, 98); return nl(NLQ, { lo, hi: lo + 1000, minor: 100, mid: 500, labels: [lo, lo + 1000], at: lo + 100 * R.pick([1, 2, 3, 4, 6, 7, 8, 9]) }, 'Der Abschnitt ist 1 000 lang und hat 10 Teile. Jeder Teil ist 100.'); }],
    4: [R => nl(NLQ, { lo: 0, hi: 1000000, minor: 50000, mid: 100000, labels: [0, 500000, 1000000], at: roll(() => R.int(1, 19) * 50000, x => x !== 500000) }, 'Lange Striche sind Hunderttausender, kurze liegen genau dazwischen.')],
    5: [R => { const lo = 100000 * R.int(1, 8); return nl(NLQ, { lo, hi: lo + 100000, minor: 5000, mid: 10000, labels: [lo, lo + 100000], at: lo + 5000 * roll(() => R.int(1, 19), x => x !== 10) }, 'Lange Striche sind Zehntausender, kurze liegen genau dazwischen.'); }]
  });

  // ---------- Mauern und Böden aus Blöcken ----------
  const grid = (w, h, ch) => Array.from({ length: h }, () => ch.repeat(w));
  const cut = (rows, x, y, w, h, ch) => rows.map((r, i) => i < y || i >= y + h ? r : r.slice(0, x) + ch.repeat(w) + r.slice(x + w));
  const count = (rows, ch) => rows.join('').split(ch).length - 1;
  const planTask = (q, rows, ch, hint, side, cap) => ({ q, answer: String(count(rows, ch)), hint, meta: { kind: 'planCount', rows, ch },
    html: BV.plan(rows, { side, title: false, legend: false, maxW: 320, cap }), plain: `${q} (${rows.length} Reihen)` });
  const wallQ = 'Wie viele Steinziegel hat diese Mauer?';
  BW.extendTopic('k2', 'mal', {
    1: [R => { const c = R.pick([2, 5, 10]), r = R.int(2, 5); return planTask(wallQ, grid(c, r, 'S'), 'S', `${r} Reihen mit je ${c} Steinen: Zähle in ${c}er-Schritten.`, true); }],
    2: [R => { const c = R.int(3, 5), r = R.int(2, 5); return planTask(wallQ, grid(c, r, 'S'), 'S', `${r} Reihen mit je ${c} Steinen: ${r} · ${c}.`, true); }],
    3: [R => { const c = R.int(4, 8), r = R.int(3, 6), rows = cut(grid(c, r, 'S'), R.int(1, c - 2), r - 2, 1, 2, 'T');
      return planTask('Wie viele Steinziegel hat diese Mauer mit Tür?', rows, 'S', `Rechne die ganze Mauer: ${r} · ${c}. Dann ziehst du die 2 Felder der Tür ab.`, true); }],
    4: [R => { const w = R.int(3, 8), h = R.int(3, 6); return planTask('Wie viele Bretter brauchst du für diesen Boden? (von oben)', grid(w, h, 'b'), 'b', `Zähle die Bretter in einer Reihe und die Reihen. Rechne Reihen mal Bretter.`, false); }],
    5: [R => { const w = R.int(5, 9), h = R.int(4, 7), rows = cut(grid(w, h, 'b'), R.int(1, w - 3), R.int(1, h - 3), 2, 2, 'w');
      return planTask('Im Boden ist ein Wasserloch. Wie viele Bretter liegen um das Wasser herum?', rows, 'b', `Rechne den ganzen Boden: ${h} · ${w}. Das Wasserloch hat 2 · 2 Felder – zieh sie ab.`, false); }]
  });
  BW.extendTopic('k4', 'mul', {
    1: [R => { const w = R.int(8, 12), h = R.int(4, 7), fw = R.int(2, 3), fh = 2, rows = cut(grid(w, h, 'S'), R.int(1, w - fw - 1), 1, fw, fh, 'q');
      return planTask('Wie viele Steinziegel brauchst du für diese Mauer mit Fenster?', rows, 'S', `Ganze Mauer: ${h} · ${w}. Das Fenster hat ${fw} · ${fh} Felder.`, true); }],
    2: [R => { const w = R.int(8, 12), h = R.int(4, 7), rows = cut(cut(grid(w, h, 'S'), 1, 1, 2, 2, 'q'), w - 3, 1, 2, 2, 'q');
      return planTask('Die Mauer hat zwei Fenster. Wie viele Steinziegel brauchst du?', rows, 'S', `Ganze Mauer: ${h} · ${w}. Ziehe 2 Fenster mit je 2 · 2 Feldern ab.`, true); }]
  });
  BW.extendTopic('k4', 'flaeche', {
    2: [R => { const w = R.int(5, 12), h = R.int(3, 8); return planTask('Wie viele Blöcke hat dieser Boden? (von oben)', grid(w, h, 'b'), 'b', 'Fläche = Länge · Breite. Zähle eine Reihe und die Anzahl der Reihen.', false); }],
    3: [R => { const w = R.int(6, 11), h = R.int(5, 8), cw = R.int(2, w - 3), ch = R.int(2, h - 3), rows = cut(grid(w, h, 'b'), w - cw, 0, cw, ch, '.');
      return planTask('Wie viele Blöcke hat dieser L-förmige Boden?', rows, 'b', `Rechne das ganze Rechteck (${w} · ${h}) und ziehe die leere Ecke (${cw} · ${ch}) ab.`, false); }],
    4: [R => { const w = R.int(7, 12), h = R.int(5, 8), pw = R.int(2, 4), ph = R.int(2, 3), rows = cut(grid(w, h, 'g'), R.int(1, w - pw - 1), R.int(1, h - ph - 1), pw, ph, 'w');
      return planTask('Dein Garten hat einen Teich. Wie viele Grasblöcke hat der Garten?', rows, 'g', `Ganzer Garten: ${w} · ${h}. Der Teich hat ${pw} · ${ph} Felder.`, false); }],
    5: [R => { const w = R.int(7, 12), h = R.int(5, 9), rows = grid(w, h, 's').map((r, i) => i === 0 || i === h - 1 ? r : 's' + 'b'.repeat(w - 2) + 's');
      return R.chance(0.5)
        ? planTask('Ein Haus von oben: außen eine Wand aus Bruchstein, innen ein Boden aus Brettern. Wie viele Bretter liegen innen?', rows, 'b', `Innen ist der Boden ${w - 2} · ${h - 2} groß.`, false)
        : planTask('Ein Haus von oben: außen eine Wand aus Bruchstein, innen ein Boden aus Brettern. Wie viele Bruchsteinblöcke hat die Wand?', rows, 's', `Oben und unten je ${w}, links und rechts je ${h - 2} (die Ecken nicht doppelt zählen).`, false); }]
  });
})(typeof window !== 'undefined' ? window : globalThis);
