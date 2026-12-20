/* Blockwerk – Ablauf einer Runde: Bauprojekt, Themenwahl, Schwierigkeit, Wiederholungen, Belohnungen */
(function (g) {
  'use strict';
  const BW = g.BW;
  const E = (BW.engine = {});

  E.ROUND_MS = 10 * 60 * 1000; // eine Runde dauert etwa 10 Minuten
  E.BLOCK = 5;                 // Aufgaben pro Thema am Stück
  E.MAX_LEVEL = 5;
  E.CARD_EVERY = 2;            // nach je 2 Aufgaben kommt eine Bau-Karte
  E.SEEN = 40;                 // so viele zuletzt gestellte Aufgaben merkt sich jedes Thema
  E.PROJECT_BONUS = 5;         // Rohstoffe für ein fertiges Bauprojekt

  E.newRound = function (projectId) {
    return { start: Date.now(), n: 0, correct: 0, wrong: 0, streak: 0, gains: {}, ups: [],
      blocks: 0, topic: null, left: 0, extra: 0, used: {}, lastWasReview: false, done: false, lastQ: '',
      project: projectId || null, cards: 0, pendingCard: false, steps: 0, finished: false, newTips: [], tipRecent: [] };
  };

  // Mathe zu Englisch etwa 3 : 1 (jeder vierte Themenblock ist Englisch).
  // Jeder vierte Block (der erste jeder Runde) ist eine Sachaufgabe zum Bauprojekt.
  E.pickTopic = function (st, r, R) {
    const slot = r.blocks % 4;
    const subject = slot === 2 ? 'en' : 'math';
    let list = BW.topics[st.cls].filter(t => t.subject === subject);
    if (!list.length) list = BW.topics[st.cls];
    if (subject === 'math') {
      const build = list.filter(t => t.build), other = list.filter(t => !t.build);
      if (slot === 0 && build.length) list = build;
      else if (other.length) list = other;
    }
    if (list.length > 1) list = list.filter(t => t.id !== r.topic);
    const score = new Map(list.map(t => [t.id,
      (r.used[t.id] ? 100 : 0) + BW.state.topic(st, t.id).played / E.BLOCK + R.next() * 2]));
    return list.slice().sort((a, b) => score.get(a.id) - score.get(b.id))[0];
  };

  // Erzeugt eine Aufgabe und meidet dabei, was zuletzt schon dran war
  E.make = function (topic, level, R, avoidQ, st, project) {
    const prev = BW.ctx;
    BW.ctx = st ? { st, project: project || null } : null;
    const seen = st ? (st.seen[topic.id] || (st.seen[topic.id] = [])) : null;
    let best = null, bestScore = Infinity;
    try {
      for (let i = 0; i < 12; i++) {
        const t = topic.gen(level, R), k = BW.taskKey(t);
        let score = (t.q + (t.plain || '')) === avoidQ ? 1000 : 0;
        if (seen) { const j = seen.indexOf(k); if (j >= 0) score += 1 + j; }
        if (score < bestScore) { best = { t, k }; bestScore = score; }
        if (score === 0) break;
      }
    } finally { BW.ctx = prev; }
    if (seen) {
      const j = seen.indexOf(best.k);
      if (j >= 0) seen.splice(j, 1);
      seen.push(best.k);
      if (seen.length > E.SEEN) seen.shift();
    }
    const t = best.t;
    t.type = t.type || 'num';
    t.topic = topic.id;
    t.level = level;
    t.id = Date.now().toString(36) + Math.floor(R.next() * 1e6).toString(36);
    return t;
  };

  E.finish = function (st, r) {
    if (!r.done) { r.done = true; st.rounds++; }
    return { kind: 'end' };
  };

  // Tipp fürs Tipp-Buch: erst neue aus den Bereichen des Projekts, dann andere neue, dann bekannte
  E.tipCard = function (st, r, R, P) {
    const locked = BW.tips.filter(t => !st.tips.includes(t.id));
    let pool = P ? locked.filter(t => P.cats.includes(t.cat)) : [];
    if (!pool.length) pool = locked;
    let tip;
    const isNew = pool.length > 0;
    if (isNew) tip = R.pick(pool);
    else {
      const known = BW.tips.filter(t => !r.tipRecent.includes(t.id));
      tip = R.pick(known.length ? known : BW.tips);
    }
    if (isNew) { st.tips.push(tip.id); r.newTips.push(tip.id); }
    r.tipRecent.push(tip.id);
    if (r.tipRecent.length > 20) r.tipRecent.shift();
    return { kind: 'tip', tip, isNew, count: st.tips.length, total: BW.tips.length };
  };

  // Bau-Karte: abwechselnd der nächste Bauschritt und ein Tipp
  E.card = function (st, r, R) {
    const P = r.project && BW.project(r.project);
    r.cards++;
    if (P && !r.finished && r.cards % 2 === 1) {
      const step = Math.min(st.projStep[P.id] || 0, P.steps.length - 1);
      const card = { kind: 'step', project: P, index: step, step: P.steps[step], total: P.steps.length, done: false };
      r.steps++;
      if (step + 1 >= P.steps.length) {
        st.projStep[P.id] = 0;
        st.projDone[P.id] = (st.projDone[P.id] || 0) + 1;
        r.finished = true;
        card.done = true;
        card.bonus = {};
        for (const res of BW.world.area(st.area).res) {
          BW.world.add(st, res, E.PROJECT_BONUS);
          r.gains[res] = (r.gains[res] || 0) + E.PROJECT_BONUS;
          card.bonus[res] = E.PROJECT_BONUS;
        }
      } else {
        st.projStep[P.id] = step + 1;
      }
      return card;
    }
    return E.tipCard(st, r, R, P);
  };

  // Liefert den nächsten Schritt: Erklärung, Aufgabe, Bau-Karte oder Rundenende
  E.next = function (st, r, R) {
    if (r.done) return { kind: 'end' };
    if (r.pendingCard) {
      r.pendingCard = false;
      return E.card(st, r, R);
    }
    if (r.n > 0 && Date.now() - r.start >= E.ROUND_MS) return E.finish(st, r);

    if (!r.lastWasReview) {
      const due = st.review.find(x => x.due <= st.taskCount && BW.findTopic(st.cls, x.topic));
      if (due) {
        r.lastWasReview = true;
        return { kind: 'task', task: due.task, topic: BW.findTopic(st.cls, due.topic), review: true, rid: due.id };
      }
    }
    r.lastWasReview = false;

    if (r.left <= 0) {
      const topic = E.pickTopic(st, r, R);
      r.blocks++; r.topic = topic.id; r.left = E.BLOCK; r.extra = 0; r.used[topic.id] = true;
      return { kind: 'intro', topic };
    }
    const topic = BW.findTopic(st.cls, r.topic);
    const task = E.make(topic, BW.state.topic(st, topic.id).level, R, r.lastQ, st, r.project && BW.project(r.project));
    r.lastQ = task.q + (task.plain || '');
    return { kind: 'task', task, topic, review: false };
  };

  // Wertet eine Antwort aus und passt Stufe, Wiederholungen und Rohstoffe an
  E.answer = function (st, r, cur, ok, R) {
    const ts = BW.state.topic(st, cur.topic.id);
    const out = { ok, level: ts.level, levelUp: false, levelDown: false, gain: null };
    r.n++; st.taskCount++; ts.last = Date.now();
    if (ok) { r.correct++; r.streak++; ts.correct++; } else { r.wrong++; r.streak = 0; ts.wrong++; }

    if (cur.review) {
      const i = st.review.findIndex(x => x.id === cur.rid);
      if (i >= 0) { if (ok) st.review.splice(i, 1); else st.review[i].due = st.taskCount + 4; }
    } else {
      ts.played++;
      r.left--;
      if (ok) {
        ts.streak++;
        if (ts.streak >= 3) {
          ts.streak = 0;
          if (ts.level < E.MAX_LEVEL) { ts.level++; out.levelUp = true; r.ups.push({ topic: cur.topic.title, level: ts.level }); }
        }
      } else {
        ts.streak = 0;
        if (ts.level > 1) { ts.level--; out.levelDown = true; }
        st.review.push({ id: cur.task.id, topic: cur.topic.id, task: cur.task, due: st.taskCount + 3 + R.int(0, 2) });
        if (st.review.length > 30) st.review.shift();
        if (r.extra < 3) { r.left = Math.max(r.left, 1); r.extra++; } // gleich eine leichtere Aufgabe im selben Thema
      }
      out.level = ts.level;
    }

    if (ok) {
      const area = BW.world.area(st.area);
      const res = R.pick(area.res);
      const bonus = r.streak > 0 && r.streak % 3 === 0;
      const n = 1 + (cur.task.level >= 3 ? 1 : 0) + (bonus ? 1 : 0);
      BW.world.add(st, res, n);
      r.gains[res] = (r.gains[res] || 0) + n;
      out.gain = { res, n, bonus };
    }
    if (r.n % E.CARD_EVERY === 0) r.pendingCard = true;
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
