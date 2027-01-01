# Teleport-Punkte für Minecraft Bedrock

Behavior Pack, mit dem sich Spieler Orte merken und per Befehl dorthin springen.
**Keine Experimente und keine Cheats nötig.** Ab Minecraft Bedrock 1.21.90. Es gibt eine deutsche und eine englische Fassung.

**English:** Save places and teleport to them with `/setpoint`, `/go`, `/points` and `/delpoint`. Use the file `Teleport-Points.mcpack`, see the [English description](curseforge/beschreibung.md).

<!-- Screenshots folgen -->

## Befehle

| Befehl | Wirkung |
|---|---|
| `/punkt zuhause` | Punkt an der eigenen Position setzen (nur für dich) |
| `/punkt markt true` | öffentlicher Punkt, den alle nutzen können |
| `/geh zuhause` | zum Punkt teleportieren |
| `/geh spawn` · `/geh bett` · `/geh zurueck` | Welt-Spawn · eigenes Bett · Position vor dem letzten Teleport |
| `/punkte` | eigene und öffentliche Punkte anzeigen |
| `/loeschen zuhause` | Punkt löschen (öffentliche nur Ersteller oder Operator) |

- Belegt ein anderes Pack denselben Kurznamen, geht immer die lange Form, z. B. `/tele:geh`. Das `/tp` des Spiels bleibt unverändert.
- Namen: Buchstaben, Ziffern, `_` und `-`, höchstens 24 Zeichen. Umlaute werden zu ae/oe/ue.
- Bis zu 50 eigene Punkte pro Spieler und 200 öffentliche. Nether und End funktionieren auch.

Auf Englisch heißen die Befehle `/setpoint`, `/go` (`spawn`, `bed`, `back`), `/points` und `/delpoint`. Beide Fassungen haben dieselbe Pack-ID: immer nur eine installieren,
gespeicherte Punkte bleiben beim Wechsel erhalten. Auf einem Server reicht es, `SPRACHE` in `Teleport/scripts/sprache.js` auf `"en"` zu stellen.

Zum Weitergeben an Mitspieler: [Anleitung-Teleport-Punkte.pdf](Anleitung-Teleport-Punkte.pdf).

## Installation

Vorher die Welt sichern.

**Einzelspieler oder eigene Welt:** `Teleport-Punkte.mcpack` unter „Releases“ herunterladen und öffnen, dann in den Welteinstellungen
unter „Verhaltenspakete“ aktivieren.

**Bedrock Dedicated Server:**

1. Den Ordner `Teleport` nach `behavior_packs/Teleport-Punkte/` kopieren.
2. In `worlds/<Weltname>/world_behavior_packs.json` eintragen (vorhandene Einträge behalten):
   ```json
   [ { "pack_id": "269002fd-59ed-42ef-9378-eca2eafb63ed", "version": [1, 1, 0] } ]
   ```
3. Server neu starten.

## Spieler sperren

Spieler mit dem Tag `sperre_teleport` können `/geh` nicht benutzen. Am einfachsten setzt man ihn mit `/sperre <spieler> teleport` aus dem
[Geldsystem](https://github.com/stephan233/bedrock-geldsystem). Ohne das Geldsystem geht `/tag <spieler> add sperre_teleport`, sofern Cheats an sind.

## Selbst bauen

`./bauen.sh` erzeugt beide Pakete in `dist/` und die Anleitung als PDF (macOS mit Google Chrome).
Bei Änderungen die `version` in `Teleport/manifest.json` und in `world_behavior_packs.json` hochzählen.

## Lizenz

[MIT](LICENSE). Kein offizielles Minecraft-Produkt, nicht von Mojang oder Microsoft genehmigt oder mit ihnen verbunden.
