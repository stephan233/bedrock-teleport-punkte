#!/usr/bin/env python3
"""Legt die englische Fassung des Packs in einem neuen Ordner an: python3 englisch.py <zielordner>

Gleiche Pack-ID wie die deutsche Fassung, damit gespeicherte Punkte beim Wechsel erhalten bleiben.
"""
import json
import shutil
import sys
from pathlib import Path

quelle, ziel = Path(__file__).resolve().parent / "Teleport", Path(sys.argv[1])
shutil.copytree(quelle, ziel, ignore=shutil.ignore_patterns(".DS_Store"))
sprache = ziel / "scripts/sprache.js"
text = sprache.read_text(encoding="utf-8")
if text.count('SPRACHE = "de"') != 1:
    raise SystemExit("STOPP: sprache.js sieht anders aus als erwartet")
sprache.write_text(text.replace('SPRACHE = "de"', 'SPRACHE = "en"'), encoding="utf-8")
manifest = ziel / "manifest.json"
m = json.loads(manifest.read_text(encoding="utf-8"))
m["header"]["name"] = "Teleport Points"
m["header"]["description"] = "Save points (home, friends, finds ...) and teleport to them with /go."
manifest.write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
