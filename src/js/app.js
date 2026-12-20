/* Blockwerk – Oberfläche: Bildschirme, Eingabe per Touch, Maus und Tastatur */
(function (g) {
  'use strict';
  const BW = g.BW, W = BW.world, E = BW.engine, S = BW.state, esc = BW.esc, I = BW.items;
  const app = document.getElementById('app');
  const R = BW.rng();
  const NAMES = { k2: 'Klasse 2', k4: 'Klasse 4' };
  const ui = { screen: '', cls: null, st: null, round: null, cur: null, input: '', tiles: null, answered: false, timer: 0, auto: 0, gate: 0, bookCat: 'bauen' };

  function render(screen, html) {
    clearTimeout(ui.auto);
    ui.screen = screen;
    app.innerHTML = html;
    window.scrollTo(0, 0);
    const f = app.querySelector('[data-focus]');
    if (f) f.focus({ preventScroll: true });
  }

  const say = BW.sayBtn;
  const stars = n => `<span class="lvl" aria-label="Stufe ${n} von 5">Stufe ${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const costHTML = cost => Object.entries(cost).map(([r, n]) => `<span class="cost-item">${W.icon(r)} ${n}</span>`).join(' ');
  const gainsHTML = gains => {
    const list = Object.entries(gains).filter(([, n]) => n > 0);
    return list.length ? list.map(([r, n]) => `<span class="inv-item">${W.icon(r)} <b>+${n}</b> ${W.res[r].name}</span>`).join('') : '<span>Diesmal keine Rohstoffe.</span>';
  };

  // ---------- Start ----------
  function showStart() {
    stopTimer(); ui.round = null; ui.cur = null;
    const info = c => {
      const s = S.load(c);
      return s.rounds ? `${W.area(s.area).name} · ${s.rounds} ${s.rounds === 1 ? 'Runde' : 'Runden'}` : 'Neues Abenteuer';
    };
    render('start', `<section class="screen start">
      <div class="logo">${W.sprite('hacke')}<h1>Blockwerk</h1></div>
      <p class="sub">Rechnen und Englisch – sammle Rohstoffe und baue deine eigene Basis!</p>
      <div class="pick">
        <button class="btn big" data-act="class" data-c="k2" data-focus>${W.icon('holz')}<span>Klasse 2<small>${info('k2')}</small></span></button>
        <button class="btn big" data-act="class" data-c="k4">${W.icon('eisen')}<span>Klasse 4<small>${info('k4')}</small></span></button>
      </div>
      <button class="btn small ghost parents-link" data-act="parents">Für Eltern</button>
    </section>`);
  }

  // ---------- Basis ----------
  function showBase(msg) {
    stopTimer(); ui.round = null; ui.cur = null;
    const st = ui.st, area = W.area(st.area);
    const tiles = W.areas.map((a, i) => {
      if (st.unlocked.includes(a.id)) {
        return `<button class="area-tile t-${a.id}${a.id === area.id ? ' active' : ''}" data-act="area" data-a="${a.id}" aria-pressed="${a.id === area.id}">
          <span class="area-icons">${a.res.map(r => W.icon(r)).join('')}</span><span>${a.name}</span></button>`;
      }
      const prev = W.buildings.find(b => b.area === W.areas[i - 1].id && b.landmark);
      return `<div class="area-tile locked"><span class="lock">🔒</span><span>${a.name}</span><small>Baue erst: ${prev.name}</small></div>`;
    }).join('');
    const cards = W.buildingsIn(area.id).map(b => {
      const n = st.built[b.id] || 0, full = n >= b.max, can = W.canBuild(st, b);
      return `<div class="bcard${n ? ' built' : ''}${b.landmark ? ' landmark' : ''}">
        <div class="bsprite">${W.sprite(b.id)}${b.max > 1 && n ? `<span class="count">${n}/${b.max}</span>` : ''}</div>
        <div class="bname">${b.name}${b.landmark ? ' ★' : ''}</div>
        ${full ? '<div class="done">Fertig gebaut!</div>'
          : `<div class="cost">${costHTML(b.cost)}</div><button class="btn small" data-act="build" data-b="${b.id}"${can ? '' : ' disabled'}>Bauen</button>`}
      </div>`;
    }).join('');
    const inv = W.areas.flatMap(a => a.res).filter((r, i, arr) => arr.indexOf(r) === i)
      .filter(r => st.inv[r] || st.unlocked.some(a => W.area(a).res.includes(r)))
      .map(r => `<span class="inv-item">${W.icon(r)} <b>${st.inv[r] || 0}</b> ${W.res[r].name}</span>`).join('');
    render('base', `<section class="screen base">
      <header class="bar">
        <button class="btn small ghost" data-act="home" aria-label="Zur Startseite">◀ Start</button>
        <h2>${NAMES[ui.cls]}</h2>
      </header>
      ${msg ? `<div class="toast" role="status">${esc(msg)}</div>` : ''}
      <button class="btn huge go" data-act="pick" data-focus>▶ Bauprojekt starten<small>ca. 10 Minuten · nach je 2 Aufgaben ein Bauschritt</small></button>
      <div class="base-links">
        <button class="btn" data-act="book">${I.icon('werkbank')} Tipp-Buch <span class="pill">${st.tips.length}/${BW.tips.length}</span></button>
      </div>
      ${projectsPanel(st)}
      <div class="panel inv" aria-label="Deine Rohstoffe">${inv}</div>
      <nav class="map" aria-label="Gebiete">${tiles}</nav>
      <div class="panel scene s-${area.id}">
        <h3>${area.name} – deine Basis</h3>
        <p class="small">Richtige Antworten bringen hier: ${area.res.map(r => W.res[r].name).join(' und ')}. Baue das Bauwerk mit ★, um das nächste Gebiet zu öffnen.</p>
        <div class="builds">${cards}</div>
      </div>
    </section>`);
  }

  // Kleines Vorschaubild eines Projekts
  const thumb = P => BW.bv.plan(P.final, { side: P.side, legend: false, maxW: 150, title: false, label: P.name });

  function projectsPanel(st) {
    const done = BW.projects.filter(P => st.projDone[P.id]);
    if (!done.length) return `<div class="panel small">🔨 Deine fertigen Bauprojekte erscheinen hier. Jede Runde baust du an einem Projekt weiter.</div>`;
    return `<div class="panel"><h3>Meine Bauprojekte</h3><div class="proj-gallery">${done.map(P =>
      `<figure class="proj-done">${thumb(P)}<figcaption>${esc(P.name)}${st.projDone[P.id] > 1 ? ` <b>${st.projDone[P.id]}×</b>` : ''}</figcaption></figure>`).join('')}</div></div>`;
  }

  // ---------- Bauprojekt wählen ----------
  function showPick() {
    stopTimer();
    const st = ui.st;
    const status = P => {
      const s = st.projStep[P.id] || 0, d = st.projDone[P.id] || 0;
      if (s > 0) return `<span class="pstat go">Weiterbauen: Schritt ${s + 1} von ${P.steps.length}</span>`;
      if (d) return `<span class="pstat ok">✔ ${d}× gebaut</span>`;
      return `<span class="pstat">${P.steps.length} Bauschritte</span>`;
    };
    const order = BW.projects.slice().sort((a, b) => ((st.projStep[b.id] || 0) > 0) - ((st.projStep[a.id] || 0) > 0));
    render('pick', `<section class="screen">
      <header class="bar"><button class="btn small ghost" data-act="base" aria-label="Zurück zur Basis">◀ Basis</button><h2>Was baust du heute?</h2></header>
      <p class="panel small">Wähle ein Bauprojekt. Nach je 2 Aufgaben bekommst du den nächsten Bauschritt oder einen Profi-Tipp.</p>
      <div class="proj-list">${order.map((P, i) => `<button class="proj-card${st.projStep[P.id] ? ' current' : ''}" data-act="proj" data-p="${P.id}"${i === 0 ? ' data-focus' : ''}>
        ${thumb(P)}<span class="pname">${esc(P.name)}</span><span class="pgoal">${esc(P.goal)}</span>${status(P)}</button>`).join('')}</div>
    </section>`);
  }

  // ---------- Bau-Karten ----------
  function showStep(c) {
    const P = c.project;
    const dots = P.steps.map((_, i) => `<i class="${i < c.index ? 'on' : i === c.index ? 'now' : ''}"></i>`).join('');
    const bonus = c.done ? Object.entries(c.bonus).map(([r, n]) => `<span class="inv-item">${W.icon(r)} <b>+${n}</b> ${W.res[r].name}</span>`).join('') : '';
    render('card', `<section class="screen">${roundBar()}
      <div class="panel card buildcard">
        <div class="meta-row"><span class="tag build">🔨 ${esc(P.name)}</span><span class="steps" aria-label="Schritt ${c.index + 1} von ${c.total}">${dots}</span></div>
        <h2>Schritt ${c.index + 1}: ${esc(c.step.t)}</h2>
        <p class="lead">${esc(c.step.x)}</p>
        <div class="vis-row">${c.step.v()}</div>
        ${c.done ? `<div class="fb ok finished"><p class="big"><b>Projekt fertig: ${esc(P.name)}!</b></p>${BW.bv.plan(P.final, { side: P.side, title: 'So sieht es fertig aus', legend: false })}
          <p>Bau-Bonus: ${bonus}</p><p class="small">Du findest es jetzt in deiner Basis unter „Meine Bauprojekte“.</p></div>` : ''}
        <button class="btn big" data-act="next" data-focus>Weiter rechnen ▶</button>
      </div></section>`);
  }

  function tipHTML(t) {
    const cat = BW.tipCats.find(c => c.id === t.cat);
    return `<div class="meta-row"><span class="tag tip">${I.icon(cat.icon)} ${esc(cat.name)}</span></div>
      <h2>${esc(t.t)}</h2><p class="lead">${esc(t.x)}</p><div class="vis-row">${t.v()}</div>`;
  }

  function showTip(c) {
    render('card', `<section class="screen">${roundBar()}
      <div class="panel card tipcard">
        <div class="fact-head">${I.icon('werkbank')}<h3>Profi-Tipp${c.isNew ? ' <span class="new">Neu im Tipp-Buch!</span>' : ''}</h3><span class="pill">${c.count}/${c.total}</span></div>
        ${tipHTML(c.tip)}
        <button class="btn big" data-act="next" data-focus>Weiter rechnen ▶</button>
      </div></section>`);
  }

  // ---------- Tipp-Buch ----------
  function showBook() {
    stopTimer();
    const st = ui.st, cat = ui.bookCat;
    const tabs = BW.tipCats.map(c => {
      const all = BW.tips.filter(t => t.cat === c.id), have = all.filter(t => st.tips.includes(t.id)).length;
      return `<button class="tab${c.id === cat ? ' active' : ''}" data-act="bookcat" data-c="${c.id}" aria-pressed="${c.id === cat}">${I.icon(c.icon)}<span>${esc(c.name)}</span><small>${have}/${all.length}</small></button>`;
    }).join('');
    const list = BW.tips.filter(t => t.cat === cat).map(t => st.tips.includes(t.id)
      ? `<button class="tipitem" data-act="tipview" data-t="${t.id}">${esc(t.t)} ▶</button>`
      : '<div class="tipitem locked">🔒 noch nicht gefunden</div>').join('');
    render('book', `<section class="screen">
      <header class="bar"><button class="btn small ghost" data-act="base" data-focus>◀ Basis</button><h2>Tipp-Buch</h2></header>
      <p class="panel small">Hier sammelst du alle Profi-Tipps aus deinen Runden: ${st.tips.length} von ${BW.tips.length}.</p>
      <nav class="tabs" aria-label="Bereiche">${tabs}</nav>
      <div class="panel tiplist">${list}</div>
    </section>`);
  }

  function showTipView(id) {
    const t = BW.tip(id);
    if (!t || !ui.st.tips.includes(id)) return showBook();
    render('tipview', `<section class="screen">
      <header class="bar"><button class="btn small ghost" data-act="book" data-focus>◀ Tipp-Buch</button><h2>Profi-Tipp</h2></header>
      <div class="panel card tipcard">${tipHTML(t)}</div>
    </section>`);
  }

  // ---------- Runde ----------
  function startRound(pid) { ui.st.proj = pid; S.save(ui.st); ui.round = E.newRound(pid); startTimer(); step(); }

  function step() {
    if (!ui.round) return;
    const nx = E.next(ui.st, ui.round, R);
    S.save(ui.st);
    if (nx.kind === 'end') return showEnd();
    if (nx.kind === 'intro') return showIntro(nx.topic);
    if (nx.kind === 'step') return showStep(nx);
    if (nx.kind === 'tip') return showTip(nx);
    return showTask(nx);
  }

  const pct = () => Math.min(100, (Date.now() - ui.round.start) / E.ROUND_MS * 100);
  function roundBar() {
    const total = Object.values(ui.round.gains).reduce((a, b) => a + b, 0);
    return `<header class="bar">
      <button class="btn small ghost" data-act="quit" aria-label="Runde beenden">✕</button>
      <div class="timebar" role="progressbar" aria-label="Zeit der Runde" aria-valuenow="${Math.round(pct())}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct()}%"></span></div>
      <div class="gain-total" title="Rohstoffe in dieser Runde">${W.icon(W.area(ui.st.area).res[0])} ${total}</div>
    </header>`;
  }
  function startTimer() {
    stopTimer();
    ui.timer = setInterval(() => {
      const el = app.querySelector('.timebar span');
      if (el && ui.round) el.style.width = pct() + '%';
    }, 1000);
  }
  function stopTimer() { clearInterval(ui.timer); }

  function showIntro(topic) {
    render('intro', `<section class="screen">${roundBar()}
      <div class="panel card intro">
        <span class="tag ${topic.subject}">${topic.subject === 'math' ? 'Mathe' : 'Englisch'} · Neues Thema</span>
        <h2>${esc(topic.title)}</h2>
        <p class="lead">${esc(topic.intro)}</p>
        <div class="example"><b>Beispiel:</b> ${esc(topic.example)} ${topic.exampleSay ? say(topic.exampleSay) : ''}</div>
        <button class="btn big" data-act="next" data-focus>Los geht's! ▶</button>
      </div></section>`);
  }

  function inputHTML(t) {
    if (t.type === 'num') {
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(k => `<button class="key" data-act="key" data-k="${k}">${k}</button>`).join('');
      return `<div class="numwrap">
        <div class="ansline"><div class="ansbox" id="ans" aria-live="polite" aria-label="Deine Antwort">${ui.input ? esc(BW.fmt(Number(ui.input))) : ''}</div>${t.unit ? `<span class="unit">${esc(t.unit)}</span>` : ''}</div>
        <div class="numpad">${keys}<button class="key del" data-act="key" data-k="del" aria-label="Löschen">⌫</button><button class="key" data-act="key" data-k="0">0</button><button class="key okkey" data-act="ok">OK</button></div>
      </div>`;
    }
    if (t.type === 'choice') {
      return `<div class="choices${t.choiceHTML ? ' pics' : ''}">${t.choices.map((c, i) => `<div class="choice-wrap">
        <button class="btn choice" data-act="choose" data-i="${i}">${t.choiceHTML ? t.choiceHTML[i] : esc(c)}</button>${t.choiceSpeak ? say(c) : ''}</div>`).join('')}</div>`;
    }
    if (t.type === 'text') {
      return `<div class="textwrap"><input id="txt" class="txt" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Deine Antwort">
        <button class="btn" data-act="okText">Prüfen</button></div>`;
    }
    const T = ui.tiles;
    return `<div class="tiles-ans" aria-label="Dein Satz">${T.chosen.map((w, i) => `<button class="tile" data-act="untile" data-i="${i}">${esc(w)}</button>`).join('') || '<span class="ph">Tippe die Wörter in der richtigen Reihenfolge an.</span>'}</div>
      <div class="tiles">${T.pool.map((w, i) => w == null ? '' : `<button class="tile" data-act="tile" data-i="${i}">${esc(w)}</button>`).join('')}</div>
      <button class="btn" data-act="okTiles">Prüfen</button>`;
  }

  function showTask(nx) {
    ui.cur = nx; ui.input = ''; ui.answered = false;
    const t = nx.task, tp = nx.topic;
    if (t.type === 'build') ui.tiles = { pool: t.tiles.slice(), chosen: [] };
    const listen = t.listen
      ? (BW.speech.ok ? `<button class="btn big listen" data-act="say" data-t="${esc(t.speak)}">🔊 Anhören</button>`
        : `<div class="vocab"><div class="en">${esc(t.speak)}</div><p class="small">(Vorlesen klappt auf diesem Gerät nicht – lies das Wort.)</p></div>`)
      : '';
    render('task', `<section class="screen task">${roundBar()}
      <div class="panel card">
        <div class="meta-row"><span class="tag ${tp.subject}">${esc(tp.title)}</span>${nx.review ? '<span class="tag rev">🔁 Nochmal</span>' : ''}${stars(t.level)}</div>
        <p class="q">${esc(t.q)}</p>
        ${listen}
        ${t.html || ''}
        <div id="inputArea">${inputHTML(t)}</div>
        <div id="fb"></div>
      </div></section>`);
    if (t.listen && BW.speech.ok) ui.auto = setTimeout(() => BW.speech.say(t.speak), 400);
    if (t.type === 'text') app.querySelector('#txt').focus();
  }

  function numKey(k) {
    if (ui.answered) return;
    if (k === 'del') ui.input = ui.input.slice(0, -1);
    else if (ui.input.length < 8) ui.input = (ui.input === '0' ? '' : ui.input) + k;
    const box = app.querySelector('#ans');
    if (box) box.textContent = ui.input ? BW.fmt(Number(ui.input)) : '';
  }

  function moveTile(i, toAnswer) {
    if (ui.answered) return;
    const T = ui.tiles;
    if (toAnswer) { if (T.pool[i] == null) return; T.chosen.push(T.pool[i]); T.pool[i] = null; }
    else { const w = T.chosen.splice(i, 1)[0]; T.pool[T.pool.indexOf(null)] = w; }
    app.querySelector('#inputArea').innerHTML = inputHTML(ui.cur.task);
  }

  const solution = t => t.type === 'num' ? BW.fmt(Number(t.answer)) + (t.unit ? ' ' + t.unit : '') : t.answer;

  function submit(val, btn) {
    if (ui.answered || !ui.cur || val == null || String(val).trim() === '') return;
    ui.answered = true;
    const t = ui.cur.task, ok = BW.isCorrect(t, val);
    const res = E.answer(ui.st, ui.round, ui.cur, ok, R);
    S.save(ui.st);
    app.querySelectorAll('#inputArea button, #inputArea input').forEach(b => { b.disabled = true; });
    if (t.type === 'choice') {
      app.querySelectorAll('.choice').forEach((b, i) => {
        if (t.choices[i] === t.answer) b.classList.add('right');
        else if (b === btn) b.classList.add('wrong');
      });
    }
    const fb = app.querySelector('#fb');
    if (ok) {
      const g2 = res.gain;
      fb.innerHTML = `<div class="fb ok" role="status">
        <p class="big"><b>Richtig!</b> <span class="inv-item">${W.icon(g2.res)} <b>+${g2.n}</b> ${W.res[g2.res].name}</span>${g2.bonus ? ' <span class="bonus">Serien-Bonus!</span>' : ''}</p>
        ${res.levelUp ? `<p class="up">⬆ Stufe ${res.level} geschafft – jetzt wird es kniffliger!</p>` : ''}
        <button class="btn" data-act="next">Weiter ▶</button></div>`;
      if (t.sayAfter) BW.speech.say(t.sayAfter);
      ui.auto = setTimeout(step, res.levelUp || t.sayAfter ? 2600 : 1600);
    } else {
      fb.innerHTML = `<div class="fb bad" role="status">
        <p class="big"><b>Nicht ganz.</b></p>
        <p>💡 <b>Tipp:</b> ${esc(t.hint)}</p>
        <p>Richtig ist: <b class="sol">${esc(solution(t))}</b></p>
        <p class="small">Diese Aufgabe kommt später noch einmal.${res.levelDown ? ' Die nächste ist etwas leichter.' : ''}</p>
        <button class="btn" data-act="next">Weiter ▶</button></div>`;
      if (t.sayAfter) BW.speech.say(t.sayAfter);
    }
    const nextBtn = fb.querySelector('.btn');
    nextBtn.focus({ preventScroll: true });
    fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function projEnd(r, st) {
    const P = r.project && BW.project(r.project);
    if (!P) return '';
    if (r.finished) return `<p class="up">🔨 Bauprojekt „${esc(P.name)}“ fertig gebaut!</p>`;
    const s = st.projStep[P.id] || 0;
    return `<p>🔨 ${esc(P.name)}: ${s} von ${P.steps.length} Schritten geschafft – nächste Runde geht es weiter.</p>`;
  }

  function showEnd() {
    stopTimer();
    const r = ui.round, st = ui.st;
    S.save(st);
    const ratio = r.n ? r.correct / r.n : 0;
    const cheer = ratio >= 0.85 ? 'Super stark – du bist ein echter Meisterbauer!' : ratio >= 0.6 ? 'Toll gemacht – du wirst immer besser!' : 'Gut durchgehalten! Mit jeder Runde lernst du dazu.';
    const canBuild = W.buildings.some(b => W.canBuild(st, b));
    render('end', `<section class="screen">
      <div class="panel card end">
        <div class="chest">${W.sprite('truhe')}</div>
        <h2>Runde geschafft!</h2>
        <p class="lead">Du hast <b>${r.correct} von ${r.n}</b> Aufgaben richtig gelöst. ${cheer}</p>
        <div class="gains">${gainsHTML(r.gains)}</div>
        ${r.ups.length ? `<p>Neue Stufen: ${r.ups.map(u => `${esc(u.topic)} → Stufe ${u.level}`).join(', ')}</p>` : ''}
        ${projEnd(r, st)}
        ${r.newTips.length ? `<p>📖 ${r.newTips.length} neue ${r.newTips.length === 1 ? 'Tipp' : 'Tipps'} im Tipp-Buch.</p>` : ''}
        <button class="btn big" data-act="base" data-focus>${canBuild ? 'Zur Basis – jetzt bauen!' : 'Zur Basis'}</button>
      </div></section>`);
    ui.round = null;
  }

  // ---------- Eltern ----------
  function showGate(wrong) {
    stopTimer();
    const a = R.int(12, 19), b = R.int(6, 9), c = R.int(11, 49);
    ui.gate = a * b + c;
    render('gate', `<section class="screen">
      <div class="panel card">
        <h2>Eltern-Bereich</h2>
        <p>Bitte löse diese Aufgabe: <b>${a} · ${b} + ${c} = ?</b></p>
        ${wrong ? '<p class="warn">Das stimmt leider nicht. Hier ist eine neue Aufgabe.</p>' : ''}
        <div class="textwrap"><input id="gate" class="txt" type="text" inputmode="numeric" autocomplete="off" aria-label="Ergebnis" data-focus>
        <button class="btn" data-act="gate">Öffnen</button></div>
        <button class="btn small ghost" data-act="home">◀ Zurück</button>
      </div></section>`);
  }

  function showParents(msg) {
    const fmtDate = ts => ts ? new Date(ts).toLocaleDateString('de-DE') : '–';
    const section = cls => {
      const st = S.load(cls);
      const built = Object.values(st.built).reduce((a, b) => a + b, 0);
      const rows = BW.topics[cls].map(t => {
        const s = st.topics[t.id] || { level: 1, correct: 0, wrong: 0, last: 0 };
        const tot = s.correct + s.wrong;
        return `<tr><td>${esc(t.title)}</td><td class="hide-s">${t.subject === 'math' ? 'Mathe' : 'Englisch'}</td><td>${s.level}/5</td>
          <td>${s.correct}</td><td>${s.wrong}</td><td>${tot ? Math.round(100 * s.correct / tot) + ' %' : '–'}</td><td class="hide-s">${fmtDate(s.last)}</td></tr>`;
      }).join('');
      return `<div class="panel">
        <h3>${NAMES[cls]}</h3>
        <p>Runden: <b>${st.rounds}</b> · Aufgaben: <b>${st.taskCount}</b> · Gebiete: <b>${st.unlocked.length}/4</b> · Bauwerke: <b>${built}</b> · Bauprojekte fertig: <b>${Object.values(st.projDone).reduce((a, b) => a + b, 0)}</b> · Tipps: <b>${st.tips.length}/${BW.tips.length}</b> · offene Wiederholungen: <b>${st.review.length}</b></p>
        <div class="tablewrap"><table class="ptab"><thead><tr><th>Thema</th><th class="hide-s">Fach</th><th>Stufe</th><th>Richtig</th><th>Falsch</th><th>Quote</th><th class="hide-s">Zuletzt</th></tr></thead><tbody>${rows}</tbody></table></div>
        <button class="btn small danger" data-act="reset" data-c="${cls}">Fortschritt ${NAMES[cls]} zurücksetzen</button>
      </div>`;
    };
    render('parents', `<section class="screen parents">
      <header class="bar"><button class="btn small ghost" data-act="home" data-focus>◀ Start</button><h2>Eltern-Ansicht</h2></header>
      ${msg ? `<div class="toast" role="status">${esc(msg)}</div>` : ''}
      <p class="panel small">Stufe 1 bis 5 zeigt, wie schwer die Aufgaben gerade sind. Nach 3 richtigen Antworten in Folge steigt die Stufe, nach einem Fehler sinkt sie. Gespeichert wird nur auf diesem Gerät, ohne Namen.</p>
      ${section('k2')}${section('k4')}
    </section>`);
  }

  // ---------- Ereignisse ----------
  const ACT = {
    class: el => { ui.cls = el.dataset.c; ui.st = S.load(ui.cls); showBase(); },
    home: () => showStart(),
    base: () => showBase(),
    area: el => { ui.st.area = el.dataset.a; S.save(ui.st); showBase(); },
    build: el => { const r = W.build(ui.st, el.dataset.b); S.save(ui.st); showBase(r.msg); },
    pick: () => showPick(),
    proj: el => startRound(el.dataset.p),
    book: () => showBook(),
    bookcat: el => { ui.bookCat = el.dataset.c; showBook(); },
    tipview: el => showTipView(el.dataset.t),
    next: () => step(),
    say: el => BW.speech.say(el.dataset.t),
    key: el => numKey(el.dataset.k),
    ok: () => submit(ui.input),
    choose: el => submit(ui.cur.task.choices[Number(el.dataset.i)], el),
    okText: () => submit(app.querySelector('#txt').value),
    tile: el => moveTile(Number(el.dataset.i), true),
    untile: el => moveTile(Number(el.dataset.i), false),
    okTiles: () => submit(ui.tiles.chosen.join(' ')),
    quit: () => { if (g.confirm('Runde beenden? Deine Rohstoffe bleiben erhalten.')) { S.save(ui.st); showBase(); } },
    parents: () => showGate(false),
    gate: () => { const v = app.querySelector('#gate').value.trim(); if (Number(v) === ui.gate && v !== '') showParents(); else showGate(true); },
    reset: el => {
      const c = el.dataset.c;
      if (g.confirm(`Den ganzen Fortschritt für ${NAMES[c]} löschen? Das lässt sich nicht rückgängig machen.`)) {
        S.reset(c);
        if (ui.cls === c) ui.st = S.load(c);
        showParents(`Fortschritt für ${NAMES[c]} wurde zurückgesetzt.`);
      }
    }
  };

  app.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled || !app.contains(el)) return;
    const fn = ACT[el.dataset.act];
    if (el.classList.contains('key')) el.blur(); // damit Enter danach die Antwort abschickt
    if (fn) fn(el, e);
  });

  document.addEventListener('keydown', e => {
    if (ui.screen === 'gate' && e.key === 'Enter') { ACT.gate(); return; }
    if (ui.screen !== 'task' || !ui.cur) return;
    const onButton = e.target && e.target.closest && e.target.closest('button');
    const t = ui.cur.task;
    if (ui.answered) { if (e.key === 'Enter' && !onButton) { e.preventDefault(); step(); } return; }
    if (t.type === 'num') {
      if (/^\d$/.test(e.key)) { e.preventDefault(); numKey(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); numKey('del'); }
      else if (e.key === 'Enter' && !onButton) { e.preventDefault(); submit(ui.input); }
    } else if (t.type === 'text' && e.key === 'Enter') {
      e.preventDefault(); submit(app.querySelector('#txt').value);
    } else if (t.type === 'choice' && /^[1-4]$/.test(e.key)) {
      const i = Number(e.key) - 1, b = app.querySelectorAll('.choice')[i];
      if (b) submit(t.choices[i], b);
    }
  });

  showStart();
})(window);
