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
    --th-bg: #0c1017;
    --th-surface: #121821;
    --th-surface-2: #171f2b;
    --th-surface-3: #1e293b;
    --th-border: rgba(255, 255, 255, 0.08);
    --th-border-strong: rgba(255, 255, 255, 0.14);
    --th-text: #f1f5f9;
    --th-muted: #94a3b8;
    --th-dim: #64748b;
    --th-accent: #3b82f6;
    --th-green: #10b981;
    --th-amber: #f59e0b;
    --th-red: #ef4444;
    --th-purple: #8b5cf6;
    --th-radius: 14px;
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 999990;
    color: var(--th-text);
    font-size: 13px;
    line-height: 1.4;
}

#tribos-hub-root svg {
    width: 16px;
    height: 16px;
    display: block;
    flex-shrink: 0;
}

/* ══════════ FLOATING DOCK BAR (Screenshot 1) ══════════ */
.th-dock {
    pointer-events: auto;
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px 5px 6px;
    border-radius: 999px;
    background: rgba(15, 20, 28, 0.92);
    backdrop-filter: blur(14px);
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.06);
    z-index: 999992;
    max-width: calc(100vw - 24px);
    transition: all 0.2s ease;
}

.th-dock.th-dock-top { top: 10px; }
.th-dock.th-dock-bottom { bottom: 12px; }

.th-dock-brand {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 2px solid var(--th-green);
    background: linear-gradient(135deg, #1d4ed8, #0f172a);
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    position: relative;
    box-shadow: 0 0 14px rgba(16, 185, 129, 0.35);
    transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.th-dock-brand:hover { transform: scale(1.06); }
.th-dock-brand.is-paused { border-color: var(--th-amber); box-shadow: 0 0 12px rgba(245, 158, 11, 0.35); }
.th-dock-brand.is-alert { border-color: var(--th-red); box-shadow: 0 0 16px rgba(239, 68, 68, 0.55); }
.th-dock-brand svg { width: 18px; height: 18px; }

.th-dock-divider {
    width: 1px;
    height: 20px;
    background: var(--th-border);
    margin: 0 2px;
}

.th-dock-items {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 2px 0;
}
.th-dock-items::-webkit-scrollbar { display: none; }

.th-dock-btn {
    position: relative;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.08);
    background: rgba(30, 41, 59, 0.72);
    color: #cbd5e1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: all 0.15s ease;
    flex-shrink: 0;
}
.th-dock-btn:hover {
    background: rgba(51, 65, 85, 0.95);
    color: #fff;
    transform: translateY(-1px);
    border-color: rgba(255, 255, 255, 0.22);
}
.th-dock-btn.is-enabled {
    border-color: rgba(59, 130, 246, 0.65);
    color: #fff;
    background: rgba(30, 58, 138, 0.45);
}
.th-dock-btn.is-running {
    border-color: var(--th-green);
    color: #fff;
    box-shadow: 0 0 12px rgba(16, 185, 129, 0.35);
}
.th-dock-btn.is-alert {
    border-color: var(--th-red);
    background: rgba(185, 28, 28, 0.55);
    color: #fff;
    box-shadow: 0 0 14px rgba(239, 68, 68, 0.55);
}

.th-dock-dot {
    position: absolute;
    top: -1px;
    left: -1px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--th-green);
    border: 1.5px solid #0f141c;
}

.th-dock-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: #f59e0b;
    color: #0b0f17;
    font-size: 10px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
}
.th-dock-btn.is-alert .th-dock-badge {
    background: #ffffff;
    color: #dc2626;
}

.th-dock-timer {
    position: absolute;
    bottom: -6px;
    left: 50%;
    transform: translateX(-50%);
    padding: 1px 4px;
    border-radius: 999px;
    background: #064e3b;
    border: 1px solid var(--th-green);
    color: #ecfdf5;
    font-size: 9px;
    font-weight: 700;
    white-space: nowrap;
    line-height: 1.1;
}

