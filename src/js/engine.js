/* Blockwerk – Ablauf einer Runde: Themenwahl, Schwierigkeit, Wiederholungen, Belohnungen */
(function (g) {
  'use strict';
  const BW = g.BW;
  const E = (BW.engine = {});

  E.ROUND_MS = 10 * 60 * 1000; // eine Runde dauert etwa 10 Minuten
  E.BLOCK = 5;                 // Aufgaben pro Thema am Stück
  E.MAX_LEVEL = 5;

  E.newRound = function () {
    return { start: Date.now(), n: 0, correct: 0, wrong: 0, streak: 0, gains: {}, ups: [],
      blocks: 0, topic: null, left: 0, extra: 0, used: {}, lastWasReview: false, pendingFact: false, done: false, lastQ: '' };
  };

  // Mathe zu Englisch etwa 3 : 1 (jeder vierte Themenblock ist Englisch)
  E.pickTopic = function (st, r, R) {
    let subject = r.blocks % 4 === 2 ? 'en' : 'math';
    let list = BW.topics[st.cls].filter(t => t.subject === subject);
    if (!list.length) list = BW.topics[st.cls];
    if (list.length > 1) list = list.filter(t => t.id !== r.topic);
    const score = new Map(list.map(t => [t.id,
      (r.used[t.id] ? 100 : 0) + BW.state.topic(st, t.id).played / E.BLOCK + R.next() * 2]));
    return list.slice().sort((a, b) => score.get(a.id) - score.get(b.id))[0];
  };

  E.make = function (topic, level, R, avoidQ) {
    let t;
    for (let i = 0; i < 4; i++) {
      t = topic.gen(level, R);
      if ((t.q + (t.plain || '')) !== avoidQ) break;
    }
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

  // Liefert den nächsten Schritt: Erklärung, Aufgabe, Wissenskarte oder Rundenende
  E.next = function (st, r, R) {
    if (r.done) return { kind: 'end' };
    if (r.pendingFact) {
      r.pendingFact = false;
      const fact = BW.facts[st.factIdx % BW.facts.length];
      st.factIdx++;
      return { kind: 'fact', fact };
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
    const task = E.make(topic, BW.state.topic(st, topic.id).level, R, r.lastQ);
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
    if (r.n % 5 === 0) r.pendingFact = true;
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
