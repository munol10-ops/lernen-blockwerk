/* Blockwerk – Vorlesen englischer Wörter (Web Speech API, britisches Englisch) */
(function (g) {
  'use strict';
  const BW = g.BW;
  const synth = g.speechSynthesis;
  const S = (BW.speech = { ok: !!(synth && g.SpeechSynthesisUtterance) });
  let voice = null;

  function pickVoice() {
    const voices = synth.getVoices() || [];
    voice = voices.find(v => v.lang === 'en-GB') ||
      voices.find(v => /^en[-_]GB/i.test(v.lang)) ||
      voices.find(v => /^en/i.test(v.lang)) || null;
  }

  if (S.ok) {
    pickVoice();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice);
  }

  S.say = function (text) {
    if (!S.ok || !text) return false;
    synth.cancel();
    const u = new g.SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    if (voice) u.voice = voice;
    u.rate = 0.85;
    synth.speak(u);
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
