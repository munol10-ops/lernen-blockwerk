// Prüft die Aufgaben-Generatoren: rechnet jede Lösung unabhängig nach.
// Aufruf: node tests/check.mjs   (keine weiteren Pakete nötig)
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const html = readFileSync(join(root, 'index.html'), 'utf8');
// Alle Skripte außer der Oberfläche in derselben Reihenfolge wie im Browser laden
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1])
  .filter(f => !/app\.js$|speech\.js$/.test(f));
const ctx = vm.createContext({ console });
for (const f of scripts) vm.runInContext(readFileSync(join(root, f), 'utf8'), ctx, { filename: f });
const BW = ctx.BW;

// ---------- Unabhängige Nachrechnung ----------
const UNIT = { mm: 1, cm: 10, m: 1000, km: 1000000, g: 1, kg: 1000, t: 1000000, s: 1, min: 60, h: 3600, d: 86400 };
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const words = n => n === 100 ? 'one hundred' : n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const sum = a => a.reduce((s, x) => s + x, 0);
const hm = (h, m) => `${h}:${String(m).padStart(2, '0')} Uhr`;

function expected(t) {
  const m = t.meta;
  switch (m.kind) {
    case 'expr':
      if (!/^[\d+\-*/() ]+$/.test(m.expr)) throw new Error('unerlaubter Ausdruck ' + m.expr);
      return String(Function(`return (${m.expr})`)());
    case 'count': return String(m.n);
    case 'place': return String(m.parts.reduce((s, [d, v]) => s + d * v, 0));
    case 'cmp': return m.a < m.b ? '<' : m.a > m.b ? '>' : '=';
    case 'cmpLen': return m.a > m.b ? m.sa : m.a < m.b ? m.sb : 'gleich lang';
    case 'clock': {
      const tot = ((m.h % 12) * 60 + m.m + m.add) % 720, h = Math.floor(tot / 60) || 12;
      return hm(h, tot % 60);
    }
    case 'clockSpan': return String((((m.h2 % 12) * 60 + m.m2) - ((m.h % 12) * 60 + m.m) + 720) % 720);
    case 'span': { const p = s => s.split(':').map(Number).reduce((h, mm) => h * 60 + mm); return String(p(m.to) - p(m.from)); }
    case 'clock24': {
      const [h, mm] = m.start.split(':').map(Number), tot = (h * 60 + mm + m.add) % 1440;
      return `${Math.floor(tot / 60)}:${String(tot % 60).padStart(2, '0')} Uhr`;
    }
    case 'conv': return String(sum(m.parts.map(([v, u]) => v * UNIT[u])) / UNIT[m.to]);
    case 'convDiff': return String((sum(m.b.map(([v, u]) => v * UNIT[u])) - sum(m.a.map(([v, u]) => v * UNIT[u]))) / UNIT[m.to]);
    case 'digitValue': {
      const s = String(m.n), i = s.indexOf(String(m.d));
      if (i < 0 || s.lastIndexOf(String(m.d)) !== i) return 'Ziffer nicht eindeutig';
      return String(m.d * 10 ** (s.length - 1 - i));
    }
    case 'round': return String(Math.round(m.n / m.to) * m.to);
    case 'sum': return String(sum(m.parts));
    case 'sub': return String(m.a - sum(m.parts));
    case 'mul': return String(m.a * m.b);
    case 'div': return m.a % m.b ? 'nicht ganzzahlig' : String(m.a / m.b);
    case 'rect': return String(m.what === 'area' ? m.w * m.h : 2 * (m.w + m.h));
    case 'lshape': return String(m.what === 'area' ? m.w * m.h - m.cw * m.ch : 2 * (m.w + m.h));
    case 'rectSide': return m.area % m.w ? 'nicht ganzzahlig' : String(m.area / m.w);
    case 'square': return String(m.perimeter / 4);
    case 'vocab': return m.dir === 'de-en' ? m.en : m.de;
    case 'enNum': return m.dir === 'word' ? words(m.n) : String(m.n);
    case 'enSum': return words(m.a + m.b);
    case 'weekday': return DAYS[(DAYS.indexOf(m.day) + (m.rel === 'after' ? 1 : 6)) % 7];
    case 'sentence': return m.key || (m.dir === 'en-de' ? m.de : m.en);
    default: throw new Error('unbekannte Art ' + m.kind);
  }
}

function problems(t) {
  const p = [];
  let exp;
  try { exp = expected(t); } catch (e) { return [e.message]; }
  const same = t.type === 'num' ? Number(t.answer) === Number(exp) : t.type === 'choice' ? t.answer === exp : BW.isCorrect(t, exp);
  if (!same) p.push(`erwartet ${exp}, App sagt ${t.answer}`);
  if (!t.q || !t.hint) p.push('Frage oder Tipp fehlt');
  if (t.type === 'num' && !(Number.isInteger(Number(t.answer)) && Number(t.answer) >= 0)) p.push('keine natürliche Zahl');
  if (t.type === 'choice') {
    if (!t.choices.includes(t.answer)) p.push('Lösung fehlt in der Auswahl');
    if (new Set(t.choices).size !== t.choices.length) p.push('doppelte Auswahl');
    if (t.choices.length < 3) p.push('zu wenig Auswahl');
  }
  if (t.type === 'build') {
    const pool = [...t.tiles];
    for (const w of t.answer.split(' ')) { const i = pool.indexOf(w); if (i < 0) p.push('Wortkarte fehlt: ' + w); else pool.splice(i, 1); }
  }
  if (!BW.isCorrect(t, t.answer)) p.push('eigene Lösung wird nicht als richtig erkannt');
  return p;
}

