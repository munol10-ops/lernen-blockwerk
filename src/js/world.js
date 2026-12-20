/* Blockwerk – Welt: Gebiete, Rohstoffe, Bauwerke und Pixelgrafiken (alles selbst gezeichnet) */
(function (g) {
  'use strict';
  const BW = g.BW;
  const W = (BW.world = {});

  const PAL = {
    k: '#1f1a17', b: '#8b5a2b', B: '#5e3a1a', l: '#b9854a', g: '#5fae3a', G: '#3e7d25', L: '#7cc650',
    d: '#8a5a3c', D: '#664028', s: '#9a9a9a', S: '#666666', w: '#c4c4c4', i: '#e2b48c', I: '#e8e8e8',
    y: '#f6c933', Y: '#b8860b', r: '#d0402f', R: '#80251c', o: '#f38b25', f: '#ffe15a', c: '#62e3ea',
    C: '#2c9eab', p: '#f27fb5', W: '#ffffff', q: '#a9dcf5', n: '#4a1616',
    a: '#e8d79a', A: '#cdb977', e: '#3fcf6b', E: '#1f8f45', j: '#ffd96a', J: '#d99a2b', m: '#2a1840', M: '#45306b',
    t: '#3a74d8', T: '#2a55a8', x: '#ff3322', X: '#8e0f08', z: '#e3c35a', Z: '#a5801f', v: '#a25ce8', V: '#5b2391',
    P: '#c95f8f', u: '#6b4a32', U: '#3b2a1e'
  };
  W.PAL = PAL;

  // Zeichnet ein Raster aus Buchstaben als SVG ('.' = durchsichtig)
  W.pixelRects = function (rows) {
    const h = rows.length, w = Math.max(...rows.map(r => r.length));
    let out = '';
    rows.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        if (!PAL[ch]) { x++; continue; }
        let x2 = x + 1;
        while (x2 < row.length && row[x2] === ch) x2++;
        out += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1" fill="${PAL[ch]}"/>`;
        x = x2;
      }
    });
    return { w, h, body: out };
  };
  W.pixel = function (rows, cls) {
    const { w, h, body: out } = W.pixelRects(rows);
    return `<svg class="px ${cls || ''}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true" style="aspect-ratio:${w}/${h}">${out}</svg>`;
  };

  const SPR = (W.SPRITES = {
    erde: ['gggggggg', 'gGggGggg', 'dGdddGdd', 'ddddDddd', 'dDdddddD', 'ddddDddd', 'dDdddddd', 'dddDdddD'],
    holz: ['BBBBBBBB', 'BllllllB', 'BlbbbblB', 'BlbllblB', 'BlbllblB', 'BlbbbblB', 'BllllllB', 'BBBBBBBB'],
    stein: ['sssSssss', 'swsssSss', 'sssssssS', 'sSsswsss', 'ssssssss', 'wssSsssS', 'sssssSss', 'sSssssss'],
    eisen: ['sssSssss', 'siissSss', 'siisssii', 'sssSssii', 'ssssssss', 'sSsiisss', 'sssiiSss', 'sSssssss'],
    gold: ['sssSssss', 'syyssSss', 'syYsssyy', 'sssSssyY', 'ssssssss', 'sSsyysss', 'sssyYSss', 'sSssssss'],
    glutstein: ['RrrRrrrR', 'rrorrRrr', 'rRrrrfor', 'rrrRrrrr', 'oRrrrRrr', 'rrfrrrrR', 'rRrrRror', 'rrrrrrrr'],
    kristall: ['...cc...', '..cWcc..', '.cWccCc.', 'ccccCCCc', '.ccCCCC.', '..cCCC..', '...CC...', '........'],
    zaun: [
      '.Bl....Bl....Bl.', '.Bl....Bl....Bl.', 'BBBBBBBBBBBBBBBB', 'llllllllllllllll', '.Bl....Bl....Bl.',
      'BBBBBBBBBBBBBBBB', 'llllllllllllllll', '.Bl....Bl....Bl.', '.Bl....Bl....Bl.', 'gggggggggggggggg'],
    beet: [
      '..p....y....p...', '.pyp..yfy..pyp..', '..p....y....p...', '..G....G....G...', '.GgG..GgG..GgG..',
      'DddddddddddddddD', 'dDdDddDdddDddDdd', 'DDDDDDDDDDDDDDDD'],
    blume: ['..p.p...', '.ppypp..', '..ppp...', '...G....', '.G.G.G..', '..GGG...', '...G....', 'gggggggg'],
    huette: [
      '.......RR.......', '......RrrR......', '.....RrrrrR.....', '....RrrrrrrR....', '...RrrrrrrrrR...',
      '..RrrrrrrrrrrR..', '.RRRRRRRRRRRRRR.', '..bbbbbbbbbbbb..', '..bqqqbbbbBBBb..', '..bqWqbbbbBkBb..',
      '..bqqqbbbbBBBb..', '..bbbbbbbbByBb..', '..bbbbbbbbBBBb..', '..bbbbbbbbBBBb..', 'gggggggggggggggg'],
    baum: [
      '...GGGG...', '..GLLGGG..', '.GLGGLLGG.', 'GGLLGGGLGG', 'GLGGLLGGLG', '.GGLGGLGG.', '..GGGGGG..',
      '....bB....', '....bB....', '....bB....', '...bbBB...', 'gggggggggg'],
    lagerfeuer: [
      '.......f........', '......fof.......', '.....forof......', '....forrrof.....', '....orrRrro.....',
      '.....oRRRo......', '...BBlBBlBBB....', '..BlllBlllBlB...', '.sSs.sSs.sSs.sS.', 'gggggggggggggggg'],
    steinweg: [
      'gggggggggggggggg', 'wsSswsSswsSswsSs', 'sSswsSswsSswsSsw', 'gwsSsgwsSsgwsSsg', 'gsSswgsSswgsSswg', 'gggggggggggggggg'],
    baumhaus: [
      '...GGGGGGGGGG...', '..GLLGGGLLGGGG..', '.GGGLLGGGGLLGGG.', 'GGLGGGGLGGGGGLGG', '.GGGGLGGGGGLGGG.',
      '..RRRRRRRRRRRR..', '...bbbbbbbbbb...', '...bqqbbbbqqb...', '...bqqbbbbqqb...', '..BBBBBBBBBBBBB.',
      '.......bB.......', '.......bB..l....', '.......bB..l....', '.......bB..l....', '......bbBB.l....',
      'gggggggggggggggg'],
    laterne: ['...kk...', '..kkkk..', '.kIIIIk.', '.kIffIk.', '.kIfoIk.', '.kIffIk.', '.kIIIIk.', '..kkkk..', '...kk...', '...kk...', '...kk...', 'SSSSSSSS'],
    lore: [
      '.ssssssssssssss.', '.siSyySsiSsySis.', '.SsssssssssssS..', '.SSSSSSSSSSSSSS.', '..kk........kk..',
      '.kSSk......kSSk.', '..kk........kk..', 'bBbBbBbBbBbBbBbB', 'IIIIIIIIIIIIIIII'],
    goldblock: ['yyyyyyyY', 'yfyyyyyY', 'yyyyyyyY', 'yyyyfyyY', 'yyyyyyyY', 'yyfyyyyY', 'yyyyyyyY', 'YYYYYYYY'],
    schmiede: [
      '.....SSSS.......', '.....SwwS.......', '.....SssS.......', '.ssssSssSssssss.', '.swssssssssswss.',
      '.ssssSSSSSSssss.', '.sssSkkkkkkSsss.', '.sssSkofrokSsss.', '.sssSkrfoRkSsss.', '.sssSkkkkkkSsss.',
      '.ssssssssssssss.', '.S..IIIIIII..S..', '.S...IIIII...S..', '.S....III....S..', 'SSSSSSSSSSSSSSSS'],
    glutbrunnen: [
      '.......f........', '......fof.......', '.......o........', '......ooo.......', '.....oforo......',
      '....RRRRRRR.....', '...RrrrrrrrR....', '...RofffffoR....', '...RRRRRRRRR....', '....RrrrrrR.....',
      '....RrrrrrR.....', '..RRRRRRRRRRR...', 'nnnnnnnnnnnnnnnn'],
    kristallbaum: [
      '.....c......', '....cWc.....', '...c.c.c....', '..cWc.cWc...', '...C.c.C....', '....CCC.....',
      '.c...C...c..', 'cWc..C..cWc.', '.C...C...C..', '..C..C..C...', '...C.C.C....', '....CCC.....',
      '....nRn.....', 'nnnnnnnnnnnn'],
    glutturm: [
      '......f..f......', '.....fof.fo.....', '......o..o......', '....kkkkkkkk....', '....kcCccCck....',
      '....kkkkkkkk....', '.....RrrrrR.....', '.....RrcCrR.....', '.....RrrrrR.....', '.....RrRRrR.....',
      '.....RrrrrR.....', '.....RrcCrR.....', '.....RrrrrR.....', '....RRrrrrRR....', '....RrrkkrrR....',
      '...RRrrkkrrRR...', '..RRRRRRRRRRRR..', 'nnnnnnnnnnnnnnnn'],
    truhe: [
      '.BBBBBBBBBBBBBB.', 'BllllllllllllllB', 'BlbbbbbbbbbbbblB', 'BlbbbbbbbbbbbblB', 'BBBBBBBkkBBBBBBB',
      'BlbbbbbkykbbbblB', 'BlbbbbbbkbbbbblB', 'BlbbbbbbbbbbbblB', 'BllllllllllllllB', 'BBBBBBBBBBBBBBBB'],
    hacke: [
      '..sssssss...', '.sSSSSSSSs..', 'sS...bB..Ss.', 's....bB...s.', '.....bB.....', '.....bB.....',
      '.....bB.....', '.....bB.....', '.....bB.....', '.....BB.....']
  });

  W.res = {
    erde: { name: 'Erde' }, holz: { name: 'Holz' }, stein: { name: 'Stein' }, eisen: { name: 'Eisen' },
    gold: { name: 'Gold' }, glutstein: { name: 'Glutstein' }, kristall: { name: 'Kristall' }
  };

  W.areas = [
    { id: 'wiese', name: 'Wiese', res: ['erde', 'holz'] },
    { id: 'wald', name: 'Wald', res: ['holz', 'stein'] },
    { id: 'hoehle', name: 'Höhle', res: ['eisen', 'gold'] },
    { id: 'feuerland', name: 'Feuerland', res: ['glutstein', 'kristall'] }
  ];

  // max = wie oft man es bauen kann; landmark = schaltet das nächste Gebiet frei
  W.buildings = [
    { id: 'zaun', name: 'Zaun', area: 'wiese', cost: { holz: 8 }, max: 1 },
    { id: 'beet', name: 'Blumenbeet', area: 'wiese', cost: { erde: 10 }, max: 1 },
    { id: 'huette', name: 'Hütte', area: 'wiese', cost: { holz: 20, erde: 15 }, max: 1, landmark: true },
    { id: 'blume', name: 'Blume', area: 'wiese', cost: { erde: 3 }, max: 8 },
    { id: 'lagerfeuer', name: 'Lagerfeuer', area: 'wald', cost: { holz: 8, stein: 6 }, max: 1 },
    { id: 'steinweg', name: 'Steinweg', area: 'wald', cost: { stein: 14 }, max: 1 },
    { id: 'baumhaus', name: 'Baumhaus', area: 'wald', cost: { holz: 24, stein: 16 }, max: 1, landmark: true },
    { id: 'baum', name: 'Baum', area: 'wald', cost: { holz: 4 }, max: 8 },
    { id: 'laterne', name: 'Laterne', area: 'hoehle', cost: { eisen: 6, gold: 4 }, max: 1 },
    { id: 'lore', name: 'Lore', area: 'hoehle', cost: { eisen: 14 }, max: 1 },
    { id: 'schmiede', name: 'Schmiede', area: 'hoehle', cost: { eisen: 22, gold: 16 }, max: 1, landmark: true },
    { id: 'goldblock', name: 'Goldblock', area: 'hoehle', cost: { gold: 4 }, max: 8 },
    { id: 'glutbrunnen', name: 'Glutbrunnen', area: 'feuerland', cost: { glutstein: 12 }, max: 1 },
    { id: 'kristallbaum', name: 'Kristallbaum', area: 'feuerland', cost: { kristall: 12, glutstein: 4 }, max: 1 },
    { id: 'glutturm', name: 'Glutturm', area: 'feuerland', cost: { glutstein: 24, kristall: 20 }, max: 1, landmark: true },
    { id: 'kristall', name: 'Kristall', area: 'feuerland', cost: { kristall: 3 }, max: 8 }
  ];

  W.area = id => W.areas.find(a => a.id === id) || W.areas[0];
  W.building = id => W.buildings.find(b => b.id === id);
  W.buildingsIn = areaId => W.buildings.filter(b => b.area === areaId);
  W.icon = (res, cls) => W.pixel(SPR[res], 'icon ' + (cls || ''));
  W.sprite = id => W.pixel(SPR[id], 'sprite');

  W.add = function (st, res, n) { st.inv[res] = (st.inv[res] || 0) + n; };

  W.canBuild = function (st, b) {
    if ((st.built[b.id] || 0) >= b.max) return false;
    if (!st.unlocked.includes(b.area)) return false;
    return Object.entries(b.cost).every(([r, n]) => (st.inv[r] || 0) >= n);
  };

  W.build = function (st, id) {
    const b = W.building(id);
    if (!b || !W.canBuild(st, b)) return { msg: null };
    for (const [r, n] of Object.entries(b.cost)) st.inv[r] -= n;
    st.built[id] = (st.built[id] || 0) + 1;
    let msg = `${b.name} gebaut!`;
    if (b.landmark) {
      const i = W.areas.findIndex(a => a.id === b.area), nx = W.areas[i + 1];
      if (nx && !st.unlocked.includes(nx.id)) {
        st.unlocked.push(nx.id);
        st.area = nx.id;
        msg = `${b.name} gebaut! Neues Gebiet offen: ${nx.name}. Dort findest du ${nx.res.map(r => W.res[r].name).join(' und ')}.`;
      } else if (!nx) {
        msg = `${b.name} gebaut! Du hast alle Gebiete gemeistert – großartig!`;
      }
    }
    return { msg };
  };
})(typeof window !== 'undefined' ? window : globalThis);
