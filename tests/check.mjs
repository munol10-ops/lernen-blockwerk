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

// Eigene Tabellen für Merkwissen und Schätzaufgaben (nicht aus der App übernommen)
const FACT = { hmin: 60, tagh: 24, woche: 7, jahr: 12, halbh: 30, viertelh: 15, dreiv: 45, minsek: 60, halbm: 50, viertelm: 25,
  mcm: 100, eurct: 100, kmm: 1000, kgg: 1000, halbkg: 500, tagmin: 3 };
const ESTIMATE = { 'ein Bleistift': '15 cm', 'eine Tür (Höhe)': '2 m', 'ein Radiergummi': '4 cm', 'ein Schulbus': '12 m', 'dein Schuh': '20 cm',
  'ein Lineal': '30 cm', 'ein Teelöffel': '12 cm', 'ein Bett (Länge)': '2 m', 'ein Kind (Größe)': '130 cm', 'ein Klassenzimmer (Länge)': '9 m',
  'ein Buch (Höhe)': '25 cm', 'ein Fußballtor (Breite)': '7 m',
  'ein Apfel': '150 g', 'eine Tafel Schokolade': '100 g', 'ein Fahrrad': '15 kg', 'ein Auto': '1 t', 'eine Milchtüte (1 Liter)': '1 kg',
  'ein Elefant': '5 t', 'ein Hund': '20 kg', 'eine Feder': '1 g', 'ein Schulranzen': '5 kg', 'ein Brot': '500 g',
  'ein Marathonlauf': '42 km', 'ein Fußballfeld': '100 m', 'ein Fingernagel': '1 cm', 'eine Ameise': '5 mm',
  'ein Haus mit 3 Stockwerken': '10 m', 'einmal Zähneputzen': '3 min', 'eine Nacht Schlaf': '10 h', 'ein Wimpernschlag': '1 s', 'eine Schulstunde': '45 min' };