.th-dock-toggle {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: none;
    background: transparent;
    color: var(--th-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
}
.th-dock-toggle:hover { color: #fff; background: rgba(255,255,255,0.08); }

/* ══════════ MAIN HUB WINDOW (Screenshot 2) ══════════ */
.th-window {
    pointer-events: auto;
    position: fixed;
    top: 64px;
    left: 50%;
    transform: translateX(-50%);
    width: 980px;
    max-width: calc(100vw - 24px);
    height: 660px;
    max-height: calc(100vh - 88px);
    background: var(--th-bg);
    border: 1px solid var(--th-border-strong);
    border-radius: 16px;
    box-shadow: 0 24px 70px rgba(0, 0, 0, 0.72);
    display: flex;
    overflow: hidden;
    z-index: 999995;
}

.th-window.is-maximized {
    top: 56px;
    width: calc(100vw - 32px);
    height: calc(100vh - 72px);
}

.th-window.is-hidden {
    display: none;
}

/* ── SIDEBAR ── */
.th-sidebar {
    width: 248px;
    background: var(--th-surface);
    border-right: 1px solid var(--th-border);
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    transition: width 0.2s ease;
}

.th-sidebar.is-collapsed {
    width: 66px;
}

.th-sb-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 14px 14px 10px;
}

.th-sb-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.th-sb-logo {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: linear-gradient(135deg, var(--th-accent), #1d4ed8);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.th-sb-title {
    font-weight: 700;
    font-size: 14px;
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
    transition: all 0.15s ease;
}
.th-icon-btn:hover {
    background: var(--th-surface-2);
    color: #fff;
    border-color: var(--th-border);
}

.th-sb-search {
    padding: 0 12px 10px;
}

.th-search-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border-radius: 10px;
    background: var(--th-bg);
    border: 1px solid var(--th-border);
    color: var(--th-muted);
}
.th-search-box:focus-within {
    border-color: var(--th-accent);
}
.th-search-box input {
    flex: 1;
    min-width: 0;
    background: transparent;
    border: none;
    outline: none;
    color: var(--th-text);
    font-size: 12.5px;
}
.th-kbd {
    font-size: 10px;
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
    gap: 6px;
    padding: 0 12px 12px;
    border-bottom: 1px solid var(--th-border);
}

.th-nav-pill {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 8px 10px;
    border-radius: 10px;
    border: 1px solid transparent;
    background: var(--th-surface-2);
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
    transition: all 0.15s ease;
    position: relative;
}
.th-nav-pill:hover {
    background: var(--th-surface-3);
    color: #fff;
}
.th-nav-pill.is-active {
    background: var(--th-accent);
    color: #fff;
    box-shadow: 0 4px 14px rgba(59, 130, 246, 0.35);
}
.th-nav-pill svg { width: 15px; height: 15px; }

.th-sb-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 10px 10px 14px;
}
.th-sb-scroll::-webkit-scrollbar { width: 5px; }
.th-sb-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 99px; }

.th-sb-cat {
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--th-dim);
    padding: 10px 8px 5px;
}

.th-sb-tool {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 7px 9px;
    border-radius: 9px;
    border: none;
    background: transparent;
    color: #cbd5e1;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    text-align: left;
    transition: all 0.12s ease;
    margin-bottom: 2px;
}
.th-sb-tool:hover {
    background: var(--th-surface-2);
    color: #fff;
}
.th-sb-tool.is-active {
    background: rgba(59, 130, 246, 0.16);
    color: #fff;
    font-weight: 600;
}

.th-sb-tool-icon {
    width: 24px;
    height: 24px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
}
.th-sb-tool-icon svg { width: 13px; height: 13px; }

.th-sb-tool-name {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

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
    gap: 6px;
    padding: 10px;
    border-top: 1px solid var(--th-border);
    background: rgba(12, 16, 23, 0.55);
}

