// Teleport-Punkte – Behavior Pack für Minecraft Bedrock (Script API @minecraft/server 2.1.0)
//
// Befehle (ohne Namensraum aufrufbar, solange kein anderer Befehl gleich heißt):
//   /punkt <name> [oeffentlich]   Punkt an der aktuellen Position setzen/überschreiben
//   /geh <ziel>                   Teleport zu Punkt, "spawn", "bett" oder "zurueck"
//   /tele:tp <ziel>               dasselbe wie /geh (mit Namensraum, weil /tp dem Spiel gehört)
//   /punkte                       eigene und öffentliche Punkte auflisten
//   /loeschen <name>              Punkt löschen
// Das normale /tp des Spiels bleibt unverändert (Operatoren teleportieren damit andere Spieler).

import {
  world,
  system,
  Player,
  CommandPermissionLevel,
  CustomCommandParamType,
  CustomCommandStatus,
  PlayerPermissionLevel,
} from "@minecraft/server";

const KEY_OEFFENTLICH = "tele:oeffentlich"; // Welt-Property: { name: Punkt }
const KEY_PRIVAT = "tele:privat"; // Spieler-Property: { name: Punkt }
const KEY_ZURUECK = "tele:zurueck"; // Spieler-Property: Punkt vor dem letzten Teleport
const RESERVIERT = ["spawn", "bett", "zurueck"];
const MAX_PRIVAT = 50;
const MAX_OEFFENTLICH = 200;

const DIM_NAMEN = {
  "minecraft:overworld": "Oberwelt",
  "minecraft:nether": "Nether",
  "minecraft:the_end": "End",
};

// ---------- Speicher ----------

function ladeJson(quelle, key) {
  const raw = quelle.getDynamicProperty(key);
  if (typeof raw !== "string") return {};
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}

function speichereJson(quelle, key, wert) {
  quelle.setDynamicProperty(key, JSON.stringify(wert));
}

const ladePrivat = (p) => ladeJson(p, KEY_PRIVAT);
const speicherePrivat = (p, w) => speichereJson(p, KEY_PRIVAT, w);
const ladeOeffentlich = () => ladeJson(world, KEY_OEFFENTLICH);
const speichereOeffentlich = (w) => speichereJson(world, KEY_OEFFENTLICH, w);

// ---------- Hilfen ----------

