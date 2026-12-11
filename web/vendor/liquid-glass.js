/* Liquid Glass (glassy-liquid SDK) — applicato alle superfici dell'interfaccia.
   Il file dell'SDK è locale, così l'app funziona anche senza rete. */
import { glass } from "./glassy-liquid.min.js";

const PANEL = { radius: 12, material: "clear", blur: 22, bezel: 14, refraction: 12, fill: "rgba(44,44,46,.8)", specular: 0.6 };
const CIRCLE = { radius: "circle", material: "regular", blur: 18, bezel: 10, refraction: 8, fill: "rgba(58,58,60,.88)", specular: 0.75 };

const TARGETS = [
  [".search", Object.assign({}, PANEL, { radius: 12, fill: "rgba(46,46,48,.92)", specular: 0.6 })],
  [".tabs", Object.assign({}, PANEL, { radius: 14, fill: "rgba(44,44,46,.72)" })],
  [".section-btn", { radius: 15, material: "regular", blur: 18, bezel: 9, refraction: 8, fill: "rgba(44,44,46,.72)", specular: 0.7 }],
  [".section-pop", Object.assign({}, PANEL, { radius: 14, fill: "rgba(26,26,28,.68)", bezel: 12, refraction: 10, specular: 0.5 })],
  [".rows", Object.assign({}, PANEL, { radius: 10 })],
  [".wbar", Object.assign({}, PANEL, { bezel: 16, refraction: 14 })],
  [".wlist", PANEL],
  [".wmonths", PANEL],
  [".wdata", PANEL],
  [".wfx", PANEL],
  [".mlist", PANEL],
  [".chart-wrap", PANEL],
  [".add", CIRCLE],
  ["#settingsBtn", CIRCLE],
  [".primary", { radius: 16, material: "regular", blur: 18, bezel: 10, refraction: 8, tint: "rgba(10,132,255,.92)" }]
];

const surfaces = new WeakMap();
let ready = false;

function reduced() {
  try {
    return window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
  } catch (e) { return false; }
}

function apply(root) {
  if (!ready || reduced()) return;
  TARGETS.forEach(([sel, opts]) => {
    (root || document).querySelectorAll(sel).forEach(el => {
      if (surfaces.has(el) || el.closest(".pay-overlay")) return;
      try {
        const s = glass(el, Object.assign({ appearance: "dark" }, opts));
        el.classList.add("gl");
        surfaces.set(el, s);
      } catch (e) { /* se l'SDK non parte, resta lo stile attuale */ }
    });
  });
}

function boot() {
  document.documentElement.style.setProperty("--glass-accent", "#0A84FF");
  document.documentElement.style.setProperty("--glass-appearance", "dark");
  document.documentElement.style.setProperty("--glass-font", "-apple-system, system-ui, sans-serif");
  ready = true;
  apply(document);
  let t = 0;
  const obs = new MutationObserver(() => {
    clearTimeout(t);
    t = setTimeout(() => apply(document), 120);
  });
  ["list", "sheetBody", "manageBody", "composer", "settings"].forEach(id => {
    const n = document.getElementById(id);
    if (n) obs.observe(n, { childList: true, subtree: true });
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
else boot();