.th-footer-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 7px 4px;
    border-radius: 9px;
    border: 1px solid transparent;
    background: var(--th-surface-2);
    color: var(--th-muted);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
}
.th-footer-btn:hover,
.th-footer-btn.is-active {
    color: #fff;
    border-color: var(--th-border-strong);
    background: var(--th-surface-3);
}

.th-sidebar.is-collapsed .th-sb-title,
.th-sidebar.is-collapsed .th-sb-sub,
.th-sidebar.is-collapsed .th-sb-search,
.th-sidebar.is-collapsed .th-sb-cat,
.th-sidebar.is-collapsed .th-sb-tool-name,
.th-sidebar.is-collapsed .th-nav-pill span,
.th-sidebar.is-collapsed .th-footer-btn span {
    display: none;
}
.th-sidebar.is-collapsed .th-sb-nav-grid { grid-template-columns: 1fr; }
.th-sidebar.is-collapsed .th-nav-pill,
.th-sidebar.is-collapsed .th-sb-tool { justify-content: center; padding: 8px; }
.th-sidebar.is-collapsed .th-sb-footer { grid-template-columns: 1fr; }

/* ── MAIN AREA ── */
.th-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    background: var(--th-bg);
}

.th-topbar {
    height: 52px;
    padding: 0 16px;
    border-bottom: 1px solid var(--th-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--th-surface);
    cursor: move;
    user-select: none;
    flex-shrink: 0;
}

.th-topbar-left,
.th-topbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
}

.th-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 5px 11px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(16, 185, 129, 0.28);
    color: #6ee7b7;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
}
.th-status-pill.is-paused {
    background: rgba(245, 158, 11, 0.12);
    border-color: rgba(245, 158, 11, 0.3);
    color: #fcd34d;
}
.th-status-pill.is-alert {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.35);
    color: #fca5a5;
}

.th-village-pill {
    padding: 5px 10px;
    border-radius: 8px;
    background: var(--th-surface-2);
    border: 1px solid var(--th-border);
    color: #cbd5e1;
    font-size: 12px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 240px;
}

.th-content {
    flex: 1;
    overflow-y: auto;
    padding: 18px 20px 24px;
}
.th-content::-webkit-scrollbar { width: 6px; }
.th-content::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 99px; }

/* ── CATEGORY CHIPS ── */
.th-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
    margin-bottom: 14px;
}

.th-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 11px;
    border-radius: 999px;
    border: 1px solid var(--th-border);
    background: var(--th-surface);
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
}
.th-chip:hover {
    border-color: var(--th-border-strong);
    color: #fff;
}
.th-chip.is-active {
    background: var(--th-surface-3);
    border-color: var(--th-accent);
    color: #fff;
}
.th-chip-count {
    font-size: 11px;
    color: var(--th-muted);
    font-weight: 500;
}

/* ── ACTION BANNER & KPI CARDS ── */
.th-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 11px 14px;
    border-radius: 12px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    margin-bottom: 14px;
    color: #cbd5e1;
    font-size: 12.5px;
}

.th-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: 18px;
}

.th-kpi-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px 14px;
    border-radius: 13px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
}

.th-kpi-icon {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
}
.th-kpi-icon svg { width: 18px; height: 18px; }

.th-kpi-val {
    font-size: 17px;
    font-weight: 800;
    color: #fff;
    line-height: 1.15;
}
.th-kpi-label {
    font-size: 11.5px;
    color: var(--th-muted);
}

/* ── TOOL LIST ROWS (Screenshot 2) ── */
.th-section-label {
    font-size: 12px;
    font-weight: 700;
    color: var(--th-muted);
    margin: 14px 0 8px;
}

.th-tool-list {
    display: flex;
    flex-direction: column;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    border-radius: 14px;
    overflow: hidden;
}

