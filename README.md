# Blockwerk – Lernabenteuer für Klasse 2 und 4

Eine kleine Lern-Web-App im Block- und Pixel-Look: Kinder lösen Mathe- und Englisch-Aufgaben,
sammeln dafür Rohstoffe und bauen damit Schritt für Schritt ihre eigene Basis. Die Gebiete
Wiese → Wald → Höhle → Feuerland werden nacheinander freigeschaltet.

Reines HTML, CSS und JavaScript – kein Framework, kein Build-Schritt für die App, kein Server,
keine Konten, kein Tracking. Alle Grafiken sind selbst mit SVG gezeichnet.

## Inhalte (orientiert am Kerncurriculum Hessen)

Etwa 75 % Mathe und 25 % Englisch (jeder vierte Themenblock einer Runde ist Englisch).
Alle Mathe-Aufgaben werden mit Zufallszahlen erzeugt, jedes Thema hat 5 Schwierigkeitsstufen.

| | Klasse 2 | Klasse 4 |
|---|---|---|
| Mathe | Zahlen bis 100, Plus und Minus mit Zehnerübergang, Einmaleins, Uhrzeit, Geld (€/ct), Längen (cm/m), Sachaufgaben | Zahlen bis 1 000 000, schriftlich addieren, subtrahieren, multiplizieren und dividieren, Größen (Gewicht, Zeit, Längen), Fläche und Umfang, Sachaufgaben |
| Englisch | Farben, Zahlen 1–10, Tiere, Begrüßung | Zahlen bis 100, Tiere, Essen, Kleidung, Körper, Wochentage, Sätze mit „I like …“, „I have …“, „Can I …?“ |

## So funktioniert eine Runde

- Eine Runde dauert etwa 10 Minuten und endet nach der laufenden Aufgabe mit einer Erfolgsmeldung.
- Vor jedem neuen Thema gibt es eine kurze Erklärung (höchstens 2 Sätze und ein Beispiel).
- Nach 3 richtigen Antworten in Folge steigt die Stufe des Themas. Bei einem Fehler gibt es einen Tipp,
  die Lösung und danach eine leichtere Aufgabe; die falsch gelöste Aufgabe kommt später noch einmal.
- Jede richtige Antwort bringt 1–3 Rohstoffe des aktuellen Gebiets (mehr ab Stufe 3 und bei Serien).
- Nach jeder 5. Aufgabe erscheint eine „Wusstest du?“-Karte mit Wissen über Werkzeuge, Crafting und Redstone.
- Englische Wörter haben eine Vorlese-Taste 🔊 (Web Speech API, britisches Englisch).

Der Fortschritt wird je Klasse getrennt im `localStorage` des Browsers gespeichert
(`blockwerk.v1.k2`, `blockwerk.v1.k4`). Es werden keine Namen oder anderen persönlichen Daten erfasst.
Die Eltern-Ansicht (hinter einer Rechenaufgabe) zeigt den Stand je Thema und kann den Fortschritt zurücksetzen.

## Ordner

```
src/              Klartext der App (läuft direkt im Browser: src/index.html öffnen)
  index.html, style.css
  js/core.js      Zufall, Formatierung, Antwortprüfung
  js/visuals.js   Bilder zu Aufgaben (Uhr, Münzen, Lineal, Kästchen, Rechnen untereinander)
  js/world.js     Gebiete, Rohstoffe, Bauwerke, Pixelgrafiken
  js/state.js     Speichern im localStorage
  js/engine.js    Rundenablauf, Schwierigkeit, Wiederholungen, Belohnungen
  js/app.js       Oberfläche
  js/facts.js     „Wusstest du?“-Karten
  js/speech.js    Vorlesen
  js/topics/      Aufgaben-Generatoren: math2.js, math4.js, english.js, en2.js, en4.js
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