const plain = t => (t.plain || t.q).replace(/\s+/g, ' ');
const shorten = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s).padEnd(n);
let failures = 0;

// ---------- 1) Stichprobe: 20 Aufgaben je Klasse ----------
for (const cls of ['k2', 'k4']) {
  const R = BW.rng(cls === 'k2' ? 2026 : 4044);
  const topics = BW.topics[cls];
  if (!topics.length) { console.log(`\n(Klasse ${cls[1]}: noch keine Themen)`); continue; }
  console.log(`\n=== Stichprobe Klasse ${cls[1]}: 20 zufällige Aufgaben (${topics.length} Themen) ===`);
  console.log(`${'Nr'.padEnd(3)} ${'Thema'.padEnd(26)} St ${'Aufgabe'.padEnd(64)} ${'App'.padEnd(16)} ${'Nachgerechnet'.padEnd(16)} OK`);
  for (let i = 0; i < 20; i++) {
    const topic = topics[i % topics.length], level = R.int(1, 5);
    const t = BW.engine.make(topic, level, R, '');
    const p = problems(t), exp = (() => { try { return expected(t); } catch (e) { return '?'; } })();
    if (p.length) failures++;
    console.log(`${String(i + 1).padEnd(3)} ${shorten(topic.title, 26)} ${level}  ${shorten(plain(t), 64)} ${shorten(String(t.answer), 16)} ${shorten(exp, 16)} ${p.length ? '✘ ' + p.join('; ') : '✔'}`);
  }
}

// ---------- 2) Massentest: jedes Thema, jede Stufe ----------
console.log('\n=== Massentest: 400 Aufgaben je Thema und Stufe ===');
for (const cls of ['k2', 'k4']) {
  const R = BW.rng(7);
  let n = 0, bad = 0;
  const examples = [];
  for (const topic of BW.topics[cls]) for (let L = 1; L <= 5; L++) for (let i = 0; i < 400; i++) {
    n++;
    let t, p;
    try { t = BW.engine.make(topic, L, R, ''); p = problems(t); } catch (e) { p = ['Absturz: ' + e.message]; }
    if (p.length) { bad++; if (examples.length < 5) examples.push(`${topic.id} St.${L}: ${t ? plain(t) : ''} → ${p.join('; ')}`); }
  }
  failures += bad;
  console.log(`Klasse ${cls[1]}: ${n} Aufgaben geprüft, ${bad} Fehler`);
  examples.forEach(e => console.log('  ✘ ' + e));
}

// ---------- 3) Erklärungen: höchstens 2 Sätze plus Beispiel ----------
console.log('\n=== Erklärungen ===');
for (const cls of ['k2', 'k4']) for (const t of BW.topics[cls]) {
  const sentences = t.intro.replace(/z\. B\./g, 'zB').split(/(?<=[.!?])\s+/).filter(Boolean).length;
  if (sentences > 2 || !t.example) { failures++; console.log(`✘ ${cls} ${t.id}: ${sentences} Sätze, Beispiel: ${!!t.example}`); }
}
console.log('Alle Erklärungen haben höchstens 2 Sätze und ein Beispiel' + (failures ? ' (siehe Fehler oben)' : '.'));

// ---------- 4) Ablauf: Schwierigkeit, Wiederholung, Mischung ----------
console.log('\n=== Ablauf einer Runde (simuliert) ===');
for (const cls of ['k2', 'k4'].filter(c => BW.topics[c].length)) {
  const R = BW.rng(11), st = BW.state.fresh(cls), r = BW.engine.newRound();
  let math = 0, en = 0, ups = 0, downs = 0, reviews = 0, k = 0;
  while (math + en < 200 && k++ < 2000) {
    const nx = BW.engine.next(st, r, R);
    if (nx.kind !== 'task') continue;
    nx.topic.subject === 'math' ? math++ : en++;
    if (nx.review) reviews++;
    const ok = R.chance(0.8);
    const res = BW.engine.answer(st, r, nx, ok, R);
    if (res.levelUp) ups++; if (res.levelDown) downs++;
  }
  const share = Math.round(100 * math / (math + en));
  console.log(`Klasse ${cls[1]}: Mathe ${share} % / Englisch ${100 - share} %, Stufe hoch ${ups}×, runter ${downs}×, Wiederholungen ${reviews}`);
  if (!(share >= 65 && share <= 85) && BW.topics[cls].some(t => t.subject === 'en')) { failures++; console.log('  ✘ Mischung weicht ab'); }
}
{
  const R = BW.rng(3), st = BW.state.fresh('k2'), r = BW.engine.newRound();
  let nx; do { nx = BW.engine.next(st, r, R); } while (nx.kind !== 'task');
  const id = nx.topic.id;
  for (let i = 0; i < 3; i++) { BW.engine.answer(st, r, nx, true, R); }
  const up = st.topics[id].level === 2;
  BW.engine.answer(st, r, nx, false, R);
  const down = st.topics[id].level === 1 && st.review.length === 1;
  console.log(`3 richtig in Folge → Stufe 2: ${up ? '✔' : '✘'} | Fehler → Stufe 1 und Aufgabe zur Wiederholung vorgemerkt: ${down ? '✔' : '✘'}`);
  if (!up || !down) failures++;
}

console.log(failures ? `\nERGEBNIS: ${failures} Problem(e) gefunden.` : '\nERGEBNIS: alles korrekt.');
process.exit(failures ? 1 : 0);
