#!/usr/bin/env bash
# Erzeugt docs/ neu: bündelt src/ zu einer einzigen HTML-Datei und verschlüsselt sie mit StatiCrypt.
#
# Passwort: entweder interaktiv eingeben (verdeckt) oder vorher setzen:
#   STATICRYPT_PASSWORD='…' ./build.sh
# Das Passwort wird nirgends gespeichert, nicht ausgegeben und nicht als Programmargument übergeben.
set -euo pipefail
cd "$(dirname "$0")"

STATICRYPT_VERSION="3.5.4"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# 1) CSS und alle Skripte in index.html einbetten. StatiCrypt verschlüsselt nur HTML –
#    einzelne .js/.css-Dateien in docs/ wären sonst ohne Passwort lesbar.
awk -v src="src" '
  function embed(file, tag,   line) {
    print "<" tag ">"
    while ((getline line < (src "/" file)) > 0) print line
    close(src "/" file)
    print "</" tag ">"
  }
  /<link rel="stylesheet" href="[^"]+">/ { match($0, /href="[^"]+"/); embed(substr($0, RSTART + 6, RLENGTH - 7), "style"); next }
  /<script src="[^"]+"><\/script>/      { match($0, /src="[^"]+"/);  embed(substr($0, RSTART + 5, RLENGTH - 6), "script"); next }
  { print }
' src/index.html > "$work/index.html"

if grep -qE '<script src=|<link rel="stylesheet"' "$work/index.html"; then
  echo "Fehler: Nicht alle Dateien wurden eingebettet." >&2
  exit 1
fi

# 2) Passwort abfragen, falls nicht als Umgebungsvariable gesetzt
if [ -z "${STATICRYPT_PASSWORD:-}" ]; then
  read -rsp "Passwort für die Seite: " pw1; echo
  read -rsp "Passwort wiederholen: " pw2; echo
  if [ -z "$pw1" ] || [ "$pw1" != "$pw2" ]; then
    echo "Fehler: Passwort leer oder die Eingaben stimmen nicht überein." >&2
    exit 1
  fi
  export STATICRYPT_PASSWORD="$pw1"
  unset pw1 pw2
fi

# 3) Verschlüsseln nach docs/ (StatiCrypt liest das Passwort aus STATICRYPT_PASSWORD)
rm -rf docs
mkdir -p docs
npx --yes "staticrypt@${STATICRYPT_VERSION}" "$work/index.html" -d docs --short --remember 30 \
  --template-title "Blockwerk" \
  --template-instructions "Bitte gib das Passwort ein, das du von deinen Eltern bekommen hast." \
  --template-placeholder "Passwort" \
  --template-button "Öffnen" \
  --template-remember "Auf diesem Gerät merken (30 Tage)" \
  --template-error "Das Passwort stimmt nicht." \
  --template-toggle-show "Passwort zeigen" \
  --template-toggle-hide "Passwort verbergen" \
  --template-color-primary "#2f6f18" \
  --template-color-secondary "#82c6f2" > /dev/null
unset STATICRYPT_PASSWORD

touch docs/.nojekyll

# 4) Kontrolle: Im Ergebnis darf kein Klartext der App stehen
if grep -qE 'Einmaleins|Zehnerübergang|BW\.addTopic' docs/index.html; then
  echo "Fehler: docs/index.html enthält Klartext!" >&2
  exit 1
fi
echo "Fertig: docs/index.html ist verschlüsselt ($(wc -c < docs/index.html) Bytes)."