const calc = e => { if (!/^[\d+\-*/() ]+$/.test(e)) throw new Error('unerlaubter Ausdruck ' + e); return Function(`return (${e})`)(); };
const uniqueExt = (vals, want) => {
  const ext = want === 'min' ? Math.min(...vals) : Math.max(...vals);
  if (vals.filter(v => v === ext).length !== 1) throw new Error('kein eindeutiges Ergebnis');
  return vals.indexOf(ext);
};
const minCoins = (amount, coins) => { // dynamische Programmierung statt „größte Münze zuerst“
  const best = [0];
  for (let a = 1; a <= amount; a++) best[a] = Math.min(...coins.filter(c => c <= a).map(c => best[a - c] + 1));
  return best[amount];
};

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
    case 'maxOf': return m.labels[uniqueExt(m.vals, m.want)];
    case 'cmpExpr': { const a = calc(m.a), b = calc(m.b); return a < b ? '<' : a > b ? '>' : '='; }
    case 'pickExpr': {
      const hits = m.exprs.map((e, i) => calc(e) === m.target ? i : -1).filter(i => i >= 0);
      if (hits.length !== 1) throw new Error(`${hits.length} passende Aufgaben`);
      return m.labels[hits[0]];
    }
    case 'claim': return calc(m.expr) === m.shown ? 'stimmt' : 'stimmt nicht';
    case 'divisible': return m.n % m.d === 0 ? 'Ja' : 'Nein';
    case 'fact': if (!(m.key in FACT)) throw new Error('unbekanntes Merkwissen'); return String(FACT[m.key]);
    case 'estimate': if (!(m.obj in ESTIMATE)) throw new Error('unbekannter Gegenstand'); return ESTIMATE[m.obj];
    case 'nextTen': return String(Math.floor(m.n / 10) * 10 + (m.dir === 'up' ? 10 : 0));
    case 'closest': { const tg = calc(m.expr); return m.labels[uniqueExt(m.vals.map(v => Math.abs(v - tg)), 'min')]; }
    case 'digits': {
      const perms = (ds, k) => k === 0 ? [''] : ds.flatMap((d, i) => perms(ds.filter((_, j) => j !== i), k - 1).map(r => d + r));
      const nums = perms(m.digits.map(String), m.len).filter(s => s[0] !== '0').map(Number);
      return String(m.want === 'max' ? Math.max(...nums) : Math.min(...nums));
    }
    case 'planCount': { let n = 0; for (const row of m.rows) for (const c of row) if (c === m.ch) n++; return String(n); }
    case 'repAdd': return `${m.k} · ${m.n}`;
    case 'coins': return String(minCoins(m.amount, m.coins || [1, 2, 5, 10, 20, 50]));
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
  if (t.html && /undefined|NaN|\[object/.test(t.html)) p.push('fehlerhaftes Bild');
  if (t.type === 'num' && !(Number.isInteger(Number(t.answer)) && Number(t.answer) >= 0)) p.push('keine natürliche Zahl');
  if (t.type === 'choice') {
    if (!t.choices.includes(t.answer)) p.push('Lösung fehlt in der Auswahl');
    if (new Set(t.choices).size !== t.choices.length) p.push('doppelte Auswahl');
    if (t.choices.length < (['claim', 'divisible'].includes(t.meta.kind) ? 2 : 3)) p.push('zu wenig Auswahl');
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

// ---------- 5) Bauprojekte: Schritte, Bilder, Sachaufgaben ----------
console.log('\n=== Bauprojekte ===');
const sentences = s => s.replace(/z\. B\./g, 'zB').split(/(?<=[.!?])\s+/).filter(Boolean).length;
const visOk = (html, where) => {
  if (typeof html !== 'string' || !html.includes('<')) { failures++; console.log(`  ✘ ${where}: kein Bild`); return; }
  if (/undefined|NaN|\[object/.test(html)) { failures++; console.log(`  ✘ ${where}: fehlerhaftes Bild`); }
};
for (const P of BW.projects) {
  let n = 0, bad = 0;
  if (P.steps.length < 5) { failures++; console.log(`  ✘ ${P.id}: nur ${P.steps.length} Schritte`); }
  try { visOk(BW.bv.plan(P.final, { side: P.side }), P.id + ' Endbild'); } catch (e) { failures++; console.log(`  ✘ ${P.id} Endbild: ${e.message}`); }
  P.steps.forEach((st, i) => {
    if (!st.t || !st.x || sentences(st.x) > 3) { failures++; console.log(`  ✘ ${P.id} Schritt ${i + 1}: Text fehlt oder zu lang`); }
    try { visOk(st.v(), `${P.id} Schritt ${i + 1}`); } catch (e) { failures++; console.log(`  ✘ ${P.id} Schritt ${i + 1}: ${e.message}`); }
  });
  for (const cls of ['k2', 'k4']) {
    const list = P.sach[cls] || [];
    for (let L = 1; L <= 5; L++) if (!list.some(x => L >= x[0] && L <= x[1])) { failures++; console.log(`  ✘ ${P.id} ${cls}: keine Sachaufgabe für Stufe ${L}`); }
    const R = BW.rng(99);
    list.forEach(([lo, hi, fn], j) => {
      for (let i = 0; i < 300; i++) {
        n++;
        let t, p;
        try {
          const [q, ans, hint, expr] = fn(R);
          t = { q, answer: String(ans), hint, type: 'num', meta: { kind: 'expr', expr } };
          p = problems(t);
          if (cls === 'k2' && Number(ans) > 100) p.push('Ergebnis über 100 in Klasse 2');
        } catch (e) { p = ['Absturz: ' + e.message]; }
        if (p.length) { bad++; if (bad <= 3) console.log(`  ✘ ${P.id} ${cls} Vorlage ${j + 1}: ${t ? t.q : ''} → ${p.join('; ')}`); }
      }
    });
  }
  failures += bad;
  console.log(`${P.name.padEnd(14)} ${P.steps.length} Schritte, ${n} Sachaufgaben geprüft, ${bad} Fehler`);
}
// Sachaufgaben im Bauprojekt laufen über das Thema (mit Projekt-Zusammenhang)
for (const cls of ['k2', 'k4']) {
  const topic = BW.topics[cls].find(t => t.build), R = BW.rng(5), st = BW.state.fresh(cls);
  let own = 0, n = 0, bad = 0;
  for (const P of BW.projects) for (let L = 1; L <= 5; L++) for (let i = 0; i < 40; i++) {
    const t = BW.engine.make(topic, L, R, '', st, P); n++;
    if (t.html && t.html.includes(P.name)) own++;
    if (problems(t).length) bad++;
  }
  failures += bad;
  const share = Math.round(100 * own / n);
  console.log(`Klasse ${cls[1]}: ${share} % der Sachaufgaben passen zum gewählten Bauprojekt, ${bad} Fehler`);
  if (share < 40 || share > 80) { failures++; console.log('  ✘ Anteil der Projekt-Aufgaben weicht ab'); }
}

// ---------- 6) Tipp-Buch ----------
console.log('\n=== Tipp-Buch ===');
{
  const ids = new Set(), cats = new Map(BW.tipCats.map(c => [c.id, 0]));
  for (const t of BW.tips) {
    if (ids.has(t.id)) { failures++; console.log(`  ✘ doppelte ID ${t.id}`); }
    ids.add(t.id);
    if (!cats.has(t.cat)) { failures++; console.log(`  ✘ ${t.id}: unbekannter Bereich ${t.cat}`); } else cats.set(t.cat, cats.get(t.cat) + 1);
    if (!t.t || !t.x || sentences(t.x) > 3) { failures++; console.log(`  ✘ ${t.id}: Text fehlt oder zu lang`); }
    try { visOk(t.v(), t.id); } catch (e) { failures++; console.log(`  ✘ ${t.id}: ${e.message}`); }
  }
  console.log(`${BW.tips.length} Tipps: ` + [...cats].map(([c, k]) => `${BW.tipCats.find(x => x.id === c).name} ${k}`).join(', '));
  if (BW.tips.length < 80) { failures++; console.log('  ✘ weniger als 80 Tipps'); }
}

// ---------- 7) Runde mit Bauprojekt: Karte nach je 2 Aufgaben ----------
console.log('\n=== Runde mit Bauprojekt ===');
{
  const R = BW.rng(21), st = BW.state.fresh('k4'), P = BW.projects[1], r = BW.engine.newRound(P.id);
  st.proj = P.id;
  let tasks = 0, sinceCard = 0, okGap = true, steps = 0, tips = 0, doneAt = -1, k = 0, sach = 0;
  const invBefore = JSON.stringify(st.inv);
  while (tasks < 40 && k++ < 500) {
    const nx = BW.engine.next(st, r, R);
    if (nx.kind === 'task') {
      tasks++; sinceCard++;
      if (nx.topic.build) sach++;
      BW.engine.answer(st, r, nx, true, R);
    } else if (nx.kind === 'step' || nx.kind === 'tip') {
      if (sinceCard !== 2) okGap = false;
      sinceCard = 0;
      if (nx.kind === 'step') { steps++; if (nx.done) doneAt = steps; } else tips++;
    }
  }
  const uniqTips = new Set(st.tips).size === st.tips.length;
  const done = (st.projDone[P.id] || 0) === 1 && doneAt === P.steps.length;
  console.log(`${tasks} Aufgaben (${sach} Sachaufgaben), ${steps} Bauschritte, ${tips} Tipps, Karte immer nach 2 Aufgaben: ${okGap ? '✔' : '✘'}`);
  console.log(`Projekt „${P.name}“ nach ${doneAt} Schritten fertig: ${done ? '✔' : '✘'} | Tipps ohne Doppelte: ${uniqTips ? '✔' : '✘'} | Bonus-Rohstoffe: ${JSON.stringify(st.inv) !== invBefore ? '✔' : '✘'}`);
  if (!okGap || !done || !uniqTips || steps !== P.steps.length) failures++;
  // Fortschritt bleibt über Runden erhalten
  const st2 = BW.state.fresh('k2'), P2 = BW.projects[0];
  const r1 = BW.engine.newRound(P2.id);
  for (let i = 0; i < 2; i++) { r1.pendingCard = true; BW.engine.next(st2, r1, R); r1.cards = 0; }
  const r2 = BW.engine.newRound(P2.id); r2.pendingCard = true;
  const c2 = BW.engine.next(st2, r2, R);
  const keep = c2.kind === 'step' && c2.index === 2;
  console.log(`Nächste Runde macht beim 3. Schritt weiter: ${keep ? '✔' : '✘'}`);
  if (!keep) failures++;
}

// ---------- 8) Abwechslung: Zufallsbeutel und Wiederholungssperre ----------
console.log('\n=== Abwechslung ===');
{
  const R = BW.rng(8), st = BW.state.fresh('k2');
  BW.ctx = { st };
  const seq = Array.from({ length: 30 }, () => BW.bag('test', 10, R));
  BW.ctx = null;
  let fair = true;
  for (let i = 0; i < 30; i += 10) if (new Set(seq.slice(i, i + 10)).size !== 10) fair = false;
  console.log(`Zufallsbeutel: jede von 10 Vorlagen genau einmal je Durchgang: ${fair ? '✔' : '✘'}`);
  if (!fair) failures++;
  let rows = [];
  for (const cls of ['k2', 'k4']) for (const topic of BW.topics[cls]) for (let L = 1; L <= 5; L++) {
    const Ra = BW.rng(L * 31), Rb = BW.rng(L * 31), stx = BW.state.fresh(cls);
    const a = new Set(), b = new Set();
    for (let i = 0; i < 20; i++) { a.add(BW.taskKey(BW.engine.make(topic, L, Ra, ''))); b.add(BW.taskKey(BW.engine.make(topic, L, Rb, '', stx))); }
    rows.push({ id: `${topic.id} St.${L}`, before: a.size, after: b.size });
  }
  const worse = rows.filter(x => x.after < x.before);
  const full = rows.filter(x => x.after === 20).length;
  const avg = k => (rows.reduce((s, x) => s + x[k], 0) / rows.length).toFixed(1);
  console.log(`20 Aufgaben hintereinander: verschiedene im Schnitt vorher ${avg('before')}, jetzt ${avg('after')}; ganz ohne Wiederholung: ${full} von ${rows.length} Themen-Stufen`);
  const low = rows.filter(x => x.after < 12).map(x => `${x.id} (${x.after})`);
  if (low.length) console.log('  wenig Auswahl (kommt mit der Aufgaben-Erweiterung): ' + low.join(', '));
  if (worse.length > rows.length / 10) { failures++; console.log('  ✘ Sperre wirkt nicht: ' + worse.map(x => x.id).join(', ')); }
}

// ---------- 9) Wortlisten Englisch ----------
console.log('\n=== Wortlisten Englisch ===');
{
  const rows = [];
  for (const cls of ['k2', 'k4']) for (const t of BW.topics[cls].filter(t => t.subject === 'en' && t.list)) {
    const en = t.list.map(x => x.en), de = t.list.map(x => x.de);
    const dup = en.filter((x, i) => en.indexOf(x) !== i).concat(de.filter((x, i) => de.indexOf(x) !== i));
    if (dup.length) { failures++; console.log(`  ✘ ${t.id}: doppelt ${dup.join(', ')}`); }
    rows.push(`${t.id} ${t.list.length}`);
  }
  console.log('Wörter je Thema: ' + rows.join(', '));
}

console.log(failures ? `\nERGEBNIS: ${failures} Problem(e) gefunden.` : '\nERGEBNIS: alles korrekt.');
process.exit(failures ? 1 : 0);
