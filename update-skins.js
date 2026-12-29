
// SolarTiers - Mojang Premium Skin Updater
// Node.js 20+

const fs = require("fs");
const path = require("path");

const INPUTS = [
    "SolarTiers/data/players.json",
    "data/players.json"
];

const OUTPUT = fs.existsSync("SolarTiers/data")
    ? "SolarTiers/data/skins.json"
    : "data/skins.json";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function request(url, attempts = 4) {
    for (let i = 0; i < attempts; i++) {
        try {
            const response = await fetch(url, {
                headers: {
                    "User-Agent": "SolarTiers-SkinUpdater/1.0"
                }
            });

            if (response.status === 429 || response.status >= 500) {
                await sleep(2000 * (i + 1));
                continue;
            }

            return response;
        } catch (error) {
            await sleep(1500 * (i + 1));
        }
    }

    return null;
}

// Resolve the real Premium UUID using the current username.
async function getUUID(username) {
    const response = await request(
        "https://api.mojang.com/users/profiles/minecraft/" +
        encodeURIComponent(username)
    );

    if (!response || !response.ok) return null;

    const profile = await response.json();

    return profile.id || null;
}

// Get current skin texture directly from Mojang.
async function getSkin(uuid) {
    const response = await request(
        "https://sessionserver.mojang.com/session/minecraft/profile/" +
        uuid
    );

    if (!response || !response.ok) return null;

    const profile = await response.json();

    const texture = (profile.properties || []).find(
        property => property.name === "textures"
    );

    if (!texture) return null;

    const decoded = JSON.parse(
        Buffer.from(texture.value, "base64").toString("utf8")
    );

    const skin = decoded.textures?.SKIN;

    if (!skin?.url) return null;

    const hash = skin.url.split("/").pop();

    if (!/^[a-f0-9]{32}$/i.test(hash)) return null;

    return {
        h: hash,
        u: uuid,
        s: skin.metadata?.model === "slim" ? 1 : 0
    };
}

(async () => {
    const input = INPUTS.find(file => fs.existsSync(file));

    if (!input) {
        throw new Error("players.json not found!");
    }

    const data = JSON.parse(fs.readFileSync(input, "utf8"));

    const players = Array.isArray(data)
        ? data
        : data.players || [];

    if (!players.length) {
        throw new Error("No players found. Existing skins preserved.");
    }

    let old = {};

    try {
        old = JSON.parse(fs.readFileSync(OUTPUT, "utf8"));
    } catch {}

    const oldMap = new Map(
        Object.entries(old).map(([name, value]) => [
            name.toLowerCase(),
            typeof value === "string" ? { h: value } : value
        ])
    );

    const result = {};

    let updated = 0;
    let unchanged = 0;
    let failed = 0;

    for (const player of players) {
        const username = String(player.username || "").trim();

        if (!/^[a-zA-Z0-9_]{1,16}$/.test(username)) continue;

        const previous = oldMap.get(username.toLowerCase());

        try {
            const uuid = await getUUID(username);

            if (uuid) {
                const current = await getSkin(uuid);

                if (current) {
                    result[username] = current;

                    if (current.h !== previous?.h) {
                        updated++;
                        console.log("[UPDATED]", username, current.h);
                    } else {
                        unchanged++;
                    }

                    await sleep(300);
                    continue;
                }
            }

            // Preserve the last known skin if Mojang is unavailable.
            if (previous?.h) {
                result[username] = previous;
                unchanged++;
                console.log("[PRESERVED]", username);
            } else {
                failed++;
                console.log("[NOT FOUND]", username);
            }
        } catch (error) {
            if (previous?.h) {
                result[username] = previous;
                unchanged++;
            } else {
                failed++;
            }

            console.log("[ERROR]", username, error.message);
        }

        await sleep(300);
    }

    // Never overwrite a valid file with an empty result.
    if (Object.keys(result).length === 0) {
        throw new Error("No skins retrieved. Existing file preserved.");
    }

    const output = JSON.stringify(result, null, 2) + "\n";

    const oldText = fs.existsSync(OUTPUT)
        ? fs.readFileSync(OUTPUT, "utf8")
        : "";

    if (output !== oldText) {
        fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
        fs.writeFileSync(OUTPUT, output);

        console.log("[SAVED]", OUTPUT);
    } else {
        console.log("[NO CHANGES]");
    }

    console.log("-------------------------");
    console.log("Players:", players.length);
    console.log("Updated:", updated);
    console.log("Unchanged:", unchanged);
    console.log("Failed:", failed);
    console.log("-------------------------");

})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
