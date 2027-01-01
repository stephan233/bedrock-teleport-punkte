Save the places you care about and jump back to them with one short command. Home, a friend's base, a good mine: give it a name and go.

**No cheats and no experiments needed.** Works in single player, in multiplayer worlds and on Bedrock Dedicated Servers.

## Commands

| Command | What it does |
|---|---|
| `/setpoint home` | Save a point where you stand (only you can use it) |
| `/setpoint market true` | Save a public point that everyone can use |
| `/go home` | Teleport to a point |
| `/go spawn` | Teleport to the world spawn |
| `/go bed` | Teleport to your bed or spawn point |
| `/go back` | Return to where you were before your last teleport |
| `/points` | List your own points and all public ones |
| `/delpoint home` | Delete a point |

If another add-on already uses one of these names, the long form always works, for example `/tele:go home`. The game's own `/tp` is not changed.

## Good to know

- Points work across the Overworld, the Nether and the End. They also remember the direction you were looking.
- Each player can save up to 50 points of their own, and a world can have up to 200 public points.
- Public points can only be changed or deleted by the player who set them or by an operator.
- Names can contain letters, digits, `_` and `-`, up to 24 characters.
- Operators can stop a player from teleporting: `/tag <player> add sperre_teleport`. This command needs cheats, the rest of the add-on does not.

## Installation

Back up your world first.

**Your own world:** Download the file and open it. Then turn on the pack in the world settings under "Behavior Packs".

**Bedrock Dedicated Server:** Rename the file to `.zip` and extract it into a new folder inside `behavior_packs`. Add this entry to `world_behavior_packs.json` in your world folder, keep the existing entries, and restart the server:

`{ "pack_id": "269002fd-59ed-42ef-9378-eca2eafb63ed", "version": [1, 1, 0] }`

## Two languages

There is an English file (**Teleport-Points**) and a German file (**Teleport-Punkte**). Install only one of them. Your saved points stay if you switch.

---

## Deutsch

Orte merken und mit einem kurzen Befehl zurückspringen. **Ohne Cheats und ohne Experimente.** Lade dafür die deutsche Datei **Teleport-Punkte** herunter.

| Befehl | Wirkung |
|---|---|
| `/punkt zuhause` | Punkt an deiner Position setzen (nur für dich) |
| `/punkt markt true` | öffentlicher Punkt für alle |
| `/geh zuhause` | zum Punkt teleportieren |
| `/geh spawn`, `/geh bett`, `/geh zurueck` | Welt-Spawn, eigenes Bett, letzte Position |
| `/punkte` | alle Punkte anzeigen |
| `/loeschen zuhause` | Punkt löschen |

---

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
