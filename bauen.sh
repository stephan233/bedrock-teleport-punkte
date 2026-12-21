#!/bin/bash
# Baut dist/Teleport-Punkte.mcpack und die Anleitung als PDF (macOS mit Google Chrome).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist && rm -f dist/Teleport-Punkte.mcpack
(cd Teleport && zip -qr ../dist/Teleport-Punkte.mcpack . -x "*.DS_Store")
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="$PWD/Anleitung-Teleport-Punkte.pdf" "file://$PWD/anleitung/anleitung.html" 2>/dev/null
echo "Teleport-Punkte gebaut"
