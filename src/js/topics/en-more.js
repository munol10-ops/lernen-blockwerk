/* Blockwerk – Englisch: größere Wortlisten, Bau-Englisch mit Pixelbildern, neue Aufgabenformen */
(function (g) {
  'use strict';
  const BW = g.BW, EN = BW.en, I = BW.items, esc = BW.esc;
  const T = { typing: true };
  const list = (cls, id) => BW.findTopic(cls, id).list;
  const grow = (cls, id, rows) => list(cls, id).push(...EN.list(rows));
  const pix = id => I.icon(id);

  // ===================== Klasse 2 =====================
  grow('k2', 'en2tiere', [
    ['bee', 'Biene', '🐝'], ['frog', 'Frosch', '🐸'], ['turtle', 'Schildkröte', '🐢'], ['fox', 'Fuchs', '🦊'], ['bear', 'Bär', '🐻'],
    ['lion', 'Löwe', '🦁'], ['elephant', 'Elefant', '🐘'], ['monkey', 'Affe', '🐒'], ['snake', 'Schlange', '🐍'], ['owl', 'Eule', '🦉'],
    ['spider', 'Spinne', '🕷️'], ['butterfly', 'Schmetterling', '🦋'], ['parrot', 'Papagei', '🦜'], ['snail', 'Schnecke', '🐌'], ['goat', 'Ziege', '🐐']
  ]);
  grow('k2', 'en2hallo', [
    ['good afternoon', 'Guten Tag (am Nachmittag)'], ['good evening', 'Guten Abend', '🌆'], ['sorry', 'Entschuldigung'], ['see you', 'Bis bald'],
    ['welcome', 'Willkommen'], ['Happy birthday!', 'Alles Gute zum Geburtstag!', '🎂'], ["Let's play!", 'Lass uns spielen!', '⚽'],
    ['How old are you?', 'Wie alt bist du?'], ["I'm eight.", 'Ich bin acht.'], ['My name is Max.', 'Ich heiße Max.']
  ]);
  list('k2', 'en2farben').push({ en: 'orange', de: 'orange', pic: '🟠', vis: BW.vis.swatch('#f08a24'), alt: [] });

  // Welche Farbe hat das? (Pixelbild eines Gegenstands)
  const ITEMCOL = [['kohle', 'black'], ['apfel', 'red'], ['mohn', 'red'], ['laub', 'green'], ['setzling', 'green'], ['weizen', 'yellow'],
    ['wolle', 'white'], ['ei', 'white'], ['eimer', 'grey'], ['bruchstein', 'grey'], ['kuerbis', 'orange'], ['karotte', 'orange'],
    ['stamm', 'brown'], ['brett', 'brown'], ['wasser', 'blue'], ['wolle_rot', 'red'], ['glowstone', 'yellow']];
  const colorOf = (R, L) => {
    const cols = list('k2', 'en2farben'), [id, en] = BW.bagPick('farbe-item', ITEMCOL, R), c = cols.find(x => x.en === en);
    const opts = R.shuffle([en, ...R.shuffle(cols.map(x => x.en).filter(x => x !== en)).slice(0, L <= 2 ? 2 : 3)]);
    return { type: 'choice', q: 'Welche Farbe hat das? Antworte auf Englisch.', html: `<div class="vocab">${pix(id)}<div class="de">${esc(I.name(id))}</div></div>`, plain: I.name(id),
      choices: opts, choiceSpeak: true, answer: en, sayAfter: en, hint: `Auf Deutsch ist es ${c.de}. Tippe auf 🔊, um die Farben zu hören.`, meta: { kind: 'vocab', dir: 'de-en', en, de: c.de } };
  };
  BW.extendTopic('k2', 'en2farben', { 1: [colorOf], 2: [colorOf], 3: [colorOf], 4: [colorOf], 5: [colorOf] });

  // Zählen mit Bildern und kleine Plus-Aufgaben auf Englisch
  const COUNT_IDS = ['apfel', 'ei', 'fackel', 'diamant', 'karotte', 'brot', 'kohle', 'smaragd', 'kuerbis', 'mohn'];
  const numOpts = (R, n, k) => { const s = new Set([n]); for (const d of R.shuffle([1, -1, 2, -2, 3])) { if (s.size >= k) break; if (n + d >= 1 && n + d <= 10) s.add(n + d); } return R.shuffle([...s]); };
  const howMany = (R, L) => {
    const n = R.int(L <= 2 ? 1 : 3, 10), id = BW.bagPick('zaehl-item', COUNT_IDS, R);
    return { type: 'choice', q: 'How many? Wie viele sind es? Antworte auf Englisch.', html: BW.helpers.icons(id, n), plain: `${n} × ${I.name(id)}`,
      choices: numOpts(R, n, L <= 2 ? 3 : 4).map(EN.numWord), choiceSpeak: true, answer: EN.numWord(n), sayAfter: EN.numWord(n),
      hint: 'Zähle zuerst auf Deutsch. Dann such das englische Zahlwort.', meta: { kind: 'enNum', n, dir: 'word' } };
  };
  const enPlus = R => {
    const a = R.int(1, 6), b = R.int(1, 10 - a), say = `${EN.numWord(a)} plus ${EN.numWord(b)}`;
    return { type: 'choice', q: 'Rechne auf Englisch:', html: `<div class="vocab"><div class="en">${say} ${BW.sayBtn(say)}</div></div>`, plain: say,
      choices: numOpts(R, a + b, 3).map(EN.numWord), choiceSpeak: true, answer: EN.numWord(a + b), sayAfter: `${say} is ${EN.numWord(a + b)}`,
      hint: `Rechne ${a} + ${b} und such dann das englische Zahlwort.`, meta: { kind: 'enSum', a, b } };
  };
  BW.extendTopic('k2', 'en2zahlen', { 1: [howMany], 2: [howMany], 3: [howMany], 4: [howMany, enPlus], 5: [howMany, enPlus] });

  // Neue Themen Klasse 2
  const BAU2 = EN.list([
    ['wood', 'Holz', null, { vis: pix('stamm') }], ['stone', 'Stein', null, { vis: pix('stein') }], ['glass', 'Glas', null, { vis: pix('glas') }],
    ['door', 'Tür', null, { vis: pix('tuer') }], ['bed', 'Bett', null, { vis: pix('bett') }], ['torch', 'Fackel', null, { vis: pix('fackel') }],
    ['ladder', 'Leiter', null, { vis: pix('leiter') }], ['fence', 'Zaun', null, { vis: pix('zaun') }], ['chest', 'Truhe', null, { vis: pix('truhe') }],
    ['bucket', 'Eimer', null, { vis: pix('eimer') }], ['sword', 'Schwert', null, { vis: pix('schwert:eisen') }], ['boat', 'Boot', null, { vis: pix('boot') }],
    ['flower', 'Blume', null, { vis: pix('mohn') }], ['axe', 'Axt', null, { vis: pix('axt:eisen') }], ['shovel', 'Schaufel', null, { vis: pix('schaufel:eisen') }],
    ['bow', 'Bogen', null, { vis: pix('bogen') }], ['shield', 'Schild', null, { vis: pix('schild') }], ['leaves', 'Blätter', null, { vis: pix('laub') }],
    ['pumpkin', 'Kürbis', null, { vis: pix('kuerbis') }], ['lamp', 'Lampe', null, { vis: pix('lampe') }]
  ]);
  const FOOD2 = EN.list([
    ['apple', 'Apfel', '🍎'], ['banana', 'Banane', '🍌'], ['bread', 'Brot', '🍞'], ['milk', 'Milch', '🥛'], ['egg', 'Ei', '🥚'], ['cake', 'Kuchen', '🍰'],
    ['cheese', 'Käse', '🧀'], ['water', 'Wasser', '💧'], ['carrot', 'Karotte', '🥕'], ['ice cream', 'Eis', '🍦'], ['strawberry', 'Erdbeere', '🍓'],
    ['pear', 'Birne', '🍐'], ['cherry', 'Kirsche', '🍒'], ['chocolate', 'Schokolade', '🍫']
  ]);
  const addEn = (cls, t) => { t.subject = 'en'; BW.addTopic(cls, t); };
  addEn('k2', { id: 'en2bau', title: 'Englisch: Bauen', intro: 'Hier lernst du englische Wörter für Blöcke und Werkzeuge. Viele davon kennst du aus Bauspielen.',
    example: 'Tür = door, Fackel = torch', exampleSay: 'door, torch', list: BAU2, gen: (L, R) => EN.vocab(R, L, BAU2) });
  addEn('k2', { id: 'en2essen', title: 'Englisch: Essen', intro: 'Das sind Wörter für Essen und Trinken. Sprich sie laut nach, dann merkst du sie dir besser.',
    example: 'Apfel = apple', exampleSay: 'apple', list: FOOD2, gen: (L, R) => EN.vocab(R, L, FOOD2) });

  // ===================== Klasse 4 =====================
  grow('k4', 'en4tiere', [
    ['turtle', 'Schildkröte', '🐢'], ['butterfly', 'Schmetterling', '🦋'], ['parrot', 'Papagei', '🦜'], ['snail', 'Schnecke', '🐌'], ['dolphin', 'Delfin', '🐬'],
    ['whale', 'Wal', '🐳'], ['shark', 'Hai', '🦈'], ['penguin', 'Pinguin', '🐧'], ['squirrel', 'Eichhörnchen', '🐿️'], ['hedgehog', 'Igel', '🦔'],
    ['mouse', 'Maus', '🐭'], ['duck', 'Ente', '🦆'], ['chicken', 'Huhn', '🐔'], ['bird', 'Vogel', '🐦'], ['fish', 'Fisch', '🐟'], ['goat', 'Ziege', '🐐'], ['bat', 'Fledermaus', '🦇']
  ]);
  grow('k4', 'en4essen', [
    ['ice cream', 'Eis', '🍦'], ['chocolate', 'Schokolade', '🍫'], ['potato', 'Kartoffel', '🥔'], ['pear', 'Birne', '🍐'], ['grapes', 'Weintrauben', '🍇'],
    ['lemon', 'Zitrone', '🍋'], ['soup', 'Suppe', '🍲'], ['rice', 'Reis', '🍚'], ['honey', 'Honig', '🍯'], ['salad', 'Salat', '🥗'], ['tea', 'Tee', '🍵'],
    ['cucumber', 'Gurke', '🥒'], ['meat', 'Fleisch', '🥩'], ['onion', 'Zwiebel', '🧅'], ['cherry', 'Kirsche', '🍒'], ['peach', 'Pfirsich', '🍑'],
    ['corn', 'Mais', '🌽'], ['pancake', 'Pfannkuchen', '🥞'], ['mushroom', 'Pilz', '🍄']
  ]);
  grow('k4', 'en4kleidung', [
    ['boots', 'Stiefel', '👢'], ['skirt', 'Rock'], ['jacket', 'Jacke'], ['pyjamas', 'Schlafanzug', null, { alt: ['pajamas'] }], ['belt', 'Gürtel'],
    ['glasses', 'Brille', '👓'], ['trainers', 'Turnschuhe', null, { alt: ['sneakers'] }], ['umbrella', 'Regenschirm', '☂️'], ['bag', 'Tasche', '👜'],
    ['helmet', 'Helm', '⛑️'], ['swimsuit', 'Badeanzug', '🩱'], ['tie', 'Krawatte', '👔'], ['sunglasses', 'Sonnenbrille', '🕶️'], ['crown', 'Krone', '👑']
  ]);
  grow('k4', 'en4koerper', [
    ['shoulder', 'Schulter'], ['neck', 'Hals'], ['back', 'Rücken'], ['tummy', 'Bauch', null, { alt: ['belly', 'stomach'] }], ['toe', 'Zeh'],
    ['thumb', 'Daumen', '👍'], ['elbow', 'Ellbogen'], ['cheek', 'Wange'], ['chin', 'Kinn'], ['tongue', 'Zunge', '👅'], ['bone', 'Knochen', '🦴'], ['heart', 'Herz', '❤️']
  ]);
  grow('k4', 'en4tage', [
    // April, August, September, November und winter heißen wie auf Deutsch – die wären zu leicht
    ['January', 'Januar'], ['February', 'Februar'], ['March', 'März'], ['May', 'Mai'], ['June', 'Juni'], ['July', 'Juli'], ['October', 'Oktober'],
    ['December', 'Dezember'], ['spring', 'Frühling', '🌷'], ['summer', 'Sommer', '☀️'], ['autumn', 'Herbst', '🍂', { alt: ['fall'] }]
  ]);
  list('k4', 'en4saetze').push(...[
    ['I like horses.', 'Ich mag Pferde.', 'like'], ['I like chocolate.', 'Ich mag Schokolade.', 'like'], ['I like music.', 'Ich mag Musik.', 'like'],
    ['I like my school.', 'Ich mag meine Schule.', 'like'], ['I like red.', 'Ich mag Rot.', 'like'], ['I like summer.', 'Ich mag den Sommer.', 'like'],
    ['I like books.', 'Ich mag Bücher.', 'like'], ['I like carrots.', 'Ich mag Karotten.', 'like'], ['I like my teacher.', 'Ich mag meine Lehrerin.', 'like'],
    ['I like games.', 'Ich mag Spiele.', 'like'],
    ['I have a ball.', 'Ich habe einen Ball.', 'have'], ['I have a pencil.', 'Ich habe einen Bleistift.', 'have'], ['I have green shoes.', 'Ich habe grüne Schuhe.', 'have'],
    ['I have a big house.', 'Ich habe ein großes Haus.', 'have'], ['I have three cats.', 'Ich habe drei Katzen.', 'have'], ['I have a friend.', 'Ich habe einen Freund.', 'have'],
    ['I have long hair.', 'Ich habe lange Haare.', 'have'], ['I have a rabbit.', 'Ich habe einen Hasen.', 'have'], ['I have a new game.', 'Ich habe ein neues Spiel.', 'have'],
    ['I have two hands.', 'Ich habe zwei Hände.', 'have'],
    ['Can I have a banana?', 'Kann ich eine Banane haben?', 'Can'], ['Can I play with you?', 'Darf ich mit dir spielen?', 'Can'], ['Can I watch TV?', 'Darf ich fernsehen?', 'Can'],
    ['Can I have a pencil?', 'Kann ich einen Bleistift haben?', 'Can'], ['Can I sit here?', 'Darf ich hier sitzen?', 'Can'], ['Can I come in?', 'Darf ich reinkommen?', 'Can'],
    ['Can I have some milk?', 'Kann ich etwas Milch haben?', 'Can'], ['Can I build a house?', 'Darf ich ein Haus bauen?', 'Can'], ['Can I go home?', 'Darf ich nach Hause gehen?', 'Can'],
    ['Can I see your book?', 'Darf ich dein Buch sehen?', 'Can']
  ].map(([en, de, key]) => ({ en, de, key })));

  const BAU4 = EN.list([
    ['crafting table', 'Werkbank', null, { vis: pix('werkbank') }], ['furnace', 'Ofen', null, { vis: pix('ofen') }], ['chest', 'Truhe', null, { vis: pix('truhe') }],
    ['torch', 'Fackel', null, { vis: pix('fackel') }], ['lantern', 'Laterne', null, { vis: pix('laterne') }], ['ladder', 'Leiter', null, { vis: pix('leiter') }],
    ['trapdoor', 'Falltür', null, { vis: pix('falltuer'), alt: ['trap door'] }], ['gate', 'Tor', null, { vis: pix('tor') }], ['fence', 'Zaun', null, { vis: pix('zaun') }],
    ['door', 'Tür', null, { vis: pix('tuer') }], ['glass', 'Glas', null, { vis: pix('glas') }], ['coal', 'Kohle', null, { vis: pix('kohle') }],
    ['iron', 'Eisen', null, { vis: pix('eisen') }], ['diamond', 'Diamant', null, { vis: pix('diamant') }], ['emerald', 'Smaragd', null, { vis: pix('smaragd') }],
    ['string', 'Faden', null, { vis: pix('faden') }], ['wool', 'Wolle', null, { vis: pix('wolle') }], ['bed', 'Bett', null, { vis: pix('bett') }],
    ['boat', 'Boot', null, { vis: pix('boot') }], ['fishing rod', 'Angel', null, { vis: pix('angel') }], ['bow', 'Bogen', null, { vis: pix('bogen') }],
    ['shield', 'Schild', null, { vis: pix('schild') }], ['bucket', 'Eimer', null, { vis: pix('eimer') }], ['pickaxe', 'Spitzhacke', null, { vis: pix('spitzhacke:eisen') }],
    ['axe', 'Axt', null, { vis: pix('axt:eisen') }], ['shovel', 'Schaufel', null, { vis: pix('schaufel:eisen') }], ['sword', 'Schwert', null, { vis: pix('schwert:eisen') }],
    ['hoe', 'Hacke', null, { vis: pix('hacke:eisen') }], ['shears', 'Schere', null, { vis: pix('schere') }], ['stairs', 'Treppe', null, { vis: pix('treppe'), alt: ['staircase'] }],
    ['lever', 'Hebel', null, { vis: pix('hebel') }], ['button', 'Knopf', null, { vis: pix('knopf') }], ['piston', 'Kolben', null, { vis: pix('kolben') }],
    ['hopper', 'Trichter', null, { vis: pix('trichter') }]
  ]);
  const SCHOOL = EN.list([
    ['pencil', 'Bleistift', '✏️'], ['pen', 'Füller', '🖊️'], ['book', 'Buch', '📕'], ['ruler', 'Lineal', '📏'], ['rubber', 'Radiergummi', null, { alt: ['eraser'] }],
    ['scissors', 'Schere', '✂️'], ['glue', 'Kleber'], ['school bag', 'Schulranzen', '🎒', { alt: ['schoolbag'] }], ['chair', 'Stuhl', '🪑'], ['desk', 'Schreibtisch'],
    ['teacher', 'Lehrer', '🧑‍🏫'], ['paper', 'Papier', '📄'], ['crayon', 'Wachsmalstift', '🖍️'], ['pencil case', 'Federmäppchen'], ['board', 'Tafel'],
    ['school', 'Schule', '🏫'], ['map', 'Landkarte', '🗺️'], ['calendar', 'Kalender', '📅'], ['classroom', 'Klassenzimmer'], ['homework', 'Hausaufgaben', '📝']
  ]);
  addEn('k4', { id: 'en4bau', title: 'Englisch: Bauen und Werkzeug', intro: 'Viele Bauspiele kannst du auch auf Englisch spielen. Mit diesen Wörtern verstehst du Blöcke, Werkzeuge und Rezepte.',
    example: 'Werkbank = crafting table', exampleSay: 'crafting table', list: BAU4, gen: (L, R) => EN.vocab(R, L, BAU4, T) });
  addEn('k4', { id: 'en4schule', title: 'Englisch: Schule', intro: 'Das sind die Dinge aus deiner Schultasche und deinem Klassenzimmer. In England heißt der Radiergummi „rubber“.',
    example: 'Lineal = ruler', exampleSay: 'ruler', list: SCHOOL, gen: (L, R) => EN.vocab(R, L, SCHOOL, T) });
})(typeof window !== 'undefined' ? window : globalThis);