.th-tool-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border-bottom: 1px solid var(--th-border);
    transition: background 0.12s ease;
}
.th-tool-row:last-child { border-bottom: none; }
.th-tool-row:hover { background: rgba(255, 255, 255, 0.025); }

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
}
.th-tool-icon svg { width: 17px; height: 17px; }

.th-tool-info {
    flex: 1 1 200px;
    min-width: 0;
    cursor: pointer;
}
.th-tool-name {
    font-weight: 700;
    font-size: 13px;
    color: #fff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.th-tool-desc {
    font-size: 11.5px;
    color: var(--th-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.th-screen-tag {
    font-size: 11px;
    color: var(--th-muted);
    white-space: nowrap;
    max-width: 130px;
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
.th-run-pill.is-running {
    background: rgba(16, 185, 129, 0.14);
    color: #34d399;
}
.th-run-pill.is-armed {
    background: rgba(59, 130, 246, 0.16);
    color: #60a5fa;
}

.th-row-actions {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
}

/* ── MODERN SWITCH ── */
.th-switch {
    position: relative;
    display: inline-block;
    width: 40px;
    height: 22px;
    cursor: pointer;
    flex-shrink: 0;
}
.th-switch input {
    opacity: 0;
    width: 0;
    height: 0;
}
.th-slider {
    position: absolute;
    inset: 0;
    background: #334155;
    border-radius: 999px;
    transition: 0.2s;
}
.th-slider::before {
    content: "";
    position: absolute;
    height: 16px;
    width: 16px;
    left: 3px;
    bottom: 3px;
    background: #fff;
    border-radius: 50%;
    transition: 0.2s;
}
.th-switch input:checked + .th-slider {
    background: var(--th-green);
}
.th-switch input:checked + .th-slider::before {
    transform: translateX(18px);
}

/* ── DEDICATED TOOL TAB HEADER & PANELS ── */
.th-tab-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 16px;
    border-radius: 14px;
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    margin-bottom: 14px;
}
.th-tab-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1 1 280px;
    min-width: 0;
}
.th-tab-header-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
}

.th-panel {
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    border-radius: 14px;
    padding: 16px;
    margin-bottom: 14px;
}
.th-panel-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 12px;
}

.th-kpi-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 10px;
    margin-bottom: 14px;
}
.th-mini-stat {
    background: var(--th-surface);
    border: 1px solid var(--th-border);
    border-radius: 12px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.th-mini-label { font-size: 11.5px; color: var(--th-muted); }
.th-mini-val { font-size: 18px; font-weight: 800; color: #fff; }

/* ── FORMS & BUTTONS ── */
.th-form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
}
.th-grid-3 { grid-template-columns: repeat(3, 1fr); }

.th-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 12px;
    color: var(--th-muted);
}

.th-input,
.th-textarea {
    width: 100%;
    padding: 8px 10px;
    border-radius: 9px;
    border: 1px solid var(--th-border-strong);
    background: var(--th-bg);
    color: var(--th-text);
    font-size: 12.5px;
    outline: none;
    transition: border-color 0.15s ease;
}
.th-input:focus,
.th-textarea:focus {
    border-color: var(--th-accent);
}
.th-input-sm { width: 72px; padding: 5px 8px; }
.th-textarea { resize: vertical; font-family: inherit; }

.th-check-row {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 12px;
}
.th-check {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    color: #e2e8f0;
    font-size: 12.5px;
}
.th-check input {
    width: 15px;
    height: 15px;
    accent-color: var(--th-accent);
}

