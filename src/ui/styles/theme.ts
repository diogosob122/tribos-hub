export class Theme {
    private static loaded = false;

    public static load(): void {
        if (this.loaded) return;
        this.loaded = true;

        const style = document.createElement("style");
        style.id = "tribos-hub-styles";
        style.textContent = `
#tribos-hub-root,
#tribos-hub-root * {
    box-sizing: border-box;
    font-family: Inter, "Segoe UI", system-ui, -apple-system, sans-serif;
}

#tribos-hub-root {
    --th-bg: #0b0f17;
    --th-surface: #111824;
    --th-surface-2: #161f2e;
    --th-surface-3: #1e293b;
    --th-border: rgba(255, 255, 255, 0.08);
    --th-border-strong: rgba(255, 255, 255, 0.14);
    --th-text: #f1f5f9;
    --th-muted: #94a3b8;
    --th-dim: #64748b;
    --th-accent: #2563eb;
    --th-accent-soft: #38bdf8;
    --th-green: #22c55e;
    --th-amber: #f59e0b;
    --th-red: #ef4444;
    --th-purple: #8b5cf6;
    --th-wood: #c08a4e;
    --th-clay: #d06a45;
    --th-iron: #9fb0c4;
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 999990;
    color: var(--th-text);
    font-size: 13px;
    line-height: 1.4;
}

#tribos-hub-root[data-theme="obsidian"] {
    --th-bg: #0a0a0a;
    --th-surface: #111111;
    --th-surface-2: #171717;
    --th-surface-3: #222222;
    --th-border: #262626;
    --th-border-strong: #3a3a3a;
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

/* ══════════ FLOATING DOCK BAR (Inferior/Superior) ══════════ */
.th-dock {
    pointer-events: auto;
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px 5px 6px;
    border-radius: 14px;
    background: rgba(13, 18, 28, 0.94);
    backdrop-filter: blur(14px);
    border: 1px solid rgba(255, 255, 255, 0.11);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65);
    z-index: 999997;
    max-width: calc(100vw - 24px);
    transition: all 0.2s ease;
}

.th-dock.th-dock-top { top: 10px; }
.th-dock.th-dock-bottom { bottom: 48px; }

.th-dock-brand {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    border: 1.5px solid var(--th-green);
    background: linear-gradient(135deg, var(--th-accent), #0f172a);
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: transform 0.15s ease;
}
.th-dock-brand:hover { transform: scale(1.06); }
.th-dock-brand.is-paused { border-color: var(--th-amber); }
.th-dock-brand.is-alert { border-color: var(--th-red); box-shadow: 0 0 14px rgba(239, 68, 68, 0.55); }

.th-dock-divider {
    width: 1px;
    height: 20px;
    background: var(--th-border);
    margin: 0 2px;
}

.th-dock-items {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 2px 0;
}
.th-dock-items::-webkit-scrollbar { display: none; }

.th-dock-btn {
    position: relative;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    border: 1px solid transparent;
    background: transparent;
    color: #94a3b8;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: all 0.15s ease;
    flex-shrink: 0;
}
.th-dock-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #fff;
}
.th-dock-btn.is-current {
    background: var(--th-accent);
    color: #fff;
    border-color: rgba(56, 189, 248, 0.55);
    box-shadow: 0 0 16px rgba(37, 99, 235, 0.5);
}
.th-dock-btn.is-enabled:not(.is-current) {
    color: #e2e8f0;
    background: rgba(255, 255, 255, 0.05);
}
.th-dock-btn.is-running:not(.is-current) {
    border-color: rgba(34, 197, 94, 0.5);
    color: #fff;
}
.th-dock-btn.is-alert {
    border-color: var(--th-red);
    background: rgba(220, 38, 38, 0.35);
    color: #fff;
}

.th-dock-dot {
    position: absolute;
    top: 3px;
    right: 3px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--th-green);
}

.th-dock-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--th-amber);
    color: #0b0f17;
    font-size: 9.5px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
.th-dock-btn.is-alert .th-dock-badge { background: #ef4444; color: #fff; }

.th-dock-timer {
    position: absolute;
    bottom: -5px;
    left: 50%;
    transform: translateX(-50%);
    padding: 1px 4px;
    border-radius: 999px;
    background: #052e16;
    border: 1px solid var(--th-green);
    color: #bbf7d0;
    font-size: 8.5px;
    font-weight: 700;
    white-space: nowrap;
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
}
.th-dock-toggle:hover { color: #fff; background: rgba(255,255,255,0.08); }

/* ══════════ MAIN HUB WINDOW (Fase 2 — Screenshot Layout) ══════════ */
.th-window {
    pointer-events: auto;
    position: fixed;
    top: 24px;
    left: 50%;
    transform: translateX(-50%);
    width: 1120px;
    max-width: calc(100vw - 24px);
    height: calc(100vh - 110px);
    min-height: 520px;
    background: var(--th-bg);
    border: 1px solid var(--th-border-strong);
    border-radius: 14px;
    box-shadow: 0 28px 80px rgba(0, 0, 0, 0.78);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    z-index: 999995;
}

.th-window.is-maximized {
    top: 10px;
    width: calc(100vw - 20px);
    height: calc(100vh - 20px);
    border-radius: 10px;
}

.th-window.is-hidden { display: none; }

.th-shell-body {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
}

/* ── SIDEBAR ── */
.th-sidebar {
    width: 240px;
    background: var(--th-surface);
    border-right: 1px solid var(--th-border);
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    transition: width 0.2s ease;
}
.th-sidebar.is-collapsed { width: 64px; }

.th-sb-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 12px 8px;
}
.th-sb-brand { display: flex; align-items: center; gap: 9px; min-width: 0; }
.th-sb-logo {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    background: linear-gradient(135deg, var(--th-accent), #1d4ed8);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.th-sb-title { font-weight: 700; font-size: 13.5px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.th-sb-sub { font-size: 11px; color: var(--th-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.th-sb-search { padding: 0 10px 8px; }
.th-search-box {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 6px 9px;
    border-radius: 8px;
    background: var(--th-bg);
    border: 1px solid var(--th-border);
    color: var(--th-muted);
}
.th-search-box:focus-within { border-color: var(--th-accent-soft); }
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
    font-size: 9.5px;
    padding: 2px 5px;
    border-radius: 4px;
    background: var(--th-surface-2);
    color: var(--th-muted);
    border: 1px solid var(--th-border);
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
    border-radius: 8px;
    border: 1px solid transparent;
    background: var(--th-surface-2);
    color: #cbd5e1;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
    transition: all 0.14s ease;
}
.th-nav-pill:hover { background: var(--th-surface-3); color: #fff; }
.th-nav-pill.is-active { background: var(--th-accent); color: #fff; }
.th-nav-pill svg { width: 14px; height: 14px; }

.th-sb-scroll { flex: 1; overflow-y: auto; padding: 8px; }
.th-sb-scroll::-webkit-scrollbar { width: 5px; }
.th-sb-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 99px; }

.th-sb-cat {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--th-dim);
    padding: 8px 7px 4px;
}

.th-sb-tool {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    text-align: left;
    margin-bottom: 2px;
}
.th-sb-tool:hover { background: var(--th-surface-2); color: #fff; }
.th-sb-tool.is-active { background: rgba(37, 99, 235, 0.2); color: #fff; font-weight: 600; }
.th-sb-tool-icon {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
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
    border-radius: 8px;
    border: 1px solid transparent;
    background: var(--th-surface-2);
    color: var(--th-muted);
    font-size: 10.5px;
    font-weight: 600;
    cursor: pointer;
}
.th-footer-btn:hover, .th-footer-btn.is-active { color: #fff; background: var(--th-surface-3); border-color: var(--th-border-strong); }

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
    background: var(--th-bg);
}

.th-topbar {
    height: 48px;
    padding: 0 14px;
    border-bottom: 1px solid var(--th-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    background: var(--th-surface);
    cursor: move;
    user-select: none;
    flex-shrink: 0;
}
.th-topbar-left, .th-topbar-right { display: flex; align-items: center; gap: 8px; min-width: 0; }

.th-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(34, 197, 94, 0.12);
    border: 1px solid rgba(34, 197, 94, 0.3);
    color: #4ade80;
    font-size: 11.5px;
    font-weight: 600;
    white-space: nowrap;
}
.th-status-pill.is-paused { background: rgba(245, 158, 11, 0.12); border-color: rgba(245, 158, 11, 0.3); color: #fbbf24; }
.th-status-pill.is-alert { background: rgba(239, 68, 68, 0.16); border-color: rgba(239, 68, 68, 0.4); color: #f87171; }

.th-content {
    flex: 1;
    overflow-y: auto;
    padding: 16px 18px 28px;
}
.th-content::-webkit-scrollbar { width: 6px; }
.th-content::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 99px; }

/* ── MODULE LIVE STATUS BAR (Screenshot Top Bar) ── */
.th-mod-titlebar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
}
.th-mod-title-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.th-mod-title { font-size: 16px; font-weight: 700; color: #fff; }
.th-mod-sub { font-size: 11.5px; color: var(--th-muted); }

.th-mod-statusbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 13px;
    border-radius: 10px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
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
    color: #4ade80;
    white-space: nowrap;
}
.th-saved-label svg { width: 13px; height: 13px; }

.th-info-strip {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 9px 12px;
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.025);
    border: 1px solid var(--th-border);
    color: var(--th-muted);
    font-size: 11.5px;
    margin-bottom: 14px;
}

/* ── MODULE SUB-TABS LAYOUT (Como enviar | Rodada | Lista | Atividade) ── */
.th-mod-split {
    display: grid;
    grid-template-columns: 158px 1fr;
    gap: 14px;
    align-items: start;
}
.th-subnav {
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.th-subnav-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--th-muted);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
    transition: all 0.14s ease;
}
.th-subnav-btn:hover { background: var(--th-surface); color: #fff; }
.th-subnav-btn.is-active {
    background: var(--th-surface-2);
    border-color: var(--th-border-strong);
    color: #fff;
}
.th-subnav-btn.is-active svg { color: var(--th-accent-soft); }
.th-subnav-badge {
    margin-left: auto;
    font-size: 10.5px;
    padding: 1px 6px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    color: #cbd5e1;
}
.th-mod-pane { min-width: 0; }

/* ── MODE CARDS & MODEL PILLS (Clandestine Farm Screenshot) ── */
.th-mode-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 12px;
}
.th-mode-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px 14px;
    border-radius: 10px;
    border: 1px solid var(--th-border);
    background: var(--th-surface);
    color: var(--th-text);
    text-align: left;
    cursor: pointer;
    transition: all 0.15s ease;
    position: relative;
}
.th-mode-card:hover { border-color: var(--th-border-strong); }
.th-mode-card.is-selected {
    border-color: var(--th-accent-soft);
    background: rgba(37, 99, 235, 0.1);
    box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.25);
}
.th-mode-badges { display: inline-flex; gap: 4px; flex-shrink: 0; }
.th-mode-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.th-mode-text strong { font-size: 13px; color: #fff; }
.th-mode-text span { font-size: 11.5px; color: var(--th-muted); }
.th-in-use {
    font-size: 10.5px;
    font-weight: 700;
    color: var(--th-accent-soft);
    padding: 2px 7px;
    border-radius: 999px;
    background: rgba(56, 189, 248, 0.12);
    white-space: nowrap;
}

.th-model-pill {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 800;
    color: #fff;
    flex-shrink: 0;
}
.th-model-pill.is-a { background: #16a34a; }
.th-model-pill.is-b { background: #0284c7; }
.th-model-pill.is-c { background: #ea580c; }
.th-model-pill.is-s { background: #e11d48; }

.th-unit-input {
    width: 56px;
    padding: 5px 6px;
    border-radius: 6px;
    border: 1px solid var(--th-border-strong);
    background: var(--th-bg);
    color: #fff;
    text-align: center;
    font-size: 12px;
    font-family: "JetBrains Mono", Consolas, monospace;
}
.th-unit-input:focus { outline: none; border-color: var(--th-accent-soft); }

.th-divider { height: 1px; background: var(--th-border); margin: 14px 0; }

.th-comp-grid {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 16px;
}
.th-comp-col { display: flex; flex-direction: column; gap: 11px; }
.th-inline-controls { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
.th-inline-field { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: #e2e8f0; }
.th-inline-toggle { display: inline-flex; align-items: center; gap: 9px; font-size: 12.5px; color: #e2e8f0; cursor: pointer; }

.th-c-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-top: 4px;
}
.th-unit-toggles { display: inline-flex; gap: 5px; }
.th-unit-toggle {
    width: 30px;
    height: 30px;
    border-radius: 7px;
    border: 1px solid var(--th-border);
    background: var(--th-bg);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    opacity: 0.45;
    transition: all 0.14s ease;
}
.th-unit-toggle.is-active {
    opacity: 1;
    border-color: var(--th-accent-soft);
    background: rgba(37, 99, 235, 0.18);
}

.th-feature-row-panel { padding: 13px 15px; }
.th-feature-head { display: flex; align-items: center; gap: 12px; }
.th-feature-icon {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: var(--th-surface-2);
    border: 1px solid var(--th-border);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--th-muted);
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
}
.th-abc-btn.is-a { background: #16a34a; }
.th-abc-btn.is-b { background: #0284c7; }
.th-abc-btn.is-c { background: #ea580c; }
.th-abc-btn.is-del { background: #334155; color: #cbd5e1; }
.th-row-dim { opacity: 0.5; }

/* ── FIXED TECHNICAL FOOTER (Screenshot Bottom Bar) ── */
.th-tech-footer {
    height: 38px;
    padding: 0 14px;
    border-top: 1px solid var(--th-border);
    background: #090d14;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-shrink: 0;
    font-size: 11.5px;
}
.th-footer-left { display: flex; align-items: center; gap: 8px; color: var(--th-muted); }
.th-footer-left strong { color: #e2e8f0; }
.th-footer-right { display: flex; align-items: center; gap: 14px; }
.th-browser-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 11px;
    border-radius: 7px;
    border: none;
    background: #38bdf8;
    color: #082f49;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
}
.th-browser-btn:hover { filter: brightness(1.08); }
.th-browser-btn svg { width: 13px; height: 13px; }
.th-server-clock {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--th-muted);
}
.th-server-clock strong {
    color: #f8fafc;
    font-size: 12.5px;
    letter-spacing: 0.03em;
}

/* ── ANALYTICS CHARTS & GRIDS ── */
.th-analytics-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 12px;
}
.th-svg-chart { width: 100%; height: 155px; display: block; }
.th-chart-empty {
    padding: 28px 12px;
    text-align: center;
    color: var(--th-dim);
    font-size: 12px;
}
.th-donut-wrap { display: flex; align-items: center; gap: 18px; }
.th-donut-svg { width: 120px; height: 120px; flex-shrink: 0; }
.th-donut-legend { flex: 1; display: flex; flex-direction: column; gap: 7px; font-size: 12px; }
.th-legend-row { display: flex; align-items: center; gap: 8px; }
.th-legend-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
.th-legend-name { flex: 1; color: var(--th-muted); }

/* ── STANDARD SHARED COMPONENTS ── */
.th-icon-btn {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--th-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
}
.th-icon-btn:hover { background: var(--th-surface-2); color: #fff; border-color: var(--th-border); }

.th-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.th-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 999px;
    border: 1px solid var(--th-border);
    background: var(--th-surface);
    color: #cbd5e1;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
}
.th-chip:hover { border-color: var(--th-border-strong); color: #fff; }
.th-chip.is-active { background: var(--th-surface-3); border-color: var(--th-accent-soft); color: #fff; }
.th-chip-count { font-size: 10.5px; color: var(--th-muted); }

.th-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 13px;
    border-radius: 10px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    margin-bottom: 12px;
    color: #cbd5e1;
    font-size: 12px;
}

.th-kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
.th-kpi-card {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 12px 13px;
    border-radius: 11px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
}
.th-kpi-icon {
    width: 36px;
    height: 36px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
}
.th-kpi-val { font-size: 16px; font-weight: 800; color: #fff; line-height: 1.15; }
.th-kpi-label { font-size: 11px; color: var(--th-muted); }

.th-section-label { font-size: 11.5px; font-weight: 700; color: var(--th-muted); margin: 12px 0 7px; }
.th-tool-list {
    display: flex;
    flex-direction: column;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    border-radius: 12px;
    overflow: hidden;
}
.th-tool-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 13px;
    border-bottom: 1px solid var(--th-border);
}
.th-tool-row:last-child { border-bottom: none; }
.th-tool-row:hover { background: rgba(255, 255, 255, 0.025); }
.th-tool-icon {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
    cursor: pointer;
}
.th-tool-info { flex: 1 1 200px; min-width: 0; cursor: pointer; }
.th-tool-name { font-weight: 700; font-size: 13px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.th-tool-desc { font-size: 11.5px; color: var(--th-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.th-screen-tag {
    font-size: 11px;
    color: var(--th-muted);
    white-space: nowrap;
    max-width: 140px;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 3px 8px;
    border-radius: 999px;
    background: rgba(255,255,255,0.04);
    flex-shrink: 0;
}
.th-run-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
    background: rgba(148, 163, 184, 0.12);
    color: var(--th-muted);
    flex-shrink: 0;
}
.th-run-pill.is-running { background: rgba(34, 197, 94, 0.15); color: #4ade80; }
.th-run-pill.is-armed { background: rgba(59, 130, 246, 0.16); color: #60a5fa; }
.th-row-actions { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }

.th-switch { position: relative; display: inline-block; width: 38px; height: 21px; cursor: pointer; flex-shrink: 0; }
.th-switch input { opacity: 0; width: 0; height: 0; }
.th-slider { position: absolute; inset: 0; background: #334155; border-radius: 999px; transition: 0.2s; }
.th-slider::before {
    content: "";
    position: absolute;
    height: 15px;
    width: 15px;
    left: 3px;
    bottom: 3px;
    background: #fff;
    border-radius: 50%;
    transition: 0.2s;
}
.th-switch input:checked + .th-slider { background: var(--th-green); }
.th-switch input:checked + .th-slider::before { transform: translateX(17px); }

.th-panel {
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    border-radius: 12px;
    padding: 14px 16px;
    margin-bottom: 12px;
}
.th-panel-title { font-size: 13px; font-weight: 700; color: #fff; margin-bottom: 11px; }

.th-kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 12px; }
.th-mini-stat {
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    border-radius: 10px;
    padding: 11px 13px;
    display: flex;
    flex-direction: column;
    gap: 3px;
}
.th-mini-label { font-size: 11px; color: var(--th-muted); }
.th-mini-val { font-size: 17px; font-weight: 800; color: #fff; }

.th-form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px; }
.th-grid-3 { grid-template-columns: repeat(3, 1fr); }
.th-field { display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: var(--th-muted); }
.th-input, .th-textarea {
    width: 100%;
    padding: 7px 10px;
    border-radius: 8px;
    border: 1px solid var(--th-border-strong);
    background: var(--th-bg);
    color: var(--th-text);
    font-size: 12px;
    outline: none;
}
.th-input:focus, .th-textarea:focus { border-color: var(--th-accent-soft); }
.th-input-sm { width: 70px; padding: 5px 7px; }
.th-textarea { resize: vertical; font-family: inherit; }

.th-check-row { display: flex; flex-direction: column; gap: 8px; margin-top: 11px; }
.th-check { display: flex; align-items: center; gap: 8px; cursor: pointer; color: #e2e8f0; font-size: 12px; }
.th-check input { width: 15px; height: 15px; accent-color: var(--th-green); }

.th-btn-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.th-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 13px;
    border-radius: 8px;
    border: 1px solid transparent;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.14s ease;
}
.th-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.th-btn-primary { background: var(--th-accent); color: #fff; }
.th-btn-primary:hover:not(:disabled) { filter: brightness(1.1); }
.th-btn-danger { background: var(--th-red); color: #fff; }
.th-btn-ghost { background: var(--th-surface-2); border-color: var(--th-border-strong); color: #e2e8f0; }
.th-btn-ghost:hover:not(:disabled) { background: var(--th-surface-3); color: #fff; }
.th-btn-xs { padding: 4px 9px; font-size: 11px; }

.th-table-wrap { overflow-x: auto; }
.th-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.th-table th, .th-table td { padding: 7px 8px; border-bottom: 1px solid var(--th-border); text-align: left; }
.th-table th { color: var(--th-muted); font-weight: 600; font-size: 11px; }
.th-table tr.is-selected { background: rgba(37, 99, 235, 0.14); }
.th-center { text-align: center !important; }
.th-num { text-align: right !important; }

.th-badge { display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 10.5px; font-weight: 700; }
.th-badge-green { background: rgba(34, 197, 94, 0.16); color: #4ade80; }
.th-badge-blue { background: rgba(59, 130, 246, 0.16); color: #60a5fa; }
.th-badge-amber { background: rgba(245, 158, 11, 0.16); color: #fbbf24; }
.th-badge-red { background: rgba(239, 68, 68, 0.16); color: #f87171; }

.th-tag-list { display: flex; flex-wrap: wrap; gap: 6px; }
.th-tag-preview { display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 6px; font-size: 11px; }
.th-tag-del { border: none; background: rgba(0,0,0,0.28); color: inherit; border-radius: 50%; width: 15px; height: 15px; cursor: pointer; line-height: 1; }

.th-res-item { margin-bottom: 10px; }
.th-res-head, .th-res-meta { display: flex; justify-content: space-between; font-size: 11.5px; }
.th-res-meta { color: var(--th-muted); margin-top: 3px; }
.th-progress-track { height: 6px; border-radius: 99px; background: var(--th-bg); overflow: hidden; margin-top: 5px; }
.th-progress-fill { height: 100%; border-radius: 99px; }

.th-shortcut-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)); gap: 7px; }
.th-shortcut-chip {
    display: block;
    padding: 9px 11px;
    border-radius: 8px;
    background: var(--th-bg);
    border: 1px solid var(--th-border);
    color: #e2e8f0;
    text-decoration: none;
    font-weight: 600;
    font-size: 11.5px;
}
.th-shortcut-chip:hover { border-color: var(--th-accent-soft); color: #fff; }

.th-note-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--th-border); }
.th-log-row { display: flex; align-items: baseline; gap: 9px; padding: 6px 0; border-bottom: 1px solid var(--th-border); font-size: 11.5px; }
.th-log-time { color: var(--th-dim); font-family: monospace; font-size: 10.5px; flex-shrink: 0; }
.th-log-tool { font-weight: 700; color: #cbd5e1; flex-shrink: 0; }

.th-swatches { display: flex; gap: 9px; margin-top: 6px; }
.th-swatch { width: 26px; height: 26px; border-radius: 50%; border: 2px solid transparent; cursor: pointer; }
.th-swatch.is-active { border-color: #fff; transform: scale(1.1); }

/* ── TOASTS ── */
.th-toast-stack {
    pointer-events: none;
    position: fixed;
    right: 16px;
    bottom: 54px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    z-index: 999999;
}
.th-toast {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 14px;
    border-radius: 10px;
    background: rgba(17, 24, 36, 0.96);
    border: 1px solid var(--th-border-strong);
    color: #f8fafc;
    font-size: 12px;
    font-weight: 600;
    box-shadow: 0 10px 28px rgba(0,0,0,0.55);
    transition: opacity 0.2s ease, transform 0.2s ease;
}
.th-toast.is-leaving { opacity: 0; transform: translateY(6px); }
.th-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--th-accent-soft); }
.th-toast.is-success .th-toast-dot { background: var(--th-green); }
.th-toast.is-warn .th-toast-dot { background: var(--th-amber); }
.th-toast.is-error .th-toast-dot { background: var(--th-red); }

.th-muted { color: var(--th-muted); }
.th-help { color: var(--th-muted); font-size: 11.5px; margin: 0 0 8px; }
.th-status-msg { margin: 9px 0 0; font-size: 12px; color: #93c5fd; }
.th-link { color: #60a5fa; text-decoration: none; font-weight: 600; }
.th-text-green { color: #4ade80; }
.th-text-blue { color: #60a5fa; }
.th-text-amber { color: #fbbf24; }
.th-text-red { color: #f87171; }
.th-star-active { color: #fbbf24 !important; }
.th-pin-active { color: #38bdf8 !important; }

@media (max-width: 920px) {
    .th-kpi-grid, .th-analytics-grid, .th-mode-grid, .th-comp-grid, .th-mod-split { grid-template-columns: 1fr; }
    .th-form-grid, .th-grid-3 { grid-template-columns: 1fr; }
}
        `;
        document.head.appendChild(style);
    }
}
