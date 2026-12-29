
/*
 * SolarTiers - Live Skin Display
 * Load AFTER fixes.js
 */

(() => {
  "use strict";

  const ROOT = new URL(".", document.currentScript?.src || location.href);

  const SKIN_FILES = [
    new URL("SolarTiers/data/skins.json", ROOT).href,
    new URL("data/skins.json", ROOT).href
  ];

  const REFRESH_TIME = 60 * 1000;

  const FALLBACK = "https://mc-heads.net/body/";

  let skins = new Map();
  let loading = null;
  let lastLoad = 0;

  const normalize = value =>
    String(value || "").trim().toLowerCase();

  function playerName(img) {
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
    if (
      !force &&
      Date.now() - lastLoad < REFRESH_TIME
    ) {
      return skins;
    }

    if (loading) return loading;

    loading = (async () => {
      for (const file of SKIN_FILES) {
        try {
          const response = await fetch(
            file + "?_=" + Date.now(),
            {
              cache: "no-store"
            }
          );

          if (!response.ok) continue;

          const data = await response.json();

          const next = new Map();

          for (const [name, value] of Object.entries(data)) {
            const entry =
              typeof value === "string"
                ? { h: value }
                : value;

            if (!entry?.h) continue;

            next.set(normalize(name), entry);
          }

          skins = next;
          lastLoad = Date.now();

          console.log(
            "[SolarTiers] Skins loaded:",
            skins.size
          );

          return skins;

        } catch (error) {
          console.warn(
            "[SolarTiers] Failed:",
            file,
            error
          );
        }
      }

      console.warn("[SolarTiers] No skins.json found.");

      return skins;
    })();

    try {
      return await loading;
    } finally {
      loading = null;
    }
  }

  function bustURL(name, entry) {
    const hash = entry?.h || "latest";

    return (
      "https://render.crafty.gg/3d/bust/" +
      encodeURIComponent(name) +
      "?v=" + encodeURIComponent(hash) +
      "&t=" + Date.now()
    );
  }

  function updateImage(img) {
    const name = playerName(img);

    if (!name) return;

    const entry = getSkin(name);

    if (!entry?.h) return;

    const marker =
      normalize(name) + ":" + entry.h;

    if (img.dataset.skinVersion === marker) {
      return;
    }

    img.dataset.skinVersion = marker;

    const url = bustURL(name, entry);

    img.onerror = () => {
      img.onerror = null;

      img.src =
        FALLBACK +
        encodeURIComponent(entry.u || name) +
        "/100?v=" +
        encodeURIComponent(entry.h) +
        "&t=" + Date.now();
    };

    img.src = url;
  }

  function updateImages() {
    document.querySelectorAll(
      "#content img.overall-avatar, #content img.pskin"
    ).forEach(updateImage);
  }

  async function refresh(force = false) {
    await loadSkins(force);
    updateImages();
  }

  window.SolarTiersSkins = {
    refresh: () => refresh(true),
    get: name => getSkin(name),
    bustURL: name => {
      const entry = getSkin(name);
      return entry ? bustURL(name, entry) : null;
    }
  };

  let observer;

  function start() {
    refresh(true);

    const content = document.getElementById("content");

    if (content) {
      observer = new MutationObserver(() => {
        updateImages();
      });

      observer.observe(content, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["src", "alt", "data-n", "data-username"]
      });
    }

    setInterval(() => {
      refresh(true);
    }, REFRESH_TIME);

    console.log("[SolarTiers] Live skin system started.");
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }
})();