.th-btn-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;
}
.th-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 9px;
    border: 1px solid transparent;
    font-size: 12.5px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.15s ease;
}
.th-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.th-btn-primary { background: var(--th-accent); color: #fff; }
.th-btn-primary:hover:not(:disabled) { filter: brightness(1.1); }
.th-btn-danger { background: var(--th-red); color: #fff; }
.th-btn-ghost {
    background: var(--th-surface-2);
    border-color: var(--th-border);
    color: #e2e8f0;
}
.th-btn-ghost:hover:not(:disabled) { background: var(--th-surface-3); color: #fff; }
.th-btn-xs { padding: 4px 9px; font-size: 11.5px; }

/* ── TABLES, TAGS, PROGRESS, MISC ── */
.th-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12.5px;
}
.th-table th,
.th-table td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--th-border);
    text-align: left;
}
.th-table th {
    color: var(--th-muted);
    font-weight: 600;
    font-size: 11.5px;
}

.th-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
}
.th-badge-green { background: rgba(16, 185, 129, 0.16); color: #34d399; }
.th-badge-blue { background: rgba(59, 130, 246, 0.16); color: #60a5fa; }
.th-badge-amber { background: rgba(245, 158, 11, 0.16); color: #fbbf24; }
.th-badge-red { background: rgba(239, 68, 68, 0.16); color: #f87171; }

.th-tag-list { display: flex; flex-wrap: wrap; gap: 6px; }
.th-tag-preview {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 8px;
    border-radius: 7px;
    font-size: 11.5px;
}
.th-tag-del {
    border: none;
    background: rgba(0, 0, 0, 0.25);
    color: inherit;
    border-radius: 50%;
    width: 16px;
    height: 16px;
    cursor: pointer;
    line-height: 1;
}

.th-res-item { margin-bottom: 12px; }
.th-res-head, .th-res-meta {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
}
.th-res-meta { color: var(--th-muted); margin-top: 4px; font-size: 11.5px; }
.th-progress-track {
    height: 7px;
    border-radius: 99px;
    background: var(--th-bg);
    overflow: hidden;
    margin-top: 6px;
}
.th-progress-fill { height: 100%; border-radius: 99px; transition: width 0.3s ease; }

.th-shortcut-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 8px;
}
.th-shortcut-chip {
    display: block;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--th-bg);
    border: 1px solid var(--th-border);
    color: #e2e8f0;
    text-decoration: none;
    font-weight: 600;
    font-size: 12px;
    transition: all 0.15s ease;
}
.th-shortcut-chip:hover {
    border-color: var(--th-accent);
    color: #fff;
}

.th-note-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 0;
    border-bottom: 1px solid var(--th-border);
}
.th-note-row:last-child { border-bottom: none; }

.th-log-row {
    display: flex;
    align-items: baseline;
    gap: 10px;
    padding: 7px 0;
    border-bottom: 1px solid var(--th-border);
    font-size: 12px;
}
.th-log-time { color: var(--th-dim); font-family: monospace; font-size: 11px; flex-shrink: 0; }
.th-log-tool { font-weight: 700; color: #cbd5e1; flex-shrink: 0; }

.th-swatches { display: flex; gap: 10px; margin-top: 8px; }
.th-swatch {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid transparent;
    cursor: pointer;
}
.th-swatch.is-active { border-color: #fff; transform: scale(1.1); }

.th-muted { color: var(--th-muted); }
.th-help { color: var(--th-muted); font-size: 12px; margin: 0 0 10px; }
.th-status-msg { margin: 10px 0 0; font-size: 12px; color: #93c5fd; }
.th-link { color: #60a5fa; text-decoration: none; font-weight: 600; }
.th-link:hover { text-decoration: underline; }
.th-text-green { color: #34d399; }
.th-text-blue { color: #60a5fa; }
.th-text-amber { color: #fbbf24; }
.th-text-red { color: #f87171; }
.th-star-active { color: #fbbf24 !important; }
.th-pin-active { color: #60a5fa !important; }

@media (max-width: 820px) {
    .th-kpi-grid { grid-template-columns: repeat(2, 1fr); }
    .th-form-grid, .th-grid-3 { grid-template-columns: 1fr; }
}
        `;
        document.head.appendChild(style);
    }
}
