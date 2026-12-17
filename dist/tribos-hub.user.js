// ==UserScript==
// @name         TRIBOS HUB
// @namespace    tribos-hub
// @version      3.5.1
// @author       Diogo Sobral
// @description  Hub profissional modular para Tribal Wars (AS Clandestino, Analytics, Renomeador, Cancel-Snipe e Precisão ao ms)
// @downloadURL  https://raw.githubusercontent.com/diogosob122/tribos-hub/main/dist/tribos-hub.protected.user.js
// @updateURL    https://raw.githubusercontent.com/diogosob122/tribos-hub/main/dist/tribos-hub.protected.user.js
// @match        https://*.tribalwars.com/*
// @match        https://*.tribalwars.com.pt/*
// @match        https://*.tribalwars.net/*
// @match        https://*.tribalwars.com.br/*
// @match        https://*.tribalwars.co.uk/*
// @match        https://*.tribalwars.us/*
// @grant        unsafeWindow
// ==/UserScript==

(function () {
  'use strict';

  class Theme {
    static loaded = false;
    static load() {
      if (this.loaded) return;
      this.loaded = true;
      const style = document.createElement("style");
      style.id = "tribos-hub-styles";
      style.textContent = `
/* ═══════════════════════════════════════════════════════════════════════════
   TRIBOS HUB — DESIGN SYSTEM "AEGIS OBSIDIAN" (Original Dark Tactical UI)
   4-Layer Depth · Forged Gold & Electric Teal · Strictly Tabular Numerals
   ═══════════════════════════════════════════════════════════════════════════ */

@keyframes th-pop-in {
    from { opacity: 0; transform: translateX(-50%) translateY(8px) scale(0.985); }
    to   { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
}

@keyframes th-fade-up {
    from { opacity: 0; transform: translateY(6px); }
    to   { opacity: 1; transform: translateY(0); }
}

@keyframes th-pulse-live {
    0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.55); }
    50%      { box-shadow: 0 0 0 5px rgba(16, 185, 129, 0); }
}

@keyframes th-pulse-alert {
    0%, 100% { box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.65); }
    50%      { box-shadow: 0 0 0 8px rgba(244, 63, 94, 0); }
}

#tribos-hub-root,
#tribos-hub-root * {
    box-sizing: border-box;
    font-family: "Plus Jakarta Sans", Inter, "Segoe UI", system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
}

/* ── THEME 1: AEGIS OBSIDIAN (Signature — Forged Gold + Electric Teal) ── */
#tribos-hub-root {
    --th-bg: #07090e;
    --th-glass: rgba(11, 15, 23, 0.92);
    --th-surface: #0e131e;
    --th-surface-2: #141b2a;
    --th-surface-3: #1c2538;
    --th-hairline: rgba(255, 255, 255, 0.065);
    --th-border: rgba(255, 255, 255, 0.085);
    --th-border-strong: rgba(255, 255, 255, 0.16);
    --th-text: #f3f6fb;
    --th-text-2: #cbd5e1;
    --th-muted: #8b9bb4;
    --th-dim: #5d6e87;

    --th-accent: #e5a93b;
    --th-accent-2: #f6ce74;
    --th-accent-fg: #0b0e14;
    --th-accent-glow: rgba(229, 169, 59, 0.24);
    --th-accent-soft: #2dd4bf;
    --th-teal: #14b8a6;

    --th-green: #10b981;
    --th-amber: #f59e0b;
    --th-red: #f43f5e;
    --th-purple: #a78bfa;
    --th-wood: #d29756;
    --th-clay: #de7550;
    --th-iron: #a8bbd0;

    --th-radius: 14px;
    --th-shadow-xl: 0 32px 90px rgba(0, 0, 0, 0.82), 0 0 0 1px rgba(255, 255, 255, 0.06);

    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 999990;
    color: var(--th-text);
    color-scheme: dark;
    font-size: 13px;
    line-height: 1.42;
}

/* ── CSS SHIELD: Anula totalmente vazamentos de CSS global do Tribal Wars (th bege, links castanhos, inputs, etc.) ── */
#tribos-hub-root table,
#tribos-hub-root thead,
#tribos-hub-root tbody,
#tribos-hub-root tfoot,
#tribos-hub-root tr,
#tribos-hub-root th,
#tribos-hub-root td {
    background-image: none !important;
    background-color: transparent !important;
    box-shadow: none;
    text-shadow: none !important;
    border-color: var(--th-border);
}
#tribos-hub-root a,
#tribos-hub-root a:link,
#tribos-hub-root a:visited {
    text-decoration: none;
}
#tribos-hub-root select option {
    background-color: #0e131e !important;
    color: #f3f6fb !important;
}
#tribos-hub-root code {
    background: rgba(255, 255, 255, 0.07);
    color: var(--th-accent-soft);
    padding: 1px 6px;
    border-radius: 5px;
    font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
    font-size: 11px;
    border: 1px solid var(--th-border);
}
#tribos-hub-root input[type="range"] {
    accent-color: var(--th-accent);
    background: transparent !important;
    border: none !important;
    padding: 4px 0 !important;
    box-shadow: none !important;
}

/* ── THEME 2: CARBON TEAL (Minimal Graphite + Electric Teal) ── */
#tribos-hub-root[data-theme="carbon"] {
    --th-bg: #080a0d;
    --th-glass: rgba(11, 14, 18, 0.93);
    --th-surface: #0f1318;
    --th-surface-2: #161b22;
    --th-surface-3: #202731;
    --th-accent: #14b8a6;
    --th-accent-2: #2dd4bf;
    --th-accent-fg: #041514;
    --th-accent-glow: rgba(20, 184, 166, 0.28);
    --th-accent-soft: #38bdf8;
}

/* ── THEME 3: CRIMSON FORGE (Volcanic Slate + Forged Crimson) ── */
#tribos-hub-root[data-theme="crimson"] {
    --th-bg: #09070a;
    --th-glass: rgba(16, 11, 15, 0.93);
    --th-surface: #140f15;
    --th-surface-2: #1c151e;
    --th-surface-3: #271e2a;
    --th-accent: #f43f5e;
    --th-accent-2: #fb7185;
    --th-accent-fg: #ffffff;
    --th-accent-glow: rgba(244, 63, 94, 0.28);
    --th-accent-soft: #f59e0b;
}

#tribos-hub-root svg {
    width: 16px;
    height: 16px;
    display: block;
    flex-shrink: 0;
}

.th-mono {
    font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace !important;
    font-variant-numeric: tabular-nums;
}

.th-unit-img {
    display: inline-block;
    vertical-align: middle;
    object-fit: contain;
}

/* ═══════════════════════════════════════════════════════════════════════════
   TACTICAL FLOATING DOCK (Bottom / Top / Left / Right + SVG Progress Rings)
   ═══════════════════════════════════════════════════════════════════════════ */
.th-dock {
    pointer-events: auto;
    position: fixed;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px 6px 7px;
    border-radius: 16px;
    background: var(--th-glass);
    backdrop-filter: blur(20px) saturate(150%);
    border: 1px solid var(--th-border-strong);
    box-shadow:
        0 18px 46px rgba(0, 0, 0, 0.72),
        inset 0 1px 0 var(--th-hairline);
    z-index: 999997;
    transition: all 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    --th-dock-btn-size: 36px;
}

.th-dock.th-dock-sm { --th-dock-btn-size: 31px; padding: 4px 8px 4px 5px; gap: 4px; border-radius: 13px; }
.th-dock.th-dock-lg { --th-dock-btn-size: 42px; padding: 7px 12px 7px 8px; gap: 7px; border-radius: 18px; }

/* Horizontal positions */
.th-dock.th-dock-bottom {
    left: 50%;
    bottom: 14px;
    transform: translateX(-50%);
    max-width: calc(100vw - 24px);
}
.th-dock.th-dock-top {
    left: 50%;
    top: 10px;
    transform: translateX(-50%);
    max-width: calc(100vw - 24px);
}

/* Vertical positions */
.th-dock.th-dock-left,
.th-dock.th-dock-right {
    top: 50%;
    transform: translateY(-50%);
    flex-direction: column;
    padding: 7px 6px 10px;
    max-height: calc(100vh - 28px);
}
.th-dock.th-dock-left { left: 12px; }
.th-dock.th-dock-right { right: 12px; }

.th-dock.th-dock-left .th-dock-divider,
.th-dock.th-dock-right .th-dock-divider {
    width: 22px;
    height: 1px;
    margin: 2px 0;
}
.th-dock.th-dock-left .th-dock-items,
.th-dock.th-dock-right .th-dock-items {
    flex-direction: column;
    overflow-x: visible;
    overflow-y: auto;
    padding: 0 2px;
}

.th-dock-brand {
    width: var(--th-dock-btn-size);
    height: var(--th-dock-btn-size);
    border-radius: 11px;
    border: 1.5px solid var(--th-accent);
    background: linear-gradient(145deg, var(--th-accent), #8b5a12);
    color: var(--th-accent-fg);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    box-shadow: 0 0 18px var(--th-accent-glow);
    transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
    flex-shrink: 0;
}
.th-dock-brand:hover { transform: scale(1.08); box-shadow: 0 0 24px var(--th-accent-glow); }
.th-dock-brand.is-paused {
    border-color: var(--th-amber);
    background: linear-gradient(145deg, #b45309, #451a03);
    color: #fef3c7;
}
.th-dock-brand.is-alert {
    border-color: var(--th-red);
    background: linear-gradient(145deg, #e11d48, #4c0519);
    color: #fff;
    animation: th-pulse-alert 1.5s infinite;
}

.th-dock-divider {
    width: 1px;
    height: 22px;
    background: var(--th-border-strong);
    margin: 0 2px;
    flex-shrink: 0;
}

.th-dock-items {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 3px 1px;
}
.th-dock-items::-webkit-scrollbar { display: none; }

.th-dock-btn {
    position: relative;
    width: var(--th-dock-btn-size);
    height: var(--th-dock-btn-size);
    border-radius: 11px;
    border: 1px solid transparent;
    background: rgba(255, 255, 255, 0.025);
    color: var(--th-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
    flex-shrink: 0;
}
.th-dock-btn:hover {
    background: rgba(255, 255, 255, 0.09);
    border-color: var(--th-border-strong);
    color: #fff;
    transform: translateY(-2px);
}
.th-dock.th-dock-left .th-dock-btn:hover,
.th-dock.th-dock-right .th-dock-btn:hover { transform: scale(1.07); }

.th-dock-btn.is-current {
    background: linear-gradient(145deg, var(--th-accent), color-mix(in srgb, var(--th-accent) 72%, #000));
    color: var(--th-accent-fg);
    border-color: var(--th-accent-2);
    box-shadow: 0 0 18px var(--th-accent-glow);
}
.th-dock-btn.is-enabled:not(.is-current) {
    color: var(--th-text);
    background: rgba(255, 255, 255, 0.055);
    border-color: rgba(255, 255, 255, 0.08);
}
.th-dock-btn.is-running:not(.is-current) {
    border-color: rgba(16, 185, 129, 0.55);
    color: #fff;
    background: rgba(16, 185, 129, 0.12);
}
.th-dock-btn.is-alert {
    border-color: var(--th-red);
    background: rgba(244, 63, 94, 0.25);
    color: #fff;
    animation: th-pulse-alert 1.6s infinite;
}

/* SVG Circular Progress Ring around active Dock icons */
.th-dock-ring {
    position: absolute;
    inset: -2px;
    width: calc(100% + 4px) !important;
    height: calc(100% + 4px) !important;
    pointer-events: none;
    transform: rotate(-90deg);
}
.th-dock-ring-bg {
    fill: none;
    stroke: rgba(255, 255, 255, 0.08);
    stroke-width: 2;
}
.th-dock-ring-fg {
    fill: none;
    stroke: var(--th-accent-soft);
    stroke-width: 2.2;
    stroke-linecap: round;
    transition: stroke-dashoffset 0.5s linear;
}
.th-dock-btn.is-current .th-dock-ring-fg { stroke: var(--th-accent-fg); }

.th-dock-dot {
    position: absolute;
    top: 3px;
    right: 3px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--th-green);
    animation: th-pulse-live 2s infinite;
}

.th-dock-badge {
    position: absolute;
    top: -5px;
    right: -5px;
    min-width: 17px;
    height: 17px;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--th-accent);
    color: var(--th-accent-fg);
    border: 1.5px solid var(--th-bg);
    font-size: 9.5px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
.th-dock-btn.is-alert .th-dock-badge { background: var(--th-red); color: #fff; }

.th-dock-timer {
    position: absolute;
    bottom: -6px;
    left: 50%;
    transform: translateX(-50%);
    padding: 1px 5px;
    border-radius: 999px;
    background: #06221c;
    border: 1px solid rgba(45, 212, 191, 0.7);
    color: #99f6e4;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-variant-numeric: tabular-nums;
    font-size: 8.5px;
    font-weight: 700;
    white-space: nowrap;
    letter-spacing: -0.02em;
}

.th-dock-toggle {
    width: 26px;
    height: 26px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: var(--th-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
}
.th-dock-toggle:hover { color: #fff; background: rgba(255, 255, 255, 0.08); }

/* ═══════════════════════════════════════════════════════════════════════════
   IN-PAGE CONTEXTUAL BANNER (Discreet floating pill for disabled screen tools)
   ═══════════════════════════════════════════════════════════════════════════ */
.th-context-strip {
    pointer-events: auto;
    position: fixed;
    top: 12px;
    right: 16px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px 7px 12px;
    border-radius: 12px;
    background: var(--th-glass);
    backdrop-filter: blur(18px);
    border: 1px solid var(--th-border-strong);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6), inset 0 1px 0 var(--th-hairline);
    color: var(--th-text-2);
    font-size: 11.5px;
    z-index: 999994;
    animation: th-fade-up 0.2s ease;
    max-width: min(460px, calc(100vw - 24px));
}
.th-context-strip.is-hidden { display: none; }
.th-context-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--th-accent);
    box-shadow: 0 0 8px var(--th-accent-glow);
    flex-shrink: 0;
}
.th-context-label {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.th-context-label strong { color: #fff; font-weight: 700; }

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN HUB COMMAND WINDOW (Aegis Obsidian Shell + Peek Mode)
   ═══════════════════════════════════════════════════════════════════════════ */
.th-window {
    pointer-events: auto;
    position: fixed;
    top: 22px;
    left: 50%;
    transform: translateX(-50%);
    width: 1160px;
    max-width: calc(100vw - 28px);
    height: calc(100vh - 96px);
    min-height: 520px;
    background: var(--th-glass);
    backdrop-filter: blur(24px) saturate(145%);
    border: 1px solid var(--th-border-strong);
    border-radius: var(--th-radius);
    box-shadow: var(--th-shadow-xl), inset 0 1px 0 var(--th-hairline);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    z-index: 999995;
    animation: th-pop-in 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    transition: opacity 0.16s ease, filter 0.16s ease;
}

/* Subtle forged top accent edge */
.th-window::before {
    content: "";
    position: absolute;
    top: 0;
    left: 12%;
    right: 12%;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--th-accent), var(--th-accent-soft), transparent);
    opacity: 0.7;
    pointer-events: none;
    z-index: 3;
}

.th-window.is-maximized {
    top: 10px;
    width: calc(100vw - 20px);
    height: calc(100vh - 20px);
    border-radius: 12px;
}

.th-window.is-hidden { display: none; }

/* Peek Mode — lets player inspect map/game underneath without closing Hub */
.th-window.is-peeking {
    opacity: 0.14 !important;
    backdrop-filter: none !important;
    pointer-events: none !important;
}
.th-window.is-peeking .th-peek-btn {
    pointer-events: auto !important;
    opacity: 1 !important;
    background: var(--th-accent) !important;
    color: var(--th-accent-fg) !important;
}

.th-shell-body {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
}

/* ── SIDEBAR (Command Rail) ── */
.th-sidebar {
    width: 248px;
    background: linear-gradient(180deg, rgba(14, 19, 30, 0.94) 0%, rgba(9, 12, 19, 0.97) 100%);
    border-right: 1px solid var(--th-border);
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    transition: width 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.th-sidebar.is-collapsed { width: 64px; }

.th-sb-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 13px 12px 9px;
}
.th-sb-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.th-sb-logo {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: linear-gradient(145deg, var(--th-accent), #8b5a12);
    color: var(--th-accent-fg);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 4px 16px var(--th-accent-glow);
}
.th-sb-title {
    font-weight: 800;
    font-size: 14px;
    letter-spacing: -0.015em;
    color: #fff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.th-sb-sub {
    font-size: 11px;
    color: var(--th-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.th-sb-search { padding: 0 10px 9px; }
.th-search-box {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 6px 9px;
    border-radius: 9px;
    background: rgba(5, 7, 12, 0.68);
    border: 1px solid var(--th-border);
    color: var(--th-muted);
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.th-search-box:focus-within {
    border-color: var(--th-accent);
    box-shadow: 0 0 0 2px var(--th-accent-glow);
}
.th-search-box input {
    flex: 1;
    min-width: 0;
    background: transparent;
    border: none;
    outline: none;
    color: var(--th-text);
    font-size: 12px;
}
.th-kbd {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 9.5px;
    font-weight: 700;
    padding: 2px 5px;
    border-radius: 5px;
    background: var(--th-surface-2);
    color: var(--th-muted);
    border: 1px solid var(--th-border);
    white-space: nowrap;
}

.th-sb-nav-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5px;
    padding: 0 10px 10px;
    border-bottom: 1px solid var(--th-border);
}
.th-nav-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 9px;
    border-radius: 9px;
    border: 1px solid transparent;
    background: rgba(255, 255, 255, 0.03);
    color: var(--th-text-2);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
    transition: all 0.15s ease;
}
.th-nav-pill:hover {
    background: var(--th-surface-3);
    border-color: var(--th-border);
    color: #fff;
}
.th-nav-pill.is-active {
    background: linear-gradient(135deg, var(--th-accent), color-mix(in srgb, var(--th-accent) 78%, #000));
    color: var(--th-accent-fg);
    font-weight: 700;
    box-shadow: 0 4px 14px var(--th-accent-glow);
}
.th-nav-pill svg { width: 14px; height: 14px; }

.th-sb-scroll { flex: 1; overflow-y: auto; padding: 8px; }
.th-sb-scroll::-webkit-scrollbar { width: 5px; }
.th-sb-scroll::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.12); border-radius: 99px; }

.th-sb-cat {
    font-size: 9.5px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.09em;
    color: var(--th-dim);
    padding: 10px 8px 4px;
}

.th-sb-tool {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 6px 8px;
    border-radius: 9px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--th-text-2);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    text-align: left;
    margin-bottom: 2px;
    transition: all 0.14s ease;
}
.th-sb-tool:hover { background: rgba(255, 255, 255, 0.05); color: #fff; }
.th-sb-tool.is-active {
    background: linear-gradient(90deg, rgba(229, 169, 59, 0.16), rgba(229, 169, 59, 0.04));
    border-color: rgba(229, 169, 59, 0.34);
    color: #fff;
    font-weight: 700;
}
#tribos-hub-root[data-theme="carbon"] .th-sb-tool.is-active {
    background: linear-gradient(90deg, rgba(20, 184, 166, 0.18), rgba(20, 184, 166, 0.04));
    border-color: rgba(45, 212, 191, 0.36);
}
#tribos-hub-root[data-theme="crimson"] .th-sb-tool.is-active {
    background: linear-gradient(90deg, rgba(244, 63, 94, 0.2), rgba(244, 63, 94, 0.04));
    border-color: rgba(251, 113, 133, 0.38);
}

.th-sb-tool-icon {
    width: 23px;
    height: 23px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
}
.th-sb-tool-icon svg { width: 12px; height: 12px; }
.th-sb-tool-name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.th-live-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--th-green);
    box-shadow: 0 0 8px var(--th-green);
    flex-shrink: 0;
}

.th-sb-footer {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px;
    padding: 8px;
    border-top: 1px solid var(--th-border);
}
.th-footer-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    padding: 6px 3px;
    border-radius: 9px;
    border: 1px solid transparent;
    background: rgba(255, 255, 255, 0.03);
    color: var(--th-muted);
    font-size: 10.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.14s ease;
}
.th-footer-btn:hover,
.th-footer-btn.is-active {
    color: #fff;
    background: var(--th-surface-3);
    border-color: var(--th-border-strong);
}

.th-sidebar.is-collapsed .th-sb-title,
.th-sidebar.is-collapsed .th-sb-sub,
.th-sidebar.is-collapsed .th-sb-search,
.th-sidebar.is-collapsed .th-sb-cat,
.th-sidebar.is-collapsed .th-sb-tool-name,
.th-sidebar.is-collapsed .th-nav-pill span,
.th-sidebar.is-collapsed .th-footer-btn span { display: none; }
.th-sidebar.is-collapsed .th-sb-nav-grid,
.th-sidebar.is-collapsed .th-sb-footer { grid-template-columns: 1fr; }
.th-sidebar.is-collapsed .th-nav-pill,
.th-sidebar.is-collapsed .th-sb-tool { justify-content: center; padding: 7px; }

/* ── MAIN WORKSPACE ── */
.th-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    background: radial-gradient(ellipse 80% 40% at 50% -10%, rgba(229, 169, 59, 0.06), transparent 65%), var(--th-bg);
}
#tribos-hub-root[data-theme="carbon"] .th-main {
    background: radial-gradient(ellipse 80% 40% at 50% -10%, rgba(20, 184, 166, 0.07), transparent 65%), var(--th-bg);
}
#tribos-hub-root[data-theme="crimson"] .th-main {
    background: radial-gradient(ellipse 80% 40% at 50% -10%, rgba(244, 63, 94, 0.07), transparent 65%), var(--th-bg);
}

.th-topbar {
    height: 48px;
    padding: 0 14px;
    border-bottom: 1px solid var(--th-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    background: rgba(12, 16, 25, 0.85);
    cursor: move;
    user-select: none;
    flex-shrink: 0;
}
.th-topbar-left, .th-topbar-right { display: flex; align-items: center; gap: 7px; min-width: 0; }

.th-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.11);
    border: 1px solid rgba(16, 185, 129, 0.34);
    color: #34d399;
    font-size: 11.5px;
    font-weight: 700;
    white-space: nowrap;
}
.th-status-pill.is-paused { background: rgba(245, 158, 11, 0.12); border-color: rgba(245, 158, 11, 0.36); color: #fbbf24; }
.th-status-pill.is-alert { background: rgba(244, 63, 94, 0.16); border-color: rgba(244, 63, 94, 0.45); color: #fda4af; }

.th-cmd-trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 9px;
    border-radius: 8px;
    border: 1px solid var(--th-border-strong);
    background: rgba(255, 255, 255, 0.035);
    color: var(--th-muted);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
}
.th-cmd-trigger:hover {
    color: #fff;
    border-color: var(--th-accent);
    background: rgba(255, 255, 255, 0.07);
}
.th-cmd-trigger svg { width: 13px; height: 13px; }

.th-content {
    flex: 1;
    overflow-y: auto;
    padding: 16px 20px 28px;
}
.th-content::-webkit-scrollbar { width: 6px; }
.th-content::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.13); border-radius: 99px; }

/* ── MODULE HEADER & LIVE TELEMETRY STRIP ── */
.th-mod-titlebar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
}
.th-mod-title-left { display: flex; align-items: center; gap: 11px; min-width: 0; }
.th-mod-title { font-size: 16.5px; font-weight: 800; letter-spacing: -0.02em; color: #fff; }
.th-mod-sub { font-size: 11.5px; color: var(--th-muted); }

.th-mod-statusbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 12px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    box-shadow: inset 0 1px 0 var(--th-hairline);
    margin-bottom: 10px;
}
.th-mod-status-left {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    font-size: 12px;
}
.th-mod-status-right {
    display: flex;
    align-items: center;
    gap: 10px;
}
.th-saved-label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11.5px;
    color: var(--th-accent-soft);
    white-space: nowrap;
}
.th-saved-label svg { width: 13px; height: 13px; }

.th-info-strip {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    padding: 9px 13px;
    border-radius: 10px;
    background: rgba(45, 212, 191, 0.045);
    border: 1px solid rgba(45, 212, 191, 0.16);
    color: var(--th-text-2);
    font-size: 11.5px;
    margin-bottom: 14px;
}
.th-info-strip svg { color: var(--th-accent-soft); margin-top: 1px; }

/* ── MODULE HORIZONTAL SEGMENTED SUB-TABS (Full Width Content!) ── */
.th-subtabs-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    padding: 4px;
    border-radius: 11px;
    background: rgba(5, 7, 12, 0.55);
    border: 1px solid var(--th-border);
    margin-bottom: 14px;
    width: fit-content;
    max-width: 100%;
}
.th-subtab-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 7px 13px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--th-muted);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
}
.th-subtab-pill:hover { color: #fff; background: rgba(255, 255, 255, 0.05); }
.th-subtab-pill.is-active {
    background: var(--th-surface-2);
    border-color: rgba(229, 169, 59, 0.35);
    color: #fff;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35), inset 0 1px 0 var(--th-hairline);
}
.th-subtab-pill.is-active svg { color: var(--th-accent); }
.th-subnav-badge {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-variant-numeric: tabular-nums;
    font-size: 10px;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    color: var(--th-text-2);
}
.th-subtab-pill.is-active .th-subnav-badge {
    background: var(--th-accent-glow);
    color: var(--th-accent-2);
}

/* Legacy split layout compatibility */
.th-mod-split { display: grid; grid-template-columns: 164px 1fr; gap: 14px; align-items: start; }
.th-subnav { display: flex; flex-direction: column; gap: 4px; }
.th-subnav-btn {
    display: flex; align-items: center; gap: 8px; padding: 8px 10px;
    border-radius: 9px; border: 1px solid transparent; background: transparent;
    color: var(--th-muted); font-size: 12px; font-weight: 600; cursor: pointer; text-align: left;
}
.th-subnav-btn:hover { background: var(--th-surface); color: #fff; }
.th-subnav-btn.is-active { background: var(--th-surface-2); border-color: var(--th-border-strong); color: #fff; }
.th-mod-pane { min-width: 0; }

/* ── COMMAND PALETTE (Ctrl+K Spotlight) ── */
.th-cmd-backdrop {
    pointer-events: auto;
    position: fixed;
    inset: 0;
    background: rgba(3, 5, 10, 0.68);
    backdrop-filter: blur(8px);
    z-index: 999998;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: min(14vh, 110px);
}
.th-cmd-backdrop.is-hidden { display: none; }
.th-cmd-modal {
    width: 560px;
    max-width: calc(100vw - 24px);
    background: #0d121d;
    border: 1px solid var(--th-border-strong);
    border-radius: 15px;
    box-shadow: 0 30px 90px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(229, 169, 59, 0.18);
    overflow: hidden;
    animation: th-fade-up 0.14s ease;
}
.th-cmd-head {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 15px;
    border-bottom: 1px solid var(--th-border);
    color: var(--th-accent);
}
.th-cmd-head input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: #fff;
    font-size: 14px;
    font-weight: 500;
}
.th-cmd-list {
    max-height: 360px;
    overflow-y: auto;
    padding: 6px;
}
.th-cmd-group {
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--th-dim);
    padding: 8px 10px 4px;
}
.th-cmd-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 9px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--th-text-2);
    font-size: 12.5px;
    cursor: pointer;
    text-align: left;
    transition: all 0.1s ease;
}
.th-cmd-item:hover,
.th-cmd-item.is-selected {
    background: var(--th-surface-2);
    border-color: rgba(229, 169, 59, 0.32);
    color: #fff;
}
.th-cmd-item-sub {
    margin-left: auto;
    font-size: 11px;
    color: var(--th-muted);
}
.th-cmd-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 14px;
    border-top: 1px solid var(--th-border);
    background: rgba(5, 7, 12, 0.6);
    color: var(--th-dim);
    font-size: 10.5px;
}

/* ── MODE CARDS & MODEL PILLS ── */
.th-mode-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
.th-mode-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px 15px;
    border-radius: 12px;
    border: 1px solid var(--th-border);
    background: var(--th-surface);
    color: var(--th-text);
    text-align: left;
    cursor: pointer;
    transition: all 0.16s ease;
    box-shadow: inset 0 1px 0 var(--th-hairline);
}
.th-mode-card:hover { border-color: var(--th-border-strong); background: var(--th-surface-2); }
.th-mode-card.is-selected {
    border-color: var(--th-accent);
    background: linear-gradient(135deg, rgba(229, 169, 59, 0.12), rgba(14, 19, 30, 0.95));
    box-shadow: 0 0 0 1px var(--th-accent-glow), inset 0 1px 0 rgba(246, 206, 116, 0.25);
}
.th-mode-badges { display: inline-flex; gap: 4px; flex-shrink: 0; }
.th-mode-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.th-mode-text strong { font-size: 13px; color: #fff; }
.th-mode-text span { font-size: 11.5px; color: var(--th-muted); }
.th-in-use {
    font-size: 10.5px;
    font-weight: 700;
    color: var(--th-accent-2);
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--th-accent-glow);
    white-space: nowrap;
}

.th-model-pill {
    width: 23px;
    height: 23px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 800;
    color: #fff;
    flex-shrink: 0;
}
.th-model-pill.is-a { background: #10b981; }
.th-model-pill.is-b { background: #0ea5e9; }
.th-model-pill.is-c { background: #f59e0b; color: #090d14; }
.th-model-pill.is-s { background: #f43f5e; }

.th-unit-input {
    width: 58px;
    padding: 5px 6px;
    border-radius: 7px;
    border: 1px solid var(--th-border-strong);
    background: rgba(5, 7, 12, 0.72);
    color: #fff;
    text-align: center;
    font-size: 12px;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-variant-numeric: tabular-nums;
}
.th-unit-input:focus { outline: none; border-color: var(--th-accent); box-shadow: 0 0 0 2px var(--th-accent-glow); }

.th-divider { height: 1px; background: var(--th-border); margin: 14px 0; }
.th-comp-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px; }
.th-comp-col { display: flex; flex-direction: column; gap: 11px; }
.th-inline-controls { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
.th-inline-field { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--th-text-2); }
.th-inline-toggle { display: inline-flex; align-items: center; gap: 9px; font-size: 12.5px; color: var(--th-text-2); cursor: pointer; }

.th-c-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding-top: 4px; }
.th-unit-toggles { display: inline-flex; gap: 5px; }
.th-unit-toggle {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    border: 1px solid var(--th-border);
    background: rgba(5, 7, 12, 0.65);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    opacity: 0.42;
    transition: all 0.14s ease;
}
.th-unit-toggle.is-active { opacity: 1; border-color: var(--th-accent); background: var(--th-accent-glow); }

.th-feature-row-panel { padding: 14px 16px; }
.th-feature-head { display: flex; align-items: center; gap: 12px; }
.th-feature-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: var(--th-surface-2);
    border: 1px solid var(--th-border);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--th-accent);
    flex-shrink: 0;
}
.th-feature-body { flex: 1; min-width: 0; }
.th-feature-title { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.th-feature-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.th-wall-editor { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--th-border); }

.th-quick-abc { display: inline-flex; gap: 4px; }
.th-abc-btn {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    border: none;
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    transition: transform 0.12s ease, filter 0.12s ease;
}
.th-abc-btn:hover { transform: scale(1.08); filter: brightness(1.1); }
.th-abc-btn.is-a { background: #10b981; }
.th-abc-btn.is-b { background: #0ea5e9; }
.th-abc-btn.is-c { background: #f59e0b; color: #0b0e14; }
.th-abc-btn.is-del { background: #263143; color: #cbd5e1; }
.th-row-dim { opacity: 0.45; }

/* ── FIXED TECHNICAL FOOTER ── */
.th-tech-footer {
    height: 40px;
    padding: 0 14px;
    border-top: 1px solid var(--th-border);
    background: rgba(6, 8, 13, 0.96);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-shrink: 0;
    font-size: 11.5px;
}
.th-footer-left { display: flex; align-items: center; gap: 8px; color: var(--th-muted); min-width: 0; }
.th-footer-left strong { color: var(--th-text); }
.th-footer-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--th-border);
    font-size: 10.5px;
    color: var(--th-muted);
}
.th-footer-right { display: flex; align-items: center; gap: 12px; }
.th-browser-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 8px;
    border: 1px solid rgba(45, 212, 191, 0.4);
    background: rgba(20, 184, 166, 0.16);
    color: #99f6e4;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.15s ease;
}
.th-browser-btn:hover { background: rgba(20, 184, 166, 0.28); color: #fff; }
.th-browser-btn svg { width: 13px; height: 13px; }
.th-server-clock {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 3px 10px;
    border-radius: 8px;
    background: rgba(5, 7, 12, 0.8);
    border: 1px solid var(--th-border);
    color: var(--th-muted);
}
.th-server-clock svg { width: 13px; height: 13px; color: var(--th-accent-soft); }
.th-server-clock strong {
    color: var(--th-accent-soft);
    font-size: 12.5px;
    letter-spacing: 0.03em;
}

/* ── ANALYTICS CHARTS & GRIDS ── */
.th-analytics-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
.th-svg-chart { width: 100%; height: 155px; display: block; }
.th-chart-empty { padding: 28px 12px; text-align: center; color: var(--th-dim); font-size: 12px; }
.th-donut-wrap { display: flex; align-items: center; gap: 18px; }
.th-donut-svg { width: 120px; height: 120px; flex-shrink: 0; }
.th-donut-legend { flex: 1; display: flex; flex-direction: column; gap: 7px; font-size: 12px; }
.th-legend-row { display: flex; align-items: center; gap: 8px; }
.th-legend-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
.th-legend-name { flex: 1; color: var(--th-muted); }

/* ── SHARED PREMIUM COMPONENTS ── */
.th-icon-btn {
    width: 29px;
    height: 29px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--th-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: all 0.14s ease;
}
.th-icon-btn:hover { background: var(--th-surface-2); color: #fff; border-color: var(--th-border); }

.th-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.th-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 11px;
    border-radius: 999px;
    border: 1px solid var(--th-border);
    background: var(--th-surface);
    color: var(--th-text-2);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.14s ease;
}
.th-chip:hover { border-color: var(--th-border-strong); color: #fff; }
.th-chip.is-active {
    background: var(--th-surface-2);
    border-color: var(--th-accent);
    color: #fff;
    box-shadow: 0 0 0 1px var(--th-accent-glow);
}
.th-chip-count { font-family: "JetBrains Mono", Consolas, monospace; font-size: 10px; color: var(--th-muted); }

.th-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 12px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    box-shadow: inset 0 1px 0 var(--th-hairline);
    margin-bottom: 12px;
    color: var(--th-text-2);
    font-size: 12px;
}

.th-kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
.th-kpi-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px 14px;
    border-radius: 12px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    box-shadow: inset 0 1px 0 var(--th-hairline);
    transition: border-color 0.16s ease, transform 0.16s ease;
}
.th-kpi-card:hover { border-color: var(--th-border-strong); transform: translateY(-1px); }
.th-kpi-icon {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
}
.th-kpi-val { font-size: 17px; font-weight: 800; color: #fff; line-height: 1.15; font-variant-numeric: tabular-nums; }
.th-kpi-label { font-size: 11px; color: var(--th-muted); }

.th-section-label {
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--th-muted);
    margin: 14px 0 7px;
}
.th-tool-list {
    display: flex;
    flex-direction: column;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    border-radius: 13px;
    overflow: hidden;
    box-shadow: inset 0 1px 0 var(--th-hairline);
}
.th-tool-row {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 10px 14px;
    border-bottom: 1px solid var(--th-border);
    transition: background 0.13s ease;
}
.th-tool-row:last-child { border-bottom: none; }
.th-tool-row:hover { background: rgba(255, 255, 255, 0.03); }
.th-tool-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
    cursor: pointer;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24);
}
.th-tool-info { flex: 1 1 200px; min-width: 0; cursor: pointer; }
.th-tool-name { font-weight: 700; font-size: 13px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.th-tool-desc { font-size: 11.5px; color: var(--th-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.th-screen-tag {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--th-muted);
    white-space: nowrap;
    max-width: 145px;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 3px 9px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--th-border);
    flex-shrink: 0;
}
.th-run-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
    background: rgba(148, 163, 184, 0.1);
    color: var(--th-muted);
    flex-shrink: 0;
}
.th-run-pill.is-running { background: rgba(16, 185, 129, 0.16); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.28); }
.th-run-pill.is-armed { background: rgba(229, 169, 59, 0.14); color: var(--th-accent-2); border: 1px solid rgba(229, 169, 59, 0.26); }
.th-row-actions { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }

/* Tactile Spring Switch */
.th-switch { position: relative; display: inline-block; width: 40px; height: 22px; cursor: pointer; flex-shrink: 0; }
.th-switch input { opacity: 0; width: 0; height: 0; }
.th-slider {
    position: absolute;
    inset: 0;
    background: #222d40;
    border: 1px solid var(--th-border-strong);
    border-radius: 999px;
    transition: background 0.2s ease, border-color 0.2s ease;
}
.th-slider::before {
    content: "";
    position: absolute;
    height: 15px;
    width: 15px;
    left: 3px;
    bottom: 2.5px;
    background: #e2e8f0;
    border-radius: 50%;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.45);
    transition: transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s ease;
}
.th-switch input:checked + .th-slider {
    background: var(--th-green);
    border-color: rgba(52, 211, 153, 0.6);
    box-shadow: 0 0 12px rgba(16, 185, 129, 0.3);
}
.th-switch input:checked + .th-slider::before { transform: translateX(18px); background: #fff; }

.th-panel {
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    border-radius: 13px;
    padding: 15px 17px;
    margin-bottom: 12px;
    box-shadow: inset 0 1px 0 var(--th-hairline);
}
.th-panel-title {
    font-size: 13px;
    font-weight: 800;
    letter-spacing: -0.01em;
    color: #fff;
    margin-bottom: 11px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.th-kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 12px; }
.th-mini-stat {
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    border-radius: 11px;
    padding: 11px 14px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    box-shadow: inset 0 1px 0 var(--th-hairline);
}
.th-mini-label { font-size: 11px; color: var(--th-muted); }
.th-mini-val { font-size: 17px; font-weight: 800; color: #fff; font-variant-numeric: tabular-nums; }

.th-form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.th-grid-3 { grid-template-columns: repeat(3, 1fr); }
.th-field { display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: var(--th-muted); font-weight: 600; }
.th-input, .th-textarea {
    width: 100%;
    padding: 8px 11px;
    border-radius: 9px;
    border: 1px solid var(--th-border-strong);
    background: rgba(5, 7, 12, 0.72);
    color: var(--th-text);
    font-size: 12.5px;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.th-input:focus, .th-textarea:focus {
    border-color: var(--th-accent);
    box-shadow: 0 0 0 2px var(--th-accent-glow);
}
.th-input-sm { width: 72px; padding: 5px 8px; }
.th-textarea { resize: vertical; font-family: inherit; }

.th-check-row { display: flex; flex-direction: column; gap: 8px; margin-top: 11px; }
.th-check { display: flex; align-items: center; gap: 8px; cursor: pointer; color: var(--th-text-2); font-size: 12px; }
.th-check input { width: 15px; height: 15px; accent-color: var(--th-accent); }

.th-btn-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.th-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 9px;
    border: 1px solid transparent;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.15s ease;
}
.th-btn:disabled { opacity: 0.42; cursor: not-allowed; }
.th-btn-primary,
#tribos-hub-root a.th-btn-primary {
    background: linear-gradient(135deg, var(--th-accent), color-mix(in srgb, var(--th-accent) 78%, #000)) !important;
    color: var(--th-accent-fg) !important;
    border-color: rgba(255, 255, 255, 0.16);
    box-shadow: 0 4px 14px var(--th-accent-glow);
}
.th-btn-primary:hover:not(:disabled),
#tribos-hub-root a.th-btn-primary:hover { filter: brightness(1.08); transform: translateY(-1px); color: var(--th-accent-fg) !important; }
.th-btn-danger,
#tribos-hub-root a.th-btn-danger { background: var(--th-red) !important; color: #fff !important; }
.th-btn-danger:hover:not(:disabled) { filter: brightness(1.08); }
.th-btn-ghost,
#tribos-hub-root a.th-btn-ghost {
    background: var(--th-surface-2) !important;
    border-color: var(--th-border-strong);
    color: var(--th-text-2) !important;
}
.th-btn-ghost:hover:not(:disabled),
#tribos-hub-root a.th-btn-ghost:hover { background: var(--th-surface-3) !important; color: #fff !important; border-color: rgba(255, 255, 255, 0.24); }
.th-btn-xs { padding: 4px 10px; font-size: 11px; border-radius: 7px; }

.th-table-wrap {
    overflow-x: auto;
    border: 1px solid var(--th-border);
    border-radius: 11px;
    background: rgba(6, 9, 15, 0.52);
}
#tribos-hub-root .th-table {
    width: 100%;
    border-collapse: separate !important;
    border-spacing: 0 !important;
    font-size: 12px;
    color: var(--th-text);
}
#tribos-hub-root .th-table thead tr th {
    background-color: rgba(20, 27, 42, 0.92) !important;
    background-image: none !important;
    color: #9fb0c8 !important;
    font-weight: 700 !important;
    font-size: 10.5px !important;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 9px 10px !important;
    border-bottom: 1px solid var(--th-border-strong) !important;
    text-align: left;
    vertical-align: middle;
}
#tribos-hub-root .th-table thead tr th:first-child { border-top-left-radius: 10px; }
#tribos-hub-root .th-table thead tr th:last-child { border-top-right-radius: 10px; }
#tribos-hub-root .th-table tbody td {
    padding: 8px 10px !important;
    border-bottom: 1px solid var(--th-border) !important;
    color: var(--th-text) !important;
    vertical-align: middle;
    transition: background-color 0.12s ease;
}
#tribos-hub-root .th-table tbody tr:last-child td { border-bottom: none !important; }
#tribos-hub-root .th-table tbody tr:hover td { background-color: rgba(255, 255, 255, 0.032) !important; }
#tribos-hub-root .th-table tbody tr.is-selected td { background-color: var(--th-accent-glow) !important; }
#tribos-hub-root .th-table tbody tr.th-return-row td {
    background-color: rgba(45, 212, 191, 0.075) !important;
}
.th-center { text-align: center !important; }
.th-num { text-align: right !important; font-variant-numeric: tabular-nums; }

.th-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 700; }
.th-badge-green { background: rgba(16, 185, 129, 0.16); color: #34d399; }
.th-badge-blue { background: rgba(45, 212, 191, 0.15); color: #5eead4; }
.th-badge-amber { background: rgba(245, 158, 11, 0.16); color: #fbbf24; }
.th-badge-red { background: rgba(244, 63, 94, 0.18); color: #fda4af; }

/* Theme Preview Cards on Appearance Tab */
.th-theme-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }
.th-theme-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 12px;
    border-radius: 12px;
    border: 1px solid var(--th-border);
    background: var(--th-surface-2);
    color: var(--th-text);
    cursor: pointer;
    text-align: left;
    transition: all 0.15s ease;
}
.th-theme-card:hover { border-color: var(--th-border-strong); transform: translateY(-1px); }
.th-theme-card.is-active { border-color: var(--th-accent); box-shadow: 0 0 0 2px var(--th-accent-glow); }
.th-theme-preview {
    height: 36px;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    padding: 0 10px;
    gap: 6px;
}
.th-theme-dot { width: 10px; height: 10px; border-radius: 50%; }

.th-tag-list { display: flex; flex-wrap: wrap; gap: 6px; }
.th-tag-preview { display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 6px; font-size: 11px; }
.th-tag-del { border: none; background: rgba(0, 0, 0, 0.3); color: inherit; border-radius: 50%; width: 15px; height: 15px; cursor: pointer; line-height: 1; }

.th-res-item { margin-bottom: 10px; }
.th-res-head, .th-res-meta { display: flex; justify-content: space-between; font-size: 11.5px; }
.th-res-meta { color: var(--th-muted); margin-top: 3px; }
.th-progress-track { height: 6px; border-radius: 99px; background: rgba(5, 7, 12, 0.8); overflow: hidden; margin-top: 5px; }
.th-progress-fill { height: 100%; border-radius: 99px; }

.th-shortcut-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)); gap: 7px; }
#tribos-hub-root .th-shortcut-chip {
    display: block;
    padding: 9px 11px;
    border-radius: 9px;
    background: rgba(5, 7, 12, 0.72);
    border: 1px solid var(--th-border);
    color: var(--th-text-2) !important;
    text-decoration: none;
    font-weight: 600;
    font-size: 11.5px;
    transition: all 0.14s ease;
}
#tribos-hub-root .th-shortcut-chip:hover { border-color: var(--th-accent); color: #fff !important; }

.th-note-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--th-border); }
.th-log-row { display: flex; align-items: baseline; gap: 9px; padding: 6px 0; border-bottom: 1px solid var(--th-border); font-size: 11.5px; }
.th-log-time { color: var(--th-dim); font-family: "JetBrains Mono", Consolas, monospace; font-size: 10.5px; flex-shrink: 0; }
.th-log-tool { font-weight: 700; color: var(--th-text-2); flex-shrink: 0; }

.th-swatches { display: flex; gap: 9px; margin-top: 6px; }
.th-swatch { width: 26px; height: 26px; border-radius: 50%; border: 2px solid transparent; cursor: pointer; transition: transform 0.14s ease; }
.th-swatch:hover { transform: scale(1.08); }
.th-swatch.is-active { border-color: #fff; transform: scale(1.12); box-shadow: 0 0 12px rgba(255, 255, 255, 0.35); }

/* ── TOASTS ── */
.th-toast-stack {
    pointer-events: none;
    position: fixed;
    right: 16px;
    bottom: 62px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    z-index: 999999;
}
.th-toast {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    padding: 10px 15px;
    border-radius: 11px;
    background: var(--th-glass);
    backdrop-filter: blur(18px);
    border: 1px solid var(--th-border-strong);
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.62), inset 0 1px 0 var(--th-hairline);
    transition: opacity 0.2s ease, transform 0.2s ease;
    animation: th-fade-up 0.18s ease;
}
.th-toast.is-leaving { opacity: 0; transform: translateY(6px); }
.th-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--th-accent); }
.th-toast.is-success .th-toast-dot { background: var(--th-green); box-shadow: 0 0 8px var(--th-green); }
.th-toast.is-warn .th-toast-dot { background: var(--th-amber); box-shadow: 0 0 8px var(--th-amber); }
.th-toast.is-error .th-toast-dot { background: var(--th-red); box-shadow: 0 0 8px var(--th-red); }

.th-muted { color: var(--th-muted); }
.th-help { color: var(--th-muted); font-size: 11.5px; margin: 0 0 8px; }
.th-status-msg { margin: 9px 0 0; font-size: 12px; color: var(--th-accent-soft); }
.th-link { color: var(--th-accent-2); text-decoration: none; font-weight: 600; }
.th-text-green { color: #34d399; }
.th-text-blue { color: var(--th-accent-soft); }
.th-text-amber { color: #fbbf24; }
.th-text-red { color: #fda4af; }
.th-star-active { color: var(--th-accent) !important; }
.th-pin-active { color: var(--th-accent-soft) !important; }

/* ── FASE 2: DEFESA ESPECIALIZADA, TIMELINES & BRECHAS NT ── */
.th-training-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 11px;
    background: linear-gradient(90deg, rgba(229, 169, 59, 0.16), rgba(45, 212, 191, 0.08));
    border: 1px solid rgba(229, 169, 59, 0.42);
    margin-bottom: 12px;
    font-size: 12px;
}
.th-training-banner strong { display: inline-flex; align-items: center; gap: 6px; color: var(--th-accent-2); }

.th-bar-row {
    display: grid;
    grid-template-columns: 120px 1fr 34px;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
    font-size: 11.5px;
    color: var(--th-text-2);
}
.th-bar-row strong { text-align: right; color: #fff; }
.th-bar-track {
    height: 7px;
    border-radius: 99px;
    background: rgba(5, 7, 12, 0.78);
    overflow: hidden;
    border: 1px solid var(--th-border);
}
.th-bar-fill {
    height: 100%;
    border-radius: 99px;
    min-width: 2px;
    transition: width 0.25s ease;
}

.th-nt-alert {
    padding: 8px 12px;
    border-radius: 9px;
    background: rgba(244, 63, 94, 0.14);
    border: 1px solid rgba(244, 63, 94, 0.4);
    color: #fda4af;
    font-size: 12px;
    font-weight: 700;
    margin-bottom: 10px;
}

.th-return-row td {
    background: rgba(45, 212, 191, 0.06) !important;
    border-left: 2px solid var(--th-accent-soft);
    color: var(--th-text-2);
}

.th-timeline-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 14px;
    border-radius: 11px;
    background: rgba(5, 7, 12, 0.65);
    border: 1px solid var(--th-border);
    overflow-x: auto;
}
.th-tl-step {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    min-width: 105px;
    text-align: center;
    font-size: 11px;
    color: var(--th-muted);
}
.th-tl-step strong { color: #fff; font-size: 12.5px; }
.th-tl-dot { width: 11px; height: 11px; border-radius: 50%; margin-bottom: 2px; }
.th-tl-dot.is-blue { background: #38bdf8; box-shadow: 0 0 10px rgba(56, 189, 248, 0.5); }
.th-tl-dot.is-amber { background: #f59e0b; box-shadow: 0 0 10px rgba(245, 158, 11, 0.5); }
.th-tl-dot.is-red { background: #f43f5e; box-shadow: 0 0 10px rgba(244, 63, 94, 0.5); }
.th-tl-dot.is-green { background: #10b981; box-shadow: 0 0 10px rgba(16, 185, 129, 0.5); }
.th-tl-line { flex: 1; height: 2px; min-width: 24px; background: linear-gradient(90deg, var(--th-border-strong), rgba(45, 212, 191, 0.35)); }

.th-nt-gap-box {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: 11px;
    background: rgba(5, 7, 12, 0.65);
    border: 1px solid var(--th-border);
}
.th-nt-node {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 10px;
    border-radius: 8px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
}
.th-nt-slot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 12px;
    border-radius: 9px;
    background: rgba(16, 185, 129, 0.14);
    border: 1px dashed rgba(52, 211, 153, 0.65);
    color: #6ee7b7;
    font-size: 12px;
}

@media (max-width: 920px) {
    .th-kpi-grid, .th-analytics-grid, .th-mode-grid, .th-comp-grid, .th-mod-split, .th-theme-cards { grid-template-columns: 1fr; }
    .th-form-grid, .th-grid-3 { grid-template-columns: 1fr; }
}
        `;
      document.head.appendChild(style);
    }
  }
  function getPageWindow() {
    try {
      if (typeof unsafeWindow !== "undefined" && unsafeWindow) {
        return unsafeWindow;
      }
    } catch {
    }
    return window;
  }
  function gd() {
    return getPageWindow().game_data;
  }
  class GameData {
    static get available() {
      const g = gd();
      return Boolean(g?.player && g?.village);
    }
    static get world() {
      const g = gd();
      if (g?.world) return g.world;
      const host = window.location.hostname;
      return host ? host.split(".")[0] : "local";
    }
    static get csrf() {
      return gd()?.csrf ?? "";
    }
    static get playerName() {
      return this.available ? gd().player.name ?? "" : "";
    }
    static get playerId() {
      return this.available ? gd().player.id ?? 0 : 0;
    }
    static get playerPoints() {
      if (!this.available) return 0;
      const n = Number(String(gd().player.points ?? "0").replace(/\D/g, ""));
      return Number.isFinite(n) ? n : 0;
    }
    static get playerVillages() {
      if (!this.available) return 0;
      const n = Number(gd().player.villages ?? 1);
      return Number.isFinite(n) && n > 0 ? n : 1;
    }
    static get incomings() {
      const g = gd();
      if (g?.player) {
        const n = Number(g.player.incomings);
        if (Number.isFinite(n) && n >= 0) return n;
      }
      const dom = document.getElementById("incomings_amount")?.textContent?.trim();
      const parsed = Number(dom);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    }
    static get villageId() {
      return this.available ? gd().village.id ?? 0 : 0;
    }
    static get villageName() {
      return this.available ? gd().village.name ?? "" : "";
    }
    static get villageDisplayName() {
      return this.available ? gd().village.display_name ?? "" : "";
    }
    static get villagePoints() {
      if (!this.available) return 0;
      const n = Number(gd().village.points ?? 0);
      return Number.isFinite(n) && n > 0 ? n : 0;
    }
    static get villageCoord() {
      const g = gd();
      if (g?.village?.coord) return g.village.coord;
      if (g?.village && Number.isFinite(g.village.x) && Number.isFinite(g.village.y)) {
        return `${g.village.x}|${g.village.y}`;
      }
      const src = `${this.villageDisplayName} ${this.villageName}`;
      const m = src.match(/(?:^|\D)(\d{3})\|(\d{3})(?:\D|$)/);
      return m ? `${m[1]}|${m[2]}` : null;
    }
    static get hasFarmAssistant() {
      return Boolean(gd()?.features?.FarmAssistent?.active);
    }
    static get wood() {
      return this.available ? gd().village.wood ?? 0 : 0;
    }
    static get stone() {
      return this.available ? gd().village.stone ?? 0 : 0;
    }
    static get iron() {
      return this.available ? gd().village.iron ?? 0 : 0;
    }
    static get pop() {
      return this.available ? Number(gd().village.pop ?? 0) : 0;
    }
    static get popMax() {
      return this.available ? Number(gd().village.pop_max ?? 0) : 0;
    }
    static get storageMax() {
      if (!this.available) return null;
      const value = Number(gd().village.storage_max);
      return Number.isFinite(value) && value > 0 ? value : null;
    }
    static get buildings() {
      const g = gd();
      if (!g?.village?.buildings) return {};
      return Object.fromEntries(
        Object.entries(g.village.buildings).map(([name, level]) => [name, Number(level)]).filter(([, level]) => Number.isFinite(level))
      );
    }
    static get production() {
      const g = gd();
      if (!g?.village) return { wood: null, stone: null, iron: null };
      const valuePerSecond = (n) => {
        if (n === void 0 || n === "") return null;
        const parsed = Number(n);
        return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 3600) : null;
      };
      return {
        wood: valuePerSecond(g.village.wood_prod),
        stone: valuePerSecond(g.village.stone_prod),
        iron: valuePerSecond(g.village.iron_prod)
      };
    }
  }
  class EventBusImpl {
    listeners = /* @__PURE__ */ new Map();
    on(event, fn) {
      let set = this.listeners.get(event);
      if (!set) {
        set = /* @__PURE__ */ new Set();
        this.listeners.set(event, set);
      }
      set.add(fn);
      return () => {
        set?.delete(fn);
      };
    }
    emit(event, payload) {
      const set = this.listeners.get(event);
      if (!set) return;
      for (const fn of set) {
        try {
          fn(payload);
        } catch (err) {
          console.error(`[TRIBOS HUB] EventBus listener error (${event}):`, err);
        }
      }
    }
    clear() {
      this.listeners.clear();
    }
  }
  const EventBus = new EventBusImpl();
  const TAB_TTL_MS = 12e3;
  const HEARTBEAT_MS = 4e3;
  class TabCoordinatorImpl {
    tabId = `tab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    channel = null;
    peers = /* @__PURE__ */ new Map();
    heartbeatTimer = null;
    onStorageBound = null;
    scope = "local:0";
    started = false;
    criticalCheck = () => false;
    start(scope, hasCriticalArmedFn) {
      if (this.started) this.stop();
      this.scope = scope;
      if (hasCriticalArmedFn) this.criticalCheck = hasCriticalArmedFn;
      this.started = true;
      if (typeof BroadcastChannel !== "undefined") {
        try {
          this.channel = new BroadcastChannel(`tribos-hub:sync:${scope}`);
          this.channel.onmessage = (ev) => this.handleIncoming(ev.data);
        } catch {
          this.channel = null;
        }
      }
      this.onStorageBound = (e) => {
        if (e.key !== this.getFallbackKey() || !e.newValue) return;
        try {
          const env = JSON.parse(e.newValue);
          this.handleIncoming(env);
        } catch {
        }
      };
      window.addEventListener("storage", this.onStorageBound);
      this.sendHeartbeat();
      this.heartbeatTimer = window.setInterval(() => {
        this.pruneStalePeers();
        this.sendHeartbeat();
      }, HEARTBEAT_MS);
    }
    stop() {
      this.started = false;
      if (this.heartbeatTimer !== null) {
        window.clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
      if (this.onStorageBound) {
        window.removeEventListener("storage", this.onStorageBound);
        this.onStorageBound = null;
      }
      try {
        this.channel?.close();
      } catch {
      }
      this.channel = null;
      this.peers.clear();
    }
    broadcast(kind, payload) {
      if (!this.started) return;
      const env = {
        kind,
        payload,
        senderId: this.tabId,
        timestamp: Date.now()
      };
      if (this.channel) {
        try {
          this.channel.postMessage(env);
          return;
        } catch {
        }
      }
      try {
        localStorage.setItem(this.getFallbackKey(), JSON.stringify(env));
      } catch {
      }
    }
    /**
     * Tenta adquirir um lock temporário para executar um comando único (evita duplo disparo entre abas).
     */
    claimCommandLock(commandKey, ttlMs = 15e3) {
      const storageKey = `tribos-hub:lock:${this.scope}:${commandKey}`;
      const now = Date.now();
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.owner !== this.tabId && parsed.expiresAt > now) {
            return false;
          }
        }
        localStorage.setItem(storageKey, JSON.stringify({ owner: this.tabId, expiresAt: now + ttlMs }));
        return true;
      } catch {
        return true;
      }
    }
    releaseCommandLock(commandKey) {
      try {
        localStorage.removeItem(`tribos-hub:lock:${this.scope}:${commandKey}`);
      } catch {
      }
    }
    getOpenTabsCount() {
      this.pruneStalePeers();
      return this.peers.size + 1;
    }
    getPeers() {
      this.pruneStalePeers();
      return Array.from(this.peers.values());
    }
    /** Verifica se alguma outra aba tem a Praça de Reuniões aberta ou um comando crítico armado */
    hasPlaceTabOpen() {
      this.pruneStalePeers();
      for (const p of this.peers.values()) {
        if (p.screen === "place") return true;
      }
      return false;
    }
    getFallbackKey() {
      return `tribos-hub:bc:${this.scope}`;
    }
    sendHeartbeat() {
      const params = new URLSearchParams(window.location.search);
      const gd2 = getPageWindow().game_data;
      const presence = {
        tabId: this.tabId,
        screen: params.get("screen") ?? gd2?.screen ?? "",
        mode: params.get("mode") ?? gd2?.mode ?? "",
        villageId: Number(gd2?.village?.id ?? 0),
        hasCriticalArmed: this.criticalCheck(),
        lastSeen: Date.now()
      };
      this.broadcast("heartbeat", presence);
    }
    pruneStalePeers() {
      const cutoff = Date.now() - TAB_TTL_MS;
      for (const [id, peer] of this.peers.entries()) {
        if (peer.lastSeen < cutoff) this.peers.delete(id);
      }
    }
    handleIncoming(env) {
      if (!env || env.senderId === this.tabId) return;
      if (env.kind === "heartbeat" && env.payload) {
        const p = env.payload;
        this.peers.set(p.tabId, { ...p, lastSeen: Date.now() });
        return;
      }
      EventBus.emit("tab:sync", env);
    }
  }
  const TabCoordinator = new TabCoordinatorImpl();
  const DEFAULT_SETTINGS = {
    dockPosition: "bottom",
    dockSize: "md",
    dockCollapsed: false,
    sidebarCollapsed: false,
    themeMode: "aegis",
    accentColor: "#e5a93b",
    showContextBanner: true,
    respectTroopReservations: true,
    favorites: ["clandestine-farm", "auto-farm", "builder", "attack-renamer", "cancel-snipe"],
    pinnedDock: [
      "clandestine-farm",
      "builder",
      "recruit",
      "scavenge",
      "attack-renamer",
      "cancel-snipe",
      "precision-scheduler",
      "security-alerts",
      "mint-coins",
      "market-tools"
    ],
    enabledTools: {
      "security-alerts": true,
      "report-notes": true
    },
    toolConfigs: {},
    globalPaused: false,
    lastSavedAt: Date.now()
  };
  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  }
  function migrateTheme(raw) {
    if (raw === "aegis" || raw === "carbon" || raw === "crimson") return raw;
    if (raw === "obsidian") return "carbon";
    return "aegis";
  }
  function migrateDockPos(raw) {
    if (raw === "bottom" || raw === "top" || raw === "left" || raw === "right") return raw;
    return "bottom";
  }
  function migrateDockSize(raw) {
    if (raw === "sm" || raw === "md" || raw === "lg") return raw;
    return "md";
  }
  class StoreImpl {
    cache = null;
    listeners = /* @__PURE__ */ new Set();
    constructor() {
      EventBus.on("tab:sync", ({ kind }) => {
        if (kind === "store:updated") {
          this.cache = null;
          this.emit();
        }
      });
    }
    getScope() {
      const host = window.location.hostname || "local";
      const player = GameData.playerId || 0;
      return `${host}:${player}`;
    }
    getStorageKey() {
      return `tribos-hub:v3:settings:${this.getScope()}`;
    }
    getLegacyV2Key() {
      return `tribos-hub:v2:settings:${this.getScope()}`;
    }
    load() {
      if (this.cache) return this.cache;
      try {
        const raw = localStorage.getItem(this.getStorageKey()) ?? localStorage.getItem(this.getLegacyV2Key());
        if (!raw) {
          this.cache = cloneDefaults();
          return this.cache;
        }
        const parsed = JSON.parse(raw);
        const migratedTheme = migrateTheme(parsed.themeMode);
        const legacyDefaultAccent = parsed.themeMode === "midnight" && parsed.accentColor === "#2563eb" ? DEFAULT_SETTINGS.accentColor : typeof parsed.accentColor === "string" && parsed.accentColor ? parsed.accentColor : DEFAULT_SETTINGS.accentColor;
        this.cache = {
          ...cloneDefaults(),
          ...parsed,
          themeMode: migratedTheme,
          accentColor: legacyDefaultAccent,
          dockPosition: migrateDockPos(parsed.dockPosition),
          dockSize: migrateDockSize(parsed.dockSize),
          enabledTools: {
            ...DEFAULT_SETTINGS.enabledTools,
            ...parsed.enabledTools ?? {}
          },
          toolConfigs: {
            ...parsed.toolConfigs ?? {}
          }
        };
        return this.cache;
      } catch {
        this.cache = cloneDefaults();
        return this.cache;
      }
    }
    save() {
      if (!this.cache) return;
      this.cache.lastSavedAt = Date.now();
      try {
        localStorage.setItem(this.getStorageKey(), JSON.stringify(this.cache));
      } catch (err) {
        console.error("[TRIBOS HUB] Falha ao gravar definições:", err);
      }
      EventBus.emit("state:saved", { timestamp: this.cache.lastSavedAt });
      TabCoordinator.broadcast("store:updated");
      this.emit();
    }
    getLastSavedAt() {
      return this.load().lastSavedAt;
    }
    update(patch) {
      const current = this.load();
      Object.assign(current, patch);
      this.save();
    }
    isToolEnabled(toolId) {
      return Boolean(this.load().enabledTools[toolId]);
    }
    setToolEnabled(toolId, enabled) {
      const current = this.load();
      current.enabledTools[toolId] = enabled;
      this.save();
    }
    isFavorite(toolId) {
      return this.load().favorites.includes(toolId);
    }
    toggleFavorite(toolId) {
      const current = this.load();
      const idx = current.favorites.indexOf(toolId);
      if (idx >= 0) {
        current.favorites.splice(idx, 1);
        this.save();
        return false;
      }
      current.favorites.push(toolId);
      this.save();
      return true;
    }
    isPinned(toolId) {
      return this.load().pinnedDock.includes(toolId);
    }
    togglePinned(toolId) {
      const current = this.load();
      const idx = current.pinnedDock.indexOf(toolId);
      if (idx >= 0) {
        current.pinnedDock.splice(idx, 1);
        this.save();
        return false;
      }
      current.pinnedDock.push(toolId);
      this.save();
      return true;
    }
    getToolConfig(toolId, defaults) {
      const current = this.load();
      const saved = current.toolConfigs[toolId] ?? {};
      return { ...defaults, ...saved };
    }
    setToolConfig(toolId, patch) {
      const current = this.load();
      current.toolConfigs[toolId] = {
        ...current.toolConfigs[toolId] ?? {},
        ...patch
      };
      this.save();
    }
    exportJson() {
      return JSON.stringify(this.load(), null, 2);
    }
    importJson(json) {
      try {
        const parsed = JSON.parse(json);
        if (!parsed || typeof parsed !== "object") {
          return { ok: false, error: "JSON inválido." };
        }
        this.cache = {
          ...cloneDefaults(),
          ...parsed,
          themeMode: migrateTheme(parsed.themeMode),
          dockPosition: migrateDockPos(parsed.dockPosition),
          dockSize: migrateDockSize(parsed.dockSize),
          enabledTools: {
            ...DEFAULT_SETTINGS.enabledTools,
            ...parsed.enabledTools ?? {}
          },
          toolConfigs: {
            ...parsed.toolConfigs ?? {}
          }
        };
        this.save();
        return { ok: true };
      } catch {
        return { ok: false, error: "Não foi possível ler o JSON fornecido." };
      }
    }
    reset() {
      this.cache = cloneDefaults();
      this.save();
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    emit() {
      this.listeners.forEach((fn) => {
        try {
          fn();
        } catch (err) {
          console.error("[TRIBOS HUB] Store listener error:", err);
        }
      });
    }
  }
  const Store = new StoreImpl();
  const MAX_LOGS = 150;
  class ActivityLogImpl {
    entries = [];
    listeners = /* @__PURE__ */ new Set();
    add(toolId, toolName, message, level = "info") {
      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        toolId,
        toolName,
        level,
        message
      };
      this.entries.unshift(entry);
      if (this.entries.length > MAX_LOGS) {
        this.entries.length = MAX_LOGS;
      }
      this.listeners.forEach((fn) => fn());
    }
    getAll(filterToolId) {
      if (!filterToolId || filterToolId === "all") return this.entries;
      return this.entries.filter((e) => e.toolId === filterToolId);
    }
    clear() {
      this.entries = [];
      this.listeners.forEach((fn) => fn());
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
  }
  const ActivityLog = new ActivityLogImpl();
  const BOT_TEXT_PATTERNS = [
    "proteção contra robôs",
    "proteção contra bots",
    "bot protection",
    "bot-schutz",
    "ochrona botowa"
  ];
  class CaptchaGuardImpl {
    detected = false;
    reason = "";
    observer = null;
    start() {
      this.check();
      if (this.observer || !document.body) return;
      this.observer = new MutationObserver(() => {
        this.check();
      });
      this.observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-bot-protect", "class", "id"]
      });
    }
    stop() {
      this.observer?.disconnect();
      this.observer = null;
    }
    isDetected() {
      return this.detected;
    }
    getReason() {
      return this.reason;
    }
    reset() {
      const wasDetected = this.detected;
      this.detected = false;
      this.reason = "";
      if (wasDetected) {
        EventBus.emit("captcha:cleared", { timestamp: Date.now() });
      }
    }
    check() {
      let foundReason = "";
      if (document.getElementById("bot_check")) {
        foundReason = "Elemento #bot_check detetado";
      } else if (document.querySelector(".botcheck-overlay, .captcha, .h-captcha, .g-recaptcha")) {
        foundReason = "Overlay de Captcha/hCaptcha detetado";
      } else if (document.querySelector('iframe[src*="captcha"], iframe[src*="hcaptcha"], iframe[src*="recaptcha"]')) {
        foundReason = "Iframe de Captcha detetado";
      } else if (document.body?.dataset?.botProtect !== void 0) {
        foundReason = "Atributo data-bot-protect ativo";
      } else {
        const questEl = document.querySelector("#botprotection_quest, #popup_box_bot_protection");
        if (questEl) {
          foundReason = "Popup de proteção anti-bot ativo";
        } else {
          const contentText = (document.getElementById("content_value")?.textContent ?? "").toLowerCase();
          if (contentText && BOT_TEXT_PATTERNS.some((p) => contentText.includes(p))) {
            foundReason = "Texto de proteção contra bots no conteúdo";
          }
        }
      }
      if (foundReason) {
        if (!this.detected) {
          this.detected = true;
          this.reason = foundReason;
          EventBus.emit("captcha:detected", { reason: foundReason, timestamp: Date.now() });
        }
        return true;
      }
      return false;
    }
  }
  const CaptchaGuard = new CaptchaGuardImpl();
  const RequestPriority = {
    NORMAL: 10,
    HIGH: 50,
    CRITICAL: 100
  };
  function gaussianDelay(minMs, maxMs) {
    const lo = Math.max(50, Math.min(minMs, maxMs));
    const hi = Math.max(lo, maxMs);
    if (lo === hi) return lo;
    let u = 0;
    let v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    const normalized = Math.min(1, Math.max(0, 0.5 + z * 0.18));
    return Math.round(lo + normalized * (hi - lo));
  }
  class RequestQueueImpl {
    queue = [];
    processing = false;
    executingNow = false;
    activeLabel = null;
    scheduledPriority = -1;
    paused = false;
    lastRunAt = 0;
    minGapMs = 340;
    timerId = null;
    completedCount = 0;
    constructor() {
      EventBus.on("captcha:detected", () => {
        this.pause();
        this.clear("Execução cancelada por deteção de Captcha.");
      });
    }
    setMinGapMs(ms) {
      this.minGapMs = Math.max(250, Math.min(5e3, ms));
    }
    pause() {
      this.paused = true;
      if (this.timerId !== null) {
        window.clearTimeout(this.timerId);
        this.timerId = null;
      }
      this.processing = false;
      this.scheduledPriority = -1;
      this.emitUpdate();
    }
    resume() {
      if (CaptchaGuard.isDetected()) return;
      this.paused = false;
      this.pump();
      this.emitUpdate();
    }
    clear(reason = "Fila limpa") {
      const pending = this.queue.splice(0, this.queue.length);
      for (const item of pending) {
        item.reject(new Error(reason));
      }
      if (this.timerId !== null) {
        window.clearTimeout(this.timerId);
        this.timerId = null;
      }
      this.processing = false;
      this.scheduledPriority = -1;
      this.emitUpdate();
    }
    getPendingCount() {
      return this.queue.length;
    }
    getCriticalPendingCount() {
      return this.queue.filter((t) => t.priority >= RequestPriority.CRITICAL).length;
    }
    getCompletedCount() {
      return this.completedCount;
    }
    getActiveTaskLabel() {
      return this.activeLabel;
    }
    getPendingItems(limit = 12) {
      return this.queue.slice(0, limit).map((t) => ({
        id: t.id,
        label: t.label,
        priority: t.priority,
        queuedAt: t.queuedAt
      }));
    }
    /**
     * Atalho para tarefas táticas críticas (Cancel-Snipe, Desvio, Agendador ms):
     * prioridade máxima + preempção imediata sobre a fila de fundo.
     */
    enqueueCritical(label, run) {
      return this.enqueue(label, run, {
        priority: RequestPriority.CRITICAL,
        minDelayMs: 0,
        maxDelayMs: 0,
        bypassJitter: true
      });
    }
    enqueue(label, run, opts = {}) {
      return new Promise((resolve, reject) => {
        if (CaptchaGuard.check()) {
          reject(new Error("Captcha ativo — pedido bloqueado."));
          return;
        }
        const priority = opts.priority ?? RequestPriority.NORMAL;
        const task = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label,
          minDelayMs: opts.minDelayMs ?? this.minGapMs,
          maxDelayMs: opts.maxDelayMs ?? Math.round(this.minGapMs * 1.6),
          priority,
          bypassJitter: opts.bypassJitter ?? priority >= RequestPriority.CRITICAL,
          queuedAt: Date.now(),
          run,
          resolve,
          reject
        };
        this.queue.push(task);
        this.queue.sort((a, b) => b.priority - a.priority || a.queuedAt - b.queuedAt);
        if (this.processing && !this.executingNow && this.timerId !== null && priority > this.scheduledPriority) {
          window.clearTimeout(this.timerId);
          this.timerId = null;
          this.processing = false;
          this.scheduledPriority = -1;
        }
        this.emitUpdate();
        this.pump();
      });
    }
    emitUpdate() {
      EventBus.emit("queue:updated", {
        pending: this.queue.length,
        criticalPending: this.getCriticalPendingCount(),
        runningLabel: this.activeLabel
      });
    }
    pump() {
      if (this.processing || this.paused || this.queue.length === 0) return;
      if (CaptchaGuard.check()) {
        this.pause();
        this.clear("Captcha detetado.");
        return;
      }
      const next = this.queue[0];
      let waitMs = 0;
      if (next.bypassJitter) {
        const elapsed = Date.now() - this.lastRunAt;
        waitMs = Math.max(0, 40 - elapsed);
      } else {
        const desiredDelay = Math.max(this.minGapMs, gaussianDelay(next.minDelayMs, next.maxDelayMs));
        const elapsed = Date.now() - this.lastRunAt;
        waitMs = Math.max(0, desiredDelay - elapsed);
      }
      this.processing = true;
      this.scheduledPriority = next.priority;
      this.timerId = window.setTimeout(async () => {
        this.timerId = null;
        this.scheduledPriority = -1;
        if (this.paused || CaptchaGuard.check()) {
          this.processing = false;
          return;
        }
        const item = this.queue.shift();
        if (!item) {
          this.processing = false;
          return;
        }
        this.executingNow = true;
        this.activeLabel = item.label;
        this.emitUpdate();
        try {
          this.lastRunAt = Date.now();
          const res = await item.run();
          this.completedCount++;
          item.resolve(res);
        } catch (err) {
          item.reject(err);
        } finally {
          this.executingNow = false;
          this.activeLabel = null;
          this.processing = false;
          this.emitUpdate();
          if (!this.paused && this.queue.length > 0) {
            this.pump();
          }
        }
      }, waitMs);
    }
  }
  const RequestQueue = new RequestQueueImpl();
  function pad2$1(n) {
    return String(Math.floor(Math.abs(n))).padStart(2, "0");
  }
  function pad3$1(n) {
    return String(Math.floor(Math.abs(n))).padStart(3, "0");
  }
  class ServerClockImpl {
    baseServerMs = Date.now();
    basePerfMs = performance.now();
    offsetMs = 0;
    rttMs = 0;
    source = "local";
    lastSyncedAt = 0;
    lastDomSecond = "";
    init() {
      this.syncFromGame();
    }
    syncFromGame() {
      const nowLocal = Date.now();
      const nowPerf = performance.now();
      try {
        const twTiming = getPageWindow().Timing;
        if (twTiming && typeof twTiming.getCurrentServerTime === "function") {
          const srv = Number(twTiming.getCurrentServerTime());
          if (Number.isFinite(srv) && srv > 1e12) {
            this.baseServerMs = srv;
            this.basePerfMs = nowPerf;
            this.offsetMs = Math.round(srv - nowLocal);
            this.source = "timing-api";
            this.lastSyncedAt = nowLocal;
            return this.getState();
          }
        }
      } catch {
      }
      const domClock = document.getElementById("serverTime")?.textContent?.trim();
      if (domClock && /^\d{2}:\d{2}:\d{2}$/.test(domClock) && domClock !== this.lastDomSecond) {
        this.lastDomSecond = domClock;
        const [h, m, s] = domClock.split(":").map(Number);
        const d = new Date(nowLocal);
        const candidate = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m, s, 0).getTime();
        let diff = candidate - nowLocal;
        if (diff > 432e5) diff -= 864e5;
        if (diff < -432e5) diff += 864e5;
        this.baseServerMs = nowLocal + diff;
        this.basePerfMs = nowPerf;
        this.offsetMs = Math.round(diff);
        this.source = "dom-clock";
        this.lastSyncedAt = nowLocal;
        return this.getState();
      }
      if (this.lastSyncedAt === 0) {
        this.baseServerMs = nowLocal;
        this.basePerfMs = nowPerf;
        this.offsetMs = 0;
        this.source = "local";
        this.lastSyncedAt = nowLocal;
      }
      return this.getState();
    }
    /** Mede RTT real contra a origem atual (3 amostras) para compensação de ping */
    async calibrateRtt(samples = 3) {
      const rtts = [];
      let lastDateHeader = null;
      let lastEndPerf = performance.now();
      for (let i = 0; i < samples; i++) {
        const t0 = performance.now();
        try {
          const res = await fetch(window.location.pathname || "/", {
            method: "HEAD",
            cache: "no-store",
            credentials: "same-origin"
          });
          const t1 = performance.now();
          rtts.push(t1 - t0);
          lastDateHeader = res.headers.get("Date");
          lastEndPerf = t1;
        } catch {
          break;
        }
      }
      if (rtts.length > 0) {
        rtts.sort((a, b) => a - b);
        this.rttMs = Math.round(rtts[Math.floor(rtts.length / 2)]);
      }
      const twTiming = getPageWindow().Timing;
      if (twTiming && typeof twTiming.getCurrentServerTime === "function") {
        this.syncFromGame();
      } else if (lastDateHeader) {
        const parsed = Date.parse(lastDateHeader);
        if (Number.isFinite(parsed)) {
          const estServer = parsed + Math.round(this.rttMs / 2) + 500;
          this.baseServerMs = estServer;
          this.basePerfMs = lastEndPerf;
          this.offsetMs = Math.round(estServer - Date.now());
          this.source = "rtt-header";
          this.lastSyncedAt = Date.now();
        }
      }
      EventBus.emit("clock:calibrated", { offsetMs: this.offsetMs, rttMs: this.rttMs });
      return this.getState();
    }
    /** Timestamp atual do servidor em milissegundos */
    now() {
      try {
        const twTiming = getPageWindow().Timing;
        if (twTiming && typeof twTiming.getCurrentServerTime === "function") {
          const srv = Number(twTiming.getCurrentServerTime());
          if (Number.isFinite(srv) && srv > 1e12) {
            return srv;
          }
        }
      } catch {
      }
      return Math.round(this.baseServerMs + (performance.now() - this.basePerfMs));
    }
    getState() {
      return {
        offsetMs: this.offsetMs,
        rttMs: this.rttMs,
        source: this.source,
        lastSyncedAt: this.lastSyncedAt
      };
    }
    /** Formata um timestamp (ms) para HH:MM:SS:mmm */
    formatMs(ts = this.now()) {
      const d = new Date(ts);
      return `${pad2$1(d.getHours())}:${pad2$1(d.getMinutes())}:${pad2$1(d.getSeconds())}:${pad3$1(d.getMilliseconds())}`;
    }
    /** Formata HH:MM */
    formatHm(ts) {
      const d = new Date(ts);
      return `${pad2$1(d.getHours())}:${pad2$1(d.getMinutes())}`;
    }
    /** Formata uma duração em segundos como "6m 41s" ou "1h 12m" */
    formatCountdown(sec) {
      const clamped = Math.max(0, Math.floor(sec));
      const h = Math.floor(clamped / 3600);
      const m = Math.floor(clamped % 3600 / 60);
      const s = clamped % 60;
      if (h > 0) return `${h}h ${pad2$1(m)}m`;
      if (m > 0) return `${m}m ${pad2$1(s)}s`;
      return `${s}s`;
    }
    /**
     * Converte uma hora "HH:MM:SS" + ms (0..999) + offset (pode ser negativo!) num timestamp exato
     * do servidor, lidando corretamente com offsets negativos que recuam para o segundo anterior
     * e com a viragem da meia-noite.
     */
    resolveTargetTimestamp(clockHms, targetMs = 0, offsetMs = 0, nowMs = this.now()) {
      const match = clockHms.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
      if (!match) return null;
      const h = Number(match[1]);
      const m = Number(match[2]);
      const s = Number(match[3]);
      if (h > 23 || m > 59 || s > 59) return null;
      const base = new Date(nowMs);
      let ts = new Date(
        base.getFullYear(),
        base.getMonth(),
        base.getDate(),
        h,
        m,
        s,
        Math.max(0, Math.min(999, Math.round(targetMs)))
      ).getTime();
      if (ts < nowMs - 5e3) {
        ts += 864e5;
      }
      return ts + Math.round(offsetMs);
    }
    /**
     * Agenda uma callback com precisão ao milissegundo usando espera grossa + janela fina rAF/timeout.
     * Devolve função de cancelamento limpa (zero memory leaks).
     */
    scheduleAt(targetServerTs, callback) {
      let cancelled = false;
      let timerId = null;
      let rafId = null;
      const cleanup = () => {
        cancelled = true;
        if (timerId !== null) window.clearTimeout(timerId);
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        timerId = null;
        rafId = null;
      };
      const tick = () => {
        if (cancelled) return;
        const remaining = targetServerTs - this.now();
        if (remaining <= 2) {
          cleanup();
          callback();
          return;
        }
        if (remaining > 120) {
          timerId = window.setTimeout(tick, Math.min(remaining - 60, 500));
        } else if (remaining > 20) {
          timerId = window.setTimeout(tick, 4);
        } else {
          rafId = window.requestAnimationFrame(tick);
        }
      };
      tick();
      return cleanup;
    }
  }
  const ServerClock = new ServerClockImpl();
  class TroopReservationLedgerImpl {
    cache = null;
    listeners = /* @__PURE__ */ new Set();
    constructor() {
      EventBus.on("tab:sync", ({ kind }) => {
        if (kind === "reservations:changed") {
          this.cache = null;
          this.emit();
        }
      });
    }
    getStorageKey() {
      const host = window.location.hostname || "local";
      const player = GameData.playerId || 0;
      return `tribos-hub:v3:reservations:${host}:${player}`;
    }
    load() {
      if (this.cache) return this.cache;
      try {
        const raw = localStorage.getItem(this.getStorageKey());
        const parsed = raw ? JSON.parse(raw) : [];
        this.cache = Array.isArray(parsed) ? parsed : [];
      } catch {
        this.cache = [];
      }
      return this.cache;
    }
    persist() {
      if (!this.cache) return;
      try {
        localStorage.setItem(this.getStorageKey(), JSON.stringify(this.cache));
      } catch {
      }
      TabCoordinator.broadcast("reservations:changed");
      this.emit();
    }
    pruneExpired() {
      const list = this.load();
      const now = Date.now();
      const before = list.length;
      const active = list.filter((r) => !r.expiresAt || r.expiresAt > now);
      if (active.length !== before) {
        this.cache = active;
        this.persist();
      }
      return before - active.length;
    }
    reserve(entry) {
      this.pruneExpired();
      const list = this.load();
      const id = entry.id ?? `res_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const cleanUnits = {};
      for (const [k, v] of Object.entries(entry.units)) {
        const n = Math.max(0, Math.floor(Number(v) || 0));
        if (n > 0) cleanUnits[k] = n;
      }
      const record = {
        id,
        villageId: entry.villageId,
        source: entry.source,
        label: entry.label,
        units: cleanUnits,
        createdAt: Date.now(),
        expiresAt: entry.expiresAt ?? Date.now() + 2 * 60 * 60 * 1e3
      };
      const idx = list.findIndex((r) => r.id === id);
      if (idx >= 0) list[idx] = record;
      else list.push(record);
      this.persist();
      EventBus.emit("troops:reserved", {
        reservationId: id,
        villageId: record.villageId,
        source: record.source,
        units: record.units
      });
      return id;
    }
    release(id) {
      const list = this.load();
      const idx = list.findIndex((r) => r.id === id);
      if (idx < 0) return;
      const [removed] = list.splice(idx, 1);
      this.persist();
      EventBus.emit("troops:released", { reservationId: id, villageId: removed.villageId });
    }
    releaseBySource(source) {
      const list = this.load();
      const remaining = list.filter((r) => r.source !== source);
      if (remaining.length === list.length) return;
      this.cache = remaining;
      this.persist();
    }
    getAllActive() {
      this.pruneExpired();
      return [...this.load()];
    }
    getReservedForVillage(villageId) {
      this.pruneExpired();
      const totals = {};
      for (const r of this.load()) {
        if (r.villageId !== villageId) continue;
        for (const [unit, qty] of Object.entries(r.units)) {
          totals[unit] = (totals[unit] ?? 0) + qty;
        }
      }
      return totals;
    }
    /**
     * Subtrai todas as tropas reservadas nesta aldeia às tropas em casa,
     * garantindo que nenhum módulo de fundo gasta tropas de Snipe/Desvio/OP.
     */
    getAvailableAfterReservations(villageId, troopsAtHome) {
      const reserved = this.getReservedForVillage(villageId);
      const result = {};
      for (const [unit, qty] of Object.entries(troopsAtHome)) {
        result[unit] = Math.max(0, Math.floor(qty) - (reserved[unit] ?? 0));
      }
      return result;
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    emit() {
      this.listeners.forEach((fn) => {
        try {
          fn();
        } catch {
        }
      });
    }
  }
  const TroopReservationLedger = new TroopReservationLedgerImpl();
  const ICONS = {
    brand: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z"/><path d="M9 12l2 2 4-4"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`,
    activity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>`,
    castle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l2-2v3h3V5l2-2 2 2v3h3V5l2 2v14"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    command: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
    alertTriangle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    crosshair: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>`,
    shuffle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
    map: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
    flag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
    sprout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    swords: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/></svg>`,
    coins: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    hammer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/></svg>`,
    wheat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    tag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
    scissors: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    scale: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>`,
    note: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    zap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
    list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    starFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
    chevronLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
    chevronUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
    chevronDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
    palette: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
    cloud: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
    help: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>`,
    power: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    minus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    maximize: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    panelLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`
  };
  const CATEGORIES = [
    { id: "inicio", label: "Início & Farm", color: "#10b981", icon: ICONS.sprout },
    { id: "defesa", label: "Defesa", color: "#2dd4bf", icon: ICONS.shield },
    { id: "ataque", label: "Ataque & Tática", color: "#f43f5e", icon: ICONS.swords },
    { id: "recursos", label: "Recursos & Gestão", color: "#e5a93b", icon: ICONS.coins },
    { id: "utilidades", label: "Utilidades", color: "#38bdf8", icon: ICONS.wrench }
  ];
  function getCurrentScreenInfo() {
    const params = new URLSearchParams(window.location.search);
    const gd2 = getPageWindow().game_data;
    const screen = params.get("screen") ?? gd2?.screen ?? "";
    const mode = params.get("mode") ?? gd2?.mode ?? "";
    return { screen, mode };
  }
  function buildGameUrl(screen, mode, extra = {}) {
    const url = new URL(window.location.href);
    url.searchParams.set("screen", screen);
    url.searchParams.delete("mode");
    if (mode) url.searchParams.set("mode", mode);
    for (const [k, v] of Object.entries(extra)) {
      url.searchParams.set(k, v);
    }
    return url.toString();
  }
  class ToolEngineImpl {
    tools = [];
    toolMap = /* @__PURE__ */ new Map();
    activeMap = /* @__PURE__ */ new Set();
    mountedWidgets = /* @__PURE__ */ new Set();
    tickTimer = null;
    listeners = /* @__PURE__ */ new Set();
    unsubCaptcha = null;
    unsubTabSync = null;
    register(tool) {
      if (this.toolMap.has(tool.id)) return;
      this.tools.push(tool);
      this.toolMap.set(tool.id, tool);
    }
    getAll() {
      return this.tools;
    }
    getById(id) {
      return this.toolMap.get(id);
    }
    getByCategory(category) {
      return this.tools.filter((t) => t.category === category);
    }
    /** Ferramentas dedicadas ao ecrã atual (exclui ferramentas "toda a tela" se `specificOnly`) */
    getToolsForCurrentScreen(specificOnly = false) {
      const { screen, mode } = getCurrentScreenInfo();
      return this.tools.filter((t) => {
        if (!t.matchesScreen(screen, mode)) return false;
        if (specificOnly && !t.targetScreen) return false;
        return true;
      });
    }
    isEnabled(toolId) {
      return Store.isToolEnabled(toolId);
    }
    isCaptchaDetected() {
      return CaptchaGuard.isDetected();
    }
    isGlobalPaused() {
      return Store.load().globalPaused;
    }
    /** Indica se existe alguma ferramenta crítica armada (Snipe / Desvio / Agendador) que impede reloads automáticos */
    hasCriticalArmedTool() {
      for (const tool of this.tools) {
        const info = tool.getRuntimeInfo();
        if (info.priority === "critical" && info.running) return true;
      }
      for (const id of ["cancel-snipe", "precision-scheduler", "troop-dodge"]) {
        const t = this.toolMap.get(id);
        if (t && t.getRuntimeInfo().running) return true;
      }
      return false;
    }
    setGlobalPaused(paused) {
      Store.update({ globalPaused: paused });
      TabCoordinator.broadcast("hub:pause", { paused });
      if (paused) {
        RequestQueue.pause();
        this.disableAllRunning();
        ActivityLog.add("hub", "Tribos Hub", "Execução global pausada pelo utilizador.", "warn");
        EventBus.emit("toast:show", { message: "Execução global pausada", level: "warn" });
      } else {
        CaptchaGuard.reset();
        RequestQueue.resume();
        this.syncEnabledTools();
        ActivityLog.add("hub", "Tribos Hub", "Execução global retomada.", "success");
        EventBus.emit("toast:show", { message: "Execução global retomada", level: "success" });
      }
      this.emit();
    }
    toggleTool(toolId, forceState) {
      const tool = this.toolMap.get(toolId);
      if (!tool) return false;
      const next = forceState !== void 0 ? forceState : !Store.isToolEnabled(toolId);
      Store.setToolEnabled(toolId, next);
      const { screen, mode } = getCurrentScreenInfo();
      if (next && !this.isGlobalPaused() && !CaptchaGuard.isDetected() && tool.matchesScreen(screen, mode)) {
        this.activateTool(tool);
      } else if (!next) {
        this.deactivateTool(tool);
      }
      ActivityLog.add(
        tool.id,
        tool.name,
        next ? "Ferramenta ativada." : "Ferramenta desativada.",
        next ? "success" : "info"
      );
      EventBus.emit("tool:toggled", { toolId: tool.id, enabled: next });
      EventBus.emit("toast:show", {
        message: `${tool.name}: ${next ? "ligada" : "desligada"}`,
        level: next ? "success" : "info"
      });
      this.emit();
      return next;
    }
    start() {
      ServerClock.init();
      CaptchaGuard.start();
      TabCoordinator.start(Store.getScope(), () => this.hasCriticalArmedTool());
      this.unsubCaptcha?.();
      this.unsubCaptcha = EventBus.on("captcha:detected", ({ reason }) => {
        TabCoordinator.broadcast("hub:captcha", { reason });
        this.disableAllRunning();
        ActivityLog.add(
          "security-alerts",
          "Segurança",
          `Captcha/Anti-Bot detetado (${reason})! Todas as ferramentas foram pausadas.`,
          "error"
        );
        EventBus.emit("toast:show", {
          message: "CAPTCHA detetado! Todas as ações pausadas.",
          level: "error",
          durationMs: 6e3
        });
        this.emit();
      });
      this.unsubTabSync?.();
      this.unsubTabSync = EventBus.on("tab:sync", ({ kind, payload }) => {
        if (kind === "hub:captcha") {
          RequestQueue.pause();
          this.disableAllRunning();
          EventBus.emit("toast:show", {
            message: "CAPTCHA detetado noutra aba — execução pausada!",
            level: "error",
            durationMs: 5500
          });
          this.emit();
        } else if (kind === "hub:pause") {
          const paused = Boolean(payload?.paused);
          if (paused) {
            RequestQueue.pause();
            this.disableAllRunning();
          } else if (!CaptchaGuard.isDetected()) {
            RequestQueue.resume();
            this.syncEnabledTools();
          }
          this.emit();
        }
      });
      this.syncEnabledTools();
      if (this.tickTimer !== null) window.clearInterval(this.tickTimer);
      this.tickTimer = window.setInterval(() => this.tick(), 1e3);
    }
    destroy() {
      if (this.tickTimer !== null) {
        window.clearInterval(this.tickTimer);
        this.tickTimer = null;
      }
      this.unsubCaptcha?.();
      this.unsubCaptcha = null;
      this.unsubTabSync?.();
      this.unsubTabSync = null;
      TabCoordinator.stop();
      CaptchaGuard.stop();
      RequestQueue.clear("Hub desligado.");
      this.disableAllRunning();
      this.listeners.clear();
    }
    syncEnabledTools() {
      const { screen, mode } = getCurrentScreenInfo();
      const paused = this.isGlobalPaused() || CaptchaGuard.isDetected();
      for (const tool of this.tools) {
        const shouldRun = !paused && Store.isToolEnabled(tool.id) && tool.matchesScreen(screen, mode);
        if (shouldRun && !this.activeMap.has(tool.id)) {
          this.activateTool(tool);
        } else if (!shouldRun && this.activeMap.has(tool.id)) {
          this.deactivateTool(tool);
        }
      }
    }
    activateTool(tool) {
      if (this.activeMap.has(tool.id)) return;
      this.activeMap.add(tool.id);
      try {
        tool.onEnable?.();
      } catch (err) {
        ActivityLog.add(tool.id, tool.name, `Erro ao iniciar: ${String(err)}`, "error");
      }
      if (tool.inPageMount && !this.mountedWidgets.has(tool.id)) {
        this.mountedWidgets.add(tool.id);
        try {
          tool.inPageMount();
        } catch (err) {
          ActivityLog.add(tool.id, tool.name, `Erro ao montar widget: ${String(err)}`, "error");
        }
      }
    }
    deactivateTool(tool) {
      if (!this.activeMap.has(tool.id)) return;
      this.activeMap.delete(tool.id);
      if (this.mountedWidgets.has(tool.id)) {
        this.mountedWidgets.delete(tool.id);
        try {
          tool.inPageUnmount?.();
        } catch {
        }
      }
      try {
        tool.onDisable?.();
      } catch (err) {
        ActivityLog.add(tool.id, tool.name, `Erro ao parar: ${String(err)}`, "error");
      }
    }
    disableAllRunning() {
      for (const tool of this.tools) {
        if (this.activeMap.has(tool.id)) {
          this.deactivateTool(tool);
        }
      }
    }
    tick() {
      ServerClock.syncFromGame();
      TroopReservationLedger.pruneExpired();
      if (CaptchaGuard.check()) return;
      if (this.isGlobalPaused()) return;
      const now = ServerClock.now();
      const { screen, mode } = getCurrentScreenInfo();
      for (const tool of this.tools) {
        if (!Store.isToolEnabled(tool.id)) continue;
        if (!tool.matchesScreen(screen, mode)) continue;
        if (!this.activeMap.has(tool.id)) {
          this.activateTool(tool);
        }
        try {
          tool.onTick?.(now);
        } catch (err) {
          ActivityLog.add(tool.id, tool.name, `Erro no ciclo: ${String(err)}`, "error");
        }
      }
    }
    getSummary() {
      const { screen, mode } = getCurrentScreenInfo();
      let enabledCount = 0;
      let runningHereCount = 0;
      const runningNames = [];
      for (const tool of this.tools) {
        if (Store.isToolEnabled(tool.id)) {
          enabledCount++;
          if (!this.isGlobalPaused() && !CaptchaGuard.isDetected() && tool.matchesScreen(screen, mode)) {
            const info = tool.getRuntimeInfo();
            if (info.running) {
              runningHereCount++;
              runningNames.push(tool.name);
            }
          }
        }
      }
      let activeActionText = "Nenhuma ação em curso nesta tela";
      if (CaptchaGuard.isDetected()) {
        activeActionText = `CAPTCHA detetado (${CaptchaGuard.getReason()}) — execução pausada`;
      } else if (this.isGlobalPaused()) {
        activeActionText = "Hub em pausa global";
      } else if (runningNames.length > 0) {
        activeActionText = `Ativo nesta tela: ${runningNames.slice(0, 3).join(", ")}${runningNames.length > 3 ? ` +${runningNames.length - 3}` : ""}`;
      }
      return {
        total: this.tools.length,
        enabledCount,
        runningHereCount,
        activeActionText
      };
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    notifyUpdate() {
      this.emit();
    }
    emit() {
      this.listeners.forEach((fn) => {
        try {
          fn();
        } catch (err) {
          console.error("[TRIBOS HUB] ToolEngine listener error:", err);
        }
      });
    }
  }
  const ToolEngine = new ToolEngineImpl();
  const TW_CDN = "https://dspt.innogamescdn.com/asset/d89e00c7/graphic/unit";
  const UNIT_SPECS = {
    spear: { id: "spear", name: "Lanceiro", short: "Lan", baseMinPerField: 18, carry: 25, pop: 1, farmable: true, iconUrl: `${TW_CDN}/unit_spear.png` },
    sword: { id: "sword", name: "Espadachim", short: "Esp", baseMinPerField: 22, carry: 15, pop: 1, farmable: true, iconUrl: `${TW_CDN}/unit_sword.png` },
    axe: { id: "axe", name: "Bárbaro", short: "Bár", baseMinPerField: 18, carry: 10, pop: 1, farmable: true, iconUrl: `${TW_CDN}/unit_axe.png` },
    archer: { id: "archer", name: "Arqueiro", short: "Arq", baseMinPerField: 18, carry: 10, pop: 1, farmable: true, iconUrl: `${TW_CDN}/unit_archer.png` },
    spy: { id: "spy", name: "Batedor", short: "Bat", baseMinPerField: 9, carry: 0, pop: 2, farmable: false, iconUrl: `${TW_CDN}/unit_spy.png` },
    light: { id: "light", name: "Cav. Leve", short: "CL", baseMinPerField: 10, carry: 80, pop: 4, farmable: true, iconUrl: `${TW_CDN}/unit_light.png` },
    marcher: { id: "marcher", name: "Arq. a Cavalo", short: "AC", baseMinPerField: 10, carry: 50, pop: 5, farmable: true, iconUrl: `${TW_CDN}/unit_marcher.png` },
    heavy: { id: "heavy", name: "Cav. Pesada", short: "CP", baseMinPerField: 11, carry: 50, pop: 6, farmable: true, iconUrl: `${TW_CDN}/unit_heavy.png` },
    ram: { id: "ram", name: "Aríete", short: "Arí", baseMinPerField: 30, carry: 0, pop: 5, farmable: false, iconUrl: `${TW_CDN}/unit_ram.png` },
    catapult: { id: "catapult", name: "Catapulta", short: "Cat", baseMinPerField: 30, carry: 0, pop: 8, farmable: false, iconUrl: `${TW_CDN}/unit_catapult.png` },
    knight: { id: "knight", name: "Paladino", short: "Pal", baseMinPerField: 10, carry: 100, pop: 10, farmable: true, iconUrl: `${TW_CDN}/unit_knight.png` },
    snob: { id: "snob", name: "Nobre", short: "Nob", baseMinPerField: 35, carry: 0, pop: 100, farmable: false, iconUrl: `${TW_CDN}/unit_snob.png` }
  };
  const FARM_UNIT_COLUMNS = [
    "spear",
    "sword",
    "axe",
    "spy",
    "light",
    "heavy",
    "ram",
    "catapult"
  ];
  const SMART_C_UNITS = ["light", "heavy", "spear", "sword", "axe", "marcher", "archer"];
  const INCOMING_SPEED_ORDER = [
    "spy",
    "light",
    "heavy",
    "axe",
    "sword",
    "ram",
    "snob"
  ];
  function calcCarryAndPop(units) {
    let carry = 0;
    let pop = 0;
    for (const [k, qty] of Object.entries(units)) {
      const spec = UNIT_SPECS[k];
      const n = Math.max(0, Math.floor(Number(qty) || 0));
      if (!spec || n <= 0) continue;
      carry += spec.carry * n;
      pop += spec.pop * n;
    }
    return { carry, pop };
  }
  function calcDistance(coordA, coordB) {
    const a = coordA.split("|").map(Number);
    const b = coordB.split("|").map(Number);
    if (a.length !== 2 || b.length !== 2 || a.some(Number.isNaN) || b.some(Number.isNaN)) {
      return Infinity;
    }
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  function renderUnitIcon(unit, size = 16) {
    const spec = UNIT_SPECS[unit];
    return `<img src="${spec.iconUrl}" alt="${spec.name}" title="${spec.name}" width="${size}" height="${size}" class="th-unit-img" loading="lazy">`;
  }
  const DEFAULT_WORLD = {
    worldSpeed: 1,
    unitSpeed: 1,
    fakeLimitPct: 1,
    hasArchers: false,
    hasPaladin: true,
    cancelWindowMin: 10,
    nightBonusStart: 0,
    nightBonusEnd: 8
  };
  const CONFIG_ID = "__world_config__";
  class WorldConfigImpl {
    loadedFromServer = false;
    get() {
      const cfg = Store.getToolConfig(CONFIG_ID, DEFAULT_WORLD);
      const gd2 = getPageWindow().game_data;
      if (gd2 && Array.isArray(gd2.units)) {
        cfg.hasArchers = gd2.units.includes("archer");
        cfg.hasPaladin = gd2.units.includes("knight");
      }
      return cfg;
    }
    update(patch) {
      Store.setToolConfig(CONFIG_ID, patch);
    }
    /** Tenta carregar interface.php?func=get_config (XML público do mundo TW) uma vez por sessão */
    async fetchFromServer() {
      if (this.loadedFromServer) return this.get();
      this.loadedFromServer = true;
      try {
        const res = await fetch("/interface.php?func=get_config", { credentials: "same-origin" });
        if (!res.ok) return this.get();
        const xml = await res.text();
        const doc = new DOMParser().parseFromString(xml, "text/xml");
        const num = (tag) => {
          const txt = doc.querySelector(tag)?.textContent?.trim();
          if (!txt) return null;
          const v = Number(txt);
          return Number.isFinite(v) ? v : null;
        };
        const patch = {};
        const speed = num("config > speed");
        const unitSpeed = num("config > unit_speed");
        const fakeLimit = num("config > game > fake_limit");
        const cancelSec = num("config > commands > command_cancel_time");
        const archers = num("config > game > archer");
        const nightStart = num("config > night > start_hour");
        const nightEnd = num("config > night > end_hour");
        if (speed !== null && speed > 0) patch.worldSpeed = speed;
        if (unitSpeed !== null && unitSpeed > 0) patch.unitSpeed = unitSpeed;
        if (fakeLimit !== null && fakeLimit >= 0) patch.fakeLimitPct = fakeLimit;
        if (cancelSec !== null && cancelSec > 0) patch.cancelWindowMin = Math.round(cancelSec / 60);
        if (archers !== null) patch.hasArchers = archers > 0;
        if (nightStart !== null) patch.nightBonusStart = nightStart;
        if (nightEnd !== null) patch.nightBonusEnd = nightEnd;
        if (Object.keys(patch).length > 0) {
          this.update(patch);
        }
      } catch {
      }
      return this.get();
    }
    /** Tempo de viagem em segundos de uma unidade para uma distância em campos */
    travelSeconds(unit, distanceFields) {
      const cfg = this.get();
      const factor = Math.max(0.1, Number(cfg.worldSpeed) * Number(cfg.unitSpeed));
      const minPerField = UNIT_SPECS[unit].baseMinPerField / factor;
      return Math.round(distanceFields * minPerField * 60);
    }
    /** População mínima obrigatória pelo limite de fake para uma aldeia de N pontos */
    minFakePopulation(villagePoints) {
      const cfg = this.get();
      if (!cfg.fakeLimitPct || cfg.fakeLimitPct <= 0) return 0;
      return Math.ceil(Math.max(0, villagePoints) * cfg.fakeLimitPct / 100);
    }
    isNightBonusHour(date = /* @__PURE__ */ new Date()) {
      const cfg = this.get();
      const h = date.getHours();
      if (cfg.nightBonusStart === cfg.nightBonusEnd) return false;
      if (cfg.nightBonusStart < cfg.nightBonusEnd) {
        return h >= cfg.nightBonusStart && h < cfg.nightBonusEnd;
      }
      return h >= cfg.nightBonusStart || h < cfg.nightBonusEnd;
    }
  }
  const WorldConfig = new WorldConfigImpl();
  const DB_NAME = "tribos-hub-db-v3";
  const DB_VERSION = 1;
  class HubDBImpl {
    dbPromise = null;
    memFarm = [];
    memSnapshots = [];
    memBarbs = /* @__PURE__ */ new Map();
    memNotes = /* @__PURE__ */ new Map();
    open() {
      if (this.dbPromise) return this.dbPromise;
      if (typeof indexedDB === "undefined") {
        this.dbPromise = Promise.resolve(null);
        return this.dbPromise;
      }
      this.dbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains("farm_events")) {
              const s = db.createObjectStore("farm_events", { keyPath: "id", autoIncrement: true });
              s.createIndex("scope_ts", ["scope", "timestamp"]);
            }
            if (!db.objectStoreNames.contains("account_snapshots")) {
              const s = db.createObjectStore("account_snapshots", { keyPath: "id", autoIncrement: true });
              s.createIndex("scope_ts", ["scope", "timestamp"]);
            }
            if (!db.objectStoreNames.contains("barbs")) {
              const s = db.createObjectStore("barbs", { keyPath: "key" });
              s.createIndex("scope", "scope");
            }
            if (!db.objectStoreNames.contains("report_notes")) {
              const s = db.createObjectStore("report_notes", { keyPath: "key" });
              s.createIndex("scope", "scope");
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      return this.dbPromise;
    }
    async addFarmEvent(ev) {
      this.memFarm.push(ev);
      if (this.memFarm.length > 1500) this.memFarm.splice(0, this.memFarm.length - 1500);
      const db = await this.open();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction("farm_events", "readwrite");
          tx.objectStore("farm_events").add(ev);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    async getFarmEvents(scope, sinceTs = 0) {
      const db = await this.open();
      if (!db) {
        return this.memFarm.filter((e) => e.scope === scope && e.timestamp >= sinceTs);
      }
      return new Promise((resolve) => {
        try {
          const tx = db.transaction("farm_events", "readonly");
          const idx = tx.objectStore("farm_events").index("scope_ts");
          const range = IDBKeyRange.bound([scope, sinceTs], [scope, Number.MAX_SAFE_INTEGER]);
          const req = idx.getAll(range);
          req.onsuccess = () => resolve(req.result ?? []);
          req.onerror = () => resolve(this.memFarm.filter((e) => e.scope === scope && e.timestamp >= sinceTs));
        } catch {
          resolve(this.memFarm.filter((e) => e.scope === scope && e.timestamp >= sinceTs));
        }
      });
    }
    async addSnapshot(snap) {
      this.memSnapshots.push(snap);
      if (this.memSnapshots.length > 500) this.memSnapshots.splice(0, this.memSnapshots.length - 500);
      const db = await this.open();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction("account_snapshots", "readwrite");
          tx.objectStore("account_snapshots").add(snap);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    async getSnapshots(scope, sinceTs = 0) {
      const db = await this.open();
      if (!db) {
        return this.memSnapshots.filter((s) => s.scope === scope && s.timestamp >= sinceTs);
      }
      return new Promise((resolve) => {
        try {
          const tx = db.transaction("account_snapshots", "readonly");
          const idx = tx.objectStore("account_snapshots").index("scope_ts");
          const range = IDBKeyRange.bound([scope, sinceTs], [scope, Number.MAX_SAFE_INTEGER]);
          const req = idx.getAll(range);
          req.onsuccess = () => resolve(req.result ?? []);
          req.onerror = () => resolve(this.memSnapshots.filter((s) => s.scope === scope && s.timestamp >= sinceTs));
        } catch {
          resolve(this.memSnapshots.filter((s) => s.scope === scope && s.timestamp >= sinceTs));
        }
      });
    }
    async putBarb(barb) {
      this.memBarbs.set(barb.key, barb);
      const db = await this.open();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction("barbs", "readwrite");
          tx.objectStore("barbs").put(barb);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    async deleteBarb(key) {
      this.memBarbs.delete(key);
      const db = await this.open();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction("barbs", "readwrite");
          tx.objectStore("barbs").delete(key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    async getBarbs(scope) {
      const db = await this.open();
      if (!db) {
        return Array.from(this.memBarbs.values()).filter((b) => b.scope === scope);
      }
      return new Promise((resolve) => {
        try {
          const tx = db.transaction("barbs", "readonly");
          const idx = tx.objectStore("barbs").index("scope");
          const req = idx.getAll(scope);
          req.onsuccess = () => {
            const list = req.result ?? [];
            list.forEach((b) => this.memBarbs.set(b.key, b));
            resolve(list);
          };
          req.onerror = () => resolve(Array.from(this.memBarbs.values()).filter((b) => b.scope === scope));
        } catch {
          resolve(Array.from(this.memBarbs.values()).filter((b) => b.scope === scope));
        }
      });
    }
    async putReportNote(note) {
      this.memNotes.set(note.key, note);
      const db = await this.open();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction("report_notes", "readwrite");
          tx.objectStore("report_notes").put(note);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    async deleteReportNote(key) {
      this.memNotes.delete(key);
      const db = await this.open();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction("report_notes", "readwrite");
          tx.objectStore("report_notes").delete(key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    async getReportNotes(scope) {
      const db = await this.open();
      if (!db) {
        return Array.from(this.memNotes.values()).filter((n) => n.scope === scope);
      }
      return new Promise((resolve) => {
        try {
          const tx = db.transaction("report_notes", "readonly");
          const idx = tx.objectStore("report_notes").index("scope");
          const req = idx.getAll(scope);
          req.onsuccess = () => resolve(req.result ?? []);
          req.onerror = () => resolve(Array.from(this.memNotes.values()).filter((n) => n.scope === scope));
        } catch {
          resolve(Array.from(this.memNotes.values()).filter((n) => n.scope === scope));
        }
      });
    }
  }
  const HubDB = new HubDBImpl();
  class ResourcesManager {
    static readDisplayedAmount(id) {
      const text = document.getElementById(id)?.textContent?.trim();
      if (!text) return null;
      const digits = text.replace(/\D/g, "");
      if (!digits) return null;
      const value = Number(digits);
      return Number.isFinite(value) ? value : null;
    }
    static getWood() {
      return this.readDisplayedAmount("wood") ?? GameData.wood;
    }
    static getStone() {
      return this.readDisplayedAmount("stone") ?? GameData.stone;
    }
    static getIron() {
      return this.readDisplayedAmount("iron") ?? GameData.iron;
    }
    static getAll() {
      return {
        wood: this.getWood(),
        stone: this.getStone(),
        iron: this.getIron()
      };
    }
    static getForecasts() {
      const amounts = this.getAll();
      const production = GameData.production;
      const storageMax = GameData.storageMax;
      const forecast = (amount, productionPerHour) => ({
        amount,
        productionPerHour,
        storageMax,
        minutesUntilFull: storageMax === null || productionPerHour === null || productionPerHour <= 0 ? null : Math.max(0, (storageMax - amount) / productionPerHour * 60),
        fillPercent: storageMax === null ? null : Math.min(100, amount / storageMax * 100)
      });
      return {
        wood: forecast(amounts.wood, production.wood),
        stone: forecast(amounts.stone, production.stone),
        iron: forecast(amounts.iron, production.iron)
      };
    }
  }
  const GameSelectors = {
    getServerTimeEl() {
      return document.getElementById("serverTime");
    },
    getIncomingsBadgeEl() {
      return document.getElementById("incomings_amount");
    },
    getConfirmSubmitBtn() {
      return document.getElementById("troop_confirm_submit") ?? document.querySelector("input.troop_confirm_go[type='submit']");
    },
    /** Extrai apenas HH:MM:SS da hora de chegada na página de confirmação (ignora sufixo :ms ou texto extra) */
    readArrivalClockHms() {
      const el = document.querySelector("#date_arrival .relative_time, .relative_time");
      const txt = el?.textContent ?? "";
      const m = txt.match(/(\d{1,2}:\d{2}:\d{2})/);
      if (!m) return null;
      const parts = m[1].split(":");
      return `${parts[0].padStart(2, "0")}:${parts[1]}:${parts[2]}`;
    },
    /** Lê a duração exata de marcha em segundos diretamente do atributo do TW */
    readMarchDurationSec() {
      const el = document.querySelector("#date_arrival span[data-duration], span[data-duration]");
      if (!el) return null;
      const val = Number(el.getAttribute("data-duration"));
      return Number.isFinite(val) && val > 0 ? val : null;
    },
    /** Encontra o índice real da coluna de muralha em #plunder_list sem depender de índice fixo */
    findPlunderWallColumnIndex() {
      const headerRow = document.querySelector("#plunder_list tr");
      if (!headerRow) return 6;
      const cells = Array.from(headerRow.querySelectorAll("th, td"));
      const idx = cells.findIndex(
        (cell) => Boolean(cell.querySelector('img[src*="wall"]')) || /muralha|wall/i.test(cell.textContent ?? "")
      );
      return idx >= 0 ? idx : 6;
    },
    /** Lê a fila de construção tanto no Edifício Principal (#buildqueue) como na Visão Geral (#overview_buildqueue) */
    readBuildQueue() {
      const mainRows = Array.from(
        document.querySelectorAll("#buildqueue tr.sortable_row, #buildqueue tr.lit, #buildqueue tr[class*='buildorder_']")
      );
      if (mainRows.length > 0) {
        return mainRows.map((row) => {
          const cells = row.querySelectorAll("td");
          const rawName = cells[0]?.textContent?.trim().replace(/\s+/g, " ") ?? "Edifício";
          const time = row.querySelector("span.timer, .small")?.textContent?.trim() ?? cells[1]?.textContent?.trim() ?? "-";
          return { name: rawName, remainingTime: time };
        }).filter((i) => i.name.length > 0);
      }
      const overviewRows = Array.from(
        document.querySelectorAll("#overview_buildqueue tr.queueRow")
      );
      return overviewRows.map((row) => {
        const cells = row.querySelectorAll("td");
        return {
          name: cells[1]?.textContent?.split("\n")[0]?.trim() ?? "Edifício",
          remainingTime: row.querySelector(".small, span.timer")?.textContent?.trim() ?? "-"
        };
      }).filter((item) => item.name !== "Edifício" || item.remainingTime !== "-");
    },
    getTrainSubmitBtn() {
      return document.querySelector(
        "#train_form input.btn-recruit[type='submit'], #train_form input[type='submit']"
      );
    },
    getMintCoinsBtn() {
      return document.querySelector(
        "#coin_mint_btn, form[action*='action=coin'] input[type='submit'], input[value*='Cunhar'], input[value*='Mint']"
      );
    },
    getTargetInputOnPlace() {
      return document.querySelector(
        "input.target-input-field, #place_target input[name='input'], input[name='input']"
      );
    },
    getIncomingRows() {
      return Array.from(
        document.querySelectorAll(
          "#incomings_table tr.nowrap, #commands_incomings tr.command-row"
        )
      );
    }
  };
  class BuildingManager {
    static getQueue() {
      return GameSelectors.readBuildQueue();
    }
    static getCurrentBuilding() {
      const q = this.getQueue();
      return q.length > 0 ? q[0].name : "Nenhuma";
    }
    static getRemainingTime() {
      const q = this.getQueue();
      return q.length > 0 ? q[0].remainingTime : "-";
    }
  }
  class ArmyManager {
    static getUnit(unit) {
      const element = document.querySelector(
        `[data-count="${unit}"]`
      );
      return element?.textContent?.trim() || "—";
    }
    static getSpear() {
      return this.getUnit("spear");
    }
    static getSword() {
      return this.getUnit("sword");
    }
    static getAxe() {
      return this.getUnit("axe");
    }
    static getLight() {
      return this.getUnit("light");
    }
    static getHeavy() {
      return this.getUnit("heavy");
    }
  }
  class PlaceDispatcher {
    static cachedHomeUnits = {};
    /** Lê tropas disponíveis em casa (da Praça de Reuniões atual ou do último snapshot) */
    static readHomeUnitsFromDom(doc = document) {
      const result = {};
      let foundAny = false;
      for (const unit of Object.keys(UNIT_SPECS)) {
        const allLink = doc.querySelector(
          `#units_entry_all_${unit}, a.units-entry-all[data-unit='${unit}'], [data-count='${unit}']`
        );
        if (!allLink) continue;
        const digits = (allLink.textContent ?? "").replace(/\D/g, "");
        if (digits) {
          result[unit] = Number(digits);
          foundAny = true;
        }
      }
      if (foundAny) {
        this.cachedHomeUnits = result;
        return { ...result };
      }
      return { ...this.cachedHomeUnits };
    }
    /** Tropas disponíveis em casa descontando reservas ativas de Snipes/Desvios/OPs */
    static getAvailableUnits(respectReservations = Store.load().respectTroopReservations) {
      const home = this.readHomeUnitsFromDom(document);
      if (!respectReservations) return home;
      const vid = GameData.villageId;
      if (!vid) return home;
      const asRecord = {};
      for (const [k, v] of Object.entries(home)) {
        asRecord[k] = v ?? 0;
      }
      return TroopReservationLedger.getAvailableAfterReservations(vid, asRecord);
    }
    /** Obtém tropas em casa fazendo fetch leve a `screen=place` quando fora da Praça */
    static async fetchHomeUnits() {
      const fromDom = this.readHomeUnitsFromDom(document);
      if (Object.keys(fromDom).length > 0 && new URLSearchParams(window.location.search).get("screen") === "place") {
        return fromDom;
      }
      try {
        const villageId = GameData.villageId;
        const url = villageId ? `/game.php?village=${villageId}&screen=place` : `/game.php?screen=place`;
        const res = await RequestQueue.enqueue(
          "Ler tropas na Praça",
          () => fetch(url, { credentials: "same-origin" })
        );
        if (!res.ok) return this.cachedHomeUnits;
        const html = await res.text();
        const doc = new DOMParser().parseFromString(html, "text/html");
        return this.readHomeUnitsFromDom(doc);
      } catch {
        return this.cachedHomeUnits;
      }
    }
    /**
     * Envia ataque ou apoio via Praça de Reuniões em 2 passos (`try=confirm` -> `action=command`).
     */
    static async sendCommand(targetCoord, units, opts = {}) {
      const commandType = opts.commandType ?? "attack";
      const cleanUnits = {};
      let total = 0;
      for (const [u, qty] of Object.entries(units)) {
        const n = Math.max(0, Math.floor(Number(qty) || 0));
        if (n > 0) {
          cleanUnits[u] = n;
          total += n;
        }
      }
      if (total <= 0) {
        return { ok: false, error: "Nenhuma tropa configurada para envio.", targetCoord, commandType, unitsSent: {} };
      }
      const [xStr, yStr] = targetCoord.split("|");
      if (!xStr || !yStr) {
        return { ok: false, error: "Coordenada inválida.", targetCoord, commandType, unitsSent: {} };
      }
      if (CaptchaGuard.check()) {
        return { ok: false, error: "Captcha detetado — envio bloqueado.", targetCoord, commandType, unitsSent: {} };
      }
      const villageId = opts.villageId ?? GameData.villageId;
      const basePlaceUrl = villageId ? `/game.php?village=${villageId}&screen=place` : `/game.php?screen=place`;
      const runStep = (label, fn) => opts.critical ? RequestQueue.enqueueCritical(label, fn) : RequestQueue.enqueue(label, fn, { minDelayMs: opts.minDelayMs, maxDelayMs: opts.maxDelayMs });
      try {
        const placeHtml = await runStep(`Praça -> ${targetCoord} (prep)`, async () => {
          const r = await fetch(basePlaceUrl, { credentials: "same-origin" });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.text();
        });
        const placeDoc = new DOMParser().parseFromString(placeHtml, "text/html");
        this.readHomeUnitsFromDom(placeDoc);
        const form = placeDoc.querySelector("#command-data-form");
        if (!form) {
          return { ok: false, error: "Formulário da Praça de Reuniões indisponível.", targetCoord, commandType, unitsSent: {} };
        }
        const step1Body = new URLSearchParams();
        form.querySelectorAll("input[type='hidden']").forEach((inp) => {
          if (inp.name) step1Body.set(inp.name, inp.value);
        });
        step1Body.set("x", xStr);
        step1Body.set("y", yStr);
        step1Body.set("input", targetCoord);
        if (commandType === "support") {
          step1Body.set("support", "l");
        } else {
          step1Body.set("attack", "l");
        }
        for (const [u, qty] of Object.entries(cleanUnits)) {
          step1Body.set(u, String(qty));
        }
        const confirmUrl = `${basePlaceUrl}&try=confirm`;
        const confirmHtml = await runStep(`Confirmar ${commandType} -> ${targetCoord}`, async () => {
          const r = await fetch(confirmUrl, {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
            body: step1Body.toString()
          });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.text();
        });
        const confirmDoc = new DOMParser().parseFromString(confirmHtml, "text/html");
        const errorBox = confirmDoc.querySelector(".error_box")?.textContent?.trim();
        if (errorBox) {
          return { ok: false, error: errorBox, targetCoord, commandType, unitsSent: {} };
        }
        const confirmForm = confirmDoc.querySelector("#command-data-form");
        const chInput = confirmForm?.querySelector("input[name='ch']");
        if (!confirmForm || !chInput) {
          return { ok: false, error: "Página de confirmação não devolveu token de comando.", targetCoord, commandType, unitsSent: {} };
        }
        const step2Body = new URLSearchParams();
        confirmForm.querySelectorAll("input[name]").forEach((inp) => {
          if (inp.type === "submit" || inp.type === "button") return;
          step2Body.set(inp.name, inp.value);
        });
        const actionUrl = confirmForm.getAttribute("action") || `${basePlaceUrl}&action=command&h=${GameData.csrf}`;
        await runStep(`Enviar ${commandType} -> ${targetCoord}`, async () => {
          const r = await fetch(actionUrl, {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
            body: step2Body.toString()
          });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.text();
        });
        for (const [u, qty] of Object.entries(cleanUnits)) {
          const uid = u;
          const prev = this.cachedHomeUnits[uid] ?? 0;
          this.cachedHomeUnits[uid] = Math.max(0, prev - (qty ?? 0));
        }
        return { ok: true, targetCoord, commandType, unitsSent: cleanUnits };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : String(err),
          targetCoord,
          commandType,
          unitsSent: {}
        };
      }
    }
    /** Compatibilidade direta com o Assistente Clandestino e módulos existentes */
    static async sendAttack(targetCoord, units, opts = {}) {
      return this.sendCommand(targetCoord, units, { ...opts, commandType: "attack" });
    }
    /** Envia apoio via Praça de Reuniões */
    static async sendSupport(targetCoord, units, opts = {}) {
      return this.sendCommand(targetCoord, units, { ...opts, commandType: "support" });
    }
    /** Lista comandos canceláveis na Praça (DOM atual ou fetch em background) */
    static async fetchCancelableOutgoings(villageId = GameData.villageId) {
      try {
        let doc = document;
        const onPlace = new URLSearchParams(window.location.search).get("screen") === "place";
        if (!onPlace) {
          const url = villageId ? `/game.php?village=${villageId}&screen=place` : `/game.php?screen=place`;
          const html = await RequestQueue.enqueueCritical("Ler comandos canceláveis", async () => {
            const r = await fetch(url, { credentials: "same-origin" });
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.text();
          });
          doc = new DOMParser().parseFromString(html, "text/html");
        }
        const results = [];
        doc.querySelectorAll("#commands_outgoings a.command-cancel, a.command-cancel").forEach((a) => {
          const row = a.closest("tr");
          const href = a.getAttribute("href") ?? "";
          if (!href) return;
          const label = row?.querySelector(".quickedit-label")?.textContent?.trim() ?? "Comando";
          const coord = label.match(/\b\d{3}\|\d{3}\b/)?.[0] ?? "";
          const idMatch = href.match(/id=(\d+)/);
          results.push({
            id: idMatch?.[1] ?? href,
            label,
            targetCoord: coord,
            cancelHref: href,
            remainingSec: 0
          });
        });
        return results;
      } catch {
        return [];
      }
    }
    /** Cancela um comando em marcha (com prioridade CRÍTICA) a partir de qualquer aba */
    static async cancelOutgoingByCoord(targetCoord, villageId = GameData.villageId) {
      const list = await this.fetchCancelableOutgoings(villageId);
      const match = targetCoord ? list.find((c) => c.targetCoord === targetCoord) ?? list[list.length - 1] : list[list.length - 1];
      if (!match?.cancelHref) return false;
      try {
        await RequestQueue.enqueueCritical(`Cancelar comando ${match.targetCoord || match.id}`, async () => {
          const r = await fetch(match.cancelHref, { credentials: "same-origin" });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.text();
        });
        return true;
      } catch {
        return false;
      }
    }
  }
  class MetricsCollectorImpl {
    timerId = null;
    start() {
      void this.captureSnapshot();
      if (this.timerId !== null) window.clearInterval(this.timerId);
      this.timerId = window.setInterval(() => {
        void this.captureSnapshot();
      }, 5 * 6e4);
    }
    stop() {
      if (this.timerId !== null) {
        window.clearInterval(this.timerId);
        this.timerId = null;
      }
    }
    async captureSnapshot() {
      const res = ResourcesManager.getAll();
      const prod = GameData.production;
      const prodTotal = (prod.wood ?? 0) + (prod.stone ?? 0) + (prod.iron ?? 0);
      const homeUnits = PlaceDispatcher.readHomeUnitsFromDom();
      const troopsHome = Object.values(homeUnits).reduce((a, b) => a + (b ?? 0), 0);
      await HubDB.addSnapshot({
        scope: Store.getScope(),
        timestamp: Date.now(),
        points: GameData.playerPoints || GameData.villagePoints,
        villages: GameData.playerVillages,
        wood: res.wood,
        stone: res.stone,
        iron: res.iron,
        prodTotalPerHour: prodTotal,
        pop: GameData.pop,
        popMax: GameData.popMax,
        troopsHome,
        incomings: GameData.incomings
      });
    }
    async getSummary(timeframe) {
      const hours = timeframe === "24h" ? 24 : timeframe === "7d" ? 168 : 720;
      const sinceTs = Date.now() - hours * 36e5;
      const scope = Store.getScope();
      const [events, snapshots, barbs] = await Promise.all([
        HubDB.getFarmEvents(scope, sinceTs),
        HubDB.getSnapshots(scope, sinceTs),
        HubDB.getBarbs(scope)
      ]);
      let totalLooted = 0;
      let fullCount = 0;
      let partialCount = 0;
      let emptyCount = 0;
      let lossCount = 0;
      let totalUnitsLost = 0;
      let capUsedSum = 0;
      let capTotalSum = 0;
      const villageMap = /* @__PURE__ */ new Map();
      for (const ev of events) {
        const loot = ev.wood + ev.stone + ev.iron;
        totalLooted += loot;
        totalUnitsLost += ev.unitsLost || 0;
        if (ev.haulStatus === "full") fullCount++;
        else if (ev.haulStatus === "partial") partialCount++;
        else if (ev.haulStatus === "empty") emptyCount++;
        else if (ev.haulStatus === "loss") lossCount++;
        if (ev.capacityTotal > 0) {
          capUsedSum += ev.capacityUsed;
          capTotalSum += ev.capacityTotal;
        }
        const vKey = String(ev.villageId || ev.villageName);
        const cur = villageMap.get(vKey) ?? { name: ev.villageName || "Aldeia", attacks: 0, looted: 0 };
        cur.attacks++;
        cur.looted += loot;
        villageMap.set(vKey, cur);
      }
      const bucketCount = timeframe === "24h" ? 8 : timeframe === "7d" ? 7 : 10;
      const bucketMs = hours * 36e5 / bucketCount;
      const lootByBucket = [];
      for (let i = 0; i < bucketCount; i++) {
        const start = sinceTs + i * bucketMs;
        const end = start + bucketMs;
        const sum = events.filter((e) => e.timestamp >= start && e.timestamp < end).reduce((acc, e) => acc + e.wood + e.stone + e.iron, 0);
        const d = new Date(start);
        const label = timeframe === "24h" ? `${String(d.getHours()).padStart(2, "0")}h` : `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
        lootByBucket.push({ label, value: sum });
      }
      const sampledSnaps = snapshots.length > 14 ? snapshots.filter((_, idx) => idx % Math.ceil(snapshots.length / 14) === 0 || idx === snapshots.length - 1) : snapshots;
      const pointsSeries = sampledSnaps.map((s) => {
        const d = new Date(s.timestamp);
        return {
          label: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
          value: s.points
        };
      });
      const prodSeries = sampledSnaps.map((s) => {
        const d = new Date(s.timestamp);
        return {
          label: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
          value: s.prodTotalPerHour
        };
      });
      const villageEfficiency = Array.from(villageMap.values()).sort((a, b) => b.looted - a.looted || b.attacks - a.attacks).slice(0, 6);
      const topBarbs = [...barbs].sort((a, b) => b.totalLooted - a.totalLooted || b.totalAttacks - a.totalAttacks).slice(0, 8);
      return {
        timeframe,
        totalLooted,
        lootPerHour: Math.round(totalLooted / Math.max(1, hours)),
        totalAttacks: events.length,
        fullCount,
        partialCount,
        emptyCount,
        lossCount,
        totalUnitsLost,
        avgCapacityUsagePct: capTotalSum > 0 ? Math.min(100, Math.round(capUsedSum / capTotalSum * 100)) : 0,
        lootByBucket,
        pointsSeries,
        prodSeries,
        villageEfficiency,
        topBarbs,
        latestSnapshot: snapshots[snapshots.length - 1] ?? null
      };
    }
    async getRecentEvents(limit = 30) {
      const all = await HubDB.getFarmEvents(Store.getScope(), 0);
      return all.slice(-limit).reverse();
    }
  }
  const MetricsCollector = new MetricsCollectorImpl();
  function parseIntSafe(text) {
    if (!text) return 0;
    const digits = text.replace(/[^\d]/g, "");
    const n = Number(digits);
    return Number.isFinite(n) ? n : 0;
  }
  class ReportParser {
    static parseDocument(doc, reportId) {
      const defenderLink = doc.querySelector(
        "#attack_info_def .village_anchor a, #attack_info_def td a[href*='screen=info_village']"
      );
      const defText = defenderLink?.textContent ?? doc.querySelector("#attack_info_def")?.textContent ?? "";
      const coordMatch = defText.match(/(\d{3})\|(\d{3})/);
      if (!coordMatch) return null;
      const coord = `${coordMatch[1]}|${coordMatch[2]}`;
      const dotImg = doc.querySelector(
        "img[src*='dots/green'], img[src*='dots/yellow'], img[src*='dots/red'], img[src*='dots/blue']"
      );
      const dotSrc = dotImg?.getAttribute("src") ?? "";
      let dot = "unknown";
      if (dotSrc.includes("green")) dot = "green";
      else if (dotSrc.includes("yellow")) dot = "yellow";
      else if (dotSrc.includes("red")) dot = "red";
      else if (dotSrc.includes("blue")) dot = "blue";
      const resultsRow = doc.querySelector("#attack_results");
      let lootWood = 0;
      let lootStone = 0;
      let lootIron = 0;
      let lootTotal = 0;
      let lootCapacity = 0;
      if (resultsRow) {
        const resSpans = resultsRow.querySelectorAll("span.res, td span.nowrap");
        resSpans.forEach((span) => {
          const html = span.innerHTML;
          const val = parseIntSafe(span.textContent);
          if (html.includes("wood")) lootWood = val;
          else if (html.includes("stone") || html.includes("clay")) lootStone = val;
          else if (html.includes("iron")) lootIron = val;
        });
        const capMatch = (resultsRow.textContent ?? "").match(/([\d.]+)\s*\/\s*([\d.]+)/);
        if (capMatch) {
          lootTotal = parseIntSafe(capMatch[1]);
          lootCapacity = parseIntSafe(capMatch[2]);
        } else {
          lootTotal = lootWood + lootStone + lootIron;
        }
      }
      let scoutWood = 0;
      let scoutStone = 0;
      let scoutIron = 0;
      const spyRes = doc.querySelector("#attack_spy_resources");
      if (spyRes) {
        spyRes.querySelectorAll("span.nowrap, span.res").forEach((span) => {
          const html = span.innerHTML;
          const val = parseIntSafe(span.textContent);
          if (html.includes("wood")) scoutWood = val;
          else if (html.includes("stone") || html.includes("clay")) scoutStone = val;
          else if (html.includes("iron")) scoutIron = val;
        });
      }
      let wallLevel = null;
      const spyTables = doc.querySelectorAll("#attack_spy_buildings_left tr, #attack_spy_buildings_right tr");
      spyTables.forEach((tr) => {
        const txt = (tr.textContent ?? "").toLowerCase();
        if (txt.includes("muralha") || txt.includes("wall")) {
          const cells = tr.querySelectorAll("td");
          const lv = parseIntSafe(cells[cells.length - 1]?.textContent);
          wallLevel = lv;
        }
      });
      if (wallLevel === null) {
        const dmgText = doc.body?.textContent ?? "";
        const dmgMatch = dmgText.match(/(?:muralha|wall).*?(\d+)\s*(?:para|to|->)\s*(\d+)/i);
        if (dmgMatch) {
          wallLevel = Number(dmgMatch[2]);
        }
      }
      let unitsLost = 0;
      const lossRow = doc.querySelector("#attack_info_att_units tr:nth-child(3)");
      if (lossRow) {
        lossRow.querySelectorAll("td.unit-item").forEach((td) => {
          unitsLost += parseIntSafe(td.textContent);
        });
      }
      let haulStatus = "partial";
      if (dot === "red") {
        haulStatus = "loss";
      } else if (lootCapacity > 0 && lootTotal >= lootCapacity * 0.96) {
        haulStatus = "full";
      } else if (lootTotal === 0 && scoutWood + scoutStone + scoutIron === 0) {
        haulStatus = "empty";
      }
      return {
        reportId,
        coord,
        dot,
        lootWood,
        lootStone,
        lootIron,
        lootTotal,
        lootCapacity,
        haulStatus,
        scoutWood,
        scoutStone,
        scoutIron,
        wallLevel,
        unitsLost,
        timestamp: Date.now()
      };
    }
    /** Faz fetch aos últimos N relatórios de ataque e atualiza a base IndexedDB de bárbaras */
    static async scanRecentAttackReports(maxReports = 10, skipEmptyHours = 1) {
      const parsed = [];
      try {
        const listRes = await fetch("/game.php?screen=report&mode=attack", { credentials: "same-origin" });
        if (!listRes.ok) return parsed;
        const listHtml = await listRes.text();
        const listDoc = new DOMParser().parseFromString(listHtml, "text/html");
        const links = Array.from(
          listDoc.querySelectorAll("#report_list a.report-link, #report_list a[href*='view=']")
        ).slice(0, maxReports);
        const scope = Store.getScope();
        const existingBarbs = new Map((await HubDB.getBarbs(scope)).map((b) => [b.coord, b]));
        for (const link of links) {
          const href = link.getAttribute("href");
          if (!href) continue;
          const viewMatch = href.match(/view=(\d+)/);
          const reportId = viewMatch?.[1];
          const repRes = await fetch(href, { credentials: "same-origin" });
          if (!repRes.ok) continue;
          const repHtml = await repRes.text();
          const repDoc = new DOMParser().parseFromString(repHtml, "text/html");
          const rep = this.parseDocument(repDoc, reportId);
          if (!rep) continue;
          parsed.push(rep);
          await this.applyReportToBarb(rep, existingBarbs, scope, skipEmptyHours);
        }
      } catch {
      }
      return parsed;
    }
    static async applyReportToBarb(rep, existingMap, scope, skipEmptyHours) {
      const [x, y] = rep.coord.split("|").map(Number);
      const key = `${scope}:${rep.coord}`;
      const prev = existingMap.get(rep.coord);
      const skipUntil = rep.haulStatus === "empty" && skipEmptyHours > 0 ? Date.now() + skipEmptyHours * 36e5 : prev?.skipUntil ?? null;
      const updated = {
        key,
        scope,
        coord: rep.coord,
        x,
        y,
        name: prev?.name ?? `Bárbara (${rep.coord})`,
        points: prev?.points,
        wallLevel: rep.wallLevel !== null ? rep.wallLevel : prev?.wallLevel ?? null,
        lastWood: rep.scoutWood || rep.lootWood,
        lastStone: rep.scoutStone || rep.lootStone,
        lastIron: rep.scoutIron || rep.lootIron,
        lastHaulStatus: rep.haulStatus,
        lastReportAt: rep.timestamp,
        lastAttackAt: prev?.lastAttackAt ?? rep.timestamp,
        skipUntil,
        totalAttacks: (prev?.totalAttacks ?? 0) + 1,
        totalLooted: (prev?.totalLooted ?? 0) + rep.lootTotal,
        totalLosses: (prev?.totalLosses ?? 0) + rep.unitsLost
      };
      existingMap.set(rep.coord, updated);
      await HubDB.putBarb(updated);
      await HubDB.addFarmEvent({
        scope,
        timestamp: rep.timestamp,
        villageId: GameData.villageId,
        villageName: GameData.villageName || "Aldeia",
        targetCoord: rep.coord,
        mode: "A",
        wood: rep.lootWood,
        stone: rep.lootStone,
        iron: rep.lootIron,
        haulStatus: rep.haulStatus,
        capacityUsed: rep.lootTotal,
        capacityTotal: rep.lootCapacity,
        unitsLost: rep.unitsLost
      });
      EventBus.emit("report:parsed", {
        coord: rep.coord,
        wood: rep.scoutWood || rep.lootWood,
        stone: rep.scoutStone || rep.lootStone,
        iron: rep.scoutIron || rep.lootIron,
        haulStatus: rep.haulStatus,
        wallLevel: rep.wallLevel,
        timestamp: rep.timestamp
      });
    }
  }
  function hasEnoughHomeUnits(home, needed) {
    let any = false;
    for (const [u, qty] of Object.entries(needed)) {
      const n = Math.max(0, Math.floor(Number(qty) || 0));
      if (n <= 0) continue;
      any = true;
      if ((home[u] ?? 0) < n) return false;
    }
    return any;
  }
  function calculateSmartModelC(params) {
    const totalRes = Math.max(0, params.scoutedWood + params.scoutedStone + params.scoutedIron);
    const targetCarry = Math.ceil(totalRes * (1 + Math.max(0, params.marginPct) / 100));
    if (targetCarry <= 0) return {};
    const priorityOrder = ["light", "marcher", "heavy", "spear", "sword", "axe", "archer"];
    const ordered = priorityOrder.filter((u) => params.allowedUnits.includes(u));
    let remaining = targetCarry;
    const plan = {};
    for (const unit of ordered) {
      if (remaining <= 0) break;
      const spec = UNIT_SPECS[unit];
      const avail = Math.max(0, Math.floor(params.homeUnits[unit] ?? 0));
      if (!spec || spec.carry <= 0 || avail <= 0) continue;
      const needed = Math.ceil(remaining / spec.carry);
      const take = Math.min(avail, needed);
      if (take > 0) {
        plan[unit] = take;
        remaining -= take * spec.carry;
      }
    }
    return plan;
  }
  function calculateSpeedAttack(homeUnits, caps, mins = {}) {
    const plan = {};
    for (const [u, cap] of Object.entries(caps)) {
      const uid = u;
      const limit = Math.max(0, Math.floor(Number(cap) || 0));
      const minReq = Math.max(0, Math.floor(Number(mins[uid]) || 0));
      const avail = Math.max(0, Math.floor(homeUnits[uid] ?? 0));
      if (avail < minReq) continue;
      const take = limit > 0 ? Math.min(avail, limit) : 0;
      if (take > 0 && take >= minReq) plan[uid] = take;
    }
    return plan;
  }
  function applyFakeLimitAdjustment(planned, homeUnits, villagePoints, fakeLimitOverridePct) {
    const requiredPop = fakeLimitOverridePct !== void 0 ? Math.ceil(Math.max(0, villagePoints) * Math.max(0, fakeLimitOverridePct) / 100) : WorldConfig.minFakePopulation(villagePoints);
    const units = { ...planned };
    let { pop } = calcCarryAndPop(units);
    if (requiredPop <= 0 || pop >= requiredPop) {
      return { units, adjusted: false, requiredPop, finalPop: pop };
    }
    const fillOrder = ["light", "spear", "axe", "sword", "heavy", "spy"];
    let adjusted = false;
    for (const uid of fillOrder) {
      if (pop >= requiredPop) break;
      const spec = UNIT_SPECS[uid];
      const current = Math.max(0, Math.floor(units[uid] ?? 0));
      const extraAvail = Math.max(0, Math.floor(homeUnits[uid] ?? 0) - current);
      if (extraAvail <= 0 || spec.pop <= 0) continue;
      const neededUnits = Math.ceil((requiredPop - pop) / spec.pop);
      const add = Math.min(extraAvail, neededUnits);
      if (add > 0) {
        units[uid] = current + add;
        pop += add * spec.pop;
        adjusted = true;
      }
    }
    return { units, adjusted, requiredPop, finalPop: pop };
  }
  const DEFAULT_WALL_PRESETS = [
    { level: 1, axe: 25, ram: 2, light: 0, spy: 1 },
    { level: 2, axe: 50, ram: 4, light: 0, spy: 1 },
    { level: 3, axe: 80, ram: 7, light: 0, spy: 1 },
    { level: 4, axe: 120, ram: 10, light: 0, spy: 1 },
    { level: 5, axe: 180, ram: 15, light: 0, spy: 1 },
    { level: 6, axe: 250, ram: 22, light: 0, spy: 1 },
    { level: 7, axe: 320, ram: 30, light: 0, spy: 1 },
    { level: 8, axe: 400, ram: 40, light: 0, spy: 1 }
  ];
  const DEFAULT_WALL_BREAKER_CONFIG = {
    enabled: false,
    minLevel: 1,
    includeScout: true,
    presets: DEFAULT_WALL_PRESETS
  };
  function getWallBreakerUnits(wallLevel, cfg) {
    if (!cfg.enabled || wallLevel === null || wallLevel < cfg.minLevel || wallLevel <= 0) {
      return null;
    }
    const sorted = [...cfg.presets].sort((a, b) => a.level - b.level);
    let chosen = sorted.find((p) => p.level === wallLevel);
    if (!chosen) {
      chosen = sorted[sorted.length - 1];
    }
    if (!chosen) return null;
    const units = {};
    if (chosen.axe > 0) units.axe = chosen.axe;
    if (chosen.ram > 0) units.ram = chosen.ram;
    if (chosen.light > 0) units.light = chosen.light;
    if (cfg.includeScout && chosen.spy > 0) units.spy = chosen.spy;
    return units;
  }
  function formatWallBreakerSummary(cfg) {
    const lv3 = cfg.presets.find((p) => p.level === 3) ?? cfg.presets[0];
    if (!lv3) return `a partir do nível ${cfg.minLevel}`;
    const parts = [];
    if (lv3.axe > 0) parts.push(`${lv3.axe} Bárbaro`);
    if (lv3.ram > 0) parts.push(`${lv3.ram} Aríete`);
    if (lv3.light > 0) parts.push(`${lv3.light} CL`);
    const scoutPart = cfg.includeScout && lv3.spy > 0 ? ` · ${lv3.spy} explorador junto` : "";
    return `a partir do nível ${cfg.minLevel} · nível ${lv3.level} leva ${parts.join(", ")}${scoutPart}`;
  }
  function escapeHtml(value) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return String(value ?? "").replace(/[&<>"']/g, (character) => entities[character]);
  }
  const DEFAULTS$l = {
    sendMode: "models",
    modelA: { spear: 0, sword: 0, axe: 0, spy: 0, light: 2, heavy: 0, ram: 0, catapult: 0 },
    modelB: { spear: 5, sword: 5, axe: 0, spy: 0, light: 3, heavy: 0, ram: 0, catapult: 0 },
    speedCaps: { spear: 25, sword: 25, axe: 50, spy: 1, light: 20, heavy: 10, ram: 0, catapult: 0 },
    speedMins: { spear: 0, sword: 0, axe: 0, spy: 0, light: 2, heavy: 0, ram: 0, catapult: 0 },
    radiusFields: 15,
    attacksPerTarget: 1,
    skipEmptyEnabled: true,
    skipEmptyHours: 1,
    modelCEnabled: false,
    modelCUnits: ["light", "spear", "sword", "axe"],
    modelCMarginPct: 10,
    readReportsEachRound: true,
    fullLootSendB: true,
    includeTotalLosses: false,
    wallBreaker: DEFAULT_WALL_BREAKER_CONFIG,
    autoFakeLimit: true,
    roundIntervalMin: 10,
    minDelayMs: 360,
    maxDelayMs: 720,
    maxAttacksPerRound: 25
  };
  class ClandestineFarmTool {
    id = "clandestine-farm";
    name = "Assistente de saque clandestino";
    shortDesc = "Farm completo via Praça de Reuniões para mundos sem Assistente de Saque (Clássico).";
    infoBanner = "O assistente de saque do jogo para mundos que não têm o dele (Clássico PTC1, por exemplo): modelos A, B e C, modo Speed, derrubar muralha e ajuste pelo limite de fake. Na aba Lista podes usar as teclas A, B e C para envio manual rápido.";
    category = "inicio";
    screenLabel = "Toda tela (via Praça)";
    targetScreen = { screen: "place" };
    accent = "#e11d48";
    icon = ICONS.wheat;
    running = false;
    roundBusy = false;
    nextRunAt = null;
    lastRunAt = null;
    lastRoundSent = 0;
    totalSentSession = 0;
    statusText = "Pronto";
    barbsCache = [];
    selectedBarbCoord = "";
    editingWalls = false;
    importMsg = "";
    loadedBarbs = false;
    getConfig() {
      const raw = Store.getToolConfig(this.id, DEFAULTS$l);
      return {
        ...DEFAULTS$l,
        ...raw,
        modelA: { ...DEFAULTS$l.modelA, ...raw.modelA ?? {} },
        modelB: { ...DEFAULTS$l.modelB, ...raw.modelB ?? {} },
        speedCaps: { ...DEFAULTS$l.speedCaps, ...raw.speedCaps ?? {} },
        speedMins: { ...DEFAULTS$l.speedMins, ...raw.speedMins ?? {} },
        modelCUnits: Array.isArray(raw.modelCUnits) ? raw.modelCUnits : DEFAULTS$l.modelCUnits,
        wallBreaker: {
          ...DEFAULT_WALL_BREAKER_CONFIG,
          ...raw.wallBreaker ?? {},
          presets: Array.isArray(raw.wallBreaker?.presets) ? raw.wallBreaker.presets : DEFAULT_WALL_BREAKER_CONFIG.presets
        }
      };
    }
    async ensureBarbsLoaded() {
      if (this.loadedBarbs) return;
      this.loadedBarbs = true;
      this.barbsCache = await HubDB.getBarbs(Store.getScope());
      this.sortBarbsByDistance();
      ToolEngine.notifyUpdate();
    }
    sortBarbsByDistance() {
      const origin = GameData.villageCoord;
      if (!origin) return;
      this.barbsCache.sort((a, b) => calcDistance(origin, a.coord) - calcDistance(origin, b.coord));
    }
    matchesScreen() {
      return true;
    }
    getSubTabs() {
      const logCount = ActivityLog.getAll(this.id).length;
      return [
        { id: "como-enviar", label: "Como enviar", icon: ICONS.send },
        { id: "rodada", label: "Rodada", icon: ICONS.clock },
        { id: "lista", label: "Lista", icon: ICONS.list, badge: this.barbsCache.length || void 0 },
        { id: "atividade", label: "Atividade", icon: ICONS.activity, badge: logCount || void 0 }
      ];
    }
    onEnable() {
      this.running = true;
      void this.ensureBarbsLoaded();
      const cfg = this.getConfig();
      this.nextRunAt = ServerClock.now() + Math.max(1, cfg.roundIntervalMin) * 6e4;
      this.statusText = "Esperando a próxima rodada";
    }
    onDisable() {
      this.running = false;
      this.nextRunAt = null;
      this.statusText = "Desligado";
    }
    onTick(now) {
      if (!this.running || this.roundBusy) return;
      if (this.nextRunAt !== null && now >= this.nextRunAt) {
        void this.runRound();
      }
    }
    async executeNow() {
      await this.runRound();
    }
    getEligibleBarbs(cfg) {
      const origin = GameData.villageCoord;
      const now = Date.now();
      return this.barbsCache.filter((b) => {
        if (origin && calcDistance(origin, b.coord) > cfg.radiusFields) return false;
        if (cfg.skipEmptyEnabled && b.skipUntil && b.skipUntil > now) return false;
        if (!cfg.includeTotalLosses && b.lastHaulStatus === "loss") return false;
        return true;
      });
    }
    async runRound() {
      if (this.roundBusy) return;
      this.roundBusy = true;
      const cfg = this.getConfig();
      this.statusText = "A executar rodada...";
      ToolEngine.notifyUpdate();
      try {
        await this.ensureBarbsLoaded();
        if (cfg.readReportsEachRound) {
          const parsed = await ReportParser.scanRecentAttackReports(12, cfg.skipEmptyEnabled ? cfg.skipEmptyHours : 0);
          if (parsed.length > 0) {
            this.barbsCache = await HubDB.getBarbs(Store.getScope());
            this.sortBarbsByDistance();
            ActivityLog.add(this.id, this.name, `${parsed.length} relatório(s) lido(s) antes da rodada.`, "info");
          }
        }
        const rawHomeUnits = await PlaceDispatcher.fetchHomeUnits();
        const homeUnits = Store.load().respectTroopReservations && GameData.villageId ? TroopReservationLedger.getAvailableAfterReservations(
          GameData.villageId,
          rawHomeUnits
        ) : rawHomeUnits;
        const eligible = this.getEligibleBarbs(cfg);
        if (eligible.length === 0) {
          this.statusText = "Sem bárbaras elegíveis no raio";
          ActivityLog.add(this.id, this.name, "Rodada sem alvos elegíveis (adiciona bárbaras na aba Lista).", "warn");
          this.finishRound(cfg, 0);
          return;
        }
        let sentThisRound = 0;
        const maxSent = Math.max(1, Number(cfg.maxAttacksPerRound) || 25);
        for (const barb of eligible) {
          if (sentThisRound >= maxSent || ToolEngine.isCaptchaDetected()) break;
          for (let wave = 0; wave < Math.max(1, cfg.attacksPerTarget); wave++) {
            if (sentThisRound >= maxSent) break;
            const plan = this.chooseUnitsForBarb(barb, cfg, homeUnits);
            if (!plan) continue;
            const res = await this.dispatchOne(barb, plan.units, plan.mode, cfg);
            if (res) {
              sentThisRound++;
              for (const [u, qty] of Object.entries(plan.units)) {
                const uid = u;
                homeUnits[uid] = Math.max(0, (homeUnits[uid] ?? 0) - (qty ?? 0));
              }
            } else {
              break;
            }
          }
        }
        this.finishRound(cfg, sentThisRound);
      } finally {
        this.roundBusy = false;
        ToolEngine.notifyUpdate();
      }
    }
    finishRound(cfg, sentCount) {
      this.lastRunAt = ServerClock.now();
      this.lastRoundSent = sentCount;
      this.totalSentSession += sentCount;
      this.nextRunAt = this.running ? ServerClock.now() + Math.max(1, Number(cfg.roundIntervalMin) || 10) * 6e4 : null;
      this.statusText = this.running ? "Esperando a próxima rodada" : "Rodada concluída";
      ActivityLog.add(
        this.id,
        this.name,
        `Rodada terminada: ${sentCount} ataque(s) enviado(s).`,
        sentCount > 0 ? "success" : "info"
      );
      EventBus.emit("toast:show", {
        message: `Saque Clandestino: ${sentCount} ataque(s) enviado(s)`,
        level: sentCount > 0 ? "success" : "info"
      });
    }
    chooseUnitsForBarb(barb, cfg, homeUnits) {
      const wallUnits = getWallBreakerUnits(barb.wallLevel, cfg.wallBreaker);
      if (wallUnits && hasEnoughHomeUnits(homeUnits, wallUnits)) {
        return { mode: "WALL", units: wallUnits };
      }
      if (cfg.sendMode === "speed") {
        const speedUnits = calculateSpeedAttack(homeUnits, cfg.speedCaps, cfg.speedMins);
        if (!hasEnoughHomeUnits(homeUnits, speedUnits)) return null;
        return { mode: "S", units: this.maybeApplyFakeLimit(speedUnits, homeUnits, cfg) };
      }
      if (cfg.modelCEnabled && barb.lastWood + barb.lastStone + barb.lastIron > 0) {
        const cUnits = calculateSmartModelC({
          scoutedWood: barb.lastWood,
          scoutedStone: barb.lastStone,
          scoutedIron: barb.lastIron,
          marginPct: cfg.modelCMarginPct,
          allowedUnits: cfg.modelCUnits,
          homeUnits
        });
        if (hasEnoughHomeUnits(homeUnits, cUnits)) {
          return { mode: "C", units: this.maybeApplyFakeLimit(cUnits, homeUnits, cfg) };
        }
      }
      if (cfg.fullLootSendB && barb.lastHaulStatus === "full" && hasEnoughHomeUnits(homeUnits, cfg.modelB)) {
        return { mode: "B", units: this.maybeApplyFakeLimit(cfg.modelB, homeUnits, cfg) };
      }
      if (hasEnoughHomeUnits(homeUnits, cfg.modelA)) {
        return { mode: "A", units: this.maybeApplyFakeLimit(cfg.modelA, homeUnits, cfg) };
      }
      if (hasEnoughHomeUnits(homeUnits, cfg.modelB)) {
        return { mode: "B", units: this.maybeApplyFakeLimit(cfg.modelB, homeUnits, cfg) };
      }
      return null;
    }
    maybeApplyFakeLimit(units, home, cfg) {
      if (!cfg.autoFakeLimit) return units;
      return applyFakeLimitAdjustment(units, home, GameData.villagePoints).units;
    }
    async dispatchOne(barb, units, mode, cfg) {
      const res = await PlaceDispatcher.sendAttack(barb.coord, units, {
        minDelayMs: cfg.minDelayMs,
        maxDelayMs: cfg.maxDelayMs
      });
      if (!res.ok) {
        ActivityLog.add(this.id, this.name, `Falha em ${barb.coord} (${mode}): ${res.error}`, "warn");
        return false;
      }
      barb.lastAttackAt = Date.now();
      barb.totalAttacks = (barb.totalAttacks ?? 0) + 1;
      await HubDB.putBarb(barb);
      const { carry } = calcCarryAndPop(units);
      await HubDB.addFarmEvent({
        scope: Store.getScope(),
        timestamp: Date.now(),
        villageId: GameData.villageId,
        villageName: GameData.villageName || "Aldeia",
        targetCoord: barb.coord,
        mode,
        wood: 0,
        stone: 0,
        iron: 0,
        haulStatus: "sent",
        capacityUsed: 0,
        capacityTotal: carry,
        unitsLost: 0
      });
      EventBus.emit("farm:sent", {
        toolId: this.id,
        targetCoord: barb.coord,
        mode,
        units,
        timestamp: Date.now()
      });
      ActivityLog.add(this.id, this.name, `Enviado [${mode}] para ${barb.coord} (carga ${carry}).`, "success");
      return true;
    }
    onKeyDown(e, activeSubTab) {
      if (activeSubTab !== "lista") return false;
      const key = e.key.toUpperCase();
      if (key !== "A" && key !== "B" && key !== "C") return false;
      const cfg = this.getConfig();
      const eligible = this.getEligibleBarbs(cfg);
      const target = eligible.find((b) => b.coord === this.selectedBarbCoord) ?? eligible[0];
      if (!target) return false;
      e.preventDefault();
      void this.manualSend(target.coord, key);
      return true;
    }
    async manualSend(coord, mode) {
      const barb = this.barbsCache.find((b) => b.coord === coord);
      if (!barb) return;
      const cfg = this.getConfig();
      const homeUnits = await PlaceDispatcher.fetchHomeUnits();
      let units = null;
      if (mode === "A") units = cfg.modelA;
      else if (mode === "B") units = cfg.modelB;
      else if (mode === "C") {
        units = calculateSmartModelC({
          scoutedWood: barb.lastWood,
          scoutedStone: barb.lastStone,
          scoutedIron: barb.lastIron,
          marginPct: cfg.modelCMarginPct,
          allowedUnits: cfg.modelCUnits,
          homeUnits
        });
      } else if (mode === "WALL") {
        units = getWallBreakerUnits(barb.wallLevel ?? 1, { ...cfg.wallBreaker, enabled: true });
      }
      if (!units || Object.values(units).every((v) => !v)) {
        EventBus.emit("toast:show", { message: `Sem tropas configuradas/espiadas para [${mode}] em ${coord}.`, level: "warn" });
        return;
      }
      units = this.maybeApplyFakeLimit(units, homeUnits, cfg);
      const ok = await this.dispatchOne(barb, units, mode, cfg);
      if (ok) {
        EventBus.emit("toast:show", { message: `Ataque [${mode}] enviado para ${coord}!`, level: "success" });
      }
      ToolEngine.notifyUpdate();
    }
    getRuntimeInfo() {
      const countdownSec = this.running && this.nextRunAt !== null ? Math.max(0, Math.round((this.nextRunAt - ServerClock.now()) / 1e3)) : null;
      const cfg = this.getConfig();
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.totalSentSession > 0 ? this.totalSentSession : void 0,
        countdownSec,
        intervalSec: Math.max(1, cfg.roundIntervalMin) * 60,
        nextRunAt: this.nextRunAt,
        lastRunAt: this.lastRunAt,
        lastSummary: this.lastRunAt ? `${this.lastRoundSent} enviados na última rodada` : void 0,
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "como-enviar") {
      void this.ensureBarbsLoaded();
      if (activeSubTab === "rodada") return this.renderRoundTab();
      if (activeSubTab === "lista") return this.renderListTab();
      if (activeSubTab === "atividade") return this.renderActivityTab();
      return this.renderHowToSendTab();
    }
    renderHowToSendTab() {
      const cfg = this.getConfig();
      const statsA = calcCarryAndPop(cfg.modelA);
      const statsB = calcCarryAndPop(cfg.modelB);
      const statsS = calcCarryAndPop(cfg.speedCaps);
      const statsSMin = calcCarryAndPop(cfg.speedMins);
      const fakeMinPop = WorldConfig.minFakePopulation(GameData.villagePoints);
      const eligibleCount = this.getEligibleBarbs(cfg).length;
      const estimatedNext = Math.min(cfg.maxAttacksPerRound, eligibleCount * Math.max(1, cfg.attacksPerTarget));
      const homeSnap = PlaceDispatcher.readHomeUnitsFromDom(document);
      const homeTotal = Object.values(homeSnap).reduce((s, n) => s + (n ?? 0), 0);
      const unitHeaders = FARM_UNIT_COLUMNS.map((u) => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("");
      const renderModelRow = (badge, badgeCls, mapKey, counts, stats) => `
            <tr>
                <td><span class="th-model-pill ${badgeCls}">${badge}</span></td>
                ${FARM_UNIT_COLUMNS.map((u) => `
                    <td class="th-center">
                        <input class="th-unit-input" type="number" min="0" max="99999"
                            data-cf-unit="${mapKey}:${u}" value="${counts[u] ?? 0}">
                    </td>
                `).join("")}
                <td class="th-num"><strong>${stats.carry}</strong></td>
                <td class="th-num"><strong>${stats.pop}</strong></td>
            </tr>
        `;
      const cUnitBtns = SMART_C_UNITS.filter((u) => u !== "archer" && u !== "marcher" || WorldConfig.get().hasArchers).map((u) => {
        const active = cfg.modelCUnits.includes(u);
        return `
                <button type="button" class="th-unit-toggle ${active ? "is-active" : ""}"
                    data-tool-action="toggle-c-unit" data-unit="${u}" title="${u}">
                    ${renderUnitIcon(u, 16)}
                </button>
            `;
      }).join("");
      const wallPresetsHtml = this.editingWalls ? `
            <div class="th-wall-editor">
                <table class="th-table">
                    <thead>
                        <tr>
                            <th>Muralha</th>
                            <th>${renderUnitIcon("axe", 16)} Bárbaro</th>
                            <th>${renderUnitIcon("ram", 16)} Aríete</th>
                            <th>${renderUnitIcon("light", 16)} CL</th>
                            <th>${renderUnitIcon("spy", 16)} Batedor</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${cfg.wallBreaker.presets.map((p, idx) => `
                            <tr>
                                <td><strong>Nível ${p.level}</strong></td>
                                <td><input class="th-unit-input" type="number" min="0" data-wall-preset="${idx}:axe" value="${p.axe}"></td>
                                <td><input class="th-unit-input" type="number" min="0" data-wall-preset="${idx}:ram" value="${p.ram}"></td>
                                <td><input class="th-unit-input" type="number" min="0" data-wall-preset="${idx}:light" value="${p.light}"></td>
                                <td><input class="th-unit-input" type="number" min="0" data-wall-preset="${idx}:spy" value="${p.spy}"></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        ` : "";
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Enviados (sessão)</span><strong class="th-mini-val th-mono">${this.totalSentSession}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Bárbaras elegíveis</span><strong class="th-mini-val th-mono">${eligibleCount} / ${this.barbsCache.length}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Próx. rodada estimada</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${estimatedNext} ataques</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Tropas em casa (lidas)</span><strong class="th-mini-val th-mono">${homeTotal}</strong></div>
            </div>

            <div class="th-mode-grid">
                <button type="button" class="th-mode-card ${cfg.sendMode === "models" ? "is-selected" : ""}"
                    data-tool-action="set-mode" data-mode="models">
                    <div class="th-mode-badges">
                        <span class="th-model-pill is-a">A</span>
                        <span class="th-model-pill is-b">B</span>
                        <span class="th-model-pill is-c">C</span>
                    </div>
                    <div class="th-mode-text">
                        <strong>Modelos A, B e C</strong>
                        <span>Tropas fixas por ataque, como no assistente do jogo.</span>
                    </div>
                    ${cfg.sendMode === "models" ? `<span class="th-in-use">em uso</span>` : ""}
                </button>

                <button type="button" class="th-mode-card ${cfg.sendMode === "speed" ? "is-selected" : ""}"
                    data-tool-action="set-mode" data-mode="speed">
                    <div class="th-mode-badges">
                        <span class="th-model-pill is-s">S</span>
                    </div>
                    <div class="th-mode-text">
                        <strong>Speed (tudo)</strong>
                        <span>Cada ataque leva tudo o que está em casa, até ao teto de cada unidade.</span>
                    </div>
                    ${cfg.sendMode === "speed" ? `<span class="th-in-use">em uso</span>` : ""}
                </button>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">${cfg.sendMode === "models" ? "Tropas dos modelos" : "Teto máximo por unidade (Modo Speed)"}</div>
                <div class="th-table-wrap">
                    <table class="th-table th-troops-table">
                        <thead>
                            <tr>
                                <th style="width:42px"></th>
                                ${unitHeaders}
                                <th class="th-num">Carga</th>
                                <th class="th-num">Pop.</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${cfg.sendMode === "models" ? renderModelRow("A", "is-a", "modelA", cfg.modelA, statsA) + renderModelRow("B", "is-b", "modelB", cfg.modelB, statsB) : renderModelRow("T", "is-s", "speedCaps", cfg.speedCaps, statsS) + renderModelRow("M", "is-b", "speedMins", cfg.speedMins, statsSMin)}
                        </tbody>
                    </table>
                </div>
                <p class="th-help" style="margin:10px 0 0">As tropas de cada ataque. O B é o maior: vai quando o último saque voltou cheio.</p>

                <div class="th-divider"></div>
                <div class="th-panel-title">Complementos</div>

                <div class="th-comp-grid">
                    <div class="th-comp-col">
                        <div class="th-inline-controls">
                            <label class="th-inline-field">
                                <span>Raio</span>
                                <input class="th-unit-input" type="number" min="1" max="100" data-cfg="radiusFields" value="${cfg.radiusFields}">
                                <span class="th-muted">campos</span>
                            </label>
                            <label class="th-inline-field">
                                <span>Ataques por alvo</span>
                                <input class="th-unit-input" type="number" min="1" max="10" data-cfg="attacksPerTarget" value="${cfg.attacksPerTarget}">
                            </label>
                        </div>

                        <div class="th-inline-toggle">
                            <label class="th-switch">
                                <input type="checkbox" data-cfg="skipEmptyEnabled" ${cfg.skipEmptyEnabled ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </label>
                            <span>Pular aldeia vazia por</span>
                            <input class="th-unit-input" type="number" min="1" max="48" data-cfg="skipEmptyHours" value="${cfg.skipEmptyHours}">
                            <span class="th-muted">h</span>
                        </div>

                        <div class="th-inline-toggle">
                            <label class="th-switch">
                                <input type="checkbox" data-cfg="modelCEnabled" ${cfg.modelCEnabled ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </label>
                            <span>Botão C com</span>
                            <span class="th-model-pill is-c">C</span>
                        </div>

                        <div class="th-c-bar">
                            <div class="th-unit-toggles">${cUnitBtns}</div>
                            <label class="th-inline-field">
                                <span class="th-muted">Folga do C</span>
                                <input class="th-unit-input" type="number" min="0" max="100" data-cfg="modelCMarginPct" value="${cfg.modelCMarginPct}">
                                <span class="th-muted">%</span>
                            </label>
                        </div>
                    </div>

                    <div class="th-comp-col">
                        <label class="th-inline-toggle">
                            <span class="th-switch">
                                <input type="checkbox" data-cfg="readReportsEachRound" ${cfg.readReportsEachRound ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </span>
                            <span>Ler os relatórios a cada rodada</span>
                        </label>
                        <label class="th-inline-toggle">
                            <span class="th-switch">
                                <input type="checkbox" data-cfg="fullLootSendB" ${cfg.fullLootSendB ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </span>
                            <span>Saque cheio: mandar o B</span>
                        </label>
                        <label class="th-inline-toggle">
                            <span class="th-switch">
                                <input type="checkbox" data-cfg="includeTotalLosses" ${cfg.includeTotalLosses ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </span>
                            <span>Incluir perdas totais (relatórios vermelhos)</span>
                        </label>
                    </div>
                </div>
            </div>

            <div class="th-panel th-feature-row-panel">
                <div class="th-feature-head">
                    <div class="th-feature-icon">${ICONS.hammer}</div>
                    <div class="th-feature-body">
                        <div class="th-feature-title">
                            <strong>Derrubar muralha</strong>
                            <span class="th-muted">${cfg.wallBreaker.enabled ? "ligado" : "desligado"}</span>
                        </div>
                        <p class="th-help" style="margin:3px 0 2px">A bárbara com muralha no último relatório recebe as tropas do nível em vez de saque. Com a muralha no chão, o saque volta sozinho.</p>
                        <div class="th-help" style="margin:0;color:#cbd5e1">${escapeHtml(formatWallBreakerSummary(cfg.wallBreaker))}</div>
                    </div>
                    <div class="th-feature-actions">
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="toggle-wall-editor">
                            ${this.editingWalls ? "Fechar níveis" : "Editar tropas por nível"}
                        </button>
                        <label class="th-switch">
                            <input type="checkbox" data-wall-cfg="enabled" ${cfg.wallBreaker.enabled ? "checked" : ""}>
                            <span class="th-slider"></span>
                        </label>
                    </div>
                </div>
                ${wallPresetsHtml}
            </div>

            <div class="th-panel th-feature-row-panel">
                <div class="th-feature-head">
                    <div class="th-feature-icon">${ICONS.shield}</div>
                    <div class="th-feature-body">
                        <div class="th-feature-title">
                            <strong>Ajuste automático de tropas (Limite de Fake)</strong>
                            <span class="th-muted">${cfg.autoFakeLimit ? "ligado" : "desligado"}</span>
                        </div>
                        <p class="th-help" style="margin:3px 0 0">
                            Se o modelo ficar abaixo do limite mínimo de população do mundo (${WorldConfig.get().fakeLimitPct}% · mín. ${fakeMinPop} pop. nesta aldeia), completa automaticamente com tropas disponíveis em casa.
                        </p>
                    </div>
                    <div class="th-feature-actions">
                        <label class="th-switch">
                            <input type="checkbox" data-cfg="autoFakeLimit" ${cfg.autoFakeLimit ? "checked" : ""}>
                            <span class="th-slider"></span>
                        </label>
                    </div>
                </div>
            </div>
        `;
    }
    renderRoundTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Controlo de Rodadas & Cadência Humana</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Intervalo entre rodadas (minutos)</span>
                        <input class="th-input" type="number" min="1" max="240" data-cfg="roundIntervalMin" value="${cfg.roundIntervalMin}">
                    </label>
                    <label class="th-field">
                        <span>Máximo de ataques por rodada</span>
                        <input class="th-input" type="number" min="1" max="200" data-cfg="maxAttacksPerRound" value="${cfg.maxAttacksPerRound}">
                    </label>
                    <label class="th-field">
                        <span>Delay humano mínimo (ms — Gaussiano)</span>
                        <input class="th-input" type="number" min="300" max="5000" step="20" data-cfg="minDelayMs" value="${cfg.minDelayMs}">
                    </label>
                    <label class="th-field">
                        <span>Delay humano máximo (ms — Gaussiano)</span>
                        <input class="th-input" type="number" min="350" max="10000" step="20" data-cfg="maxDelayMs" value="${cfg.maxDelayMs}">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="run-now">Executar rodada agora</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="scan-reports">Ler relatórios agora</button>
                </div>
            </div>
        `;
    }
    renderListTab() {
      const cfg = this.getConfig();
      const origin = GameData.villageCoord;
      const now = Date.now();
      const rows = this.barbsCache.map((b) => {
        const dist = origin ? calcDistance(origin, b.coord) : null;
        const outOfRadius = dist !== null && dist > cfg.radiusFields;
        const isSkipped = Boolean(cfg.skipEmptyEnabled && b.skipUntil && b.skipUntil > now);
        const selected = this.selectedBarbCoord === b.coord;
        const haulBadge = b.lastHaulStatus === "full" ? `<span class="th-badge th-badge-green">Cheio</span>` : b.lastHaulStatus === "empty" ? `<span class="th-badge th-badge-amber">Vazio</span>` : b.lastHaulStatus === "loss" ? `<span class="th-badge th-badge-red">Perda</span>` : `<span class="th-badge th-badge-blue">Parcial</span>`;
        return `
                <tr class="${selected ? "is-selected" : ""} ${outOfRadius ? "th-row-dim" : ""}"
                    data-tool-action="select-barb" data-coord="${escapeHtml(b.coord)}">
                    <td><strong>${escapeHtml(b.coord)}</strong></td>
                    <td class="th-num">${dist !== null ? dist.toFixed(1) : "—"}</td>
                    <td class="th-center">${b.wallLevel !== null ? `<span class="th-badge ${b.wallLevel > 0 ? "th-badge-red" : "th-badge-green"}">Nv ${b.wallLevel}</span>` : "—"}</td>
                    <td>${haulBadge}</td>
                    <td class="th-muted">${isSkipped ? `Pula até ${ServerClock.formatHm(b.skipUntil)}` : outOfRadius ? "Fora raio" : "Pronta"}</td>
                    <td>
                        <div class="th-quick-abc">
                            <button type="button" class="th-abc-btn is-a" data-tool-action="send-a" data-coord="${escapeHtml(b.coord)}" title="Atalho: tecla A">A</button>
                            <button type="button" class="th-abc-btn is-b" data-tool-action="send-b" data-coord="${escapeHtml(b.coord)}" title="Atalho: tecla B">B</button>
                            <button type="button" class="th-abc-btn is-c" data-tool-action="send-c" data-coord="${escapeHtml(b.coord)}" title="Atalho: tecla C">C</button>
                            <button type="button" class="th-abc-btn is-del" data-tool-action="del-barb" data-coord="${escapeHtml(b.coord)}" title="Remover">×</button>
                        </div>
                    </td>
                </tr>
            `;
      }).join("");
      return `
            <div class="th-panel">
                <div class="th-panel-title">Importar Aldeias Bárbaras (${this.barbsCache.length} guardadas)</div>
                <p class="th-help">Cola coordenadas (ex.: <code>510|485 512|490</code>) ou clica em <strong>Ler relatórios</strong> para preencher automaticamente.</p>
                <textarea class="th-textarea" rows="3" data-cf-import placeholder="Cola coordenadas de bárbaras aqui..."></textarea>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="import-barbs">Adicionar coordenadas</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="scan-reports">Importar dos relatórios</button>
                </div>
                ${this.importMsg ? `<p class="th-status-msg">${escapeHtml(this.importMsg)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Lista Interativa (Atalhos de teclado: A, B, C)</div>
                ${this.barbsCache.length === 0 ? `<p class="th-muted">Nenhuma bárbara na lista ainda. Adiciona coordenadas acima.</p>` : `<div class="th-table-wrap">
                        <table class="th-table">
                            <thead>
                                <tr><th>Coord</th><th class="th-num">Dist.</th><th class="th-center">Muralha</th><th>Último saque</th><th>Estado</th><th>Enviar</th></tr>
                            </thead>
                            <tbody>${rows}</tbody>
                        </table>
                       </div>`}
            </div>
        `;
    }
    renderActivityTab() {
      const logs = ActivityLog.getAll(this.id);
      return `
            <div class="th-panel">
                <div class="th-panel-title">Atividade do Assistente Clandestino (${logs.length})</div>
                ${logs.length === 0 ? `<p class="th-muted">Sem atividade registada ainda nesta sessão.</p>` : logs.slice(0, 60).map((l) => `
                        <div class="th-log-row">
                            <span class="th-log-time">${ServerClock.formatMs(l.timestamp).slice(0, 8)}</span>
                            <span class="th-badge th-badge-${l.level === "error" ? "red" : l.level === "warn" ? "amber" : l.level === "success" ? "green" : "blue"}">${escapeHtml(l.level)}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
            </div>
        `;
    }
    async onAction(action, target, container) {
      const cfg = this.getConfig();
      if (action === "set-mode") {
        const mode = target.dataset.mode === "speed" ? "speed" : "models";
        Store.setToolConfig(this.id, { sendMode: mode });
      } else if (action === "toggle-c-unit") {
        const u = target.dataset.unit;
        if (!u) return;
        const list = cfg.modelCUnits.includes(u) ? cfg.modelCUnits.filter((x) => x !== u) : [...cfg.modelCUnits, u];
        Store.setToolConfig(this.id, { modelCUnits: list });
      } else if (action === "toggle-wall-editor") {
        this.editingWalls = !this.editingWalls;
      } else if (action === "run-now") {
        await this.runRound();
      } else if (action === "scan-reports") {
        const parsed = await ReportParser.scanRecentAttackReports(15, cfg.skipEmptyEnabled ? cfg.skipEmptyHours : 0);
        this.barbsCache = await HubDB.getBarbs(Store.getScope());
        this.sortBarbsByDistance();
        this.importMsg = `Lidos ${parsed.length} relatório(s). Total de bárbaras: ${this.barbsCache.length}.`;
      } else if (action === "import-barbs") {
        const text = container.querySelector("[data-cf-import]")?.value ?? "";
        const matches = Array.from(new Set(text.match(/\b\d{3}\|\d{3}\b/g) ?? []));
        if (!matches.length) {
          this.importMsg = "Nenhuma coordenada válida encontrada (formato XXX|YYY).";
          return;
        }
        const scope = Store.getScope();
        const existing = new Set(this.barbsCache.map((b) => b.coord));
        let added = 0;
        for (const coord of matches) {
          if (existing.has(coord)) continue;
          const [x, y] = coord.split("|").map(Number);
          const rec = {
            key: `${scope}:${coord}`,
            scope,
            coord,
            x,
            y,
            wallLevel: null,
            lastWood: 0,
            lastStone: 0,
            lastIron: 0,
            lastHaulStatus: "unknown",
            lastReportAt: null,
            lastAttackAt: null,
            skipUntil: null,
            totalAttacks: 0,
            totalLooted: 0,
            totalLosses: 0
          };
          await HubDB.putBarb(rec);
          this.barbsCache.push(rec);
          added++;
        }
        this.sortBarbsByDistance();
        this.importMsg = `${added} bárbara(s) nova(s) adicionada(s).`;
      } else if (action === "select-barb") {
        this.selectedBarbCoord = target.dataset.coord ?? "";
      } else if (action === "send-a" && target.dataset.coord) {
        await this.manualSend(target.dataset.coord, "A");
      } else if (action === "send-b" && target.dataset.coord) {
        await this.manualSend(target.dataset.coord, "B");
      } else if (action === "send-c" && target.dataset.coord) {
        await this.manualSend(target.dataset.coord, "C");
      } else if (action === "del-barb" && target.dataset.coord) {
        const coord = target.dataset.coord;
        await HubDB.deleteBarb(`${Store.getScope()}:${coord}`);
        this.barbsCache = this.barbsCache.filter((b) => b.coord !== coord);
      }
    }
    onChange(target) {
      const cfg = this.getConfig();
      if (target.dataset.cfUnit) {
        const [mapKey, unit] = target.dataset.cfUnit.split(":");
        const updated = { ...cfg[mapKey], [unit]: Math.max(0, Math.floor(Number(target.value) || 0)) };
        Store.setToolConfig(this.id, { [mapKey]: updated });
        return;
      }
      if (target.dataset.wallCfg === "enabled" && target instanceof HTMLInputElement) {
        Store.setToolConfig(this.id, {
          wallBreaker: { ...cfg.wallBreaker, enabled: target.checked }
        });
        return;
      }
      if (target.dataset.wallPreset) {
        const [idxStr, field] = target.dataset.wallPreset.split(":");
        const idx = Number(idxStr);
        const presets = cfg.wallBreaker.presets.map(
          (p, i) => i === idx ? { ...p, [field]: Math.max(0, Math.floor(Number(target.value) || 0)) } : p
        );
        Store.setToolConfig(this.id, {
          wallBreaker: { ...cfg.wallBreaker, presets }
        });
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULT_PROFILE = {
    id: "default",
    name: "Padrão",
    mode: "smart",
    sendStrategy: "standard",
    minIntervalMs: 320,
    maxIntervalMs: 620,
    maxDistA: 25,
    maxDistB: 25,
    maxWallLevel: 2,
    skipUnknownWall: false,
    stopOnLosses: true,
    fullLootFirst: true,
    emptyOrder: "A_B",
    fullOrder: "B_A",
    actionGreen: "ab",
    actionYellow: "ab",
    actionBlue: "wall",
    actionRed: "skip",
    minBarbPoints: 0,
    maxBarbPoints: 3e3,
    autoReloadSec: 300,
    switchVillageWhenEmpty: false
  };
  const DEFAULTS$k = {
    activeProfileId: "default",
    profiles: [DEFAULT_PROFILE]
  };
  class AutoFarmTool {
    id = "auto-farm";
    name = "Auto Farm (AS)";
    shortDesc = "Farm inteligente no Assistente de Saque oficial com perfis, regras por relatório e delay gaussiano.";
    category = "inicio";
    screenLabel = "Assistente de Farm";
    targetScreen = { screen: "am_farm" };
    accent = "#f59e0b";
    icon = ICONS.wheat;
    running = false;
    attackTimer = null;
    reloadAt = null;
    sentCount = 0;
    skippedCount = 0;
    lastRunAt = null;
    statusText = "Pronto";
    getConfig() {
      const raw = Store.getToolConfig(this.id, DEFAULTS$k);
      const profiles = Array.isArray(raw.profiles) && raw.profiles.length > 0 ? raw.profiles.map((p) => ({ ...DEFAULT_PROFILE, ...p })) : [DEFAULT_PROFILE];
      const activeId = profiles.some((p) => p.id === raw.activeProfileId) ? raw.activeProfileId : profiles[0].id;
      return { activeProfileId: activeId, profiles };
    }
    getActiveProfile() {
      const cfg = this.getConfig();
      return cfg.profiles.find((p) => p.id === cfg.activeProfileId) ?? cfg.profiles[0];
    }
    updateActiveProfile(patch) {
      const cfg = this.getConfig();
      const profiles = cfg.profiles.map(
        (p) => p.id === cfg.activeProfileId ? { ...p, ...patch } : p
      );
      Store.setToolConfig(this.id, { profiles });
    }
    matchesScreen(screen) {
      return screen === "am_farm";
    }
    getSubTabs() {
      return [
        { id: "geral", label: "Geral & Perfis", icon: ICONS.sliders },
        { id: "relatorios", label: "Relatórios & Filtros", icon: ICONS.shield },
        { id: "historico", label: "Histórico", icon: ICONS.history, badge: this.sentCount || void 0 }
      ];
    }
    onEnable() {
      if (this.running) return;
      this.running = true;
      const p = this.getActiveProfile();
      this.reloadAt = p.autoReloadSec > 0 ? Date.now() + p.autoReloadSec * 1e3 : null;
      this.statusText = `A farmar (${p.name})...`;
      ActivityLog.add(this.id, this.name, `Iniciado perfil "${p.name}" (muralha <= ${p.maxWallLevel}).`, "success");
      this.scheduleNextAttack();
    }
    onDisable() {
      this.running = false;
      if (this.attackTimer !== null) {
        window.clearTimeout(this.attackTimer);
        this.attackTimer = null;
      }
      this.reloadAt = null;
      this.statusText = "Desligado";
    }
    onTick(now) {
      if (!this.running || !this.reloadAt) return;
      if (now >= this.reloadAt) {
        if (ToolEngine.hasCriticalArmedTool()) {
          this.reloadAt = now + 6e4;
          return;
        }
        ActivityLog.add(this.id, this.name, "Recarregando página para novo ciclo de farm.", "info");
        window.location.reload();
      }
    }
    executeNow() {
      this.executeOneAttack();
    }
    scheduleNextAttack() {
      if (!this.running) return;
      const p = this.getActiveProfile();
      const wait = gaussianDelay(Math.max(220, Number(p.minIntervalMs) || 320), Math.max(300, Number(p.maxIntervalMs) || 620));
      this.attackTimer = window.setTimeout(() => {
        this.attackTimer = null;
        this.executeOneAttack();
        if (this.running) this.scheduleNextAttack();
      }, wait);
    }
    resolveTemplates() {
      const templates = getPageWindow().Accountmanager?.farm?.templates;
      if (!templates) return {};
      const entries = Object.entries(templates);
      const btnA = document.querySelector("#plunder_list a.farm_icon_a");
      const btnB = document.querySelector("#plunder_list a.farm_icon_b");
      const idA = btnA?.getAttribute("onclick")?.match(/,\s*(\d+)\s*\)/)?.[1];
      const idB = btnB?.getAttribute("onclick")?.match(/,\s*(\d+)\s*\)/)?.[1];
      const findById = (id) => id ? templates[`t_${id}`] ?? templates[id] : void 0;
      return {
        a: findById(idA) ?? entries[0]?.[1],
        b: findById(idB) ?? entries[1]?.[1]
      };
    }
    hasEnoughUnits(template) {
      const current = getPageWindow().Accountmanager?.farm?.current_units;
      if (!template || !current) return true;
      const avail = Store.load().respectTroopReservations && GameData.villageId ? TroopReservationLedger.getAvailableAfterReservations(GameData.villageId, current) : current;
      for (const [unit, needed] of Object.entries(template)) {
        if (needed > 0 && (avail[unit] ?? 0) < needed) return false;
      }
      return true;
    }
    executeOneAttack() {
      if (!this.running || CaptchaGuard.check()) return;
      const p = this.getActiveProfile();
      const wallColIdx = GameSelectors.findPlunderWallColumnIndex();
      let rows = Array.from(
        document.querySelectorAll("#plunder_list tr[id^='village_']")
      ).filter((row2) => row2.style.display !== "none" && row2.dataset.thProcessed !== "1");
      if (rows.length === 0) {
        this.statusText = "Sem aldeias na lista";
        if (p.switchVillageWhenEmpty && !ToolEngine.hasCriticalArmedTool()) {
          document.querySelector(".arrowRight, .groupRight")?.click();
        }
        return;
      }
      if (p.fullLootFirst) {
        rows.sort((r1, r2) => {
          const f1 = r1.querySelector("img[src*='max_loot']")?.getAttribute("src")?.endsWith("1.png") ? 1 : 0;
          const f2 = r2.querySelector("img[src*='max_loot']")?.getAttribute("src")?.endsWith("1.png") ? 1 : 0;
          return f2 - f1;
        });
      }
      const row = rows[0];
      const cells = row.querySelectorAll("td");
      const dotSrc = row.querySelector("img[src*='dots/']")?.getAttribute("src") ?? "";
      let reportAction = p.actionGreen;
      if (dotSrc.includes("red")) reportAction = p.actionRed;
      else if (dotSrc.includes("yellow")) reportAction = p.actionYellow;
      else if (dotSrc.includes("blue")) reportAction = p.actionBlue;
      if (reportAction === "skip" || p.stopOnLosses && (dotSrc.includes("red") || dotSrc.includes("yellow"))) {
        row.dataset.thProcessed = "1";
        this.skippedCount++;
        this.statusText = "Ignorada pela regra de relatório";
        return;
      }
      const wallCell = cells[wallColIdx]?.textContent?.trim() ?? "?";
      const wallNum = parseInt(wallCell, 10);
      if (wallCell === "?" && p.skipUnknownWall || !isNaN(wallNum) && wallNum > p.maxWallLevel) {
        row.dataset.thProcessed = "1";
        this.skippedCount++;
        this.statusText = `Ignorada (muralha ${wallCell})`;
        return;
      }
      const distCell = Array.from(cells).find((c) => /^\d+[.,]\d+$/.test(c.textContent?.trim() ?? ""));
      const dist = distCell ? parseFloat(distCell.textContent.trim().replace(",", ".")) : 0;
      const { a: templateA, b: templateB } = this.resolveTemplates();
      const isFullLoot = Boolean(row.querySelector("img[src*='max_loot']")?.getAttribute("src")?.endsWith("1.png"));
      let chosen = isFullLoot ? p.fullOrder === "B_A" ? "b" : "a" : p.emptyOrder === "B_A" ? "b" : "a";
      if (p.mode === "a" || reportAction === "a") chosen = "a";
      else if (p.mode === "b" || reportAction === "b") chosen = "b";
      if (chosen === "a" && dist > p.maxDistA) {
        if (dist <= p.maxDistB && this.hasEnoughUnits(templateB)) chosen = "b";
        else {
          row.dataset.thProcessed = "1";
          this.skippedCount++;
          return;
        }
      } else if (chosen === "b" && dist > p.maxDistB) {
        if (dist <= p.maxDistA && this.hasEnoughUnits(templateA)) chosen = "a";
        else {
          row.dataset.thProcessed = "1";
          this.skippedCount++;
          return;
        }
      }
      const chosenTpl = chosen === "b" ? templateB : templateA;
      if (!this.hasEnoughUnits(chosenTpl)) {
        const alt = chosen === "b" ? "a" : "b";
        const altTpl = alt === "b" ? templateB : templateA;
        if (this.hasEnoughUnits(altTpl)) chosen = alt;
        else {
          this.statusText = "A aguardar tropas (respeitando reservas)...";
          return;
        }
      }
      const link = row.querySelector(`a.farm_icon.farm_icon_${chosen}`);
      if (link && !link.classList.contains("farm_icon_disabled")) {
        row.dataset.thProcessed = "1";
        link.click();
        this.sentCount++;
        this.lastRunAt = Date.now();
        this.statusText = `Enviados: ${this.sentCount} (último ${chosen.toUpperCase()})`;
        const coord = row.textContent?.match(/\b\d{3}\|\d{3}\b/)?.[0] ?? "000|000";
        void HubDB.addFarmEvent({
          scope: Store.getScope(),
          timestamp: Date.now(),
          villageId: GameData.villageId,
          villageName: GameData.villageName || "Aldeia",
          targetCoord: coord,
          mode: chosen === "b" ? "B" : "A",
          wood: 0,
          stone: 0,
          iron: 0,
          haulStatus: isFullLoot ? "full" : "sent",
          capacityUsed: 0,
          capacityTotal: 0,
          unitsLost: 0
        });
        EventBus.emit("farm:sent", {
          toolId: this.id,
          targetCoord: coord,
          mode: chosen === "b" ? "B" : "A",
          units: {},
          timestamp: Date.now()
        });
        ToolEngine.notifyUpdate();
      }
    }
    getRuntimeInfo() {
      const p = this.getActiveProfile();
      const remaining = this.reloadAt ? Math.max(0, Math.round((this.reloadAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.sentCount > 0 ? this.sentCount : void 0,
        countdownSec: this.running ? remaining : null,
        intervalSec: p.autoReloadSec > 0 ? p.autoReloadSec : null,
        nextRunAt: this.reloadAt,
        lastRunAt: this.lastRunAt,
        lastSummary: this.sentCount > 0 ? `${this.sentCount} enviados · ${this.skippedCount} ignorados` : void 0,
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "geral") {
      const cfg = this.getConfig();
      const p = this.getActiveProfile();
      if (activeSubTab === "historico") {
        const logs = ActivityLog.getAll(this.id);
        return `
                <div class="th-kpi-row">
                    <div class="th-mini-stat"><span class="th-mini-label">Enviados (sessão)</span><strong class="th-mini-val th-mono">${this.sentCount}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Ignorados</span><strong class="th-mini-val th-mono">${this.skippedCount}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Perfil ativo</span><strong class="th-mini-val">${escapeHtml(p.name)}</strong></div>
                </div>
                <div class="th-panel">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                        <div class="th-panel-title" style="margin:0">Eventos do Auto Farm (${logs.length})</div>
                        <button class="th-btn th-btn-ghost th-btn-xs" type="button" data-tool-action="reset-stats">Reiniciar lista &amp; contadores</button>
                    </div>
                    ${logs.length === 0 ? `<p class="th-muted">Sem atividade registada nesta sessão.</p>` : logs.slice(0, 40).map((l) => `
                            <div class="th-log-row">
                                <span class="th-log-time">${ServerClock.formatMs(l.timestamp).slice(0, 8)}</span>
                                <span>${escapeHtml(l.message)}</span>
                            </div>
                        `).join("")}
                </div>
            `;
      }
      if (activeSubTab === "relatorios") {
        const renderActSel = (key, val) => `
                <select class="th-input" data-cfg="${key}">
                    <option value="ab" ${val === "ab" ? "selected" : ""}>Farmar com A e B</option>
                    <option value="a" ${val === "a" ? "selected" : ""}>Só Modelo A</option>
                    <option value="b" ${val === "b" ? "selected" : ""}>Só Modelo B</option>
                    <option value="wall" ${val === "wall" ? "selected" : ""}>Derrubar Muralha / Pular</option>
                    <option value="skip" ${val === "skip" ? "selected" : ""}>Ignorar aldeia</option>
                </select>
            `;
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Ação por Cor do Relatório (Perfil: ${escapeHtml(p.name)})</div>
                    <div class="th-form-grid">
                        <label class="th-field"><span class="th-text-green">● Verde (Sem perdas)</span>${renderActSel("actionGreen", p.actionGreen)}</label>
                        <label class="th-field"><span class="th-text-amber">● Amarelo (Perdas parciais)</span>${renderActSel("actionYellow", p.actionYellow)}</label>
                        <label class="th-field"><span class="th-text-blue">● Azul (Espiado / Muralha)</span>${renderActSel("actionBlue", p.actionBlue)}</label>
                        <label class="th-field"><span class="th-text-red">● Vermelho (Perdas totais)</span>${renderActSel("actionRed", p.actionRed)}</label>
                    </div>
                    <div class="th-divider"></div>
                    <div class="th-form-grid th-grid-3">
                        <label class="th-field"><span>Muralha máxima permitida</span><input class="th-input th-mono" type="number" min="0" max="20" data-cfg="maxWallLevel" value="${p.maxWallLevel}"></label>
                        <label class="th-field"><span>Pontos mín. bárbara</span><input class="th-input th-mono" type="number" min="0" max="12000" data-cfg="minBarbPoints" value="${p.minBarbPoints}"></label>
                        <label class="th-field"><span>Pontos máx. bárbara</span><input class="th-input th-mono" type="number" min="0" max="12000" data-cfg="maxBarbPoints" value="${p.maxBarbPoints}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="stopOnLosses" ${p.stopOnLosses ? "checked" : ""}><span>Proteção extra: ignorar sempre relatórios amarelos/vermelhos</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="skipUnknownWall" ${p.skipUnknownWall ? "checked" : ""}><span>Ignorar aldeias com muralha desconhecida (?)</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="fullLootFirst" ${p.fullLootFirst ? "checked" : ""}><span>Atacar primeiro as aldeias com saque cheio</span></label>
                    </div>
                </div>
            `;
      }
      return `
            <div class="th-panel">
                <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">
                    <div class="th-chips" style="margin:0">
                        ${cfg.profiles.map((prof) => `
                            <button type="button" class="th-chip ${prof.id === cfg.activeProfileId ? "is-active" : ""}" data-tool-action="select-profile" data-prof-id="${escapeHtml(prof.id)}">
                                ${escapeHtml(prof.name)}
                            </button>
                        `).join("")}
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="new-profile">+ Novo perfil</button>
                        ${cfg.profiles.length > 1 ? `<button type="button" class="th-btn th-btn-danger th-btn-xs" data-tool-action="del-profile">Remover</button>` : ""}
                    </div>
                </div>

                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Estratégia de envio</span>
                        <select class="th-input" data-cfg="mode">
                            <option value="smart" ${p.mode === "smart" ? "selected" : ""}>Inteligente (A/B segundo saque)</option>
                            <option value="a" ${p.mode === "a" ? "selected" : ""}>Sempre Modelo A</option>
                            <option value="b" ${p.mode === "b" ? "selected" : ""}>Sempre Modelo B</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Ordem — Farm vazio</span>
                        <select class="th-input" data-cfg="emptyOrder">
                            <option value="A_B" ${p.emptyOrder === "A_B" ? "selected" : ""}>1º A · 2º B</option>
                            <option value="B_A" ${p.emptyOrder === "B_A" ? "selected" : ""}>1º B · 2º A</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Ordem — Farm cheio</span>
                        <select class="th-input" data-cfg="fullOrder">
                            <option value="B_A" ${p.fullOrder === "B_A" ? "selected" : ""}>1º B · 2º A</option>
                            <option value="A_B" ${p.fullOrder === "A_B" ? "selected" : ""}>1º A · 2º B</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Distância máx. A (campos)</span><input class="th-input th-mono" type="number" min="1" max="100" data-cfg="maxDistA" value="${p.maxDistA}"></label>
                    <label class="th-field"><span>Distância máx. B (campos)</span><input class="th-input th-mono" type="number" min="1" max="100" data-cfg="maxDistB" value="${p.maxDistB}"></label>
                    <label class="th-field"><span>Auto-reload (seg, 0 = off)</span><input class="th-input th-mono" type="number" min="0" max="3600" step="30" data-cfg="autoReloadSec" value="${p.autoReloadSec}"></label>
                    <label class="th-field"><span>Delay mínimo (ms)</span><input class="th-input th-mono" type="number" min="220" max="5000" step="20" data-cfg="minIntervalMs" value="${p.minIntervalMs}"></label>
                    <label class="th-field"><span>Delay máximo (ms)</span><input class="th-input th-mono" type="number" min="300" max="10000" step="20" data-cfg="maxIntervalMs" value="${p.maxIntervalMs}"></label>
                </div>

                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="switchVillageWhenEmpty" ${p.switchVillageWhenEmpty ? "checked" : ""}>
                        <span>Mudar para a próxima aldeia quando a lista terminar</span>
                    </label>
                </div>
            </div>
        `;
    }
    onAction(action, target) {
      const cfg = this.getConfig();
      if (action === "select-profile" && target.dataset.profId) {
        Store.setToolConfig(this.id, { activeProfileId: target.dataset.profId });
      } else if (action === "new-profile") {
        const id = `prof_${Date.now().toString(36)}`;
        const next = { ...this.getActiveProfile(), id, name: `Perfil ${cfg.profiles.length + 1}` };
        Store.setToolConfig(this.id, { activeProfileId: id, profiles: [...cfg.profiles, next] });
      } else if (action === "del-profile" && cfg.profiles.length > 1) {
        const remaining = cfg.profiles.filter((p) => p.id !== cfg.activeProfileId);
        Store.setToolConfig(this.id, { activeProfileId: remaining[0].id, profiles: remaining });
      } else if (action === "reset-stats") {
        this.sentCount = 0;
        this.skippedCount = 0;
        document.querySelectorAll("#plunder_list tr[data-th-processed]").forEach((r) => {
          delete r.dataset.thProcessed;
        });
        ActivityLog.add(this.id, this.name, "Contadores e lista reiniciados.", "info");
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      this.updateActiveProfile({ [key]: val });
    }
  }
  const BUILDING_LABELS = {
    main: "Edifício principal",
    wood: "Bosque",
    stone: "Poço de argila",
    iron: "Mina de ferro",
    farm: "Quinta",
    storage: "Armazém",
    barracks: "Quartel",
    stable: "Estábulo",
    garage: "Oficina",
    smith: "Ferreiro",
    market: "Mercado",
    wall: "Muralha",
    place: "Praça de reunião",
    snob: "Academia",
    statue: "Estátua",
    hide: "Esconderijo",
    church: "Igreja",
    watchtower: "Torre de vigia"
  };
  const BUILDING_ALIASES = {
    "edificio principal": "main",
    "praca de reunioes": "place",
    "praca de reuniao": "place",
    "armazem": "storage",
    "mercado": "market",
    "estatua": "statue",
    "bosque": "wood",
    "poco de argila": "stone",
    "mina de ferro": "iron",
    "fazenda": "farm",
    "quinta": "farm",
    "quartel": "barracks",
    "ferreiro": "smith",
    "estabulo": "stable",
    "oficina": "garage",
    "academia": "snob",
    "muralha": "wall",
    "esconderijo": "hide",
    "igreja": "church",
    "torre de vigia": "watchtower"
  };
  const RECOMMENDATIONS = [
    {
      id: "rush_cl",
      name: "Início Clássico — Rush CL",
      desc: "Desbloqueia Estábulo e Cavalaria Leve rapidamente para dominar o farm inicial.",
      eta: "~1d 6h",
      targets: { main: 10, barracks: 5, smith: 5, stable: 3, wood: 12, stone: 12, iron: 10, farm: 10, storage: 10, market: 3, wall: 5 }
    },
    {
      id: "troops",
      name: "Tropas & Defesa Rápida",
      desc: "Prioriza Quartel, Estábulo, Muralha e Quinta para produção contínua de exército.",
      eta: "~3d 14h",
      targets: { main: 15, barracks: 18, stable: 12, garage: 5, smith: 12, wall: 20, farm: 24, storage: 18, wood: 20, stone: 20, iron: 20 }
    },
    {
      id: "mines",
      name: "Minas (Foco Económico)",
      desc: "Maximiza produção horária quando o farm à volta é mais disputado.",
      eta: "~4d 8h",
      targets: { main: 15, wood: 26, stone: 26, iron: 24, storage: 22, farm: 18, market: 10, wall: 10 }
    },
    {
      id: "rush_snob",
      name: "Rush de Academia",
      desc: "Caminho direto aos requisitos da Academia (EP 20, Ferreiro 20, Mercado 10).",
      eta: "~5d 2h",
      targets: { main: 20, smith: 20, market: 10, snob: 1, storage: 22, farm: 22, barracks: 12, stable: 10, wood: 22, stone: 22, iron: 20 }
    },
    {
      id: "warehouse_market",
      name: "Armazém & Mercado (Feeder)",
      desc: "Ideal para aldeias de abastecimento e cunhagem de moedas.",
      eta: "~3d 4h",
      targets: { main: 20, storage: 30, market: 20, wood: 30, stone: 30, iron: 30, farm: 24, wall: 20 }
    }
  ];
  const DEFAULTS$j = {
    autoBuild: false,
    autoInstantFree: true,
    autoCollectRewards: true,
    skipIfCantAfford: true,
    autoFarmBuilding: true,
    farmFreePctThreshold: 10,
    autoStorageBuilding: true,
    storageFillPctThreshold: 90,
    maxQueueLength: 2,
    targetsByVillage: {},
    plansByVillage: {}
  };
  function normalizeName(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-PT").trim();
  }
  function parseBuildPlan(text) {
    const orders = [];
    for (const line of text.split(/\r?\n/)) {
      const match = line.trim().match(/^(.+?)\s+\+(\d+)\s*\(N[ií]vel\s+(\d+)\)/i);
      if (!match) continue;
      const building = BUILDING_ALIASES[normalizeName(match[1])];
      const increment = Number(match[2]);
      const targetLevel = Number(match[3]);
      if (!building || !Number.isInteger(increment) || increment < 1 || !Number.isInteger(targetLevel) || targetLevel < 1 || targetLevel > 99) {
        continue;
      }
      orders.push({ building, targetLevel, increment });
    }
    return orders;
  }
  class BuilderTool {
    id = "builder";
    name = "Construtor";
    shortDesc = "Auto-construção inteligente com recomendações, auto-Quinta, auto-Armazém e planos GC.";
    category = "inicio";
    screenLabel = "Edifício Principal";
    targetScreen = { screen: "main" };
    accent = "#10b981";
    icon = ICONS.hammer;
    running = false;
    lastActionAt = 0;
    importMessage = "";
    statusText = "Pronto";
    getConfig() {
      const raw = Store.getToolConfig(this.id, DEFAULTS$j);
      return {
        ...DEFAULTS$j,
        ...raw,
        targetsByVillage: raw.targetsByVillage ?? {},
        plansByVillage: raw.plansByVillage ?? {}
      };
    }
    vKey() {
      return String(GameData.villageId || 0);
    }
    getTargets() {
      return this.getConfig().targetsByVillage[this.vKey()] ?? {};
    }
    saveTargets(targets) {
      const cfg = this.getConfig();
      Store.setToolConfig(this.id, {
        targetsByVillage: { ...cfg.targetsByVillage, [this.vKey()]: targets }
      });
    }
    getPlan() {
      return this.getConfig().plansByVillage[this.vKey()] ?? [];
    }
    savePlan(orders) {
      const cfg = this.getConfig();
      Store.setToolConfig(this.id, {
        plansByVillage: { ...cfg.plansByVillage, [this.vKey()]: orders }
      });
    }
    matchesScreen(screen) {
      return screen === "main";
    }
    getSubTabs() {
      const qLen = BuildingManager.getQueue().length;
      return [
        { id: "fila", label: "Fila e Modelo", icon: ICONS.hammer, badge: qLen || void 0 },
        { id: "recs", label: "Recomendações", icon: ICONS.sparkles },
        { id: "opcoes", label: "Opções", icon: ICONS.sliders },
        { id: "import", label: "Importar / Exportar", icon: ICONS.cloud }
      ];
    }
    onEnable() {
      this.running = true;
      this.statusText = "A monitorizar fila";
    }
    onDisable() {
      this.running = false;
      this.statusText = "Desligado";
    }
    onTick(now) {
      if (!this.running || now - this.lastActionAt < 2500 || CaptchaGuard.check()) return;
      this.tryStep(now);
    }
    executeNow() {
      this.tryStep(Date.now());
    }
    tryStep(now) {
      const cfg = this.getConfig();
      if (cfg.autoInstantFree) {
        const freeBtn = document.querySelector(".btn-instant-free");
        if (freeBtn && freeBtn.offsetParent !== null) {
          freeBtn.click();
          this.lastActionAt = now;
          this.statusText = "Concluído grátis!";
          ActivityLog.add(this.id, this.name, "Conclusão instantânea grátis acionada.", "success");
          return;
        }
      }
      if (cfg.autoCollectRewards) {
        const rewardBtn = document.querySelector(".reward-system-claim-button:not(.btn-disabled), .quest-complete-btn");
        if (rewardBtn && rewardBtn.offsetParent !== null) {
          rewardBtn.click();
          this.lastActionAt = now;
          ActivityLog.add(this.id, this.name, "Recompensa de missão recolhida automaticamente.", "success");
          return;
        }
      }
      if (!cfg.autoBuild) return;
      const currentQueueLen = GameSelectors.readBuildQueue().length;
      const maxQueue = Math.max(1, Number(cfg.maxQueueLength) || 2);
      if (currentQueueLen >= maxQueue) {
        this.statusText = `Fila cheia (${currentQueueLen}/${maxQueue})`;
        return;
      }
      const nextBuilding = this.findNextBuildable(cfg);
      if (!nextBuilding) {
        this.statusText = "A aguardar recursos / sem ordens";
        return;
      }
      const buildBtn = document.querySelector(`#main_buildrow_${nextBuilding} a.btn-build`);
      if (buildBtn && buildBtn.offsetParent !== null && !buildBtn.classList.contains("inactive")) {
        buildBtn.click();
        this.lastActionAt = now + 2e3;
        this.statusText = `A construir ${BUILDING_LABELS[nextBuilding] ?? nextBuilding}`;
        ActivityLog.add(this.id, this.name, `Ordem enviada: ${BUILDING_LABELS[nextBuilding] ?? nextBuilding}.`, "success");
      }
    }
    findNextBuildable(cfg) {
      const buildings = GameData.buildings;
      if (cfg.autoFarmBuilding && GameData.popMax > 0) {
        const freePct = (GameData.popMax - GameData.pop) / GameData.popMax * 100;
        if (freePct <= cfg.farmFreePctThreshold && (buildings.farm ?? 0) < 30 && this.canAffordInMain("farm")) {
          return "farm";
        }
      }
      if (cfg.autoStorageBuilding) {
        const fc = ResourcesManager.getForecasts();
        const maxFill = Math.max(fc.wood.fillPercent ?? 0, fc.stone.fillPercent ?? 0, fc.iron.fillPercent ?? 0);
        if (maxFill >= cfg.storageFillPctThreshold && (buildings.storage ?? 0) < 30 && this.canAffordInMain("storage")) {
          return "storage";
        }
      }
      const plan = this.getPlan();
      if (plan.length > 0) {
        for (const order of plan) {
          const current = buildings[order.building] ?? 0;
          if (current < order.targetLevel) {
            if (this.canAffordInMain(order.building)) return order.building;
            if (!cfg.skipIfCantAfford) return null;
          }
        }
      }
      const targets = this.getTargets();
      for (const [key, target] of Object.entries(targets)) {
        const current = buildings[key] ?? 0;
        if (current < target && this.canAffordInMain(key)) {
          return key;
        }
      }
      return null;
    }
    canAffordInMain(building) {
      const row = document.getElementById(`main_buildrow_${building}`);
      if (!row) return false;
      const woodCost = Number(row.querySelector(".cost_wood")?.getAttribute("data-cost") ?? Infinity);
      const stoneCost = Number(row.querySelector(".cost_stone")?.getAttribute("data-cost") ?? Infinity);
      const ironCost = Number(row.querySelector(".cost_iron")?.getAttribute("data-cost") ?? Infinity);
      const res = ResourcesManager.getAll();
      return res.wood >= woodCost && res.stone >= stoneCost && res.iron >= ironCost;
    }
    exportTargetsAsText() {
      const targets = this.getTargets();
      const lines = [];
      for (const [key, lvl] of Object.entries(targets)) {
        if (lvl > 0) lines.push(`${BUILDING_LABELS[key] ?? key} +1 (Nível ${lvl})`);
      }
      return lines.join("\n");
    }
    getRuntimeInfo() {
      const queue = BuildingManager.getQueue();
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: queue.length > 0 ? queue.length : void 0,
        lastRunAt: this.lastActionAt || null,
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "fila") {
      if (activeSubTab === "recs") return this.renderRecsTab();
      if (activeSubTab === "opcoes") return this.renderOptionsTab();
      if (activeSubTab === "import") return this.renderImportTab();
      return this.renderQueueAndModelTab();
    }
    renderQueueAndModelTab() {
      const buildings = GameData.buildings;
      const targets = this.getTargets();
      const queue = BuildingManager.getQueue();
      const modelRows = Object.entries(BUILDING_LABELS).filter(([key]) => buildings[key] !== void 0).map(([key, label]) => {
        const current = buildings[key];
        const target = targets[key] ?? 0;
        const status = target === 0 ? `<span class="th-muted">—</span>` : current >= target ? `<span class="th-badge th-badge-green">Concluído</span>` : `<span class="th-badge th-badge-blue">${current} → ${target}</span>`;
        return `
                    <tr>
                        <td>${escapeHtml(label)}</td>
                        <td class="th-mono"><strong>${current}</strong></td>
                        <td>
                            <input class="th-input th-input-sm th-mono" type="number" min="0" max="30"
                                data-building-target="${escapeHtml(key)}" value="${target || ""}" placeholder="—">
                        </td>
                        <td>${status}</td>
                    </tr>
                `;
      }).join("");
      const queueHtml = queue.length ? queue.map((item, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(item.name)}</td><td class="th-mono">${escapeHtml(item.remainingTime)}</td></tr>`).join("") : `<tr><td colspan="3" class="th-muted">Sem fila ativa nesta tela.</td></tr>`;
      return `
            <div class="th-panel">
                <div class="th-panel-title">Fila de Construção Atual (${queue.length})</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr><th>#</th><th>Edifício</th><th>Restante</th></tr></thead>
                        <tbody>${queueHtml}</tbody>
                    </table>
                </div>
            </div>

            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">Modelo de Metas desta Aldeia</div>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="clear-targets">Limpar metas</button>
                </div>
                ${modelRows ? `<div class="th-table-wrap"><table class="th-table"><thead><tr><th>Edifício</th><th>Atual</th><th>Alvo</th><th>Estado</th></tr></thead><tbody>${modelRows}</tbody></table></div>` : `<p class="th-muted">Abre o Edifício Principal para carregar os níveis atuais da aldeia.</p>`}
            </div>
        `;
    }
    renderRecsTab() {
      return `
            <div class="th-panel">
                <div class="th-panel-title">${ICONS.sparkles} Modelos Recomendados (1 Clique)</div>
                <p class="th-help">Escolhe um modelo pronto para preencher as metas desta aldeia automaticamente.</p>
                <div style="display:flex;flex-direction:column;gap:9px">
                    ${RECOMMENDATIONS.map((rec) => `
                        <div class="th-tool-row" style="border:1px solid var(--th-border);border-radius:11px;background:rgba(5,7,12,0.45)">
                            <div class="th-tool-info">
                                <div class="th-tool-name">${escapeHtml(rec.name)} <span class="th-badge th-badge-blue" style="margin-left:6px">${escapeHtml(rec.eta)}</span></div>
                                <div class="th-tool-desc">${escapeHtml(rec.desc)}</div>
                            </div>
                            <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="use-rec" data-rec-id="${rec.id}">Usar modelo</button>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }
    renderOptionsTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Automação, Quinta &amp; Armazém Automáticos</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Filas simultâneas (sem PP máx. 2)</span><input class="th-input th-mono" type="number" min="1" max="10" data-cfg="maxQueueLength" value="${cfg.maxQueueLength}"></label>
                    <label class="th-field"><span>Quinta auto se pop. livre &lt; (%)</span><input class="th-input th-mono" type="number" min="2" max="40" data-cfg="farmFreePctThreshold" value="${cfg.farmFreePctThreshold}"></label>
                    <label class="th-field"><span>Armazém auto se cheio &gt; (%)</span><input class="th-input th-mono" type="number" min="50" max="99" data-cfg="storageFillPctThreshold" value="${cfg.storageFillPctThreshold}"></label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="autoBuild" ${cfg.autoBuild ? "checked" : ""}><span>Construir automaticamente o próximo edifício do modelo/plano</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoFarmBuilding" ${cfg.autoFarmBuilding ? "checked" : ""}><span>Quinta automática (prioridade quando população está quase cheia)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoStorageBuilding" ${cfg.autoStorageBuilding ? "checked" : ""}><span>Armazém automático (evita desperdiçar recursos a transbordar)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="skipIfCantAfford" ${cfg.skipIfCantAfford ? "checked" : ""}><span>Sem recursos para o próximo: pular para o edifício seguinte que der para pagar</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoInstantFree" ${cfg.autoInstantFree ? "checked" : ""}><span>Clicar automaticamente em "Concluir grátis" (&lt; 3 min)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoCollectRewards" ${cfg.autoCollectRewards ? "checked" : ""}><span>Recolher recompensas de missões de construção automaticamente</span></label>
                </div>
            </div>
        `;
    }
    renderImportTab() {
      const plan = this.getPlan();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Gerente de Conta — Importar / Exportar (${plan.length} etapas na fila)</div>
                <p class="th-help">Cola linhas no formato <code>Edifício principal +1 (Nível 5)</code> para importar a fila sequencial, ou exporta o modelo atual.</p>
                <textarea class="th-textarea th-mono" rows="6" data-build-plan-input placeholder="Edifício principal +1 (Nível 5)&#10;Bosque +1 (Nível 6)">${escapeHtml(this.exportTargetsAsText())}</textarea>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="import-plan">Importar para a fila</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="copy-plan">Copiar formato GC</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="clear-plan">Limpar fila</button>
                </div>
                ${this.importMessage ? `<p class="th-status-msg">${escapeHtml(this.importMessage)}</p>` : ""}
            </div>
        `;
    }
    onAction(action, target, container) {
      if (action === "use-rec" && target.dataset.recId) {
        const rec = RECOMMENDATIONS.find((r) => r.id === target.dataset.recId);
        if (!rec) return;
        this.saveTargets({ ...rec.targets });
        EventBus.emit("toast:show", { message: `Modelo "${rec.name}" aplicado a esta aldeia!`, level: "success" });
        ActivityLog.add(this.id, this.name, `Modelo recomendado "${rec.name}" aplicado.`, "success");
      } else if (action === "clear-targets") {
        this.saveTargets({});
      } else if (action === "copy-plan") {
        void navigator.clipboard?.writeText(this.exportTargetsAsText());
        EventBus.emit("toast:show", { message: "Plano copiado!", level: "success" });
      } else if (action === "import-plan") {
        const textarea = container.querySelector("[data-build-plan-input]");
        if (!textarea) return;
        const orders = parseBuildPlan(textarea.value);
        if (!orders.length) {
          this.importMessage = "Nenhuma ordem válida encontrada. Usa: Edifício +1 (Nível 2).";
          return;
        }
        const targets = {};
        for (const o of orders) targets[o.building] = Math.max(targets[o.building] ?? 0, o.targetLevel);
        this.saveTargets(targets);
        this.savePlan(orders);
        this.importMessage = `Importado: ${orders.length} etapas em ${Object.keys(targets).length} edifícios.`;
        ActivityLog.add(this.id, this.name, this.importMessage, "success");
      } else if (action === "clear-plan") {
        this.savePlan([]);
        this.importMessage = "Fila sequencial limpa para esta aldeia.";
      }
    }
    onChange(target) {
      const building = target.dataset.buildingTarget;
      if (building && building in BUILDING_LABELS) {
        const level = Number(target.value);
        if (!Number.isInteger(level) || level < 0 || level > 30) return;
        const targets = { ...this.getTargets() };
        if (level === 0) delete targets[building];
        else targets[building] = level;
        this.saveTargets(targets);
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : Number(target.value);
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const UNITS = [
    ["spear", "Lanceiro", "barracks"],
    ["sword", "Espadachim", "barracks"],
    ["axe", "Bárbaro", "barracks"],
    ["archer", "Arqueiro", "barracks"],
    ["spy", "Batedor", "stable"],
    ["light", "Cav. Leve", "stable"],
    ["marcher", "Arq. a Cavalo", "stable"],
    ["heavy", "Cav. Pesada", "stable"],
    ["ram", "Aríete", "garage"],
    ["catapult", "Catapulta", "garage"]
  ];
  const RECRUIT_PRESETS = [
    { id: "classic_start", name: "Início Clássico (Lan+Esp+CL)", units: { spear: 5, sword: 5, light: 3 } },
    { id: "off_full", name: "Ataque (Bár+CL+Arí)", units: { axe: 20, light: 10, ram: 2 } },
    { id: "def_full", name: "Defesa (Lan+Esp+CP)", units: { spear: 15, sword: 15, heavy: 3 } },
    { id: "fast_hc", name: "Snipe Rápido (CP)", units: { heavy: 5 } }
  ];
  const DEFAULTS$i = {
    mode: "normal",
    intervalSec: 45,
    reservePop: 100,
    reserveWood: 0,
    reserveStone: 0,
    reserveIron: 0,
    maxPerOrderBarracks: 10,
    maxPerOrderStable: 5,
    maxPerOrderGarage: 2,
    maxQueuePerBuilding: 2,
    autoResearch: false,
    units: {
      spear: 5,
      sword: 5,
      axe: 0,
      archer: 0,
      spy: 0,
      light: 3,
      marcher: 0,
      heavy: 0,
      ram: 0,
      catapult: 0
    }
  };
  class RecruitTool {
    id = "recruit";
    name = "Recrutamento";
    shortDesc = "Recrutamento contínuo Normal e Em Massa com reservas de recursos/população e limites por edifício.";
    category = "inicio";
    screenLabel = "Recrutar / Em massa";
    targetScreen = { screen: "train" };
    accent = "#06b6d4";
    icon = ICONS.users;
    running = false;
    nextRunAt = 0;
    lastRunAt = null;
    submitTimer = null;
    cycles = 0;
    statusText = "Pronto";
    getConfig() {
      const cfg = Store.getToolConfig(this.id, DEFAULTS$i);
      return {
        ...DEFAULTS$i,
        ...cfg,
        intervalSec: Math.max(15, Number(cfg.intervalSec) || 45),
        reservePop: Math.max(0, Number(cfg.reservePop) || 0),
        units: { ...DEFAULTS$i.units, ...cfg.units ?? {} }
      };
    }
    matchesScreen(screen) {
      return screen === "train" || screen === "barracks" || screen === "stable" || screen === "garage";
    }
    getSubTabs() {
      return [
        { id: "tropas", label: "Tropas & Modelos", icon: ICONS.users },
        { id: "opcoes", label: "Limites & Reservas", icon: ICONS.sliders }
      ];
    }
    onEnable() {
      this.running = true;
      this.nextRunAt = Date.now() + 2e3;
      this.statusText = "A aguardar ciclo";
    }
    onDisable() {
      this.running = false;
      this.nextRunAt = 0;
      if (this.submitTimer !== null) {
        window.clearTimeout(this.submitTimer);
        this.submitTimer = null;
      }
      this.statusText = "Desligado";
    }
    onTick(now) {
      if (!this.running || now < this.nextRunAt) return;
      const cfg = this.getConfig();
      this.executeRecruit(cfg);
      this.nextRunAt = now + Math.max(15, cfg.intervalSec) * 1e3;
    }
    executeNow() {
      this.executeRecruit(this.getConfig());
    }
    capForBuilding(building, cfg) {
      if (building === "barracks") return cfg.maxPerOrderBarracks > 0 ? cfg.maxPerOrderBarracks : Infinity;
      if (building === "stable") return cfg.maxPerOrderStable > 0 ? cfg.maxPerOrderStable : Infinity;
      return cfg.maxPerOrderGarage > 0 ? cfg.maxPerOrderGarage : Infinity;
    }
    executeRecruit(cfg) {
      if (CaptchaGuard.check()) return;
      if (GameData.popMax > 0 && GameData.popMax - GameData.pop <= cfg.reservePop) {
        this.statusText = `Pausado (reserva de ${cfg.reservePop} pop.)`;
        return;
      }
      if (GameData.wood < cfg.reserveWood || GameData.stone < cfg.reserveStone || GameData.iron < cfg.reserveIron) {
        this.statusText = "Pausado (abaixo da reserva de recursos)";
        return;
      }
      const isMass = new URLSearchParams(window.location.search).get("mode") === "mass";
      if (isMass) {
        this.executeMassRecruit(cfg);
        return;
      }
      const queueRows = document.querySelectorAll("#trainqueue_wrap_barracks tr.sortable_row, #trainqueue_wrap_stable tr.sortable_row, .trainqueue_wrap tr.sortable_row").length;
      if (cfg.maxQueuePerBuilding > 0 && queueRows >= cfg.maxQueuePerBuilding * 3) {
        this.statusText = `Fila cheia (${queueRows} pedidos)`;
        return;
      }
      const form = document.getElementById("train_form") ?? document;
      let filled = 0;
      for (const [unit, , bld] of UNITS) {
        const rawQty = Number(cfg.units[unit]) || 0;
        if (rawQty <= 0) continue;
        const capped = Math.min(rawQty, this.capForBuilding(bld, cfg));
        if (capped <= 0) continue;
        const input = form.querySelector(`input[name='${unit}']`);
        if (input && !input.disabled) {
          input.value = String(capped);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          filled++;
        }
      }
      if (filled === 0) {
        this.statusText = "Sem campos disponíveis";
        return;
      }
      if (this.submitTimer !== null) window.clearTimeout(this.submitTimer);
      this.submitTimer = window.setTimeout(() => {
        this.submitTimer = null;
        if (!this.running || CaptchaGuard.check()) return;
        const submit = GameSelectors.getTrainSubmitBtn();
        if (submit) {
          submit.click();
          this.cycles++;
          this.lastRunAt = Date.now();
          this.statusText = `Ciclo #${this.cycles} enviado`;
          ActivityLog.add(this.id, this.name, `Recrutamento submetido (${filled} unidades).`, "success");
        }
      }, 850);
    }
    executeMassRecruit(cfg) {
      const table = document.querySelector("#mass_train_table");
      if (!table) {
        this.statusText = "Tabela de recrutamento em massa não encontrada";
        return;
      }
      let filled = 0;
      table.querySelectorAll("tbody tr").forEach((row) => {
        for (const [unit, , bld] of UNITS) {
          const rawQty = Number(cfg.units[unit]) || 0;
          if (rawQty <= 0) continue;
          const inp = row.querySelector(`input[name$='[${unit}]']`);
          if (!inp || inp.disabled) continue;
          const capped = Math.min(rawQty, this.capForBuilding(bld, cfg));
          inp.value = String(capped);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          filled++;
        }
      });
      if (filled > 0) {
        const btn = document.querySelector("input.btn-recruit[type='submit'], input[type='submit'][value]");
        btn?.click();
        this.cycles++;
        this.lastRunAt = Date.now();
        this.statusText = `Em massa: ${filled} entradas preenchidas`;
        ActivityLog.add(this.id, this.name, `Recrutamento em massa submetido (${filled} células).`, "success");
      }
    }
    getRuntimeInfo() {
      const cfg = this.getConfig();
      const sec = this.running && this.nextRunAt > 0 ? Math.max(0, Math.round((this.nextRunAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        countdownSec: sec,
        intervalSec: Math.max(15, cfg.intervalSec),
        nextRunAt: this.running ? this.nextRunAt : null,
        lastRunAt: this.lastRunAt,
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "tropas") {
      const cfg = this.getConfig();
      if (activeSubTab === "opcoes") {
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Limites por Pedido &amp; Reservas por Aldeia</div>
                    <div class="th-form-grid th-grid-3">
                        <label class="th-field"><span>Máx./pedido — Quartel</span><input class="th-input th-mono" type="number" min="0" max="500" data-cfg="maxPerOrderBarracks" value="${cfg.maxPerOrderBarracks}"></label>
                        <label class="th-field"><span>Máx./pedido — Estábulo</span><input class="th-input th-mono" type="number" min="0" max="500" data-cfg="maxPerOrderStable" value="${cfg.maxPerOrderStable}"></label>
                        <label class="th-field"><span>Máx./pedido — Oficina</span><input class="th-input th-mono" type="number" min="0" max="200" data-cfg="maxPerOrderGarage" value="${cfg.maxPerOrderGarage}"></label>
                        <label class="th-field"><span>Pedidos máx. na fila / edifício</span><input class="th-input th-mono" type="number" min="0" max="10" data-cfg="maxQueuePerBuilding" value="${cfg.maxQueuePerBuilding}"></label>
                        <label class="th-field"><span>Intervalo entre ciclos (seg)</span><input class="th-input th-mono" type="number" min="15" max="3600" data-cfg="intervalSec" value="${cfg.intervalSec}"></label>
                        <label class="th-field"><span>Reservar população livre</span><input class="th-input th-mono" type="number" min="0" max="10000" data-cfg="reservePop" value="${cfg.reservePop}"></label>
                        <label class="th-field"><span>Reservar Madeira</span><input class="th-input th-mono" type="number" min="0" max="400000" data-cfg="reserveWood" value="${cfg.reserveWood}"></label>
                        <label class="th-field"><span>Reservar Argila</span><input class="th-input th-mono" type="number" min="0" max="400000" data-cfg="reserveStone" value="${cfg.reserveStone}"></label>
                        <label class="th-field"><span>Reservar Ferro</span><input class="th-input th-mono" type="number" min="0" max="400000" data-cfg="reserveIron" value="${cfg.reserveIron}"></label>
                    </div>
                </div>
            `;
      }
      const freePop = Math.max(0, GameData.popMax - GameData.pop);
      return `
            <div class="th-panel">
                <div class="th-panel-title">Modelos Prontos &amp; Tropas por Lote (Pop. livre: ${freePop})</div>
                <div class="th-chips" style="margin-bottom:12px">
                    ${RECRUIT_PRESETS.map((pr) => `
                        <button type="button" class="th-chip" data-tool-action="apply-preset" data-preset="${pr.id}">${escapeHtml(pr.name)}</button>
                    `).join("")}
                </div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead>
                            <tr>${UNITS.map(([id, label]) => `<th class="th-center" title="${label}">${renderUnitIcon(id, 18)}</th>`).join("")}</tr>
                        </thead>
                        <tbody>
                            <tr>
                                ${UNITS.map(([id]) => `
                                    <td class="th-center">
                                        <input class="th-unit-input" type="number" min="0" max="5000" data-unit="${id}" value="${cfg.units[id] ?? 0}">
                                    </td>
                                `).join("")}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="run-now">Recrutar agora</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="clear-units">Zerar unidades</button>
                </div>
            </div>
        `;
    }
    onAction(action, target) {
      if (action === "run-now") {
        this.executeRecruit(this.getConfig());
      } else if (action === "clear-units") {
        Store.setToolConfig(this.id, { units: Object.fromEntries(UNITS.map(([k]) => [k, 0])) });
      } else if (action === "apply-preset" && target.dataset.preset) {
        const preset = RECRUIT_PRESETS.find((p) => p.id === target.dataset.preset);
        if (!preset) return;
        const nextUnits = Object.fromEntries(UNITS.map(([k]) => [k, preset.units[k] ?? 0]));
        Store.setToolConfig(this.id, { units: nextUnits });
        EventBus.emit("toast:show", { message: `Modelo "${preset.name}" aplicado!`, level: "success" });
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (key) {
        const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : Math.max(0, Number(target.value) || 0);
        Store.setToolConfig(this.id, { [key]: val });
        return;
      }
      const unit = target.dataset.unit;
      if (!unit) return;
      const cfg = this.getConfig();
      cfg.units[unit] = Math.max(0, Number(target.value) || 0);
      Store.setToolConfig(this.id, { units: cfg.units });
    }
  }
  const OPTIMAL_WEIGHTS = [15, 6, 3, 2];
  const SCAVENGE_UNITS = ["spear", "sword", "axe", "archer", "light", "marcher", "heavy"];
  const DEFAULTS$h = {
    strategy: "optimal",
    preferredOption: 4,
    enabledTiers: [1, 2, 3, 4],
    enabledUnits: ["spear", "sword"],
    reserves: { spear: 0, sword: 0, axe: 0, archer: 0, light: 0, marcher: 0, heavy: 0 },
    autoUnlock: true,
    skipUnderAttack: true,
    respectScheduled: true,
    pauseWindowEnabled: false,
    pauseStartHour: 0,
    pauseEndHour: 6,
    intervalSec: 120
  };
  function splitUnitsOptimal(available, activeTierIndices) {
    const map = /* @__PURE__ */ new Map();
    if (available <= 0 || activeTierIndices.length === 0) return map;
    const totalWeight = activeTierIndices.reduce((acc, idx) => acc + (OPTIMAL_WEIGHTS[idx] ?? 1), 0);
    let remaining = available;
    activeTierIndices.forEach((tierIdx, pos) => {
      if (pos === activeTierIndices.length - 1) {
        map.set(tierIdx, Math.max(0, remaining));
      } else {
        const share = Math.floor(available * (OPTIMAL_WEIGHTS[tierIdx] ?? 1) / totalWeight);
        map.set(tierIdx, share);
        remaining -= share;
      }
    });
    return map;
  }
  class ScavengeTool {
    id = "scavenge";
    name = "Coleta Ótima";
    shortDesc = "Coleta individual e em massa no rácio ótimo (15:6:3:2) com auto-desbloqueio, reservas e pausas.";
    category = "inicio";
    screenLabel = "Praça > Coleta";
    targetScreen = { screen: "place", mode: "scavenge" };
    accent = "#14b8a6";
    icon = ICONS.compass;
    running = false;
    nextCheckAt = 0;
    lastRunAt = null;
    timers = [];
    dispatches = 0;
    statusText = "Pronto";
    getConfig() {
      const raw = Store.getToolConfig(this.id, DEFAULTS$h);
      return {
        ...DEFAULTS$h,
        ...raw,
        enabledTiers: Array.isArray(raw.enabledTiers) && raw.enabledTiers.length > 0 ? raw.enabledTiers : [1, 2, 3, 4],
        enabledUnits: Array.isArray(raw.enabledUnits) ? raw.enabledUnits : DEFAULTS$h.enabledUnits,
        reserves: { ...DEFAULTS$h.reserves, ...raw.reserves ?? {} }
      };
    }
    matchesScreen(screen, mode) {
      return screen === "place" && (mode === "scavenge" || mode === "scavenge_mass");
    }
    getSubTabs() {
      return [
        { id: "tropas", label: "Coleta & Tropas", icon: ICONS.compass },
        { id: "regras", label: "Segurança & Pausas", icon: ICONS.clock }
      ];
    }
    onEnable() {
      this.running = true;
      this.nextCheckAt = Date.now() + 2e3;
      this.statusText = "A verificar coletas";
    }
    onDisable() {
      this.running = false;
      this.nextCheckAt = 0;
      this.timers.forEach((t) => window.clearTimeout(t));
      this.timers = [];
      this.statusText = "Desligado";
    }
    onTick(now) {
      if (!this.running || now < this.nextCheckAt) return;
      this.tryDispatch(this.getConfig());
      this.nextCheckAt = now + Math.max(30, Number(this.getConfig().intervalSec) || 120) * 1e3;
    }
    executeNow() {
      this.tryDispatch(this.getConfig());
    }
    isInPauseWindow(cfg) {
      if (!cfg.pauseWindowEnabled) return false;
      const h = (/* @__PURE__ */ new Date()).getHours();
      if (cfg.pauseStartHour === cfg.pauseEndHour) return false;
      if (cfg.pauseStartHour < cfg.pauseEndHour) return h >= cfg.pauseStartHour && h < cfg.pauseEndHour;
      return h >= cfg.pauseStartHour || h < cfg.pauseEndHour;
    }
    readFreeUnits(cfg) {
      const raw = {};
      for (const u of SCAVENGE_UNITS) {
        const availEl = document.querySelector(`a.units-entry-all[data-unit='${u}']`);
        raw[u] = availEl ? parseInt(availEl.textContent?.replace(/\D/g, "") ?? "0", 10) : 0;
      }
      const afterLedger = cfg.respectScheduled && Store.load().respectTroopReservations && GameData.villageId ? TroopReservationLedger.getAvailableAfterReservations(GameData.villageId, raw) : raw;
      const out = {};
      for (const u of SCAVENGE_UNITS) {
        if (!cfg.enabledUnits.includes(u)) {
          out[u] = 0;
          continue;
        }
        const reserve = Math.max(0, Math.floor(cfg.reserves[u] ?? 0));
        out[u] = Math.max(0, (afterLedger[u] ?? 0) - reserve);
      }
      return out;
    }
    setUnitInput(name, qty) {
      const input = document.querySelector(`input.unitsInput[name='${name}']`);
      if (!input) return;
      input.value = qty > 0 ? String(qty) : "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
    tryDispatch(cfg) {
      if (CaptchaGuard.check()) return;
      if (cfg.skipUnderAttack && GameData.incomings > 0) {
        this.statusText = "Pausada (ataques a chegar)";
        return;
      }
      if (this.isInPauseWindow(cfg)) {
        this.statusText = `Em pausa programada (${cfg.pauseStartHour}h–${cfg.pauseEndHour}h)`;
        return;
      }
      if (cfg.autoUnlock) {
        const unlockBtn = document.querySelector(".unlock-button:not(.btn-disabled)");
        if (unlockBtn && unlockBtn.offsetParent !== null) {
          unlockBtn.click();
          this.statusText = "A desbloquear nível de coleta...";
          ActivityLog.add(this.id, this.name, "Desbloqueio automático de nível de coleta acionado.", "success");
          return;
        }
      }
      const optionContainers = Array.from(document.querySelectorAll(".scavenge-option"));
      const freeButtons = optionContainers.map((el, idx) => ({ idx, btn: el.querySelector(".free_send_button:not(.btn-disabled)") })).filter(
        (x) => Boolean(x.btn) && cfg.enabledTiers.includes(x.idx + 1)
      );
      if (freeButtons.length === 0) {
        this.statusText = "Todas as coletas ativas em curso";
        return;
      }
      const avail = this.readFreeUnits(cfg);
      const totalAvail = Object.values(avail).reduce((s, n) => s + (n ?? 0), 0);
      if (totalAvail <= 0) {
        this.statusText = "Sem tropas livres (respeitando reservas)";
        return;
      }
      if (cfg.strategy === "single" || cfg.strategy === "highest_first") {
        const target = cfg.strategy === "highest_first" ? freeButtons[freeButtons.length - 1] : freeButtons.find((b) => b.idx + 1 === cfg.preferredOption) ?? freeButtons[freeButtons.length - 1];
        for (const u of SCAVENGE_UNITS) this.setUnitInput(u, avail[u] ?? 0);
        const tid = window.setTimeout(() => {
          if (CaptchaGuard.check()) return;
          target.btn.click();
          this.dispatches++;
          this.lastRunAt = Date.now();
          this.statusText = `Coleta #${target.idx + 1} enviada`;
          ActivityLog.add(this.id, this.name, `Coleta nível ${target.idx + 1} despachada.`, "success");
        }, 600);
        this.timers.push(tid);
        return;
      }
      const indices = freeButtons.map((b) => b.idx);
      const splits = /* @__PURE__ */ new Map();
      for (const u of SCAVENGE_UNITS) {
        splits.set(u, splitUnitsOptimal(avail[u] ?? 0, indices));
      }
      freeButtons.forEach((slot, step) => {
        const tid = window.setTimeout(() => {
          if (CaptchaGuard.check()) return;
          for (const u of SCAVENGE_UNITS) {
            this.setUnitInput(u, splits.get(u)?.get(slot.idx) ?? 0);
          }
          slot.btn.click();
          this.dispatches++;
          this.lastRunAt = Date.now();
          this.statusText = `Ótima: coleta ${slot.idx + 1} enviada`;
          ActivityLog.add(this.id, this.name, `Coleta ótima nível ${slot.idx + 1} enviada.`, "success");
        }, step * 950 + 350);
        this.timers.push(tid);
      });
    }
    getRuntimeInfo() {
      const cfg = this.getConfig();
      const sec = this.running && this.nextCheckAt > 0 ? Math.max(0, Math.round((this.nextCheckAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.dispatches > 0 ? this.dispatches : void 0,
        countdownSec: sec,
        intervalSec: Math.max(30, cfg.intervalSec),
        nextRunAt: this.running ? this.nextCheckAt : null,
        lastRunAt: this.lastRunAt,
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "tropas") {
      const cfg = this.getConfig();
      if (activeSubTab === "regras") {
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Segurança, Comandos Agendados &amp; Pausa Programada</div>
                    <div class="th-check-row" style="margin-top:0;margin-bottom:12px">
                        <label class="th-check"><input type="checkbox" data-cfg="autoUnlock" ${cfg.autoUnlock ? "checked" : ""}><span>Desbloquear níveis de coleta automaticamente</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="respectScheduled" ${cfg.respectScheduled ? "checked" : ""}><span>Respeitar Livro de Reservas (não envia tropas de Snipe/Desvio/OP)</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="skipUnderAttack" ${cfg.skipUnderAttack ? "checked" : ""}><span>Pular coleta quando houver ataques a chegar</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="pauseWindowEnabled" ${cfg.pauseWindowEnabled ? "checked" : ""}><span>Ativar janela de pausa diária</span></label>
                    </div>
                    <div class="th-form-grid">
                        <label class="th-field"><span>Pausar a partir das (hora 0–23)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="pauseStartHour" value="${cfg.pauseStartHour}"></label>
                        <label class="th-field"><span>Retomar às (hora 0–23)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="pauseEndHour" value="${cfg.pauseEndHour}"></label>
                    </div>
                </div>
            `;
      }
      return `
            <div class="th-panel">
                <div class="th-panel-title">Estratégia &amp; Categorias Ativas</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Distribuição</span>
                        <select class="th-input" data-cfg="strategy">
                            <option value="optimal" ${cfg.strategy === "optimal" ? "selected" : ""}>Equilibrada Ótima (15:6:3:2 nos 4 níveis)</option>
                            <option value="highest_first" ${cfg.strategy === "highest_first" ? "selected" : ""}>Maiores níveis primeiro</option>
                            <option value="single" ${cfg.strategy === "single" ? "selected" : ""}>Nível único preferencial</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Intervalo de verificação (segundos)</span>
                        <input class="th-input th-mono" type="number" min="30" max="1800" data-cfg="intervalSec" value="${cfg.intervalSec}">
                    </label>
                </div>

                <div style="margin-top:12px">
                    <span class="th-field" style="margin-bottom:6px">Categorias permitidas</span>
                    <div class="th-chips" style="margin-bottom:0">
                        ${[1, 2, 3, 4].map((tier) => `
                            <button type="button" class="th-chip ${cfg.enabledTiers.includes(tier) ? "is-active" : ""}" data-tool-action="toggle-tier" data-tier="${tier}">
                                Nível ${tier}
                            </button>
                        `).join("")}
                    </div>
                </div>

                <div class="th-divider"></div>
                <div class="th-panel-title">Tropas Permitidas &amp; Reserva ("Fica na aldeia")</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr><th></th>${SCAVENGE_UNITS.map((u) => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                        <tbody>
                            <tr>
                                <td><strong>Usar</strong></td>
                                ${SCAVENGE_UNITS.map((u) => `<td class="th-center"><input type="checkbox" data-scav-use="${u}" ${cfg.enabledUnits.includes(u) ? "checked" : ""}></td>`).join("")}
                            </tr>
                            <tr>
                                <td>Fica na aldeia</td>
                                ${SCAVENGE_UNITS.map((u) => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-scav-res="${u}" value="${cfg.reserves[u] ?? 0}"></td>`).join("")}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="dispatch-now">Enviar coleta agora</button>
                </div>
            </div>
        `;
    }
    onAction(action, target) {
      if (action === "dispatch-now") {
        this.tryDispatch(this.getConfig());
      } else if (action === "toggle-tier") {
        const tier = Number(target.dataset.tier);
        if (!Number.isInteger(tier)) return;
        const cfg = this.getConfig();
        const set = new Set(cfg.enabledTiers);
        if (set.has(tier) && set.size > 1) set.delete(tier);
        else set.add(tier);
        Store.setToolConfig(this.id, { enabledTiers: Array.from(set).sort() });
      }
    }
    onChange(target) {
      const cfg = this.getConfig();
      if (target.dataset.scavUse && target instanceof HTMLInputElement) {
        const u = target.dataset.scavUse;
        const set = new Set(cfg.enabledUnits);
        if (target.checked) set.add(u);
        else set.delete(u);
        Store.setToolConfig(this.id, { enabledUnits: Array.from(set) });
        return;
      }
      if (target.dataset.scavRes) {
        const u = target.dataset.scavRes;
        Store.setToolConfig(this.id, {
          reserves: { ...cfg.reserves, [u]: Math.max(0, Math.floor(Number(target.value) || 0)) }
        });
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const COMBAT_STATS = {
    spear: { off: 10, defInf: 15, defCav: 45, defArch: 20, kind: "inf" },
    sword: { off: 25, defInf: 50, defCav: 15, defArch: 40, kind: "inf" },
    axe: { off: 40, defInf: 10, defCav: 5, defArch: 10, kind: "inf" },
    archer: { off: 15, defInf: 50, defCav: 40, defArch: 5, kind: "arch" },
    spy: { off: 0, defInf: 2, defCav: 1, defArch: 2, kind: "spy" },
    light: { off: 130, defInf: 30, defCav: 40, defArch: 30, kind: "cav" },
    marcher: { off: 120, defInf: 40, defCav: 30, defArch: 50, kind: "arch" },
    heavy: { off: 150, defInf: 200, defCav: 80, defArch: 180, kind: "cav" },
    ram: { off: 2, defInf: 20, defCav: 50, defArch: 20, kind: "inf" },
    catapult: { off: 100, defInf: 100, defCav: 50, defArch: 100, kind: "inf" },
    knight: { off: 150, defInf: 250, defCav: 400, defArch: 150, kind: "cav" },
    snob: { off: 30, defInf: 100, defCav: 50, defArch: 100, kind: "inf" }
  };
  const DEFAULT_ENEMY_TEMPLATES = {
    large: { axe: 6e3, light: 3e3, ram: 350, catapult: 50, spy: 50 },
    medium: { axe: 3e3, light: 1500, ram: 180, spy: 20 },
    small: { axe: 600, light: 250, ram: 30, spy: 10 }
  };
  function totalUnits(map) {
    let s = 0;
    for (const v of Object.values(map)) s += Math.max(0, Math.floor(v ?? 0));
    return s;
  }
  function scaleMap(map, surviveRatio) {
    const out = {};
    for (const [k, v] of Object.entries(map)) {
      const qty = Math.max(0, Math.floor((v ?? 0) * surviveRatio));
      if (qty > 0) out[k] = qty;
    }
    return out;
  }
  function simulateSingleWave(attackers, defenders, mods = {}) {
    const wallBefore = Math.max(0, Math.min(20, Math.round(mods.wallLevel ?? 20)));
    const nightMult = mods.nightBonus ? 2 : 1;
    const defBonus = 1 + (mods.defBonusPct ?? 0) / 100;
    const attBonus = 1 + (mods.attBonusPct ?? 0) / 100;
    const morale = Math.max(0.3, Math.min(1, (mods.moralePct ?? 100) / 100));
    const luck = 1 + Math.max(-25, Math.min(25, mods.luckPct ?? 0)) / 100;
    let offInf = 0;
    let offCav = 0;
    let offArch = 0;
    for (const [u, qty] of Object.entries(attackers)) {
      const n = Math.max(0, Math.floor(qty ?? 0));
      if (n <= 0) continue;
      const st = COMBAT_STATS[u];
      if (!st || st.kind === "spy") continue;
      const p = n * st.off;
      if (st.kind === "inf") offInf += p;
      else if (st.kind === "cav") offCav += p;
      else if (st.kind === "arch") offArch += p;
    }
    const totalOffRaw = offInf + offCav + offArch;
    if (totalOffRaw <= 0) {
      return {
        winner: "defender",
        survivingDefenders: { ...defenders },
        survivingAttackers: { ...attackers },
        wallBefore,
        wallAfter: wallBefore,
        defLossPct: 0,
        attLossPct: 0
      };
    }
    const rams = Math.max(0, Math.floor(attackers.ram ?? 0));
    const maxRamDrop = Math.floor(wallBefore / 2);
    const effectiveWall = rams > 0 ? Math.max(wallBefore - maxRamDrop, Math.round(wallBefore - rams / (4 * Math.pow(1.09, wallBefore)))) : wallBefore;
    const wallMult = Math.pow(1.037, Math.max(0, effectiveWall));
    const wallBaseDef = 20 + effectiveWall * 50;
    let defInf = 0;
    let defCav = 0;
    let defArch = 0;
    for (const [u, qty] of Object.entries(defenders)) {
      const n = Math.max(0, Math.floor(qty ?? 0));
      if (n <= 0) continue;
      const st = COMBAT_STATS[u];
      if (!st) continue;
      defInf += n * st.defInf;
      defCav += n * st.defCav;
      defArch += n * st.defArch;
    }
    const wInf = offInf / totalOffRaw;
    const wCav = offCav / totalOffRaw;
    const wArch = offArch / totalOffRaw;
    const totalOff = totalOffRaw * attBonus * morale * luck;
    const weightedDef = defInf * wInf + defCav * wCav + defArch * wArch;
    const totalDef = (weightedDef + wallBaseDef) * wallMult * nightMult * defBonus;
    let winner;
    let defLossRatio = 0;
    let attLossRatio = 0;
    if (totalOff >= totalDef) {
      winner = "attacker";
      defLossRatio = 1;
      attLossRatio = totalOff > 0 ? Math.min(1, Math.pow(totalDef / totalOff, 1.5)) : 1;
    } else {
      winner = "defender";
      attLossRatio = 1;
      defLossRatio = totalDef > 0 ? Math.min(1, Math.pow(totalOff / totalDef, 1.5)) : 1;
    }
    let wallAfter = wallBefore;
    if (rams > 0 && wallBefore > 0) {
      const ramPower = winner === "attacker" ? rams * (1 - attLossRatio * 0.5) : rams * Math.min(0.65, defLossRatio);
      const drop = Math.floor(ramPower / (2.4 * Math.pow(1.09, wallBefore)));
      wallAfter = Math.max(0, wallBefore - drop);
    }
    const survivingDefenders = scaleMap(defenders, 1 - defLossRatio);
    const survivingAttackers = scaleMap(attackers, 1 - attLossRatio);
    return {
      winner,
      survivingDefenders,
      survivingAttackers,
      wallBefore,
      wallAfter,
      defLossPct: Math.round(defLossRatio * 100),
      attLossPct: Math.round(attLossRatio * 100)
    };
  }
  function evaluateVillageDefense(waves, initialDefenders, mods, extraFullTemplate, thresholds = { safeExtra: 3, warnExtra: 1 }) {
    let curDef = { ...initialDefenders };
    let curWall = Math.max(0, Math.min(20, Math.round(mods.wallLevel ?? 20)));
    let firstFailWaveIndex = null;
    for (let i = 0; i < waves.length; i++) {
      const res = simulateSingleWave(waves[i], curDef, { ...mods, wallLevel: curWall });
      curDef = res.survivingDefenders;
      curWall = res.wallAfter;
      if (res.winner === "attacker" && firstFailWaveIndex === null) {
        firstFailWaveIndex = i;
      }
    }
    const survivesAll = firstFailWaveIndex === null && totalUnits(curDef) > 0;
    let extraFullsSurvived = 0;
    if (survivesAll) {
      let probeDef = { ...curDef };
      let probeWall = curWall;
      for (let k = 0; k < 12; k++) {
        const probe = simulateSingleWave(extraFullTemplate, probeDef, { ...mods, wallLevel: probeWall });
        if (probe.winner === "attacker") break;
        extraFullsSurvived++;
        probeDef = probe.survivingDefenders;
        probeWall = probe.wallAfter;
      }
    }
    let health;
    if (!survivesAll) health = "critical";
    else if (extraFullsSurvived >= thresholds.safeExtra) health = "safe";
    else if (extraFullsSurvived >= thresholds.warnExtra) health = "warning";
    else health = "warning";
    return {
      health,
      survivesAll,
      extraFullsSurvived,
      wallAfter: curWall,
      survivingDefenders: curDef,
      wavesSimulated: waves.length,
      firstFailWaveIndex
    };
  }
  const LANG_TAGS = {
    PT: [
      { short: "NOB", label: "[NOBRE]", bg: "#f43f5e", fg: "#ffffff", threat: "noble" },
      { short: "ARI", label: "[ARÍETE/FULL]", bg: "#ea580c", fg: "#ffffff", threat: "ram" },
      { short: "FA", label: "[FAKE]", bg: "#0284c7", fg: "#ffffff", threat: "fast" },
      { short: "D", label: "[Desviar]", bg: "#f59e0b", fg: "#0b0e14", threat: "infantry" },
      { short: "D!", label: "[Desviado]", bg: "#10b981", fg: "#ffffff", threat: "safe" },
      { short: "SC", label: "[Snipe Cancel]", bg: "#8b5cf6", fg: "#ffffff", threat: "noble" },
      { short: "SA", label: "[Snipe Apoio]", bg: "#14b8a6", fg: "#041514", threat: "noble" },
      { short: "M", label: "[Morto]", bg: "#22c55e", fg: "#052e16", threat: "safe" },
      { short: "✓", label: " | ✓", bg: "#15803d", fg: "#ffffff", threat: "safe", append: true }
    ],
    BR: [
      { short: "NOB", label: "[Nobre]", bg: "#f43f5e", fg: "#ffffff", threat: "noble" },
      { short: "FUL", label: "[Full]", bg: "#ea580c", fg: "#ffffff", threat: "ram" },
      { short: "FK", label: "[Falso]", bg: "#0284c7", fg: "#ffffff", threat: "fast" },
      { short: "DES", label: "[Desviar]", bg: "#f59e0b", fg: "#0b0e14", threat: "infantry" },
      { short: "OK", label: "[Desviado]", bg: "#10b981", fg: "#ffffff", threat: "safe" },
      { short: "SC", label: "[Snipe Cancel]", bg: "#8b5cf6", fg: "#ffffff", threat: "noble" },
      { short: "SA", label: "[Snipe Apoio]", bg: "#14b8a6", fg: "#041514", threat: "noble" },
      { short: "MRT", label: "[Morto]", bg: "#22c55e", fg: "#052e16", threat: "safe" }
    ],
    EN: [
      { short: "NOB", label: "[NOBLE]", bg: "#f43f5e", fg: "#ffffff", threat: "noble" },
      { short: "RAM", label: "[RAM/NUKE]", bg: "#ea580c", fg: "#ffffff", threat: "ram" },
      { short: "FK", label: "[FAKE]", bg: "#0284c7", fg: "#ffffff", threat: "fast" },
      { short: "DDG", label: "[Dodge]", bg: "#f59e0b", fg: "#0b0e14", threat: "infantry" },
      { short: "DD✓", label: "[Dodged]", bg: "#10b981", fg: "#ffffff", threat: "safe" },
      { short: "CS", label: "[Cancel Snipe]", bg: "#8b5cf6", fg: "#ffffff", threat: "noble" },
      { short: "SS", label: "[Support Snipe]", bg: "#14b8a6", fg: "#041514", threat: "noble" },
      { short: "DED", label: "[Dead]", bg: "#22c55e", fg: "#052e16", threat: "safe" }
    ]
  };
  const DEFAULTS$g = {
    fontSize: 10,
    lang: "PT",
    preserveOriginalText: false,
    tags: LANG_TAGS.PT,
    templates: DEFAULT_ENEMY_TEMPLATES,
    defaultUnknownSize: "large",
    defaultWall: 20,
    nightBonus: false,
    defBonusPct: 0,
    attBonusPct: 0,
    moralePct: 100,
    luckPct: 0,
    safeExtraFulls: 3,
    warnExtraFulls: 1,
    decisionQueueEnabled: true,
    reopenOnNewNoble: true,
    reopenOnNewFull: true,
    autoTagDelaySec: 2,
    autoRetagDodge: "[Desviar]",
    autoRetagSnipe: "[Snipe Cancel]",
    ignoreTagsCsv: "[Desviado], [Morto], [Fake], [Falso], [Snipado]",
    checkedVillages: {},
    ignoredIds: []
  };
  function classifyUnitThreat(unit) {
    if (unit === "snob") return { threat: "noble", label: "[NOBRE]", color: "#f43f5e" };
    if (unit === "ram" || unit === "catapult") return { threat: "ram", label: "[ARÍETE]", color: "#ea580c" };
    if (unit === "sword" || unit === "axe") return { threat: "infantry", label: `[${UNIT_SPECS[unit].short.toUpperCase()}]`, color: "#eab308" };
    return { threat: "fast", label: `[${UNIT_SPECS[unit].short.toUpperCase()}/FAKE]`, color: "#0ea5e9" };
  }
  function estimateSlowestUnit(distanceFields, remainingSec) {
    if (!Number.isFinite(distanceFields) || distanceFields <= 0 || remainingSec <= 0) {
      return "ram";
    }
    for (const unit of INCOMING_SPEED_ORDER) {
      const totalTravel = WorldConfig.travelSeconds(unit, distanceFields);
      if (remainingSec <= totalTravel + 30) {
        return unit;
      }
    }
    return "snob";
  }
  function parseHmsToSec(text) {
    const m = text.trim().match(/(\d+):(\d{2}):(\d{2})/);
    if (!m) return 0;
    return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  function detectSizeClass(label, unit, fallback) {
    const lower = label.toLowerCase();
    if (unit === "spy" || /explorador|batedor|spy|scout/.test(lower)) return "scout";
    if (/fake|falso|pequen|small/.test(lower)) return "small";
    if (/m[eé]di|medium/.test(lower)) return "medium";
    if (/full|grande|nuke|limpeza|ar[ií]ete/.test(lower)) return "large";
    if (unit === "snob") return "small";
    return fallback;
  }
  function pad2(n) {
    return String(Math.floor(Math.abs(n))).padStart(2, "0");
  }
  function pad3(n) {
    return String(Math.floor(Math.abs(n))).padStart(3, "0");
  }
  function formatTsParts(ts) {
    const d = new Date(ts);
    return {
      hms: `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`,
      ms: d.getMilliseconds()
    };
  }
  class AttackRenamerTool {
    id = "attack-renamer";
    name = "Defesa Especializada";
    shortDesc = "Centro tático de ataques, simulador multi-onda, etiquetas com cores, fila de decisões e modo treino.";
    infoBanner = "Analisa ataques a chegar, simula resistência de cada aldeia, intercala retornos na linha temporal e envia coordenadas/milissegundos diretamente para Desviar Tropas ou Cancel-Snipe.";
    category = "defesa";
    screenLabel = "Ataques chegando";
    targetScreen = { screen: "overview_villages", mode: "incomings" };
    accent = "#2dd4bf";
    icon = ICONS.shield;
    running = false;
    detected = [];
    returning = [];
    simByVillage = /* @__PURE__ */ new Map();
    threatFilter = "all";
    windowFilter = "all";
    onlyNobles = false;
    showReturning = true;
    hideChecked = false;
    searchText = "";
    trainingActive = false;
    trainingScenario = "nt_classic";
    lastRunAt = null;
    lastRenamedCount = 0;
    getConfig() {
      const cfg = Store.getToolConfig(this.id, DEFAULTS$g);
      return {
        ...DEFAULTS$g,
        ...cfg,
        tags: Array.isArray(cfg.tags) && cfg.tags.length > 0 ? cfg.tags : LANG_TAGS.PT,
        templates: {
          large: { ...DEFAULT_ENEMY_TEMPLATES.large, ...cfg.templates?.large ?? {} },
          medium: { ...DEFAULT_ENEMY_TEMPLATES.medium, ...cfg.templates?.medium ?? {} },
          small: { ...DEFAULT_ENEMY_TEMPLATES.small, ...cfg.templates?.small ?? {} }
        },
        checkedVillages: cfg.checkedVillages ?? {},
        ignoredIds: Array.isArray(cfg.ignoredIds) ? cfg.ignoredIds : []
      };
    }
    matchesScreen(screen, mode) {
      return screen === "overview_villages" && mode === "incomings" || screen === "overview" || screen === "info_village" || screen === "place";
    }
    getSubTabs() {
      const list = this.getActiveIncomings();
      const nobles = list.filter((d) => d.threat === "noble").length;
      return [
        { id: "resumo", label: "Resumo", icon: ICONS.chart },
        { id: "ataques", label: "Ataques", icon: ICONS.shield, badge: list.length || void 0 },
        { id: "simulador", label: "Simulador & Saúde", icon: ICONS.sliders },
        { id: "etiquetas", label: "Etiquetas & Auto", icon: ICONS.tag },
        { id: "treino", label: "Modo Treino", icon: ICONS.sparkles, badge: this.trainingActive ? "ON" : nobles > 0 ? void 0 : void 0 }
      ];
    }
    onEnable() {
      this.running = true;
      this.scanAndInject();
    }
    onDisable() {
      this.running = false;
      document.querySelectorAll(".th-tagger-bar, .th-threat-chip, .th-scissors-btn").forEach((el) => el.remove());
    }
    onTick() {
      if (!this.running) return;
      this.scanAndInject();
    }
    async executeNow() {
      this.simulateAllVillages();
      await this.bulkRenameUntagged();
    }
    getActiveIncomings() {
      const cfg = this.getConfig();
      const ignored = new Set(cfg.ignoredIds);
      return this.detected.filter((d) => !ignored.has(d.id));
    }
    buildTrainingData(scenario) {
      const now = ServerClock.now();
      const myCoord = GameData.villageCoord || "498|485";
      const mk = (id, targetCoord, originCoord, attackerName, offsetMs, unit, sizeClass, label) => {
        const ts = now + offsetMs;
        const { hms, ms } = formatTsParts(ts);
        const info = classifyUnitThreat(unit);
        return {
          id,
          currentLabel: label,
          attackerName,
          originCoord,
          targetCoord,
          arrivalTs: ts,
          arrivalHms: hms,
          arrivalMs: ms,
          remainingSec: Math.max(1, Math.round(offsetMs / 1e3)),
          distance: calcDistance(originCoord, targetCoord),
          guessedUnit: unit,
          sizeClass,
          threat: info.threat,
          suggestedTag: `${info.label} (${originCoord})`
        };
      };
      const mkRet = (id, targetCoord, offsetMs, label) => {
        const ts = now + offsetMs;
        const { hms, ms } = formatTsParts(ts);
        return { id, targetCoord, label, arrivalTs: ts, arrivalHms: hms, arrivalMs: ms };
      };
      if (scenario === "nt_classic") {
        const base = 7 * 6e4 + 13487;
        return {
          incomings: [
            mk("tr-1", myCoord, "502|481", "Corvo Cinzento", base - 4200, "spy", "scout", "Exploradores"),
            mk("tr-2", myCoord, "504|480", "Corvo Cinzento", base - 300, "ram", "large", "[ARÍETE/FULL]"),
            mk("tr-3", myCoord, "504|480", "Corvo Cinzento", base + 0, "snob", "small", "[NOBRE] #1"),
            mk("tr-4", myCoord, "504|480", "Corvo Cinzento", base + 100, "snob", "small", "[NOBRE] #2"),
            mk("tr-5", myCoord, "504|480", "Corvo Cinzento", base + 200, "snob", "small", "[NOBRE] #3"),
            mk("tr-6", myCoord, "504|480", "Corvo Cinzento", base + 300, "snob", "small", "[NOBRE] #4"),
            mk("tr-7", myCoord, "511|492", "Lobo do Norte", base + 19 * 6e4, "axe", "small", "Ataque")
          ],
          returning: [
            mkRet("ret-1", myCoord, base - 900, "Retorno de Aldeia Bárbara (496|484)"),
            mkRet("ret-2", myCoord, base + 50, "Retorno de Aldeia Bárbara (500|486)")
          ]
        };
      }
      if (scenario === "multi_village") {
        const v2 = "495|488";
        const v3 = "501|489";
        const b1 = 12 * 6e4;
        return {
          incomings: [
            mk("mv-1", myCoord, "510|475", "Corvo Cinzento", b1, "ram", "large", "[FULL] Onda 1"),
            mk("mv-2", myCoord, "512|477", "Corvo Cinzento", b1 + 400, "ram", "large", "[FULL] Onda 2"),
            mk("mv-3", myCoord, "512|477", "Corvo Cinzento", b1 + 600, "snob", "small", "[NOBRE] #1"),
            mk("mv-4", myCoord, "512|477", "Corvo Cinzento", b1 + 700, "snob", "small", "[NOBRE] #2"),
            mk("mv-5", v2, "489|495", "Falcão Negro", 28 * 6e4, "ram", "medium", "Ataque"),
            mk("mv-6", v2, "488|496", "Falcão Negro", 28 * 6e4 + 250, "ram", "medium", "Ataque"),
            mk("mv-7", v3, "520|499", "Lobo do Norte", 95 * 6e4, "light", "small", "[FAKE]"),
            mk("mv-8", v3, "521|499", "Lobo do Norte", 96 * 6e4, "spy", "scout", "Exploradores")
          ],
          returning: [
            mkRet("ret-mv-1", myCoord, b1 + 650, "Retorno de Coleta / Farm (497|484)")
          ]
        };
      }
      const b2 = 4 * 6e4 + 20120;
      return {
        incomings: [
          mk("fb-1", myCoord, "499|483", "Sombra Rúnica", b2, "axe", "large", "[BACKTIME]"),
          mk("fb-2", myCoord, "508|490", "Sombra Rúnica", b2 + 12e3, "light", "small", "Ataque"),
          mk("fb-3", myCoord, "515|478", "Corvo Cinzento", b2 + 45 * 6e4, "ram", "medium", "Ataque")
        ],
        returning: [
          mkRet("ret-fb-1", myCoord, b2 - 120, "Retorno do teu Full (499|483)")
        ]
      };
    }
    scanAndInject() {
      if (this.trainingActive) {
        const sim = this.buildTrainingData(this.trainingScenario);
        this.detected = sim.incomings;
        this.returning = sim.returning;
        return;
      }
      const cfg = this.getConfig();
      const rows = GameSelectors.getIncomingRows();
      const nextDetected = [];
      const now = ServerClock.now();
      rows.forEach((row) => {
        const cells = Array.from(row.querySelectorAll("td"));
        const labelEl = row.querySelector(".quickedit-label");
        const currentLabel = labelEl?.textContent?.trim() ?? "Ataque";
        const id = row.getAttribute("data-command-id") || row.querySelector("input[id^='select_']")?.id.replace("select_", "") || "";
        const coords = cells.map((c) => c.textContent?.match(/\b\d{3}\|\d{3}\b/)?.[0] ?? null).filter((c) => Boolean(c));
        const targetCoord = coords[0] ?? (GameData.villageCoord || "");
        const originCoord = coords[1] ?? "";
        const playerLink = row.querySelector("a[href*='info_player']");
        const attackerName = playerLink?.textContent?.trim() || "Desconhecido";
        const remainingCell = cells.find((c) => /\d+:\d{2}:\d{2}/.test(c.textContent ?? "") && !c.textContent?.includes("às"));
        const remainingSec = remainingCell ? parseHmsToSec(remainingCell.textContent ?? "") : 0;
        const arrivalCell = cells.find((c) => /\d{2}:\d{2}:\d{2}/.test(c.textContent ?? "") && (c.textContent?.includes("às") || c.textContent?.includes(":")));
        const msMatch = arrivalCell?.textContent?.match(/:(\d{3})\b/) ?? arrivalCell?.querySelector(".small")?.textContent?.match(/(\d{3})/);
        const arrivalMs = msMatch ? Number(msMatch[1]) : 0;
        const arrivalTs = now + remainingSec * 1e3;
        const { hms } = formatTsParts(arrivalTs);
        const distance = originCoord && targetCoord ? calcDistance(originCoord, targetCoord) : 0;
        const guessedUnit = estimateSlowestUnit(distance, remainingSec);
        const info = classifyUnitThreat(guessedUnit);
        const sizeClass = detectSizeClass(currentLabel, guessedUnit, cfg.defaultUnknownSize);
        const isSafe = /desviado|snipado|morto|✓/i.test(currentLabel);
        const threat = isSafe ? "safe" : info.threat;
        const suggestedTag = `${info.label} ${originCoord ? `(${originCoord})` : ""}`.trim();
        if (id) {
          nextDetected.push({
            id,
            currentLabel,
            attackerName,
            originCoord,
            targetCoord,
            arrivalTs,
            arrivalHms: hms,
            arrivalMs,
            remainingSec,
            distance,
            guessedUnit,
            sizeClass,
            threat,
            suggestedTag
          });
        }
        const container = row.querySelector(".quickedit-content");
        if (!container) return;
        row.style.borderLeft = `3px solid ${isSafe ? "#10b981" : info.color}`;
        if (!container.querySelector(".th-threat-chip") && distance > 0) {
          const chip = document.createElement("span");
          chip.className = "th-threat-chip";
          chip.textContent = info.label;
          chip.style.cssText = `
                    display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;
                    font-size:10px;font-weight:700;background:${isSafe ? "#10b981" : info.color};color:#fff;
                `;
          container.appendChild(chip);
        }
        if (!container.querySelector(".th-scissors-btn") && remainingSec > 0) {
          const scBtn = document.createElement("button");
          scBtn.type = "button";
          scBtn.className = "th-scissors-btn";
          scBtn.title = "Enviar hora deste ataque diretamente para Cancel-Snipe";
          scBtn.textContent = "✂";
          scBtn.style.cssText = `
                    border:1px solid rgba(45,212,191,0.45);background:#0c1622;color:#2dd4bf;
                    border-radius:5px;padding:1px 6px;margin-left:6px;cursor:pointer;font-size:11px;font-weight:700;
                `;
          scBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            EventBus.emit("defense:handoff", {
              action: "cancel-snipe",
              targetVillageCoord: targetCoord,
              originCoord,
              arrivalTs,
              arrivalHms: hms,
              arrivalMs,
              label: currentLabel,
              commandId: id
            });
            EventBus.emit("toast:show", {
              message: `✂ Ataque (${hms}.${pad3(arrivalMs)}) enviado para Cancel-Snipe!`,
              level: "success"
            });
          });
          container.appendChild(scBtn);
        }
        if (!container.querySelector(".th-tagger-bar")) {
          const bar = document.createElement("span");
          bar.className = "th-tagger-bar";
          bar.style.cssText = "display:inline-flex;flex-wrap:wrap;gap:3px;margin-left:8px;vertical-align:middle;";
          cfg.tags.forEach((tag) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.textContent = tag.short;
            btn.title = tag.label;
            btn.style.cssText = `
                        border:none;border-radius:4px;padding:2px 5px;cursor:pointer;
                        font-weight:700;line-height:1.2;font-size:${cfg.fontSize}px;
                        background:${tag.bg};color:${tag.fg};
                    `;
            btn.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopPropagation();
              void this.applyRenameToRow(row, tag.label, Boolean(tag.append));
            });
            bar.appendChild(btn);
          });
          container.appendChild(bar);
        }
      });
      this.detected = nextDetected;
      this.scanReturningCommandsFromDom();
      this.checkDecisionQueueReopen();
    }
    /** Lê comandos a regressar na tela atual (Visão da Aldeia / Praça) para intercalar na timeline */
    scanReturningCommandsFromDom() {
      const ret = [];
      const now = ServerClock.now();
      const targetCoord = GameData.villageCoord || "";
      document.querySelectorAll("#commands_outgoings tr.command-row, .commands-container tr.command-row").forEach((row, idx) => {
        const icon = row.querySelector("img[src*='return']");
        const label = row.querySelector(".quickedit-label")?.textContent?.trim() ?? "";
        if (!icon && !/retorno|return/i.test(label)) return;
        const cells = Array.from(row.querySelectorAll("td"));
        const remCell = cells.find((c) => /\d+:\d{2}:\d{2}/.test(c.textContent ?? "") && !c.textContent?.includes("às"));
        const remSec = remCell ? parseHmsToSec(remCell.textContent ?? "") : 0;
        if (remSec <= 0) return;
        const arrivalTs = now + remSec * 1e3;
        const { hms, ms } = formatTsParts(arrivalTs);
        ret.push({
          id: `ret-dom-${idx}`,
          targetCoord,
          label: label || "Retorno de tropas",
          arrivalTs,
          arrivalHms: hms,
          arrivalMs: ms
        });
      });
      this.returning = ret;
    }
    /** Fila de decisões: reabre automaticamente aldeias conferidas se entrar um Nobre ou Full novo */
    checkDecisionQueueReopen() {
      const cfg = this.getConfig();
      if (!cfg.decisionQueueEnabled) return;
      const grouped = this.groupByVillage(this.getActiveIncomings());
      let mutated = false;
      const nextChecked = { ...cfg.checkedVillages };
      for (const [coord, list] of grouped.entries()) {
        const rec = nextChecked[coord];
        if (!rec) continue;
        const nobles = list.filter((a) => a.threat === "noble").length;
        const reopenNoble = cfg.reopenOnNewNoble && nobles > rec.nobleCount;
        const reopenFull = cfg.reopenOnNewFull && list.length > rec.attackCount;
        if (reopenNoble || reopenFull) {
          delete nextChecked[coord];
          mutated = true;
          ActivityLog.add(
            this.id,
            this.name,
            `Aldeia ${coord} reaberta na Fila de Decisões (${reopenNoble ? "novo nobre detetado" : "novo ataque detetado"}).`,
            "warn"
          );
        }
      }
      if (mutated) Store.setToolConfig(this.id, { checkedVillages: nextChecked });
    }
    groupByVillage(list) {
      const map = /* @__PURE__ */ new Map();
      for (const item of list) {
        const key = item.targetCoord || "Aldeia atual";
        const arr = map.get(key) ?? [];
        arr.push(item);
        map.set(key, arr);
      }
      for (const arr of map.values()) {
        arr.sort((a, b) => a.arrivalTs - b.arrivalTs);
      }
      return map;
    }
    simulateAllVillages() {
      const cfg = this.getConfig();
      const ignoreTokens = cfg.ignoreTagsCsv.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      const homeUnits = PlaceDispatcher.readHomeUnitsFromDom(document);
      const defaultDef = Object.keys(homeUnits).length > 0 ? homeUnits : { spear: 3500, sword: 3500, heavy: 600 };
      const grouped = this.groupByVillage(this.getActiveIncomings());
      this.simByVillage.clear();
      for (const [coord, attacks] of grouped.entries()) {
        const waves = [];
        for (const atk of attacks) {
          const lower = atk.currentLabel.toLowerCase();
          if (ignoreTokens.some((tok) => lower.includes(tok))) continue;
          if (atk.sizeClass === "scout") continue;
          const tpl = atk.sizeClass === "large" ? cfg.templates.large : atk.sizeClass === "medium" ? cfg.templates.medium : cfg.templates.small;
          waves.push(atk.threat === "noble" ? { ...tpl, snob: 1 } : { ...tpl });
        }
        const result = evaluateVillageDefense(
          waves,
          defaultDef,
          {
            wallLevel: cfg.defaultWall,
            nightBonus: cfg.nightBonus,
            defBonusPct: cfg.defBonusPct,
            attBonusPct: cfg.attBonusPct,
            moralePct: cfg.moralePct,
            luckPct: cfg.luckPct
          },
          cfg.templates.large,
          { safeExtra: cfg.safeExtraFulls, warnExtra: cfg.warnExtraFulls }
        );
        this.simByVillage.set(coord, result);
      }
      EventBus.emit("toast:show", {
        message: `Simulação concluída para ${grouped.size} aldeia(s)!`,
        level: "success"
      });
    }
    async applyRenameToRow(row, tagText, append) {
      const renameBtn = row.querySelector(".rename-icon");
      if (!renameBtn) return false;
      renameBtn.click();
      const input = await new Promise((resolve) => {
        let tries = 0;
        const poll = () => {
          const el = row.querySelector(".quickedit-edit input[type='text'], input[type='text']");
          if (el) return resolve(el);
          if (++tries >= 10) return resolve(null);
          window.setTimeout(poll, 35);
        };
        poll();
      });
      const saveBtn = row.querySelector(".quickedit-edit input[type='button'], input[type='button']");
      if (!input || !saveBtn) return false;
      const cfg = this.getConfig();
      const prev = input.value.trim();
      if (append) {
        input.value = prev.includes(tagText.trim()) ? prev : `${prev}${tagText}`;
      } else if (cfg.preserveOriginalText && prev && prev !== "Ataque" && prev !== "Attack") {
        input.value = `${tagText} ${prev}`;
      } else {
        input.value = tagText;
      }
      saveBtn.click();
      ActivityLog.add(this.id, this.name, `Ataque renomeado para ${input.value}.`, "info");
      return true;
    }
    async bulkRenameUntagged() {
      if (this.trainingActive) {
        this.detected = this.detected.map(
          (d) => d.currentLabel === "Ataque" ? { ...d, currentLabel: d.suggestedTag } : d
        );
        EventBus.emit("toast:show", { message: "Treino: ataques não etiquetados renomeados!", level: "success" });
        return;
      }
      const rows = GameSelectors.getIncomingRows();
      let renamed = 0;
      for (const row of rows) {
        const label = row.querySelector(".quickedit-label")?.textContent?.trim() ?? "";
        if (label && label !== "Ataque" && label !== "Attack") continue;
        const id = row.getAttribute("data-command-id") || row.querySelector("input[id^='select_']")?.id.replace("select_", "");
        const meta = this.detected.find((d) => d.id === id);
        if (!meta) continue;
        const ok = await RequestQueue.enqueue(
          `Renomear ${meta.id}`,
          () => this.applyRenameToRow(row, meta.suggestedTag, false)
        );
        if (ok) renamed++;
      }
      this.lastRunAt = Date.now();
      this.lastRenamedCount = renamed;
      EventBus.emit("toast:show", {
        message: renamed > 0 ? `${renamed} ataque(s) etiquetado(s) em massa!` : "Nenhum ataque por etiquetar nesta tela.",
        level: renamed > 0 ? "success" : "info"
      });
    }
    getRuntimeInfo() {
      const list = this.getActiveIncomings();
      const nobles = list.filter((d) => d.threat === "noble").length;
      return {
        running: this.running || this.trainingActive,
        statusText: this.trainingActive ? `Modo Treino (${list.length} ataques)` : this.running ? `${list.length} ataque(s) · ${nobles} nobre(s)` : "Desligado",
        badge: list.length || void 0,
        lastRunAt: this.lastRunAt,
        lastSummary: this.lastRunAt ? `${this.lastRenamedCount} etiquetados` : void 0,
        alert: nobles > 0 && !this.trainingActive,
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "resumo") {
      const trainingBanner = this.trainingActive ? `
                <div class="th-training-banner">
                    <div>
                        <strong>${ICONS.sparkles} Modo Treino Ativo</strong>
                        <span class="th-muted"> — Nenhuma ação vai para o servidor do jogo. Testa simulações, filtros e handoffs livremente!</span>
                    </div>
                    <div style="display:flex;gap:6px">
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="training-restart">Recomeçar</button>
                        <button type="button" class="th-btn th-btn-danger th-btn-xs" data-tool-action="training-stop">Sair do Treino</button>
                    </div>
                </div>
            ` : "";
      if (activeSubTab === "ataques") return trainingBanner + this.renderAttacksTab();
      if (activeSubTab === "simulador") return trainingBanner + this.renderSimulatorTab();
      if (activeSubTab === "etiquetas") return trainingBanner + this.renderTagsTab();
      if (activeSubTab === "treino") return trainingBanner + this.renderTrainingTab();
      return trainingBanner + this.renderResumoTab();
    }
    renderResumoTab() {
      const list = this.getActiveIncomings();
      const grouped = this.groupByVillage(list);
      const cfg = this.getConfig();
      const nobles = list.filter((d) => d.threat === "noble").length;
      const nextAtk = [...list].sort((a, b) => a.remainingSec - b.remainingSec)[0];
      let criticalCount = 0;
      let warningCount = 0;
      let unsimulatedCount = 0;
      for (const coord of grouped.keys()) {
        const sim = this.simByVillage.get(coord);
        if (!sim) unsimulatedCount++;
        else if (sim.health === "critical") criticalCount++;
        else if (sim.health === "warning") warningCount++;
      }
      const typeCounts = [
        { label: "Com Nobre", count: nobles, color: "#f43f5e" },
        { label: "Grandes / Full", count: list.filter((d) => d.sizeClass === "large" && d.threat !== "noble").length, color: "#ea580c" },
        { label: "Médios", count: list.filter((d) => d.sizeClass === "medium").length, color: "#f59e0b" },
        { label: "Pequenos / Fake", count: list.filter((d) => d.sizeClass === "small" && d.threat !== "noble").length, color: "#0ea5e9" },
        { label: "Exploradores", count: list.filter((d) => d.sizeClass === "scout").length, color: "#2dd4bf" }
      ];
      const attackerMap = /* @__PURE__ */ new Map();
      for (const a of list) attackerMap.set(a.attackerName, (attackerMap.get(a.attackerName) ?? 0) + 1);
      const attackers = Array.from(attackerMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const buckets = [
        { label: "Próxima 1 h", count: list.filter((a) => a.remainingSec <= 3600).length },
        { label: "Até 2 h", count: list.filter((a) => a.remainingSec <= 7200).length },
        { label: "Até 4 h", count: list.filter((a) => a.remainingSec <= 14400).length },
        { label: "Até 12 h", count: list.filter((a) => a.remainingSec <= 43200).length },
        { label: "Até 24 h", count: list.filter((a) => a.remainingSec <= 86400).length }
      ];
      const maxTotal = Math.max(1, list.length);
      const villageRows = Array.from(grouped.entries()).sort((a, b) => {
        const rank = (c) => {
          const s = this.simByVillage.get(c);
          if (s?.health === "critical") return 0;
          if (s?.health === "warning") return 1;
          if (s?.health === "safe") return 3;
          return 2;
        };
        return rank(a[0]) - rank(b[0]) || b[1].length - a[1].length;
      }).map(([coord, attacks]) => {
        const sim = this.simByVillage.get(coord);
        const vNobles = attacks.filter((a) => a.threat === "noble").length;
        const checked = Boolean(cfg.checkedVillages[coord]);
        const healthBadge = checked ? `<span class="th-badge th-badge-green">Conferida ✓</span>` : !sim ? `<span class="th-badge th-badge-blue">Sem simulação</span>` : sim.health === "critical" ? `<span class="th-badge th-badge-red">Crítica (cai onda #${(sim.firstFailWaveIndex ?? 0) + 1})</span>` : sim.health === "warning" ? `<span class="th-badge th-badge-amber">Atenção (+${sim.extraFullsSurvived} full)</span>` : `<span class="th-badge th-badge-green">Segura (+${sim.extraFullsSurvived} fulls)</span>`;
        return `
                    <tr>
                        <td class="th-mono"><strong>${escapeHtml(coord)}</strong></td>
                        <td>${healthBadge}</td>
                        <td class="th-num th-mono">${attacks.length}</td>
                        <td class="th-num th-mono ${vNobles > 0 ? "th-text-red" : ""}">${vNobles}</td>
                        <td class="th-mono">${ServerClock.formatCountdown(attacks[0].remainingSec)} (${attacks[0].arrivalHms})</td>
                        <td class="th-num">
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="toggle-check" data-coord="${escapeHtml(coord)}">
                                ${checked ? "Reabrir" : "Conferir"}
                            </button>
                        </td>
                    </tr>
                `;
      }).join("");
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Ataques ativos</span><strong class="th-mini-val th-mono">${list.length}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Próximo impacto</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${nextAtk ? ServerClock.formatCountdown(nextAtk.remainingSec) : "—"}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Com nobre</span><strong class="th-mini-val th-mono ${nobles > 0 ? "th-text-red" : ""}">${nobles}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Críticas / Atenção</span><strong class="th-mini-val th-mono ${criticalCount > 0 ? "th-text-red" : "th-text-amber"}">${criticalCount} / ${warningCount}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Sem simulação</span><strong class="th-mini-val th-mono">${unsimulatedCount}</strong></div>
            </div>

            <div class="th-btn-row" style="margin-top:0;margin-bottom:12px">
                <button type="button" class="th-btn th-btn-primary" data-tool-action="simulate-all">${ICONS.play} Simular todas as aldeias</button>
                <button type="button" class="th-btn th-btn-ghost" data-tool-action="bulk-rename">Etiquetar não etiquetados</button>
                ${!this.trainingActive ? `<button type="button" class="th-btn th-btn-ghost" data-tool-action="training-start">${ICONS.sparkles} Testar no Modo Treino</button>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Aldeias Atacadas (${grouped.size}) — por ordem de urgência</div>
                ${grouped.size === 0 ? `<p class="th-muted">Nenhum ataque detetado nesta tela. Abre <strong>Visão Geral &gt; Chegando</strong> ou ativa o <strong>Modo Treino</strong> para testar agora mesmo!</p>` : `<div class="th-table-wrap"><table class="th-table">
                        <thead><tr><th>Aldeia</th><th>Saúde da Defesa</th><th class="th-num">Ataques</th><th class="th-num">Nobres</th><th>Próximo</th><th></th></tr></thead>
                        <tbody>${villageRows}</tbody>
                       </table></div>`}
            </div>

            <div class="th-analytics-grid">
                <div class="th-panel">
                    <div class="th-panel-title">Tipos de Ataque</div>
                    ${typeCounts.map((t) => `
                        <div class="th-bar-row">
                            <span>${escapeHtml(t.label)}</span>
                            <div class="th-bar-track"><div class="th-bar-fill" style="width:${Math.round(t.count / maxTotal * 100)}%;background:${t.color}"></div></div>
                            <strong class="th-mono">${t.count}</strong>
                        </div>
                    `).join("")}
                </div>
                <div class="th-panel">
                    <div class="th-panel-title">Quem Está a Atacar &amp; Janelas</div>
                    ${attackers.length === 0 ? `<p class="th-muted">Sem atacantes registados.</p>` : attackers.map(([name, cnt]) => `
                            <div class="th-bar-row">
                                <span>${escapeHtml(name)}</span>
                                <div class="th-bar-track"><div class="th-bar-fill" style="width:${Math.round(cnt / maxTotal * 100)}%;background:var(--th-accent)"></div></div>
                                <strong class="th-mono">${cnt}</strong>
                            </div>
                        `).join("")}
                    <div class="th-divider"></div>
                    ${buckets.map((b) => `
                        <div class="th-bar-row">
                            <span>${escapeHtml(b.label)}</span>
                            <div class="th-bar-track"><div class="th-bar-fill" style="width:${Math.round(b.count / maxTotal * 100)}%;background:var(--th-accent-soft)"></div></div>
                            <strong class="th-mono">${b.count}</strong>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }
    renderAttacksTab() {
      const cfg = this.getConfig();
      const maxSecMap = {
        all: Infinity,
        "10m": 600,
        "30m": 1800,
        "1h": 3600,
        "4h": 14400,
        "24h": 86400
      };
      const q = this.searchText.trim().toLowerCase();
      const filtered = this.getActiveIncomings().filter((a) => {
        if (this.threatFilter !== "all" && a.threat !== this.threatFilter) return false;
        if (this.onlyNobles && a.threat !== "noble") return false;
        if (a.remainingSec > maxSecMap[this.windowFilter]) return false;
        if (this.hideChecked && cfg.checkedVillages[a.targetCoord]) return false;
        if (q) {
          const hay = `${a.targetCoord} ${a.originCoord} ${a.attackerName} ${a.currentLabel}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      const grouped = this.groupByVillage(filtered);
      const villageCards = Array.from(grouped.entries()).map(([coord, attacks]) => {
        const sim = this.simByVillage.get(coord);
        const checked = Boolean(cfg.checkedVillages[coord]);
        const nobles = attacks.filter((a) => a.threat === "noble");
        const ntSpanMs = nobles.length >= 2 ? nobles[nobles.length - 1].arrivalTs - nobles[0].arrivalTs : null;
        const ntAlert = ntSpanMs !== null && ntSpanMs <= 2500 ? `<div class="th-nt-alert">⚠ Atenção: ${nobles.length} nobres em ${ntSpanMs} ms (${nobles[0].arrivalHms}.${pad3(nobles[0].arrivalMs)} → ${nobles[nobles.length - 1].arrivalHms}.${pad3(nobles[nobles.length - 1].arrivalMs)})</div>` : "";
        const timeline = attacks.map((a) => ({ kind: "incoming", ts: a.arrivalTs, data: a }));
        if (this.showReturning) {
          this.returning.filter((r) => !r.targetCoord || r.targetCoord === coord).forEach((r) => timeline.push({ kind: "return", ts: r.arrivalTs, data: r }));
        }
        timeline.sort((a, b) => a.ts - b.ts);
        const rowsHtml = timeline.map((entry, idx) => {
          if (entry.kind === "return") {
            const nextInc = timeline.slice(idx + 1).find((x) => x.kind === "incoming");
            const deltaMs = nextInc ? nextInc.ts - entry.ts : null;
            const deltaLabel = deltaMs !== null ? deltaMs < 2e3 ? `${deltaMs} ms antes do próximo` : `${(deltaMs / 1e3).toFixed(1)} s antes do próximo` : "Após último ataque";
            return `
                        <tr class="th-return-row">
                            <td colspan="2"><strong>↩ Retornando</strong> · ${escapeHtml(entry.data.label)}</td>
                            <td class="th-text-blue">${escapeHtml(deltaLabel)}</td>
                            <td class="th-mono">${entry.data.arrivalHms}.${pad3(entry.data.arrivalMs)}</td>
                            <td colspan="2" class="th-muted">Janela natural</td>
                        </tr>
                    `;
          }
          const d = entry.data;
          const c = classifyUnitThreat(d.guessedUnit);
          return `
                    <tr>
                        <td>
                            <div style="display:flex;align-items:center;gap:6px">
                                ${renderUnitIcon(d.guessedUnit, 16)}
                                <span class="th-badge" style="background:${d.threat === "safe" ? "#10b981" : c.color};color:#fff">${escapeHtml(d.currentLabel)}</span>
                            </div>
                        </td>
                        <td class="th-mono">${escapeHtml(d.originCoord || "—")} <span class="th-muted">(${d.distance ? `${d.distance.toFixed(1)}c` : "—"})</span></td>
                        <td>${escapeHtml(d.attackerName)}</td>
                        <td class="th-mono"><strong>${d.arrivalHms}.${pad3(d.arrivalMs)}</strong></td>
                        <td class="th-mono">${ServerClock.formatCountdown(d.remainingSec)}</td>
                        <td class="th-num">
                            <div class="th-row-actions">
                                <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="handoff-dodge" data-atk-id="${escapeHtml(d.id)}" title="Abrir em Desviar Tropas">Desviar</button>
                                <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="handoff-snipe" data-atk-id="${escapeHtml(d.id)}" title="Abrir em Cancel-Snipe">✂ Snipe</button>
                                <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="handoff-support" data-atk-id="${escapeHtml(d.id)}" title="Abrir em Snipe por Apoio">Apoio</button>
                                <button type="button" class="th-icon-btn" style="width:22px;height:22px" data-tool-action="ignore-atk" data-atk-id="${escapeHtml(d.id)}" title="Ignorar ataque">${ICONS.close}</button>
                            </div>
                        </td>
                    </tr>
                `;
        }).join("");
        const simSummary = sim ? sim.survivesAll ? `Aguenta (+${sim.extraFullsSurvived} fulls) · Muralha → ${sim.wallAfter}` : `Defesa cai na onda #${(sim.firstFailWaveIndex ?? 0) + 1} · Muralha → ${sim.wallAfter}` : "Ainda não simulada";
        return `
                <div class="th-panel">
                    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
                        <div style="display:flex;align-items:center;gap:8px">
                            <strong class="th-mono" style="font-size:14px">${escapeHtml(coord)}</strong>
                            <span class="th-badge th-badge-blue">${attacks.length} ataques</span>
                            <span class="th-muted" style="font-size:11.5px">${escapeHtml(simSummary)}</span>
                        </div>
                        <div style="display:flex;gap:6px">
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="simulate-all">Simular</button>
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="toggle-check" data-coord="${escapeHtml(coord)}">${checked ? "Conferida ✓" : "Marcar conferida"}</button>
                        </div>
                    </div>
                    ${ntAlert}
                    <div class="th-table-wrap">
                        <table class="th-table">
                            <thead><tr><th>Comando</th><th>Origem</th><th>Atacante</th><th>Chegada (.ms)</th><th>Restante</th><th class="th-num">Ação Tática</th></tr></thead>
                            <tbody>${rowsHtml}</tbody>
                        </table>
                    </div>
                </div>
            `;
      }).join("");
      return `
            <div class="th-panel">
                <div class="th-form-grid" style="margin-bottom:10px">
                    <input class="th-input" type="text" data-filter-search value="${escapeHtml(this.searchText)}" placeholder="Filtrar por aldeia, coordenada, jogador ou etiqueta...">
                    <div class="th-inline-controls">
                        <label class="th-check"><input type="checkbox" data-filter-flag="onlyNobles" ${this.onlyNobles ? "checked" : ""}><span>Só nobres</span></label>
                        <label class="th-check"><input type="checkbox" data-filter-flag="showReturning" ${this.showReturning ? "checked" : ""}><span>Intercalar retornos</span></label>
                        <label class="th-check"><input type="checkbox" data-filter-flag="hideChecked" ${this.hideChecked ? "checked" : ""}><span>Ocultar conferidas</span></label>
                    </div>
                </div>

                <div class="th-chips" style="margin-bottom:8px">
                    ${["all", "10m", "30m", "1h", "4h", "24h"].map((w) => `
                        <button type="button" class="th-chip ${this.windowFilter === w ? "is-active" : ""}" data-tool-action="filter-window" data-window="${w}">
                            ${w === "all" ? "Qualquer hora" : `< ${w}`}
                        </button>
                    `).join("")}
                </div>

                <div class="th-chips" style="margin-bottom:0">
                    ${["all", "noble", "ram", "infantry", "fast", "safe"].map((f) => `
                        <button type="button" class="th-chip ${this.threatFilter === f ? "is-active" : ""}" data-tool-action="filter-threat" data-threat="${f}">
                            ${{ all: "Todos", noble: "Nobre", ram: "Aríete/Full", infantry: "Infantaria", fast: "Fake/Rápido", safe: "Verificados" }[f]}
                        </button>
                    `).join("")}
                </div>
            </div>

            ${villageCards || `<div class="th-panel"><p class="th-muted">Sem ataques correspondentes aos filtros. Abre <strong>Visão Geral &gt; Chegando</strong> ou experimenta o <strong>Modo Treino</strong>.</p></div>`}
        `;
    }
    renderSimulatorTab() {
      const cfg = this.getConfig();
      const units = ["axe", "light", "ram", "catapult", "spy"];
      const renderTplRow = (key, label) => `
            <tr>
                <td><strong>${label}</strong></td>
                ${units.map((u) => `
                    <td class="th-center">
                        <input class="th-unit-input" type="number" min="0" data-tpl-size="${key}" data-tpl-unit="${u}" value="${cfg.templates[key][u] ?? 0}">
                    </td>
                `).join("")}
            </tr>
        `;
      return `
            <div class="th-panel">
                <div class="th-panel-title">Modelos de Ataque Inimigo (usados na Simulação Multi-Onda)</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead>
                            <tr>
                                <th>Tamanho</th>
                                ${units.map((u) => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}
                            </tr>
                        </thead>
                        <tbody>
                            ${renderTplRow("large", "Grande (Full)")}
                            ${renderTplRow("medium", "Médio")}
                            ${renderTplRow("small", "Pequeno")}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Modificadores de Combate &amp; Saúde da Defesa</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Muralha padrão (0–20)</span><input class="th-input" type="number" min="0" max="20" data-cfg="defaultWall" value="${cfg.defaultWall}"></label>
                    <label class="th-field"><span>Bónus Defesa / Bandeira (%)</span><input class="th-input" type="number" min="0" max="100" data-cfg="defBonusPct" value="${cfg.defBonusPct}"></label>
                    <label class="th-field"><span>Bónus Ataque Inimigo (%)</span><input class="th-input" type="number" min="0" max="100" data-cfg="attBonusPct" value="${cfg.attBonusPct}"></label>
                    <label class="th-field"><span>Moral (%)</span><input class="th-input" type="number" min="30" max="100" data-cfg="moralePct" value="${cfg.moralePct}"></label>
                    <label class="th-field"><span>Segura (aguenta +N fulls)</span><input class="th-input" type="number" min="1" max="10" data-cfg="safeExtraFulls" value="${cfg.safeExtraFulls}"></label>
                    <label class="th-field"><span>Sem tamanho conta como</span>
                        <select class="th-input" data-cfg="defaultUnknownSize">
                            <option value="large" ${cfg.defaultUnknownSize === "large" ? "selected" : ""}>Grande (Full)</option>
                            <option value="medium" ${cfg.defaultUnknownSize === "medium" ? "selected" : ""}>Médio</option>
                            <option value="small" ${cfg.defaultUnknownSize === "small" ? "selected" : ""}>Pequeno</option>
                        </select>
                    </label>
                </div>
                <label class="th-field" style="margin-top:10px">
                    <span>Ignorar na simulação ataques que contenham estas etiquetas (separadas por vírgula)</span>
                    <input class="th-input" type="text" data-cfg="ignoreTagsCsv" value="${escapeHtml(cfg.ignoreTagsCsv)}">
                </label>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="nightBonus" ${cfg.nightBonus ? "checked" : ""}><span>Considerar Bónus Noturno (+100% defesa)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="decisionQueueEnabled" ${cfg.decisionQueueEnabled ? "checked" : ""}><span>Ativar Fila de Decisões (marcar aldeias conferidas)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="reopenOnNewNoble" ${cfg.reopenOnNewNoble ? "checked" : ""}><span>Reabrir automaticamente aldeia conferida se entrar um Nobre novo</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="reopenOnNewFull" ${cfg.reopenOnNewFull ? "checked" : ""}><span>Reabrir automaticamente se entrarem novos ataques</span></label>
                </div>
            </div>
        `;
    }
    renderTagsTab() {
      const cfg = this.getConfig();
      const chips = cfg.tags.map((tag, i) => `
            <span class="th-tag-preview" style="background:${escapeHtml(tag.bg)};color:${escapeHtml(tag.fg)}">
                <strong>${escapeHtml(tag.short)}</strong> ${escapeHtml(tag.label)}
                <button type="button" class="th-tag-del" data-tool-action="remove-tag" data-index="${i}">×</button>
            </span>
        `).join("");
      return `
            <div class="th-panel">
                <div class="th-panel-title">Idioma &amp; Etiquetas Rápidas (${cfg.tags.length})</div>
                <div class="th-chips" style="margin-bottom:10px">
                    ${["PT", "BR", "EN"].map((lang) => `
                        <button type="button" class="th-chip ${cfg.lang === lang ? "is-active" : ""}" data-tool-action="set-lang" data-lang="${lang}">Idioma ${lang}</button>
                    `).join("")}
                </div>
                <div class="th-tag-list">${chips}</div>
                <div class="th-form-grid" style="margin-top:14px">
                    <label class="th-field"><span>Tamanho dos botões na página (px)</span><input class="th-input" type="number" min="8" max="14" data-cfg="fontSize" value="${cfg.fontSize}"></label>
                    <label class="th-field"><span>Delay de etiquetagem automática (s)</span><input class="th-input" type="number" min="0" max="15" data-cfg="autoTagDelaySec" value="${cfg.autoTagDelaySec}"></label>
                    <label class="th-field"><span>Etiqueta auto ao Desviar</span><input class="th-input" type="text" data-cfg="autoRetagDodge" value="${escapeHtml(cfg.autoRetagDodge)}"></label>
                    <label class="th-field"><span>Etiqueta auto ao Snipar</span><input class="th-input" type="text" data-cfg="autoRetagSnipe" value="${escapeHtml(cfg.autoRetagSnipe)}"></label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="preserveOriginalText" ${cfg.preserveOriginalText ? "checked" : ""}><span>Preservar texto anterior ao aplicar nova etiqueta</span></label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Criar Nova Etiqueta</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Sigla</span><input class="th-input" type="text" maxlength="6" data-new-tag-short placeholder="NT"></label>
                    <label class="th-field"><span>Texto da etiqueta</span><input class="th-input" type="text" maxlength="32" data-new-tag-label placeholder="[Noble Train]"></label>
                    <label class="th-field"><span>Cor</span><input class="th-input" type="color" data-new-tag-color value="#f43f5e"></label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="add-tag">Adicionar</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="reset-tags">Repor predefinições</button>
                </div>
            </div>
        `;
    }
    renderTrainingTab() {
      const scenarios = [
        {
          id: "nt_classic",
          title: "Trem de Nobres Clássico (1 Full + 4 Nobres em 300ms)",
          desc: "Simula um NT apertado com limpeza 300ms antes e 2 retornos de farm intercalados para praticar Cancel-Snipe."
        },
        {
          id: "multi_village",
          title: "Operação Multi-Aldeia (3 aldeias, 8 ataques)",
          desc: "Pratica priorização de urgência, simulação multi-onda, Fila de Decisões e filtros."
        },
        {
          id: "fakes_bt",
          title: "Backtime + Fakes",
          desc: "Simula um Backtime de 120ms após o regresso do teu Full para testar Esquiva de BT e Desvio."
        }
      ];
      return `
            <div class="th-panel">
                <div class="th-panel-title">${ICONS.sparkles} Simulador de Treino Defensivo (100% Seguro / Offline)</div>
                <p class="th-help">Escolhe um cenário abaixo para gerar ataques virtuais no Centro de Defesa. Nada é enviado para o servidor do Tribal Wars.</p>
                <div style="display:flex;flex-direction:column;gap:8px">
                    ${scenarios.map((s) => `
                        <button type="button" class="th-mode-card ${this.trainingActive && this.trainingScenario === s.id ? "is-selected" : ""}"
                            data-tool-action="training-select" data-scenario="${s.id}">
                            <div class="th-mode-text">
                                <strong>${escapeHtml(s.title)}</strong>
                                <span>${escapeHtml(s.desc)}</span>
                            </div>
                            ${this.trainingActive && this.trainingScenario === s.id ? `<span class="th-in-use">em curso</span>` : `<span class="th-badge th-badge-blue">Iniciar</span>`}
                        </button>
                    `).join("")}
                </div>
                ${this.trainingActive ? `
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-danger" data-tool-action="training-stop">Desativar Modo Treino</button>
                    </div>
                ` : ""}
            </div>
        `;
    }
    async onAction(action, target, container) {
      const cfg = this.getConfig();
      if (action === "simulate-all") {
        this.simulateAllVillages();
      } else if (action === "bulk-rename") {
        await this.bulkRenameUntagged();
      } else if (action === "filter-threat") {
        this.threatFilter = target.dataset.threat ?? "all";
      } else if (action === "filter-window") {
        this.windowFilter = target.dataset.window ?? "all";
      } else if (action === "toggle-check") {
        const coord = target.dataset.coord;
        if (!coord) return;
        const next = { ...cfg.checkedVillages };
        if (next[coord]) {
          delete next[coord];
        } else {
          const list = this.getActiveIncomings().filter((a) => a.targetCoord === coord);
          next[coord] = {
            at: Date.now(),
            attackCount: list.length,
            nobleCount: list.filter((a) => a.threat === "noble").length
          };
        }
        Store.setToolConfig(this.id, { checkedVillages: next });
      } else if (action === "ignore-atk") {
        const id = target.dataset.atkId;
        if (id && !cfg.ignoredIds.includes(id)) {
          Store.setToolConfig(this.id, { ignoredIds: [...cfg.ignoredIds, id] });
        }
      } else if (action === "handoff-dodge" || action === "handoff-snipe" || action === "handoff-support") {
        const id = target.dataset.atkId;
        const atk = this.detected.find((d) => d.id === id);
        if (!atk) return;
        const mapAction = action === "handoff-dodge" ? "dodge" : action === "handoff-snipe" ? "cancel-snipe" : "support-snipe";
        EventBus.emit("defense:handoff", {
          action: mapAction,
          targetVillageCoord: atk.targetCoord,
          originCoord: atk.originCoord,
          arrivalTs: atk.arrivalTs,
          arrivalHms: atk.arrivalHms,
          arrivalMs: atk.arrivalMs,
          label: atk.currentLabel,
          commandId: atk.id
        });
        EventBus.emit("toast:show", {
          message: `Ataque (${atk.arrivalHms}.${pad3(atk.arrivalMs)}) enviado para ${mapAction === "dodge" ? "Desviar Tropas" : mapAction === "cancel-snipe" ? "Cancel-Snipe" : "Snipe por Apoio"}!`,
          level: "success"
        });
      } else if (action === "training-start" || action === "training-restart") {
        this.trainingActive = true;
        this.scanAndInject();
        this.simulateAllVillages();
      } else if (action === "training-select") {
        this.trainingScenario = target.dataset.scenario ?? "nt_classic";
        this.trainingActive = true;
        this.scanAndInject();
        this.simulateAllVillages();
      } else if (action === "training-stop") {
        this.trainingActive = false;
        this.simByVillage.clear();
        this.scanAndInject();
      } else if (action === "set-lang") {
        const lang = target.dataset.lang ?? "PT";
        Store.setToolConfig(this.id, { lang, tags: LANG_TAGS[lang] });
      } else if (action === "remove-tag") {
        const idx = Number(target.dataset.index);
        if (!Number.isInteger(idx)) return;
        Store.setToolConfig(this.id, { tags: cfg.tags.filter((_, i) => i !== idx) });
      } else if (action === "add-tag") {
        const short = container.querySelector("[data-new-tag-short]")?.value.trim() ?? "";
        const label = container.querySelector("[data-new-tag-label]")?.value.trim() ?? "";
        const bg = container.querySelector("[data-new-tag-color]")?.value ?? "#f43f5e";
        if (!short || !label) return;
        Store.setToolConfig(this.id, {
          tags: [...cfg.tags, { short, label, bg, fg: "#ffffff", threat: "noble" }]
        });
      } else if (action === "reset-tags") {
        Store.setToolConfig(this.id, { tags: LANG_TAGS[cfg.lang] });
      }
      if (this.running && !this.trainingActive) {
        document.querySelectorAll(".th-tagger-bar").forEach((el) => el.remove());
        this.scanAndInject();
      }
    }
    onChange(target) {
      if (target.dataset.filterSearch !== void 0) {
        this.searchText = target.value;
        return;
      }
      if (target.dataset.filterFlag && target instanceof HTMLInputElement) {
        const f = target.dataset.filterFlag;
        if (f === "onlyNobles") this.onlyNobles = target.checked;
        else if (f === "showReturning") this.showReturning = target.checked;
        else if (f === "hideChecked") this.hideChecked = target.checked;
        return;
      }
      if (target.dataset.tplSize && target.dataset.tplUnit) {
        const cfg = this.getConfig();
        const size = target.dataset.tplSize;
        const unit = target.dataset.tplUnit;
        const qty = Math.max(0, Math.floor(Number(target.value) || 0));
        Store.setToolConfig(this.id, {
          templates: {
            ...cfg.templates,
            [size]: { ...cfg.templates[size], [unit]: qty }
          }
        });
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DODGE_UNITS = ["spear", "sword", "axe", "spy", "light", "heavy", "ram", "catapult", "snob"];
  const DEFAULTS$f = {
    autoDodge: false,
    dodgeSmall: false,
    dodgeMedium: true,
    dodgeLarge: true,
    noblePolicy: "leave_for_snipe",
    destMode: "custom",
    customCoord: "500|500",
    sendAs: "support",
    keepInVillage: {},
    returnAfterSec: 40,
    scheduledTroopPolicy: "guard",
    manualAttackTime: "12:00:00",
    manualOriginCoord: ""
  };
  function computeDodgeTimeline(attackTs, returnAfterSec, cancelWindowMin, nowMs = ServerClock.now()) {
    const returnTs = attackTs + Math.max(5, returnAfterSec) * 1e3;
    const maxSafeHalfSec = Math.max(20, cancelWindowMin * 60 - 20);
    const availableSpanSec = Math.floor((returnTs - nowMs - 4e3) / 1e3);
    if (availableSpanSec < 20) {
      return {
        sendTs: nowMs,
        cancelTs: nowMs,
        returnTs,
        valid: false,
        reason: "Tempo insuficiente para enviar e cancelar antes do impacto."
      };
    }
    const halfSec = Math.min(maxSafeHalfSec, Math.floor(availableSpanSec / 2));
    const sendTs = returnTs - halfSec * 2 * 1e3;
    const cancelTs = returnTs - halfSec * 1e3;
    return {
      sendTs,
      cancelTs,
      returnTs,
      valid: sendTs < attackTs && sendTs >= nowMs
    };
  }
  class TroopDodgeTool {
    id = "troop-dodge";
    name = "Desviar Tropas";
    shortDesc = "Retira tropas antes do impacto e cancela para voltar segundos depois, protegendo snipes.";
    infoBanner = "Calcula automaticamente saída e cancelamento dentro da janela do mundo para as tropas estarem fora no impacto e regressarem logo a seguir. Respeita o Livro de Reservas de Tropas.";
    category = "defesa";
    screenLabel = "Toda tela";
    targetScreen = { screen: "place" };
    accent = "#f59e0b";
    icon = ICONS.shuffle;
    running = false;
    scheduled = [];
    activeTimers = /* @__PURE__ */ new Map();
    logs = [];
    statusText = "Em espera";
    getConfig() {
      const cfg = Store.getToolConfig(this.id, DEFAULTS$f);
      return {
        ...DEFAULTS$f,
        ...cfg,
        keepInVillage: { ...cfg.keepInVillage ?? {} }
      };
    }
    matchesScreen() {
      return true;
    }
    getSubTabs() {
      const pending = this.scheduled.filter((s) => s.status === "pending_send" || s.status === "sent_waiting_cancel").length;
      return [
        { id: "config", label: "Configurações de Desvio", icon: ICONS.sliders },
        { id: "agendados", label: "Desvios Agendados", icon: ICONS.clock, badge: pending || void 0 },
        { id: "logs", label: "Logs", icon: ICONS.list, badge: this.logs.length || void 0 }
      ];
    }
    constructor() {
      EventBus.on("defense:handoff", (payload) => {
        if (payload.action !== "dodge") return;
        Store.setToolConfig(this.id, {
          manualAttackTime: payload.arrivalHms,
          manualOriginCoord: payload.originCoord
        });
        this.scheduleDodge(payload.arrivalTs, payload.originCoord, payload.targetVillageCoord);
        ToolEngine.notifyUpdate();
      });
    }
    onEnable() {
      this.running = true;
      this.statusText = "A vigiar desvios";
    }
    onDisable() {
      this.running = false;
      this.clearAllTimers();
      this.statusText = "Desligado";
    }
    clearAllTimers() {
      this.activeTimers.forEach((fn) => fn());
      this.activeTimers.clear();
    }
    computeUnitsToDodge(home) {
      const cfg = this.getConfig();
      const vid = GameData.villageId;
      let base = {};
      for (const [u, qty] of Object.entries(home)) base[u] = Math.max(0, Math.floor(qty ?? 0));
      if (cfg.scheduledTroopPolicy === "guard" && vid && Store.load().respectTroopReservations) {
        base = TroopReservationLedger.getAvailableAfterReservations(vid, base);
      }
      const out = {};
      for (const u of DODGE_UNITS) {
        const avail = base[u] ?? 0;
        const keep = Math.max(0, Math.floor(cfg.keepInVillage[u] ?? 0));
        const sendQty = Math.max(0, avail - keep);
        if (sendQty > 0) out[u] = sendQty;
      }
      return out;
    }
    scheduleDodge(attackTs, attackerCoord = "", villageCoord = GameData.villageCoord || "") {
      const cfg = this.getConfig();
      const destCoord = cfg.destMode === "attacker" && /\d{3}\|\d{3}/.test(attackerCoord) ? attackerCoord : cfg.customCoord.trim();
      if (!/^\d{3}\|\d{3}$/.test(destCoord)) {
        EventBus.emit("toast:show", { message: "Define uma coordenada de destino válida para o desvio.", level: "warn" });
        return false;
      }
      const covered = this.scheduled.find(
        (s) => (s.status === "pending_send" || s.status === "sent_waiting_cancel") && s.sendTs <= attackTs && s.returnTs >= attackTs
      );
      if (covered) {
        this.pushLog(destCoord, `Ataque das ${ServerClock.formatMs(attackTs).slice(0, 8)} já coberto pelo desvio existente.`, true);
        EventBus.emit("toast:show", { message: "Ataque já coberto por um desvio agendado!", level: "info" });
        return true;
      }
      const tl = computeDodgeTimeline(attackTs, cfg.returnAfterSec, WorldConfig.get().cancelWindowMin);
      if (!tl.valid) {
        EventBus.emit("toast:show", { message: tl.reason ?? "Janela de desvio inválida.", level: "warn" });
        return false;
      }
      const id = `ddg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
      const entry = {
        id,
        villageId: GameData.villageId,
        villageCoord: villageCoord || GameData.villageCoord || "—",
        attackTimeHms: ServerClock.formatMs(attackTs).slice(0, 8),
        attackTs,
        sendTs: tl.sendTs,
        cancelTs: tl.cancelTs,
        returnTs: tl.returnTs,
        destCoord,
        commandType: cfg.sendAs,
        status: "pending_send"
      };
      this.scheduled.push(entry);
      this.armDodgeTimers(entry);
      ActivityLog.add(
        this.id,
        this.name,
        `Desvio agendado: sai ${ServerClock.formatMs(entry.sendTs).slice(0, 8)} → cancela ${ServerClock.formatMs(entry.cancelTs).slice(0, 8)} → volta ${ServerClock.formatMs(entry.returnTs).slice(0, 8)}.`,
        "success"
      );
      ToolEngine.notifyUpdate();
      return true;
    }
    armDodgeTimers(entry) {
      const stopSend = ServerClock.scheduleAt(entry.sendTs, () => {
        void this.executeSendStep(entry);
      });
      this.activeTimers.set(`${entry.id}:send`, stopSend);
    }
    async executeSendStep(entry) {
      if (!TabCoordinator.claimCommandLock(`dodge-send:${entry.id}`, 3e4)) return;
      const home = await PlaceDispatcher.fetchHomeUnits();
      const units = this.computeUnitsToDodge(home);
      const total = Object.values(units).reduce((s, n) => s + (n ?? 0), 0);
      if (total <= 0) {
        entry.status = "error";
        entry.note = "Sem tropas disponíveis para desviar (após reservas).";
        this.pushLog(entry.destCoord, entry.note, false);
        ToolEngine.notifyUpdate();
        return;
      }
      const res = await PlaceDispatcher.sendCommand(entry.destCoord, units, {
        commandType: entry.commandType,
        critical: true,
        villageId: entry.villageId || void 0
      });
      if (!res.ok) {
        entry.status = "error";
        entry.note = res.error ?? "Falha ao enviar desvio.";
        this.pushLog(entry.destCoord, entry.note, false);
        ToolEngine.notifyUpdate();
        return;
      }
      entry.status = "sent_waiting_cancel";
      this.pushLog(entry.destCoord, `Desvio enviado (${total} tropas como ${entry.commandType}). A aguardar cancelamento.`, true);
      ToolEngine.notifyUpdate();
      const stopCancel = ServerClock.scheduleAt(entry.cancelTs, () => {
        void this.executeCancelStep(entry);
      });
      this.activeTimers.set(`${entry.id}:cancel`, stopCancel);
    }
    async executeCancelStep(entry) {
      if (!TabCoordinator.claimCommandLock(`dodge-cancel:${entry.id}`, 3e4)) return;
      const ok = await PlaceDispatcher.cancelOutgoingByCoord(entry.destCoord, entry.villageId || void 0);
      entry.status = ok ? "done" : "error";
      entry.note = ok ? `Cancelado às ${ServerClock.formatMs().slice(0, 8)}` : "Não foi possível cancelar o comando.";
      this.pushLog(entry.destCoord, entry.note, ok);
      ActivityLog.add(this.id, this.name, `Desvio ${entry.destCoord}: ${entry.note}`, ok ? "success" : "error");
      ToolEngine.notifyUpdate();
    }
    pushLog(coord, message, ok) {
      this.logs.unshift({ ts: ServerClock.now(), coord, message, ok });
      if (this.logs.length > 80) this.logs.pop();
    }
    getRuntimeInfo() {
      const active = this.scheduled.filter((s) => s.status === "pending_send" || s.status === "sent_waiting_cancel");
      const nextTs = active.length > 0 ? Math.min(...active.map((s) => s.status === "pending_send" ? s.sendTs : s.cancelTs)) : null;
      const countdownSec = nextTs ? Math.max(0, Math.round((nextTs - ServerClock.now()) / 1e3)) : null;
      return {
        running: this.running || active.length > 0,
        statusText: active.length > 0 ? `${active.length} desvio(s) armado(s)` : this.running ? this.statusText : "Desligado",
        badge: active.length || void 0,
        countdownSec,
        alert: active.length > 0,
        priority: active.length > 0 ? "critical" : "normal"
      };
    }
    renderTab(activeSubTab = "config") {
      if (activeSubTab === "agendados") return this.renderScheduledTab();
      if (activeSubTab === "logs") return this.renderLogsTab();
      return this.renderConfigTab();
    }
    renderConfigTab() {
      const cfg = this.getConfig();
      const worldCancel = WorldConfig.get().cancelWindowMin;
      const previewAtkTs = ServerClock.resolveTargetTimestamp(cfg.manualAttackTime, 0, 0) ?? ServerClock.now() + 25 * 6e4;
      const tl = computeDodgeTimeline(previewAtkTs, cfg.returnAfterSec, worldCancel);
      return `
            <div class="th-panel">
                <div class="th-panel-title">Como o Desvio Acontece (Janela do Mundo: ${worldCancel} min)</div>
                <div class="th-timeline-strip">
                    <div class="th-tl-step">
                        <span class="th-tl-dot is-blue"></span>
                        <strong class="th-mono">${ServerClock.formatMs(tl.sendTs).slice(0, 8)}</strong>
                        <span>Tropas saem</span>
                    </div>
                    <div class="th-tl-line"></div>
                    <div class="th-tl-step">
                        <span class="th-tl-dot is-amber"></span>
                        <strong class="th-mono">${ServerClock.formatMs(tl.cancelTs).slice(0, 8)}</strong>
                        <span>Cancela a caminho</span>
                    </div>
                    <div class="th-tl-line"></div>
                    <div class="th-tl-step">
                        <span class="th-tl-dot is-red"></span>
                        <strong class="th-mono">${ServerClock.formatMs(previewAtkTs).slice(0, 8)}</strong>
                        <span>Ataque bate vazio</span>
                    </div>
                    <div class="th-tl-line"></div>
                    <div class="th-tl-step">
                        <span class="th-tl-dot is-green"></span>
                        <strong class="th-mono">${ServerClock.formatMs(tl.returnTs).slice(0, 8)}</strong>
                        <span>Volta (+${cfg.returnAfterSec}s)</span>
                    </div>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Agendar Desvio Rápido</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Hora do ataque (HH:MM:SS)</span>
                        <input class="th-input th-mono" type="text" data-cfg="manualAttackTime" value="${escapeHtml(cfg.manualAttackTime)}" placeholder="14:30:00">
                    </label>
                    <label class="th-field">
                        <span>Origem do ataque (opcional)</span>
                        <input class="th-input th-mono" type="text" data-cfg="manualOriginCoord" value="${escapeHtml(cfg.manualOriginCoord)}" placeholder="504|480">
                    </label>
                    <label class="th-field">
                        <span>Voltar após impacto (segundos)</span>
                        <input class="th-input th-mono" type="number" min="5" max="300" data-cfg="returnAfterSec" value="${cfg.returnAfterSec}">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="schedule-manual">${ICONS.shuffle} Agendar Desvio</button>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Regras, Destino &amp; Proteção de Comandos</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Destino das tropas</span>
                        <select class="th-input" data-cfg="destMode">
                            <option value="custom" ${cfg.destMode === "custom" ? "selected" : ""}>Outra coordenada (Recomendado)</option>
                            <option value="attacker" ${cfg.destMode === "attacker" ? "selected" : ""}>Aldeia do atacante</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Coordenada segura de destino</span>
                        <input class="th-input th-mono" type="text" data-cfg="customCoord" value="${escapeHtml(cfg.customCoord)}" placeholder="500|500">
                    </label>
                    <label class="th-field">
                        <span>Enviar comando como</span>
                        <select class="th-input" data-cfg="sendAs">
                            <option value="support" ${cfg.sendAs === "support" ? "selected" : ""}>Apoio (mais seguro se falhar cancelamento)</option>
                            <option value="attack" ${cfg.sendAs === "attack" ? "selected" : ""}>Ataque</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Política para Nobres a chegar</span>
                        <select class="th-input" data-cfg="noblePolicy">
                            <option value="leave_for_snipe" ${cfg.noblePolicy === "leave_for_snipe" ? "selected" : ""}>Deixar para o Snipe (Recomendado)</option>
                            <option value="dodge_too" ${cfg.noblePolicy === "dodge_too" ? "selected" : ""}>Desviar também</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Comandos agendados saindo desta aldeia</span>
                        <select class="th-input" data-cfg="scheduledTroopPolicy">
                            <option value="guard" ${cfg.scheduledTroopPolicy === "guard" ? "selected" : ""}>Guardar as tropas deles (Recomendado)</option>
                            <option value="take_all" ${cfg.scheduledTroopPolicy === "take_all" ? "selected" : ""}>Levar tudo no desvio</option>
                        </select>
                    </label>
                    <div class="th-field">
                        <span>Desvio automático (tamanhos)</span>
                        <div class="th-inline-controls" style="margin-top:6px">
                            <label class="th-check"><input type="checkbox" data-cfg="autoDodge" ${cfg.autoDodge ? "checked" : ""}><span>Auto</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="dodgeLarge" ${cfg.dodgeLarge ? "checked" : ""}><span>Grandes</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="dodgeMedium" ${cfg.dodgeMedium ? "checked" : ""}><span>Médios</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="dodgeSmall" ${cfg.dodgeSmall ? "checked" : ""}><span>Pequenos</span></label>
                        </div>
                    </div>
                </div>

                <div class="th-divider"></div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                    <span class="th-field" style="margin:0">Manter na aldeia (0 = desviar todas as tropas desta unidade)</span>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="zero-keep">Zerar</button>
                </div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr>${DODGE_UNITS.map((u) => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                        <tbody>
                            <tr>
                                ${DODGE_UNITS.map((u) => `
                                    <td class="th-center">
                                        <input class="th-unit-input" type="number" min="0" data-keep-unit="${u}" value="${cfg.keepInVillage[u] ?? 0}">
                                    </td>
                                `).join("")}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }
    renderScheduledTab() {
      if (this.scheduled.length === 0) {
        return `<div class="th-panel"><p class="th-muted">Nenhum desvio agendado de momento. Agenda acima ou clica em <strong>Desviar</strong> no Centro de Defesa Especializada.</p></div>`;
      }
      return `
            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">Desvios Agendados (${this.scheduled.length})</div>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="clear-done">Limpar concluídos</button>
                </div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr><th>Ataque</th><th>Sai</th><th>Cancela</th><th>Volta</th><th>Destino</th><th>Estado</th><th></th></tr></thead>
                        <tbody>
                            ${this.scheduled.map((s) => {
      const stBadge = s.status === "done" ? `<span class="th-badge th-badge-green">Concluído</span>` : s.status === "error" ? `<span class="th-badge th-badge-red">${escapeHtml(s.note || "Erro")}</span>` : s.status === "sent_waiting_cancel" ? `<span class="th-badge th-badge-amber">A cancelar</span>` : `<span class="th-badge th-badge-blue">Para enviar</span>`;
      return `
                                    <tr>
                                        <td class="th-mono"><strong>${escapeHtml(s.attackTimeHms)}</strong></td>
                                        <td class="th-mono">${ServerClock.formatMs(s.sendTs).slice(0, 8)}</td>
                                        <td class="th-mono">${ServerClock.formatMs(s.cancelTs).slice(0, 8)}</td>
                                        <td class="th-mono">${ServerClock.formatMs(s.returnTs).slice(0, 8)}</td>
                                        <td class="th-mono">${escapeHtml(s.destCoord)} (${s.commandType === "support" ? "Apoio" : "Ataque"})</td>
                                        <td>${stBadge}</td>
                                        <td class="th-num"><button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="cancel-dodge" data-dodge-id="${escapeHtml(s.id)}">Remover</button></td>
                                    </tr>
                                `;
    }).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }
    renderLogsTab() {
      return `
            <div class="th-panel">
                <div class="th-panel-title">Histórico de Desvios (${this.logs.length})</div>
                ${this.logs.length === 0 ? `<p class="th-muted">Nenhum evento registado ainda.</p>` : this.logs.map((l) => `
                        <div class="th-log-row">
                            <span class="th-log-time">${ServerClock.formatMs(l.ts).slice(0, 8)}</span>
                            <span class="th-log-tool th-mono">${escapeHtml(l.coord)}</span>
                            <span class="th-badge ${l.ok ? "th-badge-green" : "th-badge-red"}">${l.ok ? "OK" : "ERRO"}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
            </div>
        `;
    }
    onAction(action, target) {
      const cfg = this.getConfig();
      if (action === "schedule-manual") {
        const ts = ServerClock.resolveTargetTimestamp(cfg.manualAttackTime, 0, 0);
        if (!ts) {
          EventBus.emit("toast:show", { message: "Hora inválida. Usa o formato HH:MM:SS.", level: "warn" });
          return;
        }
        this.scheduleDodge(ts, cfg.manualOriginCoord);
      } else if (action === "zero-keep") {
        Store.setToolConfig(this.id, { keepInVillage: {} });
      } else if (action === "clear-done") {
        this.scheduled = this.scheduled.filter((s) => s.status === "pending_send" || s.status === "sent_waiting_cancel");
      } else if (action === "cancel-dodge") {
        const id = target.dataset.dodgeId;
        if (!id) return;
        this.activeTimers.get(`${id}:send`)?.();
        this.activeTimers.get(`${id}:cancel`)?.();
        this.activeTimers.delete(`${id}:send`);
        this.activeTimers.delete(`${id}:cancel`);
        this.scheduled = this.scheduled.filter((s) => s.id !== id);
      }
    }
    onChange(target) {
      if (target.dataset.keepUnit) {
        const cfg = this.getConfig();
        const unit = target.dataset.keepUnit;
        const val2 = Math.max(0, Math.floor(Number(target.value) || 0));
        Store.setToolConfig(this.id, {
          keepInVillage: { ...cfg.keepInVillage, [unit]: val2 }
        });
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const SNIPE_UNITS = ["spear", "sword", "axe", "light", "heavy", "ram", "snob"];
  const DEFAULTS$e = {
    mode: "cancel-snipe",
    windowMode: "between_cmds",
    targetTime: "12:00:00",
    targetMs: 500,
    gapStartMs: 400,
    gapEndMs: 600,
    roundTripMin: 10,
    offsetMs: 0,
    attempts: 25,
    startBeforeSec: 15,
    troopMode: "all_home",
    customUnits: { spear: 500, sword: 500, heavy: 150 },
    destMode: "coord",
    destCoord: "500|500",
    sendAs: "attack",
    execScope: "any_tab",
    autoSnipeEnabled: false,
    autoTriggerMode: "before_noble",
    autoCmdIndex: 1,
    autoAntiSnipeBeforeNoble: false,
    autoMaxPerVillage: 1,
    hideReturnsInPlace: false,
    tagOnSchedule: "[Snipe Cancel]",
    tagOnComplete: "[Snipe Cancel✓]",
    reserveTroopsWhenArmed: true
  };
  function computeCancelSnipePlan(targetHms, targetMs, roundTripMin, offsetMs, maxCancelWindowMin, nowMs = ServerClock.now()) {
    const targetTs = ServerClock.resolveTargetTimestamp(targetHms, targetMs, 0, nowMs);
    if (targetTs === null) return null;
    const halfMs = Math.max(1, Math.floor(roundTripMin * 6e4 / 2));
    const totalMs = halfMs * 2;
    const cancelTs = targetTs - halfMs + Math.round(offsetMs);
    const sendTs = targetTs - totalMs + Math.round(offsetMs);
    const maxAllowedTotalMin = maxCancelWindowMin * 2;
    let warning;
    if (roundTripMin > maxAllowedTotalMin) {
      warning = `O tempo ida+volta (${roundTripMin}m) excede o dobro da janela de cancelamento do mundo (${maxCancelWindowMin}m).`;
    } else if (sendTs <= nowMs) {
      warning = "A hora de envio já passou! Reduz os minutos ida+volta (ex.: 8m, 6m, 4m, 2m).";
    }
    return {
      targetTs,
      sendTs,
      cancelTs,
      sendFormatted: ServerClock.formatMs(sendTs),
      cancelFormatted: ServerClock.formatMs(cancelTs),
      valid: !warning,
      warning
    };
  }
  class CancelSnipeTool {
    id = "cancel-snipe";
    name = "Cancel-Snipe & Anti-Snipe";
    shortDesc = "Calcula e executa envio + cancelamento ao milissegundo com brechas de NT, modo automático e reserva.";
    infoBanner = "Sincronizado ao milissegundo com o servidor. Reserva automaticamente as tropas selecionadas enquanto está armado para que o Farm e a Coleta não as gastem.";
    category = "defesa";
    screenLabel = "Praça / Qualquer aba";
    targetScreen = { screen: "place" };
    accent = "#0ea5e9";
    icon = ICONS.scissors;
    armedPhase = "idle";
    cancelTimerFn = null;
    armedTargetTs = null;
    activeReservationId = null;
    statusText = "Em espera";
    syncTestResult = "";
    getConfig() {
      const cfg = Store.getToolConfig(this.id, DEFAULTS$e);
      return {
        ...DEFAULTS$e,
        ...cfg,
        customUnits: { ...DEFAULTS$e.customUnits, ...cfg.customUnits ?? {} }
      };
    }
    matchesScreen(screen) {
      const cfg = this.getConfig();
      return cfg.execScope === "any_tab" ? true : screen === "place";
    }
    getSubTabs() {
      return [
        { id: "calc", label: "Calculadora & Brecha", icon: ICONS.scissors },
        { id: "auto", label: "Automático", icon: ICONS.zap, badge: this.getConfig().autoSnipeEnabled ? "ON" : void 0 },
        { id: "sync", label: "Calibração & Teste", icon: ICONS.clock },
        { id: "config", label: "Opções", icon: ICONS.sliders }
      ];
    }
    constructor() {
      EventBus.on("defense:handoff", (payload) => {
        if (payload.action !== "cancel-snipe") return;
        const cfg = this.getConfig();
        const midMs = Math.max(0, Math.min(999, payload.arrivalMs > 50 ? payload.arrivalMs - 50 : payload.arrivalMs));
        Store.setToolConfig(this.id, {
          targetTime: payload.arrivalHms,
          targetMs: midMs,
          gapStartMs: Math.max(0, payload.arrivalMs - 100),
          gapEndMs: payload.arrivalMs,
          destCoord: payload.originCoord || cfg.destCoord
        });
        this.statusText = `Alvo carregado: ${payload.arrivalHms}.${String(midMs).padStart(3, "0")} (${payload.label})`;
        ToolEngine.notifyUpdate();
      });
    }
    onEnable() {
      this.applyHideReturnsInPlace();
    }
    onDisable() {
      this.disarm();
      this.restoreReturnsInPlace();
    }
    applyHideReturnsInPlace() {
      if (!this.getConfig().hideReturnsInPlace) {
        this.restoreReturnsInPlace();
        return;
      }
      document.querySelectorAll("#commands_outgoings tr.command-row").forEach((row) => {
        const isReturn = Boolean(row.querySelector("img[src*='return']"));
        if (isReturn) row.style.display = "none";
      });
    }
    restoreReturnsInPlace() {
      document.querySelectorAll("#commands_outgoings tr.command-row").forEach((row) => {
        row.style.display = "";
      });
    }
    releaseReservation() {
      if (this.activeReservationId) {
        TroopReservationLedger.release(this.activeReservationId);
        this.activeReservationId = null;
      }
    }
    disarm() {
      this.cancelTimerFn?.();
      this.cancelTimerFn = null;
      this.armedPhase = "idle";
      this.armedTargetTs = null;
      this.releaseReservation();
      this.statusText = "Desarmado";
      ToolEngine.notifyUpdate();
    }
    armSend(backgroundMode = false) {
      const cfg = this.getConfig();
      const submitBtn = GameSelectors.getConfirmSubmitBtn();
      if (!backgroundMode && !submitBtn) {
        this.statusText = "Abre a confirmação da Praça ou usa 'Armar via Background (qualquer aba)'.";
        EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
        return;
      }
      const effectiveMs = cfg.windowMode === "between_cmds" ? Math.round((cfg.gapStartMs + cfg.gapEndMs) / 2) : cfg.targetMs;
      const plan = computeCancelSnipePlan(
        cfg.targetTime,
        effectiveMs,
        cfg.roundTripMin,
        cfg.offsetMs,
        WorldConfig.get().cancelWindowMin
      );
      if (!plan || !plan.valid) {
        this.statusText = plan?.warning ?? "Hora alvo inválida (usa HH:MM:SS).";
        EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
        return;
      }
      this.disarm();
      this.armedPhase = "send";
      this.armedTargetTs = plan.sendTs;
      if (cfg.reserveTroopsWhenArmed && GameData.villageId) {
        const unitsToLock = cfg.troopMode === "custom" ? cfg.customUnits : PlaceDispatcher.readHomeUnitsFromDom(document);
        this.activeReservationId = TroopReservationLedger.reserve({
          villageId: GameData.villageId,
          source: "snipe",
          label: `Cancel-Snipe ${cfg.targetTime}.${String(effectiveMs).padStart(3, "0")}`,
          units: unitsToLock,
          expiresAt: plan.cancelTs + 6e4
        });
      }
      this.statusText = `Armado (${backgroundMode ? "Background" : "Praça"}) — ENVIAR às ${plan.sendFormatted}`;
      ActivityLog.add(this.id, this.name, `Envio armado: ${plan.sendFormatted} | Cancelar: ${plan.cancelFormatted}.`, "success");
      sessionStorage.setItem("th_pending_cancel_ts", String(plan.cancelTs));
      this.cancelTimerFn = ServerClock.scheduleAt(plan.sendTs, () => {
        if (backgroundMode) {
          void this.runBackgroundSendAndCancel(plan);
        } else {
          GameSelectors.getConfirmSubmitBtn()?.click();
          this.armedPhase = "idle";
          this.armedTargetTs = null;
          this.statusText = `Enviado! Cancelar às ${plan.cancelFormatted}`;
          ActivityLog.add(this.id, this.name, `Comando enviado! Cancelar às ${plan.cancelFormatted}.`, "success");
          ToolEngine.notifyUpdate();
        }
      });
      ToolEngine.notifyUpdate();
    }
    async runBackgroundSendAndCancel(plan) {
      const cfg = this.getConfig();
      const home = await PlaceDispatcher.fetchHomeUnits();
      const units = cfg.troopMode === "custom" ? cfg.customUnits : home;
      const res = await PlaceDispatcher.sendCommand(cfg.destCoord, units, {
        commandType: cfg.sendAs,
        critical: true
      });
      if (!res.ok) {
        this.statusText = `Falha no envio background: ${res.error ?? "erro"}`;
        this.disarm();
        EventBus.emit("toast:show", { message: this.statusText, level: "error" });
        return;
      }
      this.armedPhase = "cancel";
      this.armedTargetTs = plan.cancelTs;
      this.statusText = `Enviado! A aguardar cancelamento às ${plan.cancelFormatted}`;
      ToolEngine.notifyUpdate();
      this.cancelTimerFn = ServerClock.scheduleAt(plan.cancelTs, () => {
        void PlaceDispatcher.cancelOutgoingByCoord(cfg.destCoord).then((ok) => {
          this.releaseReservation();
          this.armedPhase = "idle";
          this.armedTargetTs = null;
          this.statusText = ok ? `Snipe concluído! Cancelado às ${ServerClock.formatMs()}` : "Enviado, mas falha ao cancelar automaticamente!";
          ActivityLog.add(this.id, this.name, this.statusText, ok ? "success" : "error");
          ToolEngine.notifyUpdate();
        });
      });
    }
    armCancelCommand() {
      const cancelLink = document.querySelector("#commands_outgoings a.command-cancel, a.command-cancel");
      if (!cancelLink) {
        this.statusText = "Nenhum botão de cancelar comando visível na Praça de Reunião.";
        EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
        return;
      }
      const storedTs = Number(sessionStorage.getItem("th_pending_cancel_ts"));
      const cfg = this.getConfig();
      const plan = computeCancelSnipePlan(
        cfg.targetTime,
        cfg.targetMs,
        cfg.roundTripMin,
        cfg.offsetMs,
        WorldConfig.get().cancelWindowMin
      );
      const cancelTs = Number.isFinite(storedTs) && storedTs > ServerClock.now() ? storedTs : plan?.cancelTs ?? 0;
      if (!cancelTs || cancelTs <= ServerClock.now()) {
        this.statusText = "Hora de cancelamento inválida ou já ultrapassada.";
        return;
      }
      this.disarm();
      this.armedPhase = "cancel";
      this.armedTargetTs = cancelTs;
      this.statusText = `Armado para CANCELAR às ${ServerClock.formatMs(cancelTs)}`;
      this.cancelTimerFn = ServerClock.scheduleAt(cancelTs, () => {
        const link = document.querySelector("#commands_outgoings a.command-cancel, a.command-cancel");
        link?.click();
        sessionStorage.removeItem("th_pending_cancel_ts");
        this.releaseReservation();
        this.armedPhase = "idle";
        this.armedTargetTs = null;
        this.statusText = `Cancelado às ${ServerClock.formatMs()}`;
        ActivityLog.add(this.id, this.name, this.statusText, "success");
        ToolEngine.notifyUpdate();
      });
      ToolEngine.notifyUpdate();
    }
    runSyncDriftTest() {
      const targetTs = ServerClock.now() + 2e3;
      this.syncTestResult = "A medir precisão (2s)...";
      ToolEngine.notifyUpdate();
      ServerClock.scheduleAt(targetTs, () => {
        const actual = ServerClock.now();
        const drift = actual - targetTs;
        this.syncTestResult = `Alvo: ${ServerClock.formatMs(targetTs)} · Disparado: ${ServerClock.formatMs(actual)} · Desvio: ${drift >= 0 ? "+" : ""}${drift}ms`;
        ActivityLog.add(this.id, this.name, `Teste de sincronização: ${this.syncTestResult}`, "info");
        ToolEngine.notifyUpdate();
      });
    }
    getRuntimeInfo() {
      const countdownSec = this.armedPhase !== "idle" && this.armedTargetTs ? Math.max(0, Math.round((this.armedTargetTs - ServerClock.now()) / 1e3)) : null;
      return {
        running: this.armedPhase !== "idle",
        statusText: this.statusText,
        countdownSec,
        nextRunAt: this.armedTargetTs,
        alert: this.armedPhase !== "idle",
        priority: this.armedPhase !== "idle" ? "critical" : "normal"
      };
    }
    renderTab(activeSubTab = "calc") {
      if (activeSubTab === "auto") return this.renderAutoTab();
      if (activeSubTab === "sync") return this.renderSyncTab();
      if (activeSubTab === "config") return this.renderConfigTab();
      return this.renderCalcTab();
    }
    renderCalcTab() {
      const cfg = this.getConfig();
      const worldCancel = WorldConfig.get().cancelWindowMin;
      const effectiveMs = cfg.windowMode === "between_cmds" ? Math.round((cfg.gapStartMs + cfg.gapEndMs) / 2) : cfg.targetMs;
      const plan = computeCancelSnipePlan(cfg.targetTime, effectiveMs, cfg.roundTripMin, cfg.offsetMs, worldCancel);
      const onConfirm = Boolean(GameSelectors.getConfirmSubmitBtn());
      const hasCancelBtn = Boolean(document.querySelector("#commands_outgoings a.command-cancel, a.command-cancel"));
      const marchSec = GameSelectors.readMarchDurationSec();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Janela de Retorno &amp; Brecha no Trem de Nobres</div>
                <div class="th-chips" style="margin-bottom:12px">
                    <button type="button" class="th-chip ${cfg.windowMode === "between_cmds" ? "is-active" : ""}" data-tool-action="set-win-mode" data-mode="between_cmds">Entre dois comandos (Brecha NT)</button>
                    <button type="button" class="th-chip ${cfg.windowMode === "delta_ms" ? "is-active" : ""}" data-tool-action="set-win-mode" data-mode="delta_ms">Diferença em ms</button>
                    <button type="button" class="th-chip ${cfg.windowMode === "manual" ? "is-active" : ""}" data-tool-action="set-win-mode" data-mode="manual">Horário manual exato</button>
                </div>

                ${cfg.windowMode === "between_cmds" ? `
                    <div class="th-nt-gap-box">
                        <div class="th-nt-node"><span class="th-badge th-badge-red">1º Nobre / Full</span><strong class="th-mono">${escapeHtml(cfg.targetTime)}.${String(cfg.gapStartMs).padStart(3, "0")}</strong></div>
                        <div class="th-nt-slot">
                            <span>↩ Suas tropas voltam aqui</span>
                            <strong class="th-mono">${escapeHtml(cfg.targetTime)}.${String(effectiveMs).padStart(3, "0")}</strong>
                            <span class="th-muted">(janela de ${Math.max(0, cfg.gapEndMs - cfg.gapStartMs)} ms)</span>
                        </div>
                        <div class="th-nt-node"><span class="th-badge th-badge-red">2º Nobre</span><strong class="th-mono">${escapeHtml(cfg.targetTime)}.${String(cfg.gapEndMs).padStart(3, "0")}</strong></div>
                    </div>
                ` : ""}

                <div class="th-form-grid th-grid-3" style="margin-top:12px">
                    <label class="th-field">
                        <span>Hora alvo (HH:MM:SS)</span>
                        <input class="th-input th-mono" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}" placeholder="14:30:00">
                    </label>
                    ${cfg.windowMode === "between_cmds" ? `
                        <label class="th-field"><span>Início da brecha (ms)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="gapStartMs" value="${cfg.gapStartMs}"></label>
                        <label class="th-field"><span>Fim da brecha (ms)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="gapEndMs" value="${cfg.gapEndMs}"></label>
                    ` : `
                        <label class="th-field"><span>Milissegundos alvo (0–999)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}"></label>
                        <label class="th-field"><span>Modo tático</span>
                            <select class="th-input" data-cfg="mode">
                                <option value="cancel-snipe" ${cfg.mode === "cancel-snipe" ? "selected" : ""}>Cancel-Snipe (Defesa)</option>
                                <option value="anti-snipe" ${cfg.mode === "anti-snipe" ? "selected" : ""}>Anti-Snipe (Ataque)</option>
                            </select>
                        </label>
                    `}
                    <label class="th-field">
                        <span>Ida + Volta (min pares · máx ${worldCancel * 2}m)</span>
                        <input class="th-input th-mono" type="number" min="2" max="${worldCancel * 2}" step="2" data-cfg="roundTripMin" value="${cfg.roundTripMin}">
                    </label>
                    <label class="th-field">
                        <span>Compensação Ping / Offset (ms)</span>
                        <input class="th-input th-mono" type="number" min="-1500" max="1500" data-cfg="offsetMs" value="${cfg.offsetMs}">
                    </label>
                    <label class="th-field">
                        <span>Destino (para modo Background)</span>
                        <input class="th-input th-mono" type="text" data-cfg="destCoord" value="${escapeHtml(cfg.destCoord)}" placeholder="500|500">
                    </label>
                </div>

                ${plan ? `
                    <div class="th-kpi-row" style="margin-top:14px">
                        <div class="th-mini-stat">
                            <span class="th-mini-label">1. Enviar comando às</span>
                            <strong class="th-mini-val th-text-blue th-mono">${escapeHtml(plan.sendFormatted)}</strong>
                        </div>
                        <div class="th-mini-stat">
                            <span class="th-mini-label">2. Cancelar comando às</span>
                            <strong class="th-mini-val th-text-amber th-mono">${escapeHtml(plan.cancelFormatted)}</strong>
                        </div>
                        <div class="th-mini-stat">
                            <span class="th-mini-label">Marcha lida (Praça)</span>
                            <strong class="th-mini-val th-mono">${marchSec ? `${Math.floor(marchSec / 60)}m ${marchSec % 60}s` : "—"}</strong>
                        </div>
                    </div>
                    ${plan.warning ? `<p class="th-status-msg th-text-red">${escapeHtml(plan.warning)}</p>` : ""}
                ` : ""}

                <div class="th-divider"></div>
                <div class="th-inline-controls" style="margin-bottom:10px">
                    <span class="th-field" style="margin:0">Tropas para modo Background:</span>
                    <button type="button" class="th-chip ${cfg.troopMode === "all_home" ? "is-active" : ""}" data-tool-action="set-troop-mode" data-mode="all_home">Todas em casa</button>
                    <button type="button" class="th-chip ${cfg.troopMode === "custom" ? "is-active" : ""}" data-tool-action="set-troop-mode" data-mode="custom">Escolher quantidades</button>
                    <select class="th-input" style="width:auto" data-cfg="sendAs">
                        <option value="attack" ${cfg.sendAs === "attack" ? "selected" : ""}>Enviar como Ataque</option>
                        <option value="support" ${cfg.sendAs === "support" ? "selected" : ""}>Enviar como Apoio</option>
                    </select>
                </div>

                ${cfg.troopMode === "custom" ? `
                    <div class="th-table-wrap" style="margin-bottom:10px">
                        <table class="th-table">
                            <thead><tr>${SNIPE_UNITS.map((u) => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                            <tbody><tr>${SNIPE_UNITS.map((u) => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-snipe-unit="${u}" value="${cfg.customUnits[u] ?? 0}"></td>`).join("")}</tr></tbody>
                        </table>
                    </div>
                ` : ""}

                <div class="th-btn-row">
                    ${this.armedPhase !== "idle" ? `<button type="button" class="th-btn th-btn-danger" data-tool-action="disarm">Desarmar agora</button>` : `
                            <button type="button" class="th-btn th-btn-primary" data-tool-action="arm-send" ${onConfirm ? "" : "disabled"}>
                                ${onConfirm ? "Armar Envio na Praça" : "Abre confirmação na Praça"}
                            </button>
                            <button type="button" class="th-btn th-btn-primary" data-tool-action="arm-bg">
                                ${ICONS.zap} Armar Envio + Cancelar Automático
                            </button>
                            <button type="button" class="th-btn th-btn-ghost" data-tool-action="arm-cancel" ${hasCancelBtn ? "" : "disabled"}>
                                ${hasCancelBtn ? "Armar Só Cancelar" : "Sem comando cancelável"}
                            </button>
                        `}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }
    renderAutoTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Snipe por Cancelamento Automático</div>
                <p class="th-help">Agenda o cancel-snipe automaticamente quando um ataque com nobre entra na janela de 20 minutos antes do impacto.</p>
                <div class="th-check-row" style="margin-bottom:12px">
                    <label class="th-check"><input type="checkbox" data-cfg="autoSnipeEnabled" ${cfg.autoSnipeEnabled ? "checked" : ""}><span>Ativar Snipe Automático nesta conta</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoAntiSnipeBeforeNoble" ${cfg.autoAntiSnipeBeforeNoble ? "checked" : ""}><span>Usar apoio/anti-snipe leve antes do 1º nobre</span></label>
                </div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Onde as tropas devem voltar</span>
                        <select class="th-input" data-cfg="autoTriggerMode">
                            <option value="before_noble" ${cfg.autoTriggerMode === "before_noble" ? "selected" : ""}>Antes do nobre (corta no 2º nobre)</option>
                            <option value="before_green_noble" ${cfg.autoTriggerMode === "before_green_noble" ? "selected" : ""}>Antes do nobre verde (pequeno)</option>
                            <option value="after_cmd_n" ${cfg.autoTriggerMode === "after_cmd_n" ? "selected" : ""}>Depois do comando Nº selecionado</option>
                            <option value="after_last_dodge" ${cfg.autoTriggerMode === "after_last_dodge" ? "selected" : ""}>Depois do último comando (funciona como desvio)</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Máximo de snipes simultâneos por aldeia</span><input class="th-input th-mono" type="number" min="1" max="5" data-cfg="autoMaxPerVillage" value="${cfg.autoMaxPerVillage}"></label>
                    <label class="th-field"><span>Tentativas de precisão</span><input class="th-input th-mono" type="number" min="1" max="50" data-cfg="attempts" value="${cfg.attempts}"></label>
                    <label class="th-field"><span>Começar tentativa antes (segundos)</span><input class="th-input th-mono" type="number" min="2" max="60" data-cfg="startBeforeSec" value="${cfg.startBeforeSec}"></label>
                </div>
            </div>
        `;
    }
    renderSyncTab() {
      const clk = ServerClock.getState();
      const cfg = this.getConfig();
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Fonte do Relógio</span><strong class="th-mini-val">${escapeHtml(clk.source)}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Offset Servidor</span><strong class="th-mini-val th-mono">${clk.offsetMs} ms</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">RTT / Ping Medido</span><strong class="th-mini-val th-mono">${clk.rttMs} ms</strong></div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Calibração de Latência &amp; Teste de Disparo</div>
                <p class="th-help">Calibra o RTT contra o servidor e aplica metade do ping (<code>-RTT/2</code>) automaticamente como offset, ou executa um teste de 2s sem enviar tropas reais.</p>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="calibrate-rtt">Calibrar Ping / RTT</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="apply-rtt-offset">Aplicar -${Math.round(clk.rttMs / 2)}ms no Offset (atual: ${cfg.offsetMs}ms)</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="test-drift">Testar precisão (2s)</button>
                </div>
                ${this.syncTestResult ? `<p class="th-status-msg th-mono">${escapeHtml(this.syncTestResult)}</p>` : ""}
            </div>
        `;
    }
    renderConfigTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Onde Executar, Etiquetas &amp; Reserva</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Onde os snipes são executados</span>
                        <select class="th-input" data-cfg="execScope">
                            <option value="any_tab" ${cfg.execScope === "any_tab" ? "selected" : ""}>Qualquer aba do jogo (a Praça tem prioridade)</option>
                            <option value="place_only" ${cfg.execScope === "place_only" ? "selected" : ""}>Apenas na aba fixa da Praça de Reuniões</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Etiqueta ao agendar</span><input class="th-input" type="text" data-cfg="tagOnSchedule" value="${escapeHtml(cfg.tagOnSchedule)}"></label>
                    <label class="th-field"><span>Etiqueta ao concluir</span><input class="th-input" type="text" data-cfg="tagOnComplete" value="${escapeHtml(cfg.tagOnComplete)}"></label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="reserveTroopsWhenArmed" ${cfg.reserveTroopsWhenArmed ? "checked" : ""}><span>Reservar tropas no Livro de Reservas enquanto armado (impede Farm/Coleta de usá-las)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="hideReturnsInPlace" ${cfg.hideReturnsInPlace ? "checked" : ""}><span>Ocultar retornos e farm na Praça de Reuniões</span></label>
                </div>
            </div>
        `;
    }
    async onAction(action, target) {
      if (action === "arm-send") {
        this.armSend(false);
      } else if (action === "arm-bg") {
        this.armSend(true);
      } else if (action === "arm-cancel") {
        this.armCancelCommand();
      } else if (action === "disarm") {
        this.disarm();
      } else if (action === "set-win-mode") {
        const mode = target.dataset.mode;
        if (mode) Store.setToolConfig(this.id, { windowMode: mode });
      } else if (action === "set-troop-mode") {
        const mode = target.dataset.mode;
        if (mode) Store.setToolConfig(this.id, { troopMode: mode });
      } else if (action === "calibrate-rtt") {
        const state = await ServerClock.calibrateRtt(3);
        this.syncTestResult = `Calibrado: RTT=${state.rttMs}ms · Offset=${state.offsetMs}ms (${state.source})`;
        EventBus.emit("toast:show", { message: `Ping calibrado: ${state.rttMs}ms`, level: "success" });
      } else if (action === "apply-rtt-offset") {
        const halfRtt = -Math.round(ServerClock.getState().rttMs / 2);
        Store.setToolConfig(this.id, { offsetMs: halfRtt });
      } else if (action === "test-drift") {
        this.runSyncDriftTest();
      }
    }
    onChange(target) {
      if (target.dataset.snipeUnit) {
        const cfg = this.getConfig();
        const unit = target.dataset.snipeUnit;
        const qty = Math.max(0, Math.floor(Number(target.value) || 0));
        Store.setToolConfig(this.id, { customUnits: { ...cfg.customUnits, [unit]: qty } });
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
      if (key === "hideReturnsInPlace") this.applyHideReturnsInPlace();
    }
  }
  const SUPPORT_UNITS = ["spear", "sword", "archer", "spy", "heavy"];
  const DEFAULTS$d = {
    targetCoord: "500|500",
    arrivalTime: "20:47:13",
    arrivalMs: 787,
    originCoordsText: "",
    unitsPerSupport: { spear: 1500, sword: 1500, heavy: 250 },
    orderMode: "closest",
    distribution: "max",
    splitBetween: 3,
    excludeAttacked: true,
    excludeScheduled: true,
    reserveHomePct: 10,
    minTroopThreshold: 100,
    spacingSec: 2,
    diversifyOrigins: true
  };
  class SupportSnipeTool {
    id = "support-snipe";
    name = "Snipe por Apoio em Massa";
    shortDesc = "Calcula saídas ao milissegundo de múltiplas aldeias para encaixar apoios nas brechas de NTs.";
    infoBanner = "Wizard em 3 passos: define a aldeia-alvo e a brecha exata do NT, escolhe as aldeias de origem/regras e gera o plano de saída + pedido BB-Code pronto para a tribo.";
    category = "defesa";
    screenLabel = "Toda tela";
    accent = "#14b8a6";
    icon = ICONS.crosshair;
    running = false;
    plan = [];
    constructor() {
      EventBus.on("defense:handoff", (payload) => {
        if (payload.action !== "support-snipe") return;
        Store.setToolConfig(this.id, {
          targetCoord: payload.targetVillageCoord || this.getConfig().targetCoord,
          arrivalTime: payload.arrivalHms,
          arrivalMs: payload.arrivalMs
        });
        this.generatePlan();
      });
    }
    getConfig() {
      const cfg = Store.getToolConfig(this.id, DEFAULTS$d);
      return {
        ...DEFAULTS$d,
        ...cfg,
        unitsPerSupport: { ...DEFAULTS$d.unitsPerSupport, ...cfg.unitsPerSupport ?? {} }
      };
    }
    matchesScreen() {
      return true;
    }
    getSubTabs() {
      return [
        { id: "aldeias", label: "1. Aldeia & Brecha", icon: ICONS.target },
        { id: "ajustes", label: "2. Ajustes", icon: ICONS.sliders },
        { id: "resultado", label: "3. Plano & Pedido", icon: ICONS.list, badge: this.plan.length || void 0 }
      ];
    }
    onEnable() {
      this.running = true;
    }
    onDisable() {
      this.running = false;
    }
    findSlowestSelectedUnit(units) {
      let slowest = "heavy";
      let maxBase = 0;
      for (const u of SUPPORT_UNITS) {
        if ((units[u] ?? 0) > 0 && UNIT_SPECS[u].baseMinPerField > maxBase) {
          maxBase = UNIT_SPECS[u].baseMinPerField;
          slowest = u;
        }
      }
      return slowest;
    }
    generatePlan() {
      const cfg = this.getConfig();
      const arrivalTs = ServerClock.resolveTargetTimestamp(cfg.arrivalTime, cfg.arrivalMs, 0);
      if (!arrivalTs) {
        EventBus.emit("toast:show", { message: "Hora de chegada inválida (usa HH:MM:SS).", level: "warn" });
        return;
      }
      const rawOrigins = cfg.originCoordsText.match(/\b\d{3}\|\d{3}\b/g) ?? [];
      const uniqueOrigins = Array.from(new Set(rawOrigins)).filter((c) => c !== cfg.targetCoord.trim());
      const curCoord = GameData.villageCoord;
      if (uniqueOrigins.length === 0 && curCoord && curCoord !== cfg.targetCoord.trim()) {
        uniqueOrigins.push(curCoord);
      }
      const slowest = this.findSlowestSelectedUnit(cfg.unitsPerSupport);
      const now = ServerClock.now();
      const items = uniqueOrigins.map((origin) => {
        const dist = calcDistance(origin, cfg.targetCoord.trim());
        const travelSec = WorldConfig.travelSeconds(slowest, dist);
        const launchTs = arrivalTs - travelSec * 1e3;
        const factor = cfg.distribution === "fraction" && cfg.splitBetween > 1 ? 1 / cfg.splitBetween : 1;
        const units = {};
        for (const u of SUPPORT_UNITS) {
          const q = Math.floor((cfg.unitsPerSupport[u] ?? 0) * factor);
          if (q > 0) units[u] = q;
        }
        return {
          originCoord: origin,
          distance: dist,
          slowestUnit: slowest,
          travelSec,
          launchTs,
          feasible: launchTs > now + 5e3,
          units
        };
      });
      items.sort((a, b) => cfg.orderMode === "closest" ? a.distance - b.distance : b.distance - a.distance);
      this.plan = items.slice(0, Math.max(1, cfg.splitBetween || 10));
      EventBus.emit("toast:show", {
        message: `Plano gerado: ${this.plan.filter((p) => p.feasible).length}/${this.plan.length} aldeias viáveis.`,
        level: "success"
      });
    }
    buildSupportBbCode() {
      const cfg = this.getConfig();
      const unitTxt = SUPPORT_UNITS.filter((u) => (cfg.unitsPerSupport[u] ?? 0) > 0).map((u) => `${cfg.unitsPerSupport[u]} ${UNIT_SPECS[u].short}`).join(" + ");
      return `[b]Pedido de Snipe por Apoio[/b]
Alvo: [coord]${cfg.targetCoord}[/coord]
Chegada ideal: [b]${cfg.arrivalTime}.${String(cfg.arrivalMs).padStart(3, "0")}[/b]
Meta por apoio: ${unitTxt || "Defesa disponível"}`;
    }
    getRuntimeInfo() {
      const feasible = this.plan.filter((p) => p.feasible).length;
      return {
        running: this.running,
        statusText: feasible > 0 ? `${feasible} saída(s) viável(is)` : this.running ? "Pronto" : "Desligado",
        badge: feasible || void 0
      };
    }
    renderTab(activeSubTab = "aldeias") {
      const cfg = this.getConfig();
      if (activeSubTab === "ajustes") {
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Regras de Origem &amp; Distribuição</div>
                    <div class="th-form-grid">
                        <label class="th-field">
                            <span>Quem usar primeiro</span>
                            <select class="th-input" data-cfg="orderMode">
                                <option value="closest" ${cfg.orderMode === "closest" ? "selected" : ""}>Mais próximas primeiro</option>
                                <option value="farthest" ${cfg.orderMode === "farthest" ? "selected" : ""}>Mais distantes primeiro</option>
                            </select>
                        </label>
                        <label class="th-field">
                            <span>Distribuição</span>
                            <select class="th-input" data-cfg="distribution">
                                <option value="max" ${cfg.distribution === "max" ? "selected" : ""}>Máximo por aldeia</option>
                                <option value="fraction" ${cfg.distribution === "fraction" ? "selected" : ""}>Fracionado entre aldeias</option>
                            </select>
                        </label>
                        <label class="th-field"><span>Dividir entre (aldeias)</span><input class="th-input th-mono" type="number" min="1" max="50" data-cfg="splitBetween" value="${cfg.splitBetween}"></label>
                        <label class="th-field"><span>Reserva em casa (%)</span><input class="th-input th-mono" type="number" min="0" max="90" data-cfg="reserveHomePct" value="${cfg.reserveHomePct}"></label>
                        <label class="th-field"><span>Mínimo por tropa</span><input class="th-input th-mono" type="number" min="0" max="5000" data-cfg="minTroopThreshold" value="${cfg.minTroopThreshold}"></label>
                        <label class="th-field"><span>Espaçamento entre saídas (s)</span><input class="th-input th-mono" type="number" min="0" max="60" data-cfg="spacingSec" value="${cfg.spacingSec}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="excludeAttacked" ${cfg.excludeAttacked ? "checked" : ""}><span>Não usar aldeias sob ataque</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="excludeScheduled" ${cfg.excludeScheduled ? "checked" : ""}><span>Descontar tropas já agendadas</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="diversifyOrigins" ${cfg.diversifyOrigins ? "checked" : ""}><span>Diversificar origens para não coincidir saída</span></label>
                    </div>
                </div>
            `;
      }
      if (activeSubTab === "resultado") {
        return `
                <div class="th-panel">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                        <div class="th-panel-title" style="margin:0">Plano de Saídas (${this.plan.length})</div>
                        <div style="display:flex;gap:6px">
                            <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="generate">Gerar plano</button>
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="copy-bbcode">Copiar Pedido BB-Code</button>
                        </div>
                    </div>
                    ${this.plan.length === 0 ? `<p class="th-muted">Cola as coordenadas das tuas aldeias de defesa no passo 1 e clica em <strong>Gerar plano</strong>.</p>` : `<div class="th-table-wrap"><table class="th-table">
                            <thead><tr><th>Origem</th><th class="th-num">Campos</th><th>Unid. lenta</th><th>Saída Exata</th><th>Estado</th></tr></thead>
                            <tbody>
                                ${this.plan.map((p) => `
                                    <tr>
                                        <td class="th-mono"><strong>${escapeHtml(p.originCoord)}</strong></td>
                                        <td class="th-num th-mono">${p.distance.toFixed(1)}</td>
                                        <td>${renderUnitIcon(p.slowestUnit, 16)} ${escapeHtml(UNIT_SPECS[p.slowestUnit].short)}</td>
                                        <td class="th-mono"><strong>${ServerClock.formatMs(p.launchTs)}</strong></td>
                                        <td>${p.feasible ? `<span class="th-badge th-badge-green">Viável</span>` : `<span class="th-badge th-badge-red">Tarde demais</span>`}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                           </table></div>`}
                </div>
            `;
      }
      return `
            <div class="th-panel">
                <div class="th-panel-title">Alvo, Brecha do NT &amp; Tropas do Apoio</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Aldeia alvo</span><input class="th-input th-mono" type="text" data-cfg="targetCoord" value="${escapeHtml(cfg.targetCoord)}"></label>
                    <label class="th-field"><span>Chegada ideal (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="arrivalTime" value="${escapeHtml(cfg.arrivalTime)}"></label>
                    <label class="th-field"><span>Milissegundos (.ms)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="arrivalMs" value="${cfg.arrivalMs}"></label>
                </div>

                <div class="th-btn-row" style="margin-bottom:10px">
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="preset-std">Defesa Padrão (1500/1500/250)</button>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="preset-hc">Snipe Rápido CP (600 CP)</button>
                </div>

                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr>${SUPPORT_UNITS.map((u) => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                        <tbody><tr>${SUPPORT_UNITS.map((u) => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-sup-unit="${u}" value="${cfg.unitsPerSupport[u] ?? 0}"></td>`).join("")}</tr></tbody>
                    </table>
                </div>

                <label class="th-field" style="margin-top:12px">
                    <span>Aldeias de origem disponíveis (uma coordenada por linha ou separadas por espaço)</span>
                    <textarea class="th-textarea th-mono" rows="3" data-cfg="originCoordsText" placeholder="495|488 499|490 502|486">${escapeHtml(cfg.originCoordsText)}</textarea>
                </label>

                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="generate">Gerar Plano de Saídas</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="copy-bbcode">Copiar Pedido BB-Code</button>
                </div>
            </div>
        `;
    }
    onAction(action) {
      if (action === "generate") {
        this.generatePlan();
      } else if (action === "copy-bbcode") {
        void navigator.clipboard?.writeText(this.buildSupportBbCode());
        EventBus.emit("toast:show", { message: "Pedido de apoio BB-Code copiado!", level: "success" });
      } else if (action === "preset-std") {
        Store.setToolConfig(this.id, { unitsPerSupport: { spear: 1500, sword: 1500, heavy: 250 } });
      } else if (action === "preset-hc") {
        Store.setToolConfig(this.id, { unitsPerSupport: { spear: 0, sword: 0, archer: 0, spy: 0, heavy: 600 } });
      }
    }
    onChange(target) {
      if (target.dataset.supUnit) {
        const cfg = this.getConfig();
        const unit = target.dataset.supUnit;
        const val2 = Math.max(0, Math.floor(Number(target.value) || 0));
        Store.setToolConfig(this.id, { unitsPerSupport: { ...cfg.unitsPerSupport, [unit]: val2 } });
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS$c = {
    targetCoord: "500|500",
    sendAs: "attack",
    intervalMs: 220,
    maxDurationSec: 30,
    triggerMode: "now",
    triggerTime: "12:00:00",
    triggerMs: 0,
    stopOnSuccess: true,
    stopOnNoTroops: true,
    stopOnError: false
  };
  class BacktimeDodgeTool {
    id = "backtime-dodge";
    name = "Esquiva de BT";
    shortDesc = "Esquiva ultrarrápida contra Backtime (funciona com ou sem Assistente de Saque).";
    infoBanner = "Dispara continuamente assim que as tropas regressam à aldeia para escapar a Backtimes apertados (< 1s). Usa prioridade crítica na fila de execução.";
    category = "defesa";
    screenLabel = "Praça / Toda tela";
    targetScreen = { screen: "place" };
    accent = "#f43f5e";
    icon = ICONS.zap;
    active = false;
    armedCancel = null;
    loopTimer = null;
    startedAt = 0;
    attempts = 0;
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$c);
    }
    matchesScreen() {
      return true;
    }
    onDisable() {
      this.stopAll("Parado");
    }
    executeNow() {
      if (this.active) this.stopAll("Parado manualmente");
      else this.startOrArm();
    }
    stopAll(reason) {
      this.active = false;
      this.armedCancel?.();
      this.armedCancel = null;
      if (this.loopTimer !== null) {
        window.clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }
      this.statusText = reason;
      ToolEngine.notifyUpdate();
    }
    startOrArm() {
      const cfg = this.getConfig();
      if (!/^\d{3}\|\d{3}$/.test(cfg.targetCoord.trim())) {
        EventBus.emit("toast:show", { message: "Define uma coordenada alvo válida (ex.: 500|500).", level: "warn" });
        return;
      }
      if (cfg.triggerMode === "scheduled") {
        const ts = ServerClock.resolveTargetTimestamp(cfg.triggerTime, cfg.triggerMs, -150);
        if (!ts || ts <= ServerClock.now()) {
          EventBus.emit("toast:show", { message: "Hora de início já passou ou inválida.", level: "warn" });
          return;
        }
        this.active = true;
        this.statusText = `Armado para ${cfg.triggerTime}.${String(cfg.triggerMs).padStart(3, "0")}`;
        this.armedCancel = ServerClock.scheduleAt(ts, () => this.beginBurst());
        ToolEngine.notifyUpdate();
        return;
      }
      this.beginBurst();
    }
    beginBurst() {
      this.active = true;
      this.startedAt = Date.now();
      this.attempts = 0;
      this.statusText = "Esquiva BT em disparo...";
      ToolEngine.notifyUpdate();
      void this.stepBurst();
    }
    async stepBurst() {
      if (!this.active) return;
      const cfg = this.getConfig();
      const elapsedSec = (Date.now() - this.startedAt) / 1e3;
      if (elapsedSec >= cfg.maxDurationSec) {
        this.stopAll(`Tempo máximo (${cfg.maxDurationSec}s) atingido após ${this.attempts} tentativa(s).`);
        return;
      }
      this.attempts++;
      const home = await PlaceDispatcher.fetchHomeUnits();
      const total = Object.values(home).reduce((s, n) => s + (n ?? 0), 0);
      if (total > 0) {
        const res = await PlaceDispatcher.sendCommand(cfg.targetCoord.trim(), home, {
          commandType: cfg.sendAs,
          critical: true
        });
        if (res.ok) {
          ActivityLog.add(this.id, this.name, `Esquiva BT concluída! ${total} tropas enviadas para ${cfg.targetCoord}.`, "success");
          EventBus.emit("toast:show", { message: `Esquiva BT enviada (${total} tropas)!`, level: "success" });
          if (cfg.stopOnSuccess) {
            this.stopAll(`Concluído! ${total} tropas salvas.`);
            return;
          }
        } else if (cfg.stopOnError) {
          this.stopAll(`Erro: ${res.error ?? "falha no envio"}`);
          return;
        }
      } else if (cfg.stopOnNoTroops && this.attempts > 3) {
        this.stopAll("Sem tropas em casa — parado.");
        return;
      }
      if (this.active) {
        this.loopTimer = window.setTimeout(() => void this.stepBurst(), Math.max(150, cfg.intervalMs));
      }
    }
    getRuntimeInfo() {
      return {
        running: this.active,
        statusText: this.statusText,
        alert: this.active,
        canExecuteNow: true,
        priority: this.active ? "critical" : "normal"
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Configuração de Esquiva de Backtime</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Alvo de fuga (bárbara / coord)</span><input class="th-input th-mono" type="text" data-cfg="targetCoord" value="${escapeHtml(cfg.targetCoord)}" placeholder="500|500"></label>
                    <label class="th-field"><span>Enviar como</span>
                        <select class="th-input" data-cfg="sendAs">
                            <option value="attack" ${cfg.sendAs === "attack" ? "selected" : ""}>Ataque (mais rápido em bárbara)</option>
                            <option value="support" ${cfg.sendAs === "support" ? "selected" : ""}>Apoio (aldeia segura)</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Quando iniciar</span>
                        <select class="th-input" data-cfg="triggerMode">
                            <option value="now" ${cfg.triggerMode === "now" ? "selected" : ""}>Agora (imediato)</option>
                            <option value="scheduled" ${cfg.triggerMode === "scheduled" ? "selected" : ""}>No horário de retorno</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Intervalo tentativas (ms)</span><input class="th-input th-mono" type="number" min="150" max="2000" data-cfg="intervalMs" value="${cfg.intervalMs}"></label>
                    <label class="th-field"><span>Duração máxima (segundos)</span><input class="th-input th-mono" type="number" min="5" max="120" data-cfg="maxDurationSec" value="${cfg.maxDurationSec}"></label>
                    ${cfg.triggerMode === "scheduled" ? `
                        <label class="th-field"><span>Hora de retorno (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="triggerTime" value="${escapeHtml(cfg.triggerTime)}"></label>
                    ` : `<div></div>`}
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="stopOnSuccess" ${cfg.stopOnSuccess ? "checked" : ""}><span>Parar assim que conseguir enviar</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="stopOnNoTroops" ${cfg.stopOnNoTroops ? "checked" : ""}><span>Parar se continuar sem tropas após 3 tentativas</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="stopOnError" ${cfg.stopOnError ? "checked" : ""}><span>Parar imediatamente em erro</span></label>
                </div>
                <div class="th-btn-row">
                    ${this.active ? `<button type="button" class="th-btn th-btn-danger" data-tool-action="stop">Parar Esquiva BT</button>` : `<button type="button" class="th-btn th-btn-primary" data-tool-action="start">${ICONS.zap} ${cfg.triggerMode === "scheduled" ? "Armar Esquiva BT" : "Iniciar Esquiva Agora"}</button>`}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }
    onAction(action) {
      if (action === "start") this.startOrArm();
      else if (action === "stop") this.stopAll("Parado manualmente");
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const CALL_UNITS = ["spear", "sword", "archer", "spy", "heavy"];
  const DEFAULTS$b = {
    maxDistance: 40,
    maxTravelHours: 12,
    distribution: "max",
    subtractIncoming: true,
    enabledUnits: ["spear", "sword", "heavy"],
    totals: { spear: 1e4, sword: 1e4, heavy: 1500 },
    minPerVillage: { spear: 200, sword: 200, heavy: 50 },
    maxPerVillage: { spear: 0, sword: 0, heavy: 0 },
    presets: [
      { name: "Full Blindagem (10k/10k/1.5k)", totals: { spear: 1e4, sword: 1e4, heavy: 1500 }, minPerVillage: { spear: 200, sword: 200, heavy: 50 }, maxPerVillage: {} },
      { name: "Reforço Rápido CP (2k)", totals: { heavy: 2e3 }, minPerVillage: { heavy: 50 }, maxPerVillage: {} }
    ]
  };
  class MassSupportRulesTool {
    id = "mass-support-rules";
    name = "Apoio em Massa por Regras";
    shortDesc = "Preenche automaticamente a tabela de apoio em massa por metas, distância e distribuição.";
    infoBanner = "Abre Praça de Reuniões > Enviar apoio em massa e clica em 'Preencher tabela do jogo' para distribuir exatamente as tropas necessárias pelas aldeias elegíveis.";
    category = "defesa";
    screenLabel = "Praça > Apoio em massa";
    targetScreen = { screen: "place", mode: "call" };
    accent = "#10b981";
    icon = ICONS.users;
    running = false;
    lastSummary = "";
    getConfig() {
      const cfg = Store.getToolConfig(this.id, DEFAULTS$b);
      return {
        ...DEFAULTS$b,
        ...cfg,
        enabledUnits: Array.isArray(cfg.enabledUnits) ? cfg.enabledUnits : DEFAULTS$b.enabledUnits,
        totals: { ...DEFAULTS$b.totals, ...cfg.totals ?? {} },
        minPerVillage: { ...DEFAULTS$b.minPerVillage, ...cfg.minPerVillage ?? {} },
        maxPerVillage: { ...DEFAULTS$b.maxPerVillage, ...cfg.maxPerVillage ?? {} },
        presets: Array.isArray(cfg.presets) ? cfg.presets : DEFAULTS$b.presets
      };
    }
    matchesScreen(screen, mode) {
      return screen === "place" && mode === "call";
    }
    onEnable() {
      this.running = true;
    }
    onDisable() {
      this.running = false;
    }
    executeNow() {
      this.fillGameCallTable();
    }
    fillGameCallTable() {
      const table = document.querySelector("#village_troup_list");
      if (!table) {
        this.lastSummary = "Abre Praça de Reuniões > Enviar apoio em massa primeiro.";
        EventBus.emit("toast:show", { message: this.lastSummary, level: "warn" });
        return;
      }
      const cfg = this.getConfig();
      const rows = Array.from(table.querySelectorAll("tbody tr"));
      const remaining = {};
      for (const u of cfg.enabledUnits) {
        remaining[u] = Math.max(0, Math.floor(cfg.totals[u] ?? 0));
      }
      const eligibleRows = rows.filter((row) => {
        const distCell = row.querySelector("td:nth-child(2)");
        const dist = parseFloat((distCell?.textContent ?? "0").replace(",", "."));
        return !Number.isFinite(dist) || cfg.maxDistance <= 0 || dist <= cfg.maxDistance;
      });
      let selectedVillages = 0;
      const divisor = cfg.distribution === "fraction" ? Math.max(1, eligibleRows.length) : 1;
      for (const row of eligibleRows) {
        const chk = row.querySelector("input[type='checkbox']");
        if (chk && !chk.checked) chk.click();
        let rowUsed = false;
        for (const u of CALL_UNITS) {
          const inp = row.querySelector(`input[name$='[${u}]'], input.call-unit-box-${u}`);
          if (!inp) continue;
          if (!cfg.enabledUnits.includes(u) || (remaining[u] ?? 0) <= 0) {
            inp.value = "0";
            continue;
          }
          const avail = Math.max(0, Number(inp.dataset.allCount ?? inp.value) || 0);
          const minKeep = Math.max(0, Math.floor(cfg.minPerVillage[u] ?? 0));
          const maxCap = Math.max(0, Math.floor(cfg.maxPerVillage[u] ?? 0));
          if (avail < minKeep) {
            inp.value = "0";
            continue;
          }
          const share = cfg.distribution === "fraction" ? Math.ceil((cfg.totals[u] ?? 0) / divisor) : remaining[u];
          let send = Math.min(avail, remaining[u], share);
          if (maxCap > 0) send = Math.min(send, maxCap);
          inp.value = String(Math.max(0, send));
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          remaining[u] = Math.max(0, remaining[u] - send);
          if (send > 0) rowUsed = true;
        }
        if (rowUsed) selectedVillages++;
        else if (chk && chk.checked) chk.click();
      }
      this.lastSummary = `Tabela preenchida com ${selectedVillages} aldeia(s)! Revê e clica em 'Pedir' no jogo.`;
      ActivityLog.add(this.id, this.name, this.lastSummary, "success");
      EventBus.emit("toast:show", { message: this.lastSummary, level: "success" });
    }
    getRuntimeInfo() {
      return {
        running: this.running,
        statusText: this.lastSummary || (this.running ? "Pronto na tela Apoio em massa" : "Desligado"),
        canExecuteNow: true
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Modelos Rápidos &amp; Limites</div>
                <div class="th-chips" style="margin-bottom:12px">
                    ${cfg.presets.map((p, idx) => `
                        <button type="button" class="th-chip" data-tool-action="apply-preset" data-idx="${idx}">${escapeHtml(p.name)}</button>
                    `).join("")}
                </div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Distância máxima (campos)</span><input class="th-input th-mono" type="number" min="0" max="200" data-cfg="maxDistance" value="${cfg.maxDistance}"></label>
                    <label class="th-field"><span>Viagem máxima (horas)</span><input class="th-input th-mono" type="number" min="1" max="120" data-cfg="maxTravelHours" value="${cfg.maxTravelHours}"></label>
                    <label class="th-field"><span>Distribuição</span>
                        <select class="th-input" data-cfg="distribution">
                            <option value="max" ${cfg.distribution === "max" ? "selected" : ""}>Máximo disponível</option>
                            <option value="fraction" ${cfg.distribution === "fraction" ? "selected" : ""}>Fracionar por todas</option>
                        </select>
                    </label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="subtractIncoming" ${cfg.subtractIncoming ? "checked" : ""}><span>Somar o que já está a chegar antes de pedir</span></label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Matriz de Tropas a Pedir</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead>
                            <tr>
                                <th>Regra</th>
                                ${CALL_UNITS.map((u) => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Usar</strong></td>
                                ${CALL_UNITS.map((u) => `<td class="th-center"><input type="checkbox" data-use-unit="${u}" ${cfg.enabledUnits.includes(u) ? "checked" : ""}></td>`).join("")}
                            </tr>
                            <tr>
                                <td>Total a pedir</td>
                                ${CALL_UNITS.map((u) => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-mat="totals" data-unit="${u}" value="${cfg.totals[u] ?? 0}"></td>`).join("")}
                            </tr>
                            <tr>
                                <td>Mínimo na aldeia</td>
                                ${CALL_UNITS.map((u) => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-mat="minPerVillage" data-unit="${u}" value="${cfg.minPerVillage[u] ?? 0}"></td>`).join("")}
                            </tr>
                            <tr>
                                <td>Máximo por aldeia (0 = livre)</td>
                                ${CALL_UNITS.map((u) => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-mat="maxPerVillage" data-unit="${u}" value="${cfg.maxPerVillage[u] ?? 0}"></td>`).join("")}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="fill-table">${ICONS.play} Preencher tabela do jogo</button>
                </div>
                ${this.lastSummary ? `<p class="th-status-msg">${escapeHtml(this.lastSummary)}</p>` : ""}
            </div>
        `;
    }
    onAction(action, target) {
      if (action === "fill-table") {
        this.fillGameCallTable();
      } else if (action === "apply-preset") {
        const idx = Number(target.dataset.idx);
        const preset = this.getConfig().presets[idx];
        if (!preset) return;
        const enabled = CALL_UNITS.filter((u) => (preset.totals[u] ?? 0) > 0);
        Store.setToolConfig(this.id, {
          enabledUnits: enabled,
          totals: preset.totals,
          minPerVillage: preset.minPerVillage,
          maxPerVillage: preset.maxPerVillage
        });
        EventBus.emit("toast:show", { message: `Modelo "${preset.name}" aplicado!`, level: "success" });
      }
    }
    onChange(target) {
      const cfg = this.getConfig();
      if (target.dataset.useUnit && target instanceof HTMLInputElement) {
        const u = target.dataset.useUnit;
        const set = new Set(cfg.enabledUnits);
        if (target.checked) set.add(u);
        else set.delete(u);
        Store.setToolConfig(this.id, { enabledUnits: Array.from(set) });
        return;
      }
      if (target.dataset.mat && target.dataset.unit) {
        const mat = target.dataset.mat;
        const u = target.dataset.unit;
        const val2 = Math.max(0, Math.floor(Number(target.value) || 0));
        Store.setToolConfig(this.id, { [mat]: { ...cfg[mat], [u]: val2 } });
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULT_RULES = [
    { id: "r1", label: "Ofensiva completa", coordsCsv: "", color: "#f43f5e", enabled: true },
    { id: "r2", label: "Aldeias de Defesa", coordsCsv: "", color: "#2dd4bf", enabled: true },
    { id: "r3", label: "Cunhar Nobres", coordsCsv: "", color: "#e5a93b", enabled: true }
  ];
  const DEFAULTS$a = {
    highlightUnderAttack: true,
    dimOtherMinimap: true,
    dimMode: "darken",
    dimIntensityPct: 55,
    paintBigMap: true,
    showTowerRadius: false,
    towerLevel: 10,
    rules: DEFAULT_RULES
  };
  const WATCHTOWER_RADIUS = {
    1: 1.1,
    2: 1.3,
    3: 1.5,
    4: 1.7,
    5: 2,
    6: 2.3,
    7: 2.6,
    8: 3,
    9: 3.4,
    10: 3.9,
    11: 4.4,
    12: 5.1,
    13: 5.8,
    14: 6.7,
    15: 7.6,
    16: 8.7,
    17: 10,
    18: 11.5,
    19: 13.1,
    20: 15
  };
  class MapVisualsTool {
    id = "map-visuals";
    name = "Cores & Radar no Mapa";
    shortDesc = "Destaca aldeias sob ataque, aplica filtros no minimapa, cores por grupo e raios de Torre.";
    infoBanner = "Personaliza visualmente o Mapa e o Minimapa: esbate o ruído visual, destaca ataques ativos e organiza grupos estratégicos por cor.";
    category = "defesa";
    screenLabel = "Mapa";
    targetScreen = { screen: "map" };
    accent = "#38bdf8";
    icon = ICONS.map;
    running = false;
    getConfig() {
      const raw = Store.getToolConfig(this.id, DEFAULTS$a);
      return {
        ...DEFAULTS$a,
        ...raw,
        rules: Array.isArray(raw.rules) && raw.rules.length > 0 ? raw.rules : DEFAULT_RULES
      };
    }
    matchesScreen(screen) {
      return screen === "map";
    }
    getSubTabs() {
      return [
        { id: "cores", label: "Cores & Minimapa", icon: ICONS.palette },
        { id: "torres", label: "Igrejas & Torres", icon: ICONS.compass }
      ];
    }
    onEnable() {
      this.running = true;
      this.applyMapStyling();
    }
    onDisable() {
      this.running = false;
      this.clearMapStyling();
    }
    inPageMount() {
      this.applyMapStyling();
    }
    inPageUnmount() {
      this.clearMapStyling();
    }
    onTick() {
      if (!this.running) return;
      this.applyMapStyling();
    }
    applyMapStyling() {
      const cfg = this.getConfig();
      const minimap = document.getElementById("minimap");
      if (minimap) {
        if (cfg.dimOtherMinimap) {
          const factor = Math.max(0.15, Math.min(1, 1 - cfg.dimIntensityPct / 100 * 0.75));
          if (cfg.dimMode === "grayscale") {
            minimap.style.filter = `grayscale(${cfg.dimIntensityPct}%)`;
          } else if (cfg.dimMode === "fade") {
            minimap.style.filter = `contrast(${Math.round(factor * 100)}%) opacity(${Math.round(factor * 100)}%)`;
          } else {
            minimap.style.filter = `brightness(${Math.round(factor * 100)}%)`;
          }
        } else {
          minimap.style.filter = "";
        }
      }
      if (cfg.highlightUnderAttack) {
        document.querySelectorAll("#map img[src*='attack']").forEach((img) => {
          img.style.filter = "drop-shadow(0 0 5px #f43f5e) brightness(1.25)";
        });
      }
    }
    clearMapStyling() {
      const minimap = document.getElementById("minimap");
      if (minimap) minimap.style.filter = "";
      document.querySelectorAll("#map img[src*='attack']").forEach((img) => {
        img.style.filter = "";
      });
    }
    getRuntimeInfo() {
      return {
        running: this.running,
        statusText: this.running ? "Filtros ativos no Mapa" : "Desligado"
      };
    }
    renderTab(activeSubTab = "cores") {
      const cfg = this.getConfig();
      if (activeSubTab === "torres") {
        const radius = WATCHTOWER_RADIUS[cfg.towerLevel] ?? 3.9;
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Referência de Alcance — Torre de Vigia &amp; Igreja</div>
                    <div class="th-kpi-row">
                        <div class="th-mini-stat"><span class="th-mini-label">Torre Nível ${cfg.towerLevel}</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${radius.toFixed(1)} campos</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Igreja Nível 1 / 2 / 3</span><strong class="th-mini-val th-mono">4 / 6 / 8 campos</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Primeira Igreja</span><strong class="th-mini-val th-mono">6 campos</strong></div>
                    </div>
                    <label class="th-field">
                        <span>Simular nível da Torre de Vigia (Nível ${cfg.towerLevel} → ${radius.toFixed(1)} campos)</span>
                        <input class="th-input" type="range" min="1" max="20" data-cfg="towerLevel" value="${cfg.towerLevel}">
                    </label>
                    <p class="th-help" style="margin-top:10px">Usa esta referência para planear onde posicionar Torres na fronteira de modo a cobrir ataques com 10–15 campos de antecedência.</p>
                </div>
            `;
      }
      return `
            <div class="th-panel">
                <div class="th-panel-title">Minimapa &amp; Destaque de Ataques</div>
                <div class="th-check-row" style="margin-top:0;margin-bottom:12px">
                    <label class="th-check"><input type="checkbox" data-cfg="highlightUnderAttack" ${cfg.highlightUnderAttack ? "checked" : ""}><span>Destacar aldeias sob ataque no mapa grande (glow carmesim)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="dimOtherMinimap" ${cfg.dimOtherMinimap ? "checked" : ""}><span>Atenuar outras aldeias no minimapa</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="paintBigMap" ${cfg.paintBigMap ? "checked" : ""}><span>Aplicar realce também no mapa grande</span></label>
                </div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Modo de atenuação do minimapa</span>
                        <select class="th-input" data-cfg="dimMode">
                            <option value="darken" ${cfg.dimMode === "darken" ? "selected" : ""}>Escurecer</option>
                            <option value="fade" ${cfg.dimMode === "fade" ? "selected" : ""}>Desbotar</option>
                            <option value="grayscale" ${cfg.dimMode === "grayscale" ? "selected" : ""}>Escala de Cinza</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Intensidade (${cfg.dimIntensityPct}%)</span>
                        <input class="th-input" type="range" min="10" max="90" step="5" data-cfg="dimIntensityPct" value="${cfg.dimIntensityPct}">
                    </label>
                </div>
            </div>

            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">Grupos de Cores Estratégicas (${cfg.rules.length})</div>
                    <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="add-rule">+ Novo grupo</button>
                </div>
                ${cfg.rules.map((r, i) => `
                    <div class="th-tool-row" style="border:1px solid var(--th-border);border-radius:10px;margin-bottom:7px;background:rgba(5,7,12,0.45)">
                        <input type="color" data-rule-color="${i}" value="${escapeHtml(r.color)}" style="width:28px;height:28px;border:none;background:transparent;cursor:pointer">
                        <input class="th-input" style="max-width:170px" type="text" data-rule-label="${i}" value="${escapeHtml(r.label)}" placeholder="Nome do grupo">
                        <input class="th-input th-mono" type="text" data-rule-coords="${i}" value="${escapeHtml(r.coordsCsv)}" placeholder="Coordenadas (ex.: 498|485 501|489)">
                        <label class="th-switch"><input type="checkbox" data-rule-enabled="${i}" ${r.enabled ? "checked" : ""}><span class="th-slider"></span></label>
                        <button type="button" class="th-icon-btn" data-tool-action="del-rule" data-idx="${i}">${ICONS.close}</button>
                    </div>
                `).join("")}
            </div>
        `;
    }
    onAction(action, target) {
      const cfg = this.getConfig();
      if (action === "add-rule") {
        const next = {
          id: `r_${Date.now().toString(36)}`,
          label: `Grupo ${cfg.rules.length + 1}`,
          coordsCsv: "",
          color: "#10b981",
          enabled: true
        };
        Store.setToolConfig(this.id, { rules: [...cfg.rules, next] });
      } else if (action === "del-rule") {
        const idx = Number(target.dataset.idx);
        if (Number.isInteger(idx)) {
          Store.setToolConfig(this.id, { rules: cfg.rules.filter((_, i) => i !== idx) });
          EventBus.emit("toast:show", { message: "Grupo removido.", level: "info" });
        }
      }
    }
    onChange(target) {
      const cfg = this.getConfig();
      if (target.dataset.ruleColor !== void 0) {
        const idx = Number(target.dataset.ruleColor);
        const rules = cfg.rules.map((r, i) => i === idx ? { ...r, color: target.value } : r);
        Store.setToolConfig(this.id, { rules });
        return;
      }
      if (target.dataset.ruleLabel !== void 0) {
        const idx = Number(target.dataset.ruleLabel);
        const rules = cfg.rules.map((r, i) => i === idx ? { ...r, label: target.value } : r);
        Store.setToolConfig(this.id, { rules });
        return;
      }
      if (target.dataset.ruleCoords !== void 0) {
        const idx = Number(target.dataset.ruleCoords);
        const rules = cfg.rules.map((r, i) => i === idx ? { ...r, coordsCsv: target.value } : r);
        Store.setToolConfig(this.id, { rules });
        return;
      }
      if (target.dataset.ruleEnabled !== void 0 && target instanceof HTMLInputElement) {
        const idx = Number(target.dataset.ruleEnabled);
        const rules = cfg.rules.map((r, i) => i === idx ? { ...r, enabled: target.checked } : r);
        Store.setToolConfig(this.id, { rules });
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : key === "dimIntensityPct" || key === "towerLevel" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
      if (this.running) this.applyMapStyling();
    }
  }
  const DEFAULTS$9 = {
    antiCaptchaPause: true,
    discordEnabled: false,
    discordWebhook: "",
    notifyNewIncomings: true,
    notifyTaggedIncomings: true,
    soundAlert: true,
    soundType: "siren_soft",
    soundVolume: 80,
    alarmMinAttacks: 1
  };
  class SecurityAlertsTool {
    id = "security-alerts";
    name = "Notificações & Segurança";
    shortDesc = "Escudo Anti-Captcha com aviso imediato no Discord, som e monitor de ataques.";
    category = "defesa";
    screenLabel = "Toda tela";
    accent = "#ef4444";
    icon = ICONS.bell;
    running = false;
    lastIncomings = -1;
    sentLabels = /* @__PURE__ */ new Set();
    audioCtx = null;
    unsubCaptcha = null;
    testStatus = "";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$9);
    }
    matchesScreen() {
      return true;
    }
    onEnable() {
      this.running = true;
      this.lastIncomings = GameData.incomings;
      this.unsubCaptcha?.();
      this.unsubCaptcha = EventBus.on("captcha:detected", ({ reason }) => {
        const cfg = this.getConfig();
        if (cfg.soundAlert) this.playBeep(660, 0.3);
        if (cfg.discordEnabled) {
          void this.sendDiscord(`⚠️ Proteção anti-bot / Captcha detetado (${reason}). Todas as tarefas foram pausadas!`, "CAPTCHA");
        }
      });
    }
    onDisable() {
      this.running = false;
      this.unsubCaptcha?.();
      this.unsubCaptcha = null;
    }
    onTick() {
      if (!this.running) return;
      const cfg = this.getConfig();
      const currentIncomings = GameData.incomings;
      if (this.lastIncomings >= 0 && currentIncomings > this.lastIncomings && cfg.notifyNewIncomings) {
        const diff = currentIncomings - this.lastIncomings;
        const msg = `Novo(s) ${diff} ataque(s) a chegar! Total atual: ${currentIncomings}.`;
        ActivityLog.add(this.id, this.name, msg, "warn");
        EventBus.emit("attack:incoming", { count: currentIncomings, delta: diff, timestamp: Date.now() });
        if (cfg.soundAlert && currentIncomings >= Math.max(1, cfg.alarmMinAttacks || 1)) {
          this.playConfiguredAlarm();
        }
        if (cfg.discordEnabled) void this.sendDiscord(msg, "ATAQUE");
        ToolEngine.notifyUpdate();
      }
      this.lastIncomings = currentIncomings;
      const { mode } = getCurrentScreenInfo();
      if (cfg.notifyTaggedIncomings && cfg.discordEnabled && mode === "incomings") {
        this.scanTaggedIncomings();
      }
    }
    scanTaggedIncomings() {
      const rows = document.querySelectorAll("#incomings_table tr.nowrap, .command-row");
      rows.forEach((row) => {
        const label = row.querySelector(".quickedit-label")?.textContent?.trim();
        if (!label || label === "Ataque" || label === "Attack") return;
        const id = row.getAttribute("data-command-id") || row.querySelector("input[id^='select_']")?.id.replace("select_", "");
        if (!id) return;
        const cacheKey = `${id}:${label}`;
        if (this.sentLabels.has(cacheKey)) return;
        this.sentLabels.add(cacheKey);
        if (this.sentLabels.size > 300) {
          const first = this.sentLabels.values().next().value;
          if (first) this.sentLabels.delete(first);
        }
        void this.sendDiscord(label, "ETIQUETA");
      });
    }
    playConfiguredAlarm() {
      const cfg = this.getConfig();
      const vol = Math.max(0.02, Math.min(0.4, cfg.soundVolume / 100 * 0.28));
      if (cfg.soundType === "clock") {
        this.playBeep(760, 0.12, vol);
        window.setTimeout(() => this.playBeep(980, 0.14, vol), 180);
      } else if (cfg.soundType === "siren_high") {
        this.playBeep(1120, 0.22, vol);
        window.setTimeout(() => this.playBeep(860, 0.22, vol), 240);
        window.setTimeout(() => this.playBeep(1180, 0.26, vol), 480);
      } else {
        this.playBeep(620, 0.18, vol);
        window.setTimeout(() => this.playBeep(880, 0.24, vol), 200);
      }
    }
    playBeep(freq = 880, durationSec = 0.18, volume = 0.08) {
      try {
        if (!this.audioCtx || this.audioCtx.state === "closed") {
          this.audioCtx = new AudioContext();
        }
        if (this.audioCtx.state === "suspended") {
          void this.audioCtx.resume();
        }
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.value = volume;
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + durationSec);
      } catch {
      }
    }
    async sendDiscord(message, tag) {
      const cfg = this.getConfig();
      const url = String(cfg.discordWebhook || "").trim();
      if (!url.startsWith("https://discord.com/api/webhooks/")) return false;
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: `🚨 **${tag} [${GameData.playerName || "Jogador"} · ${GameData.world}]**
${message}`
          })
        });
        return res.ok;
      } catch {
        return false;
      }
    }
    getRuntimeInfo() {
      const inc = GameData.incomings;
      return {
        running: this.running,
        statusText: CaptchaGuard.isDetected() ? "CAPTCHA DETETADO!" : inc > 0 ? `${inc} ataque(s) a chegar` : "A vigiar",
        badge: inc > 0 ? inc : void 0,
        alert: inc > 0 || CaptchaGuard.isDetected()
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      const inc = GameData.incomings;
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Ataques a chegar</span>
                    <strong class="th-mini-val ${inc > 0 ? "th-text-red" : ""}">${inc}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Escudo Captcha</span>
                    <strong class="th-mini-val ${CaptchaGuard.isDetected() ? "th-text-red" : "th-text-green"}">${CaptchaGuard.isDetected() ? "ALERTA" : "Ativo"}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Proteção & Alertas</div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="antiCaptchaPause" ${cfg.antiCaptchaPause ? "checked" : ""}>
                        <span>Pausar fila global e avisar Discord imediatamente se surgir Captcha</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="notifyNewIncomings" ${cfg.notifyNewIncomings ? "checked" : ""}>
                        <span>Alertar quando aumentarem os ataques a chegar</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="soundAlert" ${cfg.soundAlert ? "checked" : ""}>
                        <span>Alerta sonoro (AudioContext reutilizável sem leaks)</span>
                    </label>
                </div>
                <div class="th-form-grid th-grid-3" style="margin-top:12px">
                    <label class="th-field">
                        <span>Som do alarme</span>
                        <select class="th-input" data-cfg="soundType">
                            <option value="clock" ${cfg.soundType === "clock" ? "selected" : ""}>Relógio (duplo toque)</option>
                            <option value="siren_soft" ${cfg.soundType === "siren_soft" ? "selected" : ""}>Sirene progressiva</option>
                            <option value="siren_high" ${cfg.soundType === "siren_high" ? "selected" : ""}>Sirene alta (3 pulsos)</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Volume (${cfg.soundVolume}%)</span>
                        <input class="th-input" type="range" min="10" max="100" step="10" data-cfg="soundVolume" value="${cfg.soundVolume}">
                    </label>
                    <label class="th-field">
                        <span>Tocar a partir de (ataques)</span>
                        <select class="th-input" data-cfg="alarmMinAttacks">
                            <option value="1" ${cfg.alarmMinAttacks === 1 ? "selected" : ""}>Cada ataque (1+)</option>
                            <option value="3" ${cfg.alarmMinAttacks === 3 ? "selected" : ""}>3 ou mais</option>
                            <option value="5" ${cfg.alarmMinAttacks === 5 ? "selected" : ""}>5 ou mais</option>
                            <option value="10" ${cfg.alarmMinAttacks === 10 ? "selected" : ""}>10 ou mais</option>
                        </select>
                    </label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Integração Discord (Webhook)</div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="discordEnabled" ${cfg.discordEnabled ? "checked" : ""}>
                        <span>Ativar envio de alertas para o Discord</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="notifyTaggedIncomings" ${cfg.notifyTaggedIncomings ? "checked" : ""}>
                        <span>Enviar etiquetas de ataques em Visão Geral &gt; Chegando</span>
                    </label>
                </div>
                <label class="th-field" style="margin-top:10px">
                    <span>URL do Webhook Discord</span>
                    <input class="th-input" type="password" data-cfg="discordWebhook" value="${escapeHtml(cfg.discordWebhook)}" placeholder="https://discord.com/api/webhooks/...">
                </label>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="test-discord">Testar Webhook</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="test-sound">Testar Som</button>
                </div>
                ${this.testStatus ? `<p class="th-status-msg">${escapeHtml(this.testStatus)}</p>` : ""}
            </div>
        `;
    }
    async onAction(action) {
      if (action === "test-sound") {
        this.playConfiguredAlarm();
        this.testStatus = "Som de alerta reproduzido.";
      } else if (action === "test-discord") {
        const ok = await this.sendDiscord("Teste de ligação do Tribos Hub concluído com sucesso.", "TESTE");
        this.testStatus = ok ? "Mensagem enviada para o Discord!" : "Falha ao enviar — verifica o URL do Webhook.";
        ActivityLog.add(this.id, this.name, this.testStatus, ok ? "success" : "error");
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : key === "soundVolume" || key === "alarmMinAttacks" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const CATAPULT_TARGETS = [
    ["", "Padrão (Muralha)"],
    ["wall", "Muralha"],
    ["place", "Praça de Reuniões"],
    ["farm", "Quinta"],
    ["main", "Edifício Principal"],
    ["smith", "Ferreiro"],
    ["snob", "Academia"],
    ["storage", "Armazém"],
    ["barracks", "Quartel"],
    ["stable", "Estábulo"]
  ];
  const DEFAULTS$8 = {
    commandType: "attack",
    triggerMode: "arrival",
    targetTime: "12:00:00",
    targetMs: 100,
    offsetMs: 0,
    catapultTarget: "",
    reserveWhenArmed: true,
    opScenario: "full_op",
    opTargetCoord: "505|485",
    opArrivalTime: "08:00:00",
    opArrivalMs: 100,
    opClearOrigins: "",
    opNobleOrigin: "",
    opSupportOrigins: "",
    opGapMs: 100,
    opCatapultTarget: "wall",
    bvTargetCoord: "500|500",
    bvTimes: 3,
    bvSendAs: "attack",
    btOriginCoord: "",
    btEnemyCoord: "",
    btEnemyImpactHms: "14:00:00",
    btEnemyUnit: "axe",
    btMyUnit: "light",
    btBufferMs: 200
  };
  class PrecisionSchedulerTool {
    id = "precision-scheduler";
    name = "Agendador & OP Builder";
    shortDesc = "Disparo ao milissegundo, construtor de OPs multi-onda (5 cenários), alvo de catapulta e Backtime.";
    infoBanner = "Dispara na confirmação da Praça ao milissegundo exato, escolhe o alvo da Catapulta automaticamente e planeia Operações completas (Limpeza + NT + Anti-snipe + Apoio pós-nobre).";
    category = "ataque";
    screenLabel = "Praça > Confirmar / Toda tela";
    targetScreen = { screen: "place" };
    accent = "#f43f5e";
    icon = ICONS.clock;
    armed = false;
    cancelFn = null;
    armedLaunchTs = null;
    reservationId = null;
    opWaves = [];
    bvRemaining = 0;
    bvTimer = null;
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$8);
    }
    matchesScreen() {
      return true;
    }
    getSubTabs() {
      return [
        { id: "agendar", label: "Agendar Disparo", icon: ICONS.clock },
        { id: "op", label: "OP Builder", icon: ICONS.swords, badge: this.opWaves.length || void 0 },
        { id: "batevolta", label: "Bate-e-Volta", icon: ICONS.refresh, badge: this.bvRemaining || void 0 },
        { id: "backtime", label: "Calc. Backtime", icon: ICONS.target }
      ];
    }
    onDisable() {
      this.disarm();
      this.stopBateVolta();
    }
    releaseReservation() {
      if (this.reservationId) {
        TroopReservationLedger.release(this.reservationId);
        this.reservationId = null;
      }
    }
    disarm() {
      this.cancelFn?.();
      this.cancelFn = null;
      this.armed = false;
      this.armedLaunchTs = null;
      this.releaseReservation();
      this.statusText = "Desarmado";
      ToolEngine.notifyUpdate();
    }
    applyCatapultTargetOnConfirm(building) {
      if (!building) return;
      const sel = document.querySelector("select[name='building']");
      if (sel && Array.from(sel.options).some((o) => o.value === building)) {
        sel.value = building;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    arm() {
      const submitBtn = GameSelectors.getConfirmSubmitBtn();
      if (!submitBtn) {
        this.statusText = "Abre a página de confirmação de ataque/apoio primeiro.";
        EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
        return;
      }
      const cfg = this.getConfig();
      const now = ServerClock.now();
      let launchTs = null;
      if (cfg.triggerMode === "send") {
        launchTs = ServerClock.resolveTargetTimestamp(cfg.targetTime, cfg.targetMs, cfg.offsetMs, now);
      } else {
        const arrivalTs = ServerClock.resolveTargetTimestamp(cfg.targetTime, cfg.targetMs, cfg.offsetMs, now);
        const marchSec = GameSelectors.readMarchDurationSec();
        if (arrivalTs === null) {
          this.statusText = "Hora alvo inválida (usa HH:MM:SS).";
          return;
        }
        if (marchSec !== null) {
          launchTs = arrivalTs - marchSec * 1e3;
        } else {
          const curArr = GameSelectors.readArrivalClockHms();
          const curArrTs = curArr ? ServerClock.resolveTargetTimestamp(curArr, 0, 0, now) : null;
          if (!curArrTs) {
            this.statusText = "Não foi possível ler a duração de marcha na página.";
            return;
          }
          launchTs = now + (arrivalTs - curArrTs);
        }
      }
      if (launchTs === null || launchTs <= now + 50) {
        this.statusText = "A hora calculada de envio já passou!";
        EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
        return;
      }
      this.disarm();
      this.armed = true;
      this.armedLaunchTs = launchTs;
      if (cfg.reserveWhenArmed && GameData.villageId) {
        this.reservationId = TroopReservationLedger.reserve({
          villageId: GameData.villageId,
          source: "scheduler",
          label: `${cfg.commandType.toUpperCase()} às ${ServerClock.formatMs(launchTs).slice(0, 8)}`,
          units: PlaceDispatcher.readHomeUnitsFromDom(document),
          expiresAt: launchTs + 3e4
        });
      }
      this.statusText = `Armado (${cfg.commandType.toUpperCase()}): envio às ${ServerClock.formatMs(launchTs)}`;
      ActivityLog.add(this.id, this.name, this.statusText, "success");
      this.cancelFn = ServerClock.scheduleAt(launchTs, () => {
        this.applyCatapultTargetOnConfirm(cfg.catapultTarget);
        GameSelectors.getConfirmSubmitBtn()?.click();
        this.releaseReservation();
        this.armed = false;
        this.armedLaunchTs = null;
        this.statusText = `Disparado às ${ServerClock.formatMs()}`;
        ActivityLog.add(this.id, this.name, this.statusText, "success");
        EventBus.emit("toast:show", { message: this.statusText, level: "success" });
        ToolEngine.notifyUpdate();
      });
      ToolEngine.notifyUpdate();
    }
    buildOpPlan() {
      const cfg = this.getConfig();
      const target = cfg.opTargetCoord.trim();
      if (!/^\d{3}\|\d{3}$/.test(target)) {
        EventBus.emit("toast:show", { message: "Define uma coordenada alvo válida (XXX|YYY).", level: "warn" });
        return;
      }
      const baseTs = ServerClock.resolveTargetTimestamp(cfg.opArrivalTime, cfg.opArrivalMs, 0);
      if (!baseTs) {
        EventBus.emit("toast:show", { message: "Hora de chegada do 1º nobre inválida.", level: "warn" });
        return;
      }
      const fallbackOrig = GameData.villageCoord || "500|500";
      const clearCoords = cfg.opClearOrigins.match(/\b\d{3}\|\d{3}\b/g) ?? [fallbackOrig];
      const nobleOrigin = cfg.opNobleOrigin.match(/\b\d{3}\|\d{3}\b/)?.[0] ?? fallbackOrig;
      const supCoords = cfg.opSupportOrigins.match(/\b\d{3}\|\d{3}\b/g) ?? [fallbackOrig];
      const gap = Math.max(50, Math.min(500, Number(cfg.opGapMs) || 100));
      const now = ServerClock.now();
      const waves = [];
      if (cfg.opScenario === "clear_nt" || cfg.opScenario === "full_op") {
        waves.push({ role: "Limpeza", offsetMs: -50, unit: "ram", origin: clearCoords[0] });
      }
      waves.push({ role: "Nobre", offsetMs: 0, unit: "snob", origin: nobleOrigin });
      if (cfg.opScenario === "nt_antisnipe" || cfg.opScenario === "full_op") {
        waves.push({ role: "Anti-Snipe", offsetMs: Math.round(gap / 2), unit: "axe", origin: clearCoords[1] ?? clearCoords[0] });
      }
      waves.push({ role: "Nobre", offsetMs: gap, unit: "snob", origin: nobleOrigin });
      waves.push({ role: "Nobre", offsetMs: gap * 2, unit: "snob", origin: nobleOrigin });
      waves.push({ role: "Nobre", offsetMs: gap * 3, unit: "snob", origin: nobleOrigin });
      if (cfg.opScenario === "nt_support" || cfg.opScenario === "full_op") {
        waves.push({ role: "Apoio", offsetMs: gap * 3 + 50, unit: "sword", origin: supCoords[0] });
      }
      this.opWaves = waves.map((w) => {
        const dist = calcDistance(w.origin, target);
        const travelSec = WorldConfig.travelSeconds(w.unit, dist);
        const arrivalTs = baseTs + w.offsetMs;
        const launchTs = arrivalTs - travelSec * 1e3;
        return {
          role: w.role,
          offsetMs: w.offsetMs,
          slowestUnit: w.unit,
          originCoord: w.origin,
          targetCoord: target,
          arrivalTs,
          launchTs,
          feasible: launchTs > now + 5e3
        };
      });
      EventBus.emit("toast:show", {
        message: `Operação gerada com ${this.opWaves.length} ondas (${this.opWaves.filter((w) => w.feasible).length} viáveis).`,
        level: "success"
      });
    }
    formatOpBbCode() {
      const cfg = this.getConfig();
      const header = `[b]Operação — Alvo [coord]${cfg.opTargetCoord}[/coord][/b]${cfg.opCatapultTarget ? ` · Catapulta: ${cfg.opCatapultTarget}` : ""}
`;
      const lines = this.opWaves.map(
        (w, i) => `${i + 1}. [b]${w.role}[/b] ([coord]${w.originCoord}[/coord] → ${UNIT_SPECS[w.slowestUnit].short}) · Saída: [b]${ServerClock.formatMs(w.launchTs)}[/b] · Chegada: ${ServerClock.formatMs(w.arrivalTs)}`
      );
      return header + lines.join("\n");
    }
    stopBateVolta() {
      this.bvRemaining = 0;
      if (this.bvTimer !== null) {
        window.clearTimeout(this.bvTimer);
        this.bvTimer = null;
      }
    }
    async runBateVoltaStep() {
      if (this.bvRemaining <= 0) return;
      const cfg = this.getConfig();
      const home = await PlaceDispatcher.fetchHomeUnits();
      const total = Object.values(home).reduce((s, n) => s + (n ?? 0), 0);
      if (total > 0) {
        const res = await PlaceDispatcher.sendCommand(cfg.bvTargetCoord.trim(), home, {
          commandType: cfg.bvSendAs
        });
        if (res.ok) {
          this.bvRemaining--;
          ActivityLog.add(this.id, this.name, `Bate-e-Volta enviado para ${cfg.bvTargetCoord} (restam ${this.bvRemaining}).`, "success");
        }
      }
      if (this.bvRemaining > 0) {
        const origin = GameData.villageCoord;
        const dist = origin ? calcDistance(origin, cfg.bvTargetCoord.trim()) : 1;
        const waitMs = Math.max(3e4, WorldConfig.travelSeconds("light", dist) * 2 * 1e3 + 4e3);
        this.bvTimer = window.setTimeout(() => void this.runBateVoltaStep(), waitMs);
      }
      ToolEngine.notifyUpdate();
    }
    getRuntimeInfo() {
      const countdownSec = this.armed && this.armedLaunchTs ? Math.max(0, Math.round((this.armedLaunchTs - ServerClock.now()) / 1e3)) : null;
      return {
        running: this.armed || this.bvRemaining > 0,
        statusText: this.bvRemaining > 0 ? `Bate-e-Volta (${this.bvRemaining} restantes)` : this.statusText,
        countdownSec,
        nextRunAt: this.armedLaunchTs,
        alert: this.armed,
        priority: this.armed ? "critical" : "normal"
      };
    }
    renderTab(activeSubTab = "agendar") {
      if (activeSubTab === "op") return this.renderOpBuilderTab();
      if (activeSubTab === "batevolta") return this.renderBateVoltaTab();
      if (activeSubTab === "backtime") return this.renderBacktimeTab();
      return this.renderScheduleTab();
    }
    renderScheduleTab() {
      const cfg = this.getConfig();
      const onConfirm = Boolean(GameSelectors.getConfirmSubmitBtn());
      const arrivalDom = GameSelectors.readArrivalClockHms() ?? "—";
      const marchSec = GameSelectors.readMarchDurationSec();
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Chegada se enviar agora</span><strong class="th-mini-val th-mono">${escapeHtml(arrivalDom)}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Duração de marcha</span><strong class="th-mini-val th-mono">${marchSec ? ServerClock.formatCountdown(marchSec) : "—"}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Ping / RTT</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${ServerClock.getState().rttMs} ms</strong></div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Agendar Comando ao Milissegundo</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Tipo de comando</span>
                        <select class="th-input" data-cfg="commandType">
                            <option value="attack" ${cfg.commandType === "attack" ? "selected" : ""}>Ataque / Full</option>
                            <option value="support" ${cfg.commandType === "support" ? "selected" : ""}>Apoio / Snipe</option>
                            <option value="fake" ${cfg.commandType === "fake" ? "selected" : ""}>Fake</option>
                            <option value="backtime" ${cfg.commandType === "backtime" ? "selected" : ""}>Backtime</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Referência de tempo</span>
                        <select class="th-input" data-cfg="triggerMode">
                            <option value="arrival" ${cfg.triggerMode === "arrival" ? "selected" : ""}>Hora de Chegada (Arrival)</option>
                            <option value="send" ${cfg.triggerMode === "send" ? "selected" : ""}>Hora de Saída (Launch)</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Alvo da Catapulta</span>
                        <select class="th-input" data-cfg="catapultTarget">
                            ${CATAPULT_TARGETS.map(([val, label]) => `<option value="${val}" ${cfg.catapultTarget === val ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
                        </select>
                    </label>
                    <label class="th-field"><span>Hora Alvo (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}"></label>
                    <label class="th-field"><span>Milissegundos (0–999)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}"></label>
                    <label class="th-field"><span>Offset compensação (ms)</span><input class="th-input th-mono" type="number" min="-1500" max="1500" data-cfg="offsetMs" value="${cfg.offsetMs}"></label>
                </div>

                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="reserveWhenArmed" ${cfg.reserveWhenArmed ? "checked" : ""}><span>Reservar tropas no Livro de Reservas enquanto armado</span></label>
                </div>

                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="sync-now">Copiar hora atual</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="calibrate">Calibrar RTT</button>
                    ${this.armed ? `<button type="button" class="th-btn th-btn-danger" data-tool-action="disarm">Desarmar</button>` : `<button type="button" class="th-btn th-btn-primary" data-tool-action="arm" ${onConfirm ? "" : "disabled"}>${onConfirm ? "Armar disparo" : "Abre a confirmação de ataque"}</button>`}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }
    renderOpBuilderTab() {
      const cfg = this.getConfig();
      const scenarios = [
        { id: "nt_only", label: "Só Trem de Nobres", desc: "4 nobres sincronizados" },
        { id: "clear_nt", label: "Limpeza + Nobres", desc: "Full -50ms antes + 4 nobres" },
        { id: "nt_antisnipe", label: "Nobres + Anti-Snipe", desc: "Anti-snipe dentro da brecha do NT" },
        { id: "nt_support", label: "Nobres + Apoio", desc: "Apoio +50ms após o último nobre" },
        { id: "full_op", label: "Operação Completa", desc: "Limpeza + NT + Anti-snipe + Apoio" }
      ];
      return `
            <div class="th-panel">
                <div class="th-panel-title">Cenários Prontos de Operação (Multi-Onda ao ms)</div>
                <div class="th-chips" style="margin-bottom:12px">
                    ${scenarios.map((s) => `
                        <button type="button" class="th-chip ${cfg.opScenario === s.id ? "is-active" : ""}" data-tool-action="set-op-scenario" data-scenario="${s.id}" title="${escapeHtml(s.desc)}">
                            ${escapeHtml(s.label)}
                        </button>
                    `).join("")}
                </div>

                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Alvo da OP (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="opTargetCoord" value="${escapeHtml(cfg.opTargetCoord)}"></label>
                    <label class="th-field"><span>Chegada 1º Nobre (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="opArrivalTime" value="${escapeHtml(cfg.opArrivalTime)}"></label>
                    <label class="th-field"><span>Ms do 1º Nobre / Gap (ms)</span>
                        <div style="display:flex;gap:6px">
                            <input class="th-input th-mono" type="number" min="0" max="999" data-cfg="opArrivalMs" value="${cfg.opArrivalMs}" title="Milissegundo do 1º nobre">
                            <input class="th-input th-mono" type="number" min="50" max="500" data-cfg="opGapMs" value="${cfg.opGapMs}" title="Espaçamento entre nobres (ms)">
                        </div>
                    </label>
                    <label class="th-field"><span>Origens Limpeza / Anti-Snipe</span><input class="th-input th-mono" type="text" data-cfg="opClearOrigins" value="${escapeHtml(cfg.opClearOrigins)}" placeholder="498|485 499|486"></label>
                    <label class="th-field"><span>Origem do NT</span><input class="th-input th-mono" type="text" data-cfg="opNobleOrigin" value="${escapeHtml(cfg.opNobleOrigin)}" placeholder="498|485"></label>
                    <label class="th-field"><span>Origem Apoio Pós-Nobre</span><input class="th-input th-mono" type="text" data-cfg="opSupportOrigins" value="${escapeHtml(cfg.opSupportOrigins)}" placeholder="495|488"></label>
                </div>

                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="build-op">${ICONS.swords} Gerar Cronograma da OP</button>
                    ${this.opWaves.length > 0 ? `<button type="button" class="th-btn th-btn-ghost" data-tool-action="copy-op-bb">Copiar Plano BB-Code</button>` : ""}
                </div>
            </div>

            ${this.opWaves.length > 0 ? `
                <div class="th-panel">
                    <div class="th-panel-title">Linha Temporal da Operação (${this.opWaves.length} ondas)</div>
                    <div class="th-table-wrap">
                        <table class="th-table">
                            <thead><tr><th>Onda</th><th>Origem</th><th>Unidade</th><th>Chegada Exata</th><th>Lançar às</th><th>Estado</th><th></th></tr></thead>
                            <tbody>
                                ${this.opWaves.map((w, idx) => {
      const badgeCls = w.role === "Nobre" ? "th-badge-red" : w.role === "Limpeza" ? "th-badge-amber" : w.role === "Apoio" ? "th-badge-green" : "th-badge-blue";
      return `
                                        <tr>
                                            <td><span class="th-badge ${badgeCls}">${escapeHtml(w.role)}</span></td>
                                            <td class="th-mono">${escapeHtml(w.originCoord)}</td>
                                            <td>${renderUnitIcon(w.slowestUnit, 16)} ${escapeHtml(UNIT_SPECS[w.slowestUnit].short)}</td>
                                            <td class="th-mono">${ServerClock.formatMs(w.arrivalTs)}</td>
                                            <td class="th-mono"><strong>${ServerClock.formatMs(w.launchTs)}</strong></td>
                                            <td>${w.feasible ? `<span class="th-badge th-badge-green">Viável</span>` : `<span class="th-badge th-badge-red">Passou</span>`}</td>
                                            <td class="th-num"><button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="load-wave" data-idx="${idx}">Carregar</button></td>
                                        </tr>
                                    `;
    }).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            ` : ""}
        `;
    }
    renderBateVoltaTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Bate-e-Volta Automático</div>
                <p class="th-help">Reenvia automaticamente as tropas para o mesmo alvo logo após regressarem, repetindo N vezes (ideal para catapultar ou limpar em ondas).</p>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Alvo (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="bvTargetCoord" value="${escapeHtml(cfg.bvTargetCoord)}"></label>
                    <label class="th-field"><span>Repetições (vezes)</span><input class="th-input th-mono" type="number" min="1" max="50" data-cfg="bvTimes" value="${cfg.bvTimes}"></label>
                    <label class="th-field"><span>Tipo</span>
                        <select class="th-input" data-cfg="bvSendAs">
                            <option value="attack" ${cfg.bvSendAs === "attack" ? "selected" : ""}>Ataque</option>
                            <option value="support" ${cfg.bvSendAs === "support" ? "selected" : ""}>Apoio</option>
                        </select>
                    </label>
                </div>
                <div class="th-btn-row">
                    ${this.bvRemaining > 0 ? `<button type="button" class="th-btn th-btn-danger" data-tool-action="bv-stop">Parar Bate-e-Volta (${this.bvRemaining} restantes)</button>` : `<button type="button" class="th-btn th-btn-primary" data-tool-action="bv-start">${ICONS.refresh} Iniciar Bate-e-Volta</button>`}
                </div>
            </div>
        `;
    }
    renderBacktimeTab() {
      const cfg = this.getConfig();
      const dist = cfg.btOriginCoord && cfg.btEnemyCoord ? calcDistance(cfg.btOriginCoord, cfg.btEnemyCoord) : 0;
      const enemyTravelSec = dist > 0 ? WorldConfig.travelSeconds(cfg.btEnemyUnit, dist) : 0;
      const myTravelSec = dist > 0 ? WorldConfig.travelSeconds(cfg.btMyUnit, dist) : 0;
      const impactTs = ServerClock.resolveTargetTimestamp(cfg.btEnemyImpactHms, 0, 0);
      const enemyReturnTs = impactTs !== null && enemyTravelSec > 0 ? impactTs + enemyTravelSec * 1e3 : null;
      const myLaunchTs = enemyReturnTs !== null && myTravelSec > 0 ? enemyReturnTs + cfg.btBufferMs - myTravelSec * 1e3 : null;
      const unitOpts = (selected) => ["light", "heavy", "axe", "sword", "ram", "catapult", "snob"].map((u) => `<option value="${u}" ${selected === u ? "selected" : ""}>${UNIT_SPECS[u].name}</option>`).join("");
      return `
            <div class="th-panel">
                <div class="th-panel-title">Calculadora de Backtime</div>
                <p class="th-help">No Tribal Wars, tropas de regresso chegam sempre em <code>:000ms</code>. Calcula exatamente quando lançar para apanhar o Full inimigo na aldeia.</p>
                <div class="th-form-grid">
                    <label class="th-field"><span>Tua aldeia (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="btOriginCoord" value="${escapeHtml(cfg.btOriginCoord)}" placeholder="512|488"></label>
                    <label class="th-field"><span>Aldeia inimiga (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="btEnemyCoord" value="${escapeHtml(cfg.btEnemyCoord)}" placeholder="515|490"></label>
                    <label class="th-field"><span>Hora do impacto inimigo em ti (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="btEnemyImpactHms" value="${escapeHtml(cfg.btEnemyImpactHms)}"></label>
                    <label class="th-field"><span>Unidade mais lenta do inimigo</span><select class="th-input" data-cfg="btEnemyUnit">${unitOpts(cfg.btEnemyUnit)}</select></label>
                    <label class="th-field"><span>Unidade mais lenta do teu Backtime</span><select class="th-input" data-cfg="btMyUnit">${unitOpts(cfg.btMyUnit)}</select></label>
                    <label class="th-field"><span>Margem após regresso (ms)</span><input class="th-input th-mono" type="number" min="50" max="2000" data-cfg="btBufferMs" value="${cfg.btBufferMs}"></label>
                </div>

                ${enemyReturnTs && myLaunchTs ? `
                    <div class="th-kpi-row" style="margin-top:14px">
                        <div class="th-mini-stat"><span class="th-mini-label">Regresso inimigo</span><strong class="th-mini-val th-text-amber th-mono">${ServerClock.formatMs(enemyReturnTs)}</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Lançar Backtime às</span><strong class="th-mini-val th-text-green th-mono">${ServerClock.formatMs(myLaunchTs)}</strong></div>
                    </div>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="copy-bt-to-scheduler">Enviar para o Agendador</button>
                    </div>
                ` : ""}
            </div>
        `;
    }
    async onAction(action, target) {
      const cfg = this.getConfig();
      if (action === "arm") {
        this.arm();
      } else if (action === "disarm") {
        this.disarm();
      } else if (action === "calibrate") {
        const st = await ServerClock.calibrateRtt(3);
        Store.setToolConfig(this.id, { offsetMs: -Math.round(st.rttMs / 2) });
        EventBus.emit("toast:show", { message: `RTT ${st.rttMs}ms calibrado`, level: "success" });
      } else if (action === "sync-now") {
        const hms = cfg.triggerMode === "arrival" ? GameSelectors.readArrivalClockHms() : ServerClock.formatMs().slice(0, 8);
        if (hms) Store.setToolConfig(this.id, { targetTime: hms });
      } else if (action === "set-op-scenario" && target.dataset.scenario) {
        Store.setToolConfig(this.id, { opScenario: target.dataset.scenario });
      } else if (action === "build-op") {
        this.buildOpPlan();
      } else if (action === "copy-op-bb") {
        void navigator.clipboard?.writeText(this.formatOpBbCode());
        EventBus.emit("toast:show", { message: "Plano da OP em BB-Code copiado!", level: "success" });
      } else if (action === "load-wave") {
        const w = this.opWaves[Number(target.dataset.idx)];
        if (!w) return;
        const formatted = ServerClock.formatMs(w.arrivalTs);
        Store.setToolConfig(this.id, {
          commandType: w.role === "Apoio" ? "support" : "attack",
          triggerMode: "arrival",
          targetTime: formatted.slice(0, 8),
          targetMs: Number(formatted.slice(9, 12)),
          catapultTarget: cfg.opCatapultTarget
        });
        EventBus.emit("toast:show", { message: `Onda "${w.role}" carregada no Agendador (${formatted})!`, level: "success" });
      } else if (action === "bv-start") {
        if (!/^\d{3}\|\d{3}$/.test(cfg.bvTargetCoord.trim())) {
          EventBus.emit("toast:show", { message: "Coordenada alvo inválida.", level: "warn" });
          return;
        }
        this.bvRemaining = Math.max(1, cfg.bvTimes);
        void this.runBateVoltaStep();
      } else if (action === "bv-stop") {
        this.stopBateVolta();
      } else if (action === "copy-bt-to-scheduler") {
        const dist = calcDistance(cfg.btOriginCoord, cfg.btEnemyCoord);
        const enemyTravelSec = WorldConfig.travelSeconds(cfg.btEnemyUnit, dist);
        const impactTs = ServerClock.resolveTargetTimestamp(cfg.btEnemyImpactHms, 0, 0);
        if (impactTs !== null && enemyTravelSec > 0) {
          const targetArrival = impactTs + enemyTravelSec * 1e3 + cfg.btBufferMs;
          const formatted = ServerClock.formatMs(targetArrival);
          Store.setToolConfig(this.id, {
            commandType: "backtime",
            triggerMode: "arrival",
            targetTime: formatted.slice(0, 8),
            targetMs: Number(formatted.slice(9, 12))
          });
          EventBus.emit("toast:show", { message: `Backtime carregado no Agendador (${formatted})!`, level: "success" });
        }
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULT_PRESETS = [
    { id: "light", name: "Leve", units: { light: 15, spy: 1 } },
    { id: "medium", name: "Médio", units: { axe: 120, light: 60, spy: 2 } },
    { id: "scout", name: "Espiar", units: { spy: 5 } }
  ];
  const DEFAULT_WALL_ROWS = [
    { level: 1, axe: 30, ram: 4, spy: 1 },
    { level: 2, axe: 50, ram: 6, spy: 1 },
    { level: 3, axe: 80, ram: 8, spy: 1 },
    { level: 4, axe: 120, ram: 12, spy: 1 },
    { level: 5, axe: 180, ram: 18, spy: 1 }
  ];
  const DEFAULTS$7 = {
    targets: [],
    presets: DEFAULT_PRESETS,
    defaultPresetId: "light",
    homeReserve: {},
    repeatMode: "after_return",
    intervalMin: 60,
    pauseBetweenSec: 5,
    attacksPerRound: 5,
    skipOnLosses: true,
    respectNightBonus: true,
    nbStartHour: 0,
    nbEndHour: 8,
    wallBreakerEnabled: true,
    wallStartLevel: 1,
    wallRows: DEFAULT_WALL_ROWS
  };
  function landsInNightBonus(arrivalTs, startHour, endHour) {
    const h = new Date(arrivalTs).getHours();
    if (startHour === endHour) return false;
    if (startHour < endHour) return h >= startHour && h < endHour;
    return h >= startHour || h < endHour;
  }
  class FarmPlayersTool {
    id = "farm-players";
    name = "Farmar Jogadores";
    shortDesc = "Farma jogadores limpos em ciclo automático com respeito ao Bónus Noturno e muralha.";
    infoBanner = "Adiciona aldeias de jogadores limpos, escolhe o modelo de tropas (Leve/Médio/Espiar) e ativa o respeito ao Bónus Noturno para nunca bater durante a proteção noturna.";
    category = "ataque";
    screenLabel = "Toda tela (via Praça)";
    targetScreen = { screen: "place" };
    accent = "#f43f5e";
    icon = ICONS.target;
    running = false;
    busy = false;
    nextRunAt = null;
    lastRunAt = null;
    sentSession = 0;
    statusText = "Pronto";
    getConfig() {
      const raw = Store.getToolConfig(this.id, DEFAULTS$7);
      return {
        ...DEFAULTS$7,
        ...raw,
        targets: Array.isArray(raw.targets) ? raw.targets : [],
        presets: Array.isArray(raw.presets) && raw.presets.length > 0 ? raw.presets : DEFAULT_PRESETS,
        homeReserve: { ...raw.homeReserve ?? {} },
        wallRows: Array.isArray(raw.wallRows) && raw.wallRows.length > 0 ? raw.wallRows : DEFAULT_WALL_ROWS
      };
    }
    matchesScreen() {
      return true;
    }
    getSubTabs() {
      const cfg = this.getConfig();
      return [
        { id: "alvos", label: "Alvos", icon: ICONS.target, badge: cfg.targets.length || void 0 },
        { id: "config", label: "Configuração", icon: ICONS.sliders },
        { id: "tropas", label: "Tropas de Ataque", icon: ICONS.swords },
        { id: "relatorios", label: "Registo", icon: ICONS.list, badge: this.sentSession || void 0 }
      ];
    }
    onEnable() {
      this.running = true;
      this.nextRunAt = ServerClock.now() + 3e4;
      this.statusText = "A aguardar rodada";
    }
    onDisable() {
      this.running = false;
      this.nextRunAt = null;
      this.statusText = "Desligado";
    }
    onTick(now) {
      if (!this.running || this.busy) return;
      if (this.nextRunAt !== null && now >= this.nextRunAt) {
        void this.runRound();
      }
    }
    async executeNow() {
      await this.runRound();
    }
    findSlowestUnit(units) {
      let slowest = "light";
      let maxBase = 0;
      for (const [u, qty] of Object.entries(units)) {
        const spec = UNIT_SPECS[u];
        if ((qty ?? 0) > 0 && spec && spec.baseMinPerField > maxBase) {
          maxBase = spec.baseMinPerField;
          slowest = u;
        }
      }
      return slowest;
    }
    async dispatchTarget(target, cfg) {
      const rawHome = await PlaceDispatcher.fetchHomeUnits();
      const afterLedger = Store.load().respectTroopReservations && GameData.villageId ? TroopReservationLedger.getAvailableAfterReservations(
        GameData.villageId,
        rawHome
      ) : rawHome;
      const avail = {};
      for (const u of FARM_UNIT_COLUMNS) {
        const homeQty = afterLedger[u] ?? 0;
        const res2 = Math.max(0, Math.floor(cfg.homeReserve[u] ?? 0));
        avail[u] = Math.max(0, homeQty - res2);
      }
      let units = {};
      if (cfg.wallBreakerEnabled && target.wallLevel >= cfg.wallStartLevel) {
        const row = cfg.wallRows.find((r) => r.level === target.wallLevel) ?? cfg.wallRows[cfg.wallRows.length - 1];
        units = { axe: row.axe, ram: row.ram, spy: row.spy };
      } else {
        const preset = cfg.presets.find((p) => p.id === target.presetId) ?? cfg.presets[0];
        units = { ...preset?.units ?? {} };
      }
      for (const [u, needed] of Object.entries(units)) {
        if ((needed ?? 0) > (avail[u] ?? 0)) {
          ActivityLog.add(this.id, this.name, `Tropas insuficientes para ${target.coord} (respeitando reserva).`, "info");
          return false;
        }
      }
      const origin = GameData.villageCoord;
      const dist = origin ? calcDistance(origin, target.coord) : 0;
      const travelSec = dist > 0 ? WorldConfig.travelSeconds(this.findSlowestUnit(units), dist) : 0;
      const arrivalTs = ServerClock.now() + travelSec * 1e3;
      if (cfg.respectNightBonus && landsInNightBonus(arrivalTs, cfg.nbStartHour, cfg.nbEndHour)) {
        ActivityLog.add(
          this.id,
          this.name,
          `Alvo ${target.coord} ignorado: chegada (${ServerClock.formatHm(arrivalTs)}) cairia no Bónus Noturno (${cfg.nbStartHour}h–${cfg.nbEndHour}h).`,
          "warn"
        );
        return false;
      }
      const res = await PlaceDispatcher.sendAttack(target.coord, units, {
        minDelayMs: Math.max(400, cfg.pauseBetweenSec * 1e3),
        maxDelayMs: Math.max(600, cfg.pauseBetweenSec * 1e3 + 800)
      });
      if (!res.ok) {
        ActivityLog.add(this.id, this.name, `Falha em ${target.coord}: ${res.error}`, "warn");
        return false;
      }
      const updatedTargets = cfg.targets.map(
        (t) => t.coord === target.coord ? { ...t, lastSentAt: ServerClock.now(), totalSent: t.totalSent + 1 } : t
      );
      Store.setToolConfig(this.id, { targets: updatedTargets });
      this.sentSession++;
      ActivityLog.add(this.id, this.name, `Ataque enviado ao jogador ${target.playerName || target.coord} (${target.coord}).`, "success");
      return true;
    }
    async runRound() {
      if (this.busy) return;
      this.busy = true;
      this.statusText = "A farmar jogadores...";
      ToolEngine.notifyUpdate();
      try {
        const cfg = this.getConfig();
        const now = ServerClock.now();
        const origin = GameData.villageCoord;
        let sent = 0;
        for (const target of cfg.targets) {
          if (sent >= Math.max(1, cfg.attacksPerRound) || ToolEngine.isCaptchaDetected()) break;
          if (!target.enabled) continue;
          if (cfg.skipOnLosses && target.hadLoss) continue;
          if (target.lastSentAt) {
            const preset = cfg.presets.find((p) => p.id === target.presetId) ?? cfg.presets[0];
            const dist = origin ? calcDistance(origin, target.coord) : 0;
            const roundTripMs = dist > 0 ? WorldConfig.travelSeconds(this.findSlowestUnit(preset?.units ?? {}), dist) * 2 * 1e3 : cfg.intervalMin * 6e4;
            const cooldownMs = cfg.repeatMode === "after_return" ? roundTripMs : cfg.intervalMin * 6e4;
            if (now - target.lastSentAt < cooldownMs) continue;
          }
          const ok = await this.dispatchTarget(target, this.getConfig());
          if (ok) sent++;
        }
        this.lastRunAt = ServerClock.now();
        this.nextRunAt = this.running ? ServerClock.now() + Math.max(5, cfg.intervalMin) * 6e4 : null;
        this.statusText = this.running ? `Última rodada: ${sent} enviado(s)` : "Concluído";
        EventBus.emit("toast:show", { message: `Farmar Jogadores: ${sent} ataque(s) enviado(s).`, level: sent > 0 ? "success" : "info" });
      } finally {
        this.busy = false;
        ToolEngine.notifyUpdate();
      }
    }
    getRuntimeInfo() {
      const cfg = this.getConfig();
      const cd = this.running && this.nextRunAt ? Math.max(0, Math.round((this.nextRunAt - ServerClock.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.sentSession || void 0,
        countdownSec: cd,
        intervalSec: Math.max(5, cfg.intervalMin) * 60,
        lastRunAt: this.lastRunAt,
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "alvos") {
      if (activeSubTab === "config") return this.renderConfigTab();
      if (activeSubTab === "tropas") return this.renderPresetsTab();
      if (activeSubTab === "relatorios") return this.renderLogTab();
      return this.renderTargetsTab();
    }
    renderTargetsTab() {
      const cfg = this.getConfig();
      const origin = GameData.villageCoord;
      const rows = cfg.targets.map((t) => {
        const dist = origin ? calcDistance(origin, t.coord) : null;
        const preset = cfg.presets.find((p) => p.id === t.presetId) ?? cfg.presets[0];
        const travelSec = dist ? WorldConfig.travelSeconds(this.findSlowestUnit(preset?.units ?? {}), dist) : 0;
        const arrivalTs = ServerClock.now() + travelSec * 1e3;
        const hitsNb = cfg.respectNightBonus && landsInNightBonus(arrivalTs, cfg.nbStartHour, cfg.nbEndHour);
        return `
                <tr>
                    <td><input type="checkbox" data-toggle-target="${escapeHtml(t.coord)}" ${t.enabled ? "checked" : ""}></td>
                    <td class="th-mono"><strong>${escapeHtml(t.coord)}</strong></td>
                    <td>${escapeHtml(t.playerName || "—")}</td>
                    <td class="th-num th-mono">${dist !== null ? `${dist.toFixed(1)}c` : "—"}</td>
                    <td>
                        <select class="th-input" style="padding:3px 6px;font-size:11px" data-target-preset="${escapeHtml(t.coord)}">
                            ${cfg.presets.map((p) => `<option value="${escapeHtml(p.id)}" ${t.presetId === p.id ? "selected" : ""}>${escapeHtml(p.name)}</option>`).join("")}
                        </select>
                    </td>
                    <td>${hitsNb ? `<span class="th-badge th-badge-amber">Chega em NB</span>` : `<span class="th-badge th-badge-green">Livre (${ServerClock.formatHm(arrivalTs)})</span>`}</td>
                    <td class="th-num th-mono">${t.totalSent}</td>
                    <td class="th-num">
                        <div class="th-row-actions">
                            <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="send-one" data-coord="${escapeHtml(t.coord)}">Atacar</button>
                            <button type="button" class="th-icon-btn" style="width:24px;height:24px" data-tool-action="del-target" data-coord="${escapeHtml(t.coord)}">${ICONS.close}</button>
                        </div>
                    </td>
                </tr>
            `;
      }).join("");
      return `
            <div class="th-panel">
                <div class="th-panel-title">Adicionar Alvos (Jogadores Limpos)</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Coordenadas (ex.: 505|482 507|484)</span>
                        <input class="th-input th-mono" type="text" data-fp-coords placeholder="505|482 507|484">
                    </label>
                    <label class="th-field">
                        <span>Nome do jogador (opcional)</span>
                        <input class="th-input" type="text" data-fp-name placeholder="Ex.: Inimigo123">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="add-targets">+ Adicionar alvos</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="run-now">Executar rodada agora</button>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Alvos Configurados (${cfg.targets.length})</div>
                ${cfg.targets.length === 0 ? `<p class="th-muted">Nenhum jogador adicionado ainda. Cola as coordenadas acima.</p>` : `<div class="th-table-wrap"><table class="th-table">
                        <thead><tr><th></th><th>Coord</th><th>Jogador</th><th class="th-num">Dist.</th><th>Modelo</th><th>Bónus Noturno</th><th class="th-num">Envios</th><th></th></tr></thead>
                        <tbody>${rows}</tbody>
                       </table></div>`}
            </div>
        `;
    }
    renderConfigTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Cadência, Bónus Noturno &amp; Reserva em Casa</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Repetir quando</span>
                        <select class="th-input" data-cfg="repeatMode">
                            <option value="after_return" ${cfg.repeatMode === "after_return" ? "selected" : ""}>Depois das tropas voltarem</option>
                            <option value="interval" ${cfg.repeatMode === "interval" ? "selected" : ""}>Intervalo fixo (minutos)</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Minutos padrão</span><input class="th-input th-mono" type="number" min="5" max="720" data-cfg="intervalMin" value="${cfg.intervalMin}"></label>
                    <label class="th-field"><span>Ataques por rodada</span><input class="th-input th-mono" type="number" min="1" max="50" data-cfg="attacksPerRound" value="${cfg.attacksPerRound}"></label>
                    <label class="th-field"><span>Pausa entre envios (s)</span><input class="th-input th-mono" type="number" min="1" max="60" data-cfg="pauseBetweenSec" value="${cfg.pauseBetweenSec}"></label>
                    <label class="th-field"><span>Bónus Noturno — Início (0–23h)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="nbStartHour" value="${cfg.nbStartHour}"></label>
                    <label class="th-field"><span>Bónus Noturno — Fim (0–23h)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="nbEndHour" value="${cfg.nbEndHour}"></label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="respectNightBonus" ${cfg.respectNightBonus ? "checked" : ""}><span>Respeitar o Bónus Noturno (nunca atacar se a chegada cair dentro da janela NB)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="skipOnLosses" ${cfg.skipOnLosses ? "checked" : ""}><span>Pular alvo automaticamente quando houver perdas</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="wallBreakerEnabled" ${cfg.wallBreakerEnabled ? "checked" : ""}><span>Derrubar muralha automaticamente quando detetada</span></label>
                </div>

                <div class="th-divider"></div>
                <div class="th-panel-title">O que fica sempre em casa (Reserva por Unidade)</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr>${FARM_UNIT_COLUMNS.map((u) => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                        <tbody><tr>${FARM_UNIT_COLUMNS.map((u) => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-fp-reserve="${u}" value="${cfg.homeReserve[u] ?? 0}"></td>`).join("")}</tr></tbody>
                    </table>
                </div>
            </div>
        `;
    }
    renderPresetsTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">Modelos de Tropas de Ataque (${cfg.presets.length})</div>
                    <div style="display:flex;gap:6px">
                        <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="add-preset">+ Criar modelo</button>
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="reset-presets">Restaurar Leve, Médio e Espiar</button>
                    </div>
                </div>
                ${cfg.presets.map((p, idx) => `
                    <div class="th-panel" style="margin-bottom:10px;background:rgba(5,7,12,0.45)">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                            <strong>${escapeHtml(p.name)}</strong>
                            ${cfg.presets.length > 1 ? `<button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="del-preset" data-idx="${idx}">Excluir</button>` : ""}
                        </div>
                        <div class="th-table-wrap">
                            <table class="th-table">
                                <thead><tr>${FARM_UNIT_COLUMNS.map((u) => `<th class="th-center">${renderUnitIcon(u, 16)}</th>`).join("")}</tr></thead>
                                <tbody><tr>${FARM_UNIT_COLUMNS.map((u) => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-preset-unit="${idx}:${u}" value="${p.units[u] ?? 0}"></td>`).join("")}</tr></tbody>
                            </table>
                        </div>
                    </div>
                `).join("")}
            </div>
        `;
    }
    renderLogTab() {
      const logs = ActivityLog.getAll(this.id);
      return `
            <div class="th-panel">
                <div class="th-panel-title">Atividade de Farmar Jogadores (${logs.length})</div>
                ${logs.length === 0 ? `<p class="th-muted">Sem atividade registada ainda.</p>` : logs.slice(0, 50).map((l) => `
                        <div class="th-log-row">
                            <span class="th-log-time">${ServerClock.formatMs(l.timestamp).slice(0, 8)}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
            </div>
        `;
    }
    async onAction(action, target, container) {
      const cfg = this.getConfig();
      if (action === "add-targets") {
        const rawCoords = container.querySelector("[data-fp-coords]")?.value ?? "";
        const name = container.querySelector("[data-fp-name]")?.value.trim() ?? "";
        const coords = Array.from(new Set(rawCoords.match(/\b\d{3}\|\d{3}\b/g) ?? []));
        if (!coords.length) {
          EventBus.emit("toast:show", { message: "Indica pelo menos uma coordenada XXX|YYY.", level: "warn" });
          return;
        }
        const existing = new Set(cfg.targets.map((t) => t.coord));
        const added = coords.filter((c) => !existing.has(c)).map((c) => ({
          coord: c,
          playerName: name,
          enabled: true,
          presetId: cfg.defaultPresetId,
          lastSentAt: null,
          wallLevel: 0,
          hadLoss: false,
          totalSent: 0
        }));
        Store.setToolConfig(this.id, { targets: [...cfg.targets, ...added] });
        EventBus.emit("toast:show", { message: `${added.length} alvo(s) adicionado(s)!`, level: "success" });
      } else if (action === "del-target" && target.dataset.coord) {
        Store.setToolConfig(this.id, { targets: cfg.targets.filter((t) => t.coord !== target.dataset.coord) });
      } else if (action === "send-one" && target.dataset.coord) {
        const t = cfg.targets.find((x) => x.coord === target.dataset.coord);
        if (t) await this.dispatchTarget(t, cfg);
      } else if (action === "run-now") {
        await this.runRound();
      } else if (action === "add-preset") {
        const next = {
          id: `pr_${Date.now().toString(36)}`,
          name: `Modelo ${cfg.presets.length + 1}`,
          units: { light: 25, spy: 1 }
        };
        Store.setToolConfig(this.id, { presets: [...cfg.presets, next] });
      } else if (action === "del-preset") {
        const idx = Number(target.dataset.idx);
        if (Number.isInteger(idx) && cfg.presets.length > 1) {
          Store.setToolConfig(this.id, { presets: cfg.presets.filter((_, i) => i !== idx) });
        }
      } else if (action === "reset-presets") {
        Store.setToolConfig(this.id, { presets: DEFAULT_PRESETS });
      }
    }
    onChange(target) {
      const cfg = this.getConfig();
      if (target.dataset.toggleTarget && target instanceof HTMLInputElement) {
        const coord = target.dataset.toggleTarget;
        Store.setToolConfig(this.id, {
          targets: cfg.targets.map((t) => t.coord === coord ? { ...t, enabled: target.checked } : t)
        });
        return;
      }
      if (target.dataset.targetPreset) {
        const coord = target.dataset.targetPreset;
        Store.setToolConfig(this.id, {
          targets: cfg.targets.map((t) => t.coord === coord ? { ...t, presetId: target.value } : t)
        });
        return;
      }
      if (target.dataset.fpReserve) {
        const u = target.dataset.fpReserve;
        Store.setToolConfig(this.id, {
          homeReserve: { ...cfg.homeReserve, [u]: Math.max(0, Math.floor(Number(target.value) || 0)) }
        });
        return;
      }
      if (target.dataset.presetUnit) {
        const [idxStr, u] = target.dataset.presetUnit.split(":");
        const idx = Number(idxStr);
        const qty = Math.max(0, Math.floor(Number(target.value) || 0));
        const presets = cfg.presets.map(
          (p, i) => i === idx ? { ...p, units: { ...p.units, [u]: qty } } : p
        );
        Store.setToolConfig(this.id, { presets });
        return;
      }
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS$6 = {
    coordsText: "",
    order: "sequential",
    cursor: 0,
    ram: 1,
    catapult: 0,
    spy: 1,
    spear: 0,
    axe: 0
  };
  function extractCoords(text) {
    const matches = text.match(/\b\d{3}\|\d{3}\b/g);
    if (!matches) return [];
    return Array.from(new Set(matches));
  }
  class FakesTool {
    id = "fakes";
    name = "Gerador de Fakes";
    shortDesc = "Preenche coordenadas e tropas de fake na Praça de Reunião com rotação sequencial ou aleatória.";
    category = "ataque";
    screenLabel = "Praça de Reunião";
    targetScreen = { screen: "place" };
    accent = "#f43f5e";
    icon = ICONS.target;
    lastFilled = "";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$6);
    }
    matchesScreen(screen) {
      return screen === "place";
    }
    fillNext() {
      const cfg = this.getConfig();
      const coords = extractCoords(cfg.coordsText);
      if (coords.length === 0) {
        this.lastFilled = "Adiciona coordenadas válidas (ex: 500|500) primeiro.";
        return;
      }
      let chosen;
      if (cfg.order === "random") {
        chosen = coords[Math.floor(Math.random() * coords.length)];
      } else {
        const idx = cfg.cursor % coords.length;
        chosen = coords[idx];
        Store.setToolConfig(this.id, { cursor: idx + 1 });
      }
      const targetInput = document.querySelector("input.target-input-field, input[name='input']");
      if (targetInput) {
        targetInput.value = chosen;
        targetInput.dispatchEvent(new Event("input", { bubbles: true }));
        targetInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const unitMap = [
        ["ram", Number(cfg.ram) || 0],
        ["catapult", Number(cfg.catapult) || 0],
        ["spy", Number(cfg.spy) || 0],
        ["spear", Number(cfg.spear) || 0],
        ["axe", Number(cfg.axe) || 0]
      ];
      for (const [unit, qty] of unitMap) {
        const el = document.querySelector(`#unit_input_${unit}, input[name='${unit}']`);
        if (el && qty > 0) {
          el.value = String(qty);
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
      this.lastFilled = `Preenchido alvo ${chosen} (${cfg.cursor + 1}/${coords.length}).`;
      ActivityLog.add(this.id, this.name, this.lastFilled, "info");
    }
    getRuntimeInfo() {
      const coords = extractCoords(this.getConfig().coordsText);
      return {
        running: false,
        statusText: coords.length ? `${coords.length} alvos carregados` : "Sem lista de alvos",
        badge: coords.length || void 0
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      const coords = extractCoords(cfg.coordsText);
      const onPlace = Boolean(document.querySelector("input.target-input-field, input[name='input']"));
      return `
            <div class="th-panel">
                <div class="th-panel-title">Lista de Coordenadas (${coords.length} únicas)</div>
                <textarea class="th-textarea" rows="4" data-cfg="coordsText" placeholder="500|500 501|502 503|504&#10;Podes colar texto completo que o Hub extrai as coordenadas automaticamente.">${escapeHtml(cfg.coordsText)}</textarea>
                <div class="th-form-grid th-grid-3" style="margin-top:12px">
                    <label class="th-field">
                        <span>Ordem</span>
                        <select class="th-input" data-cfg="order">
                            <option value="sequential" ${cfg.order === "sequential" ? "selected" : ""}>Sequencial</option>
                            <option value="random" ${cfg.order === "random" ? "selected" : ""}>Aleatória</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Aríetes</span>
                        <input class="th-input" type="number" min="0" max="500" data-cfg="ram" value="${cfg.ram}">
                    </label>
                    <label class="th-field">
                        <span>Catapultas</span>
                        <input class="th-input" type="number" min="0" max="500" data-cfg="catapult" value="${cfg.catapult}">
                    </label>
                    <label class="th-field">
                        <span>Batedores</span>
                        <input class="th-input" type="number" min="0" max="500" data-cfg="spy" value="${cfg.spy}">
                    </label>
                    <label class="th-field">
                        <span>Lanceiros</span>
                        <input class="th-input" type="number" min="0" max="500" data-cfg="spear" value="${cfg.spear}">
                    </label>
                    <label class="th-field">
                        <span>Vikings</span>
                        <input class="th-input" type="number" min="0" max="500" data-cfg="axe" value="${cfg.axe}">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="fill-next" ${onPlace ? "" : "disabled"}>
                        ${onPlace ? "Preencher próximo fake" : "Abre a Praça de Reunião"}
                    </button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="reset-cursor">Reiniciar contador</button>
                </div>
                ${this.lastFilled ? `<p class="th-status-msg">${escapeHtml(this.lastFilled)}</p>` : ""}
            </div>
        `;
    }
    onAction(action) {
      if (action === "fill-next") {
        this.fillNext();
      } else if (action === "reset-cursor") {
        Store.setToolConfig(this.id, { cursor: 0 });
        this.lastFilled = "Contador reiniciado para o 1.º alvo.";
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS$5 = {
    intervalSec: 60,
    feederEnabled: false,
    feederDestCoords: "",
    feederCalcMode: "coin_pack",
    feederReservePct: 10,
    feederMaxWood: 0,
    feederMaxStone: 0,
    feederMaxIron: 0
  };
  class MintCoinsTool {
    id = "mint-coins";
    name = "Cunhar Moedas & Feeder";
    shortDesc = "Cunha moedas automaticamente na Academia e abastece aldeias cunhadoras (pacotes 28k/30k/25k).";
    category = "recursos";
    screenLabel = "Academia / Mercado";
    targetScreen = { screen: "snob" };
    accent = "#eab308";
    icon = ICONS.coins;
    running = false;
    nextRunAt = 0;
    lastRunAt = null;
    mintedCycles = 0;
    fedCount = 0;
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$5);
    }
    matchesScreen(screen, mode) {
      return screen === "snob" || screen === "market" && (mode === "send" || mode === "");
    }
    getSubTabs() {
      return [
        { id: "cunhar", label: "Cunhagem", icon: ICONS.coins, badge: this.mintedCycles || void 0 },
        { id: "feeder", label: "Enviar Recursos (Feeder)", icon: ICONS.send, badge: this.fedCount || void 0 }
      ];
    }
    onEnable() {
      this.running = true;
      this.nextRunAt = Date.now() + 2e3;
      this.statusText = "A aguardar ciclo";
    }
    onDisable() {
      this.running = false;
      this.nextRunAt = 0;
      this.statusText = "Desligado";
    }
    onTick(now) {
      if (!this.running || now < this.nextRunAt) return;
      const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
      if (screen === "snob") {
        this.tryMint();
      } else if (screen === "market" && this.getConfig().feederEnabled) {
        this.fillFeederInMarket();
      }
      this.nextRunAt = now + Math.max(20, Number(this.getConfig().intervalSec) || 60) * 1e3;
    }
    executeNow() {
      const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
      if (screen === "market") this.fillFeederInMarket();
      else this.tryMint();
    }
    tryMint() {
      if (CaptchaGuard.check()) return;
      const maxLink = document.querySelector("#coin_mint_fill_max");
      maxLink?.click();
      const btn = GameSelectors.getMintCoinsBtn();
      if (btn && !btn.disabled) {
        btn.click();
        this.mintedCycles++;
        this.lastRunAt = Date.now();
        this.statusText = `Cunhado (${this.mintedCycles}x)`;
        ActivityLog.add(this.id, this.name, "Ordem de cunhagem enviada.", "success");
      } else {
        this.statusText = "Sem recursos suficientes para cunhar";
      }
    }
    /** Preenche o envio no Mercado (`screen=market&mode=send`) no rácio exato de pacotes de moedas (28k/30k/25k) */
    fillFeederInMarket() {
      const cfg = this.getConfig();
      const dest = cfg.feederDestCoords.match(/\b\d{3}\|\d{3}\b/)?.[0];
      if (!dest) {
        EventBus.emit("toast:show", { message: "Define uma coordenada destino de cunhagem primeiro.", level: "warn" });
        return;
      }
      const [x, y] = dest.split("|");
      const wInp = document.querySelector("input[name='wood']");
      const sInp = document.querySelector("input[name='stone']");
      const iInp = document.querySelector("input[name='iron']");
      const xInp = document.querySelector("input[name='x'], #inputx");
      const yInp = document.querySelector("input[name='y'], #inputy");
      if (!wInp || !sInp || !iInp) {
        EventBus.emit("toast:show", { message: "Abre Mercado > Enviar recursos para preencher o Feeder.", level: "warn" });
        return;
      }
      const res = ResourcesManager.getAll();
      const keepFactor = 1 - Math.max(0, Math.min(90, cfg.feederReservePct)) / 100;
      const availW = Math.floor(res.wood * keepFactor);
      const availS = Math.floor(res.stone * keepFactor);
      const availI = Math.floor(res.iron * keepFactor);
      const merchAvail = Number(document.getElementById("market_merchant_available_count")?.textContent?.replace(/\D/g, "") ?? 0);
      const maxCarry = merchAvail > 0 ? merchAvail * 1e3 : availW + availS + availI;
      let sendW = 0;
      let sendS = 0;
      let sendI = 0;
      if (cfg.feederCalcMode === "coin_pack") {
        const maxByCarry = maxCarry / 83e3;
        const maxByRes = Math.min(availW / 28e3, availS / 3e4, availI / 25e3);
        const packs = Math.min(maxByCarry, maxByRes);
        sendW = Math.floor(packs * 28e3);
        sendS = Math.floor(packs * 3e4);
        sendI = Math.floor(packs * 25e3);
      } else {
        const third = Math.floor(maxCarry / 3);
        sendW = Math.min(availW, third);
        sendS = Math.min(availS, third);
        sendI = Math.min(availI, third);
      }
      if (cfg.feederMaxWood > 0) sendW = Math.min(sendW, cfg.feederMaxWood);
      if (cfg.feederMaxStone > 0) sendS = Math.min(sendS, cfg.feederMaxStone);
      if (cfg.feederMaxIron > 0) sendI = Math.min(sendI, cfg.feederMaxIron);
      wInp.value = String(sendW);
      sInp.value = String(sendS);
      iInp.value = String(sendI);
      if (xInp) xInp.value = x;
      if (yInp) yInp.value = y;
      [wInp, sInp, iInp].forEach((el) => el.dispatchEvent(new Event("input", { bubbles: true })));
      this.fedCount++;
      this.statusText = `Feeder preenchido -> ${dest} (${sendW}/${sendS}/${sendI})`;
      ActivityLog.add(this.id, this.name, this.statusText, "success");
      EventBus.emit("toast:show", { message: `Feeder preenchido para ${dest}! Revê e envia.`, level: "success" });
    }
    getRuntimeInfo() {
      const cfg = this.getConfig();
      const sec = this.running && this.nextRunAt > 0 ? Math.max(0, Math.round((this.nextRunAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.mintedCycles > 0 ? this.mintedCycles : void 0,
        countdownSec: sec,
        intervalSec: Math.max(20, cfg.intervalSec),
        nextRunAt: this.running ? this.nextRunAt : null,
        lastRunAt: this.lastRunAt,
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "cunhar") {
      const cfg = this.getConfig();
      if (activeSubTab === "feeder") {
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Enviar Recursos para Cunhagem (Feeder)</div>
                    <p class="th-help">Calcula automaticamente o rácio exato de pacotes de moedas (<strong>28k / 30k / 25k</strong>) limitado pelos comerciantes livres e reserva da aldeia.</p>
                    <div class="th-form-grid th-grid-3">
                        <label class="th-field"><span>Aldeia(s) que cunham (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="feederDestCoords" value="${escapeHtml(cfg.feederDestCoords)}" placeholder="498|485"></label>
                        <label class="th-field">
                            <span>Tipo de cálculo</span>
                            <select class="th-input" data-cfg="feederCalcMode">
                                <option value="coin_pack" ${cfg.feederCalcMode === "coin_pack" ? "selected" : ""}>Pacote 1 moeda (28k/30k/25k)</option>
                                <option value="equal" ${cfg.feederCalcMode === "equal" ? "selected" : ""}>Igualar (1/3 cada)</option>
                            </select>
                        </label>
                        <label class="th-field"><span>Reservar na origem (%)</span><input class="th-input th-mono" type="number" min="0" max="90" data-cfg="feederReservePct" value="${cfg.feederReservePct}"></label>
                        <label class="th-field"><span>Teto Madeira (0 = livre)</span><input class="th-input th-mono" type="number" min="0" data-cfg="feederMaxWood" value="${cfg.feederMaxWood}"></label>
                        <label class="th-field"><span>Teto Argila (0 = livre)</span><input class="th-input th-mono" type="number" min="0" data-cfg="feederMaxStone" value="${cfg.feederMaxStone}"></label>
                        <label class="th-field"><span>Teto Ferro (0 = livre)</span><input class="th-input th-mono" type="number" min="0" data-cfg="feederMaxIron" value="${cfg.feederMaxIron}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="feederEnabled" ${cfg.feederEnabled ? "checked" : ""}><span>Preencher Feeder automaticamente quando abrir o Mercado</span></label>
                    </div>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="fill-feeder">${ICONS.send} Preencher Feeder no Mercado</button>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "send"))}">Abrir Mercado &gt; Enviar</a>
                    </div>
                </div>
            `;
      }
      return `
            <div class="th-panel">
                <div class="th-panel-title">Cunhagem Automática na Academia</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Intervalo de verificação (segundos)</span>
                        <input class="th-input th-mono" type="number" min="20" max="3600" data-cfg="intervalSec" value="${cfg.intervalSec}">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="mint-now">Cunhar agora</button>
                </div>
            </div>
        `;
    }
    onAction(action) {
      if (action === "mint-now") this.tryMint();
      else if (action === "fill-feeder") this.fillFeederInMarket();
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Math.max(0, Number(target.value) || 0) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const STRATEGIES = [
    { id: "big_to_small", label: "Padrão: as grandes abastecem", desc: "Acima de 5.000 pts envia excedentes para aldeias em evolução." },
    { id: "supply_small", label: "Devolver abastecendo as pequenas", desc: "Prioriza aldeias pequenas antes de redistribuir o resto." },
    { id: "pull_small", label: "Puxar para as pequenas", desc: "Concentra recursos nas aldeias com menor pontuação." },
    { id: "gradual_small", label: "Ajudar as pequenas aos poucos", desc: "Envios moderados sem secar as aldeias grandes." },
    { id: "equalize_all", label: "Igualar entre todas", desc: "Equilibra madeira/argila/ferro proporcionalmente ao armazém." },
    { id: "level_resources", label: "Nivelar os recursos (1:1:1)", desc: "Corrige desequilíbrios entre Madeira, Argila e Ferro." },
    { id: "custom", label: "Personalizado", desc: "Usa a reserva e limites definidos manualmente." }
  ];
  const PULL_KEY = "tribos-hub:pending-build-pull";
  const DEFAULTS$4 = {
    strategy: "big_to_small",
    autoBalance: false,
    intervalMin: 10,
    pullMode: "until_have",
    pullDivision: "closest",
    pullWood: true,
    pullStone: true,
    pullIron: true,
    targetWood: 1e4,
    targetStone: 1e4,
    targetIron: 1e4,
    keepMode: "pct",
    keepWood: 15,
    keepStone: 15,
    keepIron: 15,
    freeMerchantsReserve: 2,
    maxDurationHours: 6,
    minSendAmount: 1e3,
    injectMainBuildButtons: true,
    subtractIncomingForBuild: true
  };
  class ResourceBalancerTool {
    id = "resource-balancer";
    name = "Balanceador & Pedir Recursos";
    shortDesc = "Balanceador (7 estratégias), Pedir Recursos no Mercado e botão 'Pedir' no Edifício Principal.";
    infoBanner = "No Edifício Principal, clica no botão 'Pedir' junto de qualquer edifício sem recursos para puxar exatamente a madeira/argila/ferro em falta no Mercado.";
    category = "recursos";
    screenLabel = "Edifício Principal / Mercado";
    targetScreen = { screen: "market", mode: "call" };
    accent = "#e5a93b";
    icon = ICONS.scale;
    running = false;
    lastSummary = "";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$4);
    }
    matchesScreen(screen, mode) {
      return screen === "main" || screen === "market" && (mode === "call" || mode === "send" || mode === "");
    }
    getSubTabs() {
      return [
        { id: "pedir", label: "Pedir Recursos", icon: ICONS.send },
        { id: "construir", label: "Pedir p/ Construir", icon: ICONS.hammer },
        { id: "balancear", label: "Balanceador (7 Modos)", icon: ICONS.scale }
      ];
    }
    onEnable() {
      this.running = true;
      this.checkPendingBuildPull();
    }
    onDisable() {
      this.running = false;
    }
    inPageMount() {
      const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
      if (screen === "main" && this.getConfig().injectMainBuildButtons) {
        this.injectBuildPullButtons();
      }
      if (screen === "market") {
        this.checkPendingBuildPull();
      }
    }
    inPageUnmount() {
      document.querySelectorAll(".th-build-pull-btn").forEach((el) => el.remove());
    }
    onTick() {
      if (!this.running) return;
      const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
      if (screen === "main" && this.getConfig().injectMainBuildButtons) {
        this.injectBuildPullButtons();
      }
    }
    executeNow() {
      this.fillMarketCallTable();
    }
    /** Injeta botão discreto "Pedir" junto de cada edifício no Edifício Principal */
    injectBuildPullButtons() {
      const res = ResourcesManager.getAll();
      document.querySelectorAll("tr[id^='main_buildrow_']").forEach((row) => {
        if (row.querySelector(".th-build-pull-btn")) return;
        const bld = row.id.replace("main_buildrow_", "");
        const woodCost = Number(row.querySelector(".cost_wood")?.getAttribute("data-cost") ?? 0);
        const stoneCost = Number(row.querySelector(".cost_stone")?.getAttribute("data-cost") ?? 0);
        const ironCost = Number(row.querySelector(".cost_iron")?.getAttribute("data-cost") ?? 0);
        const missWood = Math.max(0, woodCost - res.wood);
        const missStone = Math.max(0, stoneCost - res.stone);
        const missIron = Math.max(0, ironCost - res.iron);
        if (missWood + missStone + missIron <= 0) return;
        const actionCell = row.querySelector("td:last-child");
        if (!actionCell) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "th-build-pull-btn";
        btn.textContent = "Pedir";
        btn.title = `Puxar recursos em falta: M ${missWood.toLocaleString()} · A ${missStone.toLocaleString()} · F ${missIron.toLocaleString()}`;
        btn.style.cssText = `
                margin-left:6px;padding:3px 9px;border-radius:6px;border:1px solid rgba(229,169,59,0.55);
                background:#141b2a;color:#f6ce74;font:700 11px/1.2 sans-serif;cursor:pointer;
            `;
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const payload = {
            building: bld,
            wood: missWood,
            stone: missStone,
            iron: missIron,
            ts: Date.now()
          };
          sessionStorage.setItem(PULL_KEY, JSON.stringify(payload));
          window.location.href = buildGameUrl("market", "call");
        });
        actionCell.appendChild(btn);
      });
    }
    checkPendingBuildPull() {
      const mode = new URLSearchParams(window.location.search).get("mode") ?? "";
      if (mode !== "call") return;
      const raw = sessionStorage.getItem(PULL_KEY);
      if (!raw) return;
      try {
        const p = JSON.parse(raw);
        if (Date.now() - p.ts > 12e4) {
          sessionStorage.removeItem(PULL_KEY);
          return;
        }
        sessionStorage.removeItem(PULL_KEY);
        Store.setToolConfig(this.id, {
          pullMode: "receive",
          pullWood: p.wood > 0,
          pullStone: p.stone > 0,
          pullIron: p.iron > 0,
          targetWood: p.wood,
          targetStone: p.stone,
          targetIron: p.iron
        });
        window.setTimeout(() => this.fillMarketCallTable(), 400);
      } catch {
        sessionStorage.removeItem(PULL_KEY);
      }
    }
    fillMarketCallTable() {
      const table = document.querySelector("#village_list");
      if (!table) {
        this.lastSummary = "Abre Mercado > Pedir recursos para preencher automaticamente.";
        EventBus.emit("toast:show", { message: this.lastSummary, level: "warn" });
        return;
      }
      const cfg = this.getConfig();
      const storageMax = GameData.storageMax ?? 4e5;
      const cur = ResourcesManager.getAll();
      const computeNeed = (enabled, target, current) => {
        if (!enabled) return 0;
        if (cfg.pullMode === "fill_storage") return Math.max(0, storageMax - current);
        if (cfg.pullMode === "all_possible") return 9999999;
        if (cfg.pullMode === "until_have") return Math.max(0, target - current);
        return Math.max(0, target);
      };
      const need = {
        wood: computeNeed(cfg.pullWood, cfg.targetWood, cur.wood),
        stone: computeNeed(cfg.pullStone, cfg.targetStone, cur.stone),
        iron: computeNeed(cfg.pullIron, cfg.targetIron, cur.iron)
      };
      const rows = Array.from(table.querySelectorAll("tr[id^='village_']"));
      let usedVillages = 0;
      for (const row of rows) {
        if (need.wood + need.stone + need.iron <= 0) break;
        const wInp = row.querySelector("input[name*='[wood]'], input.wood");
        const sInp = row.querySelector("input[name*='[stone]'], input.stone");
        const iInp = row.querySelector("input[name*='[iron]'], input.iron");
        const chk = row.querySelector("input[type='checkbox']");
        if (!wInp || !sInp || !iInp) continue;
        const availWood = Number(row.querySelector(".wood")?.textContent?.replace(/\D/g, "") ?? 0);
        const availStone = Number(row.querySelector(".stone")?.textContent?.replace(/\D/g, "") ?? 0);
        const availIron = Number(row.querySelector(".iron")?.textContent?.replace(/\D/g, "") ?? 0);
        const applyKeep = (avail, keepVal) => cfg.keepMode === "pct" ? Math.max(0, Math.floor(avail * (1 - keepVal / 100))) : Math.max(0, avail - keepVal);
        const sendW = Math.min(need.wood, applyKeep(availWood, cfg.keepWood));
        const sendS = Math.min(need.stone, applyKeep(availStone, cfg.keepStone));
        const sendI = Math.min(need.iron, applyKeep(availIron, cfg.keepIron));
        if (sendW + sendS + sendI < cfg.minSendAmount) continue;
        if (chk && !chk.checked) chk.click();
        wInp.value = String(sendW);
        sInp.value = String(sendS);
        iInp.value = String(sendI);
        [wInp, sInp, iInp].forEach((el) => el.dispatchEvent(new Event("input", { bubbles: true })));
        need.wood -= sendW;
        need.stone -= sendS;
        need.iron -= sendI;
        usedVillages++;
      }
      this.lastSummary = `Pedido preenchido em ${usedVillages} aldeia(s)! Revê e clica em 'Pedir recursos'.`;
      ActivityLog.add(this.id, this.name, this.lastSummary, "success");
      EventBus.emit("toast:show", { message: this.lastSummary, level: "success" });
    }
    getRuntimeInfo() {
      return {
        running: this.running,
        statusText: this.lastSummary || (this.running ? "Pronto (Edifício Principal / Mercado)" : "Desligado"),
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "pedir") {
      const cfg = this.getConfig();
      if (activeSubTab === "balancear") {
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Estratégia do Balanceador de Recursos</div>
                    <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px">
                        ${STRATEGIES.map((s) => `
                            <button type="button" class="th-mode-card ${cfg.strategy === s.id ? "is-selected" : ""}" data-tool-action="set-strategy" data-strategy="${s.id}">
                                <div class="th-mode-text">
                                    <strong>${escapeHtml(s.label)}</strong>
                                    <span>${escapeHtml(s.desc)}</span>
                                </div>
                                ${cfg.strategy === s.id ? `<span class="th-in-use">ativa</span>` : ""}
                            </button>
                        `).join("")}
                    </div>
                    <div class="th-form-grid">
                        <label class="th-field"><span>Repetir a cada (minutos)</span><input class="th-input th-mono" type="number" min="5" max="120" data-cfg="intervalMin" value="${cfg.intervalMin}"></label>
                        <div class="th-field" style="justify-content:flex-end">
                            <label class="th-check"><input type="checkbox" data-cfg="autoBalance" ${cfg.autoBalance ? "checked" : ""}><span>Balancear automaticamente no Mercado</span></label>
                        </div>
                    </div>
                </div>
            `;
      }
      if (activeSubTab === "construir") {
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Pedir Recursos para Construir (Edifício Principal)</div>
                    <p class="th-help">Injeta automaticamente um botão dourado <strong>Pedir</strong> ao lado de cada edifício sem recursos no Edifício Principal. Ao clicar, abre o Mercado já preenchido com a diferença exata!</p>
                    <div class="th-check-row" style="margin-top:0;margin-bottom:12px">
                        <label class="th-check"><input type="checkbox" data-cfg="injectMainBuildButtons" ${cfg.injectMainBuildButtons ? "checked" : ""}><span>Mostrar botão "Pedir" junto de cada edifício no Edifício Principal</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="subtractIncomingForBuild" ${cfg.subtractIncomingForBuild ? "checked" : ""}><span>Descontar recursos que já estão a chegar</span></label>
                    </div>
                    <div class="th-btn-row">
                        <a class="th-btn th-btn-primary" href="${escapeHtml(buildGameUrl("main"))}">Abrir Edifício Principal</a>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "call"))}">Abrir Mercado &gt; Pedir</a>
                    </div>
                </div>
            `;
      }
      return `
            <div class="th-panel">
                <div class="th-panel-title">Pedir Recursos no Mercado (mode=call)</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Modo de pedido</span>
                        <select class="th-input" data-cfg="pullMode">
                            <option value="receive" ${cfg.pullMode === "receive" ? "selected" : ""}>Receber quantidade exata</option>
                            <option value="until_have" ${cfg.pullMode === "until_have" ? "selected" : ""}>Até ficar com</option>
                            <option value="fill_storage" ${cfg.pullMode === "fill_storage" ? "selected" : ""}>Encher armazém</option>
                            <option value="all_possible" ${cfg.pullMode === "all_possible" ? "selected" : ""}>Tudo o que der</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Divisão entre aldeias</span>
                        <select class="th-input" data-cfg="pullDivision">
                            <option value="closest" ${cfg.pullDivision === "closest" ? "selected" : ""}>Mais próximas primeiro</option>
                            <option value="proportional" ${cfg.pullDivision === "proportional" ? "selected" : ""}>Proporcional</option>
                            <option value="equal" ${cfg.pullDivision === "equal" ? "selected" : ""}>Igual</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Manter em cada aldeia em</span>
                        <select class="th-input" data-cfg="keepMode">
                            <option value="pct" ${cfg.keepMode === "pct" ? "selected" : ""}>% do armazém</option>
                            <option value="amount" ${cfg.keepMode === "amount" ? "selected" : ""}>Quantidade fixa</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Alvo Madeira</span><input class="th-input th-mono" type="number" min="0" data-cfg="targetWood" value="${cfg.targetWood}"></label>
                    <label class="th-field"><span>Alvo Argila</span><input class="th-input th-mono" type="number" min="0" data-cfg="targetStone" value="${cfg.targetStone}"></label>
                    <label class="th-field"><span>Alvo Ferro</span><input class="th-input th-mono" type="number" min="0" data-cfg="targetIron" value="${cfg.targetIron}"></label>
                    <label class="th-field"><span>Manter Madeira (${cfg.keepMode === "pct" ? "%" : "un"})</span><input class="th-input th-mono" type="number" min="0" data-cfg="keepWood" value="${cfg.keepWood}"></label>
                    <label class="th-field"><span>Manter Argila (${cfg.keepMode === "pct" ? "%" : "un"})</span><input class="th-input th-mono" type="number" min="0" data-cfg="keepStone" value="${cfg.keepStone}"></label>
                    <label class="th-field"><span>Manter Ferro (${cfg.keepMode === "pct" ? "%" : "un"})</span><input class="th-input th-mono" type="number" min="0" data-cfg="keepIron" value="${cfg.keepIron}"></label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="fill-call">${ICONS.play} Preencher pedido no Mercado</button>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "call"))}">Abrir Pedir Recursos</a>
                </div>
                ${this.lastSummary ? `<p class="th-status-msg">${escapeHtml(this.lastSummary)}</p>` : ""}
            </div>
        `;
    }
    onAction(action, target) {
      if (action === "fill-call") {
        this.fillMarketCallTable();
      } else if (action === "set-strategy" && target.dataset.strategy) {
        Store.setToolConfig(this.id, { strategy: target.dataset.strategy });
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS$3 = {
    mode: "off",
    aggressivenessSec: 10,
    buyWood: true,
    buyStone: true,
    buyIron: true,
    minRateWood: 64,
    minRateStone: 64,
    minRateIron: 64,
    buyChunk: 1e3,
    buyLimitMode: "pct",
    buyLimitVal: 85,
    minStock: 1e3,
    sellWood: true,
    sellStone: true,
    sellIron: true,
    maxRateWood: 120,
    maxRateStone: 120,
    maxRateIron: 120,
    sellChunk: 5e3,
    sellReserveMode: "amount",
    sellReserveWood: 5e3,
    sellReserveStone: 5e3,
    sellReserveIron: 5e3,
    progressiveSell: false,
    idlePauseMin: 5,
    dailyRestEnabled: false,
    restStartHour: 0,
    restEndHour: 6
  };
  class PremiumExchangeTool {
    id = "premium-exchange";
    name = "Troca Premium";
    shortDesc = "Compra e venda automática na Bolsa Premium por taxa alvo, frações e descanso diário.";
    infoBanner = "Lê em tempo real as taxas e stocks da Bolsa Premium. Para mundos com Pontos Premium ativos — respeita limites de armazém, reservas e descanso diário.";
    category = "recursos";
    screenLabel = "Mercado > Troca Premium";
    targetScreen = { screen: "market", mode: "exchange" };
    accent = "#a78bfa";
    icon = ICONS.sparkles;
    running = false;
    nextCheckAt = 0;
    tradesCount = 0;
    debugLog = [];
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$3);
    }
    matchesScreen(screen, mode) {
      return screen === "market" && mode === "exchange";
    }
    getSubTabs() {
      return [
        { id: "config", label: "Compra & Venda", icon: ICONS.sliders },
        { id: "ritmo", label: "Ritmo & Descanso", icon: ICONS.clock },
        { id: "debug", label: "Debug Log", icon: ICONS.list, badge: this.debugLog.length || void 0 }
      ];
    }
    onEnable() {
      this.running = true;
      this.nextCheckAt = Date.now() + 2500;
      this.statusText = "A vigiar taxas da Bolsa";
    }
    onDisable() {
      this.running = false;
      this.nextCheckAt = 0;
      this.statusText = "Desligado";
    }
    onTick(now) {
      if (!this.running || now < this.nextCheckAt) return;
      const cfg = this.getConfig();
      this.evaluateExchange(cfg);
      this.nextCheckAt = now + Math.max(5, cfg.aggressivenessSec) * 1e3;
    }
    executeNow() {
      this.evaluateExchange(this.getConfig());
    }
    readExchangeDom() {
      const readNum = (id) => Number(document.getElementById(id)?.textContent?.replace(/\D/g, "") ?? 0);
      return {
        wood: { rate: readNum("premium_exchange_rate_wood"), stock: readNum("premium_exchange_stock_wood") },
        stone: { rate: readNum("premium_exchange_rate_stone"), stock: readNum("premium_exchange_stock_stone") },
        iron: { rate: readNum("premium_exchange_rate_iron"), stock: readNum("premium_exchange_stock_iron") }
      };
    }
    isInRest(cfg) {
      if (!cfg.dailyRestEnabled) return false;
      const h = (/* @__PURE__ */ new Date()).getHours();
      if (cfg.restStartHour === cfg.restEndHour) return false;
      if (cfg.restStartHour < cfg.restEndHour) return h >= cfg.restStartHour && h < cfg.restEndHour;
      return h >= cfg.restStartHour || h < cfg.restEndHour;
    }
    logDebug(msg) {
      this.debugLog.unshift(`[${ServerClock.formatMs().slice(0, 8)}] ${msg}`);
      if (this.debugLog.length > 60) this.debugLog.pop();
    }
    evaluateExchange(cfg) {
      if (CaptchaGuard.check()) return;
      if (cfg.mode === "off") {
        this.statusText = "Troca em modo desativado";
        return;
      }
      if (this.isInRest(cfg)) {
        this.statusText = `Em descanso diário (${cfg.restStartHour}h–${cfg.restEndHour}h)`;
        return;
      }
      const snap = this.readExchangeDom();
      const storageMax = GameData.storageMax ?? 4e5;
      const currentRes = {
        wood: GameData.wood,
        stone: GameData.stone,
        iron: GameData.iron
      };
      if (cfg.mode === "buy") {
        const candidates = [
          { key: "wood", enabled: cfg.buyWood, minRate: cfg.minRateWood },
          { key: "stone", enabled: cfg.buyStone, minRate: cfg.minRateStone },
          { key: "iron", enabled: cfg.buyIron, minRate: cfg.minRateIron }
        ];
        const limitQty = cfg.buyLimitMode === "pct" ? Math.floor(storageMax * cfg.buyLimitVal / 100) : cfg.buyLimitVal;
        for (const c of candidates) {
          if (!c.enabled) continue;
          const info = snap[c.key];
          if (info.rate < c.minRate || info.stock < cfg.minStock) continue;
          const room = Math.max(0, limitQty - currentRes[c.key]);
          const qty = Math.min(cfg.buyChunk, info.stock, room);
          if (qty < info.rate) continue;
          const inp = document.querySelector(`input[name='buy_${c.key}']`);
          const calcBtn = document.querySelector("input.btn-premium-exchange-buy");
          if (inp && calcBtn) {
            inp.value = String(qty);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            calcBtn.click();
            this.tradesCount++;
            this.statusText = `Compra ${c.key}: ${qty} @ ${info.rate}`;
            this.logDebug(this.statusText);
            ActivityLog.add(this.id, this.name, this.statusText, "success");
            return;
          }
        }
        this.statusText = "A aguardar taxa de compra alvo...";
        return;
      }
      const sellCands = [
        { key: "wood", enabled: cfg.sellWood, maxRate: cfg.maxRateWood, resVal: cfg.sellReserveWood },
        { key: "stone", enabled: cfg.sellStone, maxRate: cfg.maxRateStone, resVal: cfg.sellReserveStone },
        { key: "iron", enabled: cfg.sellIron, maxRate: cfg.maxRateIron, resVal: cfg.sellReserveIron }
      ];
      for (const c of sellCands) {
        if (!c.enabled) continue;
        const info = snap[c.key];
        if (info.rate <= 0 || c.maxRate > 0 && info.rate > c.maxRate) continue;
        const keepQty = cfg.sellReserveMode === "pct" ? Math.floor(storageMax * c.resVal / 100) : c.resVal;
        const avail = Math.max(0, currentRes[c.key] - keepQty);
        let qty = Math.min(avail, cfg.sellChunk);
        if (cfg.progressiveSell && c.maxRate > 0 && info.rate < c.maxRate * 0.85) {
          qty = Math.min(avail, Math.round(cfg.sellChunk * 1.5));
        }
        if (qty < info.rate) continue;
        const inp = document.querySelector(`input[name='sell_${c.key}']`);
        const calcBtn = document.querySelector("input.btn-premium-exchange-buy");
        if (inp && calcBtn) {
          inp.value = String(qty);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          calcBtn.click();
          this.tradesCount++;
          this.statusText = `Venda ${c.key}: ${qty} @ ${info.rate}`;
          this.logDebug(this.statusText);
          ActivityLog.add(this.id, this.name, this.statusText, "success");
          return;
        }
      }
      this.statusText = "A aguardar taxa de venda alvo...";
    }
    getRuntimeInfo() {
      const cfg = this.getConfig();
      const sec = this.running && this.nextCheckAt > 0 ? Math.max(0, Math.round((this.nextCheckAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running && cfg.mode !== "off",
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.tradesCount || void 0,
        countdownSec: sec,
        intervalSec: Math.max(5, cfg.aggressivenessSec),
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "config") {
      const cfg = this.getConfig();
      const snap = this.readExchangeDom();
      if (activeSubTab === "debug") {
        return `
                <div class="th-panel">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                        <div class="th-panel-title" style="margin:0">Debug Log (${this.debugLog.length})</div>
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="clear-debug">Limpar</button>
                    </div>
                    ${this.debugLog.length === 0 ? `<p class="th-muted">Sem eventos registados.</p>` : `<pre class="th-textarea th-mono" style="margin:0;white-space:pre-wrap">${escapeHtml(this.debugLog.join("\n"))}</pre>`}
                </div>
            `;
      }
      if (activeSubTab === "ritmo") {
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Ritmo &amp; Descanso Diário</div>
                    <div class="th-form-grid th-grid-3">
                        <label class="th-field">
                            <span>Agressividade (ler taxas a cada)</span>
                            <select class="th-input" data-cfg="aggressivenessSec">
                                <option value="20" ${cfg.aggressivenessSec === 20 ? "selected" : ""}>Conservadora (20s)</option>
                                <option value="10" ${cfg.aggressivenessSec === 10 ? "selected" : ""}>Normal (10s)</option>
                                <option value="5" ${cfg.aggressivenessSec === 5 ? "selected" : ""}>Rápida (5s)</option>
                            </select>
                        </label>
                        <label class="th-field"><span>Pausar às (hora 0–23)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="restStartHour" value="${cfg.restStartHour}"></label>
                        <label class="th-field"><span>Voltar às (hora 0–23)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="restEndHour" value="${cfg.restEndHour}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="dailyRestEnabled" ${cfg.dailyRestEnabled ? "checked" : ""}><span>Ativar descanso diário automático</span></label>
                    </div>
                </div>
            `;
      }
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Madeira (Taxa / Stock)</span><strong class="th-mini-val th-mono" style="color:var(--th-wood)">${snap.wood.rate || "—"} / ${snap.wood.stock.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Argila (Taxa / Stock)</span><strong class="th-mini-val th-mono" style="color:var(--th-clay)">${snap.stone.rate || "—"} / ${snap.stone.stock.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Ferro (Taxa / Stock)</span><strong class="th-mini-val th-mono" style="color:var(--th-iron)">${snap.iron.rate || "—"} / ${snap.iron.stock.toLocaleString()}</strong></div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Modo nesta Aldeia</div>
                <div class="th-chips" style="margin-bottom:12px">
                    <button type="button" class="th-chip ${cfg.mode === "off" ? "is-active" : ""}" data-tool-action="set-mode" data-mode="off">Desativada</button>
                    <button type="button" class="th-chip ${cfg.mode === "buy" ? "is-active" : ""}" data-tool-action="set-mode" data-mode="buy">Compra Automática</button>
                    <button type="button" class="th-chip ${cfg.mode === "sell" ? "is-active" : ""}" data-tool-action="set-mode" data-mode="sell">Venda Automática</button>
                </div>

                <div class="th-form-grid">
                    <div>
                        <div class="th-panel-title">Configurações de Compra</div>
                        <div class="th-inline-controls" style="margin-bottom:8px">
                            <label class="th-check"><input type="checkbox" data-cfg="buyWood" ${cfg.buyWood ? "checked" : ""}><span>Madeira</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="buyStone" ${cfg.buyStone ? "checked" : ""}><span>Argila</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="buyIron" ${cfg.buyIron ? "checked" : ""}><span>Ferro</span></label>
                        </div>
                        <div class="th-form-grid th-grid-3">
                            <label class="th-field"><span>Taxa Mín. M</span><input class="th-input th-mono" type="number" min="1" data-cfg="minRateWood" value="${cfg.minRateWood}"></label>
                            <label class="th-field"><span>Taxa Mín. A</span><input class="th-input th-mono" type="number" min="1" data-cfg="minRateStone" value="${cfg.minRateStone}"></label>
                            <label class="th-field"><span>Taxa Mín. F</span><input class="th-input th-mono" type="number" min="1" data-cfg="minRateIron" value="${cfg.minRateIron}"></label>
                            <label class="th-field"><span>Fração</span><input class="th-input th-mono" type="number" min="100" step="100" data-cfg="buyChunk" value="${cfg.buyChunk}"></label>
                            <label class="th-field"><span>Limite (% arm.)</span><input class="th-input th-mono" type="number" min="10" max="100" data-cfg="buyLimitVal" value="${cfg.buyLimitVal}"></label>
                            <label class="th-field"><span>Stock mín.</span><input class="th-input th-mono" type="number" min="0" data-cfg="minStock" value="${cfg.minStock}"></label>
                        </div>
                    </div>

                    <div>
                        <div class="th-panel-title">Configurações de Venda</div>
                        <div class="th-inline-controls" style="margin-bottom:8px">
                            <label class="th-check"><input type="checkbox" data-cfg="sellWood" ${cfg.sellWood ? "checked" : ""}><span>Madeira</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="sellStone" ${cfg.sellStone ? "checked" : ""}><span>Argila</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="sellIron" ${cfg.sellIron ? "checked" : ""}><span>Ferro</span></label>
                        </div>
                        <div class="th-form-grid th-grid-3">
                            <label class="th-field"><span>Taxa Máx. M</span><input class="th-input th-mono" type="number" min="0" data-cfg="maxRateWood" value="${cfg.maxRateWood}"></label>
                            <label class="th-field"><span>Taxa Máx. A</span><input class="th-input th-mono" type="number" min="0" data-cfg="maxRateStone" value="${cfg.maxRateStone}"></label>
                            <label class="th-field"><span>Taxa Máx. F</span><input class="th-input th-mono" type="number" min="0" data-cfg="maxRateIron" value="${cfg.maxRateIron}"></label>
                            <label class="th-field"><span>Fração</span><input class="th-input th-mono" type="number" min="100" step="100" data-cfg="sellChunk" value="${cfg.sellChunk}"></label>
                            <label class="th-field"><span>Reservar M</span><input class="th-input th-mono" type="number" min="0" data-cfg="sellReserveWood" value="${cfg.sellReserveWood}"></label>
                            <label class="th-field"><span>Reservar A/F</span><input class="th-input th-mono" type="number" min="0" data-cfg="sellReserveStone" value="${cfg.sellReserveStone}"></label>
                        </div>
                        <div class="th-check-row">
                            <label class="th-check"><input type="checkbox" data-cfg="progressiveSell" ${cfg.progressiveSell ? "checked" : ""}><span>Venda progressiva (vende mais quando a taxa cai muito)</span></label>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    onAction(action, target) {
      if (action === "set-mode" && target.dataset.mode) {
        Store.setToolConfig(this.id, { mode: target.dataset.mode });
      } else if (action === "clear-debug") {
        this.debugLog = [];
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" || key === "aggressivenessSec" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS$2 = {
    alertThresholdPct: 85,
    autoAcceptOffers: false,
    receiveRes: "auto",
    payRes: "auto",
    maxRatio: 1,
    maxHours: 24,
    tribeOnly: false,
    fillUpToPct: 95,
    storageReservePct: 10,
    maxTradesPerCycle: 5,
    intervalMin: 30
  };
  function fmtMin(minutes) {
    if (minutes === null) return "—";
    const m = Math.floor(minutes);
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return h > 0 ? `${h}h ${rem}m` : `${rem}m`;
  }
  class MarketTool {
    id = "market-tools";
    name = "Mercado & Ofertas em Massa";
    shortDesc = "Previsão do armazém, alertas de excesso e aceitação automática de ofertas equilibradas.";
    category = "recursos";
    screenLabel = "Mercado / Toda tela";
    targetScreen = { screen: "market", mode: "other_offer" };
    accent = "#f59e0b";
    icon = ICONS.scale;
    running = false;
    lastAlertAt = 0;
    lastOfferCheckAt = 0;
    acceptedCount = 0;
    lastOfferMsg = "";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$2);
    }
    matchesScreen() {
      return true;
    }
    getSubTabs() {
      return [
        { id: "armazem", label: "Armazém & Previsão", icon: ICONS.scale },
        { id: "ofertas", label: "Aceitar Ofertas em Massa", icon: ICONS.refresh, badge: this.acceptedCount || void 0 }
      ];
    }
    onEnable() {
      this.running = true;
    }
    onDisable() {
      this.running = false;
    }
    onTick(now) {
      if (!this.running || CaptchaGuard.check()) return;
      const cfg = this.getConfig();
      if (now - this.lastAlertAt >= 6e4) {
        const forecasts = ResourcesManager.getForecasts();
        const high = Object.entries(forecasts).filter(
          ([, f]) => f.fillPercent !== null && f.fillPercent >= Number(cfg.alertThresholdPct)
        );
        if (high.length > 0) {
          this.lastAlertAt = now;
          const names = high.map(([k]) => ({ wood: "Madeira", stone: "Argila", iron: "Ferro" })[k] ?? k).join(", ");
          ActivityLog.add(this.id, this.name, `Armazém acima de ${cfg.alertThresholdPct}%: ${names}.`, "warn");
        }
      }
      const params = new URLSearchParams(window.location.search);
      if (cfg.autoAcceptOffers && params.get("screen") === "market" && params.get("mode") === "other_offer" && now - this.lastOfferCheckAt >= Math.max(5, cfg.intervalMin) * 6e4) {
        this.lastOfferCheckAt = now;
        this.tryAcceptMatchingOffer(cfg);
      }
    }
    executeNow() {
      this.tryAcceptMatchingOffer(this.getConfig());
    }
    tryAcceptMatchingOffer(cfg) {
      const rows = Array.from(document.querySelectorAll("#market_other_offers tr"));
      if (rows.length === 0) {
        this.lastOfferMsg = "Abre Mercado > Outras ofertas para aceitar ofertas em massa.";
        EventBus.emit("toast:show", { message: this.lastOfferMsg, level: "warn" });
        return;
      }
      const res = ResourcesManager.getAll();
      const lowestKey = res.wood <= res.stone && res.wood <= res.iron ? "wood" : res.stone <= res.iron ? "stone" : "iron";
      const highestKey = res.wood >= res.stone && res.wood >= res.iron ? "wood" : res.stone >= res.iron ? "stone" : "iron";
      const want = cfg.receiveRes === "auto" ? lowestKey : cfg.receiveRes;
      const pay = cfg.payRes === "auto" ? highestKey : cfg.payRes;
      for (const row of rows) {
        const form = row.querySelector("form[action*='accept_offer']");
        if (!form) continue;
        const cells = Array.from(row.querySelectorAll("td"));
        const ratioText = cells.find((c) => /\d+[.,]\d+/.test(c.textContent ?? ""))?.textContent?.trim() ?? "1";
        const ratio = parseFloat(ratioText.replace(",", "."));
        if (Number.isFinite(ratio) && ratio > cfg.maxRatio) continue;
        const durText = cells.find((c) => /\d+:\d{2}:\d{2}/.test(c.textContent ?? ""))?.textContent?.trim() ?? "";
        const hours = durText ? Number(durText.split(":")[0]) : 0;
        if (hours > cfg.maxHours) continue;
        const offerHtml = cells[0]?.innerHTML ?? "";
        const forHtml = cells[1]?.innerHTML ?? "";
        if (!offerHtml.includes(want) || !forHtml.includes(pay)) continue;
        const submit = form.querySelector("input[type='submit']");
        if (submit) {
          submit.click();
          this.acceptedCount++;
          this.lastOfferMsg = `Oferta aceite (${want} por ${pay} · rácio ${ratioText})!`;
          ActivityLog.add(this.id, this.name, this.lastOfferMsg, "success");
          EventBus.emit("toast:show", { message: this.lastOfferMsg, level: "success" });
          return;
        }
      }
      this.lastOfferMsg = `Nenhuma oferta compatível (${want} por ${pay} <= rácio ${cfg.maxRatio}).`;
      EventBus.emit("toast:show", { message: this.lastOfferMsg, level: "info" });
    }
    getRuntimeInfo() {
      const forecasts = ResourcesManager.getForecasts();
      const maxPct = Math.round(Math.max(
        forecasts.wood.fillPercent ?? 0,
        forecasts.stone.fillPercent ?? 0,
        forecasts.iron.fillPercent ?? 0
      ));
      return {
        running: this.running,
        statusText: maxPct > 0 ? `Armazém máx. ${maxPct}%` : "Pronto",
        badge: this.acceptedCount || void 0,
        alert: maxPct >= Number(this.getConfig().alertThresholdPct),
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "armazem") {
      const cfg = this.getConfig();
      if (activeSubTab === "ofertas") {
        const resOpts = (val) => `
                <option value="auto" ${val === "auto" ? "selected" : ""}>Automático (equilibrar)</option>
                <option value="wood" ${val === "wood" ? "selected" : ""}>Madeira</option>
                <option value="stone" ${val === "stone" ? "selected" : ""}>Argila</option>
                <option value="iron" ${val === "iron" ? "selected" : ""}>Ferro</option>
            `;
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Aceitar Ofertas em Massa (Outras Ofertas)</div>
                    <div class="th-form-grid th-grid-3">
                        <label class="th-field"><span>Recebe</span><select class="th-input" data-cfg="receiveRes">${resOpts(cfg.receiveRes)}</select></label>
                        <label class="th-field"><span>Paga com</span><select class="th-input" data-cfg="payRes">${resOpts(cfg.payRes)}</select></label>
                        <label class="th-field"><span>Razão máxima</span><input class="th-input th-mono" type="number" step="0.1" min="0.5" max="2" data-cfg="maxRatio" value="${cfg.maxRatio}"></label>
                        <label class="th-field"><span>Tempo máximo (horas)</span><input class="th-input th-mono" type="number" min="1" max="72" data-cfg="maxHours" value="${cfg.maxHours}"></label>
                        <label class="th-field"><span>Encher armazém até (%)</span><input class="th-input th-mono" type="number" min="50" max="100" data-cfg="fillUpToPct" value="${cfg.fillUpToPct}"></label>
                        <label class="th-field"><span>Reserva do armazém (%)</span><input class="th-input th-mono" type="number" min="0" max="80" data-cfg="storageReservePct" value="${cfg.storageReservePct}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="autoAcceptOffers" ${cfg.autoAcceptOffers ? "checked" : ""}><span>Aceitar ofertas compatíveis automaticamente quando em Outras Ofertas</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="tribeOnly" ${cfg.tribeOnly ? "checked" : ""}><span>Apenas ofertas da minha tribo</span></label>
                    </div>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="accept-now">Aceitar oferta agora</button>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "other_offer"))}">Abrir Outras Ofertas</a>
                    </div>
                    ${this.lastOfferMsg ? `<p class="th-status-msg">${escapeHtml(this.lastOfferMsg)}</p>` : ""}
                </div>
            `;
      }
      const forecasts = ResourcesManager.getForecasts();
      const items = [
        ["wood", "Madeira", "var(--th-wood)"],
        ["stone", "Argila", "var(--th-clay)"],
        ["iron", "Ferro", "var(--th-iron)"]
      ];
      const bars = items.map(([key, label, color]) => {
        const f = forecasts[key];
        const pct = Math.round(f.fillPercent ?? 0);
        return `
                <div class="th-res-item">
                    <div class="th-res-head">
                        <span>${label}</span>
                        <span class="th-mono"><strong>${f.amount.toLocaleString()}</strong> / ${f.storageMax ? f.storageMax.toLocaleString() : "—"} (${pct}%)</span>
                    </div>
                    <div class="th-progress-track">
                        <div class="th-progress-fill" style="width:${pct}%;background:${color}"></div>
                    </div>
                    <div class="th-res-meta">
                        <span>Produção: ${f.productionPerHour !== null ? `${f.productionPerHour.toLocaleString()}/h` : "—"}</span>
                        <span>Enche em: ${fmtMin(f.minutesUntilFull)}</span>
                    </div>
                </div>
            `;
      }).join("");
      return `
            <div class="th-panel">
                <div class="th-panel-title">Estado do Armazém</div>
                ${bars}
                <div class="th-btn-row" style="margin-top:14px">
                    <a class="th-btn th-btn-primary" href="${escapeHtml(buildGameUrl("market", "other_offer"))}">Outras Ofertas</a>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "send"))}">Enviar Recursos</a>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "exchange"))}">Troca Premium</a>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Alertas de Armazém</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Alertar quando armazém atingir (%)</span>
                        <input class="th-input th-mono" type="number" min="50" max="100" data-cfg="alertThresholdPct" value="${cfg.alertThresholdPct}">
                    </label>
                </div>
            </div>
        `;
    }
    onAction(action) {
      if (action === "accept-now") this.tryAcceptMatchingOffer(this.getConfig());
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS$1 = {
    sumProductionWarehouse: true,
    autoRecruitNobles: false,
    nobleIntervalSec: 120,
    maxNoblesToQueue: 1,
    savedGroupsJson: ""
  };
  class AccountUtilitiesTool {
    id = "account-utilities";
    name = "Somar Armazéns & Nobres";
    shortDesc = "Soma total de recursos na Visão Produção, recrutamento automático de Nobres e backup de grupos.";
    infoBanner = "Em Visão Geral > Produção calcula automaticamente o total de Madeira, Argila e Ferro de toda a conta. Na Academia pode recrutar nobres automaticamente.";
    category = "utilidades";
    screenLabel = "Produção / Academia";
    targetScreen = { screen: "overview_villages", mode: "prod" };
    accent = "#e5a93b";
    icon = ICONS.layers;
    running = false;
    lastNobleCheck = 0;
    recruitedNobles = 0;
    lastTotals = null;
    groupsExportText = "";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$1);
    }
    matchesScreen(screen, mode) {
      return screen === "overview_villages" && (mode === "prod" || mode === "groups" || mode === "") || screen === "snob";
    }
    getSubTabs() {
      return [
        { id: "armazens", label: "Somar Armazéns", icon: ICONS.layers },
        { id: "nobres", label: "Recrutar Nobres", icon: ICONS.castle, badge: this.recruitedNobles || void 0 },
        { id: "grupos", label: "Exportar Grupos", icon: ICONS.cloud }
      ];
    }
    onEnable() {
      this.running = true;
      this.injectProductionSummary();
    }
    onDisable() {
      this.running = false;
      document.getElementById("th-prod-sum-bar")?.remove();
    }
    inPageMount() {
      this.injectProductionSummary();
    }
    inPageUnmount() {
      document.getElementById("th-prod-sum-bar")?.remove();
    }
    onTick(now) {
      if (!this.running || CaptchaGuard.check()) return;
      const cfg = this.getConfig();
      const params = new URLSearchParams(window.location.search);
      const screen = params.get("screen") ?? "";
      if (screen === "overview_villages" && cfg.sumProductionWarehouse) {
        this.injectProductionSummary();
      }
      if (screen === "snob" && cfg.autoRecruitNobles && now - this.lastNobleCheck >= Math.max(30, cfg.nobleIntervalSec) * 1e3) {
        this.lastNobleCheck = now;
        this.tryRecruitNoble(cfg);
      }
    }
    executeNow() {
      const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
      if (screen === "snob") this.tryRecruitNoble(this.getConfig());
      else this.injectProductionSummary();
    }
    computeProductionTotals() {
      const table = document.getElementById("production_table");
      if (!table) return null;
      let villages = 0;
      let wood = 0;
      let stone = 0;
      let iron = 0;
      let storageTotal = 0;
      table.querySelectorAll("tbody tr.nowrap, tbody tr.row_a, tbody tr.row_b").forEach((row) => {
        const w = Number(row.querySelector(".res.wood")?.textContent?.replace(/\D/g, "") ?? 0);
        const s = Number(row.querySelector(".res.stone")?.textContent?.replace(/\D/g, "") ?? 0);
        const i = Number(row.querySelector(".res.iron")?.textContent?.replace(/\D/g, "") ?? 0);
        if (w + s + i === 0 && !row.querySelector(".res.wood")) return;
        villages++;
        wood += w;
        stone += s;
        iron += i;
        const cells = Array.from(row.querySelectorAll("td"));
        const stCell = cells[4]?.textContent?.replace(/\D/g, "");
        if (stCell) storageTotal += Number(stCell);
      });
      if (villages === 0) return null;
      return { villages, wood, stone, iron, storageTotal };
    }
    injectProductionSummary() {
      if (!this.getConfig().sumProductionWarehouse) return;
      const totals = this.computeProductionTotals();
      if (!totals) return;
      this.lastTotals = totals;
      const table = document.getElementById("production_table");
      if (!table || !table.parentElement) return;
      let bar = document.getElementById("th-prod-sum-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "th-prod-sum-bar";
        bar.style.cssText = `
                display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;
                margin:8px 0;padding:10px 14px;border-radius:10px;
                background:#0e131e;border:1px solid rgba(229,169,59,0.4);color:#f3f6fb;
                font:600 12px/1.4 "Segoe UI",system-ui,sans-serif;
            `;
        table.parentElement.insertBefore(bar, table);
      }
      const totalAll = totals.wood + totals.stone + totals.iron;
      bar.innerHTML = `
            <span style="color:#f6ce74;font-weight:800">TRIBOS HUB · Soma de Armazéns (${totals.villages} aldeias)</span>
            <span style="font-family:Consolas,monospace">
                Madeira: <strong style="color:#d29756">${totals.wood.toLocaleString()}</strong> ·
                Argila: <strong style="color:#de7550">${totals.stone.toLocaleString()}</strong> ·
                Ferro: <strong style="color:#a8bbd0">${totals.iron.toLocaleString()}</strong> ·
                Total: <strong style="color:#2dd4bf">${totalAll.toLocaleString()}</strong>
            </span>
        `;
    }
    tryRecruitNoble(cfg) {
      const trainBtn = document.querySelector(
        "#snob_train_form a.btn-recruit, a[href*='action=train'][href*='snob'], input[type='submit'][value*='Nobre']"
      );
      if (!trainBtn) return;
      const inQueue = document.querySelectorAll("#trainqueue_snob tr.sortable_row").length;
      if (inQueue >= Math.max(1, cfg.maxNoblesToQueue)) return;
      trainBtn.click();
      this.recruitedNobles++;
      ActivityLog.add(this.id, this.name, `Ordem de recrutamento de Nobre enviada (#${this.recruitedNobles}).`, "success");
      EventBus.emit("toast:show", { message: "Nobre colocado em recrutamento!", level: "success" });
    }
    scanGroupsFromDom() {
      const items = [];
      const groupMap = /* @__PURE__ */ new Map();
      document.querySelectorAll("#group_assign_table tr").forEach((row) => {
        const coord = row.textContent?.match(/\b\d{3}\|\d{3}\b/)?.[0];
        if (!coord) return;
        const grpCell = row.querySelector("td:nth-child(4)");
        const names = (grpCell?.textContent ?? "").split(";").map((s) => s.trim()).filter(Boolean);
        for (const g of names) {
          const list = groupMap.get(g) ?? [];
          list.push(coord);
          groupMap.set(g, list);
        }
      });
      for (const [name, coords] of groupMap.entries()) {
        items.push({ name, coords });
      }
      this.groupsExportText = JSON.stringify(items, null, 2);
      Store.setToolConfig(this.id, { savedGroupsJson: this.groupsExportText });
      EventBus.emit("toast:show", {
        message: items.length > 0 ? `${items.length} grupo(s) exportado(s)!` : "Abre Visão Geral > Grupos para extrair os grupos.",
        level: items.length > 0 ? "success" : "warn"
      });
    }
    getRuntimeInfo() {
      return {
        running: this.running,
        statusText: this.lastTotals ? `${this.lastTotals.villages} aldeias somadas` : this.running ? "Ativo" : "Desligado",
        canExecuteNow: true
      };
    }
    renderTab(activeSubTab = "armazens") {
      const cfg = this.getConfig();
      if (activeSubTab === "nobres") {
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Recrutar Nobres Automaticamente (Academia)</div>
                    <div class="th-form-grid">
                        <label class="th-field"><span>Intervalo de verificação (segundos)</span><input class="th-input th-mono" type="number" min="30" max="1800" data-cfg="nobleIntervalSec" value="${cfg.nobleIntervalSec}"></label>
                        <label class="th-field"><span>Máx. nobres simultâneos na fila</span><input class="th-input th-mono" type="number" min="1" max="5" data-cfg="maxNoblesToQueue" value="${cfg.maxNoblesToQueue}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="autoRecruitNobles" ${cfg.autoRecruitNobles ? "checked" : ""}><span>Recrutar Nobres automaticamente quando estiver na Academia</span></label>
                    </div>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="recruit-noble">Recrutar Nobre agora</button>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("snob"))}">Abrir Academia</a>
                    </div>
                </div>
            `;
      }
      if (activeSubTab === "grupos") {
        const text = this.groupsExportText || cfg.savedGroupsJson;
        return `
                <div class="th-panel">
                    <div class="th-panel-title">Exportar / Guardar Grupos de Aldeias</div>
                    <p class="th-help">Abre <strong>Visão Geral &gt; Grupos</strong> e clica em <strong>Extrair grupos da tela</strong> para gerar um backup estruturado por coordenadas.</p>
                    <textarea class="th-textarea th-mono" rows="7" readonly>${escapeHtml(text || "Sem grupos extraídos ainda.")}</textarea>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="scan-groups">Extrair grupos da tela</button>
                        <button type="button" class="th-btn th-btn-ghost" data-tool-action="copy-groups">Copiar JSON</button>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("overview_villages", "groups"))}">Abrir Grupos</a>
                    </div>
                </div>
            `;
      }
      const t = this.lastTotals;
      return `
            <div class="th-panel">
                <div class="th-panel-title">Somar Recursos do Armazém (Visão Produção)</div>
                ${t ? `
                    <div class="th-kpi-row">
                        <div class="th-mini-stat"><span class="th-mini-label">Madeira Total (${t.villages} ald.)</span><strong class="th-mini-val th-mono" style="color:var(--th-wood)">${t.wood.toLocaleString()}</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Argila Total</span><strong class="th-mini-val th-mono" style="color:var(--th-clay)">${t.stone.toLocaleString()}</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Ferro Total</span><strong class="th-mini-val th-mono" style="color:var(--th-iron)">${t.iron.toLocaleString()}</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Total Combinado</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${(t.wood + t.stone + t.iron).toLocaleString()}</strong></div>
                    </div>
                ` : `<p class="th-muted">Abre <strong>Visão Geral &gt; Produção</strong> para somar os armazéns de toda a conta.</p>`}
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="sumProductionWarehouse" ${cfg.sumProductionWarehouse ? "checked" : ""}><span>Injetar barra de soma total diretamente acima da tabela de Produção</span></label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="sum-now">Atualizar soma agora</button>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("overview_villages", "prod"))}">Abrir Visão Produção</a>
                </div>
            </div>
        `;
    }
    onAction(action) {
      if (action === "sum-now") this.injectProductionSummary();
      else if (action === "recruit-noble") this.tryRecruitNoble(this.getConfig());
      else if (action === "scan-groups") this.scanGroupsFromDom();
      else if (action === "copy-groups") {
        const text = this.groupsExportText || this.getConfig().savedGroupsJson;
        if (text) {
          void navigator.clipboard?.writeText(text);
          EventBus.emit("toast:show", { message: "JSON de grupos copiado!", level: "success" });
        }
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : Number(target.value);
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS = {
    recruitGroup: "",
    dismissGroup: "",
    cycleIntervalMin: 30,
    maxNoblesPerCycle: 1
  };
  class FlagFarmerTool {
    id = "flag-farmer";
    name = "Farmar Bandeiras";
    shortDesc = "Automatiza ciclos de recrutar e dispensar nobres por grupo para ganhar bandeiras.";
    infoBanner = "Define o grupo para recrutar e o grupo para dispensar nobres. Em cada ciclo executa na Academia ou ecrã de dispensa sem interferir com comandos críticos.";
    category = "utilidades";
    screenLabel = "Academia / Dispensa";
    targetScreen = { screen: "snob" };
    accent = "#10b981";
    icon = ICONS.flag;
    running = false;
    nextCycleAt = 0;
    lastCycleAt = null;
    totalCycles = 0;
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS);
    }
    matchesScreen(screen) {
      return screen === "snob" || screen === "train";
    }
    onEnable() {
      this.running = true;
      this.nextCycleAt = Date.now() + 5e3;
      this.statusText = "A aguardar ciclo";
    }
    onDisable() {
      this.running = false;
      this.nextCycleAt = 0;
      this.statusText = "Desligado";
    }
    onTick(now) {
      if (!this.running || now < this.nextCycleAt || CaptchaGuard.check()) return;
      const cfg = this.getConfig();
      this.runCycle(cfg);
      this.nextCycleAt = now + Math.max(5, cfg.cycleIntervalMin) * 6e4;
    }
    executeNow() {
      this.runCycle(this.getConfig());
    }
    runCycle(cfg) {
      if (!cfg.recruitGroup.trim() && !cfg.dismissGroup.trim()) {
        this.statusText = "Define pelo menos um grupo antes de executar";
        EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
        return;
      }
      const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
      if (screen === "snob" && cfg.recruitGroup.trim()) {
        const btn = document.querySelector("a[href*='action=train'][href*='snob']");
        if (btn) {
          btn.click();
          this.totalCycles++;
          this.lastCycleAt = Date.now();
          this.statusText = `Ciclo #${this.totalCycles}: nobre recrutado`;
          ActivityLog.add(this.id, this.name, this.statusText, "success");
          return;
        }
      }
      this.lastCycleAt = Date.now();
      this.statusText = "A aguardar recursos ou ecrã de Academia";
    }
    getRuntimeInfo() {
      const cfg = this.getConfig();
      const cd = this.running && this.nextCycleAt > 0 ? Math.max(0, Math.round((this.nextCycleAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.totalCycles || void 0,
        countdownSec: cd,
        intervalSec: Math.max(5, cfg.cycleIntervalMin) * 60,
        lastRunAt: this.lastCycleAt,
        canExecuteNow: true
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Ciclos executados</span><strong class="th-mini-val th-mono">${this.totalCycles}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Intervalo</span><strong class="th-mini-val th-mono">${cfg.cycleIntervalMin} min</strong></div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Configuração de Farmar Bandeiras</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Grupo para recrutar nobres</span><input class="th-input" type="text" data-cfg="recruitGroup" value="${escapeHtml(cfg.recruitGroup)}" placeholder="Ex.: FarmBandeiras"></label>
                    <label class="th-field"><span>Grupo para dispensar nobres</span><input class="th-input" type="text" data-cfg="dismissGroup" value="${escapeHtml(cfg.dismissGroup)}" placeholder="Ex.: DispensarNobres"></label>
                    <label class="th-field"><span>Intervalo entre ciclos (min)</span><input class="th-input th-mono" type="number" min="5" max="240" data-cfg="cycleIntervalMin" value="${cfg.cycleIntervalMin}"></label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="run-now">Executar ciclo agora</button>
                </div>
            </div>
        `;
    }
    onAction(action) {
      if (action === "run-now") this.runCycle(this.getConfig());
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "number" ? Math.max(1, Number(target.value) || 30) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const NOTE_LIMIT = 5e3;
  class ReportNotesTool {
    id = "report-notes";
    name = "Notas de Relatórios";
    shortDesc = "Guarda notas locais por relatório em IndexedDB com pesquisa e histórico.";
    category = "utilidades";
    screenLabel = "Relatórios";
    targetScreen = { screen: "report" };
    accent = "#8b5cf6";
    icon = ICONS.note;
    statusMsg = "";
    notesCache = [];
    loaded = false;
    async ensureLoaded() {
      if (this.loaded) return;
      this.loaded = true;
      this.notesCache = (await HubDB.getReportNotes(Store.getScope())).sort((a, b) => b.updatedAt - a.updatedAt);
      ToolEngine.notifyUpdate();
    }
    getCurrentReportId() {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("view");
      if (params.get("screen") !== "report" || !id || !/^\d+$/.test(id)) return null;
      return id;
    }
    matchesScreen(screen) {
      return screen === "report";
    }
    getRuntimeInfo() {
      return {
        running: Boolean(this.getCurrentReportId()),
        statusText: `${this.notesCache.length} nota(s) guardada(s)`,
        badge: this.notesCache.length > 0 ? this.notesCache.length : void 0
      };
    }
    renderTab() {
      void this.ensureLoaded();
      const reportId = this.getCurrentReportId();
      const current = reportId ? this.notesCache.find((n) => n.reportId === reportId)?.text ?? "" : "";
      const savedHtml = this.notesCache.length ? this.notesCache.slice(0, 15).map((n) => `
                <div class="th-note-row">
                    <div>
                        <a class="th-link" href="${escapeHtml(buildGameUrl("report", void 0, { view: n.reportId }))}">Relatório #${escapeHtml(n.reportId)}</a>
                        <p class="th-muted" style="margin:4px 0 0">${escapeHtml(n.text.slice(0, 140))}${n.text.length > 140 ? "…" : ""}</p>
                    </div>
                    <button class="th-btn th-btn-ghost th-btn-xs" type="button" data-tool-action="delete-note" data-report-id="${escapeHtml(n.reportId)}">Apagar</button>
                </div>
            `).join("") : `<p class="th-muted">Ainda não tens notas guardadas neste mundo.</p>`;
      return `
            <div class="th-panel">
                <div class="th-panel-title">${reportId ? `Nota do Relatório #${escapeHtml(reportId)}` : "Editor de Nota"}</div>
                ${reportId ? `
                    <textarea class="th-textarea" rows="5" maxlength="${NOTE_LIMIT}" data-report-note-input placeholder="Escreve notas sobre tropas inimigas, muralha, igreja, etc...">${escapeHtml(current)}</textarea>
                    <div class="th-btn-row">
                        <button class="th-btn th-btn-primary" type="button" data-tool-action="save-note">Guardar nota</button>
                    </div>
                ` : `<p class="th-muted">Abre um relatório específico no jogo para criar ou editar a respetiva nota.</p>`}
                ${this.statusMsg ? `<p class="th-status-msg">${escapeHtml(this.statusMsg)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Notas Guardadas (${this.notesCache.length})</div>
                ${savedHtml}
            </div>
        `;
    }
    async onAction(action, target, container) {
      const scope = Store.getScope();
      if (action === "save-note") {
        const reportId = this.getCurrentReportId();
        if (!reportId) return;
        const text = container.querySelector("[data-report-note-input]")?.value ?? "";
        const rec = {
          key: `${scope}:${reportId}`,
          scope,
          reportId,
          text,
          updatedAt: Date.now()
        };
        await HubDB.putReportNote(rec);
        this.notesCache = [rec, ...this.notesCache.filter((n) => n.reportId !== reportId)];
        this.statusMsg = `Nota do relatório #${reportId} guardada em IndexedDB.`;
        ActivityLog.add(this.id, this.name, this.statusMsg, "success");
      } else if (action === "delete-note") {
        const id = target.dataset.reportId;
        if (!id) return;
        await HubDB.deleteReportNote(`${scope}:${id}`);
        this.notesCache = this.notesCache.filter((n) => n.reportId !== id);
        this.statusMsg = `Nota #${id} removida.`;
      }
    }
  }
  class QuickShortcutsTool {
    id = "quick-shortcuts";
    name = "Atalhos & Coordenadas";
    shortDesc = "Navegação rápida entre ecrãs do jogo e cópia de coordenadas / BB-code.";
    category = "utilidades";
    screenLabel = "Toda tela";
    accent = "#a855f7";
    icon = ICONS.zap;
    statusMsg = "";
    matchesScreen() {
      return true;
    }
    getRuntimeInfo() {
      return {
        running: false,
        statusText: GameData.villageCoord ?? "Pronto"
      };
    }
    renderTab() {
      const coord = GameData.villageCoord ?? "indisponível";
      const [x, y] = GameData.villageCoord?.split("|") ?? [];
      const mapUrl = buildGameUrl("map", void 0, x && y ? { x, y } : {});
      const shortcuts = [
        ["Edifício Principal", buildGameUrl("main")],
        ["Assistente de Farm", buildGameUrl("am_farm")],
        ["Praça de Reunião", buildGameUrl("place")],
        ["Coleta", buildGameUrl("place", "scavenge")],
        ["Recrutamento", buildGameUrl("train")],
        ["Academia", buildGameUrl("snob")],
        ["Mercado", buildGameUrl("market")],
        ["Troca Premium", buildGameUrl("market", "exchange")],
        ["Ataques a Chegar", buildGameUrl("overview_villages", "incomings")],
        ["Visão de Tropas", buildGameUrl("overview_villages", "units")],
        ["Relatórios", buildGameUrl("report")],
        ["Mapa", mapUrl]
      ];
      const grid = shortcuts.map(
        ([label, href]) => `<a class="th-shortcut-chip" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`
      ).join("");
      return `
            <div class="th-panel">
                <div class="th-panel-title">Aldeia Atual</div>
                <p><strong>${escapeHtml(GameData.villageDisplayName || GameData.villageName || "Não identificada")}</strong> · <code>${escapeHtml(coord)}</code></p>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="copy-coord">Copiar Coordenadas</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="copy-bb">Copiar BB-Code [coord]</button>
                </div>
                ${this.statusMsg ? `<p class="th-status-msg">${escapeHtml(this.statusMsg)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Atalhos Rápidos</div>
                <div class="th-shortcut-grid">${grid}</div>
            </div>
        `;
    }
    async onAction(action) {
      const coord = GameData.villageCoord;
      if (!coord) {
        this.statusMsg = "Coordenadas indisponíveis nesta página.";
        return;
      }
      const text = action === "copy-bb" ? `[coord]${coord}[/coord]` : coord;
      try {
        await navigator.clipboard.writeText(text);
        this.statusMsg = `Copiado: ${text}`;
      } catch {
        this.statusMsg = `Texto: ${text}`;
      }
    }
  }
  function registerAllTools() {
    const tools = [
      // Início & Farm
      new ClandestineFarmTool(),
      new AutoFarmTool(),
      new BuilderTool(),
      new RecruitTool(),
      new ScavengeTool(),
      // Suíte de Defesa Especializada
      new AttackRenamerTool(),
      new TroopDodgeTool(),
      new CancelSnipeTool(),
      new SupportSnipeTool(),
      new BacktimeDodgeTool(),
      new MassSupportRulesTool(),
      new MapVisualsTool(),
      new SecurityAlertsTool(),
      // Ataque & Operações
      new PrecisionSchedulerTool(),
      new FarmPlayersTool(),
      new FakesTool(),
      // Recursos & Gestão
      new MintCoinsTool(),
      new ResourceBalancerTool(),
      new PremiumExchangeTool(),
      new MarketTool(),
      // Utilidades
      new AccountUtilitiesTool(),
      new FlagFarmerTool(),
      new ReportNotesTool(),
      new QuickShortcutsTool()
    ];
    for (const tool of tools) {
      ToolEngine.register(tool);
    }
  }
  const RING_RADIUS = 18;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  function formatCountdown(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, "0")}`;
  }
  class DockBar {
    el;
    activePage = "overview";
    maxCountdownByTool = /* @__PURE__ */ new Map();
    onToggleWindow;
    onOpenPage;
    onOpenCommandPalette;
    constructor(onToggleWindow, onOpenPage, onOpenCommandPalette) {
      this.onToggleWindow = onToggleWindow;
      this.onOpenPage = onOpenPage;
      this.onOpenCommandPalette = onOpenCommandPalette;
      this.el = document.createElement("div");
      this.el.className = "th-dock th-dock-bottom th-dock-md";
      this.el.addEventListener("click", (e) => this.handleClick(e));
      this.render();
    }
    getElement() {
      return this.el;
    }
    setActivePage(page) {
      this.activePage = page;
      this.render();
    }
    handleClick(e) {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-dock-brand]")) {
        this.onToggleWindow();
        return;
      }
      if (target.closest("[data-dock-cmd]")) {
        this.onOpenCommandPalette?.();
        return;
      }
      if (target.closest("[data-dock-collapse]")) {
        Store.update({ dockCollapsed: !Store.load().dockCollapsed });
        this.render();
        return;
      }
      const navBtn = target.closest("[data-dock-page]");
      if (navBtn?.dataset.dockPage) {
        this.onOpenPage(navBtn.dataset.dockPage);
        return;
      }
      const toolBtn = target.closest("[data-dock-tool]");
      if (toolBtn?.dataset.dockTool) {
        this.onOpenPage(`tool:${toolBtn.dataset.dockTool}`);
      }
    }
    /** Atualização leve a cada 1s para animar contadores e anéis de progresso SVG sem reconstruir a Dock */
    updateLiveTimers() {
      const settings = Store.load();
      if (settings.dockCollapsed) return;
      const buttons = this.el.querySelectorAll("[data-dock-tool]");
      buttons.forEach((btn) => {
        const toolId = btn.dataset.dockTool;
        if (!toolId) return;
        const tool = ToolEngine.getById(toolId);
        if (!tool) return;
        const info = tool.getRuntimeInfo();
        const timerEl = btn.querySelector("[data-dock-timer]");
        const ringFg = btn.querySelector("[data-dock-ring-fg]");
        const hasCd = info.countdownSec != null && info.countdownSec > 0;
        if (timerEl) {
          timerEl.textContent = hasCd ? formatCountdown(info.countdownSec) : "";
          timerEl.style.display = hasCd ? "" : "none";
        }
        if (ringFg) {
          const pct = this.computeProgressPct(toolId, info.progressPct, info.countdownSec, info.intervalSec);
          if (pct !== null) {
            const offset = RING_CIRCUMFERENCE * (1 - pct / 100);
            ringFg.style.strokeDashoffset = offset.toFixed(1);
          }
        }
      });
    }
    computeProgressPct(toolId, explicitPct, countdownSec, intervalSec) {
      if (typeof explicitPct === "number" && Number.isFinite(explicitPct)) {
        return Math.max(0, Math.min(100, explicitPct));
      }
      if (countdownSec == null || countdownSec <= 0) {
        this.maxCountdownByTool.delete(toolId);
        return null;
      }
      const observed = this.maxCountdownByTool.get(toolId) ?? 0;
      const total = Math.max(intervalSec ?? 0, observed, countdownSec, 1);
      if (total > observed) this.maxCountdownByTool.set(toolId, total);
      const pct = (total - countdownSec) / total * 100;
      return Math.max(4, Math.min(100, pct));
    }
    render() {
      const settings = Store.load();
      const paused = ToolEngine.isGlobalPaused();
      const captcha = ToolEngine.isCaptchaDetected();
      const isVertical = settings.dockPosition === "left" || settings.dockPosition === "right";
      this.el.className = `th-dock th-dock-${settings.dockPosition} th-dock-${settings.dockSize}`;
      const brandClass = captcha ? "th-dock-brand is-alert" : paused ? "th-dock-brand is-paused" : "th-dock-brand";
      const allTools = ToolEngine.getAll();
      const dockTools = allTools.filter(
        (t) => settings.pinnedDock.includes(t.id) || Store.isToolEnabled(t.id)
      );
      const collapseIcon = isVertical ? settings.dockCollapsed ? settings.dockPosition === "left" ? ICONS.chevronRight : ICONS.chevronLeft : settings.dockPosition === "left" ? ICONS.chevronLeft : ICONS.chevronRight : settings.dockCollapsed ? ICONS.chevronUp : ICONS.chevronDown;
      const itemsHtml = settings.dockCollapsed ? "" : `
                <div class="th-dock-divider"></div>
                <div class="th-dock-items">
                    <button type="button" class="th-dock-btn ${this.activePage === "overview" ? "is-current" : ""}"
                        data-dock-page="overview" title="Visão Geral">${ICONS.grid}</button>
                    <button type="button" class="th-dock-btn ${this.activePage === "analytics" ? "is-current" : ""}"
                        data-dock-page="analytics" title="Analytics & Gráficos">${ICONS.chart}</button>
                    <button type="button" class="th-dock-btn" data-dock-cmd title="Paleta de Comandos (Ctrl+K)">${ICONS.command}</button>
                    <div class="th-dock-divider"></div>
                    ${dockTools.map((tool) => {
      const enabled = Store.isToolEnabled(tool.id);
      const info = tool.getRuntimeInfo();
      const isCurrent = this.activePage === `tool:${tool.id}`;
      const cls = [
        "th-dock-btn",
        isCurrent ? "is-current" : "",
        enabled ? "is-enabled" : "",
        info.running ? "is-running" : "",
        info.alert ? "is-alert" : ""
      ].filter(Boolean).join(" ");
      const pct = this.computeProgressPct(tool.id, info.progressPct, info.countdownSec, info.intervalSec);
      const ringHtml = pct !== null ? `
                                <svg class="th-dock-ring" viewBox="0 0 40 40" aria-hidden="true">
                                    <circle class="th-dock-ring-bg" cx="20" cy="20" r="${RING_RADIUS}" />
                                    <circle class="th-dock-ring-fg" data-dock-ring-fg cx="20" cy="20" r="${RING_RADIUS}"
                                        stroke-dasharray="${RING_CIRCUMFERENCE.toFixed(1)}"
                                        stroke-dashoffset="${(RING_CIRCUMFERENCE * (1 - pct / 100)).toFixed(1)}" />
                                </svg>
                            ` : "";
      const badgeHtml = info.badge !== void 0 ? `<span class="th-dock-badge">${escapeHtml(String(info.badge))}</span>` : "";
      const hasCd = info.countdownSec != null && info.countdownSec > 0;
      const timerHtml = hasCd ? `<span class="th-dock-timer" data-dock-timer>${formatCountdown(info.countdownSec)}</span>` : "";
      const dotHtml = info.running && pct === null ? `<span class="th-dock-dot"></span>` : "";
      return `
                            <button type="button" class="${cls}" data-dock-tool="${escapeHtml(tool.id)}"
                                title="${escapeHtml(tool.name)} — ${escapeHtml(info.statusText)}">
                                ${ringHtml}
                                ${tool.icon}
                                ${dotHtml}
                                ${badgeHtml}
                                ${timerHtml}
                            </button>
                        `;
    }).join("")}
                </div>
            `;
      this.el.innerHTML = `
            <button type="button" class="${brandClass}" data-dock-brand title="Abrir / Fechar Tribos Hub">
                ${ICONS.brand}
            </button>
            ${itemsHtml}
            <button type="button" class="th-dock-toggle" data-dock-collapse title="${settings.dockCollapsed ? "Expandir barra" : "Recolher barra"}">
                ${collapseIcon}
            </button>
        `;
    }
  }
  function renderAreaLineChart(points, color = "#3b82f6", emptyLabel = "Sem dados suficientes ainda — o histórico acumula automaticamente.") {
    if (points.length === 0 || points.every((p) => p.value === 0)) {
      return `<div class="th-chart-empty">${escapeHtml(emptyLabel)}</div>`;
    }
    const w = 440;
    const h = 150;
    const padX = 28;
    const padY = 18;
    const maxVal = Math.max(1, ...points.map((p) => p.value));
    const minVal = Math.min(0, ...points.map((p) => p.value));
    const span = Math.max(1, maxVal - minVal);
    const stepX = points.length > 1 ? (w - padX * 2) / (points.length - 1) : 0;
    const coords = points.map((p, i) => {
      const x = padX + i * stepX;
      const y = h - padY - (p.value - minVal) / span * (h - padY * 2);
      return { x, y, ...p };
    });
    const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L${coords[coords.length - 1].x.toFixed(1)},${(h - padY).toFixed(1)} L${coords[0].x.toFixed(1)},${(h - padY).toFixed(1)} Z`;
    const dots = coords.map((c) => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="${color}"><title>${escapeHtml(c.label)}: ${c.value.toLocaleString()}</title></circle>`).join("");
    const labels = coords.filter((_, i) => i === 0 || i === coords.length - 1 || i % Math.max(1, Math.floor(coords.length / 4)) === 0).map((c) => `<text x="${c.x.toFixed(1)}" y="${h - 3}" text-anchor="middle" fill="#64748b" font-size="9">${escapeHtml(c.label)}</text>`).join("");
    return `
        <svg viewBox="0 0 ${w} ${h}" class="th-svg-chart" preserveAspectRatio="none">
            <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
            <line x1="${padX}" y1="${padY}" x2="${w - padX}" y2="${padY}" stroke="rgba(255,255,255,0.05)" stroke-dasharray="3,3" stroke-width="1" />
            <text x="${padX - 4}" y="${padY + 3}" text-anchor="end" fill="#64748b" font-size="9">${maxVal.toLocaleString()}</text>
            <path d="${areaD}" fill="${color}" fill-opacity="0.16" />
            <path d="${lineD}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
            ${dots}
            ${labels}
        </svg>
    `;
  }
  function renderDonutChart(segments) {
    const total = segments.reduce((acc, s) => acc + Math.max(0, s.value), 0);
    if (total <= 0) {
      return `<div class="th-chart-empty">Sem relatórios de saque classificados neste período.</div>`;
    }
    const r = 46;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const arcs = segments.filter((s) => s.value > 0).map((s) => {
      const frac = s.value / total;
      const dash = frac * circ;
      const el = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${s.color}" stroke-width="14"
                stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}"
                stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 60 60)">
                <title>${escapeHtml(s.label)}: ${s.value} (${Math.round(frac * 100)}%)</title>
            </circle>`;
      offset += dash;
      return el;
    }).join("");
    const legend = segments.map((s) => {
      const pct = Math.round(s.value / total * 100);
      return `
                <div class="th-legend-row">
                    <span class="th-legend-dot" style="background:${s.color}"></span>
                    <span class="th-legend-name">${escapeHtml(s.label)}</span>
                    <strong class="th-mono">${s.value} (${pct}%)</strong>
                </div>
            `;
    }).join("");
    return `
        <div class="th-donut-wrap">
            <svg viewBox="0 0 120 120" class="th-donut-svg">
                <circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="14" />
                ${arcs}
                <text x="60" y="58" text-anchor="middle" fill="#f1f5f9" font-size="16" font-weight="800">${total}</text>
                <text x="60" y="72" text-anchor="middle" fill="#94a3b8" font-size="9">relatórios</text>
            </svg>
            <div class="th-donut-legend">${legend}</div>
        </div>
    `;
  }
  function renderAnalyticsView(summary, timeframe) {
    const tfButtons = ["24h", "7d", "30d"].map((tf) => `
            <button type="button" class="th-chip ${timeframe === tf ? "is-active" : ""}"
                data-analytics-tf="${tf}">${tf === "24h" ? "Últimas 24h" : tf === "7d" ? "7 dias" : "30 dias"}</button>
        `).join("");
    if (!summary) {
      return `
            <div class="th-panel">
                <div class="th-panel-title">Analytics & Estatísticas</div>
                <p class="th-muted">A carregar métricas históricas do IndexedDB...</p>
            </div>
        `;
    }
    const haulDonut = renderDonutChart([
      { label: "Saque cheio", value: summary.fullCount, color: "#22c55e" },
      { label: "Saque parcial", value: summary.partialCount, color: "#3b82f6" },
      { label: "Aldeia vazia", value: summary.emptyCount, color: "#f59e0b" },
      { label: "Perdas (vermelho)", value: summary.lossCount, color: "#ef4444" }
    ]);
    const villageBars = summary.villageEfficiency.length ? (() => {
      const maxVal = Math.max(1, ...summary.villageEfficiency.map((v) => v.looted || v.attacks));
      return summary.villageEfficiency.map((v) => {
        const metric = v.looted || v.attacks;
        const pct = Math.min(100, Math.round(metric / maxVal * 100));
        return `
                    <div class="th-res-item">
                        <div class="th-res-head">
                            <span>${escapeHtml(v.name)}</span>
                            <span class="th-mono"><strong>${v.looted.toLocaleString()}</strong> rec · ${v.attacks} atq</span>
                        </div>
                        <div class="th-progress-track">
                            <div class="th-progress-fill" style="width:${pct}%;background:#3b82f6"></div>
                        </div>
                    </div>
                `;
      }).join("");
    })() : `<p class="th-muted">Sem atividade de farm por aldeia neste período.</p>`;
    const topBarbsRows = summary.topBarbs.length ? summary.topBarbs.map((b) => `
            <tr>
                <td><strong>${escapeHtml(b.coord)}</strong></td>
                <td class="th-num th-mono">${b.totalLooted.toLocaleString()}</td>
                <td class="th-num">${b.totalAttacks}</td>
                <td class="th-num">${b.wallLevel !== null ? `Nv ${b.wallLevel}` : "—"}</td>
                <td class="th-num ${b.totalLosses > 0 ? "th-text-red" : "th-muted"}">${b.totalLosses}</td>
            </tr>
        `).join("") : `<tr><td colspan="5" class="th-muted">Sem bárbaras catalogadas ainda. Usa o Assistente Clandestino ou lê relatórios.</td></tr>`;
    return `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div class="th-chips" style="margin:0">${tfButtons}</div>
            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-hub-action="refresh-analytics">Atualizar dados</button>
        </div>

        <div class="th-kpi-grid">
            <div class="th-kpi-card">
                <div>
                    <div class="th-kpi-val th-mono th-text-green">${summary.totalLooted.toLocaleString()}</div>
                    <div class="th-kpi-label">Recursos saqueados (${timeframe})</div>
                </div>
            </div>
            <div class="th-kpi-card">
                <div>
                    <div class="th-kpi-val th-mono">${summary.lootPerHour.toLocaleString()}/h</div>
                    <div class="th-kpi-label">Média saque/hora · ${summary.totalAttacks} envios</div>
                </div>
            </div>
            <div class="th-kpi-card">
                <div>
                    <div class="th-kpi-val th-mono th-text-blue">${summary.avgCapacityUsagePct}%</div>
                    <div class="th-kpi-label">Uso da capacidade de carga</div>
                </div>
            </div>
            <div class="th-kpi-card">
                <div>
                    <div class="th-kpi-val th-mono ${summary.totalUnitsLost > 0 ? "th-text-red" : ""}">${summary.totalUnitsLost}</div>
                    <div class="th-kpi-label">Tropas perdidas acumuladas</div>
                </div>
            </div>
        </div>

        <div class="th-analytics-grid">
            <div class="th-panel">
                <div class="th-panel-title">Recursos Saqueados (${timeframe})</div>
                ${renderAreaLineChart(summary.lootByBucket, "#22c55e")}
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Qualidade dos Saques (Cheios vs. Vazios vs. Perdas)</div>
                ${haulDonut}
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Crescimento da Conta — Pontos</div>
                ${renderAreaLineChart(summary.pointsSeries, "#3b82f6", "Snapshots recolhidos a cada 5 minutos.")}
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Produção Horária Total (Madeira + Argila + Ferro)</div>
                ${renderAreaLineChart(summary.prodSeries, "#f59e0b", "Snapshots de produção acumulam automaticamente.")}
            </div>
        </div>

        <div class="th-analytics-grid">
            <div class="th-panel">
                <div class="th-panel-title">Eficiência por Aldeia</div>
                ${villageBars}
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Bárbaras Mais Rentáveis</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr><th>Coord</th><th class="th-num">Saqueado</th><th class="th-num">Ataques</th><th class="th-num">Muralha</th><th class="th-num">Perdas</th></tr></thead>
                        <tbody>${topBarbsRows}</tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
  }
  const ACCENT_SWATCHES = ["#e5a93b", "#14b8a6", "#f43f5e", "#38bdf8", "#10b981", "#a78bfa"];
  const THEME_CARDS = [
    {
      id: "aegis",
      name: "Aegis Obsidian",
      desc: "Ouro forjado + Ciano tático",
      bg: "#07090e",
      surface: "#141b2a",
      accent: "#e5a93b",
      soft: "#2dd4bf"
    },
    {
      id: "carbon",
      name: "Carbon Teal",
      desc: "Grafite limpo + Teal elétrico",
      bg: "#080a0d",
      surface: "#161b22",
      accent: "#14b8a6",
      soft: "#38bdf8"
    },
    {
      id: "crimson",
      name: "Crimson Forge",
      desc: "Ardósia vulcânica + Carmesim",
      bg: "#09070a",
      surface: "#1c151e",
      accent: "#f43f5e",
      soft: "#f59e0b"
    }
  ];
  class HubShell {
    el;
    isOpen = false;
    isMaximized = false;
    isPeeking = false;
    altPeeking = false;
    currentPage = "overview";
    subTabByTool = /* @__PURE__ */ new Map();
    selectedCategory = "all";
    searchQuery = "";
    logFilter = "all";
    backupMessage = "";
    analyticsTf = "24h";
    analyticsData = null;
    onPageChange;
    onOpenStateChange;
    onOpenCommandPalette;
    // Referências para cleanup sem memory leaks
    onDocMouseMove;
    onDocMouseUp;
    onDocKeyDown;
    onDocKeyUp;
    dragging = false;
    dragStartX = 0;
    dragStartY = 0;
    dragOrigLeft = 0;
    dragOrigTop = 0;
    constructor(onPageChange, onOpenStateChange, onOpenCommandPalette) {
      this.onPageChange = onPageChange;
      this.onOpenStateChange = onOpenStateChange;
      this.onOpenCommandPalette = onOpenCommandPalette;
      this.el = document.createElement("div");
      this.el.className = "th-window is-hidden";
      this.onDocMouseMove = (e) => {
        if (!this.dragging) return;
        const left = Math.max(8, Math.min(window.innerWidth - 140, this.dragOrigLeft + (e.clientX - this.dragStartX)));
        const top = Math.max(8, Math.min(window.innerHeight - 60, this.dragOrigTop + (e.clientY - this.dragStartY)));
        this.el.style.left = `${left}px`;
        this.el.style.top = `${top}px`;
      };
      this.onDocMouseUp = () => {
        if (!this.dragging) return;
        this.dragging = false;
        document.body.style.userSelect = "";
      };
      this.onDocKeyDown = (e) => {
        if (!this.isOpen) return;
        const active = document.activeElement;
        const typing = active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement;
        if (e.key === "Alt" && !typing && !this.isPeeking) {
          this.altPeeking = true;
          this.el.classList.add("is-peeking");
          return;
        }
        if (e.key === "Escape") {
          if (this.isPeeking) {
            this.setPeek(false);
          } else {
            this.close();
          }
          return;
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
          const search = this.el.querySelector("[data-hub-search]");
          if (search) {
            e.preventDefault();
            search.focus();
            search.select();
          }
          return;
        }
        if (!typing && this.currentPage.startsWith("tool:")) {
          const toolId = this.currentPage.slice(5);
          const tool = ToolEngine.getById(toolId);
          const subTab = this.getActiveSubTab(tool);
          tool?.onKeyDown?.(e, subTab);
        }
      };
      this.onDocKeyUp = (e) => {
        if (e.key === "Alt" && this.altPeeking) {
          this.altPeeking = false;
          if (!this.isPeeking) {
            this.el.classList.remove("is-peeking");
          }
        }
      };
      this.bindEvents();
      document.addEventListener("mousemove", this.onDocMouseMove);
      document.addEventListener("mouseup", this.onDocMouseUp);
      document.addEventListener("keydown", this.onDocKeyDown);
      document.addEventListener("keyup", this.onDocKeyUp);
    }
    destroy() {
      document.removeEventListener("mousemove", this.onDocMouseMove);
      document.removeEventListener("mouseup", this.onDocMouseUp);
      document.removeEventListener("keydown", this.onDocKeyDown);
      document.removeEventListener("keyup", this.onDocKeyUp);
      this.el.remove();
    }
    getElement() {
      return this.el;
    }
    isWindowOpen() {
      return this.isOpen;
    }
    setPeek(peeking) {
      this.isPeeking = peeking;
      this.altPeeking = false;
      this.el.classList.toggle("is-peeking", peeking);
    }
    togglePeek() {
      if (!this.isOpen) return;
      this.setPeek(!this.isPeeking);
    }
    open(page) {
      if (page) {
        this.currentPage = page;
        this.onPageChange?.(page);
        if (page === "analytics") void this.loadAnalytics();
      }
      this.isOpen = true;
      this.setPeek(false);
      this.el.classList.remove("is-hidden");
      this.onOpenStateChange?.(true);
      this.render();
    }
    close() {
      this.isOpen = false;
      this.setPeek(false);
      this.el.classList.add("is-hidden");
      this.onOpenStateChange?.(false);
    }
    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }
    /**
     * Atualização incremental leve (ZERO re-render destrutivo):
     * Atualiza relógio ao ms, contagens decrescentes, estado e "Salvo às".
     */
    updateLiveChrome() {
      if (!this.isOpen) return;
      const clockEl = this.el.querySelector("[data-live-clock]");
      if (clockEl) {
        clockEl.textContent = ServerClock.formatMs();
      }
      const savedEl = this.el.querySelector("[data-live-saved]");
      if (savedEl) {
        savedEl.textContent = `Salvo às ${ServerClock.formatHm(Store.getLastSavedAt())}`;
      }
      if (this.currentPage.startsWith("tool:")) {
        const tool = ToolEngine.getById(this.currentPage.slice(5));
        if (tool) {
          const info = tool.getRuntimeInfo();
          const cdEl = this.el.querySelector("[data-live-countdown]");
          if (cdEl) {
            cdEl.textContent = info.countdownSec != null && info.countdownSec > 0 ? `Próxima ${ServerClock.formatCountdown(info.countdownSec)}` : "";
          }
          const stEl = this.el.querySelector("[data-live-status]");
          if (stEl) {
            stEl.textContent = info.statusText;
          }
        }
      }
    }
    /** Re-render completo seguro (preserva foco de inputs e scroll) */
    refreshIfOpen() {
      if (!this.isOpen) return;
      const active = document.activeElement;
      if (active && this.el.contains(active) && (active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement || active instanceof HTMLInputElement && active.type !== "checkbox")) {
        return;
      }
      this.render();
    }
    async loadAnalytics() {
      this.analyticsData = await MetricsCollector.getSummary(this.analyticsTf);
      if (this.isOpen && this.currentPage === "analytics") {
        this.renderContentOnly();
      }
    }
    getActiveSubTab(tool) {
      if (!tool?.getSubTabs) return "";
      const tabs = tool.getSubTabs();
      if (tabs.length === 0) return "";
      const saved = this.subTabByTool.get(tool.id);
      return tabs.some((t) => t.id === saved) ? saved : tabs[0].id;
    }
    bindEvents() {
      this.el.addEventListener("mousedown", (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        if (!target.closest(".th-topbar") || target.closest("button, input, a")) return;
        if (this.isMaximized || this.isPeeking) return;
        this.dragging = true;
        const rect = this.el.getBoundingClientRect();
        this.el.style.transform = "none";
        this.el.style.left = `${rect.left}px`;
        this.el.style.top = `${rect.top}px`;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragOrigLeft = rect.left;
        this.dragOrigTop = rect.top;
        document.body.style.userSelect = "none";
      });
      this.el.addEventListener("click", (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        if (target.closest("[data-win-peek]")) {
          this.togglePeek();
          return;
        }
        if (target.closest("[data-open-cmd]")) {
          this.onOpenCommandPalette?.();
          return;
        }
        if (target.closest("[data-win-close]")) {
          this.close();
          return;
        }
        if (target.closest("[data-win-max]")) {
          this.isMaximized = !this.isMaximized;
          this.el.classList.toggle("is-maximized", this.isMaximized);
          if (this.isMaximized) {
            this.el.style.left = "50%";
            this.el.style.top = "10px";
            this.el.style.transform = "translateX(-50%)";
          }
          return;
        }
        if (target.closest("[data-toggle-sidebar]")) {
          Store.update({ sidebarCollapsed: !Store.load().sidebarCollapsed });
          this.render();
          return;
        }
        if (target.closest("[data-toggle-pause]")) {
          ToolEngine.setGlobalPaused(!ToolEngine.isGlobalPaused());
          this.render();
          return;
        }
        const navBtn = target.closest("[data-nav]");
        if (navBtn?.dataset.nav) {
          this.currentPage = navBtn.dataset.nav;
          this.onPageChange?.(this.currentPage);
          if (this.currentPage === "analytics") void this.loadAnalytics();
          this.render();
          return;
        }
        const subBtn = target.closest("[data-subtab]");
        if (subBtn?.dataset.subtab && this.currentPage.startsWith("tool:")) {
          this.subTabByTool.set(this.currentPage.slice(5), subBtn.dataset.subtab);
          this.renderContentOnly();
          return;
        }
        if (target.closest("[data-exec-now]") && this.currentPage.startsWith("tool:")) {
          const tool = ToolEngine.getById(this.currentPage.slice(5));
          if (tool?.executeNow) {
            const res = tool.executeNow();
            if (res instanceof Promise) void res.then(() => this.renderContentOnly());
            else this.renderContentOnly();
          }
          return;
        }
        const tfBtn = target.closest("[data-analytics-tf]");
        if (tfBtn?.dataset.analyticsTf) {
          this.analyticsTf = tfBtn.dataset.analyticsTf;
          void this.loadAnalytics();
          return;
        }
        const catBtn = target.closest("[data-cat]");
        if (catBtn?.dataset.cat) {
          this.selectedCategory = catBtn.dataset.cat;
          this.renderContentOnly();
          return;
        }
        const favBtn = target.closest("[data-fav-tool]");
        if (favBtn?.dataset.favTool) {
          Store.toggleFavorite(favBtn.dataset.favTool);
          this.renderContentOnly();
          return;
        }
        const pinBtn = target.closest("[data-pin-tool]");
        if (pinBtn?.dataset.pinTool) {
          Store.togglePinned(pinBtn.dataset.pinTool);
          this.renderContentOnly();
          return;
        }
        const hubAction = target.closest("[data-hub-action]");
        if (hubAction?.dataset.hubAction) {
          this.handleHubAction(hubAction.dataset.hubAction, hubAction);
          return;
        }
        const toolAction = target.closest("[data-tool-action]");
        if (toolAction?.dataset.toolAction && this.currentPage.startsWith("tool:")) {
          const tool = ToolEngine.getById(this.currentPage.slice(5));
          const subTab = this.getActiveSubTab(tool);
          if (tool?.onAction) {
            const res = tool.onAction(toolAction.dataset.toolAction, toolAction, this.el, subTab);
            if (res instanceof Promise) void res.then(() => this.renderContentOnly());
            else this.renderContentOnly();
          }
        }
      });
      this.el.addEventListener("input", (e) => {
        const target = e.target;
        if (target instanceof HTMLInputElement && target.dataset.hubSearch !== void 0) {
          this.searchQuery = target.value;
          this.renderContentOnly();
          const sb = this.el.querySelector(".th-sb-scroll");
          if (sb) sb.innerHTML = this.renderSidebarTools();
          return;
        }
      });
      this.el.addEventListener("change", (e) => {
        const target = e.target;
        if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
          return;
        }
        if (target instanceof HTMLInputElement && target.dataset.toggleTool) {
          ToolEngine.toggleTool(target.dataset.toggleTool, target.checked);
          this.render();
          return;
        }
        if (target instanceof HTMLSelectElement && target.dataset.logFilter !== void 0) {
          this.logFilter = target.value;
          this.renderContentOnly();
          return;
        }
        if (target.dataset.hubSetting) {
          const key = target.dataset.hubSetting;
          if (key === "dockPosition") {
            Store.update({ dockPosition: target.value });
          } else if (key === "dockSize") {
            Store.update({ dockSize: target.value });
          } else if (key === "themeMode") {
            Store.update({ themeMode: target.value });
          } else if (key === "showContextBanner" && target instanceof HTMLInputElement) {
            Store.update({ showContextBanner: target.checked });
          } else if (key === "respectTroopReservations" && target instanceof HTMLInputElement) {
            Store.update({ respectTroopReservations: target.checked });
          } else if (key === "worldSpeed" || key === "unitSpeed" || key === "fakeLimitPct" || key === "cancelWindowMin") {
            const parsed = Number(target.value);
            WorldConfig.update({ [key]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 });
          }
          this.render();
          return;
        }
        if (this.currentPage.startsWith("tool:")) {
          const tool = ToolEngine.getById(this.currentPage.slice(5));
          const subTab = this.getActiveSubTab(tool);
          if (tool?.onChange) {
            tool.onChange(target, this.el, subTab);
            this.renderContentOnly();
          }
        }
      });
    }
    handleHubAction(action, el) {
      if (action === "clear-logs") {
        ActivityLog.clear();
        this.renderContentOnly();
      } else if (action === "clear-queue") {
        RequestQueue.clear("Fila limpa manualmente pelo utilizador.");
        EventBus.emit("toast:show", { message: "Fila de pedidos limpa.", level: "info" });
        this.renderContentOnly();
      } else if (action === "release-reservation") {
        const id = el.dataset.resId;
        if (id) {
          TroopReservationLedger.release(id);
          EventBus.emit("toast:show", { message: "Reserva de tropas libertada.", level: "info" });
          this.renderContentOnly();
        }
      } else if (action === "refresh-analytics") {
        void MetricsCollector.captureSnapshot().then(() => this.loadAnalytics());
      } else if (action === "set-theme") {
        const theme = el.dataset.theme;
        const themeCard = THEME_CARDS.find((t) => t.id === theme);
        if (themeCard) {
          Store.update({ themeMode: themeCard.id, accentColor: themeCard.accent });
          this.render();
        }
      } else if (action === "set-accent") {
        const color = el.dataset.color;
        if (color) {
          Store.update({ accentColor: color });
          this.render();
        }
      } else if (action === "copy-backup") {
        void navigator.clipboard?.writeText(Store.exportJson());
        this.backupMessage = "Configuração copiada para a área de transferência!";
        EventBus.emit("toast:show", { message: "Backup JSON copiado!", level: "success" });
        this.renderContentOnly();
      } else if (action === "import-backup") {
        const input = this.el.querySelector("[data-backup-input]");
        if (!input) return;
        const res = Store.importJson(input.value);
        this.backupMessage = res.ok ? "Backup importado com sucesso!" : res.error ?? "Erro ao importar.";
        EventBus.emit("toast:show", { message: this.backupMessage, level: res.ok ? "success" : "error" });
        this.render();
      } else if (action === "reset-all") {
        Store.reset();
        this.backupMessage = "Definições repostas para os valores de fábrica.";
        this.render();
      }
    }
    render() {
      const prevSbScroll = this.el.querySelector(".th-sb-scroll")?.scrollTop ?? 0;
      const prevMainScroll = this.el.querySelector("#th-main-content")?.scrollTop ?? 0;
      const settings = Store.load();
      const root = document.getElementById("tribos-hub-root");
      if (root) {
        root.setAttribute("data-theme", settings.themeMode);
        if (settings.accentColor) root.style.setProperty("--th-accent", settings.accentColor);
      }
      const summary = ToolEngine.getSummary();
      const paused = ToolEngine.isGlobalPaused();
      const captcha = ToolEngine.isCaptchaDetected();
      const tabsCount = TabCoordinator.getOpenTabsCount();
      const pendingQ = RequestQueue.getPendingCount();
      const statusClass = captcha ? "th-status-pill is-alert" : paused ? "th-status-pill is-paused" : "th-status-pill";
      const statusText = captcha ? "CAPTCHA DETETADO" : paused ? "Hub em Pausa" : `Operacional · ${summary.runningHereCount} nesta tela · Fila ${pendingQ}`;
      const playerLabel = GameData.playerName || "Visitante";
      const worldLabel = GameData.world || "local";
      this.el.innerHTML = `
            <div class="th-shell-body">
                <aside class="th-sidebar ${settings.sidebarCollapsed ? "is-collapsed" : ""}">
                    <div class="th-sb-header">
                        <div class="th-sb-brand">
                            <div class="th-sb-logo">${ICONS.brand}</div>
                            <div style="min-width:0">
                                <div class="th-sb-title">Tribos Hub</div>
                                <div class="th-sb-sub">${escapeHtml(playerLabel)} · ${escapeHtml(worldLabel)}</div>
                            </div>
                        </div>
                        <button type="button" class="th-icon-btn" data-toggle-sidebar title="Recolher / Expandir barra lateral">
                            ${ICONS.panelLeft}
                        </button>
                    </div>

                    <div class="th-sb-search">
                        <div class="th-search-box">
                            ${ICONS.search}
                            <input type="text" data-hub-search value="${escapeHtml(this.searchQuery)}" placeholder="Filtrar módulo...">
                            <span class="th-kbd">Ctrl F</span>
                        </div>
                    </div>

                    <div class="th-sb-nav-grid">
                        ${this.renderNavPill("overview", "Visão geral", ICONS.grid)}
                        ${this.renderNavPill("analytics", "Analytics", ICONS.chart)}
                        ${this.renderNavPill("execution", "Execução", ICONS.activity)}
                        ${this.renderNavPill("logs", "Registo", ICONS.history)}
                    </div>

                    <div class="th-sb-scroll">
                        ${this.renderSidebarTools()}
                    </div>

                    <div class="th-sb-footer">
                        <button type="button" class="th-footer-btn ${this.currentPage === "appearance" ? "is-active" : ""}" data-nav="appearance">
                            ${ICONS.palette}<span>Tema</span>
                        </button>
                        <button type="button" class="th-footer-btn ${this.currentPage === "backup" ? "is-active" : ""}" data-nav="backup">
                            ${ICONS.cloud}<span>Backup</span>
                        </button>
                        <button type="button" class="th-footer-btn ${this.currentPage === "help" ? "is-active" : ""}" data-nav="help">
                            ${ICONS.help}<span>Guia</span>
                        </button>
                    </div>
                </aside>

                <div class="th-main">
                    <header class="th-topbar">
                        <div class="th-topbar-left">
                            <span class="${statusClass}">
                                <span class="th-live-dot" style="background:currentColor;box-shadow:none"></span>
                                ${escapeHtml(statusText)}
                            </span>
                            <button type="button" class="th-cmd-trigger" data-open-cmd title="Abrir Paleta de Comandos Rápidos (Ctrl+K)">
                                ${ICONS.command}
                                <span>Comando rápido</span>
                                <span class="th-kbd">Ctrl K</span>
                            </button>
                        </div>
                        <div class="th-topbar-right">
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs th-peek-btn" data-win-peek title="Espreitar jogo por trás (ou segura Alt)">
                                ${ICONS.eye}<span>Espreitar</span>
                            </button>
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-nav="village">
                                ${ICONS.castle}<span>Aldeia</span>
                            </button>
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-toggle-pause>
                                ${ICONS.power}<span>${paused ? "Retomar" : "Pausar"}</span>
                            </button>
                            <button type="button" class="th-icon-btn" data-win-max title="Maximizar / Restaurar">${ICONS.maximize}</button>
                            <button type="button" class="th-icon-btn" data-win-close title="Minimizar">${ICONS.minus}</button>
                            <button type="button" class="th-icon-btn" data-win-close title="Fechar">${ICONS.close}</button>
                        </div>
                    </header>

                    <main class="th-content" id="th-main-content">
                        ${this.renderPageContent()}
                    </main>
                </div>
            </div>

            <footer class="th-tech-footer">
                <div class="th-footer-left">
                    <strong>${escapeHtml(playerLabel)}</strong>
                    <span>${escapeHtml(worldLabel)}</span>
                    <span>·</span>
                    <span>${escapeHtml(GameData.villageDisplayName || GameData.villageName || "Sem aldeia")}</span>
                    <span class="th-footer-chip" title="Abas sincronizadas via BroadcastChannel">
                        ${tabsCount} ${tabsCount === 1 ? "aba" : "abas"}
                    </span>
                </div>
                <div class="th-footer-right">
                    <div class="th-server-clock" title="Relógio sincronizado com o servidor do jogo ao milissegundo">
                        ${ICONS.clock}
                        <span>Servidor</span>
                        <strong class="th-mono" data-live-clock>${ServerClock.formatMs()}</strong>
                    </div>
                </div>
            </footer>
        `;
      const sb = this.el.querySelector(".th-sb-scroll");
      if (sb) sb.scrollTop = prevSbScroll;
      const main = this.el.querySelector("#th-main-content");
      if (main) main.scrollTop = prevMainScroll;
    }
    renderContentOnly() {
      const main = this.el.querySelector("#th-main-content");
      if (!main) return;
      const prevScroll = main.scrollTop;
      main.innerHTML = this.renderPageContent();
      main.scrollTop = prevScroll;
    }
    renderNavPill(page, label, icon) {
      const active = this.currentPage === page ? "is-active" : "";
      return `
            <button type="button" class="th-nav-pill ${active}" data-nav="${page}">
                ${icon}<span>${escapeHtml(label)}</span>
            </button>
        `;
    }
    renderSidebarTools() {
      const q = this.searchQuery.trim().toLowerCase();
      return CATEGORIES.map((cat) => {
        const tools = ToolEngine.getByCategory(cat.id).filter(
          (t) => !q || t.name.toLowerCase().includes(q) || t.shortDesc.toLowerCase().includes(q)
        );
        if (tools.length === 0) return "";
        return `
                <div class="th-sb-cat">${escapeHtml(cat.label)}</div>
                ${tools.map((t) => {
        const active = this.currentPage === `tool:${t.id}` ? "is-active" : "";
        const enabled = Store.isToolEnabled(t.id);
        return `
                        <button type="button" class="th-sb-tool ${active}" data-nav="tool:${escapeHtml(t.id)}" title="${escapeHtml(t.name)}">
                            <span class="th-sb-tool-icon" style="background:${escapeHtml(t.accent)}">${t.icon}</span>
                            <span class="th-sb-tool-name">${escapeHtml(t.name)}</span>
                            ${enabled ? `<span class="th-live-dot"></span>` : ""}
                        </button>
                    `;
      }).join("")}
            `;
      }).join("");
    }
    renderPageContent() {
      if (this.currentPage === "overview") return this.renderOverview();
      if (this.currentPage === "analytics") return renderAnalyticsView(this.analyticsData, this.analyticsTf);
      if (this.currentPage === "execution") return this.renderExecution();
      if (this.currentPage === "logs") return this.renderLogs();
      if (this.currentPage === "village") return this.renderVillage();
      if (this.currentPage === "appearance") return this.renderAppearance();
      if (this.currentPage === "backup") return this.renderBackup();
      if (this.currentPage === "help") return this.renderHelp();
      if (this.currentPage.startsWith("tool:")) {
        const tool = ToolEngine.getById(this.currentPage.slice(5));
        if (tool) return this.renderDedicatedToolTab(tool);
      }
      return this.renderOverview();
    }
    renderOverview() {
      const allTools = ToolEngine.getAll();
      const summary = ToolEngine.getSummary();
      const { screen, mode } = getCurrentScreenInfo();
      const forecasts = ResourcesManager.getForecasts();
      const maxStoragePct = Math.round(Math.max(
        forecasts.wood.fillPercent ?? 0,
        forecasts.stone.fillPercent ?? 0,
        forecasts.iron.fillPercent ?? 0
      ));
      const incomings = GameData.incomings;
      const reservationsCount = TroopReservationLedger.getAllActive().length;
      const q = this.searchQuery.trim().toLowerCase();
      const filtered = allTools.filter((t) => {
        if (q && !t.name.toLowerCase().includes(q) && !t.shortDesc.toLowerCase().includes(q)) return false;
        if (this.selectedCategory === "favorites") return Store.isFavorite(t.id);
        if (this.selectedCategory !== "all" && t.category !== this.selectedCategory) return false;
        return true;
      });
      const onThisScreen = filtered.filter((t) => t.matchesScreen(screen, mode));
      const otherScreens = filtered.filter((t) => !t.matchesScreen(screen, mode));
      const chipsHtml = `
            <button type="button" class="th-chip ${this.selectedCategory === "all" ? "is-active" : ""}" data-cat="all">
                ${ICONS.grid} Todas <span class="th-chip-count">${summary.enabledCount}/${summary.total}</span>
            </button>
            <button type="button" class="th-chip ${this.selectedCategory === "favorites" ? "is-active" : ""}" data-cat="favorites">
                ${ICONS.star} Favoritas <span class="th-chip-count">${Store.load().favorites.length}</span>
            </button>
            ${CATEGORIES.map((c) => {
      const catTools = ToolEngine.getByCategory(c.id);
      const enabled = catTools.filter((t) => Store.isToolEnabled(t.id)).length;
      return `
                    <button type="button" class="th-chip ${this.selectedCategory === c.id ? "is-active" : ""}" data-cat="${c.id}">
                        <span style="color:${c.color};display:inline-flex">${c.icon}</span>
                        ${escapeHtml(c.label)}
                        <span class="th-chip-count">${enabled}/${catTools.length}</span>
                    </button>
                `;
    }).join("")}
        `;
      return `
            <div class="th-chips">${chipsHtml}</div>

            <div class="th-banner">
                <span>${escapeHtml(summary.activeActionText)}${reservationsCount > 0 ? ` · ${reservationsCount} reserva(s) de tropas protegidas` : ""}</span>
                <div style="display:flex;gap:6px">
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-nav="analytics">Analytics →</button>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-nav="execution">Execução →</button>
                </div>
            </div>

            <div class="th-kpi-grid">
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:linear-gradient(135deg,var(--th-accent),#8b5a12);color:var(--th-accent-fg)">${ICONS.power}</div>
                    <div><div class="th-kpi-val">${summary.enabledCount}/${summary.total}</div><div class="th-kpi-label">módulos ligados</div></div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:linear-gradient(135deg,#14b8a6,#0f766e)">${ICONS.activity}</div>
                    <div><div class="th-kpi-val">${summary.runningHereCount}</div><div class="th-kpi-label">ativos nesta tela</div></div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:${incomings > 0 ? "linear-gradient(135deg,#f43f5e,#9f1239)" : "linear-gradient(135deg,#10b981,#047857)"}">${ICONS.shield}</div>
                    <div><div class="th-kpi-val">${incomings}</div><div class="th-kpi-label">ataques a chegar</div></div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:linear-gradient(135deg,#f59e0b,#b45309)">${ICONS.scale}</div>
                    <div><div class="th-kpi-val">${maxStoragePct}%</div><div class="th-kpi-label">pico do armazém</div></div>
                </div>
            </div>

            ${onThisScreen.length ? `
                <div class="th-section-label">Nesta tela (${onThisScreen.length})</div>
                <div class="th-tool-list">${onThisScreen.map((t) => this.renderToolRow(t)).join("")}</div>
            ` : ""}

            ${otherScreens.length ? `
                <div class="th-section-label">Outras telas (${otherScreens.length})</div>
                <div class="th-tool-list">${otherScreens.map((t) => this.renderToolRow(t)).join("")}</div>
            ` : ""}
        `;
    }
    renderToolRow(tool) {
      const enabled = Store.isToolEnabled(tool.id);
      const fav = Store.isFavorite(tool.id);
      const pinned = Store.isPinned(tool.id);
      const info = tool.getRuntimeInfo();
      const pillClass = info.running ? "th-run-pill is-running" : enabled ? "th-run-pill is-armed" : "th-run-pill";
      const pillText = info.running ? `• ${info.statusText}` : enabled ? "Ligada" : info.statusText;
      return `
            <div class="th-tool-row">
                <div class="th-tool-icon" style="background:${escapeHtml(tool.accent)}" data-nav="tool:${escapeHtml(tool.id)}">${tool.icon}</div>
                <div class="th-tool-info" data-nav="tool:${escapeHtml(tool.id)}">
                    <div class="th-tool-name">${escapeHtml(tool.name)}</div>
                    <div class="th-tool-desc">${escapeHtml(tool.shortDesc)}</div>
                </div>
                <span class="th-screen-tag">${escapeHtml(tool.screenLabel)}</span>
                <span class="${pillClass}">${escapeHtml(pillText)}</span>
                <div class="th-row-actions">
                    <button type="button" class="th-icon-btn ${pinned ? "th-pin-active" : ""}" data-pin-tool="${escapeHtml(tool.id)}" title="Fixar na Dock">${ICONS.pin}</button>
                    <button type="button" class="th-icon-btn ${fav ? "th-star-active" : ""}" data-fav-tool="${escapeHtml(tool.id)}" title="Favorito">${fav ? ICONS.starFilled : ICONS.star}</button>
                    <label class="th-switch"><input type="checkbox" data-toggle-tool="${escapeHtml(tool.id)}" ${enabled ? "checked" : ""}><span class="th-slider"></span></label>
                    <button type="button" class="th-icon-btn" data-nav="tool:${escapeHtml(tool.id)}">${ICONS.chevronRight}</button>
                </div>
            </div>
        `;
    }
    renderDedicatedToolTab(tool) {
      const enabled = Store.isToolEnabled(tool.id);
      const fav = Store.isFavorite(tool.id);
      const pinned = Store.isPinned(tool.id);
      const info = tool.getRuntimeInfo();
      const { screen, mode } = getCurrentScreenInfo();
      const onRightScreen = tool.matchesScreen(screen, mode);
      const subTabs = tool.getSubTabs?.() ?? [];
      const activeSubTab = this.getActiveSubTab(tool);
      const openScreenBtn = !onRightScreen && tool.targetScreen ? `<a class="th-btn th-btn-ghost th-btn-xs" href="${escapeHtml(buildGameUrl(tool.targetScreen.screen, tool.targetScreen.mode))}">${ICONS.external} Abrir tela</a>` : "";
      const countdownText = info.countdownSec != null && info.countdownSec > 0 ? `Próxima ${ServerClock.formatCountdown(info.countdownSec)}` : "";
      const lastRunText = info.lastRunAt ? `Última ${ServerClock.formatHm(info.lastRunAt)}${info.lastSummary ? ` · ${info.lastSummary}` : ""}` : "";
      const bodyHtml = tool.renderTab(activeSubTab);
      const subTabsHtml = subTabs.length > 0 ? `
                <nav class="th-subtabs-bar" role="tablist">
                    ${subTabs.map((st) => `
                        <button type="button" role="tab" aria-selected="${st.id === activeSubTab}" class="th-subtab-pill ${st.id === activeSubTab ? "is-active" : ""}" data-subtab="${escapeHtml(st.id)}">
                            ${st.icon}
                            <span>${escapeHtml(st.label)}</span>
                            ${st.badge !== void 0 ? `<span class="th-subnav-badge">${escapeHtml(String(st.badge))}</span>` : ""}
                        </button>
                    `).join("")}
                </nav>
            ` : "";
      return `
            <div class="th-mod-titlebar">
                <div class="th-mod-title-left">
                    <button type="button" class="th-icon-btn" data-nav="overview" title="Voltar">${ICONS.chevronLeft}</button>
                    <div class="th-tool-icon" style="background:${escapeHtml(tool.accent)}">${tool.icon}</div>
                    <div>
                        <div class="th-mod-title">${escapeHtml(tool.name)}</div>
                        <div class="th-mod-sub">Jogador: ${escapeHtml(GameData.playerName || "local")} · Mundo: ${escapeHtml(GameData.world.toUpperCase())}</div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:6px">
                    ${openScreenBtn}
                    <button type="button" class="th-icon-btn ${pinned ? "th-pin-active" : ""}" data-pin-tool="${escapeHtml(tool.id)}" title="Fixar na Dock">${ICONS.pin}</button>
                    <button type="button" class="th-icon-btn ${fav ? "th-star-active" : ""}" data-fav-tool="${escapeHtml(tool.id)}" title="Favorito">${fav ? ICONS.starFilled : ICONS.star}</button>
                </div>
            </div>

            <div class="th-mod-statusbar">
                <div class="th-mod-status-left">
                    <label class="th-switch" title="Ligar / Desligar módulo">
                        <input type="checkbox" data-toggle-tool="${escapeHtml(tool.id)}" ${enabled ? "checked" : ""}>
                        <span class="th-slider"></span>
                    </label>
                    <strong>${escapeHtml(tool.name)}</strong>
                    <span class="${info.running ? "th-text-green" : enabled ? "th-text-amber" : "th-muted"}">• <span data-live-status>${escapeHtml(info.running ? info.statusText : enabled && !onRightScreen ? "Ligada (aguarda tela)" : info.statusText)}</span></span>
                    <span class="th-muted th-mono" data-live-countdown>${escapeHtml(countdownText)}</span>
                    ${lastRunText ? `<span class="th-muted">${escapeHtml(lastRunText)}</span>` : ""}
                </div>
                <div class="th-mod-status-right">
                    <span class="th-saved-label">${ICONS.check} <span data-live-saved>Salvo às ${ServerClock.formatHm(Store.getLastSavedAt())}</span></span>
                    ${tool.executeNow ? `<button type="button" class="th-btn th-btn-primary th-btn-xs" data-exec-now>${ICONS.play} Executar agora</button>` : ""}
                </div>
            </div>

            ${tool.infoBanner ? `<div class="th-info-strip">${ICONS.info}<span>${escapeHtml(tool.infoBanner)}</span></div>` : ""}

            ${subTabsHtml}
            <div class="th-mod-pane">${bodyHtml}</div>
        `;
    }
    renderExecution() {
      const enabledTools = ToolEngine.getAll().filter((t) => Store.isToolEnabled(t.id));
      const { screen, mode } = getCurrentScreenInfo();
      const pendingItems = RequestQueue.getPendingItems(15);
      const activeLabel = RequestQueue.getActiveTaskLabel();
      const reservations = TroopReservationLedger.getAllActive();
      const tabs = TabCoordinator.getOpenTabsCount();
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Fila Pendente (Críticos)</span>
                    <strong class="th-mini-val th-mono">${RequestQueue.getPendingCount()} <span class="th-text-amber" style="font-size:12px">(${RequestQueue.getCriticalPendingCount()})</span></strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Pedidos Executados</span>
                    <strong class="th-mini-val th-mono">${RequestQueue.getCompletedCount()}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">RTT Servidor</span>
                    <strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${ServerClock.getState().rttMs} ms</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Abas Sincronizadas</span>
                    <strong class="th-mini-val th-mono">${tabs}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">${ICONS.layers} Fila de Prioridades (Snipe/Desvio passam sempre à frente)</div>
                    ${pendingItems.length > 0 ? `<button type="button" class="th-btn th-btn-ghost th-btn-xs" data-hub-action="clear-queue">Limpar fila</button>` : ""}
                </div>
                ${activeLabel ? `<p class="th-help">Em execução agora: <strong class="th-text-green">${escapeHtml(activeLabel)}</strong></p>` : ""}
                ${pendingItems.length === 0 ? `<p class="th-muted">Fila livre — pronta para disparo instantâneo.</p>` : `<div class="th-table-wrap"><table class="th-table"><thead><tr><th>Prioridade</th><th>Tarefa</th><th>Estado</th></tr></thead><tbody>${pendingItems.map((p) => {
      const badge = p.priority >= RequestPriority.CRITICAL ? `<span class="th-badge th-badge-red">CRÍTICA</span>` : p.priority >= RequestPriority.HIGH ? `<span class="th-badge th-badge-amber">ALTA</span>` : `<span class="th-badge th-badge-blue">NORMAL</span>`;
      return `<tr><td>${badge}</td><td>${escapeHtml(p.label)}</td><td class="th-muted">Em espera</td></tr>`;
    }).join("")}</tbody></table></div>`}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">${ICONS.lock} Livro de Reservas de Tropas (${reservations.length})</div>
                <p class="th-help">Tropas reservadas por Snipes, Desvios ou OPs ficam protegidas contra gastos acidentais do Farm e da Coleta.</p>
                ${reservations.length === 0 ? `<p class="th-muted">Nenhuma tropa reservada de momento.</p>` : `<div class="th-table-wrap"><table class="th-table"><thead><tr><th>Origem</th><th>Aldeia</th><th>Descrição</th><th>Tropas</th><th></th></tr></thead><tbody>${reservations.map((r) => {
      const unitsTxt = Object.entries(r.units).map(([u, n]) => `${u}:${n}`).join(" · ");
      return `
                            <tr>
                                <td><span class="th-badge th-badge-amber">${escapeHtml(r.source.toUpperCase())}</span></td>
                                <td class="th-mono">${r.villageId}</td>
                                <td>${escapeHtml(r.label)}</td>
                                <td class="th-mono">${escapeHtml(unitsTxt || "Todas")}</td>
                                <td class="th-num"><button type="button" class="th-btn th-btn-ghost th-btn-xs" data-hub-action="release-reservation" data-res-id="${escapeHtml(r.id)}">Libertar</button></td>
                            </tr>
                        `;
    }).join("")}</tbody></table></div>`}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Ferramentas Ativas (${enabledTools.length})</div>
                ${enabledTools.length === 0 ? `<p class="th-muted">Nenhuma ferramenta ligada de momento.</p>` : `<div class="th-tool-list">${enabledTools.map((t) => {
      const info = t.getRuntimeInfo();
      const here = t.matchesScreen(screen, mode);
      return `
                            <div class="th-tool-row">
                                <div class="th-tool-icon" style="background:${escapeHtml(t.accent)}" data-nav="tool:${escapeHtml(t.id)}">${t.icon}</div>
                                <div class="th-tool-info" data-nav="tool:${escapeHtml(t.id)}">
                                    <div class="th-tool-name">${escapeHtml(t.name)}</div>
                                    <div class="th-tool-desc">${escapeHtml(info.statusText)}</div>
                                </div>
                                <span class="th-badge ${here ? "th-badge-green" : "th-badge-amber"}">${here ? "Nesta tela" : escapeHtml(t.screenLabel)}</span>
                                <label class="th-switch"><input type="checkbox" data-toggle-tool="${escapeHtml(t.id)}" checked><span class="th-slider"></span></label>
                            </div>
                        `;
    }).join("")}</div>`}
            </div>
        `;
    }
    renderLogs() {
      const logs = ActivityLog.getAll(this.logFilter);
      const tools = ToolEngine.getAll();
      return `
            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">
                    <div class="th-panel-title" style="margin:0">Registo de Atividade (${logs.length})</div>
                    <div style="display:flex;gap:8px;align-items:center">
                        <select class="th-input" style="width:auto" data-log-filter>
                            <option value="all" ${this.logFilter === "all" ? "selected" : ""}>Todas as ferramentas</option>
                            ${tools.map((t) => `<option value="${escapeHtml(t.id)}" ${this.logFilter === t.id ? "selected" : ""}>${escapeHtml(t.name)}</option>`).join("")}
                        </select>
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-hub-action="clear-logs">Limpar</button>
                    </div>
                </div>
                ${logs.length === 0 ? `<p class="th-muted">Sem eventos registados nesta sessão.</p>` : logs.map((l) => `
                        <div class="th-log-row">
                            <span class="th-log-time">${ServerClock.formatMs(l.timestamp).slice(0, 8)}</span>
                            <span class="th-log-tool">${escapeHtml(l.toolName)}</span>
                            <span class="th-badge th-badge-${l.level === "error" ? "red" : l.level === "warn" ? "amber" : l.level === "success" ? "green" : "blue"}">${escapeHtml(l.level)}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
            </div>
        `;
    }
    renderVillage() {
      const res = ResourcesManager.getAll();
      const queue = BuildingManager.getQueue();
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Madeira</span><strong class="th-mini-val th-mono" style="color:var(--th-wood)">${res.wood.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Argila</span><strong class="th-mini-val th-mono" style="color:var(--th-clay)">${res.stone.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Ferro</span><strong class="th-mini-val th-mono" style="color:var(--th-iron)">${res.iron.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">População</span><strong class="th-mini-val th-mono">${GameData.pop} / ${GameData.popMax}</strong></div>
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Tropas Visíveis na Aldeia</div>
                <div class="th-kpi-row" style="margin-bottom:0">
                    <div class="th-mini-stat"><span class="th-mini-label">Lanceiros</span><strong class="th-mono">${escapeHtml(ArmyManager.getSpear())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Espadachins</span><strong class="th-mono">${escapeHtml(ArmyManager.getSword())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Bárbaros</span><strong class="th-mono">${escapeHtml(ArmyManager.getAxe())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Cav. Leve</span><strong class="th-mono">${escapeHtml(ArmyManager.getLight())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Cav. Pesada</span><strong class="th-mono">${escapeHtml(ArmyManager.getHeavy())}</strong></div>
                </div>
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Fila de Construção (${queue.length})</div>
                ${queue.length ? `<div class="th-table-wrap"><table class="th-table"><thead><tr><th>#</th><th>Edifício</th><th>Tempo restante</th></tr></thead><tbody>${queue.map((q, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(q.name)}</td><td class="th-mono">${escapeHtml(q.remainingTime)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="th-muted">Sem construções visíveis nesta tela.</p>`}
            </div>
        `;
    }
    renderAppearance() {
      const settings = Store.load();
      const world = WorldConfig.get();
      return `
            <div class="th-panel">
                <div class="th-panel-title">${ICONS.sparkles} Identidade Visual do Tribos Hub</div>
                <div class="th-theme-cards">
                    ${THEME_CARDS.map((t) => `
                        <button type="button" class="th-theme-card ${settings.themeMode === t.id ? "is-active" : ""}" data-hub-action="set-theme" data-theme="${t.id}">
                            <div class="th-theme-preview" style="background:${t.bg}">
                                <span class="th-theme-dot" style="background:${t.accent}"></span>
                                <span class="th-theme-dot" style="background:${t.soft}"></span>
                                <span style="flex:1;height:6px;border-radius:4px;background:${t.surface}"></span>
                            </div>
                            <strong style="font-size:12.5px">${escapeHtml(t.name)}</strong>
                            <span class="th-muted" style="font-size:11px">${escapeHtml(t.desc)}</span>
                        </button>
                    `).join("")}
                </div>

                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Orientação da Dock Tática</span>
                        <select class="th-input" data-hub-setting="dockPosition">
                            <option value="bottom" ${settings.dockPosition === "bottom" ? "selected" : ""}>Horizontal — Fundo do ecrã</option>
                            <option value="top" ${settings.dockPosition === "top" ? "selected" : ""}>Horizontal — Topo do ecrã</option>
                            <option value="left" ${settings.dockPosition === "left" ? "selected" : ""}>Vertical — Lateral Esquerda</option>
                            <option value="right" ${settings.dockPosition === "right" ? "selected" : ""}>Vertical — Lateral Direita</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Tamanho da Dock Tática</span>
                        <select class="th-input" data-hub-setting="dockSize">
                            <option value="sm" ${settings.dockSize === "sm" ? "selected" : ""}>Compacta (discreta)</option>
                            <option value="md" ${settings.dockSize === "md" ? "selected" : ""}>Padrão (equilibrada)</option>
                            <option value="lg" ${settings.dockSize === "lg" ? "selected" : ""}>Grande (alta visibilidade)</option>
                        </select>
                    </label>
                    <div class="th-field">
                        <span>Cor de destaque personalizada</span>
                        <div class="th-swatches">
                            ${ACCENT_SWATCHES.map((c) => `<button type="button" class="th-swatch ${settings.accentColor === c ? "is-active" : ""}" style="background:${c}" data-hub-action="set-accent" data-color="${c}"></button>`).join("")}
                        </div>
                    </div>
                    <div class="th-field">
                        <span>Experiência & Coordenação</span>
                        <div class="th-check-row" style="margin-top:4px">
                            <label class="th-check">
                                <input type="checkbox" data-hub-setting="showContextBanner" ${settings.showContextBanner ? "checked" : ""}>
                                <span>Mostrar aviso discreto de módulos desligados na tela</span>
                            </label>
                            <label class="th-check">
                                <input type="checkbox" data-hub-setting="respectTroopReservations" ${settings.respectTroopReservations ? "checked" : ""}>
                                <span>Respeitar reservas de tropas entre módulos</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Configurações do Mundo (usadas no Renomeador, Fake Limit e Snipe)</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Velocidade do mundo</span>
                        <input class="th-input" type="number" step="0.1" min="0.5" max="10" data-hub-setting="worldSpeed" value="${world.worldSpeed}">
                    </label>
                    <label class="th-field">
                        <span>Velocidade das unidades</span>
                        <input class="th-input" type="number" step="0.1" min="0.5" max="10" data-hub-setting="unitSpeed" value="${world.unitSpeed}">
                    </label>
                    <label class="th-field">
                        <span>Limite de Fake (%)</span>
                        <input class="th-input" type="number" step="0.5" min="0" max="10" data-hub-setting="fakeLimitPct" value="${world.fakeLimitPct}">
                    </label>
                    <label class="th-field">
                        <span>Janela de cancelamento (minutos)</span>
                        <input class="th-input" type="number" min="1" max="30" data-hub-setting="cancelWindowMin" value="${world.cancelWindowMin}">
                    </label>
                </div>
            </div>
        `;
    }
    renderBackup() {
      return `
            <div class="th-panel">
                <div class="th-panel-title">Exportar / Importar Configurações (Store Completo)</div>
                <p class="th-help">Inclui tema, orientação da Dock, modelos A/B/C do Assistente Clandestino, presets de Muralha, planos do Construtor e etiquetas.</p>
                <textarea class="th-textarea th-mono" rows="8" data-backup-input>${escapeHtml(Store.exportJson())}</textarea>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-hub-action="copy-backup">Copiar JSON</button>
                    <button type="button" class="th-btn th-btn-ghost" data-hub-action="import-backup">Importar JSON</button>
                    <button type="button" class="th-btn th-btn-danger" data-hub-action="reset-all">Repor predefinições</button>
                </div>
                ${this.backupMessage ? `<p class="th-status-msg">${escapeHtml(this.backupMessage)}</p>` : ""}
            </div>
        `;
    }
    renderHelp() {
      const paused = ToolEngine.isGlobalPaused();
      const captcha = ToolEngine.isCaptchaDetected();
      const clk = ServerClock.getState();
      const { screen, mode } = getCurrentScreenInfo();
      const hereTools = ToolEngine.getToolsForCurrentScreen(false);
      const activeHere = hereTools.filter((t) => Store.isToolEnabled(t.id)).length;
      const resCount = TroopReservationLedger.getAllActive().length;
      const guides = [
        {
          category: "Economia & Farm",
          title: "Saque Clandestino (Mundos Clássicos)",
          steps: "1. Configura Modelos A/B ou Speed (Teto/Mín.) → 2. Importa bárbaras na aba Lista → 3. Liga o módulo (ou usa teclas A/B/C).",
          toolId: "clandestine-farm"
        },
        {
          category: "Economia & Farm",
          title: "Construir Sozinho + Pedir Recursos",
          steps: "1. Escolhe uma Recomendação no Construtor → 2. Ativa Auto-Quinta e Auto-Armazém → 3. Usa o botão dourado 'Pedir' no Edifício Principal.",
          toolId: "builder"
        },
        {
          category: "Economia & Farm",
          title: "Recrutar & Coleta Ótima",
          steps: "1. Aplica um modelo em Recrutamento com reserva de população → 2. Liga Coleta Ótima com auto-desbloqueio e respeito a reservas.",
          toolId: "scavenge"
        },
        {
          category: "Economia & Farm",
          title: "Farmar Jogadores sem Bater em Bónus Noturno",
          steps: "1. Cola coordenadas de jogadores limpos → 2. Ativa 'Respeitar Bónus Noturno' → 3. Escolhe modelo Leve/Médio.",
          toolId: "farm-players"
        },
        {
          category: "Defesa & Precisão",
          title: "Dominar a Defesa Especializada (Modo Treino)",
          steps: "1. Abre Defesa Especializada → 2. Entra no Modo Treino (NT Clássico) → 3. Simula ondas e testa os botões Desviar / ✂ Snipe.",
          toolId: "attack-renamer"
        },
        {
          category: "Defesa & Precisão",
          title: "Primeiro Cancel-Snipe ao Milissegundo",
          steps: "1. Calibra RTT em Calibração & Teste → 2. Define a brecha do NT → 3. Arma o disparo (tropas ficam reservadas automaticamente).",
          toolId: "cancel-snipe"
        },
        {
          category: "Defesa & Precisão",
          title: "Desviar Tropas Protegendo Snipes",
          steps: "1. Define coordenada segura de Apoio → 2. Deixa 'Guardar tropas agendadas' ativo → 3. Agenda a partir da Defesa Especializada.",
          toolId: "troop-dodge"
        },
        {
          category: "Ataque & Operações",
          title: "Planear uma Operação Completa (OP Builder)",
          steps: "1. Escolhe um dos 5 cenários prontos no OP Builder → 2. Gera o cronograma ao ms → 3. Carrega cada onda ou copia em BB-Code.",
          toolId: "precision-scheduler"
        }
      ];
      return `
            <div class="th-panel">
                <div class="th-panel-title">${ICONS.alertTriangle} Diagnóstico Rápido — "Não está a funcionar?"</div>
                <div class="th-kpi-row" style="margin-bottom:10px">
                    <div class="th-mini-stat">
                        <span class="th-mini-label">Estado Global</span>
                        <strong class="th-mini-val ${captcha ? "th-text-red" : paused ? "th-text-amber" : "th-text-green"}">${captcha ? "CAPTCHA" : paused ? "Pausado" : "Ativo"}</strong>
                    </div>
                    <div class="th-mini-stat">
                        <span class="th-mini-label">Tela Atual</span>
                        <strong class="th-mini-val th-mono" style="font-size:13px">${escapeHtml(screen || "geral")}${mode ? `/${escapeHtml(mode)}` : ""}</strong>
                    </div>
                    <div class="th-mini-stat">
                        <span class="th-mini-label">Módulos nesta tela</span>
                        <strong class="th-mini-val th-mono">${activeHere} / ${hereTools.length}</strong>
                    </div>
                    <div class="th-mini-stat">
                        <span class="th-mini-label">Relógio &amp; Reservas</span>
                        <strong class="th-mini-val th-mono" style="font-size:13px">${clk.rttMs}ms · ${resCount} res.</strong>
                    </div>
                </div>
                <p class="th-help" style="margin-bottom:0">
                    • <strong>Paleta Rápida (<span class="th-kbd">Ctrl K</span>)</strong> salta para qualquer módulo ou ação · <strong>Segurar <span class="th-kbd">Alt</span></strong> ativa o modo Espreitar Jogo · <strong>Prioridades</strong> garantem que Snipes e Desvios passam sempre à frente de Farm/Mercado.
                </p>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">${ICONS.sparkles} Modo Guiado — Passo a Passo por Funcionalidade</div>
                <div class="th-form-grid">
                    ${guides.map((g) => `
                        <div class="th-panel" style="margin-bottom:0;background:rgba(5,7,12,0.52);display:flex;flex-direction:column;justify-content:space-between;gap:8px">
                            <div>
                                <span class="th-badge th-badge-blue" style="margin-bottom:6px">${escapeHtml(g.category)}</span>
                                <div style="font-weight:800;font-size:13px;color:#fff;margin-bottom:4px">${escapeHtml(g.title)}</div>
                                <p class="th-help" style="margin:0">${escapeHtml(g.steps)}</p>
                            </div>
                            <div style="display:flex;justify-content:flex-end">
                                <button type="button" class="th-btn th-btn-primary th-btn-xs" data-nav="tool:${escapeHtml(g.toolId)}">Começar →</button>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }
  }
  class ToastHost {
    el;
    unsub = null;
    constructor() {
      this.el = document.createElement("div");
      this.el.className = "th-toast-stack";
      this.unsub = EventBus.on("toast:show", (payload) => {
        this.show(payload.message, payload.level ?? "info", payload.durationMs ?? 3200);
      });
    }
    getElement() {
      return this.el;
    }
    show(message, level = "info", durationMs = 3200) {
      const toast = document.createElement("div");
      toast.className = `th-toast is-${level}`;
      toast.innerHTML = `<span class="th-toast-dot"></span><span>${escapeHtml(message)}</span>`;
      this.el.appendChild(toast);
      window.setTimeout(() => {
        toast.classList.add("is-leaving");
        window.setTimeout(() => toast.remove(), 220);
      }, durationMs);
    }
    destroy() {
      this.unsub?.();
      this.unsub = null;
      this.el.remove();
    }
  }
  class CommandPalette {
    el;
    isOpen = false;
    query = "";
    selectedIndex = 0;
    onOpenPage;
    onTogglePeek;
    constructor(onOpenPage, onTogglePeek) {
      this.onOpenPage = onOpenPage;
      this.onTogglePeek = onTogglePeek;
      this.el = document.createElement("div");
      this.el.className = "th-cmd-backdrop is-hidden";
      this.bindEvents();
    }
    getElement() {
      return this.el;
    }
    open() {
      this.isOpen = true;
      this.query = "";
      this.selectedIndex = 0;
      this.el.classList.remove("is-hidden");
      this.render();
      const input = this.el.querySelector("[data-cmd-input]");
      input?.focus();
    }
    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.el.classList.add("is-hidden");
    }
    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }
    isVisible() {
      return this.isOpen;
    }
    getItems() {
      const paused = ToolEngine.isGlobalPaused();
      const items = [
        {
          id: "act:pause",
          group: "Ações Rápidas",
          label: paused ? "Retomar execução global" : "Pausar todas as ferramentas",
          sub: paused ? "Reativa módulos" : "Pausa de emergência",
          icon: ICONS.power,
          run: () => ToolEngine.setGlobalPaused(!paused)
        },
        {
          id: "act:peek",
          group: "Ações Rápidas",
          label: "Alternar modo Espreitar Jogo (Peek)",
          sub: "Ou segura Alt",
          icon: ICONS.eye,
          run: () => this.onTogglePeek()
        },
        {
          id: "act:calibrate",
          group: "Ações Rápidas",
          label: "Calibrar relógio do servidor (RTT)",
          sub: `RTT atual: ${ServerClock.getState().rttMs} ms`,
          icon: ICONS.clock,
          run: () => {
            void ServerClock.calibrateRtt().then((st) => {
              EventBus.emit("toast:show", {
                message: `Relógio calibrado · RTT ${st.rttMs} ms`,
                level: "success"
              });
            });
          }
        },
        {
          id: "act:clear-queue",
          group: "Ações Rápidas",
          label: "Limpar fila de pedidos pendentes",
          sub: `${RequestQueue.getPendingCount()} pendente(s)`,
          icon: ICONS.refresh,
          run: () => {
            RequestQueue.clear("Fila limpa via paleta de comandos.");
            EventBus.emit("toast:show", { message: "Fila de pedidos limpa.", level: "info" });
          }
        },
        {
          id: "nav:overview",
          group: "Navegação",
          label: "Visão Geral",
          sub: "Painel principal",
          icon: ICONS.grid,
          run: () => this.onOpenPage("overview")
        },
        {
          id: "nav:analytics",
          group: "Navegação",
          label: "Analytics & Gráficos",
          sub: "Estatísticas locais",
          icon: ICONS.chart,
          run: () => this.onOpenPage("analytics")
        },
        {
          id: "nav:execution",
          group: "Navegação",
          label: "Execução, Fila & Reservas",
          sub: "Prioridades e tropas reservadas",
          icon: ICONS.activity,
          run: () => this.onOpenPage("execution")
        },
        {
          id: "nav:appearance",
          group: "Navegação",
          label: "Aparência, Temas & Dock",
          sub: "Aegis / Carbon / Crimson",
          icon: ICONS.palette,
          run: () => this.onOpenPage("appearance")
        },
        {
          id: "nav:backup",
          group: "Navegação",
          label: "Backup & Sincronização JSON",
          sub: "Exportar / Importar",
          icon: ICONS.cloud,
          run: () => this.onOpenPage("backup")
        }
      ];
      for (const tool of ToolEngine.getAll()) {
        const enabled = Store.isToolEnabled(tool.id);
        items.push({
          id: `tool:${tool.id}`,
          group: "Ferramentas",
          label: tool.name,
          sub: `${enabled ? "Ligada" : "Desligada"} · ${tool.screenLabel}`,
          icon: tool.icon,
          accent: tool.accent,
          run: () => this.onOpenPage(`tool:${tool.id}`)
        });
      }
      const q = this.query.trim().toLowerCase();
      if (!q) return items;
      return items.filter(
        (i) => i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
      );
    }
    bindEvents() {
      this.el.addEventListener("mousedown", (e) => {
        if (e.target === this.el) this.close();
      });
      this.el.addEventListener("input", (e) => {
        const target = e.target;
        if (target instanceof HTMLInputElement && target.dataset.cmdInput !== void 0) {
          this.query = target.value;
          this.selectedIndex = 0;
          this.renderListOnly();
        }
      });
      this.el.addEventListener("keydown", (e) => {
        if (!this.isOpen) return;
        const items = this.getItems();
        if (e.key === "Escape") {
          e.preventDefault();
          this.close();
          return;
        }
        if (e.key === "ArrowDown") {
          e.preventDefault();
          if (items.length > 0) {
            this.selectedIndex = (this.selectedIndex + 1) % items.length;
            this.renderListOnly();
          }
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          if (items.length > 0) {
            this.selectedIndex = (this.selectedIndex - 1 + items.length) % items.length;
            this.renderListOnly();
          }
          return;
        }
        if (e.key === "Enter") {
          e.preventDefault();
          const chosen = items[this.selectedIndex];
          if (chosen) {
            this.close();
            chosen.run();
          }
        }
      });
      this.el.addEventListener("click", (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        const itemBtn = target.closest("[data-cmd-idx]");
        if (itemBtn?.dataset.cmdIdx !== void 0) {
          const idx = Number(itemBtn.dataset.cmdIdx);
          const chosen = this.getItems()[idx];
          if (chosen) {
            this.close();
            chosen.run();
          }
        }
      });
    }
    render() {
      this.el.innerHTML = `
            <div class="th-cmd-modal" role="dialog" aria-label="Paleta de Comandos Tribos Hub">
                <div class="th-cmd-head">
                    ${ICONS.command}
                    <input type="text" data-cmd-input value="${escapeHtml(this.query)}" placeholder="Ir para módulo, ação rápida ou definição..." autocomplete="off">
                    <span class="th-kbd">ESC</span>
                </div>
                <div class="th-cmd-list" data-cmd-list>
                    ${this.renderItemsHtml()}
                </div>
                <div class="th-cmd-foot">
                    <span>↑↓ navegar · Enter abrir</span>
                    <span>Tribos Hub · Paleta Rápida</span>
                </div>
            </div>
        `;
    }
    renderListOnly() {
      const list = this.el.querySelector("[data-cmd-list]");
      if (!list) return;
      list.innerHTML = this.renderItemsHtml();
      const selected = list.querySelector(".is-selected");
      selected?.scrollIntoView({ block: "nearest" });
    }
    renderItemsHtml() {
      const items = this.getItems();
      if (items.length === 0) {
        return `<div class="th-chart-empty">Nenhum resultado para "${escapeHtml(this.query)}".</div>`;
      }
      let html = "";
      let lastGroup = "";
      items.forEach((item, idx) => {
        if (item.group !== lastGroup) {
          lastGroup = item.group;
          html += `<div class="th-cmd-group">${escapeHtml(item.group)}</div>`;
        }
        const sel = idx === this.selectedIndex ? "is-selected" : "";
        const iconBox = item.accent ? `<span class="th-sb-tool-icon" style="background:${escapeHtml(item.accent)}">${item.icon}</span>` : `<span class="th-sb-tool-icon" style="background:var(--th-surface-3);color:var(--th-accent)">${item.icon}</span>`;
        html += `
                <button type="button" class="th-cmd-item ${sel}" data-cmd-idx="${idx}">
                    ${iconBox}
                    <span>${escapeHtml(item.label)}</span>
                    <span class="th-cmd-item-sub">${escapeHtml(item.sub)}</span>
                </button>
            `;
      });
      return html;
    }
  }
  class ContextBanner {
    el;
    dismissed = false;
    hubOpen = false;
    onOpenPage;
    constructor(onOpenPage) {
      this.onOpenPage = onOpenPage;
      this.el = document.createElement("div");
      this.el.className = "th-context-strip is-hidden";
      this.el.addEventListener("click", (e) => this.handleClick(e));
      this.render();
    }
    getElement() {
      return this.el;
    }
    setHubOpen(open) {
      this.hubOpen = open;
      this.render();
    }
    handleClick(e) {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-ctx-dismiss]")) {
        this.dismissed = true;
        this.render();
        return;
      }
      const enableBtn = target.closest("[data-ctx-enable]");
      if (enableBtn?.dataset.ctxEnable) {
        ToolEngine.toggleTool(enableBtn.dataset.ctxEnable, true);
        this.render();
        return;
      }
      const openBtn = target.closest("[data-ctx-open]");
      if (openBtn?.dataset.ctxOpen) {
        this.onOpenPage(`tool:${openBtn.dataset.ctxOpen}`);
      }
    }
    render() {
      const settings = Store.load();
      if (this.dismissed || this.hubOpen || !settings.showContextBanner) {
        this.el.classList.add("is-hidden");
        return;
      }
      const disabledHere = ToolEngine.getToolsForCurrentScreen(true).filter(
        (t) => !Store.isToolEnabled(t.id)
      );
      if (disabledHere.length === 0) {
        this.el.classList.add("is-hidden");
        return;
      }
      const primary = disabledHere[0];
      const extra = disabledHere.length > 1 ? ` +${disabledHere.length - 1}` : "";
      this.el.classList.remove("is-hidden");
      this.el.innerHTML = `
            <span class="th-context-dot"></span>
            <span class="th-context-label">
                Desligada nesta tela: <strong>${escapeHtml(primary.name)}</strong>${escapeHtml(extra)}
            </span>
            <button type="button" class="th-btn th-btn-primary th-btn-xs" data-ctx-enable="${escapeHtml(primary.id)}">Ligar</button>
            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-ctx-open="${escapeHtml(primary.id)}">Abrir</button>
            <button type="button" class="th-icon-btn" style="width:22px;height:22px" data-ctx-dismiss title="Ocultar aviso">${ICONS.close}</button>
        `;
    }
  }
  class UIManager {
    static root = null;
    static dock = null;
    static shell = null;
    static palette = null;
    static contextBanner = null;
    static toasts = null;
    static clockTimer = null;
    static dockTimer = null;
    static onGlobalKeyDown = null;
    static unsubs = [];
    static createRoot() {
      if (this.root) return;
      this.root = document.createElement("div");
      this.root.id = "tribos-hub-root";
      const settings = Store.load();
      this.root.setAttribute("data-theme", settings.themeMode);
      if (settings.accentColor) {
        this.root.style.setProperty("--th-accent", settings.accentColor);
      }
      const openPage = (page) => {
        if (page) this.dock?.setActivePage(page);
        this.shell?.open(page);
      };
      this.palette = new CommandPalette(
        (page) => openPage(page),
        () => this.shell?.togglePeek()
      );
      this.contextBanner = new ContextBanner((page) => openPage(page));
      this.shell = new HubShell(
        (page) => this.dock?.setActivePage(page),
        (open) => this.contextBanner?.setHubOpen(open),
        () => this.palette?.open()
      );
      this.dock = new DockBar(
        () => this.shell?.toggle(),
        (page) => openPage(page),
        () => this.palette?.toggle()
      );
      this.toasts = new ToastHost();
      this.root.appendChild(this.contextBanner.getElement());
      this.root.appendChild(this.dock.getElement());
      this.root.appendChild(this.shell.getElement());
      this.root.appendChild(this.palette.getElement());
      this.root.appendChild(this.toasts.getElement());
      document.body.appendChild(this.root);
      this.onGlobalKeyDown = (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          this.palette?.toggle();
        }
      };
      document.addEventListener("keydown", this.onGlobalKeyDown);
      const refreshAll = () => {
        this.dock?.render();
        this.contextBanner?.render();
        this.shell?.refreshIfOpen();
      };
      this.unsubs.push(
        Store.subscribe(refreshAll),
        ToolEngine.subscribe(refreshAll),
        TroopReservationLedger.subscribe(() => this.shell?.refreshIfOpen()),
        ActivityLog.subscribe(() => this.shell?.refreshIfOpen()),
        EventBus.on("queue:updated", () => this.shell?.refreshIfOpen()),
        EventBus.on("defense:handoff", (payload) => {
          const targetTool = payload.action === "dodge" ? "troop-dodge" : payload.action === "cancel-snipe" ? "cancel-snipe" : "support-snipe";
          if (!Store.isToolEnabled(targetTool)) {
            ToolEngine.toggleTool(targetTool, true);
          }
          openPage(`tool:${targetTool}`);
        })
      );
      if (this.clockTimer !== null) window.clearInterval(this.clockTimer);
      this.clockTimer = window.setInterval(() => {
        this.shell?.updateLiveChrome();
      }, 75);
      if (this.dockTimer !== null) window.clearInterval(this.dockTimer);
      this.dockTimer = window.setInterval(() => {
        this.dock?.updateLiveTimers();
      }, 1e3);
    }
    static destroy() {
      if (this.clockTimer !== null) {
        window.clearInterval(this.clockTimer);
        this.clockTimer = null;
      }
      if (this.dockTimer !== null) {
        window.clearInterval(this.dockTimer);
        this.dockTimer = null;
      }
      if (this.onGlobalKeyDown) {
        document.removeEventListener("keydown", this.onGlobalKeyDown);
        this.onGlobalKeyDown = null;
      }
      this.unsubs.forEach((fn) => fn());
      this.unsubs = [];
      this.shell?.destroy();
      this.toasts?.destroy();
      this.root?.remove();
      this.shell = null;
      this.dock = null;
      this.palette = null;
      this.contextBanner = null;
      this.toasts = null;
      this.root = null;
    }
  }
  function destroyHub() {
    MetricsCollector.stop();
    ToolEngine.destroy();
    UIManager.destroy();
  }
  function bootHub() {
    if (window.__TRIBOS_HUB_V3__) {
      try {
        window.__TRIBOS_HUB_V3__.destroy();
      } catch {
      }
    }
    Theme.load();
    ServerClock.init();
    registerAllTools();
    ToolEngine.start();
    MetricsCollector.start();
    UIManager.createRoot();
    void WorldConfig.fetchFromServer();
    window.__TRIBOS_HUB_V3__ = {
      version: "3.5.1",
      destroy: destroyHub
    };
    ActivityLog.add(
      "hub",
      "Tribos Hub",
      `Tribos Hub iniciado (${GameData.playerName || "local"} · ${GameData.world}).`,
      "success"
    );
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootHub, { once: true });
  } else {
    bootHub();
  }

})();
