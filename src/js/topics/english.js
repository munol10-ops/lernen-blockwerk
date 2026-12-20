/* Blockwerk – gemeinsame Bausteine für Englisch (Wörter-Aufgaben, Zahlwörter) */
(function (g) {
  'use strict';
  const BW = g.BW, esc = BW.esc;
  const EN = (BW.en = {});

  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  EN.numWord = n => n === 100 ? 'one hundred' : n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');

  const vis = x => x.vis || (x.pic ? `<span class="emo">${x.pic}</span>` : '');

  // Wörter-Aufgabe in 5 Stufen:
  // 1: Bild + Deutsch → Englisch (3 Antworten) · 2: Englisch → Deutsch · 3: Hören → Bild/Deutsch
  // 4: Bild → Englisch (4 Antworten) · 5: Englisch schreiben (Kl. 4) bzw. Hören ohne Bild (Kl. 2)
  EN.vocab = function (R, L, list, opts) {
    const o = opts || {};
    const item = BW.bagPick('v:' + list[0].en + ':' + list.length, list, R);
    const others = R.shuffle(list.filter(x => x.en !== item.en && x.de !== item.de));
    const pickN = n => R.shuffle([item].concat(others.slice(0, n - 1)));
    const meta = dir => ({ kind: 'vocab', dir, en: item.en, de: item.de });

    if (L === 1 || L === 4) {
      const opt = pickN(L === 1 ? 3 : 4), showDe = L === 1 || !vis(item);
      return { type: 'choice', q: 'Wie heißt das auf Englisch?',
        html: `<div class="vocab">${vis(item)}${showDe ? `<div class="de">${esc(item.de)}</div>` : ''}</div>`, plain: item.de,
        choices: opt.map(x => x.en), choiceSpeak: true, answer: item.en, sayAfter: item.en,
        hint: `Das englische Wort beginnt mit „${item.en[0]}“. Tippe auf 🔊, um die Wörter zu hören.`, meta: meta('de-en') };
    }
    if (L === 2) {
      const opt = pickN(3);
      return { type: 'choice', q: 'Was bedeutet das auf Deutsch?',
        html: `<div class="vocab"><div class="en">${esc(item.en)} ${BW.sayBtn(item.en)}</div></div>`, plain: item.en,
        choices: opt.map(x => x.de), answer: item.de, sayAfter: item.en,
        hint: item.pic ? `Denk an dieses Bild: ${item.pic}` : `Das deutsche Wort beginnt mit „${item.de[0]}“.`, meta: meta('en-de') };
    }
    if (L === 3 || !o.typing) {
      const opt = pickN(4), withPic = L === 3;
      return { type: 'choice', listen: true, speak: item.en, q: 'Hör genau zu! Was bedeutet das Wort?', plain: `(gesprochen) ${item.en}`,
        choices: opt.map(x => x.de), choiceHTML: opt.map(x => (withPic ? vis(x) : '') + `<span>${esc(x.de)}</span>`),
        answer: item.de, sayAfter: item.en, hint: `Achte auf den Anfang: Das Wort beginnt mit „${item.en[0]}“.`, meta: meta('en-de') };
    }
    const letters = item.en.replace(/[^a-z]/gi, '').length;
    return { type: 'text', q: 'Schreibe das Wort auf Englisch.',
      html: `<div class="vocab">${vis(item)}<div class="de">${esc(item.de)}</div></div>`, plain: item.de,
      answer: item.en, accept: item.alt || [], sayAfter: item.en,
      hint: `Es beginnt mit „${item.en[0]}“ und hat ${letters} Buchstaben.`, meta: meta('de-en') };
  };

  // Liste aus [englisch, deutsch, Bild]
  EN.list = rows => rows.map(([en, de, pic, extra]) => Object.assign({ en, de, pic }, extra || {}));
})(typeof window !== 'undefined' ? window : globalThis);
