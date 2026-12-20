/* Blockwerk – Tipp-Buch: Bau- und Spieltipps mit Bildern, in eigenen Worten */
(function (g) {
  'use strict';
  const BW = g.BW, V = BW.bv;

  BW.tipCats = [
    { id: 'bauen', name: 'Bauen', icon: 'brett' },
    { id: 'crafting', name: 'Werkbank', icon: 'werkbank' },
    { id: 'redstone', name: 'Redstone', icon: 'redstone' },
    { id: 'farmen', name: 'Farmen', icon: 'weizen' },
    { id: 'ueberleben', name: 'Überleben', icon: 'schild' },
    { id: 'werkzeuge', name: 'Werkzeuge', icon: 'spitzhacke:eisen' }
  ];

  const T = [];
  const tip = (id, cat, t, x, v) => T.push({ id, cat, t, x, v });
  const c = V.craft, p = V.plan;

  // ---------- Bauen ----------
  tip('b-ungerade', 'bauen', 'Ungerade Breite', 'Baue Häuser 5, 7 oder 9 Blöcke breit. Dann sitzt die Tür genau in der Mitte.',
    () => p(['BbbbbbB', 'BqbTbqB', 'BbbTbbB', 'ggggggg'], { side: true, cap: '3 links + Tür + 3 rechts = 7' }));
  tip('b-ecken', 'bauen', 'Ecken betonen', 'Setze an jede Ecke einen Holzstamm als Säule. Die Wand dazwischen machst du aus Brettern – so sieht es gleich wie ein echtes Haus aus.',
    () => p(['BbbbB', 'bbbbb', 'BbbbB'], { side: true, maxW: 220 }));
  tip('b-dach', 'bauen', 'Dach mit Überstand', 'Lass das Dach an jeder Seite 1 Block über die Wand ragen. Das wirft Schatten und sieht viel gemütlicher aus.',
    () => p(['..ebE..', '.ebbbE.', 'ebbbbbE', '.BbbbB.', '.BbTbB.'], { side: true }));
  tip('b-mischen', 'bauen', 'Materialien mischen', 'Unten Stein, oben Holz: Ein Haus aus zwei Materialien sieht stabil und schön aus.',
    () => p(['.ebbbE.', '.bbqbb.', '.SSSSS.', '.SSTSS.', 'ggggggg'], { side: true }));
  tip('b-glas', 'bauen', 'Fenster', 'Glas machst du im Ofen aus Sand. Große Fenster machen dein Haus hell – auch das hält Monster fern.',
    () => V.smelt('sand', 'glas'));
  tip('b-laeden', 'bauen', 'Fensterläden', 'Setze Falltüren neben die Fenster. Aufgeklappt sehen sie aus wie Fensterläden.',
    () => c(['bbb', 'bbb', '...'], { b: 'brett' }, 'falltuer', 2));
  tip('b-stufen', 'bauen', 'Stufen für Wege', 'Stufen sind halbe Blöcke. Damit baust du flache Wege und Treppen, die man ohne Springen hochläuft.',
    () => p(['.....pb', '...pbbb', '.pbbbbb', 'ggggggg'], { side: true, maxW: 260 }));
  tip('b-sessel', 'bauen', 'Möbel aus Treppen', 'Eine Treppe wird zum Sessel, wenn du links und rechts Falltüren oder Schilder anbringst. Zwei Stufen sind ein Tisch.',
    () => V.row([['treppe', 'Sessel'], ['stufe', 'Tisch'], ['falltuer', 'Lehne']]));
  tip('b-kaestchen', 'bauen', 'Erst planen', 'Zeichne dein Haus auf Kästchenpapier: 1 Kästchen = 1 Block. So weißt du vorher, wie viele Blöcke du brauchst.',
    () => p(['BbbbbB', 'b....b', 'b.YC.b', 'b....b', 'BbbTbB'], { cap: '6 breit, 5 tief' }));
  tip('b-reihenfolge', 'bauen', 'Reihenfolge', 'Baue zuerst den Boden, dann die Ecken, dann die Wände dazwischen und zum Schluss das Dach.',
    () => V.layers([['1. Boden', ['bbbbb', 'bbbbb', 'bbbbb']], ['2. Ecken', ['B...B', '.....', 'B...B']], ['3. Wände', ['BbbbB', 'b...b', 'BbTbB']]]));
  tip('b-symmetrie', 'bauen', 'Symmetrie', 'Baue links und rechts gleich, wie in einem Spiegel. Das sieht ordentlich und schön aus.',
    () => p(['..ebE..', '.ebbbE.', '.bqbqb.', '.bbTbb.'], { side: true, cap: 'Die Mitte ist die Spiegelachse' }));
  tip('b-licht', 'bauen', 'Licht drinnen', 'In dunklen Räumen können Monster auftauchen – auch in deinem Haus. Fackeln oder Laternen drinnen verhindern das.',
    () => p(['BbbbbB', 'bF..Fb', 'b....b', 'bF..Fb', 'BbbTbB']));
  tip('b-brunnen', 'bauen', 'Brunnen', 'Ein Brunnen ist schnell gebaut: Stein im Quadrat, Wasser in die Mitte, Zaun und Dach obendrauf.',
    () => p(['SSSS', 'SwwS', 'SwwS', 'SSSS'], { maxW: 180, cap: '2 · 2 = 4 Wasser' }));
  tip('b-garten', 'bauen', 'Garten', 'Ein Weg aus Kies, Blumen am Rand und ein niedriger Zaun machen jede Basis gemütlich.',
    () => p(['zzzzzzz', 'zjgQgjz', 'zgQQQgz', 'zjgQgjz', 'zzzZzzz']));
  tip('b-tiefe', 'bauen', 'Nicht flach bauen', 'Setze einzelne Blöcke einen Schritt nach vorne, zum Beispiel Säulen oder Fensterbänke. Dann wirkt das Haus nicht wie eine Kiste.',
    () => p(['BbbbbbbB', 'BbqbbqbB', 'BppbbppB'], { side: true, cap: 'Stufen unter den Fenstern als Fensterbank' }));

  tip('b-meter', 'bauen', 'Wie groß ist ein Block?', 'Ein Block ist so groß wie ein Würfel mit 1 m Kantenlänge. Ein Turm aus 10 Blöcken ist also 10 m hoch.',
    () => p(['.s.', '.s.', '.s.', '.s.', '@s.', 'ggg'], { side: true, maxW: 150, cap: '5 Blöcke = 5 m' }));

  // ---------- Werkbank ----------
  tip('c-bretter', 'crafting', 'Bretter', 'Aus 1 Holzstamm werden 4 Bretter. Bretter brauchst du für fast alles.',
    () => c(['...', '.s.', '...'], { s: 'stamm' }, 'brett', 4));
  tip('c-stoecke', 'crafting', 'Stöcke', 'Aus 2 Brettern übereinander werden 4 Stöcke. Stöcke sind die Griffe für Werkzeuge.',
    () => c(['.b.', '.b.', '...'], { b: 'brett' }, 'stock', 4));
  tip('c-werkbank', 'crafting', 'Werkbank', 'Lege 4 Bretter als Quadrat. Die Werkbank hat 3 · 3 = 9 Felder für große Rezepte.',
    () => c(['bb.', 'bb.', '...'], { b: 'brett' }, 'werkbank', 1));
  tip('c-fackel', 'crafting', 'Fackeln', 'Kohle auf einen Stock gibt 4 Fackeln. Statt Kohle geht auch Holzkohle.',
    () => c(['.k.', '.s.', '...'], { k: 'kohle', s: 'stock' }, 'fackel', 4));
  tip('c-truhe', 'crafting', 'Truhe', 'Lege 8 Bretter im Kreis, die Mitte bleibt frei. Eine Truhe hat 3 · 9 = 27 Fächer.',
    () => c(['bbb', 'b.b', 'bbb'], { b: 'brett' }, 'truhe', 1));
  tip('c-doppeltruhe', 'crafting', 'Doppeltruhe', 'Stellst du zwei Truhen nebeneinander, wird daraus eine große Truhe mit 54 Fächern.',
    () => p(['CC'], { maxW: 120, cap: '27 + 27 = 54 Fächer' }));
  tip('c-ofen', 'crafting', 'Ofen', 'Lege 8 Bruchsteine im Kreis. Im Ofen schmilzt du Erz und brätst Essen.',
    () => c(['sss', 's.s', 'sss'], { s: 'bruchstein' }, 'ofen', 1));
  tip('c-bett', 'crafting', 'Bett', '3 Wolle oben, 3 Bretter darunter. Wolle bekommst du von Schafen.',
    () => c(['www', 'bbb', '...'], { w: 'wolle', b: 'brett' }, 'bett', 1));
  tip('c-tuer', 'crafting', 'Tür', '6 Bretter in zwei Spalten ergeben 3 Türen. Auf der schweren Stufe können Zombies Holztüren aufbrechen.',
    () => c(['bb.', 'bb.', 'bb.'], { b: 'brett' }, 'tuer', 3));
  tip('c-leiter', 'crafting', 'Leiter', '7 Stöcke in H-Form ergeben 3 Leitern. Leitern klettern auch an Wänden hoch.',
    () => c(['s.s', 'sss', 's.s'], { s: 'stock' }, 'leiter', 3));
  tip('c-boot', 'crafting', 'Boot', '5 Bretter in U-Form ergeben ein Boot. Damit bist du auf dem Wasser viel schneller als schwimmend.',
    () => c(['...', 'b.b', 'bbb'], { b: 'brett' }, 'boot', 1));
  tip('c-treppe', 'crafting', 'Treppen', '6 Bretter als Treppe gelegt ergeben 4 Treppen-Blöcke.',
    () => c(['b..', 'bb.', 'bbb'], { b: 'brett' }, 'treppe', 4));
  tip('c-stufe', 'crafting', 'Stufen', '3 Bretter in einer Reihe ergeben 6 Stufen. Das geht auch mit Stein.',
    () => c(['...', '...', 'bbb'], { b: 'brett' }, 'stufe', 6));
  tip('c-eimer', 'crafting', 'Eimer', '3 Eisenbarren in V-Form ergeben einen Eimer. Damit trägst du Wasser, Lava oder Milch.',
    () => c(['...', 'e.e', '.e.'], { e: 'eisen' }, 'eimer', 1));
  tip('c-schild', 'crafting', 'Schild', '6 Bretter und 1 Eisenbarren oben in der Mitte ergeben einen Schild.',
    () => c(['beb', 'bbb', '.b.'], { b: 'brett', e: 'eisen' }, 'schild', 1));
  tip('c-laterne', 'crafting', 'Laterne', '8 Eisennuggets um eine Fackel herum ergeben eine Laterne. Sie leuchtet heller als eine Fackel.',
    () => c(['nnn', 'nfn', 'nnn'], { n: 'nugget', f: 'fackel' }, 'laterne', 1));
  tip('c-holzkohle', 'crafting', 'Holzkohle', 'Keine Kohle gefunden? Leg einen Holzstamm in den Ofen – heraus kommt Holzkohle.',
    () => V.smelt('stamm', 'holzkohle', 'brett'));
  tip('c-schmelzen', 'crafting', 'Erz schmelzen', 'Roheisen wird im Ofen zu Eisenbarren. 1 Kohle reicht für 8 Gegenstände.',
    () => V.smelt('roheisen', 'eisen'));
  tip('c-stein', 'crafting', 'Glatter Stein', 'Bruchstein im Ofen wird zu glattem Stein. Daraus baust du zum Beispiel Knöpfe.',
    () => V.smelt('bruchstein', 'stein'));
  tip('c-stapel', 'crafting', 'Stapel', 'Die meisten Dinge kannst du bis 64 Stück stapeln. 64 ist 2 · 32 oder 4 · 16 oder 8 · 8.',
    () => V.mats([['bruchstein', 64], ['brett', 64], ['fackel', 64]], 'Volle Stapel'));
  tip('c-rezeptbuch', 'crafting', 'Rezeptbuch', 'Neben dem Werkbank-Raster gibt es ein grünes Buch. Es zeigt dir Rezepte, für die du schon Zutaten hast.',
    () => V.row([['werkbank', 'Werkbank öffnen'], ['brett', 'Zutaten haben'], ['truhe', 'Rezept antippen']]));

  // ---------- Redstone ----------
  tip('r-strom', 'redstone', 'Redstone ist wie Strom', 'Redstone-Staub ist wie ein Kabel. Er leitet ein Signal vom Hebel zur Lampe.',
    () => p(['Hrrrr', '....r', '....R'], { maxW: 220 }));
  tip('r-15', 'redstone', '15 Blöcke weit', 'Ein Signal wird mit jedem Block schwächer. Nach 15 Blöcken ist es weg.',
    () => V.bars([['redstone', '1. Block', 15], ['redstone', '6. Block', 10], ['redstone', '11. Block', 5], ['redstone', '15. Block', 1]], '', 'So stark ist das Signal'));
  tip('r-verstaerker', 'redstone', 'Verstärker', 'Ein Verstärker macht das Signal wieder voll stark. Es läuft nur in eine Richtung hindurch.',
    () => c(['...', 'jrj', 'ttt'], { j: 'rsfackel', r: 'redstone', t: 'stein' }, 'verstaerker', 1));
  tip('r-hebel', 'redstone', 'Hebel oder Knopf?', 'Ein Hebel bleibt an, bis du ihn umlegst. Ein Knopf schaltet nur kurz ein.',
    () => V.row([['hebel', 'bleibt an'], ['knopf', 'nur kurz']]));
  tip('r-platte', 'redstone', 'Druckplatten', 'Eine Druckplatte schaltet, wenn jemand drauftritt. Holzplatten reagieren auch auf Gegenstände, Steinplatten nur auf Spieler und Tiere.',
    () => c(['...', 'tt.', '...'], { t: 'stein' }, 'druckplatte', 1));
  tip('r-fackel', 'redstone', 'Redstone-Fackel', 'Eine Redstone-Fackel ist immer an. Bekommt ihr Block Strom, geht sie aus – so drehst du ein Signal um.',
    () => c(['.r.', '.s.', '...'], { r: 'redstone', s: 'stock' }, 'rsfackel', 1));
  tip('r-lampe', 'redstone', 'Redstone-Lampe', '4 Redstone um einen Leuchtstein ergeben eine Lampe. Sie leuchtet nur, wenn Strom kommt.',
    () => c(['.r.', 'rgr', '.r.'], { r: 'redstone', g: 'glowstone' }, 'lampe', 1));
  tip('r-kolben', 'redstone', 'Kolben', 'Ein Kolben schiebt Blöcke weg, bis zu 12 Stück auf einmal.',
    () => c(['bbb', 'cec', 'crc'], { b: 'brett', c: 'bruchstein', e: 'eisen', r: 'redstone' }, 'kolben', 1));
  tip('r-kleb', 'redstone', 'Klebriger Kolben', 'Mit einem Schleimball wird der Kolben klebrig. Er zieht den Block wieder zurück – perfekt für geheime Türen.',
    () => c(['...', '.s.', '.k.'], { s: 'schleim', k: 'kolben' }, 'klebkolben', 1));
  tip('r-obsidian', 'redstone', 'Unverschiebbar', 'Obsidian und Grundgestein kann kein Kolben bewegen. Damit baust du feste Wände für deine Maschinen.',
    () => p(['XmQ'], { maxW: 150, cap: 'Der Kolben stößt gegen Obsidian – nichts bewegt sich' }));
  tip('r-sensor', 'redstone', 'Tageslichtsensor', 'Er misst die Helligkeit. Tippst du ihn an, schaltet er in den Nachtmodus und macht Lampen nachts an.',
    () => p(['M', 'R'], { side: true, maxW: 80 }));
  tip('r-trichter', 'redstone', 'Trichter', 'Ein Trichter sammelt Gegenstände ein und schiebt sie in eine Truhe darunter.',
    () => c(['e.e', 'ete', '.e.'], { e: 'eisen', t: 'truhe' }, 'trichter', 1));
  tip('r-beobachter', 'redstone', 'Beobachter', 'Ein Beobachter sendet ein kurzes Signal, wenn sich vor ihm ein Block verändert – zum Beispiel, wenn eine Pflanze wächst.',
    () => p(['yo', 'yX'], { side: true, maxW: 120 }));
  tip('r-tueren', 'redstone', 'Türen mit Strom', 'Alle Türen gehen auf, wenn Redstone-Strom kommt. Eisentüren gehen sogar nur so auf.',
    () => p(['Krrr', '...I'], { maxW: 200 }));
  tip('r-takt', 'redstone', 'Verzögerung', 'Tippst du einen Verstärker an, wartet er länger, bevor er das Signal weitergibt – 1 bis 4 Stufen.',
    () => p(['HrVrVrR'], { maxW: 300, cap: 'Jeder Verstärker bremst ein bisschen' }));

  // ---------- Farmen ----------
  tip('f-wasser', 'farmen', 'Wasser für den Acker', 'Wasser hält Ackerboden bis zu 4 Blöcke weit feucht. Ein Wasserblock in der Mitte reicht für 9 · 9 Felder.',
    () => p(['fffffffff', 'fffffffff', 'fffffffff', 'fffffffff', 'ffffwffff', 'fffffffff', 'fffffffff', 'fffffffff', 'fffffffff'], { maxW: 240 }));
  tip('f-springen', 'farmen', 'Nicht springen!', 'Springst du auf Ackerboden herum, wird er wieder zu Erde. Geh lieber langsam über dein Feld.',
    () => V.pairs([['du', 'erde', 'Springen macht den Acker kaputt']]));
  tip('f-knochenmehl', 'farmen', 'Knochenmehl', 'Aus 1 Knochen werden 3 Knochenmehl. Damit wachsen Pflanzen sofort ein Stück.',
    () => c(['...', '.k.', '...'], { k: 'knochen' }, 'knochenmehl', 3));
  tip('f-zuckerrohr', 'farmen', 'Zuckerrohr', 'Zuckerrohr wächst nur direkt neben Wasser. Es wird bis zu 3 Blöcke hoch.',
    () => p(['.y.', '.y.', 'wyw', 'ggg'], { side: true, maxW: 150 }));
  tip('f-kuerbis', 'farmen', 'Kürbis und Melone', 'Kürbisse und Melonen wachsen neben ihrem Stängel. Lass dort einen Block frei.',
    () => V.row([['kuerbis', 'Kürbis'], ['melone', 'Melone']], 'Neben jedem Stängel ein freies Feld'));
  tip('f-ei', 'farmen', 'Eier', 'Hühner legen Eier. Wirfst du ein Ei, schlüpft manchmal ein Küken.',
    () => V.pairs([['huhn', 'ei'], ['ei', 'huhn', 'manchmal']]));
  tip('f-brot', 'farmen', 'Brot', 'Aus 3 Weizen in einer Reihe wird 1 Brot.',
    () => c(['...', 'www', '...'], { w: 'weizen' }, 'brot', 1));
  tip('f-kartoffel', 'farmen', 'Kartoffeln und Karotten', 'Kartoffeln und Karotten pflanzt du direkt ein – ohne Samen. Gebacken macht eine Kartoffel viel satter.',
    () => V.smelt('kartoffel', 'ofenkartoffel'));
  tip('f-licht', 'farmen', 'Licht zum Wachsen', 'Pflanzen brauchen Licht. Unter der Erde oder nachts helfen Fackeln.',
    () => p(['FWWWF', 'WWWWW', 'WWwWW', 'WWWWW', 'FWWWF'], { maxW: 200 }));
  tip('f-heu', 'farmen', 'Heuballen', 'Aus 9 Weizen wird 1 Heuballen. So passt viel mehr in die Truhe.',
    () => c(['www', 'www', 'www'], { w: 'weizen' }, 'heu', 1));
  tip('f-komposter', 'farmen', 'Komposter', 'Im Komposter werden Pflanzenreste zu Knochenmehl. Gebaut wird er aus 7 Holzstufen.',
    () => c(['p.p', 'p.p', 'ppp'], { p: 'stufe' }, 'komposter', 1));
  tip('f-milch', 'farmen', 'Milch', 'Mit einem leeren Eimer melkst du eine Kuh. Milch hilft, wenn du vergiftet bist.',
    () => V.pairs([[['eimer', 'kuh'], 'milch']]));
  tip('f-faerben', 'farmen', 'Bunte Schafe', 'Färbst du ein Schaf, gibt es danach immer Wolle in dieser Farbe.',
    () => V.pairs([[['farbe_rot', 'schaf'], 'wolle_rot', 'bleibt rot']]));
  tip('f-futter', 'farmen', 'Lieblingsfutter', 'Kühe und Schafe mögen Weizen, Schweine Karotten, Hühner Samen.',
    () => V.pairs([['weizen', ['kuh', 'schaf']], ['karotte', 'schwein'], ['samen', 'huhn']]));
  tip('f-baum', 'farmen', 'Baumfarm', 'Pflanze Setzlinge mit Abstand. Dann haben die Bäume Platz und du hast immer Holz.',
    () => p(['j.j.j', '.....', 'j.j.j', '.....', 'j.j.j'], { maxW: 200, cap: 'Immer 1 Feld Abstand' }));

  // ---------- Überleben ----------
  tip('u-nacht', 'ueberleben', 'Die erste Nacht', 'Monster kommen im Dunkeln. Bau dir vor der ersten Nacht schnell eine kleine Hütte oder grab dich in einen Berg ein.',
    () => p(['sssss', 'sF@ss', 'sssss'], { side: true, maxW: 220, cap: 'Notfall-Höhle mit Fackel' }));
  tip('u-runter', 'ueberleben', 'Nie gerade nach unten', 'Grab nie direkt unter dir nach unten. Du könntest in eine Höhle oder in Lava fallen.',
    () => p(['.@.', 'ddd', 'sxs', 'sss', '...', 'aaa'], { side: true, maxW: 150 }));
  tip('u-hoch', 'ueberleben', 'Nie gerade nach oben', 'Grab nie direkt über dir. Kies und Sand können herunterfallen.',
    () => p(['QQQ', 'sQs', 's.s', 's@s'], { side: true, maxW: 150 }));
  tip('u-weg', 'ueberleben', 'Weg markieren', 'Häng in Höhlen Fackeln immer auf die rechte Seite. Auf dem Rückweg sind sie dann links – so findest du hinaus.',
    () => p(['sssssss', '@......', 'sFssFss'], { maxW: 260, cap: 'Fackeln rechts vom Weg' }));
  tip('u-bett', 'ueberleben', 'Bett = Startpunkt', 'Schläfst du in einem Bett, startest du dort wieder, wenn etwas schiefgeht. Und die Nacht ist schneller vorbei.',
    () => V.row([['bett', 'Startpunkt']]));
  tip('u-essen', 'ueberleben', 'Satt werden', 'Gebratenes Essen macht viel satter als rohes. Mit voller Hungerleiste heilst du dich langsam von selbst.',
    () => V.row([['brot', 'Brot'], ['ofenkartoffel', 'Ofenkartoffel'], ['apfel', 'Apfel']]));
  tip('u-creeper', 'ueberleben', 'Creeper', 'Ein Creeper schleicht sich leise an und explodiert. Hörst du ein Zischen, lauf schnell weg!',
    () => V.row([['du', 'schnell weg!'], ['schild', 'Schild hoch']]));
  tip('u-sonne', 'ueberleben', 'Sonne hilft', 'Zombies und Skelette fangen in der Sonne Feuer. Morgens wird es draußen also sicherer.',
    () => V.row([['fackel', 'Nacht: gefährlich'], ['glowstone', 'Tag: sicherer']]));
  tip('u-enderman', 'ueberleben', 'Große dunkle Wesen', 'Endermen werden wütend, wenn du ihnen in die Augen schaust. Ein Kürbis auf dem Kopf schützt dich.',
    () => V.row([['kuerbis', 'Kürbis aufsetzen']]));
  tip('u-spinne', 'ueberleben', 'Spinnen', 'Spinnen sind am Tag im Hellen meist friedlich. Nachts greifen sie an und klettern Wände hoch.',
    () => V.row([['faden', 'Spinnen lassen Faden fallen']]));
  tip('u-wasser', 'ueberleben', 'Wassereimer', 'Wasser löscht Feuer an dir. Landest du im Wasser, tut ein Sturz nicht weh.',
    () => V.row([['wassereimer', 'immer dabei']]));
  tip('u-schild', 'ueberleben', 'Schild', 'Halte den Schild hoch – dann prallen Pfeile und Schläge ab.',
    () => c(['beb', 'bbb', '.b.'], { b: 'brett', e: 'eisen' }, 'schild', 1));
  tip('u-fallen', 'ueberleben', 'Fallen tut weh', 'Ab 4 Blöcken Höhe tut ein Sturz weh. Baue lieber Treppen oder Leitern.',
    () => p(['@..', 'l..', 'l..', 'l..', 'ggg'], { side: true, maxW: 150 }));
  tip('u-hoehle', 'ueberleben', 'Höhlen hell machen', 'Monster tauchen nur im Dunkeln auf. Mach eine Höhle mit Fackeln hell, dann bleibt sie sicher.',
    () => p(['ssssss', 's.F..s', 's....s', 'ss..Fs', 'ssssss'], { side: true, maxW: 240 }));
  tip('u-lava', 'ueberleben', 'Lava', 'Lava leuchtet orange und ist sehr heiß. Halte Abstand und hab einen Wassereimer dabei.',
    () => p(['ss..ss', 'saaaas', 'ssssss'], { side: true, maxW: 220 }));

  // ---------- Werkzeuge ----------
  tip('w-stufen', 'werkzeuge', 'Werkzeug-Stufen', 'Holz, Stein, Eisen, Diamant, Netherit: Je besser das Material, desto schneller und länger arbeitet das Werkzeug.',
    () => V.row([['spitzhacke:holz', 'Holz'], ['spitzhacke:stein', 'Stein'], ['spitzhacke:eisen', 'Eisen'], ['spitzhacke:diamant', 'Diamant'], ['spitzhacke:netherit', 'Netherit']]));
  tip('w-wofuer', 'werkzeuge', 'Welches Werkzeug?', 'Spitzhacke für Stein und Erz, Axt für Holz, Schaufel für Erde, Sand und Kies.',
    () => V.pairs([['spitzhacke:stein', 'bruchstein'], ['axt:stein', 'stamm'], ['schaufel:stein', 'sand']]));
  tip('w-spitzhacke', 'werkzeuge', 'Spitzhacke', '3 Stück Material oben in eine Reihe, 2 Stöcke darunter als Griff.',
    () => c(['sss', '.k.', '.k.'], { s: 'bruchstein', k: 'stock' }, 'spitzhacke:stein', 1));
  tip('w-axt', 'werkzeuge', 'Axt', '3 Stück Material als Ecke, 2 Stöcke als Griff. Mit der Axt fällst du Bäume viel schneller.',
    () => c(['ee.', 'es.', '.s.'], { e: 'eisen', s: 'stock' }, 'axt:eisen', 1));
  tip('w-schaufel', 'werkzeuge', 'Schaufel', '1 Stück Material oben, 2 Stöcke darunter. Damit gräbst du Erde, Sand und Kies.',
    () => c(['.e.', '.s.', '.s.'], { e: 'eisen', s: 'stock' }, 'schaufel:eisen', 1));
  tip('w-schwert', 'werkzeuge', 'Schwert', '2 Stück Material übereinander, 1 Stock darunter.',
    () => c(['.d.', '.d.', '.s.'], { d: 'diamant', s: 'stock' }, 'schwert:diamant', 1));
  tip('w-haltbar', 'werkzeuge', 'Wie lange hält es?', 'Ein Werkzeug geht nach einer bestimmten Zahl von Einsätzen kaputt. Diamant hält am längsten, Gold am kürzesten.',
    () => V.bars([['spitzhacke:gold', 'Gold', 32], ['spitzhacke:holz', 'Holz', 59], ['spitzhacke:stein', 'Stein', 131], ['spitzhacke:eisen', 'Eisen', 250], ['spitzhacke:diamant', 'Diamant', 1561]], 'Mal'));
  tip('w-erz', 'werkzeuge', 'Welche Spitzhacke für welches Erz?', 'Eisenerz braucht mindestens Stein. Gold, Diamant und Redstone brauchen mindestens Eisen.',
    () => V.pairs([['spitzhacke:stein', 'eisenerz'], ['spitzhacke:eisen', ['golderz', 'diamanterz', 'redstoneerz']], ['spitzhacke:diamant', 'obsidian']]));
  tip('w-schere', 'werkzeuge', 'Schere', '2 Eisenbarren schräg ergeben eine Schere. Damit erntest du Wolle und Laub.',
    () => c(['.e.', 'e..', '...'], { e: 'eisen' }, 'schere', 1));
  tip('w-angel', 'werkzeuge', 'Angel', '3 Stöcke schräg und 2 Fäden ergeben eine Angel. Fäden bekommst du von Spinnen.',
    () => c(['..s', '.sf', 's.f'], { s: 'stock', f: 'faden' }, 'angel', 1));
  tip('w-bogen', 'werkzeuge', 'Bogen', '3 Stöcke als Bogen und 3 Fäden als Sehne.',
    () => c(['.sf', 's.f', '.sf'], { s: 'stock', f: 'faden' }, 'bogen', 1));
  tip('w-netherit', 'werkzeuge', 'Netherit', 'Mit einem Netherit-Barren und einer Vorlage machst du am Schmiedetisch aus Diamant-Werkzeug Netherit-Werkzeug. Es verbrennt nicht in Lava.',
    () => V.pairs([[['spitzhacke:diamant', 'netheritbarren', 'vorlage'], 'spitzhacke:netherit']]));
  tip('w-reparieren', 'werkzeuge', 'Reparieren', 'Zwei abgenutzte gleiche Werkzeuge kannst du in der Werkbank zu einem zusammenlegen. Das neue hält wieder länger.',
    () => c(['...', 'pp.', '...'], { p: 'spitzhacke:eisen' }, 'spitzhacke:eisen', 1));
  tip('w-diamant', 'werkzeuge', 'Diamanten finden', 'Diamanten liegen ganz tief unten, kurz über dem dunklen Grundgestein. Nimm Fackeln und eine Eisen-Spitzhacke mit.',
    () => p(['sssss', 'ss7ss', 's7s@s', '#####'], { side: true, maxW: 220 }));
  tip('w-feuerzeug', 'werkzeuge', 'Feuerzeug', '1 Eisenbarren und 1 Feuerstein ergeben ein Feuerzeug. Damit zündest du Portale an.',
    () => c(['e..', '.f.', '...'], { e: 'eisen', f: 'feuerstein' }, 'feuerzeug', 1));

  BW.tips = T;
  BW.tip = id => T.find(x => x.id === id) || null;
})(typeof window !== 'undefined' ? window : globalThis);
