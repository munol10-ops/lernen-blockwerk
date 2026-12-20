/* Blockwerk – Englisch Klasse 4: Zahlen bis 100, Tiere, Essen, Kleidung, Körper, Wochentage, einfache Sätze */
(function (g) {
  'use strict';
  const BW = g.BW, EN = BW.en, esc = BW.esc;
  const add = t => { t.subject = 'en'; BW.addTopic('k4', t); };
  const T = { typing: true };

  // ---------- Zahlen bis 100 ----------
  function numChoices(R, n) {
    const tens = Math.floor(n / 10), ones = n % 10;
    const cands = [ones && tens !== ones ? ones * 10 + tens : 0, n + 1, n - 1, n + 10, n - 10,
      n >= 13 && n <= 19 ? (n - 10) * 10 : 0, n % 10 === 0 && n >= 30 && n <= 90 ? n / 10 + 10 : 0];
    const set = new Set([n]);
    for (const c of R.shuffle(cands)) { if (set.size >= 3) break; if (c >= 1 && c <= 100) set.add(c); }
    for (let d = 2; set.size < 3; d++) set.add(n + d <= 100 ? n + d : n - d);
    return R.shuffle([...set]);
  }
  add({
    id: 'en4zahlen', title: 'Englisch: Zahlen bis 100',
    intro: 'Ab 21 verbindest du Zehner und Einer mit einem Bindestrich. Vorsicht: fourteen (14) und forty (40) klingen ähnlich!',
    example: '47 = forty-seven', exampleSay: 'forty-seven',
    gen(L, R) {
      const n = L === 1 ? R.pick([R.int(11, 20), R.int(1, 10) * 10]) : R.int(21, 99);
      if (L <= 2) {
        const ch = numChoices(R, n).map(EN.numWord);
        return { type: 'choice', q: 'Wie heißt die Zahl auf Englisch?', html: `<div class="vocab"><span class="digit">${n}</span></div>`, plain: String(n),
          choices: ch, choiceSpeak: true, answer: EN.numWord(n), sayAfter: EN.numWord(n),
          hint: n < 20 ? 'Zahlen von 13 bis 19 enden auf „-teen“.' : 'Erst der Zehner (z. B. forty), dann Bindestrich und der Einer.', meta: { kind: 'enNum', n, dir: 'word' } };
      }
      if (L === 3) {
        return { listen: true, speak: EN.numWord(n), q: 'Hör zu und tippe die Zahl.', plain: `(gesprochen) ${EN.numWord(n)}`, answer: String(n), sayAfter: EN.numWord(n),
          hint: 'Achte zuerst auf den Zehner: twenty = 20, thirty = 30, forty = 40 …', meta: { kind: 'enNum', n, dir: 'num' } };
      }
      if (L === 4) {
        return { q: 'Welche Zahl ist das?', html: `<div class="vocab"><div class="en">${EN.numWord(n)} ${BW.sayBtn(EN.numWord(n))}</div></div>`, plain: EN.numWord(n),
          answer: String(n), sayAfter: EN.numWord(n), hint: 'Der erste Teil ist der Zehner, der zweite der Einer.', meta: { kind: 'enNum', n, dir: 'num' } };
      }
      const a = R.int(5, 60), b = R.int(5, 100 - a);
      const sentence = `${EN.numWord(a)} plus ${EN.numWord(b)}`;
      return { type: 'choice', q: 'Rechne auf Englisch:', html: `<div class="vocab"><div class="en">${sentence} ${BW.sayBtn(sentence)}</div></div>`, plain: sentence,
        choices: numChoices(R, a + b).map(EN.numWord), choiceSpeak: true, answer: EN.numWord(a + b), sayAfter: `${sentence} is ${EN.numWord(a + b)}`,
        hint: `Rechne ${a} + ${b} und such dann das englische Zahlwort.`, meta: { kind: 'enSum', a, b } };
    }
  });

  // ---------- Wortfelder ----------
  const ANIMALS = EN.list([
    ['dog', 'Hund', '🐶'], ['cat', 'Katze', '🐱'], ['horse', 'Pferd', '🐴'], ['cow', 'Kuh', '🐮'], ['pig', 'Schwein', '🐷'],
    ['sheep', 'Schaf', '🐑'], ['elephant', 'Elefant', '🐘'], ['lion', 'Löwe', '🦁'], ['monkey', 'Affe', '🐒'], ['giraffe', 'Giraffe', '🦒'],
    ['snake', 'Schlange', '🐍'], ['bear', 'Bär', '🐻'], ['frog', 'Frosch', '🐸'], ['owl', 'Eule', '🦉'], ['fox', 'Fuchs', '🦊'],
    ['spider', 'Spinne', '🕷️'], ['bee', 'Biene', '🐝'], ['rabbit', 'Hase', '🐰']
  ]);
  const FOOD = EN.list([
    ['apple', 'Apfel', '🍎'], ['banana', 'Banane', '🍌'], ['bread', 'Brot', '🍞'], ['cheese', 'Käse', '🧀'], ['milk', 'Milch', '🥛'],
    ['egg', 'Ei', '🥚'], ['carrot', 'Karotte', '🥕'], ['cake', 'Kuchen', '🍰'], ['water', 'Wasser', '💧'], ['orange juice', 'Orangensaft', '🧃'],
    ['tomato', 'Tomate', '🍅'], ['chips', 'Pommes', '🍟'], ['biscuit', 'Keks', '🍪'], ['strawberry', 'Erdbeere', '🍓'], ['sausage', 'Würstchen', '🌭']
  ]);
  const CLOTHES = EN.list([
    ['T-shirt', 'T-Shirt', '👕', { alt: ['tshirt', 't shirt'] }], ['trousers', 'Hose', '👖'], ['dress', 'Kleid', '👗'], ['shoes', 'Schuhe', '👟'],
    ['socks', 'Socken', '🧦'], ['cap', 'Kappe', '🧢'], ['coat', 'Mantel', '🧥'], ['scarf', 'Schal', '🧣'], ['gloves', 'Handschuhe', '🧤'],
    ['shorts', 'kurze Hose', '🩳'], ['hat', 'Hut', '👒'], ['jumper', 'Pullover', null, { alt: ['sweater', 'pullover'] }]
  ]);
  const BODY = EN.list([
    ['head', 'Kopf'], ['eye', 'Auge', '👁️'], ['ear', 'Ohr', '👂'], ['nose', 'Nase', '👃'], ['mouth', 'Mund', '👄'], ['hand', 'Hand', '✋'],
    ['foot', 'Fuß', '🦶'], ['leg', 'Bein', '🦵'], ['arm', 'Arm', '💪'], ['tooth', 'Zahn', '🦷'], ['hair', 'Haare', '💇'], ['finger', 'Finger', '☝️'],
    ['knee', 'Knie'], ['face', 'Gesicht', '🙂']
  ]).filter(x => x.en !== x.de.toLowerCase()); // gleiche Wörter (Hand, Arm, Finger) wären zu leicht
  const DAYS = EN.list([['Monday', 'Montag'], ['Tuesday', 'Dienstag'], ['Wednesday', 'Mittwoch'], ['Thursday', 'Donnerstag'],
    ['Friday', 'Freitag'], ['Saturday', 'Samstag'], ['Sunday', 'Sonntag']]);
  const TAGE = DAYS.slice(); // Wörterliste (wird um Monate ergänzt), DAYS bleibt nur die Woche

  add({ id: 'en4tiere', title: 'Englisch: Tiere', intro: 'Hier lernst du Tiere aus dem Zoo und vom Bauernhof. Sprich die Wörter laut nach.',
    example: 'Elefant = elephant', exampleSay: 'elephant', list: ANIMALS, gen: (L, R) => EN.vocab(R, L, ANIMALS, T) });
  add({ id: 'en4essen', title: 'Englisch: Essen und Trinken', intro: 'Mit diesen Wörtern sagst du, was du gern isst und trinkst. In England heißen Pommes „chips“.',
    example: 'Apfel = apple', exampleSay: 'apple', list: FOOD, gen: (L, R) => EN.vocab(R, L, FOOD, T) });
  add({ id: 'en4kleidung', title: 'Englisch: Kleidung', intro: 'Kleidung heißt auf Englisch „clothes“. In England ist „trousers“ eine lange Hose.',
    example: 'Schuhe = shoes', exampleSay: 'shoes', list: CLOTHES, gen: (L, R) => EN.vocab(R, L, CLOTHES, T) });
  add({ id: 'en4koerper', title: 'Englisch: Körper', intro: 'Das sind die Teile deines Körpers auf Englisch. Zeig beim Sprechen auf das Körperteil!',
    example: 'Nase = nose', exampleSay: 'nose', list: BODY, gen: (L, R) => EN.vocab(R, L, BODY, T) });

  add({
    id: 'en4tage', title: 'Englisch: Wochentage und Monate', list: TAGE,
    intro: 'Auf Englisch schreibt man Wochentage und Monate immer groß. Die Woche beginnt mit Monday, das Jahr mit January.',
    example: 'Montag = Monday', exampleSay: 'Monday, Tuesday, Wednesday',
    gen(L, R) {
      if (L !== 4) return EN.vocab(R, L, TAGE, T);
      const i = R.int(0, 6), after = R.chance(0.6), day = DAYS[i].en, ans = DAYS[(i + (after ? 1 : 6)) % 7].en;
      const opts = R.shuffle([ans, ...R.shuffle(DAYS.map(d => d.en).filter(d => d !== ans && d !== day)).slice(0, 2)]);
      return { type: 'choice', q: after ? 'Welcher Tag kommt danach?' : 'Welcher Tag kommt davor?',
        html: `<div class="vocab"><div class="en">${day} ${BW.sayBtn(day)}</div><div class="de">(${DAYS[i].de})</div></div>`, plain: `${after ? 'nach' : 'vor'} ${day}`,
        choices: opts, choiceSpeak: true, answer: ans, sayAfter: ans,
        hint: 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.', meta: { kind: 'weekday', day, rel: after ? 'after' : 'before' } };
    }
  });

  // ---------- Einfache Sätze ----------
  const SENT = [
    ['I like apples.', 'Ich mag Äpfel.', 'like'], ['I like bananas.', 'Ich mag Bananen.', 'like'], ['I like pizza.', 'Ich mag Pizza.', 'like'],
    ['I like dogs.', 'Ich mag Hunde.', 'like'], ['I like cats.', 'Ich mag Katzen.', 'like'], ['I like football.', 'Ich mag Fußball.', 'like'],
    ['I like ice cream.', 'Ich mag Eis.', 'like'],
    ['I have a dog.', 'Ich habe einen Hund.', 'have'], ['I have a cat.', 'Ich habe eine Katze.', 'have'],
    ['I have a red T-shirt.', 'Ich habe ein rotes T-Shirt.', 'have'], ['I have two brothers.', 'Ich habe zwei Brüder.', 'have'],
    ['I have a sister.', 'Ich habe eine Schwester.', 'have'], ['I have blue eyes.', 'Ich habe blaue Augen.', 'have'],
    ['I have a new bike.', 'Ich habe ein neues Fahrrad.', 'have'],
    ['Can I have an apple?', 'Kann ich einen Apfel haben?', 'Can'], ['Can I have some water?', 'Kann ich etwas Wasser haben?', 'Can'],
    ['Can I play outside?', 'Darf ich draußen spielen?', 'Can'], ['Can I go to the toilet?', 'Darf ich auf die Toilette gehen?', 'Can'],
    ['Can I help you?', 'Kann ich dir helfen?', 'Can'], ['Can I open the window?', 'Darf ich das Fenster öffnen?', 'Can']
  ].map(([en, de, key]) => ({ en, de, key }));

  add({
    id: 'en4saetze', title: 'Englisch: Sätze', list: SENT,
    intro: 'Mit „I like …“ sagst du, was du magst, und mit „I have …“, was du hast. Mit „Can I …?“ fragst du, ob du etwas darfst.',
    example: 'I like apples. = Ich mag Äpfel.', exampleSay: 'I like apples.',
    gen(L, R) {
      const s = BW.bagPick('en4saetze', SENT, R);
      const others = n => R.shuffle(SENT.filter(x => x !== s)).slice(0, n);
      if (L === 1) {
        const opt = R.shuffle([s, ...others(2)]);
        return { type: 'choice', q: 'Was bedeutet der Satz?', html: `<div class="vocab"><div class="en">${esc(s.en)} ${BW.sayBtn(s.en)}</div></div>`, plain: s.en,
          choices: opt.map(x => x.de), answer: s.de, sayAfter: s.en,
          hint: 'I like = ich mag · I have = ich habe · Can I …? = Darf ich …? / Kann ich …?', meta: { kind: 'sentence', en: s.en, de: s.de, dir: 'en-de' } };
      }
      if (L === 2) {
        const words = s.en.split(' '), idx = words.indexOf(s.key);
        const gap = words.map((w, i) => i === idx ? '___' : w).join(' ');
        const choices = s.key === 'Can' ? ['Can', 'Like', 'Have'] : ['like', 'have', 'can'];
        return { type: 'choice', q: 'Welches Wort fehlt?', html: `<div class="vocab"><div class="en">${esc(gap)}</div><div class="de">(${esc(s.de)})</div></div>`, plain: gap,
          choices: R.shuffle(choices), choiceSpeak: true, answer: s.key, sayAfter: s.en,
          hint: 'Schau auf den deutschen Satz: mögen = like, haben = have, dürfen/können = can.', meta: { kind: 'sentence', en: s.en, de: s.de, key: s.key } };
      }
      if (L === 3) {
        const opt = R.shuffle([s, ...others(2)]);
        return { type: 'choice', q: 'Wie sagt man das auf Englisch?', html: `<div class="vocab"><div class="de">${esc(s.de)}</div></div>`, plain: s.de,
          choices: opt.map(x => x.en), choiceSpeak: true, answer: s.en, sayAfter: s.en,
          hint: 'Ich mag = I like · Ich habe = I have · Darf ich …? = Can I …?', meta: { kind: 'sentence', en: s.en, de: s.de, dir: 'de-en' } };
      }
      const words = s.en.split(' ');
      const extra = L === 5 ? [s.key === 'like' ? 'have' : s.key === 'have' ? 'like' : 'Do'] : [];
      return { type: 'build', q: 'Bilde den englischen Satz.', html: `<div class="vocab"><div class="de">${esc(s.de)}</div></div>`, plain: s.de,
        tiles: R.shuffle(words.concat(extra)), answer: s.en, sayAfter: s.en,
        hint: s.key === 'Can' ? 'Eine Frage beginnt mit „Can I …“.' : 'Ein Satz beginnt mit „I“. Danach kommt like oder have.',
        meta: { kind: 'sentence', en: s.en, de: s.de, dir: 'de-en' } };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
