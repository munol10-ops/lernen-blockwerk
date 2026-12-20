/* Blockwerk – Speichern im Browser (localStorage), getrennt je Klasse, ohne persönliche Daten */
(function (g) {
  'use strict';
  const BW = g.BW;
  const S = (BW.state = {});
  const key = cls => 'blockwerk.v1.' + cls;

  S.fresh = cls => ({
    v: 1, cls, topics: {}, review: [], taskCount: 0, inv: {}, built: {},
    area: 'wiese', unlocked: ['wiese'], rounds: 0, factIdx: 0,
    proj: null, projStep: {}, projDone: {}, tips: [], seen: {}, bags: {}
  });

  S.load = function (cls) {
    try {
      const raw = g.localStorage.getItem(key(cls));
      if (!raw) return S.fresh(cls);
      const s = JSON.parse(raw);
      if (!s || s.v !== 1) return S.fresh(cls);
      return Object.assign(S.fresh(cls), s, { cls });
    } catch (e) {
      return S.fresh(cls);
    }
  };

  S.save = function (st) {
    try { g.localStorage.setItem(key(st.cls), JSON.stringify(st)); } catch (e) { /* Speicher voll oder gesperrt */ }
  };

  S.reset = function (cls) {
    try { g.localStorage.removeItem(key(cls)); } catch (e) { /* ignorieren */ }
  };

  S.topic = function (st, id) {
    return st.topics[id] || (st.topics[id] = { level: 1, streak: 0, correct: 0, wrong: 0, played: 0, last: 0 });
  };
})(typeof window !== 'undefined' ? window : globalThis);
