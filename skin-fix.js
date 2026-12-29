
// SolarTiers - Live Skin Synchronization
// Load LAST, after fixes.js.
// Remove old skin code from fixes.js and skin-live.js.

(() => {
    "use strict";

    const SELECTOR = "#content img.overall-avatar";

    const REFRESH_INTERVAL = 5 * 60 * 1000;

    const SKIN_FILES = [
        new URL("SolarTiers/data/skins.json", document.baseURI).href,
        new URL("data/skins.json", document.baseURI).href,
        location.origin + "/solartiersV3/SolarTiers/data/skins.json"
    ];

    let skins = {};
    let lastLoaded = "";
    let loading = false;

    const style = document.createElement("style");

    style.textContent = `
        #content img.overall-avatar {
            object-fit: contain !important;
            image-rendering: auto !important;
            background: transparent !important;
            border: 0 !important;
            border-radius: 0 !important;
            filter: drop-shadow(0 4px 8px #0009);
        }

        #content .pcard.retired img.overall-avatar {
            filter: grayscale(1) drop-shadow(0 4px 8px #0009);
        }
    `;

    document.head.appendChild(style);

    function getName(img) {
        return (
            img.dataset.n ||
            (img.alt || "").replace(/\s+(avatar|bust)$/i, "")
        ).trim();
    }

    function getSkin(name) {
        if (!name) return null;

        const key = Object.keys(skins).find(
            item => item.toLowerCase() === name.toLowerCase()
        );

        if (!key) return null;

        const entry = skins[key];

        return typeof entry === "string"
            ? { h: entry }
            : entry;
    }

    function updateImage(img) {
        const name = getName(img);

        if (!name || !/^[a-zA-Z0-9_]{1,16}$/.test(name)) {
            return;
        }

        const skin = getSkin(name);

        // Use the actual Mojang UUID whenever available.
        const id = skin?.u || name;

        // Hash changes force a new image URL and bypass browser/CDN cache.
        const version = skin?.h || "default";

        const key = name + "|" + id + "|" + version;

        if (img.dataset.skinVersion === key) {
            return;
        }

        img.dataset.skinVersion = key;
        img.dataset.skinFallback = "0";

        const primary =
            "https://render.crafty.gg/3d/bust/" +
            encodeURIComponent(id) +
            "?v=" + encodeURIComponent(version);

        const fallback =
            "https://mc-heads.net/body/" +
            encodeURIComponent(id) +
            "/100?v=" + encodeURIComponent(version);

        img.onerror = () => {
            if (img.dataset.skinVersion !== key) return;

            if (img.dataset.skinFallback === "0") {
                img.dataset.skinFallback = "1";
                img.src = fallback;
            } else {
                img.onerror = null;
            }
        };

        img.src = primary;
    }

    function updateAll() {
        document.querySelectorAll(SELECTOR).forEach(updateImage);
    }

    async function loadSkins() {
        if (loading) return;

        loading = true;

        try {
            for (const url of SKIN_FILES) {
                try {
                    const response = await fetch(
                        url + "?t=" + Date.now(),
                        { cache: "no-store" }
                    );

                    if (!response.ok) continue;

                    const data = await response.json();

                    if (!data || typeof data !== "object" ||
                        Array.isArray(data)) {
                        continue;
                    }

                    skins = data;
                    lastLoaded = url;

                    console.log(
                        "[SolarTiers] Skins loaded:",
                        Object.keys(skins).length,
                        url
                    );

                    updateAll();
                    return;
                } catch (error) {
                    console.warn(
                        "[SolarTiers] Could not load:",
                        url
                    );
                }
            }

            console.error(
                "[SolarTiers] Could not load skins.json"
            );

            // Keep the existing avatars if JSON is unavailable.
            updateAll();

        } finally {
            loading = false;
        }
    }

    function start() {
        const content = document.querySelector("#content");

        if (!content) {
            setTimeout(start, 500);
            return;
        }

        updateAll();
        loadSkins();

        const observer = new MutationObserver(() => {
            updateAll();
        });

        observer.observe(content, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["alt", "data-n"]
        });
    }

    start();

    // Re-fetch skins.json and update changed skins automatically.
    setInterval(() => {
        loadSkins();
    }, REFRESH_INTERVAL);

})();
