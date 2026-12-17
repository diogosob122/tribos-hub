export class Theme {
    private static loaded = false;

    public static load(): void {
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
