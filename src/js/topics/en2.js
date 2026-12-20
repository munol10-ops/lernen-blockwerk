/* Blockwerk – Englisch Klasse 2: spielerische Einführung (Farben, Zahlen 1–10, Tiere, Begrüßung) */
(function (g) {
  'use strict';
  const BW = g.BW, EN = BW.en, V = BW.vis;
  const add = t => { t.subject = 'en'; BW.addTopic('k2', t); };

  const COLORS = [
    ['red', 'rot', '🔴', '#d0302a'], ['blue', 'blau', '🔵', '#2a5db0'], ['green', 'grün', '🟢', '#3e9a2b'],
    ['yellow', 'gelb', '🟡', '#f6d21c'], ['black', 'schwarz', '⚫', '#1a1a1a'], ['white', 'weiß', '⚪', '#ffffff'],
    ['pink', 'rosa', '🌸', '#f59ac2'], ['purple', 'lila', '🟣', '#7c3fc4'], ['brown', 'braun', '🟤', '#7a4a24'], ['grey', 'grau', '🪨', '#8a8a8a']
  ].map(([en, de, pic, col]) => ({ en, de, pic, vis: V.swatch(col), alt: en === 'grey' ? ['gray'] : [] }));

  const NUMBERS = ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn']
    .map((de, i) => ({ en: EN.numWord(i + 1), de, vis: `<span class="digit">${i + 1}</span>`, pic: String(i + 1) }));

  const ANIMALS = EN.list([
    ['dog', 'Hund', '🐶'], ['cat', 'Katze', '🐱'], ['cow', 'Kuh', '🐮'], ['pig', 'Schwein', '🐷'], ['sheep', 'Schaf', '🐑'],
    ['horse', 'Pferd', '🐴'], ['chicken', 'Huhn', '🐔'], ['fish', 'Fisch', '🐟'], ['bird', 'Vogel', '🐦'], ['rabbit', 'Hase', '🐰'],
    ['mouse', 'Maus', '🐭'], ['duck', 'Ente', '🦆']
  ]);

  const GREETINGS = EN.list([
    ['hello', 'Hallo', '👋'], ['goodbye', 'Auf Wiedersehen', '🚪', { alt: ['good bye', 'bye'] }], ['good morning', 'Guten Morgen', '🌅'],
    ['good night', 'Gute Nacht', '🌙'], ['please', 'bitte'], ['thank you', 'danke', '🙏'], ['yes', 'ja', '👍'], ['no', 'nein', '👎'],
    ["How are you?", 'Wie geht es dir?'], ["I'm fine.", 'Mir geht es gut.', '😊'], ["What's your name?", 'Wie heißt du?']
  ]);

  add({ id: 'en2farben', title: 'Englisch: Farben', intro: 'Farben heißen auf Englisch anders als auf Deutsch. Tippe auf 🔊, dann hörst du, wie man sie ausspricht.',
    example: 'rot = red, blau = blue', exampleSay: 'red, blue', list: COLORS, gen: (L, R) => EN.vocab(R, L, COLORS) });
  add({ id: 'en2zahlen', title: 'Englisch: Zahlen 1–10', intro: 'Auf Englisch zählst du one, two, three und so weiter. Hör gut zu und sprich leise mit.',
    example: '3 = three', exampleSay: 'one, two, three', list: NUMBERS, gen: (L, R) => EN.vocab(R, L, NUMBERS) });
  add({ id: 'en2tiere', title: 'Englisch: Tiere', intro: 'Viele Tiere klingen auf Englisch ähnlich wie auf Deutsch. Hör genau hin!',
    example: 'Hund = dog, Katze = cat', exampleSay: 'dog, cat', list: ANIMALS, gen: (L, R) => EN.vocab(R, L, ANIMALS) });
  add({ id: 'en2hallo', title: 'Englisch: Begrüßung', intro: 'Mit „hello“ begrüßt du jemanden, mit „goodbye“ verabschiedest du dich. Hier lernst du noch mehr solche Sätze.',
    example: 'Guten Morgen = good morning', exampleSay: 'Good morning!', list: GREETINGS, gen: (L, R) => EN.vocab(R, L, GREETINGS) });
})(typeof window !== 'undefined' ? window : globalThis);
