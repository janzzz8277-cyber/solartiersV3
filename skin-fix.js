
/*
 * SolarTiers - Live Skin Fix
 * Reads the latest skin hashes from data/skins.json.
 * Displays 3D player busts and refreshes images when the skin changes.
 *
 * Load this AFTER fixes.js.
 */

(() => {
  "use strict";

  const scriptURL = document.currentScript?.src || location.href;
  const scriptBase = new URL(".", scriptURL);

  const SKIN_FILES = [
    new URL("data/skins.json", scriptBase).href,
    new URL("SolarTiers/data/skins.json", scriptBase).href
  ];

  const SKIN_TTL = 60 * 1000;
  const FALLBACK = "https://mc-heads.net/body/";

  let skins = new Map();
  let lastLoad = 0;
  let loading = null;

  const normalize = value =>
    String(value || "").trim().toLowerCase();

  function getPlayerName(img) {
    return (
      img.dataset.n ||
      img.dataset.username ||
      (img.alt || "")
        .replace(/\s+(avatar|bust)$/i, "")
        .trim()
    );
  }

  function getSkin(name) {
    return skins.get(normalize(name)) || null;
  }

  async function loadSkins(force = false) {
    if (!force && Date.now() - lastLoad < SKIN_TTL) {
      return skins;
    }

    if (loading) return loading;

    loading = (async () => {
      for (const file of SKIN_FILES) {
        try {
          const response = await fetch(
            file + "?t=" + Date.now(),
            { cache: "no-store" }
          );

          if (!response.ok) continue;

          const data = await response.json();

          const next = new Map();

          for (const [name, value] of Object.entries(data)) {
            const entry =
              typeof value === "string"
                ? { h: value }
                : value;

            if (entry && entry.h) {
              next.set(normalize(name), entry);
            }
          }

          skins = next;
          lastLoad = Date.now();

          console.log(
            "[SolarTiers] Loaded skins:",
            skins.size
          );

          return skins;
        } catch (error) {
          console.warn(
            "[SolarTiers] Skin file failed:",
            file,
            error
          );
        }
      }

      return skins;
    })();

    try {
      return await loading;
    } finally {
      loading = null;
    }
  }

  function makeBustURL(name, entry) {
    const version = entry?.h || "latest";

    return (
      "https://render.crafty.gg/3d/bust/" +
      encodeURIComponent(name) +
      "?v=" +
      encodeURIComponent(version)
    );
  }

  function setBust(img, name, entry) {
    if (!name) return;

    const version = entry?.h || "latest";
    const marker = normalize(name) + ":" + version;

    if (img.dataset.skinVersion === marker) {
      return;
    }

    img.dataset.skinVersion = marker;

    const bustURL = makeBustURL(name, entry);

    img.onerror = () => {
      img.onerror = null;

      img.src =
        FALLBACK +
        encodeURIComponent(name) +
        "/100?v=" +
        encodeURIComponent(version);
    };

    img.src = bustURL;
  }

  function updateImages() {
    const images = document.querySelectorAll(
      "#content img.overall-avatar, #content img.pskin"
    );

    images.forEach(img => {
      const name = getPlayerName(img);

      if (!name) return;

      const entry = getSkin(name);

      setBust(img, name, entry);
    });
  }

  async function refresh(force = false) {
    await loadSkins(force);
    updateImages();
  }

  // Public functions for other SolarTiers scripts.
  window.SolarTiersSkins = {
    refresh: () => refresh(true),

    get: name => getSkin(name),

    bustURL: name => {
      const entry = getSkin(name);
      return makeBustURL(name, entry);
    }
  };

  // Watch for newly rendered players.
  const observer = new MutationObserver(() => {
    updateImages();
  });

  const start = async () => {
    await refresh(true);

    const content = document.getElementById("content");

    if (content) {
      observer.observe(content, {
        childList: true,
        subtree: true
      });
    }

    // Check GitHub skins.json every minute.
    setInterval(() => {
      refresh(true);
    }, SKIN_TTL);

    console.log("[SolarTiers] Skin system started.");
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {
      once: true
    });
  } else {
    start();
  }
})();
