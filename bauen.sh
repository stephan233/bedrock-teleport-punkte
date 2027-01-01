#!/bin/bash
# Baut dist/Teleport-Punkte.mcpack (deutsch), dist/Teleport-Points.mcpack (englisch) und die Anleitung als PDF (macOS mit Google Chrome).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist && rm -f dist/Teleport-Punkte.mcpack dist/Teleport-Points.mcpack
(cd Teleport && zip -qr ../dist/Teleport-Punkte.mcpack . -x "*.DS_Store")
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
python3 englisch.py "$tmp/en"
(cd "$tmp/en" && zip -qr "$OLDPWD/dist/Teleport-Points.mcpack" .)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="$PWD/Anleitung-Teleport-Punkte.pdf" "file://$PWD/anleitung/anleitung.html" 2>/dev/null
echo "Teleport-Punkte gebaut"
