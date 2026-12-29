
// SolarTiers - Current Minecraft Skins + 3D Bust
// Load LAST, after fixes.js
// Remove old skin code from fixes.js and skin-live.js

(() => {
    "use strict";

    const SELECTOR = "#content img.overall-avatar";
    const REFRESH_TIME = 10 * 60 * 1000;

    // Get the real Minecraft username
    function getName(img) {
        return (
            img.dataset.n ||
            (img.alt || "").replace(/\s+(avatar|bust)$/i, "")
        ).trim();
    }

    // Add CSS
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

    // Load current 3D skin
    function updateSkin(img, force = false) {
        const name = getName(img);

        if (!name || !/^[a-zA-Z0-9_]{1,16}$/.test(name)) {
            return;
        }

        if (!force && img.dataset.crb === name) {
            return;
        }

        img.dataset.crb = name;
        img.dataset.skinFallback = "0";

        const version = Date.now();

        img.onerror = () => {
            if (img.dataset.crb !== name) return;

            if (img.dataset.skinFallback === "0") {
                img.dataset.skinFallback = "1";

                img.src =
                    "https://mc-heads.net/body/" +
                    encodeURIComponent(name) +
                    "/100?t=" + version;

                return;
            }

            img.onerror = null;
        };

        img.src =
            "https://render.crafty.gg/3d/bust/" +
            encodeURIComponent(name) +
            "?t=" + version;
    }

    // Update all player avatars
    function bustify() {
        document.querySelectorAll(SELECTOR).forEach(img => {
            updateSkin(img);
        });
    }

    // Watch for new players and changed names
    const observer = new MutationObserver(mutations => {
        let shouldUpdate = false;

        for (const mutation of mutations) {
            if (mutation.type === "childList") {
                shouldUpdate = true;
                break;
            }

            if (
                mutation.type === "attributes" &&
                (mutation.attributeName === "alt" ||
                 mutation.attributeName === "data-n")
            ) {
                shouldUpdate = true;
                break;
            }
        }

        if (shouldUpdate) {
            bustify();
        }
    });

    function start() {
        const content = document.querySelector("#content");

        if (!content) {
            setTimeout(start, 500);
            return;
        }

        bustify();

        observer.observe(content, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["alt", "data-n"]
        });
    }

    start();

    // Refresh current skins periodically
    setInterval(() => {
        document.querySelectorAll(SELECTOR).forEach(img => {
            updateSkin(img, true);
        });
    }, REFRESH_TIME);

})();
