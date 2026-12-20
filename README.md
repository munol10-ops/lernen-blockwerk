# Blockwerk – Lernabenteuer für Klasse 2 und 4

Eine kleine Lern-Web-App im Block- und Pixel-Look: Kinder lösen Mathe- und Englisch-Aufgaben,
sammeln dafür Rohstoffe und bauen damit Schritt für Schritt ihre eigene Basis. Die Gebiete
Wiese → Wald → Höhle → Feuerland werden nacheinander freigeschaltet.

Reines HTML, CSS und JavaScript – kein Framework, kein Build-Schritt für die App, kein Server,
keine Konten, kein Tracking. Alle Grafiken sind selbst mit SVG gezeichnet.

## Inhalte (orientiert am Kerncurriculum Hessen)

Etwa 75 % Mathe und 25 % Englisch (jeder vierte Themenblock einer Runde ist Englisch).
Alle Mathe-Aufgaben werden mit Zufallszahlen erzeugt, jedes Thema hat 5 Schwierigkeitsstufen.
Jede Stufe hat mehrere Aufgabenformen (zum Beispiel Zahlenmauer, Uhr-Bilder zur Auswahl, Überschlag,
„Stimmt das?“, Ziffernkarten, Schätzen), die abwechselnd drankommen.
Viele Aufgaben haben ein Bild: Zahlenstrahl, Mauern und Böden zum Abzählen (Malnehmen, Fläche),
Werkbank- und Ofen-Rezepte, Säulendiagramme mit Erzen und passende Symbole zu den Sachaufgaben.

| | Klasse 2 | Klasse 4 |
|---|---|---|
| Mathe | Zahlen bis 100, Plus und Minus mit Zehnerübergang, Einmaleins, Uhrzeit, Geld (€/ct), Längen (cm/m), Sachaufgaben | Zahlen bis 1 000 000, schriftlich addieren, subtrahieren, multiplizieren und dividieren, Größen (Gewicht, Zeit, Längen), Fläche und Umfang, Sachaufgaben |
| Englisch | Farben, Zahlen 1–10, Tiere, Begrüßung, Bauen (Pixelbilder), Essen | Zahlen bis 100, Tiere, Essen, Kleidung, Körper, Wochentage und Monate, Sätze mit „I like …“, „I have …“, „Can I …?“, Bauen und Werkzeug (Pixelbilder), Schule |

## So funktioniert eine Runde

- Jede Runde ist ein **Bauprojekt**: Erste Hütte, Baumhaus, Brücke, Weizenfarm, Redstone-Tür, Leuchtturm,
  Tierstall oder Netherportal. Jedes Projekt hat 6 Bauschritte mit Bauplänen (von oben, von vorne,
  Ebene für Ebene), Werkbank-Rezepten im 3·3-Raster, Ofen-Rezepten und Materiallisten.
- Nach je 2 Aufgaben kommt eine Bau-Karte: abwechselnd der nächste Bauschritt und ein Profi-Tipp.
  Ist ein Projekt fertig, gibt es Bonus-Rohstoffe und es erscheint in der Basis unter „Meine Bauprojekte“.
  Ein angefangenes Projekt geht in der nächsten Runde beim nächsten Schritt weiter.
- Profi-Tipps (97 Stück in 6 Bereichen: Bauen, Werkbank, Redstone, Farmen, Überleben, Werkzeuge)
  werden im **Tipp-Buch** gesammelt und können dort jederzeit wieder angesehen werden.
- Die erste Mathe-Runde jedes Blocks sind Sachaufgaben – meist passend zum gewählten Projekt
  (z. B. Bretter für die Plattform, Zäune fürs Gehege, Obsidian für den Rahmen).
- Aufgaben wiederholen sich kaum: Jedes Thema merkt sich die letzten 40 Aufgaben, und Textvorlagen,
  Wörter und Sätze kommen aus einem Zufallsbeutel (jede einmal, bevor sich eine wiederholt).
  Absichtlich wiederholt werden nur falsch gelöste Aufgaben.
- Eine Runde dauert etwa 10 Minuten und endet nach der laufenden Aufgabe mit einer Erfolgsmeldung.
- Vor jedem neuen Thema gibt es eine kurze Erklärung (höchstens 2 Sätze und ein Beispiel).
- Nach 3 richtigen Antworten in Folge steigt die Stufe des Themas. Bei einem Fehler gibt es einen Tipp,
  die Lösung und danach eine leichtere Aufgabe; die falsch gelöste Aufgabe kommt später noch einmal.
- Jede richtige Antwort bringt 1–3 Rohstoffe des aktuellen Gebiets (mehr ab Stufe 3 und bei Serien).
- Englische Wörter haben eine Vorlese-Taste 🔊 (Web Speech API, britisches Englisch).

