/* Blockwerk – Bauprojekte: jede Runde baut ihr Schritt für Schritt ein Projekt (mit Bauplänen und Rezepten) */
(function (g) {
  'use strict';
  const BW = g.BW, V = BW.bv, M = '−';
  const roll = BW.roll;
  const P = [];
  const add = p => P.push(p);
  // Sachaufgabe: [von Stufe, bis Stufe, R => [Frage, Lösung, Tipp, Rechenweg]]
  // Die Rechenwege prüft tests/check.mjs unabhängig nach.

  // ===== 1. Erste Hütte =====
  const HUT = ['...ebE...', '..ebbbE..', '.ebbbbbE.', '.BbbbbbB.', '.BqbTbqB.', '.BbbTbbB.', 'ggggggggg'];
  add({
    id: 'huette', name: 'Erste Hütte', cats: ['bauen', 'crafting', 'ueberleben'], final: HUT, side: true,
    goal: 'Eine sichere Hütte für die erste Nacht – mit Tür, Fenstern, Bett und Licht.',
    steps: [
      { t: 'Holz sammeln', x: 'Schlag Holzstämme von Bäumen ab. Aus 1 Stamm werden 4 Bretter.',
        v: () => V.craft(['...', '.s.', '...'], { s: 'stamm' }, 'brett', 4) },
      { t: 'Werkbank bauen', x: 'Lege 4 Bretter als Quadrat in dein Inventar. So bekommst du eine Werkbank mit 9 Feldern.',
        v: () => V.craft(['bb.', 'bb.', '...'], { b: 'brett' }, 'werkbank', 1) },
      { t: 'Grundriss legen', x: 'Lege den Rand 7 Blöcke breit und 5 tief, mit Holzstämmen an den Ecken. Bei einer ungeraden Breite sitzt die Tür genau in der Mitte.',
        v: () => V.plan(['BbbbbbB', 'b.....b', 'b.....b', 'b.....b', 'BbbTbbB'], { cap: 'Rand: 7 + 7 + 3 + 3 = 20 Blöcke' }) },
      { t: 'Wände hochziehen', x: 'Baue die Wände 3 Blöcke hoch. Lass Platz für Fenster – Glas machst du im Ofen aus Sand.',
        v: () => V.plan(['.BbbbbbB.', '.BqbTbqB.', '.BbbTbbB.', 'ggggggggg'], { side: true }) + V.smelt('sand', 'glas') },
      { t: 'Dach aus Treppen', x: 'Treppen machen ein schräges Dach. Lass es an jeder Seite 1 Block überstehen – das sieht viel schöner aus.',
        v: () => V.craft(['b..', 'bb.', 'bbb'], { b: 'brett' }, 'treppe', 4) + V.plan(HUT, { side: true }) },
      { t: 'Einrichten', x: 'Stell Bett, Werkbank, Truhe und Ofen hinein. Eine Fackel drinnen hält Monster fern.',
        v: () => V.plan(['BbbbbbB', 'bYY.ACb', 'b.....b', 'bF...Ob', 'BbbTbbB'], { title: 'Von oben – innen' }) }
    ],
    sach: {
      k2: [
        [1, 2, R => { const k = R.int(2, 5); return [`Aus 1 Holzstamm werden 4 Bretter. Wie viele Bretter bekommst du aus ${k} Stämmen?`, 4 * k, `Für jeden Stamm 4 Bretter: ${k} · 4.`, `${k}*4`]; }],
        [1, 3, R => { const a = R.int(6, 12), b = R.int(3, 8); return [`Für deine Hütte hast du ${a} Bretter. Du brauchst noch ${b} Bretter für die Tür. Wie viele Bretter sind das zusammen?`, a + b, 'Es kommt etwas dazu – rechne plus.', `${a}+${b}`]; }],
        [2, 4, R => { const h = R.int(2, 4), w = R.int(3, 7); return [`Eine Wand ist ${w} Blöcke breit und ${h} Blöcke hoch. Wie viele Blöcke brauchst du?`, w * h, `${h} Reihen mit je ${w} Blöcken: ${h} · ${w}.`, `${h}*${w}`]; }],
        [3, 5, R => { const [a, b] = roll(() => [R.int(30, 64), R.int(11, 40)], ([a, b]) => a - b >= 5); return [`Du hast ${a} Bretter. Für das Dach verbaust du ${b}. Wie viele bleiben übrig?`, a - b, `Es werden weniger: ${a} ${M} ${b}.`, `${a}-${b}`]; }],
        [4, 5, R => { const k = R.int(2, 4), t = R.int(2, 6); return [`Für ${k} Fenster brauchst du je ${t} Glas. Du hast schon 3 Glas. Wie viel Glas fehlt noch?`, k * t - 3, `Rechne erst ${k} · ${t}, dann ${M} 3.`, `${k}*${t}-3`]; }]
      ],
      k4: [
        [1, 2, R => { const k = R.int(12, 60); return [`Aus 1 Holzstamm werden 4 Bretter. Wie viele Bretter bekommst du aus ${k} Stämmen?`, 4 * k, `Rechne ${k} · 4.`, `${k}*4`]; }],
        [1, 3, R => { const w = R.int(5, 11), d = R.int(5, 9); return [`Der Rand deiner Hütte ist ${w} Blöcke breit und ${d} Blöcke tief. Wie viele Blöcke hat der Rand (die Ecken zählst du einmal)?`, 2 * w + 2 * (d - 2), `Vorne und hinten je ${w}, an den Seiten je ${d - 2}.`, `2*${w}+2*${d - 2}`]; }],
        [2, 4, R => { const w = R.int(5, 9), h = R.int(3, 5); return [`Alle 4 Wände sind ${w} Blöcke breit und ${h} hoch. Wie viele Blöcke brauchst du ohne Fenster und Tür?`, 4 * w * h, `Eine Wand: ${w} · ${h}. Dann mal 4.`, `4*${w}*${h}`]; }],
        [3, 5, R => { const s = R.int(3, 9), k = R.int(2, 4); return [`Für dein Dach brauchst du ${s * 4 * k} Treppen. Aus 6 Brettern werden 4 Treppen. Wie viele Bretter brauchst du?`, s * k * 6, `Teile durch 4, dann mal 6.`, `${s * 4 * k}/4*6`]; }],
        [4, 5, R => { const [a, f, t] = [R.int(150, 400), R.int(3, 8), R.int(4, 6)]; return [`Du hast ${a} Bretter. Du baust ${f} Fensterläden mit je ${t} Brettern und eine Tür mit 6 Brettern. Wie viele Bretter bleiben?`, a - f * t - 6, `Rechne ${f} · ${t} + 6 und ziehe das von ${a} ab.`, `${a}-${f}*${t}-6`]; }]
      ]
    }
  });

  // ===== 2. Baumhaus =====
  const TREE = ['..LLLLL..', '.LLLLLLL.', 'LLLLBLLLL', '..ebBbE..', '..bqBqb..', '.zbbBbbz.', '.bbbBDbb.', '....Bl...', '....Bl...', '....Bl...', '....Bl...', 'ggggggggg'];
  add({
    id: 'baumhaus', name: 'Baumhaus', cats: ['bauen', 'crafting', 'farmen'], final: TREE, side: true,
    goal: 'Ein Haus hoch oben im Baum – mit Leiter, Plattform, Geländer und Falltür.',
    steps: [
      { t: 'Den richtigen Baum', x: 'Such dir einen hohen Baum. Oder pflanze einen Setzling – mit Knochenmehl wächst er viel schneller.',
        v: () => V.craft(['...', '.k.', '...'], { k: 'knochen' }, 'knochenmehl', 3) + V.pairs([[['setzling', 'knochenmehl'], 'stamm', 'Baum wächst schneller']]) },
      { t: 'Leiter bauen', x: 'Aus 7 Stöcken in H-Form werden 3 Leitern. Setze die Leiter direkt an den Stamm.',
        v: () => V.craft(['s.s', 'sss', 's.s'], { s: 'stock' }, 'leiter', 3) + V.plan(['....Bl...', '....Bl...', '....Bl...', 'ggggggggg'], { side: true, maxW: 220 }) },
      { t: 'Plattform', x: 'Baue in 6 Blöcken Höhe eine Plattform aus Brettern rund um den Stamm. Neben der Leiter bleibt ein Loch für die Falltür.',
        v: () => V.plan(['bbbbbbb', 'bbbbbbb', 'bbbbbbb', 'bbbBbbb', 'bbbbDbb', 'bbbbbbb', 'bbbbbbb'], { cap: '7 · 7 = 49 Felder, davon 1 Stamm und 1 Falltür → 47 Bretter' }) },
      { t: 'Geländer', x: 'Ein Zaun am Rand schützt vor dem Runterfallen. Aus 4 Brettern und 2 Stöcken werden 3 Zäune.',
        v: () => V.craft(['bsb', 'bsb', '...'], { b: 'brett', s: 'stock' }, 'zaun', 3) + V.plan(['zzzzzzz', 'zbbbbbz', 'zbbbbbz', 'zbbBbbz', 'zbbbDbz', 'zbbbbbz', 'zzzzzzz'], { cap: 'Rundherum: 7 + 7 + 5 + 5 = 24 Zäune' }) },
      { t: 'Kleine Hütte oben', x: 'Baue auf der Plattform eine kleine Hütte um den Stamm. Fenster aus Glas, Dach aus Treppen.',
        v: () => V.plan(['..ebBbE..', '..bqBqb..', '.zbbBbbz.', '.bbbBDbb.'], { side: true }) },
      { t: 'Falltür und Licht', x: 'Aus 6 Brettern werden 2 Falltüren – eine kommt über die Leiter. Laternen machen es hell, damit keine Monster kommen.',
        v: () => V.craft(['bbb', 'bbb', '...'], { b: 'brett' }, 'falltuer', 2) + V.mats([['laterne'], ['falltuer'], ['leiter']], 'Zum Schluss') }
    ],
    sach: {
      k2: [
        [1, 2, R => { const k = R.int(2, 6); return [`Aus 7 Stöcken werden 3 Leitern. Du baust ${k}-mal. Wie viele Leitern hast du?`, 3 * k, `Jedes Mal 3 Leitern: ${k} · 3.`, `${k}*3`]; }],
        [1, 3, R => { const a = R.int(3, 9), b = R.int(2, 9); return [`Die Plattform ist ${a} Blöcke hoch. Die Hütte darauf ist ${b} Blöcke hoch. Wie hoch ist alles zusammen?`, a + b, 'Lege beide Höhen zusammen: plus.', `${a}+${b}`]; }],
        [2, 4, R => { const s = R.int(3, 7); return [`Die Plattform ist ${s} Blöcke lang und ${s} Blöcke breit. Wie viele Bretter brauchst du?`, s * s, `${s} Reihen mit je ${s} Brettern: ${s} · ${s}.`, `${s}*${s}`]; }],
        [3, 5, R => { const h = R.int(5, 12), n = R.int(2, h - 2); return [`Deine Leiter soll ${h} Blöcke hoch werden. Du hast schon ${n} Leitern gesetzt. Wie viele fehlen noch?`, h - n, `Rechne ${h} ${M} ${n}.`, `${h}-${n}`]; }],
        [4, 5, R => { const k = R.int(2, 5); return [`Für 3 Zäune brauchst du 4 Bretter. Wie viele Bretter brauchst du für ${3 * k} Zäune?`, 4 * k, `${3 * k} Zäune sind ${k}-mal 3 Zäune. Also ${k} · 4.`, `${3 * k}/3*4`]; }]
      ],
      k4: [
        [1, 2, R => { const s = R.int(5, 13); return [`Die Plattform ist ${s} · ${s} Blöcke groß. In der Mitte steht 1 Stamm. Wie viele Bretter brauchst du?`, s * s - 1, `Rechne ${s} · ${s} ${M} 1.`, `${s}*${s}-1`]; }],
        [1, 3, R => { const s = R.int(5, 15); return [`Um eine quadratische Plattform mit ${s} Blöcken Seitenlänge kommt ein Zaun. Wie viele Zäune brauchst du (Ecken nur einmal)?`, 4 * s - 4, `4 Seiten mit je ${s} Zäunen, aber die 4 Ecken zählst du doppelt: 4 · ${s} ${M} 4.`, `4*${s}-4`]; }],
        [2, 4, R => { const n = R.int(12, 40); return [`Aus 7 Stöcken werden 3 Leitern. Wie viele Stöcke brauchst du für ${3 * n} Leitern?`, 7 * n, `${3 * n} : 3 = ${n}, dann mal 7.`, `${3 * n}/3*7`]; }],
        [3, 5, R => { const n = R.int(5, 25); return [`Für 3 Zäune brauchst du 4 Bretter. Du willst ${3 * n} Zäune bauen. Wie viele Bretter brauchst du?`, 4 * n, `Rechne zuerst ${3 * n} : 3, dann mal 4.`, `${3 * n}/3*4`]; }],
        [4, 5, R => { const [h, w] = roll(() => [R.int(14, 30), R.int(5, 12)], ([h, w]) => h - w - 4 >= 2); return [`Dein Baum ist ${h} Blöcke hoch. Die Plattform ist in ${w} Blöcken Höhe, die Hütte darauf ist 4 Blöcke hoch. Wie viele Blöcke ragt der Baum über das Hüttendach hinaus?`, h - w - 4, `Rechne ${h} ${M} ${w} ${M} 4.`, `${h}-${w}-4`]; }]
      ]
    }
  });

  // ===== 3. Brücke =====
  const BRIDGE = ['F...F...F...F', 'zzzzzzzzzzzzz', 'ppppppppppppp', 'gg..B...B..gg', 'ddwwBwwwBwwdd', 'dddwBwwwBwddd', 'ddddsssssdddd'];
  add({
    id: 'bruecke', name: 'Brücke', cats: ['bauen', 'ueberleben'], final: BRIDGE, side: true,
    goal: 'Eine Holzbrücke über den Fluss – mit Pfeilern, Geländer und Laternen.',
    steps: [
      { t: 'Fluss messen', x: 'Zähle, wie viele Blöcke der Fluss breit ist. Plane die Brücke auf jeder Seite 2 Blöcke länger, damit sie fest auf dem Ufer liegt.',
        v: () => V.plan(['gggwwwwwggg', 'gggwwwwwggg', 'gxxxxxxxxxg', 'gggwwwwwggg', 'gggwwwwwggg'], { cap: 'Fluss 5 Blöcke → Brücke 2 + 5 + 2 = 9 Blöcke' }) },
      { t: 'Pfeiler setzen', x: 'Stell alle 4 Blöcke einen Pfeiler aus Holzstämmen ins Wasser. Er reicht vom Grund bis unter den Brückenboden.',
        v: () => V.plan(['gg..B...B..gg', 'ddwwBwwwBwwdd', 'dddwBwwwBwddd', 'ddddsssssdddd'], { side: true }) },
      { t: 'Brückenboden', x: 'Lege den Boden aus Stufen. Aus 3 Brettern werden 6 Stufen – so sparst du Holz.',
        v: () => V.craft(['...', '...', 'bbb'], { b: 'brett' }, 'stufe', 6) },
      { t: 'Geländer', x: 'Setze an beide Ränder Zäune. So fällt niemand ins Wasser.',
        v: () => V.plan(['gggwwwwwggg', 'gzzzzzzzzzg', 'gpppppppppg', 'gzzzzzzzzzg', 'gggwwwwwggg'], { cap: '2 Reihen mit je 9 Zäunen = 18 Zäune' }) },
      { t: 'Laternen', x: 'Auf jeden 4. Zaunpfosten kommt Licht. Eine Laterne baust du aus 8 Eisennuggets und 1 Fackel.',
        v: () => V.craft(['nnn', 'nfn', 'nnn'], { n: 'nugget', f: 'fackel' }, 'laterne', 1) + V.craft(['...', '.e.', '...'], { e: 'eisen' }, 'nugget', 9) },
      { t: 'Boot für unten durch', x: 'Fertig! Mit einem Boot aus 5 Brettern kannst du sogar unter deiner Brücke durchfahren.',
        v: () => V.craft(['...', 'b.b', 'bbb'], { b: 'brett' }, 'boot', 1) }
    ],
    sach: {
      k2: [
        [1, 2, R => { const w = R.int(3, 9); return [`Der Fluss ist ${w} Blöcke breit. Die Brücke soll auf jeder Seite 2 Blöcke länger sein. Wie lang wird die Brücke?`, w + 4, `${w} + 2 + 2.`, `${w}+2+2`]; }],
        [1, 3, R => { const n = R.int(2, 9); return [`Aus 3 Brettern werden 6 Stufen. Du baust ${n}-mal. Wie viele Stufen hast du?`, 6 * n, `Jedes Mal 6 Stufen: ${n} · 6.`, `${n}*6`]; }],
        [2, 4, R => { const l = R.int(5, 12); return [`Die Brücke ist ${l} Blöcke lang. Auf beiden Seiten kommt ein Zaun. Wie viele Zäune brauchst du?`, 2 * l, `Zwei Seiten mit je ${l}: 2 · ${l}.`, `2*${l}`]; }],
        [3, 5, R => { const [a, b] = roll(() => [R.int(40, 90), R.int(12, 39)], ([a, b]) => a > b + 5); return [`Für die Brücke brauchst du ${a} Bretter. ${b} Bretter hast du schon. Wie viele fehlen noch?`, a - b, `Rechne ${a} ${M} ${b}.`, `${a}-${b}`]; }],
        [4, 5, R => { const k = R.int(2, 5); return [`Für 1 Laterne brauchst du 8 Eisennuggets. Wie viele Nuggets brauchst du für ${k} Laternen?`, 8 * k, `Rechne ${k} · 8.`, `${k}*8`]; }]
      ],
      k4: [
        [1, 2, R => { const h = R.int(4, 12), p = R.int(3, 12); return [`Jeder Pfeiler ist ${h} Holzstämme hoch. Du baust ${p} Pfeiler. Wie viele Holzstämme brauchst du?`, h * p, `Rechne ${p} · ${h}.`, `${p}*${h}`]; }],
        [1, 3, R => { const l = R.int(12, 60), b = R.int(2, 3); return [`Die Brücke ist ${l} Blöcke lang und ${b} Blöcke breit. Wie viele Stufen brauchst du für den Boden?`, l * b, `Rechne ${l} · ${b}.`, `${l}*${b}`]; }],
        [2, 4, R => { const s = R.int(4, 30) * 6; return [`Aus 3 Brettern werden 6 Stufen. Du brauchst ${s} Stufen. Wie viele Bretter sind das?`, s / 2, `${s} : 6 · 3 – oder einfach ${s} : 2.`, `${s}/6*3`]; }],
        [3, 5, R => { const n = R.int(3, 15); return [`Die Brücke ist ${4 * n} Blöcke lang. Alle 4 Blöcke steht ein Pfeiler – auch ganz am Anfang und ganz am Ende. Wie viele Pfeiler sind das?`, n + 1, `${4 * n} : 4 = ${n} Abstände. Pfeiler gibt es einen mehr als Abstände.`, `${4 * n}/4+1`]; }],
        [4, 5, R => { const m = R.int(1, 6); return [`Für 1 Laterne brauchst du 8 Eisennuggets. Aus 1 Eisenbarren werden 9 Nuggets. Wie viele Eisenbarren brauchst du für ${9 * m} Laternen?`, 8 * m, `${9 * m} · 8 Nuggets, dann : 9.`, `${9 * m}*8/9`]; }],
        [4, 5, R => { const l = R.int(15, 45), b = R.int(150, 400); return [`Du hast ${b} Zäune. Die Brücke ist ${l} Blöcke lang und bekommt auf beiden Seiten ein Geländer. Wie viele Zäune bleiben übrig?`, b - 2 * l, `Rechne ${b} ${M} 2 · ${l}.`, `${b}-2*${l}`]; }]
      ]
    }
  });

  // ===== 4. Weizenfarm =====
  const FIELD = r => ['zzzzzZzzzzz'].concat([...Array(9).keys()].map(i => 'z' + (i === 4 ? r.slice(0, 4) + 'w' + r.slice(5) : r) + 'z'), ['zzzzzzzzzzz']);
  const FARM = FIELD('WWWWWWWWW').map((r, i, a) => (i === 0 || i === a.length - 1) ? 'F' + r.slice(1, -1) + 'F' : r);
  add({
    id: 'farm', name: 'Weizenfarm', cats: ['farmen', 'crafting'], final: FARM, side: false,
    goal: 'Ein Weizenfeld mit Wasser in der Mitte, Zaun, Licht – und am Ende frisches Brot.',
    steps: [
      { t: 'Hacke bauen', x: 'Für eine Hacke legst du 2 Bretter oben hin und 2 Stöcke darunter. Mit der Hacke wird aus Gras Ackerboden.',
        v: () => V.craft(['bb.', '.s.', '.s.'], { b: 'brett', s: 'stock' }, 'hacke:holz', 1) + V.pairs([['hacke:holz', 'erde', 'Gras wird zu Ackerboden']]) },
      { t: 'Wasser in die Mitte', x: 'Wasser hält den Boden bis zu 4 Blöcke weit feucht. 1 Wasserblock in der Mitte reicht für ein Feld mit 9 · 9 Blöcken.',
        v: () => V.plan(['fffffffff', 'fffffffff', 'fffffffff', 'fffffffff', 'ffffwffff', 'fffffffff', 'fffffffff', 'fffffffff', 'fffffffff'], { cap: '9 · 9 = 81 Felder, 1 davon Wasser → 80 Ackerböden' }) },
      { t: 'Samen pflanzen', x: 'Samen bekommst du, wenn du hohes Gras abbaust. Pflanze auf jeden Ackerboden einen Samen.',
        v: () => V.pairs([['erde', 'samen', 'Gras abbauen'], [['samen', 'erde'], 'weizen', 'pflanzen und warten']]) },
      { t: 'Zaun und Tor', x: 'Ein Zaun hält Tiere draußen, die sonst über das Feld trampeln. Das Tor baust du aus 4 Stöcken und 2 Brettern.',
        v: () => V.craft(['sbs', 'sbs', '...'], { s: 'stock', b: 'brett' }, 'tor', 1) },
      { t: 'Licht für die Nacht', x: 'Pflanzen wachsen nur, wenn es hell genug ist. Mit Fackeln auf den Zaunecken wächst der Weizen auch nachts.',
        v: () => V.plan(FARM, { maxW: 300 }) },
      { t: 'Ernten und Brot backen', x: 'Reifer Weizen ist goldgelb. Aus 3 Weizen in einer Reihe wird 1 Brot.',
        v: () => V.craft(['...', 'www', '...'], { w: 'weizen' }, 'brot', 1) }
    ],
    sach: {
      k2: [
        [1, 2, R => { const n = R.int(2, 6); return [`Für 1 Brot brauchst du 3 Weizen. Wie viel Weizen brauchst du für ${n} Brote?`, 3 * n, `Für jedes Brot 3 Weizen: ${n} · 3.`, `${n}*3`]; }],
        [1, 3, R => { const r = R.int(2, 5), k = R.int(3, 9); return [`Dein Feld hat ${r} Reihen mit je ${k} Pflanzen. Wie viele Pflanzen sind das?`, r * k, `Rechne ${r} · ${k}.`, `${r}*${k}`]; }],
        [2, 4, R => { const k = R.int(2, 9); return [`Du erntest ${3 * k} Weizen. Für 1 Brot brauchst du 3 Weizen. Wie viele Brote kannst du backen?`, k, `Wie oft passt die 3 in ${3 * k}?`, `${3 * k}/3`]; }],
        [3, 5, R => { const [a, b] = roll(() => [R.int(20, 60), R.int(11, 35)], ([a, b]) => a - b >= 5); return [`Du hast ${a} Samen. Du pflanzt ${b} davon ein. Wie viele Samen hast du noch?`, a - b, `Rechne ${a} ${M} ${b}.`, `${a}-${b}`]; }],
        [4, 5, R => { const r = R.int(3, 9); return [`Ein Feld ist 9 Blöcke breit und ${r} Blöcke lang. 1 Block davon ist Wasser. Wie viele Ackerböden hat das Feld?`, 9 * r - 1, `Rechne ${r} · 9 ${M} 1.`, `${r}*9-1`]; }]
      ],
      k4: [
        [1, 2, R => { const n = R.int(12, 99); return [`Für 1 Brot brauchst du 3 Weizen. Wie viel Weizen brauchst du für ${n} Brote?`, 3 * n, `Rechne ${n} · 3.`, `${n}*3`]; }],
        [1, 3, R => { const f = R.int(2, 6); return [`Ein Feld mit 9 · 9 Blöcken hat in der Mitte 1 Wasserblock. Du baust ${f} solcher Felder. Wie viele Ackerböden sind das?`, 80 * f, `Ein Feld: 81 ${M} 1 = 80. Dann mal ${f}.`, `${f}*(81-1)`]; }],
        [2, 4, R => { const n = R.int(4, 30); return [`Aus 9 Weizen wird 1 Heuballen. Du hast ${9 * n} Weizen. Wie viele Heuballen kannst du bauen?`, n, `Rechne ${9 * n} : 9.`, `${9 * n}/9`]; }],
        [3, 5, R => { const w = R.int(9, 25), l = R.int(9, 25); return [`Um ein Feld, ${w} Blöcke breit und ${l} Blöcke lang, kommt ein Zaun direkt außen herum. Wie viele Zaunteile brauchst du (mit den 4 Ecken)?`, 2 * (w + l) + 4, `Zwei Seiten ${w}, zwei Seiten ${l}, plus 4 Ecken.`, `2*(${w}+${l})+4`]; }],
        [4, 5, R => { const e = R.int(150, 500), b = R.int(10, 40); return [`Du erntest ${e} Weizen und backst ${b} Brote mit je 3 Weizen. Wie viel Weizen bleibt übrig?`, e - 3 * b, `Rechne ${e} ${M} ${b} · 3.`, `${e}-${b}*3`]; }]
      ]
    }
  });

  // ===== 5. Redstone-Tür =====
  const RS = ['.R.....', '.r.....', '.r..P..', 'SSSSISS', '.K..P..', '.......'];
  add({
    id: 'rstuer', name: 'Redstone-Tür', cats: ['redstone', 'werkzeuge'], final: RS, side: false,
    goal: 'Eine Eisentür, die von selbst aufgeht – und eine Klingel mit Lampe.',
    steps: [
      { t: 'Redstone finden', x: 'Redstone-Erz liegt tief unten in Höhlen. Du brauchst mindestens eine Eisen-Spitzhacke, sonst bekommst du nichts.',
        v: () => V.pairs([[['spitzhacke:eisen', 'redstoneerz'], 'redstone', 'mindestens Eisen!']]) + V.plan(['sssss', 's5ss6', 'ss@ss', '8ss7s', '#####'], { side: true, title: 'Tief unten', maxW: 220 }) },
      { t: 'Eisentür bauen', x: 'Aus 6 Eisenbarren werden 3 Eisentüren. Eine Eisentür geht nur mit Redstone auf – mit der Hand nicht.',
        v: () => V.craft(['ee.', 'ee.', 'ee.'], { e: 'eisen' }, 'eisentuer', 3) },
      { t: 'Hebel und Lampe', x: 'Ein Hebel ist wie ein Lichtschalter. Verbinde ihn mit Redstone-Staub und einer Redstone-Lampe: Hebel an, Lampe an!',
        v: () => V.craft(['.s.', '.c.', '...'], { s: 'stock', c: 'bruchstein' }, 'hebel', 1) + V.plan(['Hrrrrr', '.....r', '.....R'], { maxW: 260 }) },
      { t: 'Druckplatten', x: 'Leg vor und hinter die Tür je eine Druckplatte. Trittst du drauf, geht die Tür auf – und danach wieder zu.',
        v: () => V.craft(['...', 'tt.', '...'], { t: 'stein' }, 'druckplatte', 1) + V.plan(['...P...', 'SSSISSS', '...P...'], { maxW: 260 }) },
      { t: 'Wie weit reicht das Signal?', x: 'Ein Redstone-Signal reicht nur 15 Blöcke weit. Ein Verstärker macht es wieder voll stark.',
        v: () => V.craft(['...', 'jrj', 'ttt'], { j: 'rsfackel', r: 'redstone', t: 'stein' }, 'verstaerker', 1) + V.plan(['HrrrrrrVrrrrR'], { maxW: 330, cap: 'Hebel → Staub → Verstärker → Staub → Lampe' }) },
      { t: 'Klingel', x: 'Ein Knopf schaltet nur kurz ein – perfekt als Klingel. Setz ihn außen an die Wand und führ Redstone zur Lampe drinnen.',
        v: () => V.plan(RS, { cap: 'Knopf außen, Lampe innen, Druckplatten an der Tür' }) }
    ],
    sach: {
      k2: [
        [1, 2, R => { const a = R.int(3, 9), b = R.int(2, 8); return [`Deine Redstone-Spur ist ${a} Blöcke lang. Du baust noch ${b} Blöcke dazu. Wie lang ist sie jetzt?`, a + b, 'Es kommt etwas dazu: plus.', `${a}+${b}`]; }],
        [1, 3, R => { const n = R.int(2, 5); return [`Aus 6 Eisenbarren werden 3 Eisentüren. Wie viele Eisentüren bekommst du aus ${6 * n} Barren?`, 3 * n, `${6 * n} Barren sind ${n}-mal 6 Barren. Also ${n} · 3 Türen.`, `${6 * n}/6*3`]; }],
        [2, 4, R => { const d = R.int(3, 14); return [`Ein Signal reicht 15 Blöcke weit. Deine Spur ist schon ${d} Blöcke lang. Wie viele Blöcke reicht es noch?`, 15 - d, `Rechne 15 ${M} ${d}.`, `15-${d}`]; }],
        [3, 5, R => { const t = R.int(2, 6); return [`Für jede Tür brauchst du 2 Druckplatten. Wie viele Druckplatten brauchst du für ${t} Türen?`, 2 * t, `Rechne ${t} · 2.`, `${t}*2`]; }],
        [4, 5, R => { const v = R.int(1, 5); return [`Ein Signal reicht 15 Blöcke weit. Jeder Verstärker schafft wieder 15 Blöcke. Wie weit reicht es mit ${v} ${v === 1 ? 'Verstärker' : 'Verstärkern'}?`, 15 + 15 * v, `15 Blöcke am Anfang, dann ${v}-mal 15 dazu.`, `15+${v}*15`]; }]
      ],
      k4: [
        [1, 2, R => { const n = R.int(4, 25); return [`Aus 6 Eisenbarren werden 3 Eisentüren. Wie viele Barren brauchst du für ${3 * n} Türen?`, 6 * n, `${3 * n} : 3 = ${n}. Dann ${n} · 6.`, `${3 * n}/3*6`]; }],
        [1, 3, R => { const n = R.int(2, 7); return [`Eine Redstone-Spur ist ${15 * n} Blöcke lang. Nach je 15 Blöcken kommt ein Verstärker, am Ende brauchst du keinen. Wie viele Verstärker sind das?`, n - 1, `${15 * n} : 15 = ${n} Stücke. Dazwischen liegt ein Verstärker weniger.`, `${15 * n}/15-1`]; }],
        [2, 4, R => { const k = R.int(3, 12); return [`Ein Verstärker braucht 2 Redstone-Fackeln, 1 Redstone-Staub und 3 Stein. Eine Redstone-Fackel braucht 1 Redstone-Staub. Wie viel Redstone-Staub brauchst du für ${k} Verstärker?`, 3 * k, `Pro Verstärker 2 + 1 = 3 Staub. Dann mal ${k}.`, `${k}*(2+1)`]; }],
        [3, 5, R => { const d = R.int(3, 24); return [`Ein Spieltag mit Nacht dauert 20 Minuten. Deine Lampe mit Tageslichtsensor erlebt ${d} Spieltage. Wie viele Minuten sind das?`, 20 * d, `Rechne ${d} · 20.`, `${d}*20`]; }],
        [4, 5, R => { const r = R.int(120, 400), d = R.int(3, 9), l = R.int(8, 15); return [`Du hast ${r} Redstone-Staub. Du baust ${d} Türen mit je einer Spur von ${l} Blöcken. Wie viel Staub bleibt übrig?`, r - d * l, `Rechne ${r} ${M} ${d} · ${l}.`, `${r}-${d}*${l}`]; }]
      ]
    }
  });

  // ===== 6. Leuchtturm =====
  const LIGHT = ['...U...', '..UUU..', '.zqGqz.', 'SSSSSSS', '.uuuuu.', '.UUUUU.', '.uuquu.', '.UUUUU.', '.uuuuu.', '.UUUUU.', '.uuTuu.', '.uuTuu.', 'nnnnnnn'];
  add({
    id: 'leuchtturm', name: 'Leuchtturm', cats: ['bauen', 'redstone'], final: LIGHT, side: true,
    goal: 'Ein rot-weißer Leuchtturm am Wasser, der nachts leuchtet.',
    steps: [
      { t: 'Der beste Platz', x: 'Ein Leuchtturm steht am Wasser, damit man ihn von weitem sieht. Ein Sandstrand oder eine kleine Insel ist perfekt.',
        v: () => V.plan(['wwwwwwwww', 'wwwnnnwww', 'wwnnxnnww', 'wwwnnnwww', 'wwwwwwwww'], { cap: 'Gelbes Feld = hier kommt der Turm hin' }) },
      { t: 'Runder Turm', x: 'Lass bei einem Quadrat aus 5 · 5 Blöcken die 4 Ecken weg – dann sieht der Turm rund aus. Innen bleibt er hohl.',
        v: () => V.layers([['Quadrat', ['UUUUU', 'U...U', 'U...U', 'U...U', 'UUUUU']], ['Rund', ['.UUU.', 'U...U', 'U...U', 'U...U', '.UTU.']]], { cap: '16 Blöcke im Quadrat, ohne Ecken nur 12' }) },
      { t: 'Streifen', x: 'Abwechselnd weiße und rote Wolle gibt die typischen Streifen. Rote Wolle färbst du mit roter Farbe aus einer Mohnblume.',
        v: () => V.craft(['...', '.m.', '...'], { m: 'mohn' }, 'farbe_rot', 1) + V.craft(['...', '.wf', '...'], { w: 'wolle', f: 'farbe_rot' }, 'wolle_rot', 1) },
      { t: 'Leiter innen', x: 'Innen führt eine Leiter nach oben. Setze sie Block für Block an die Innenwand.',
        v: () => V.plan(['.UUU.', 'Ul..U', 'U...U', 'U...U', '.UTU.'], { title: 'Von oben – eine Ebene', maxW: 220 }) },
      { t: 'Das Licht', x: 'Oben kommt Licht hin, rundherum Glas. Eine Redstone-Lampe mit Tageslichtsensor im Nachtmodus geht nachts von selbst an.',
        v: () => V.craft(['.r.', 'rgr', '.r.'], { r: 'redstone', g: 'glowstone' }, 'lampe', 1) + V.plan(['M', 'R'], { side: true, maxW: 80, title: 'Sensor auf der Lampe' }) },
      { t: 'Aussichtsbalkon', x: 'Ein Ring aus Steinziegeln mit Zaun wird zum Balkon. Von dort siehst du weit über das Meer.',
        v: () => V.plan(LIGHT, { side: true }) }
    ],
    sach: {
      k2: [
        [1, 2, R => { const s = R.int(3, 8); return [`Dein Turm hat ${s} weiße und ${s} rote Streifen. Wie viele Streifen sind das?`, 2 * s, `Rechne ${s} + ${s}.`, `${s}+${s}`]; }],
        [1, 3, R => { const h = R.int(10, 30), d = R.int(2, 9); return [`Der Turm ist ${h} Blöcke hoch. Oben kommen noch ${d} Blöcke für das Licht dazu. Wie hoch ist er dann?`, h + d, `Rechne ${h} + ${d}.`, `${h}+${d}`]; }],
        [2, 4, R => { const e = R.int(2, 8); return [`Eine runde Ebene des Turms hat 12 Blöcke. Wie viele Blöcke brauchst du für ${e} Ebenen?`, 12 * e, `Rechne ${e} · 12 – zum Beispiel ${e} · 10 + ${e} · 2.`, `${e}*12`]; }],
        [3, 5, R => { const h = R.int(20, 60), l = R.int(5, h - 5); return [`Der Turm ist ${h} Blöcke hoch. Deine Leiter ist schon ${l} Blöcke hoch. Wie viele Leitern fehlen noch bis oben?`, h - l, `Rechne ${h} ${M} ${l}.`, `${h}-${l}`]; }],
        [4, 5, R => { const s = R.int(2, 4); return [`Jeder Streifen hat 2 Ebenen mit je 12 Wolle. Wie viel Wolle brauchst du für ${s} Streifen?`, 24 * s, `Ein Streifen: 2 · 12 = 24. Dann mal ${s}.`, `${s}*2*12`]; }]
      ],
      k4: [
        [1, 2, R => { const e = R.int(12, 60); return [`Eine runde Ebene hat 12 Blöcke. Der Turm hat ${e} Ebenen. Wie viele Blöcke brauchst du?`, 12 * e, `Rechne ${e} · 12.`, `${e}*12`]; }],
        [1, 3, R => { const n = R.int(5, 15); return [`Ein Quadrat mit ${n} · ${n} Blöcken ist innen hohl. Wie viele Blöcke hat der Rand? (Ecken einmal zählen)`, 4 * n - 4, `4 · ${n} ${M} 4, weil die Ecken sonst doppelt zählen.`, `4*${n}-4`]; }],
        [2, 4, R => { const h = R.int(20, 64), s = R.int(2, 4); return [`Der Turm ist ${h * s} Blöcke hoch und hat ${s} gleich hohe Teile. Wie hoch ist ein Teil?`, h, `Rechne ${h * s} : ${s}.`, `${h * s}/${s}`]; }],
        [3, 5, R => { const w = R.int(400, 900), e = R.int(8, 30); return [`Du hast ${w} Wolle. Jede Ebene braucht 12 Wolle. Du baust ${e} Ebenen. Wie viel Wolle bleibt übrig?`, w - 12 * e, `Rechne ${w} ${M} ${e} · 12.`, `${w}-${e}*12`]; }],
        [4, 5, R => { const k = R.int(3, 12); return [`Eine Redstone-Lampe braucht 4 Redstone-Staub und 1 Leuchtstein. Wie viele Zutaten brauchst du für ${k} Lampen insgesamt?`, 5 * k, `Pro Lampe 4 + 1 = 5 Zutaten.`, `${k}*(4+1)`]; }]
      ]
    }
  });

  // ===== 7. Tierstall =====
  const STALL = ['FzzzZzzzF', 'z.1...3.z', 'z...h...z', 'z2.....4z', 'z..h..1.z', 'z.3...2.z', 'FzzzzzzzF'];
  add({
    id: 'stall', name: 'Tierstall', cats: ['farmen', 'crafting'], final: STALL, side: false,
    goal: 'Ein Gehege mit Kühen, Schweinen, Schafen und Hühnern – mit Futter und Licht.',
    steps: [
      { t: 'Gehege bauen', x: 'Baue einen Zaun im Rechteck. Tiere kommen nicht darüber, weil ein Zaun höher als ein Block ist.',
        v: () => V.plan(['zzzzZzzzz', 'z.......z', 'z.......z', 'z.......z', 'z.......z', 'z.......z', 'zzzzzzzzz'], { cap: 'Rand: 9 + 9 + 5 + 5 = 28 Teile – 27 Zäune und 1 Tor' }) },
      { t: 'Tiere anlocken', x: 'Tiere laufen dir nach, wenn du ihr Lieblingsfutter in der Hand hältst.',
        v: () => V.pairs([['weizen', 'kuh', 'Kühe mögen Weizen'], ['weizen', 'schaf', 'Schafe auch'], ['karotte', 'schwein', 'Schweine mögen Karotten'], ['samen', 'huhn', 'Hühner mögen Samen']]) },
      { t: 'Tierbabys', x: 'Füttere zwei Tiere derselben Art – dann kommt ein Baby. Danach brauchen die Eltern 5 Minuten Pause.',
        v: () => V.pairs([[['kuh', 'kuh'], 'kuh', 'mit Weizen füttern'], [['huhn', 'huhn'], 'huhn', 'mit Samen füttern']]) },
      { t: 'Heu und Futter', x: 'Aus 9 Weizen wird 1 Heuballen. So passt viel mehr Futter in deine Truhe.',
        v: () => V.craft(['www', 'www', 'www'], { w: 'weizen' }, 'heu', 1) },
      { t: 'Schafe scheren', x: 'Mit einer Schere bekommst du Wolle, ohne dem Schaf zu schaden. Die Schere baust du aus 2 Eisenbarren schräg.',
        v: () => V.craft(['.e.', 'e..', '...'], { e: 'eisen' }, 'schere', 1) + V.pairs([[['schere', 'schaf'], 'wolle', '1 bis 3 Wolle']]) },
      { t: 'Licht im Stall', x: 'Stelle Fackeln auf die Ecken. Im Hellen tauchen keine Monster zwischen deinen Tieren auf.',
        v: () => V.plan(STALL) }
    ],
    sach: {
      k2: [
        [1, 2, R => { const k = R.int(2, 9), s = R.int(1, 9); return [`Im Stall sind ${k} Kühe und ${s} Schafe. Wie viele Tiere sind das?`, k + s, 'Zähle beide zusammen: plus.', `${k}+${s}`]; }],
        [1, 3, R => { const n = R.int(2, 9); return [`Jedes Schaf gibt beim Scheren 2 Wolle. Du scherst ${n} Schafe. Wie viel Wolle bekommst du?`, 2 * n, `Rechne ${n} · 2.`, `${n}*2`]; }],
        [2, 4, R => { const p = R.int(2, 7); return [`Du hast ${p} Paare Hühner. Jedes Paar bekommt 1 Küken. Wie viele Hühner sind es dann?`, 3 * p, `Jedes Paar sind 2 Hühner plus 1 Küken = 3. Also ${p} · 3.`, `${p}*3`]; }],
        [3, 5, R => { const k = R.int(3, 10); return [`Eine Kuh frisst 1 Weizen zum Füttern. Du fütterst ${k} Kühe und ${k} Schafe mit Weizen. Wie viel Weizen brauchst du?`, 2 * k, `Rechne ${k} + ${k}.`, `${k}+${k}`]; }],
        [4, 5, R => { const w = R.int(4, 9), l = R.int(4, 9); return [`Das Gehege ist ${w} Blöcke breit und ${l} Blöcke lang. Wie viele Felder sind innen?`, w * l, `Rechne ${w} · ${l}.`, `${w}*${l}`]; }]
      ],
      k4: [
        [1, 2, R => { const w = R.int(7, 25), l = R.int(5, 20); return [`Ein Gehege ist außen ${w} Blöcke breit und ${l} Blöcke lang. Wie viele Zaunteile hat der Rand? (Ecken einmal)`, 2 * w + 2 * (l - 2), `Oben und unten je ${w}, links und rechts je ${l - 2}.`, `2*${w}+2*${l - 2}`]; }],
        [1, 3, R => { const n = R.int(3, 30); return [`Aus 9 Weizen wird 1 Heuballen. Wie viel Weizen steckt in ${n} Heuballen?`, 9 * n, `Rechne ${n} · 9.`, `${n}*9`]; }],
        [2, 4, R => { const p = R.int(4, 20); return [`Du hast ${2 * p} Kühe. Immer 2 Kühe bekommen 1 Kalb. Wie viele Kühe sind es danach?`, 3 * p, `${2 * p} : 2 = ${p} Kälber. Dann ${2 * p} + ${p}.`, `${2 * p}+${2 * p}/2`]; }],
        [3, 5, R => { const m = R.int(5, 9); return [`Bis ein Tier wieder ein Baby bekommen kann, dauert es 5 Minuten. Wie viele Sekunden sind ${m} solche Pausen?`, m * 300, `5 Minuten = 300 Sekunden. Dann mal ${m}.`, `${m}*5*60`]; }],
        [4, 5, R => { const w = R.int(200, 600), k = R.int(10, 30), h = R.int(5, 15); return [`Du hast ${w} Weizen. Du fütterst ${k} Tiere mit je 1 Weizen und baust ${h} Heuballen. Wie viel Weizen bleibt?`, w - k - 9 * h, `Ein Heuballen braucht 9 Weizen. Rechne ${w} ${M} ${k} ${M} ${h} · 9.`, `${w}-${k}-${h}*9`]; }]
      ]
    }
  });

  // ===== 8. Portal =====
  const PORTAL = ['..mm..', '.mvvm.', '.mvvm.', '.mvvm.', '..mm..', 'gggggg'];
  add({
    id: 'portal', name: 'Netherportal', cats: ['ueberleben', 'werkzeuge'], final: PORTAL, side: true,
    goal: 'Ein Portal aus Obsidian in die Feuerwelt – sicher gebaut und gut vorbereitet.',
    steps: [
      { t: 'Obsidian entsteht', x: 'Fließt Wasser über ruhende Lava, wird die Lava zu Obsidian. Bleib dabei weit weg vom Rand!',
        v: () => V.layers([['vorher', ['www', 'aaa', 'sss']], ['nachher', ['www', 'mmm', 'sss']]], { side: true }) },
      { t: 'Diamant-Spitzhacke', x: 'Obsidian ist so hart, dass nur eine Diamant- oder Netherit-Spitzhacke ihn abbaut. Das dauert fast 10 Sekunden pro Block.',
        v: () => V.craft(['ddd', '.s.', '.s.'], { d: 'diamant', s: 'stock' }, 'spitzhacke:diamant', 1) },
      { t: 'Den Rahmen bauen', x: 'Der kleinste Rahmen ist 4 Blöcke breit und 5 Blöcke hoch. Die Ecken darfst du weglassen – dann reichen 10 Obsidian.',
        v: () => V.plan(['.mm.', 'm..m', 'm..m', 'm..m', '.mm.'], { side: true, maxW: 200, cap: '2 + 2 + 3 + 3 = 10 Obsidian' }) },
      { t: 'Feuerzeug', x: 'Ein Feuerzeug machst du aus 1 Eisenbarren und 1 Feuerstein. Feuerstein findest du manchmal, wenn du Kies abbaust.',
        v: () => V.craft(['e..', '.f.', '...'], { e: 'eisen', f: 'feuerstein' }, 'feuerzeug', 1) + V.pairs([['kies', 'feuerstein', 'manchmal']]) },
      { t: 'Anzünden', x: 'Zünde die Innenseite des Rahmens an. Das lila Portal leuchtet und summt.',
        v: () => V.plan(PORTAL, { side: true, maxW: 220 }) },
      { t: 'Gut vorbereitet', x: 'Nimm Essen, Blöcke, Fackeln und eine Ersatz-Spitzhacke mit. Bau dir am Ziel gleich einen kleinen Schutz.',
        v: () => V.mats([['brot', 10], ['bruchstein', 64], ['fackel', 16], ['spitzhacke:eisen', 1]], 'Packliste') }
    ],
    sach: {
      k2: [
        [1, 2, R => { const a = R.int(2, 5), b = R.int(2, 5); return [`Für den Rahmen hast du ${a} Obsidian links und ${b} Obsidian rechts verbaut. Wie viele sind das?`, a + b, 'Zähle zusammen: plus.', `${a}+${b}`]; }],
        [1, 3, R => { const h = R.int(4, 10); return [`Du hast ${h} Obsidian. Ein Rahmen ohne Ecken braucht 10. Wie viele fehlen noch?`, 10 - h, `Rechne 10 ${M} ${h}.`, `10-${h}`]; }],
        [2, 4, R => { const p = R.int(2, 6); return [`Für 1 Portal brauchst du 10 Obsidian. Wie viele brauchst du für ${p} Portale?`, 10 * p, `Rechne ${p} · 10.`, `${p}*10`]; }],
        [3, 5, R => { const f = R.int(2, 9), b = R.int(10, 40); return [`Du packst ${f} Brote und ${b} Blöcke ein. Wie viele Sachen sind das?`, f + b, `Rechne ${f} + ${b}.`, `${f}+${b}`]; }],
        [4, 5, R => { const s = R.int(2, 9); return [`Ein Obsidian-Block braucht etwa 10 Sekunden zum Abbauen. Wie lange brauchst du für ${s} Blöcke?`, 10 * s, `Rechne ${s} · 10.`, `${s}*10`]; }]
      ],
      k4: [
        [1, 2, R => { const p = R.int(3, 25); return [`Ein Portal ohne Ecken braucht 10 Obsidian, mit Ecken 14. Wie viele Obsidian sparst du bei ${p} Portalen ohne Ecken?`, 4 * p, `Pro Portal sparst du 4. Rechne ${p} · 4.`, `${p}*(14-10)`]; }],
        [1, 3, R => { const w = R.int(4, 12), h = R.int(5, 12); return [`Ein Rahmen ist ${w} Blöcke breit und ${h} Blöcke hoch, ohne Ecken. Wie viele Obsidian brauchst du?`, 2 * (w - 2) + 2 * (h - 2), `Oben und unten je ${w - 2}, links und rechts je ${h - 2}.`, `2*(${w}-2)+2*(${h}-2)`]; }],
        [2, 4, R => { const s = R.int(12, 60); return [`Ein Obsidian-Block braucht mit der Diamant-Spitzhacke etwa 10 Sekunden. Wie viele Sekunden brauchst du für ${s} Blöcke?`, 10 * s, `Rechne ${s} · 10.`, `${s}*10`]; }],
        [3, 5, R => { const k = R.int(2, 8); return [`Im Feuerland ist 1 Block Weg so viel wie 8 Blöcke daheim. Du gehst dort ${k * 16} Blöcke. Wie weit wäre das daheim?`, 8 * k * 16, `Rechne ${k * 16} · 8.`, `${k * 16}*8`]; }],
        [4, 5, R => { const d = R.int(800, 4000); return [`Dein Haus ist daheim ${d * 8} Blöcke entfernt. Im Feuerland ist jeder Weg 8-mal kürzer. Wie weit ist es dort?`, d, `Rechne ${d * 8} : 8.`, `${d * 8}/8`]; }]
      ]
    }
  });

  BW.projects = P;
  BW.project = id => P.find(p => p.id === id) || null;
})(typeof window !== 'undefined' ? window : globalThis);