function normalisiere(name) {
  return String(name ?? "")
    .trim()
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

function nameGueltig(name) {
  return /^[a-z0-9_\-]{1,24}$/.test(name);
}

function istOperator(p) {
  return (
    p.playerPermissionLevel === PlayerPermissionLevel.Operator ||
    p.commandPermissionLevel >= CommandPermissionLevel.GameDirectors
  );
}

function aktuellePosition(p) {
  const l = p.location;
  const r = p.getRotation();
  return {
    x: Math.floor(l.x) + 0.5,
    y: Math.floor(l.y),
    z: Math.floor(l.z) + 0.5,
    dim: p.dimension.id,
    rx: Math.round(r.x),
    ry: Math.round(r.y),
  };
}

function beschreibe(pkt) {
  const dim = DIM_NAMEN[pkt.dim] ?? pkt.dim;
  return `${Math.floor(pkt.x)} ${pkt.y} ${Math.floor(pkt.z)} (${dim})`;
}

function fehler(p, text) {
  p.sendMessage(`§c${text}`);
}

// ---------- Teleport ----------

function teleportiere(p, ziel, label) {
  // Ausgangspunkt für "/geh zurueck" merken
  speichereJson(p, KEY_ZURUECK, aktuellePosition(p));

  const optionen = { dimension: world.getDimension(ziel.dim), checkForBlocks: false };
  if (typeof ziel.rx === "number" && typeof ziel.ry === "number") {
    optionen.rotation = { x: ziel.rx, y: ziel.ry };
  }
  p.teleport({ x: ziel.x, y: ziel.y, z: ziel.z }, optionen);
  p.sendMessage(`§aTeleportiert nach §e${label}§a – ${beschreibe(ziel)}`);
}

// Welt-Spawn: Die Höhe ist oft unbekannt (y = 32767). Dann erst hoch über den Spawn,
// Sanfter Fall gegen Fallschaden, und sobald der Chunk geladen ist, auf den obersten Block setzen.
function teleportiereZumSpawn(p) {
  const s = world.getDefaultSpawnLocation();
  const ow = world.getDimension("minecraft:overworld");
  const x = Math.floor(s.x) + 0.5;
  const z = Math.floor(s.z) + 0.5;

  if (s.y < 32000) {
    teleportiere(p, { x, y: s.y, z, dim: ow.id }, "spawn");
    return;
  }

  teleportiere(p, { x, y: 200, z, dim: ow.id }, "spawn");
  p.addEffect("slow_falling", 20 * 15, { showParticles: false });

  let versuche = 0;
  const id = system.runInterval(() => {
    versuche++;
    if (!p.isValid) return system.clearRun(id);
    let block;
    try {
      block = ow.getTopmostBlock({ x, z });
    } catch {
      block = undefined; // Chunk noch nicht geladen
    }
    if (block) {
      p.teleport({ x, y: block.location.y + 1, z }, { dimension: ow });
      p.removeEffect("slow_falling");
      system.clearRun(id);
    } else if (versuche >= 20) {
      system.clearRun(id); // Sanfter Fall läuft weiter, Spieler landet von selbst
    }
  }, 5);
}

// ---------- Befehle ----------

function befehlPunkt(p, rohName, oeffentlich) {
  const name = normalisiere(rohName);
  if (!nameGueltig(name)) {
    return fehler(p, "Ungültiger Name. Erlaubt: Buchstaben, Ziffern, _ und -, max. 24 Zeichen.");
  }
  if (RESERVIERT.includes(name)) {
    return fehler(p, `"${name}" ist reserviert (spawn, bett, zurueck).`);
  }

  const pkt = aktuellePosition(p);

  if (oeffentlich) {
    const alle = ladeOeffentlich();
    const alt = alle[name];
    if (alt && alt.vonId !== p.id && !istOperator(p)) {
      return fehler(p, `Den öffentlichen Punkt "${name}" hat ${alt.von} gesetzt – nur er/sie oder ein Operator kann ihn ändern.`);
    }
    if (!alt && Object.keys(alle).length >= MAX_OEFFENTLICH) {
      return fehler(p, `Maximal ${MAX_OEFFENTLICH} öffentliche Punkte.`);
    }
    alle[name] = { ...pkt, von: p.name, vonId: p.id };
    speichereOeffentlich(alle);
    p.sendMessage(`§aÖffentlicher Punkt §e${name}§a ${alt ? "aktualisiert" : "gesetzt"}: ${beschreibe(pkt)}`);
    return;
  }

  const eigene = ladePrivat(p);
  const alt = eigene[name];
  if (!alt && Object.keys(eigene).length >= MAX_PRIVAT) {
    return fehler(p, `Maximal ${MAX_PRIVAT} eigene Punkte. Lösche erst einen mit /loeschen <name>.`);
  }
  eigene[name] = pkt;
  speicherePrivat(p, eigene);
  p.sendMessage(`§aPunkt §e${name}§a ${alt ? "aktualisiert" : "gesetzt"}: ${beschreibe(pkt)}`);
}

function befehlGeh(p, rohZiel) {
  if (p.hasTag("sperre_teleport")) return fehler(p, "Ein Operator hat dir das Teleportieren gesperrt.");
  const ziel = normalisiere(rohZiel);

  if (ziel === "spawn") return teleportiereZumSpawn(p);

  if (ziel === "bett") {
    const b = p.getSpawnPoint();
    if (!b) return fehler(p, "Du hast noch keinen Bett-/Spawnpunkt gesetzt.");
    return teleportiere(p, { x: b.x + 0.5, y: b.y, z: b.z + 0.5, dim: b.dimension.id }, "bett");
  }

  if (ziel === "zurueck") {
    const z = ladeJson(p, KEY_ZURUECK);
    if (typeof z.x !== "number") return fehler(p, "Es gibt noch keine Position zum Zurückkehren.");
    return teleportiere(p, z, "zurueck");
  }

  const eigener = ladePrivat(p)[ziel];
  if (eigener) return teleportiere(p, eigener, ziel);

  const oeff = ladeOeffentlich()[ziel];
  if (oeff) return teleportiere(p, oeff, `${ziel} (von ${oeff.von})`);

  fehler(p, `Punkt "${ziel}" nicht gefunden. /punkte zeigt alle Punkte.`);
}

function befehlPunkte(p) {
  const eigene = ladePrivat(p);
  const oeff = ladeOeffentlich();
  const zeilen = ["§6--- Teleport-Punkte ---", "§7Immer: spawn, bett, zurueck"];

  const eNamen = Object.keys(eigene).sort();
  zeilen.push(`§bEigene (${eNamen.length}):`);
  if (eNamen.length === 0) zeilen.push("§7  keine – setzen mit /punkt <name>");
  for (const n of eNamen) zeilen.push(`§e  ${n}§f  ${beschreibe(eigene[n])}`);

  const oNamen = Object.keys(oeff).sort();
  zeilen.push(`§bÖffentlich (${oNamen.length}):`);
  if (oNamen.length === 0) zeilen.push("§7  keine – setzen mit /punkt <name> true");
  for (const n of oNamen) zeilen.push(`§e  ${n}§f  ${beschreibe(oeff[n])} §7von ${oeff[n].von}`);

  p.sendMessage(zeilen.join("\n"));
}

function befehlLoeschen(p, rohName) {
  const name = normalisiere(rohName);

  const eigene = ladePrivat(p);
  if (eigene[name]) {
    delete eigene[name];
    speicherePrivat(p, eigene);
    return p.sendMessage(`§aPunkt §e${name}§a gelöscht.`);
  }

  const oeff = ladeOeffentlich();
  const pkt = oeff[name];
  if (pkt) {
    if (pkt.vonId !== p.id && !istOperator(p)) {
      return fehler(p, `Den öffentlichen Punkt "${name}" hat ${pkt.von} gesetzt – nur er/sie oder ein Operator kann ihn löschen.`);
    }
    delete oeff[name];
    speichereOeffentlich(oeff);
    return p.sendMessage(`§aÖffentlicher Punkt §e${name}§a gelöscht.`);
  }

  fehler(p, `Punkt "${name}" nicht gefunden.`);
}

// ---------- Registrierung ----------

// Befehls-Callbacks laufen im eingeschränkten Modus: Welt ändern/teleportieren
// geht erst im nächsten Tick, deshalb system.run.
function alsSpieler(aktion) {
  return (origin, ...args) => {
    const p = origin.sourceEntity;
    if (!(p instanceof Player)) {
      return { status: CustomCommandStatus.Failure, message: "Dieser Befehl ist nur für Spieler." };
    }
    system.run(() => {
      try {
        aktion(p, ...args);
      } catch (e) {
        fehler(p, `Fehler: ${e}`);
      }
    });
    return { status: CustomCommandStatus.Success };
  };
}

system.beforeEvents.startup.subscribe(({ customCommandRegistry: reg }) => {
  const basis = { permissionLevel: CommandPermissionLevel.Any, cheatsRequired: false };
  const zielParam = [{ name: "ziel", type: CustomCommandParamType.String }];
  const nameParam = [{ name: "name", type: CustomCommandParamType.String }];

  reg.registerCommand(
    {
      ...basis,
      name: "tele:punkt",
      description: "Punkt an deiner Position setzen (true = für alle sichtbar)",
      mandatoryParameters: nameParam,
      optionalParameters: [{ name: "oeffentlich", type: CustomCommandParamType.Boolean }],
    },
    alsSpieler((p, name, oeffentlich) => befehlPunkt(p, name, oeffentlich === true))
  );

  const geh = alsSpieler((p, ziel) => befehlGeh(p, ziel));
  reg.registerCommand(
    { ...basis, name: "tele:tp", description: "Teleport zu Punkt, spawn, bett oder zurueck", mandatoryParameters: zielParam },
    geh
  );
  reg.registerCommand(
    { ...basis, name: "tele:geh", description: "Teleport zu Punkt, spawn, bett oder zurueck", mandatoryParameters: zielParam },
    geh
  );

  reg.registerCommand(
    { ...basis, name: "tele:punkte", description: "Alle Teleport-Punkte auflisten" },
    alsSpieler((p) => befehlPunkte(p))
  );

  reg.registerCommand(
    { ...basis, name: "tele:loeschen", description: "Teleport-Punkt löschen", mandatoryParameters: nameParam },
    alsSpieler((p, name) => befehlLoeschen(p, name))
  );
});