Der Fortschritt wird je Klasse getrennt im `localStorage` des Browsers gespeichert
(`blockwerk.v1.k2`, `blockwerk.v1.k4`). Es werden keine Namen oder anderen persönlichen Daten erfasst.
Die Eltern-Ansicht (hinter einer Rechenaufgabe) zeigt den Stand je Thema und kann den Fortschritt zurücksetzen.

## Ordner

```
src/              Klartext der App (läuft direkt im Browser: src/index.html öffnen)
  index.html, style.css
  js/core.js      Zufall, Formatierung, Antwortprüfung
  js/visuals.js   Bilder zu Aufgaben (Uhr, Münzen, Lineal, Kästchen, Rechnen untereinander, Zahlenstrahl, Diagramm)
  js/world.js     Gebiete, Rohstoffe, Bauwerke, Pixelgrafiken
  js/items.js     Gegenstände als eigene 8·8-Pixelbilder (Werkzeuge, Blöcke, Redstone, Tiere …)
  js/buildvis.js  Bau-Bilder: Werkbank-Raster, Ofen, Baupläne, Materiallisten, Vergleichsbalken
  js/tips.js      Tipp-Buch (Profi-Tipps mit Bildern)
  js/projects.js  Bauprojekte mit Bauschritten und passenden Sachaufgaben
  js/state.js     Speichern im localStorage
  js/engine.js    Rundenablauf, Schwierigkeit, Wiederholungen, Belohnungen
  js/app.js       Oberfläche
  js/speech.js    Vorlesen
  js/topics/      Aufgaben-Generatoren: math2.js, math4.js, english.js, en2.js, en4.js
                  more2.js, more4.js (weitere Aufgabenformen je Stufe), en-more.js (mehr Wörter, Bau-Englisch)
                  pics.js (Aufgaben mit Bildern: Zahlenstrahl, Mauern, Böden, Rezepte, Diagramme)
tests/check.mjs   Rechnet die erzeugten Aufgaben unabhängig nach
build.sh          Erzeugt docs/ (verschlüsselt, wird nicht eingecheckt)
.github/workflows/pages.yml  Prüft, baut und veröffentlicht automatisch
```

## Testen

```bash
node tests/check.mjs
```

Zeigt je Klasse 20 zufällige Aufgaben mit nachgerechneter Lösung, prüft danach 400 Aufgaben je Thema
und Stufe, die Länge der Erklärungen sowie Schwierigkeitsanpassung, Wiederholung und Fächermischung.
Außerdem: alle Sachaufgaben der Bauprojekte, alle Bau-Bilder und Tipps, den Ablauf „Bau-Karte nach je
2 Aufgaben“ bis zum fertigen Projekt sowie Zufallsbeutel und Wiederholungssperre.
Auswahl-Aufgaben (größte Zahl, Überschlag, „Stimmt das?“, Merkwissen, Schätzen …) werden mit eigenen
Tabellen und Rechnungen geprüft, Englisch-Wortlisten auf doppelte Wörter.
Benötigt nur Node.js (getestet mit Version 22).

## Veröffentlichen mit Passwortschutz

GitHub Pages hat keinen eigenen Passwortschutz. `build.sh` packt deshalb die App in eine einzige
HTML-Datei und verschlüsselt sie mit [StatiCrypt](https://github.com/robinmoisson/staticrypt)
(über `npx`, Version fest in `build.sh`) nach `docs/`. Ohne Passwort zeigt die Seite nur das Eingabefeld.

**Automatisch:** Bei jeder Änderung auf `main` prüft der Workflow `.github/workflows/pages.yml` die
Aufgaben (`node tests/check.mjs`), führt `build.sh` aus und veröffentlicht das Ergebnis. Das Passwort
kommt aus dem Repository-Secret `STATICRYPT_PASSWORD` (*Settings → Secrets and variables → Actions*).
Fehlt es, bricht der Workflow ab und veröffentlicht nichts. Unter *Settings → Pages* muss als Quelle
„GitHub Actions“ eingestellt sein. Neu veröffentlichen ohne Änderung: *Actions → „Seite veröffentlichen“
→ Run workflow*.

**Passwort ändern:** Secret überschreiben und den Workflow einmal starten.

**Lokal ausprobieren:** `./build.sh` fragt das Passwort verdeckt ab (oder liest `STATICRYPT_PASSWORD`)
und schreibt nach `docs/`. Der Ordner wird nicht eingecheckt.

Das Passwort steht nirgends im Repository. `.staticrypt.json` enthält nur den zufälligen Salt
(kein Geheimnis); bleibt er gleich, funktioniert „Auf diesem Gerät merken“ auch nach einem neuen Build.

**Wichtig:** Das Repository ist öffentlich. Der Quelltext in `src/` ist damit für alle lesbar –
das Passwort schützt nur die veröffentlichte Seite.
