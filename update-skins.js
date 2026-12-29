
/*
 * SolarTiers - Automatic Minecraft Skin Updater
 * Node.js 20+
 *
 * Reads:
 *   SolarTiers/data/players.json
 *   OR data/players.json
 *
 * Writes:
 *   SolarTiers/data/skins.json
 *   OR data/skins.json
 */

const fs = require("fs");

const FILES = [
  "SolarTiers/data/players.json",
  "data/players.json"
];

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

const UUID_REGEX =
  /^[0-9a-f]{32}$/i;

async function get(url, retries = 5) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "SolarTiers-Skin-Updater/1.0"
        }
      });

      if (response.status === 429 ||
          response.status >= 500) {
        await sleep(3000 * (i + 1));
        continue;
      }

      return response;
    } catch (error) {
      await sleep(2000 * (i + 1));
    }
  }

  return null;
}

function cleanUUID(uuid) {
  return String(uuid || "")
    .replace(/-/g, "")
    .toLowerCase();
}

async function uuidOf(player) {
  if (player.uuid) {
    const uuid = cleanUUID(player.uuid);

    if (UUID_REGEX.test(uuid)) {
      return uuid;
    }
  }

  const url =
    "https://api.mojang.com/users/profiles/minecraft/" +
    encodeURIComponent(player.username);

  const response = await get(url);

  if (!response || !response.ok) {
    return null;
  }

  const data = await response.json();

  return data.id ? cleanUUID(data.id) : null;
}

async function hashOf(uuid) {
  const url =
    "https://sessionserver.mojang.com/session/minecraft/profile/" +
    encodeURIComponent(uuid);

  const response = await get(url);

  if (!response || !response.ok) {
    return null;
  }

  const profile = await response.json();

  const property = (profile.properties || [])
    .find(item => item.name === "textures");

  if (!property) return null;

  let decoded;

  try {
    decoded = JSON.parse(
      Buffer.from(property.value, "base64").toString("utf8")
    );
  } catch {
    return null;
  }

  const skin = decoded.textures?.SKIN;

  if (!skin?.url) return null;

  const hash = skin.url.split("/").pop();

  if (!hash) return null;

  return {
    h: hash,
    u: uuid,
    s: skin.metadata?.model === "slim" ? 1 : 0
  };
}

function readOldSkins(file) {
  try {
    const data = JSON.parse(
      fs.readFileSync(file, "utf8")
    );

    const normalized = {};

    for (const [name, value] of Object.entries(data)) {
      normalized[name.toLowerCase()] =
        typeof value === "string"
          ? { h: value }
          : value;
    }

    return normalized;
  } catch {
    return {};
  }
}

(async () => {
  const input = FILES.find(file => fs.existsSync(file));

  if (!input) {
    console.error("ERROR: players.json not found.");
    process.exit(1);
  }

  const directory = input.substring(
    0,
    input.lastIndexOf("/")
  );

  const output = directory + "/skins.json";

  const raw = JSON.parse(
    fs.readFileSync(input, "utf8")
  );

  const players = Array.isArray(raw)
    ? raw
    : raw.players || [];

  const old = readOldSkins(output);

  const result = {};

  let updated = 0;
  let failed = 0;

  console.log("Players:", players.length);

  for (const player of players) {
    if (!player.username) continue;

    const name = player.username;
    const key = name.toLowerCase();

    try {
      console.log("Checking:", name);

      const uuid = await uuidOf(player);

      let skin = null;

      if (uuid) {
        skin = await hashOf(uuid);
      }

      if (skin) {
        result[name] = skin;

        if (skin.h !== old[key]?.h) {
          console.log("NEW SKIN:", name);
          updated++;
        }
      } else {
        // Keep the last known skin if Mojang is unavailable.
        const previous = old[key];

        if (previous?.h) {
          result[name] = previous;
        }

        failed++;
        console.log("Could not update:", name);
      }
    } catch (error) {
      const previous = old[key];

      if (previous?.h) {
        result[name] = previous;
      }

      failed++;

      console.log(
        "ERROR:",
        name,
        error.message
      );
    }

    await sleep(300);
  }

  const outputJSON =
    JSON.stringify(result, null, 2) + "\n";

  fs.writeFileSync(output, outputJSON);

  console.log("--------------------------------");
  console.log("Skin update finished.");
  console.log("Total:", players.length);
  console.log("Changed:", updated);
  console.log("Failed:", failed);
  console.log("Saved:", output);
  console.log("--------------------------------");
})();
