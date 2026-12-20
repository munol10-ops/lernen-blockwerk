/* Blockwerk – Gegenstände für Rezepte und Baupläne: eigene, einfache 8·8-Pixelbilder */
(function (g) {
  'use strict';
  const BW = g.BW, W = BW.world;
  const I = (BW.items = {});

  // Werkzeuge: m = helle, M = dunkle Materialfarbe
  const TOOL = {
    spitzhacke: ['.mmmmmm.', 'mM.lb.Mm', 'm..lb..M', '...lb...', '...lb...', '...lb...', '...lb...', '...lb...'],
    axt: ['..mmm...', '.mMMlb..', '.mMMlb..', '..mMlb..', '....lb..', '....lb..', '....lb..', '....lb..'],
    schaufel: ['...mm...', '..mMMm..', '..mMMm..', '...mM...', '...lb...', '...lb...', '...lb...', '...lb...'],
    schwert: ['...mm...', '...mM...', '...mM...', '...mM...', '...mM...', '.BbbbbB.', '...lb...', '...lb...'],
    hacke: ['.mmmmm..', '.M..lb..', '....lb..', '....lb..', '....lb..', '....lb..', '....lb..', '....lb..']
  };
  const MAT = {
    holz: { m: 'l', M: 'b', name: 'Holz' }, stein: { m: 'w', M: 's', name: 'Stein' }, eisen: { m: 'W', M: 'w', name: 'Eisen' },
    gold: { m: 'f', M: 'y', name: 'Gold' }, diamant: { m: 'c', M: 'C', name: 'Diamant' }, netherit: { m: 'S', M: 'U', name: 'Netherit' }
  };
  const TOOLNAME = { spitzhacke: 'Spitzhacke', axt: 'Axt', schaufel: 'Schaufel', schwert: 'Schwert', hacke: 'Hacke' };
  I.MAT = MAT;

  const ingot = ['........', '........', '..mmmmmm', '.mMMMMMN', 'mMMMMMNN', 'NNNNNNN.', '........', '........'];
  const sub = (rows, map) => rows.map(r => r.replace(/[mMN]/g, c => map[c] || c));
  const wool = ['WWWWWWWW', 'WIWWWWIW', 'WWWIWWWW', 'WWWWWIWW', 'WIWWWWWW', 'WWWWIWWW', 'WWIWWWWI', 'IWWWWWWW'];
  const piston = ['bbbbbbbb', 'llllllll', 'sSsIIsSs', 'ssSIIsss', 'sSsIIsSs', 'ssSxxsss', 'sSsssSss', 'SSSSSSSS'];

  const SP = {
    stamm: ['BbBBbBBb', 'BbBBbBBb', 'BBbBBbBB', 'bBBbBBbB', 'BbBBbBBb', 'BBbBBbBB', 'bBBbBBbB', 'BbBBbBBb'],
    brett: ['llllllll', 'llllllbl', 'bbbbbbbb', 'lllbllll', 'llllllll', 'bbbbbbbb', 'llllllbl', 'bbbbbbbb'],
    stock: ['......lb', '.....lb.', '....lb..', '...lb...', '..lb....', '.lb.....', 'lb......', 'b.......'],
    werkbank: ['BBBBBBBB', 'BllBBllB', 'BllBBllB', 'BBBBBBBB', 'bkbbbbsb', 'bkbbbsbb', 'bbbbbbbb', 'BBBBBBBB'],
    kohle: ['........', '..kkk...', '.kSkkk..', '.kkkkSk.', 'kkSkkkk.', '.kkkkk..', '..kkk...', '........'],
    holzkohle: ['........', '..UUU...', '.UuUUU..', '.UUUUuU.', 'UUuUUUU.', '.UUUUU..', '..UUU...', '........'],
    fackel: ['...ff...', '..foof..', '...kk...', '...lb...', '...lb...', '...lb...', '...lb...', '...lb...'],
    rsfackel: ['...xx...', '..xXXx..', '...XX...', '...lb...', '...lb...', '...lb...', '...lb...', '...lb...'],
    bruchstein: ['wsSswsSs', 'sSsSssSs', 'SssswsSS', 'swSsSsss', 'sSssSwsS', 'SswsssSs', 'ssSSswss', 'wSssSsSw'],
    stein: ['ssssssss', 'sssssSss', 'ssssssss', 'ssSsssss', 'ssssssss', 'sssssssS', 'ssssssss', 'SSSSSSSS'],
    ofen: ['SSSSSSSS', 'SssssssS', 'SsSSSSsS', 'SskkkksS', 'SskorksS', 'SsSSSSsS', 'SssssssS', 'SSSSSSSS'],
    truhe: ['BBBBBBBB', 'BllllllB', 'BllllllB', 'BBBkkBBB', 'BllkyklB', 'BllllllB', 'BllllllB', 'BBBBBBBB'],
    eisen: sub(ingot, { m: 'W', M: 'I', N: 's' }),
    gold: sub(ingot, { m: 'f', M: 'y', N: 'Y' }),
    netheritbarren: sub(ingot, { m: 'S', M: 'U', N: 'k' }),
    roheisen: ['........', '..iii...', '.iIiii..', '.iiiIii.', 'iiIiiii.', '.iiiii..', '..iii...', '........'],
    nugget: ['........', '........', '...WI...', '..WIIs..', '..IIss..', '...ss...', '........', '........'],
    diamant: ['........', '..cccc..', '.cWcccC.', 'cWcccccC', '.ccccCC.', '..cCCC..', '...CC...', '........'],
    smaragd: ['...ee...', '..eWee..', '.eWeeEe.', 'eeeeeeEE', 'eeeeeeEE', '.eeeeEE.', '..eeEE..', '...EE...'],
    redstone: ['........', '..x..x..', '.xXx.x..', '..x.xXx.', '.x...x..', 'xXx.x...', '.x..xXx.', '.....x..'],
    faden: ['......W.', '.....W..', '....W...', '...WW...', '..W..W..', '.W....W.', 'W.......', '........'],
    wolle: wool,
    wolle_rot: wool.map(r => r.replace(/W/g, 'r').replace(/I/g, 'R')),
    farbe_rot: ['........', '...kk...', '..krrk..', '.krrrrk.', '.krRrrk.', '.krrRrk.', '..kkkk..', '........'],
    mohn: ['........', '..rrr...', '.rrkrr..', '..rrr...', '...G....', '..GG.G..', '...GG...', '...G....'],
    weizen: ['....z...', '...zZz..', '....z.z.', '..z.Zz..', '.zZz.z..', '..z.g...', '...gg...', '..g.g...'],
    samen: ['........', '..g..G..', '.....g..', '.G......', '...g..G.', '.g......', '....G.g.', '........'],
    brot: ['........', '........', '..lllll.', '.lbblbbl', 'lbbbbbbl', 'lllllll.', '........', '........'],
    karotte: ['......gG', '.....gG.', '....oo..', '...ooo..', '..ooo...', '.oo.....', 'oo......', '........'],
    kartoffel: ['........', '..llll..', '.lBllll.', 'lllllBll', 'lBllllll', '.llllll.', '..llll..', '........'],
    ofenkartoffel: ['........', '..yyyy..', '.yYyyyy.', 'yyyyyYyy', 'yYyyyyyy', '.yyyyyy.', '..yyyy..', '........'],
    zuckerrohr: ['.g...g..', '.L.g.L..', '.g.L.g..', '.L.g.L..', '.g.L.g..', '.L.g.L..', '.g.L.g..', '.L.g.L..'],
    kuerbis: ['....G...', '..ooGoo.', '.oYoYoYo', 'oYoYoYoo', 'oYoYoYoo', '.oYoYoYo', '..ooooo.', '........'],
    melone: ['GgGgGgGg', 'gGgGgGgG', 'GgGgGgGg', 'gGgGgGgG', 'GgGgGgGg', 'gGgGgGgG', 'GgGgGgGg', 'gGgGgGgG'],
    apfel: ['....B...', '...Bg...', '.rrrrrr.', 'rrWrrrrr', 'rrrrrrrr', 'rrrrrrrR', '.rrrrRR.', '..rRRR..'],
    ei: ['........', '...ii...', '..iWii..', '.iWiiii.', '.iiiiii.', '.iiiiii.', '..iiii..', '........'],
    milch: ['........', '..kkkk..', '.k....k.', 'IIIIIIII', 'IWWWWWWI', '.IWWWWI.', '.IIWWII.', '..IIII..'],
    eimer: ['........', '..kkkk..', '.k....k.', 'IIIIIIII', 'IwwwwwwI', '.IwwwwI.', '.IIwwII.', '..IIII..'],
    wassereimer: ['........', '..kkkk..', '.k....k.', 'IIIIIIII', 'IttttttI', '.ITttTI.', '.IIwwII.', '..IIII..'],
    knochen: ['......WW', '.....WWW', '....WW..', '...WW...', '..WW....', 'WWW.....', 'WW......', '........'],
    knochenmehl: ['........', '...W....', '..WIW...', '.W.W.W..', '..WIW.W.', '.W.W....', '..W..W..', '........'],
    heu: ['zzzzzzzz', 'ZzzzzzzZ', 'RRRRRRRR', 'zzZzzzZz', 'zZzzzZzz', 'RRRRRRRR', 'zzzZzzzz', 'ZzzzzzzZ'],
    sand: ['aaaaAaaa', 'aAaaaaaa', 'aaaaaaAa', 'aaAaaaaa', 'aaaaaAaa', 'Aaaaaaaa', 'aaaAaaaA', 'aaaaaaaa'],
    kies: ['sSuswsSu', 'uswSssus', 'SsusSuss', 'swSsusSw', 'usSwsSus', 'SsuswuSs', 'ssSusSws', 'uSswsuSs'],
    glas: ['wwwwwwww', 'wWqqqqqw', 'wqWqqqqw', 'wqqqqqqw', 'wqqqqWqw', 'wqqqqqWw', 'wqqqqqqw', 'wwwwwwww'],
    glowstone: ['jJjfjJjj', 'JfjjJjfJ', 'jjJjjjJj', 'fjjfJjjj', 'jJjjjfjJ', 'JjfjJjjj', 'jjjJjjfj', 'JjjjjJjJ'],
    lampe: ['uuuuuuuu', 'ujJjjJju', 'uJjfjjJu', 'ujjfjjju', 'ujJjjfju', 'uJjjfjJu', 'ujjJjjju', 'uuuuuuuu'],
    laterne: ['...kk...', '..kkkk..', '.kSSSSk.', '.kSfoSk.', '.kSofSk.', '.kSSSSk.', '..kkkk..', '........'],
    obsidian: ['mmMmmmmm', 'mMmmmVmm', 'mmmmMmmm', 'Vmmmmmmm', 'mmmMmmMm', 'mMmmmmmm', 'mmmmmVmm', 'mmMmmmmm'],
    feuerstein: ['........', '...kk...', '..kSSk..', '.kSkSk..', '.kkSSk..', '..kkk...', '........', '........'],
    feuerzeug: ['........', '.......I', '......I.', '..SSSI..', '.SkkS...', '.SkS....', '.SS.....', '........'],
    schere: ['........', '.I...I..', '..I.I...', '...I....', '..kSk...', '.k...k..', '.k...k..', '..kkk...'],
    leiter: ['l......l', 'llllllll', 'b......b', 'b......b', 'llllllll', 'b......b', 'b......b', 'llllllll'],
    zaun: ['.l....l.', '.l....l.', 'bbbbbbbb', '.l....l.', '.l....l.', 'bbbbbbbb', '.l....l.', '.b....b.'],
    tor: ['........', 'l......l', 'lbbbbbbl', 'l.b..b.l', 'lbbbbbbl', 'l......l', 'l......l', '........'],
    tuer: ['.BBBBBB.', '.BlqqlB.', '.BlqqlB.', '.BllllB.', '.BlllyB.', '.BllllB.', '.BllllB.', '.BBBBBB.'],
    eisentuer: ['.SSSSSS.', '.SIqqIS.', '.SIqqIS.', '.SIIIIS.', '.SIIIkS.', '.SIwwIS.', '.SIIIIS.', '.SSSSSS.'],
    falltuer: ['........', '........', 'BBBBBBBB', 'BlBllBlB', 'BlBllBlB', 'BBBBBBBB', '........', '........'],
    bett: ['........', '........', 'WWrrrrrr', 'WWrrrrrr', 'llllllll', 'b......b', '........', '........'],
    schild: ['.llllll.', '.lbIIbl.', '.lbbbbl.', '.lbbbbl.', '.lbbbbl.', '..lbbl..', '...ll...', '........'],
    hebel: ['........', '.....b..', '....b...', '...b....', '..SSSS..', '.SssssS.', '.SSSSSS.', '........'],
    knopf: ['........', '........', '..SSSS..', '..SssS..', '..SssS..', '..SSSS..', '........', '........'],
    druckplatte: ['........', '........', '........', '........', '........', '.ssssss.', 'SSSSSSSS', '........'],
    kolben: piston,
    klebkolben: ['LLLLLLLL', 'LgLLgLLg'].concat(piston.slice(2)),
    schleim: ['........', '..LLLL..', '.LLggLL.', '.LgLLgL.', '.LLLLLL.', '..LLLL..', '........', '........'],
    verstaerker: ['........', '........', '.x....x.', '.X....X.', 'ssssssss', 'sxxxxxxs', 'SSSSSSSS', '........'],
    beobachter: ['SSSSSSSS', 'SkkSSkkS', 'SkxSSkxS', 'SSSSSSSS', 'SsSkkSsS', 'SsskksS.', 'SSSSSSSS', '........'],
    sensor: ['........', '........', 'zzzzzzzz', 'zqzqzqzz', 'bbbbbbbb', 'llllllll', 'BBBBBBBB', '........'],
    trichter: ['SSSSSSSS', 'SkkkkkkS', 'SSkkkkSS', '.SSSSSS.', '..SSSS..', '...SS...', '...SS...', '........'],
    stufe: ['........', '........', '........', '........', 'bbbbbbbb', 'llllllll', 'llllllll', 'BBBBBBBB'],
    treppe: ['bbbb....', 'llll....', 'llll....', 'bbbbbbbb', 'llllllll', 'llllllll', 'llllllll', 'BBBBBBBB'],
    komposter: ['b......b', 'b......b', 'bl....lb', 'bldddlb.', 'blddddlb', 'bllllllb', 'bbbbbbbb', '........'],
    boot: ['........', '........', '........', 'b......b', 'lb....bl', '.llllll.', '..bbbb..', '........'],
    bogen: ['.....bb.', '....b..W', '...b...W', '..b....W', '..b....W', '...b...W', '....b..W', '.....bb.'],
    angel: ['.......b', '......bW', '.....b.W', '....b..W', '...b...W', '..b....W', '.b.....I', 'b.......'],
    vorlage: ['.UUUUUU.', 'UkkkkkkU', 'UkSSSSkU', 'UkScSSkU', 'UkSSSckU', 'UkSSSSkU', 'UkkkkkkU', '.UUUUUU.'],
    erde: ['gggggggg', 'gGggGggg', 'dGdddGdd', 'ddddDddd', 'dDdddddD', 'ddddDddd', 'dDdddddd', 'dddDdddD'],
    laub: ['GLGGgGLG', 'LGgGGLGg', 'GGLGgGGL', 'gGGLGGgG', 'GLgGGLGG', 'GGGgLGgL', 'LgGGGgGG', 'GGLGgGLg'],
    setzling: ['...GG...', '..GLLG..', '.GLGGLG.', '..GLLG..', '...bG...', '...b....', '...b....', '..ddd...'],
    lava: ['ooroofoo', 'roooroor', 'oofooooo', 'ooooroof', 'roofoooo', 'oooooroo', 'foorooof', 'oooofooo'],
    wasser: ['tttTtttt', 'tTtttttT', 'ttttTttt', 'Tttttttt', 'tttTtttT', 'tTtttttt', 'ttttttTt', 'TttTtttt'],
    // Tiere – eigene, einfache Bauernhof-Tiere
    kuh: ['........', 'kB.BWWBW', 'kkBWWBWW', '..WBWWWB', '..WWBWWW', '..k.k.k.', '..k.k.k.', '........'],
    schwein: ['........', 'pp......', 'PpPpppp.', 'pppppppp', '.ppppppp', '..pp.pp.', '..pp.pp.', '........'],
    schaf: ['........', 'ii.WWWWW', 'ikWWWWWW', '..WWWWWW', '..WWWWWW', '..k.k.k.', '..k.k.k.', '........'],
    huhn: ['..r.....', '.WWk....', '.WWo....', '.WWWWWW.', '..WWWWW.', '...WWW..', '...o.o..', '...o.o..'],
    // eine einfache Spielfigur (Platzhalter „du“)
    du: ['..uuu...', '..iii...', '.ooooo..', 'i.ooo.i.', '..ooo...', '..D.D...', '..D.D...', '..k.k...'],
    // Erze
    kohleerz: ['sssSssss', 'skkssSss', 'skksssks', 'sssSskks', 'ssssssss', 'sSskksss', 'ssskkSss', 'sSssssss'],
    eisenerz: ['sssSssss', 'siissSss', 'siisssii', 'sssSssii', 'ssssssss', 'sSsiisss', 'sssiiSss', 'sSssssss'],
    golderz: ['sssSssss', 'syyssSss', 'syYsssyy', 'sssSssyY', 'ssssssss', 'sSsyysss', 'sssyYSss', 'sSssssss'],
    diamanterz: ['sssSssss', 'sccssSss', 'scCssscs', 'sssSsscC', 'ssssssss', 'sSsccsss', 'ssscCSss', 'sSssssss'],
    redstoneerz: ['sssSssss', 'sxxssSss', 'sxXsssxs', 'sssSssxX', 'ssssssss', 'sSsxxsss', 'sssxXSss', 'sSssssss']
  };
  for (const [t, rows] of Object.entries(TOOL)) {
    for (const [m, c] of Object.entries(MAT)) SP[`${t}:${m}`] = rows.map(r => r.replace(/m/g, c.m).replace(/M/g, c.M));
  }
  I.SPRITES = SP;

  const NAMES = {
    stamm: 'Holzstamm', brett: 'Bretter', stock: 'Stock', werkbank: 'Werkbank', kohle: 'Kohle', holzkohle: 'Holzkohle',
    fackel: 'Fackel', rsfackel: 'Redstone-Fackel', bruchstein: 'Bruchstein', stein: 'Stein', ofen: 'Ofen', truhe: 'Truhe',
    eisen: 'Eisenbarren', gold: 'Goldbarren', netheritbarren: 'Netherit-Barren', roheisen: 'Roheisen', nugget: 'Eisennugget',
    diamant: 'Diamant', smaragd: 'Smaragd', redstone: 'Redstone-Staub', faden: 'Faden', wolle: 'Wolle', wolle_rot: 'Rote Wolle',
    farbe_rot: 'Rote Farbe', mohn: 'Mohnblume', weizen: 'Weizen', samen: 'Samen', brot: 'Brot', karotte: 'Karotte',
    kartoffel: 'Kartoffel', ofenkartoffel: 'Ofenkartoffel', zuckerrohr: 'Zuckerrohr', kuerbis: 'Kürbis', melone: 'Melone',
    apfel: 'Apfel', ei: 'Ei', milch: 'Milcheimer', eimer: 'Eimer', wassereimer: 'Wassereimer', knochen: 'Knochen',
    knochenmehl: 'Knochenmehl', heu: 'Heuballen', sand: 'Sand', kies: 'Kies', glas: 'Glas', glowstone: 'Leuchtstein',
    lampe: 'Redstone-Lampe', laterne: 'Laterne', obsidian: 'Obsidian', feuerstein: 'Feuerstein', feuerzeug: 'Feuerzeug',
    schere: 'Schere', leiter: 'Leiter', zaun: 'Zaun', tor: 'Zauntor', tuer: 'Holztür', eisentuer: 'Eisentür',
    falltuer: 'Falltür', bett: 'Bett', schild: 'Schild', hebel: 'Hebel', knopf: 'Knopf', druckplatte: 'Druckplatte',
    kolben: 'Kolben', klebkolben: 'Klebriger Kolben', schleim: 'Schleimball', verstaerker: 'Verstärker',
    beobachter: 'Beobachter', sensor: 'Tageslichtsensor', trichter: 'Trichter', stufe: 'Stufe', treppe: 'Treppe',
    komposter: 'Komposter', boot: 'Boot', bogen: 'Bogen', angel: 'Angel', vorlage: 'Schmiedevorlage', erde: 'Erde',
    laub: 'Laub', setzling: 'Setzling', lava: 'Lava', wasser: 'Wasser', kuh: 'Kuh', schwein: 'Schwein', schaf: 'Schaf',
    huhn: 'Huhn', du: 'Du', kohleerz: 'Kohleerz', eisenerz: 'Eisenerz', golderz: 'Golderz', diamanterz: 'Diamanterz',
    redstoneerz: 'Redstone-Erz'
  };
  I.name = id => {
    if (NAMES[id]) return NAMES[id];
    const [t, m] = id.split(':');
    if (TOOLNAME[t] && MAT[m]) return `${MAT[m].name}-${TOOLNAME[t]}`;
    throw new Error('Unbekannter Gegenstand: ' + id);
  };
  const PLURAL = {
    brett: 'Bretter', stock: 'Stöcke', fackel: 'Fackeln', tuer: 'Holztüren', eisentuer: 'Eisentüren', falltuer: 'Falltüren',
    leiter: 'Leitern', zaun: 'Zäune', treppe: 'Treppen', stufe: 'Stufen', nugget: 'Eisennuggets', knochenmehl: 'Knochenmehl'
  };
  I.plural = (id, n) => (n > 1 && PLURAL[id]) || I.name(id);
  I.has = id => !!SP[id];
  I.rows = id => { if (!SP[id]) throw new Error('Unbekannter Gegenstand: ' + id); return SP[id]; };
  I.icon = (id, cls) => W.pixel(I.rows(id), 'icon item ' + (cls || ''));
})(typeof window !== 'undefined' ? window : globalThis);
