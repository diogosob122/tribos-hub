// ==UserScript==
// @name         TRIBOS HUB v2
// @namespace    tribos-hub
// @version      2.0.0
// @author       Diogo Sobral
// @description  Hub moderno, modular e minimalista para Tribal Wars com aba dedicada para cada ferramenta
// @match        https://*.tribalwars.com/*
// @match        https://*.tribalwars.com.pt/*
// @match        https://*.tribalwars.net/*
// @match        https://*.tribalwars.com.br/*
// @match        https://*.tribalwars.co.uk/*
// @match        https://*.tribalwars.us/*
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
  class Kernel {
    static started = false;
    static boot() {
      if (this.started) {
        return;
      }
      this.started = true;
      console.log("🚀 THCore Kernel iniciado.");
    }
  }
  class GameData {
    static get available() {
      return typeof game_data !== "undefined" && Boolean(game_data?.player && game_data?.village);
    }
    static get world() {
      if (this.available && game_data.world) return game_data.world;
      const host = window.location.hostname;
      return host ? host.split(".")[0] : "local";
    }
    static get playerName() {
      return this.available ? game_data.player.name ?? "" : "";
    }
    static get playerId() {
      return this.available ? game_data.player.id ?? 0 : 0;
    }
    static get incomings() {
      if (!this.available) return 0;
      const n = Number(game_data.player.incomings);
      if (Number.isFinite(n) && n >= 0) return n;
      const dom = document.getElementById("incomings_amount")?.textContent?.trim();
      const parsed = Number(dom);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    }
    static get villageId() {
      return this.available ? game_data.village.id ?? 0 : 0;
    }
    static get villageName() {
      return this.available ? game_data.village.name ?? "" : "";
    }
    static get villageDisplayName() {
      return this.available ? game_data.village.display_name ?? "" : "";
    }
    static get villageCoord() {
      if (this.available && game_data.village.coord) return game_data.village.coord;
      const src = `${this.villageDisplayName} ${this.villageName}`;
      const m = src.match(/(?:^|\D)(\d{3})\|(\d{3})(?:\D|$)/);
      return m ? `${m[1]}|${m[2]}` : null;
    }
    static get wood() {
      return this.available ? game_data.village.wood ?? 0 : 0;
    }
    static get stone() {
      return this.available ? game_data.village.stone ?? 0 : 0;
    }
    static get iron() {
      return this.available ? game_data.village.iron ?? 0 : 0;
    }
    static get pop() {
      return this.available ? Number(game_data.village.pop ?? 0) : 0;
    }
    static get popMax() {
      return this.available ? Number(game_data.village.pop_max ?? 0) : 0;
    }
    static get storageMax() {
      if (!this.available) return null;
      const value = Number(game_data.village.storage_max);
      return Number.isFinite(value) && value > 0 ? value : null;
    }
    static get buildings() {
      if (!this.available || !game_data.village.buildings) return {};
      return Object.fromEntries(
        Object.entries(game_data.village.buildings).map(([name, level]) => [name, Number(level)]).filter(([, level]) => Number.isFinite(level))
      );
    }
    static get production() {
      if (!this.available) return { wood: null, stone: null, iron: null };
      const valuePerSecond = (n) => {
        if (n === void 0 || n === "") return null;
        const parsed = Number(n);
        return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 3600) : null;
      };
      return {
        wood: valuePerSecond(game_data.village.wood_prod),
        stone: valuePerSecond(game_data.village.stone_prod),
        iron: valuePerSecond(game_data.village.iron_prod)
      };
    }
  }
  const DEFAULT_SETTINGS = {
    dockPosition: "top",
    dockCollapsed: false,
    sidebarCollapsed: false,
    compactMode: false,
    accentColor: "#3b82f6",
    favorites: ["auto-farm", "builder", "attack-tagger", "snipe-cancel"],
    pinnedDock: [
      "security-alerts",
      "auto-farm",
      "builder",
      "snipe-cancel",
      "arrival-timer",
      "attack-tagger",
      "recruit",
      "mint-coins"
    ],
    enabledTools: {
      "security-alerts": true,
      "report-notes": true
    },
    toolConfigs: {},
    globalPaused: false
  };
  class StoreImpl {
    cache = null;
    listeners = /* @__PURE__ */ new Set();
    getStorageKey() {
      const host = window.location.hostname || "local";
      const player = GameData.playerId || 0;
      return `tribos-hub:v2:settings:${host}:${player}`;
    }
    load() {
      if (this.cache) return this.cache;
      try {
        const raw = localStorage.getItem(this.getStorageKey());
        if (!raw) {
          this.cache = structuredClone(DEFAULT_SETTINGS);
          return this.cache;
        }
        const parsed = JSON.parse(raw);
        this.cache = {
          ...structuredClone(DEFAULT_SETTINGS),
          ...parsed,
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
        this.cache = structuredClone(DEFAULT_SETTINGS);
        return this.cache;
      }
    }
    save() {
      if (!this.cache) return;
      try {
        localStorage.setItem(this.getStorageKey(), JSON.stringify(this.cache));
      } catch (err) {
        console.error("[TRIBOS HUB] Failed to persist settings:", err);
      }
      this.emit();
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
          ...structuredClone(DEFAULT_SETTINGS),
          ...parsed,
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
      this.cache = structuredClone(DEFAULT_SETTINGS);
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
  const ICONS = {
    brand: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z"/><path d="M9 12l2 2 4-4"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    activity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>`,
    castle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l2-2v3h3V5l2-2 2 2v3h3V5l2 2v14"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    sprout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    swords: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/></svg>`,
    coins: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    hammer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/></svg>`,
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
    { id: "inicio", label: "Início do mundo", color: "#10b981", icon: ICONS.sprout },
    { id: "defesa", label: "Defesa", color: "#3b82f6", icon: ICONS.shield },
    { id: "ataque", label: "Ataque", color: "#ef4444", icon: ICONS.swords },
    { id: "recursos", label: "Recursos & Gestão", color: "#f59e0b", icon: ICONS.coins },
    { id: "utilidades", label: "Utilidades", color: "#8b5cf6", icon: ICONS.wrench }
  ];
  function getCurrentScreenInfo() {
    const params = new URLSearchParams(window.location.search);
    const screen = params.get("screen") ?? (typeof game_data !== "undefined" ? game_data.screen ?? "" : "");
    const mode = params.get("mode") ?? (typeof game_data !== "undefined" ? game_data.mode ?? "" : "");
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
    tickTimer = null;
    captchaDetected = false;
    listeners = /* @__PURE__ */ new Set();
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
    isEnabled(toolId) {
      return Store.isToolEnabled(toolId);
    }
    isCaptchaDetected() {
      return this.captchaDetected;
    }
    isGlobalPaused() {
      return Store.load().globalPaused;
    }
    setGlobalPaused(paused) {
      Store.update({ globalPaused: paused });
      if (paused) {
        this.disableAllRunning();
        ActivityLog.add("hub", "Tribos Hub", "Execução global pausada pelo utilizador.", "warn");
      } else {
        this.captchaDetected = false;
        this.syncEnabledTools();
        ActivityLog.add("hub", "Tribos Hub", "Execução global retomada.", "success");
      }
      this.emit();
    }
    toggleTool(toolId, forceState) {
      const tool = this.toolMap.get(toolId);
      if (!tool) return false;
      const next = forceState !== void 0 ? forceState : !Store.isToolEnabled(toolId);
      Store.setToolEnabled(toolId, next);
      const { screen, mode } = getCurrentScreenInfo();
      if (next && !this.isGlobalPaused() && !this.captchaDetected && tool.matchesScreen(screen, mode)) {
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
      this.emit();
      return next;
    }
    start() {
      this.syncEnabledTools();
      if (this.tickTimer !== null) window.clearInterval(this.tickTimer);
      this.tickTimer = window.setInterval(() => this.tick(), 1e3);
    }
    syncEnabledTools() {
      const { screen, mode } = getCurrentScreenInfo();
      const paused = this.isGlobalPaused() || this.captchaDetected;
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
    }
    deactivateTool(tool) {
      if (!this.activeMap.has(tool.id)) return;
      this.activeMap.delete(tool.id);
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
    detectCaptcha() {
      const hasBotCheck = Boolean(
        document.getElementById("bot_check") || document.querySelector('iframe[src*="captcha"]') || document.querySelector(".botcheck-overlay") || document.body?.dataset?.botProtect !== void 0
      );
      if (hasBotCheck && !this.captchaDetected) {
        this.captchaDetected = true;
        this.disableAllRunning();
        ActivityLog.add(
          "security-alerts",
          "Segurança",
          "Proteção anti-bot / Captcha detetado! Todas as ferramentas foram pausadas automaticamente.",
          "error"
        );
        this.emit();
      }
      return hasBotCheck;
    }
    tick() {
      if (this.detectCaptcha()) return;
      if (this.isGlobalPaused()) return;
      const now = Date.now();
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
          if (!this.isGlobalPaused() && !this.captchaDetected && tool.matchesScreen(screen, mode)) {
            const info = tool.getRuntimeInfo();
            if (info.running) {
              runningHereCount++;
              runningNames.push(tool.name);
            }
          }
        }
      }
      let activeActionText = "Nenhuma ação em curso nesta tela";
      if (this.captchaDetected) {
        activeActionText = "CAPTCHA detetado — execução pausada por segurança";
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
      this.listeners.forEach((fn) => fn());
    }
  }
  const ToolEngine = new ToolEngineImpl();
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
  const DEFAULTS$a = {
    mode: "smart",
    minIntervalMs: 280,
    maxIntervalMs: 480,
    maxWallLevel: 2,
    skipUnknownWall: false,
    autoReloadSec: 300,
    switchVillageWhenEmpty: false
  };
  class AutoFarmTool {
    id = "auto-farm";
    name = "Auto Farm";
    shortDesc = "Envia ataques A/B inteligentes no Assistente de Farm com filtro de muralha.";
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
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$a);
    }
    matchesScreen(screen) {
      return screen === "am_farm";
    }
    onEnable() {
      if (this.running) return;
      this.running = true;
      const cfg = this.getConfig();
      this.reloadAt = cfg.autoReloadSec > 0 ? Date.now() + cfg.autoReloadSec * 1e3 : null;
      this.statusText = "A farmar...";
      ActivityLog.add(this.id, this.name, `Iniciado em modo ${cfg.mode.toUpperCase()} (muralha <= ${cfg.maxWallLevel}).`, "success");
      this.scheduleNextAttack();
    }
    onDisable() {
      this.running = false;
      if (this.attackTimer !== null) {
        window.clearTimeout(this.attackTimer);
        this.attackTimer = null;
      }
      this.reloadAt = null;
      this.statusText = "Parado";
    }
    onTick(now) {
      if (!this.running || !this.reloadAt) return;
      if (now >= this.reloadAt) {
        ActivityLog.add(this.id, this.name, "Recarregando página para novo ciclo de farm.", "info");
        window.location.reload();
      }
    }
    scheduleNextAttack() {
      if (!this.running) return;
      const cfg = this.getConfig();
      const min = Math.max(200, Number(cfg.minIntervalMs) || 280);
      const max = Math.max(min, Number(cfg.maxIntervalMs) || 480);
      const wait = Math.round(min + Math.random() * (max - min));
      this.attackTimer = window.setTimeout(() => {
        this.executeOneAttack();
        if (this.running) this.scheduleNextAttack();
      }, wait);
    }
    hasEnoughUnits(template) {
      if (!template || typeof Accountmanager === "undefined" || !Accountmanager?.farm?.current_units) {
        return true;
      }
      const current = Accountmanager.farm.current_units;
      for (const [unit, needed] of Object.entries(template)) {
        if (needed > 0 && (current[unit] ?? 0) < needed) return false;
      }
      return true;
    }
    executeOneAttack() {
      if (!this.running || ToolEngine.isCaptchaDetected()) return;
      const cfg = this.getConfig();
      const rows = Array.from(
        document.querySelectorAll("#plunder_list tr[id^='village_']")
      ).filter((row2) => row2.style.display !== "none" && row2.dataset.thProcessed !== "1");
      if (rows.length === 0) {
        this.statusText = "Sem aldeias na lista";
        if (cfg.switchVillageWhenEmpty) {
          const nextBtn = document.querySelector(".arrowRight, .groupRight");
          if (nextBtn) {
            ActivityLog.add(this.id, this.name, "Lista concluída — a mudar para próxima aldeia.", "info");
            nextBtn.click();
          }
        }
        return;
      }
      const row = rows[0];
      const wallCell = row.querySelectorAll("td")[6]?.textContent?.trim() ?? "?";
      const wallNum = parseInt(wallCell, 10);
      if (wallCell === "?" && cfg.skipUnknownWall || !isNaN(wallNum) && wallNum > cfg.maxWallLevel) {
        row.dataset.thProcessed = "1";
        this.skippedCount++;
        this.statusText = `Ignorada (muralha ${wallCell})`;
        return;
      }
      const templatesObj = typeof Accountmanager !== "undefined" ? Accountmanager?.farm?.templates : void 0;
      const [templateA, templateB] = templatesObj ? Object.values(templatesObj) : [void 0, void 0];
      const lootImg = row.querySelector("img[src*='max_loot']");
      const isFullLoot = Boolean(lootImg?.getAttribute("src")?.endsWith("1.png"));
      let chosen = "a";
      if (cfg.mode === "b") {
        chosen = "b";
      } else if (cfg.mode === "smart" && isFullLoot && this.hasEnoughUnits(templateB)) {
        chosen = "b";
      } else {
        chosen = "a";
      }
      const chosenTpl = chosen === "b" ? templateB : templateA;
      if (!this.hasEnoughUnits(chosenTpl)) {
        if (chosen === "b" && this.hasEnoughUnits(templateA)) {
          chosen = "a";
        } else {
          this.statusText = "A aguardar tropas...";
          return;
        }
      }
      const link = row.querySelector(`a.farm_icon.farm_icon_${chosen}`);
      if (link && !link.classList.contains("farm_icon_disabled")) {
        row.dataset.thProcessed = "1";
        link.click();
        this.sentCount++;
        this.statusText = `Enviados: ${this.sentCount} (último ${chosen.toUpperCase()})`;
        ToolEngine.notifyUpdate();
      } else {
        row.dataset.thProcessed = "1";
      }
    }
    getRuntimeInfo() {
      const remaining = this.reloadAt ? Math.max(0, Math.round((this.reloadAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.sentCount > 0 ? this.sentCount : void 0,
        countdownSec: this.running ? remaining : null
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      const remaining = this.reloadAt ? Math.max(0, Math.round((this.reloadAt - Date.now()) / 1e3)) : null;
      const remainingStr = remaining !== null ? `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}` : "—";
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Enviados (sessão)</span>
                    <strong class="th-mini-val">${this.sentCount}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Ignorados (muralha)</span>
                    <strong class="th-mini-val">${this.skippedCount}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Próximo reload</span>
                    <strong class="th-mini-val">${escapeHtml(remainingStr)}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Configuração do Farm</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Modo de modelo</span>
                        <select class="th-input" data-cfg="mode">
                            <option value="smart" ${cfg.mode === "smart" ? "selected" : ""}>Inteligente (B se saque cheio, senão A)</option>
                            <option value="a" ${cfg.mode === "a" ? "selected" : ""}>Sempre Modelo A</option>
                            <option value="b" ${cfg.mode === "b" ? "selected" : ""}>Sempre Modelo B</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Muralha máxima permitida</span>
                        <input class="th-input" type="number" min="0" max="20" data-cfg="maxWallLevel" value="${cfg.maxWallLevel}">
                    </label>
                    <label class="th-field">
                        <span>Intervalo mínimo (ms)</span>
                        <input class="th-input" type="number" min="200" max="5000" step="20" data-cfg="minIntervalMs" value="${cfg.minIntervalMs}">
                    </label>
                    <label class="th-field">
                        <span>Intervalo máximo (ms)</span>
                        <input class="th-input" type="number" min="250" max="10000" step="20" data-cfg="maxIntervalMs" value="${cfg.maxIntervalMs}">
                    </label>
                    <label class="th-field">
                        <span>Auto-reload (segundos, 0 = off)</span>
                        <input class="th-input" type="number" min="0" max="3600" step="30" data-cfg="autoReloadSec" value="${cfg.autoReloadSec}">
                    </label>
                </div>

                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="skipUnknownWall" ${cfg.skipUnknownWall ? "checked" : ""}>
                        <span>Ignorar aldeias com muralha desconhecida (?)</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="switchVillageWhenEmpty" ${cfg.switchVillageWhenEmpty ? "checked" : ""}>
                        <span>Mudar para a próxima aldeia quando a lista terminar</span>
                    </label>
                </div>

                <div class="th-btn-row">
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="reset-stats">Limpar contadores</button>
                </div>
            </div>
        `;
    }
    onAction(action) {
      if (action === "reset-stats") {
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
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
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
  class BuildingManager {
    static getQueue() {
      return Array.from(document.querySelectorAll("#overview_buildqueue tr.queueRow")).map((row) => {
        const cells = row.querySelectorAll("td");
        return {
          name: cells[1]?.textContent?.split("\n")[0]?.trim() ?? "Edifício",
          remainingTime: row.querySelector(".small")?.textContent?.trim() ?? "-"
        };
      }).filter((item) => item.name !== "Edifício" || item.remainingTime !== "-");
    }
    static getCurrentBuilding() {
      const row = document.querySelector(
        "#overview_buildqueue tr.queueRow"
      );
      if (!row) {
        return "Nenhuma";
      }
      const cells = row.querySelectorAll("td");
      if (cells.length < 2) {
        return "Nenhuma";
      }
      return cells[1].textContent?.split("\n")[0]?.trim() ?? "Nenhuma";
    }
    static getRemainingTime() {
      const row = document.querySelector(
        "#overview_buildqueue tr.queueRow"
      );
      if (!row) {
        return "-";
      }
      const time = row.querySelector(
        ".small"
      );
      return time?.textContent?.trim() ?? "-";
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
  const DEFAULTS$9 = {
    autoBuild: false,
    autoInstantFree: true,
    maxQueueLength: 2
  };
  function normalizeName(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-PT").trim();
  }
  function modelKey() {
    return `tribos-hub:build-model:${window.location.hostname}:${GameData.playerId}:${GameData.villageId}`;
  }
  function planKey() {
    return `tribos-hub:build-plan:${window.location.hostname}:${GameData.playerId}:${GameData.villageId}`;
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
    shortDesc = "Modelo de construção por aldeia, importação de fila e auto-construção no Ed. Principal.";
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
      return Store.getToolConfig(this.id, DEFAULTS$9);
    }
    getTargets() {
      try {
        const raw = localStorage.getItem(modelKey());
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return Object.fromEntries(
          Object.entries(parsed).map(([k, v]) => [k, Number(v)]).filter(([k, v]) => k in BUILDING_LABELS && Number.isInteger(v) && v > 0 && v <= 99)
        );
      } catch {
        return {};
      }
    }
    saveTargets(targets) {
      localStorage.setItem(modelKey(), JSON.stringify(targets));
    }
    getPlan() {
      try {
        const raw = localStorage.getItem(planKey());
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    matchesScreen(screen) {
      return screen === "main";
    }
    onEnable() {
      this.running = true;
      this.statusText = "A monitorizar fila";
    }
    onDisable() {
      this.running = false;
      this.statusText = "Parado";
    }
    onTick(now) {
      if (!this.running || now - this.lastActionAt < 2500) return;
      const cfg = this.getConfig();
      if (cfg.autoInstantFree) {
        const freeBtn = document.querySelector(".btn-instant-free");
        if (freeBtn && freeBtn.offsetParent !== null) {
          freeBtn.click();
          this.lastActionAt = now;
          this.statusText = "Concluído grátis!";
          ActivityLog.add(this.id, this.name, "Botão de conclusão instantânea grátis acionado.", "success");
          return;
        }
      }
      if (!cfg.autoBuild) return;
      const queueRows = document.querySelectorAll("#buildqueue tr.sortable_row, #buildqueue tr.lit, #buildqueue tr[class*='buildorder_']");
      const currentQueueLen = queueRows.length;
      const maxQueue = Math.max(1, Number(cfg.maxQueueLength) || 2);
      if (currentQueueLen >= maxQueue) {
        this.statusText = `Fila cheia (${currentQueueLen}/${maxQueue})`;
        return;
      }
      const nextBuilding = this.findNextBuildable();
      if (!nextBuilding) {
        this.statusText = "Sem ordens pendentes / recursos insuficientes";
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
    findNextBuildable() {
      const buildings = GameData.buildings;
      const plan = this.getPlan();
      const targets = this.getTargets();
      if (plan.length > 0) {
        for (const order of plan) {
          const current = buildings[order.building] ?? 0;
          if (current < order.targetLevel) {
            if (this.canAffordInMain(order.building)) return order.building;
            return null;
          }
        }
      }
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
    getRuntimeInfo() {
      const queue = BuildingManager.getQueue();
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: queue.length > 0 ? queue.length : void 0
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      const buildings = GameData.buildings;
      const targets = this.getTargets();
      const plan = this.getPlan();
      const queue = BuildingManager.getQueue();
      const modelRows = Object.entries(BUILDING_LABELS).filter(([key]) => buildings[key] !== void 0).map(([key, label]) => {
        const current = buildings[key];
        const target = targets[key] ?? 0;
        const status = target === 0 ? `<span class="th-muted">—</span>` : current >= target ? `<span class="th-badge th-badge-green">Concluído</span>` : `<span class="th-badge th-badge-blue">${current} → ${target}</span>`;
        return `
                    <tr>
                        <td>${escapeHtml(label)}</td>
                        <td><strong>${current}</strong></td>
                        <td>
                            <input class="th-input th-input-sm" type="number" min="0" max="99"
                                data-building-target="${escapeHtml(key)}" value="${target || ""}" placeholder="—">
                        </td>
                        <td>${status}</td>
                    </tr>
                `;
      }).join("");
      const queueHtml = queue.length ? queue.map((item, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.remainingTime)}</td></tr>`).join("") : `<tr><td colspan="3" class="th-muted">Sem fila visível nesta tela.</td></tr>`;
      return `
            <div class="th-panel">
                <div class="th-panel-title">Automação no Edifício Principal</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Tamanho máx. da fila</span>
                        <input class="th-input" type="number" min="1" max="10" data-cfg="maxQueueLength" value="${cfg.maxQueueLength}">
                    </label>
                </div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="autoInstantFree" ${cfg.autoInstantFree ? "checked" : ""}>
                        <span>Clicar automaticamente em "Concluir grátis" (&lt; 3 min)</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="autoBuild" ${cfg.autoBuild ? "checked" : ""}>
                        <span>Construir automaticamente o próximo edifício do modelo/plano</span>
                    </label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Fila de Construção Atual</div>
                <table class="th-table">
                    <thead><tr><th>#</th><th>Edifício</th><th>Restante</th></tr></thead>
                    <tbody>${queueHtml}</tbody>
                </table>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Importar Plano de Construção (${plan.length} ordens guardadas)</div>
                <p class="th-help">Cola linhas no formato <code>Edifício principal +1 (Nível 5)</code>. O plano fica guardado para esta aldeia.</p>
                <textarea class="th-textarea" rows="4" data-build-plan-input placeholder="Edifício principal +1 (Nível 2)&#10;Bosque +1 (Nível 3)"></textarea>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="import-plan">Importar plano</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="clear-plan">Limpar plano</button>
                </div>
                ${this.importMessage ? `<p class="th-status-msg">${escapeHtml(this.importMessage)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Modelo de Metas desta Aldeia</div>
                ${modelRows ? `<table class="th-table"><thead><tr><th>Edifício</th><th>Atual</th><th>Alvo</th><th>Estado</th></tr></thead><tbody>${modelRows}</tbody></table>` : `<p class="th-muted">Abre uma página do jogo com dados da aldeia para configurar metas.</p>`}
            </div>
        `;
    }
    onAction(action, _target, container) {
      if (action === "import-plan") {
        const textarea = container.querySelector("[data-build-plan-input]");
        if (!textarea) return;
        const orders = parseBuildPlan(textarea.value);
        if (!orders.length) {
          this.importMessage = "Nenhuma ordem válida encontrada. Usa o formato: Edifício +1 (Nível 2).";
          return;
        }
        const targets = {};
        for (const o of orders) targets[o.building] = Math.max(targets[o.building] ?? 0, o.targetLevel);
        this.saveTargets(targets);
        localStorage.setItem(planKey(), JSON.stringify(orders));
        this.importMessage = `Importado: ${orders.length} ordens em ${Object.keys(targets).length} edifícios.`;
        ActivityLog.add(this.id, this.name, this.importMessage, "success");
      } else if (action === "clear-plan") {
        localStorage.removeItem(planKey());
        this.importMessage = "Plano limpo para esta aldeia.";
      }
    }
    onChange(target) {
      const building = target.dataset.buildingTarget;
      if (building && building in BUILDING_LABELS) {
        const level = Number(target.value);
        if (!Number.isInteger(level) || level < 0 || level > 99) return;
        const targets = this.getTargets();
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
    ["spear", "Lanceiro"],
    ["sword", "Espadachim"],
    ["axe", "Viking"],
    ["archer", "Arqueiro"],
    ["spy", "Batedor"],
    ["light", "Cav. Leve"],
    ["marcher", "Arq. a Cavalo"],
    ["heavy", "Cav. Pesada"],
    ["ram", "Aríete"],
    ["catapult", "Catapulta"]
  ];
  const DEFAULTS$8 = {
    intervalSec: 45,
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
    shortDesc = "Recruta lotes de tropas automaticamente no Quartel/Estábulo/Recrutamento.";
    category = "inicio";
    screenLabel = "Recrutar";
    targetScreen = { screen: "train" };
    accent = "#06b6d4";
    icon = ICONS.users;
    running = false;
    nextRunAt = 0;
    cycles = 0;
    statusText = "Pronto";
    getConfig() {
      const cfg = Store.getToolConfig(this.id, DEFAULTS$8);
      return {
        intervalSec: Number(cfg.intervalSec) || 45,
        units: { ...DEFAULTS$8.units, ...cfg.units ?? {} }
      };
    }
    matchesScreen(screen) {
      return screen === "train" || screen === "barracks" || screen === "stable" || screen === "garage";
    }
    onEnable() {
      this.running = true;
      this.nextRunAt = Date.now() + 2e3;
      this.statusText = "A aguardar ciclo";
    }
    onDisable() {
      this.running = false;
      this.nextRunAt = 0;
      this.statusText = "Parado";
    }
    onTick(now) {
      if (!this.running || now < this.nextRunAt) return;
      const cfg = this.getConfig();
      this.executeRecruit(cfg);
      this.nextRunAt = now + Math.max(15, cfg.intervalSec) * 1e3;
    }
    executeRecruit(cfg) {
      let filled = 0;
      for (const [unit, qty] of Object.entries(cfg.units)) {
        if (!qty || qty <= 0) continue;
        const input = document.querySelector(`input[name='${unit}']`);
        if (input && !input.disabled) {
          input.value = String(qty);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          filled++;
        }
      }
      if (filled === 0) {
        this.statusText = "Sem campos disponíveis";
        return;
      }
      window.setTimeout(() => {
        if (!this.running) return;
        const submit = document.querySelector("input.btn-recruit[type='submit'], input[type='submit'][value]");
        if (submit) {
          submit.click();
          this.cycles++;
          this.statusText = `Ciclo #${this.cycles} enviado`;
          ActivityLog.add(this.id, this.name, `Recrutamento submetido (${filled} tipos de unidade).`, "success");
        }
      }, 900);
    }
    getRuntimeInfo() {
      const sec = this.running && this.nextRunAt > 0 ? Math.max(0, Math.round((this.nextRunAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        countdownSec: sec
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      const unitFields = UNITS.map(([key, label]) => `
            <label class="th-field">
                <span>${label}</span>
                <input class="th-input" type="number" min="0" max="5000" data-unit="${key}" value="${cfg.units[key] ?? 0}">
            </label>
        `).join("");
      return `
            <div class="th-panel">
                <div class="th-panel-title">Configuração de Recrutamento por Lote</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Intervalo entre ciclos (segundos)</span>
                        <input class="th-input" type="number" min="15" max="3600" data-cfg="intervalSec" value="${cfg.intervalSec}">
                    </label>
                </div>
                <div class="th-form-grid th-grid-3">${unitFields}</div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="run-now">Recrutar agora</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="clear-units">Zerar unidades</button>
                </div>
            </div>
        `;
    }
    onAction(action) {
      if (action === "run-now") {
        this.executeRecruit(this.getConfig());
      } else if (action === "clear-units") {
        const zeroed = Object.fromEntries(UNITS.map(([k]) => [k, 0]));
        Store.setToolConfig(this.id, { units: zeroed });
      }
    }
    onChange(target) {
      if (target.dataset.cfg === "intervalSec") {
        Store.setToolConfig(this.id, { intervalSec: Math.max(15, Number(target.value) || 45) });
        return;
      }
      const unit = target.dataset.unit;
      if (!unit) return;
      const cfg = this.getConfig();
      cfg.units[unit] = Math.max(0, Number(target.value) || 0);
      Store.setToolConfig(this.id, { units: cfg.units });
    }
  }
  const DEFAULTS$7 = {
    reserveSpear: 0,
    reserveSword: 0,
    useLight: false,
    preferredOption: 4,
    intervalSec: 120
  };
  class ScavengeTool {
    id = "scavenge";
    name = "Coleta Individual";
    shortDesc = "Preenche e despacha buscas de coleta automaticamente respeitando reservas.";
    category = "inicio";
    screenLabel = "Praça > Coleta";
    targetScreen = { screen: "place", mode: "scavenge" };
    accent = "#14b8a6";
    icon = ICONS.compass;
    running = false;
    nextCheckAt = 0;
    dispatches = 0;
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$7);
    }
    matchesScreen(screen, mode) {
      return screen === "place" && mode === "scavenge";
    }
    onEnable() {
      this.running = true;
      this.nextCheckAt = Date.now() + 2e3;
      this.statusText = "A verificar coletas";
    }
    onDisable() {
      this.running = false;
      this.nextCheckAt = 0;
      this.statusText = "Parado";
    }
    onTick(now) {
      if (!this.running || now < this.nextCheckAt) return;
      const cfg = this.getConfig();
      this.tryDispatch(cfg);
      this.nextCheckAt = now + Math.max(30, Number(cfg.intervalSec) || 120) * 1e3;
    }
    tryDispatch(cfg) {
      const sendBtns = Array.from(document.querySelectorAll(".free_send_button:not(.btn-disabled)"));
      if (sendBtns.length === 0) {
        this.statusText = "Nenhuma coleta livre";
        return;
      }
      const fillUnit = (name, reserve) => {
        const availEl = document.querySelector(`a.units-entry-all[data-unit='${name}']`);
        const input = document.querySelector(`input.unitsInput[name='${name}']`);
        if (!availEl || !input) return 0;
        const total = parseInt(availEl.textContent?.replace(/\D/g, "") ?? "0", 10);
        const send = Math.max(0, total - reserve);
        if (send > 0) {
          input.value = String(send);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }
        return send;
      };
      let totalFilled = 0;
      totalFilled += fillUnit("spear", Number(cfg.reserveSpear) || 0);
      totalFilled += fillUnit("sword", Number(cfg.reserveSword) || 0);
      if (cfg.useLight) totalFilled += fillUnit("light", 0);
      if (totalFilled <= 0) {
        this.statusText = "Sem tropas livres para coleta";
        return;
      }
      const idx = Math.min(sendBtns.length - 1, Math.max(0, (Number(cfg.preferredOption) || 4) - 1));
      const targetBtn = sendBtns[idx] ?? sendBtns[sendBtns.length - 1];
      window.setTimeout(() => {
        targetBtn.click();
        this.dispatches++;
        this.statusText = `Coleta #${this.dispatches} enviada`;
        ActivityLog.add(this.id, this.name, `Coleta enviada com ${totalFilled} tropas.`, "success");
      }, 700);
    }
    getRuntimeInfo() {
      const sec = this.running && this.nextCheckAt > 0 ? Math.max(0, Math.round((this.nextCheckAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.dispatches > 0 ? this.dispatches : void 0,
        countdownSec: sec
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Configuração da Coleta</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Nível preferencial (1 a 4)</span>
                        <select class="th-input" data-cfg="preferredOption">
                            <option value="1" ${cfg.preferredOption === 1 ? "selected" : ""}>1 — Pequena Coleta</option>
                            <option value="2" ${cfg.preferredOption === 2 ? "selected" : ""}>2 — Média Coleta</option>
                            <option value="3" ${cfg.preferredOption === 3 ? "selected" : ""}>3 — Grande Coleta</option>
                            <option value="4" ${cfg.preferredOption === 4 ? "selected" : ""}>4 — Extrema Coleta (máx. disponível)</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Intervalo de verificação (seg)</span>
                        <input class="th-input" type="number" min="30" max="1800" data-cfg="intervalSec" value="${cfg.intervalSec}">
                    </label>
                    <label class="th-field">
                        <span>Reservar Lanceiros na aldeia</span>
                        <input class="th-input" type="number" min="0" max="20000" data-cfg="reserveSpear" value="${cfg.reserveSpear}">
                    </label>
                    <label class="th-field">
                        <span>Reservar Espadachins na aldeia</span>
                        <input class="th-input" type="number" min="0" max="20000" data-cfg="reserveSword" value="${cfg.reserveSword}">
                    </label>
                </div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="useLight" ${cfg.useLight ? "checked" : ""}>
                        <span>Incluir Cavalaria Leve na coleta</span>
                    </label>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="dispatch-now">Enviar coleta agora</button>
                </div>
            </div>
        `;
    }
    onAction(action) {
      if (action === "dispatch-now") {
        this.tryDispatch(this.getConfig());
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : Number(target.value);
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULT_TAGS = [
    { short: "FA", label: "[Fake]", bg: "#ec4899", fg: "#ffffff" },
    { short: "D", label: "[Desviar]", bg: "#f97316", fg: "#ffffff" },
    { short: "D!", label: "[Desviado]", bg: "#ea580c", fg: "#ffffff" },
    { short: "S", label: "[Snipar]", bg: "#3b82f6", fg: "#ffffff" },
    { short: "S!", label: "[Snipado]", bg: "#06b6d4", fg: "#ffffff" },
    { short: "SC", label: "[Snipe Cancel]", bg: "#ef4444", fg: "#ffffff" },
    { short: "M", label: "[Morto]", bg: "#10b981", fg: "#ffffff" },
    { short: "R", label: "[Reconquistar]", bg: "#64748b", fg: "#ffffff" },
    { short: "RF", label: "[Reforçar]", bg: "#1e293b", fg: "#f8fafc" },
    { short: "PV", label: "[Possível Full]", bg: "#1d4ed8", fg: "#ffffff" },
    { short: "✓", label: " | ✓", bg: "#22c55e", fg: "#052e16", append: true }
  ];
  const DEFAULTS$6 = {
    fontSize: 10,
    tags: DEFAULT_TAGS
  };
  class AttackTaggerTool {
    id = "attack-tagger";
    name = "Etiquetador & Cores";
    shortDesc = "Botões rápidos coloridos para renomear ataques recebidos com 1 clique.";
    category = "defesa";
    screenLabel = "Ataques chegando / Visão geral";
    targetScreen = { screen: "overview_villages", mode: "incomings" };
    accent = "#3b82f6";
    icon = ICONS.tag;
    running = false;
    injectedCount = 0;
    getConfig() {
      const cfg = Store.getToolConfig(this.id, DEFAULTS$6);
      return {
        fontSize: Number(cfg.fontSize) || 10,
        tags: Array.isArray(cfg.tags) && cfg.tags.length > 0 ? cfg.tags : DEFAULT_TAGS
      };
    }
    matchesScreen(screen, mode) {
      return screen === "overview_villages" && mode === "incomings" || screen === "overview" || screen === "info_village" || screen === "place";
    }
    onEnable() {
      this.running = true;
      this.injectButtons();
    }
    onDisable() {
      this.running = false;
      document.querySelectorAll(".th-tagger-bar").forEach((el) => el.remove());
      this.injectedCount = 0;
    }
    onTick() {
      if (!this.running) return;
      this.injectButtons();
    }
    injectButtons() {
      const cfg = this.getConfig();
      const rows = document.querySelectorAll(
        "#incomings_table tr.nowrap, #commands_incomings .command-row"
      );
      let count = 0;
      rows.forEach((row) => {
        const container = row.querySelector(".quickedit-content");
        if (!container) return;
        if (container.querySelector(".th-tagger-bar")) {
          count++;
          return;
        }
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
            const renameBtn = row.querySelector(".rename-icon");
            renameBtn?.click();
            const input = row.querySelector("input[type='text']");
            const saveBtn = row.querySelector("input[type='button']");
            if (input && saveBtn) {
              const base = tag.append ? input.value.trim() : input.value.trim().split(" ")[0];
              input.value = tag.append ? `${base}${tag.label}` : `${base} ${tag.label}`;
              saveBtn.click();
              ActivityLog.add(this.id, this.name, `Ataque etiquetado como ${tag.label}.`, "info");
            }
          });
          bar.appendChild(btn);
        });
        container.appendChild(bar);
        count++;
      });
      this.injectedCount = count;
    }
    getRuntimeInfo() {
      return {
        running: this.running,
        statusText: this.running ? `${this.injectedCount} linhas etiquetáveis` : "Desligado",
        badge: this.injectedCount > 0 ? this.injectedCount : void 0
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      const chips = cfg.tags.map((tag, i) => `
            <span class="th-tag-preview" style="background:${escapeHtml(tag.bg)};color:${escapeHtml(tag.fg)}">
                <strong>${escapeHtml(tag.short)}</strong> ${escapeHtml(tag.label)}
                <button type="button" class="th-tag-del" data-tool-action="remove-tag" data-index="${i}" title="Remover">×</button>
            </span>
        `).join("");
      return `
            <div class="th-panel">
                <div class="th-panel-title">Etiquetas Ativas (${cfg.tags.length})</div>
                <div class="th-tag-list">${chips}</div>
                <div class="th-form-grid" style="margin-top:14px">
                    <label class="th-field">
                        <span>Tamanho do texto nos botões (px)</span>
                        <input class="th-input" type="number" min="8" max="14" data-cfg="fontSize" value="${cfg.fontSize}">
                    </label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Adicionar Nova Etiqueta</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Sigla (ex: NT)</span>
                        <input class="th-input" type="text" maxlength="6" data-new-tag-short placeholder="NT">
                    </label>
                    <label class="th-field">
                        <span>Texto (ex: [Nobre Train])</span>
                        <input class="th-input" type="text" maxlength="30" data-new-tag-label placeholder="[Nobre Train]">
                    </label>
                    <label class="th-field">
                        <span>Cor</span>
                        <input class="th-input" type="color" data-new-tag-color value="#8b5cf6">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="add-tag">Adicionar etiqueta</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="reset-tags">Repor predefinições</button>
                </div>
            </div>
        `;
    }
    onAction(action, target, container) {
      const cfg = this.getConfig();
      if (action === "remove-tag") {
        const idx = Number(target.dataset.index);
        if (!Number.isInteger(idx)) return;
        const next = cfg.tags.filter((_, i) => i !== idx);
        Store.setToolConfig(this.id, { tags: next });
      } else if (action === "add-tag") {
        const short = container.querySelector("[data-new-tag-short]")?.value.trim() ?? "";
        const label = container.querySelector("[data-new-tag-label]")?.value.trim() ?? "";
        const bg = container.querySelector("[data-new-tag-color]")?.value ?? "#8b5cf6";
        if (!short || !label) return;
        const next = [...cfg.tags, { short, label, bg, fg: "#ffffff" }];
        Store.setToolConfig(this.id, { tags: next });
        ActivityLog.add(this.id, this.name, `Etiqueta ${label} adicionada.`, "success");
      } else if (action === "reset-tags") {
        Store.setToolConfig(this.id, { tags: DEFAULT_TAGS });
      }
      if (this.running) {
        document.querySelectorAll(".th-tagger-bar").forEach((el) => el.remove());
        this.injectButtons();
      }
    }
    onChange(target) {
      if (target.dataset.cfg === "fontSize") {
        Store.setToolConfig(this.id, { fontSize: Math.min(14, Math.max(8, Number(target.value) || 10)) });
      }
    }
  }
  const DEFAULTS$5 = {
    targetTime: "12:00:00",
    targetMs: 500,
    cancelWindowMin: 10,
    offsetMs: 0
  };
  function pad2(n) {
    return String(Math.floor(Math.abs(n))).padStart(2, "0");
  }
  function pad3(n) {
    return String(Math.floor(Math.abs(n))).padStart(3, "0");
  }
  function msToClock(ms) {
    const norm = (ms % 864e5 + 864e5) % 864e5;
    const h = Math.floor(norm / 36e5);
    const m = Math.floor(norm % 36e5 / 6e4);
    const s = Math.floor(norm % 6e4 / 1e3);
    const rem = norm % 1e3;
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}.${pad3(rem)}`;
  }
  function parseClockToMs(clock, ms) {
    const parts = clock.trim().split(":").map(Number);
    if (parts.length !== 3 || parts.some((p) => !Number.isFinite(p))) return null;
    const [h, m, s] = parts;
    return (h * 3600 + m * 60 + s) * 1e3 + Math.max(0, Math.min(999, ms));
  }
  class SnipeCancelTool {
    id = "snipe-cancel";
    name = "Snipe por Cancelamento";
    shortDesc = "Calcula hora exata de envio e cancelamento ao milissegundo na Praça de Reunião.";
    category = "defesa";
    screenLabel = "Praça de Reunião";
    targetScreen = { screen: "place" };
    accent = "#0ea5e9";
    icon = ICONS.scissors;
    armed = false;
    timerId = null;
    sendTargetClock = "";
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$5);
    }
    matchesScreen(screen) {
      return screen === "place";
    }
    onDisable() {
      this.disarm();
    }
    disarm() {
      this.armed = false;
      if (this.timerId !== null) {
        window.clearInterval(this.timerId);
        this.timerId = null;
      }
      this.statusText = "Desarmado";
      ToolEngine.notifyUpdate();
    }
    armSend() {
      const confirmBtn = document.getElementById("troop_confirm_submit");
      if (!confirmBtn) {
        this.statusText = "Abre a página de confirmação (Enviar ataque/apoio) primeiro.";
        ActivityLog.add(this.id, this.name, this.statusText, "warn");
        return;
      }
      const cfg = this.getConfig();
      const calc = this.compute(cfg);
      if (!calc) return;
      this.disarm();
      this.armed = true;
      this.sendTargetClock = calc.sendStr.slice(0, 8);
      const targetDelay = Math.max(0, calc.sendMs % 1e3 + Number(cfg.offsetMs || 0));
      this.statusText = `Armado para enviar às ${calc.sendStr}`;
      ActivityLog.add(this.id, this.name, `Snipe Cancel armado: enviar às ${calc.sendStr}, cancelar às ${calc.cancelStr}.`, "success");
      this.timerId = window.setInterval(() => {
        const serverTime = document.getElementById("serverTime")?.textContent?.trim();
        if (!serverTime) return;
        if (serverTime === this.sendTargetClock) {
          if (this.timerId !== null) window.clearInterval(this.timerId);
          this.timerId = null;
          window.setTimeout(() => {
            document.getElementById("troop_confirm_submit")?.click();
            this.armed = false;
            this.statusText = `Enviado! Cancelar às ${calc.cancelStr}`;
            ActivityLog.add(this.id, this.name, `Comando enviado! Lembra-te de cancelar às ${calc.cancelStr}.`, "success");
            ToolEngine.notifyUpdate();
          }, targetDelay);
        }
      }, 10);
      ToolEngine.notifyUpdate();
    }
    compute(cfg) {
      const attackMs = parseClockToMs(cfg.targetTime, Number(cfg.targetMs) || 0);
      if (attackMs === null) return null;
      const halfWindowMs = Math.max(1, Number(cfg.cancelWindowMin) || 10) * 60 * 1e3;
      const cancelMs = attackMs - Math.floor(halfWindowMs / 2);
      const sendMs = attackMs - halfWindowMs;
      return {
        sendMs,
        cancelMs,
        sendStr: msToClock(sendMs),
        cancelStr: msToClock(cancelMs)
      };
    }
    getRuntimeInfo() {
      return {
        running: this.armed,
        statusText: this.armed ? this.statusText : "Em espera"
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      const calc = this.compute(cfg);
      const onConfirm = Boolean(document.getElementById("troop_confirm_submit"));
      return `
            <div class="th-panel">
                <div class="th-panel-title">Calculadora de Snipe por Cancelamento</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Hora do ataque inimigo (HH:MM:SS)</span>
                        <input class="th-input" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}" placeholder="14:30:00">
                    </label>
                    <label class="th-field">
                        <span>Milissegundos alvo (0-999)</span>
                        <input class="th-input" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}">
                    </label>
                    <label class="th-field">
                        <span>Tempo total ida+volta (minutos pares, ex: 10)</span>
                        <input class="th-input" type="number" min="2" max="20" step="2" data-cfg="cancelWindowMin" value="${cfg.cancelWindowMin}">
                    </label>
                    <label class="th-field">
                        <span>Offset de compensação (ms)</span>
                        <input class="th-input" type="number" min="-500" max="500" data-cfg="offsetMs" value="${cfg.offsetMs}">
                    </label>
                </div>

                ${calc ? `
                    <div class="th-kpi-row" style="margin-top:14px">
                        <div class="th-mini-stat">
                            <span class="th-mini-label">Enviar às</span>
                            <strong class="th-mini-val th-text-blue">${escapeHtml(calc.sendStr)}</strong>
                        </div>
                        <div class="th-mini-stat">
                            <span class="th-mini-label">Cancelar às</span>
                            <strong class="th-mini-val th-text-amber">${escapeHtml(calc.cancelStr)}</strong>
                        </div>
                    </div>
                ` : ""}

                <div class="th-btn-row">
                    ${this.armed ? `<button class="th-btn th-btn-danger" type="button" data-tool-action="disarm">Cancelar agendamento</button>` : `<button class="th-btn th-btn-primary" type="button" data-tool-action="arm" ${onConfirm ? "" : "disabled"}>${onConfirm ? "Armar envio automático" : "Abre a confirmação de ataque para armar"}</button>`}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }
    onAction(action) {
      if (action === "arm") this.armSend();
      else if (action === "disarm") this.disarm();
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS$4 = {
    antiCaptchaPause: true,
    discordEnabled: false,
    discordWebhook: "",
    notifyNewIncomings: true,
    notifyTaggedIncomings: true,
    soundAlert: true
  };
  class SecurityAlertsTool {
    id = "security-alerts";
    name = "Notificações & Segurança";
    shortDesc = "Escudo Anti-Captcha, alertas sonoros e notificações de ataques no Discord.";
    category = "defesa";
    screenLabel = "Toda tela";
    accent = "#ef4444";
    icon = ICONS.bell;
    running = false;
    lastIncomings = -1;
    sentLabels = /* @__PURE__ */ new Set();
    testStatus = "";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$4);
    }
    matchesScreen() {
      return true;
    }
    onEnable() {
      this.running = true;
      this.lastIncomings = GameData.incomings;
    }
    onDisable() {
      this.running = false;
    }
    onTick() {
      if (!this.running) return;
      const cfg = this.getConfig();
      const currentIncomings = GameData.incomings;
      if (this.lastIncomings >= 0 && currentIncomings > this.lastIncomings && cfg.notifyNewIncomings) {
        const diff = currentIncomings - this.lastIncomings;
        const msg = `Novo(s) ${diff} ataque(s) a chegar! Total atual: ${currentIncomings}.`;
        ActivityLog.add(this.id, this.name, msg, "warn");
        if (cfg.soundAlert) this.playBeep();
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
        const storageKey = `tribos-hub:discord-label:${GameData.world}:${id}`;
        if (localStorage.getItem(storageKey) === label) {
          this.sentLabels.add(cacheKey);
          return;
        }
        this.sentLabels.add(cacheKey);
        localStorage.setItem(storageKey, label);
        void this.sendDiscord(label, "ETIQUETA");
      });
    }
    playBeep() {
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 880;
        gain.gain.value = 0.08;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);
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
        statusText: ToolEngine.isCaptchaDetected() ? "CAPTCHA DETETADO!" : inc > 0 ? `${inc} ataque(s) a chegar` : "A vigiar",
        badge: inc > 0 ? inc : void 0,
        alert: inc > 0 || ToolEngine.isCaptchaDetected()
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
                    <strong class="th-mini-val th-text-green">${ToolEngine.isCaptchaDetected() ? "ALERTA" : "Ativo"}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Proteção & Alertas</div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="antiCaptchaPause" ${cfg.antiCaptchaPause ? "checked" : ""}>
                        <span>Pausar automaticamente todas as ferramentas se surgir Captcha</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="notifyNewIncomings" ${cfg.notifyNewIncomings ? "checked" : ""}>
                        <span>Detetar e avisar quando aumentarem os ataques a chegar</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="soundAlert" ${cfg.soundAlert ? "checked" : ""}>
                        <span>Tocar alerta sonoro em novo ataque</span>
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
                        <span>Enviar etiquetas de ataques (sem repetição) em Visão Geral &gt; Chegando</span>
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
        this.playBeep();
        this.testStatus = "Som de alerta reproduzido.";
      } else if (action === "test-discord") {
        const ok = await this.sendDiscord("Teste de ligação do Tribos Hub v2.0 concluído com sucesso.", "TESTE");
        this.testStatus = ok ? "Mensagem enviada para o Discord!" : "Falha ao enviar — verifica o URL do Webhook.";
        ActivityLog.add(this.id, this.name, this.testStatus, ok ? "success" : "error");
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS$3 = {
    mode: "arrival",
    targetTime: "12:00:00",
    targetMs: 100,
    offsetMs: 0
  };
  class ArrivalTimerTool {
    id = "arrival-timer";
    name = "Agendador de Chegada";
    shortDesc = "Envia ataques ou apoios na hora e milissegundo exatos (Set Arrival / Send Time).";
    category = "ataque";
    screenLabel = "Praça > Confirmar";
    targetScreen = { screen: "place" };
    accent = "#ef4444";
    icon = ICONS.clock;
    armed = false;
    intervalId = null;
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$3);
    }
    matchesScreen(screen) {
      return screen === "place";
    }
    onDisable() {
      this.disarm();
    }
    disarm() {
      this.armed = false;
      if (this.intervalId !== null) {
        window.clearInterval(this.intervalId);
        this.intervalId = null;
      }
      this.statusText = "Desarmado";
      ToolEngine.notifyUpdate();
    }
    arm() {
      const submitBtn = document.getElementById("troop_confirm_submit");
      if (!submitBtn) {
        this.statusText = "Abre a página de confirmação de comando primeiro.";
        return;
      }
      const cfg = this.getConfig();
      const targetClock = cfg.targetTime.trim();
      if (!/^\d{2}:\d{2}:\d{2}$/.test(targetClock)) {
        this.statusText = "Formato de hora inválido. Usa HH:MM:SS.";
        return;
      }
      const delay = Math.max(0, (Number(cfg.targetMs) || 0) + (Number(cfg.offsetMs) || 0));
      this.disarm();
      this.armed = true;
      this.statusText = `Armado (${cfg.mode === "arrival" ? "Chegada" : "Envio"}): ${targetClock}.${String(cfg.targetMs).padStart(3, "0")}`;
      ActivityLog.add(this.id, this.name, this.statusText, "success");
      this.intervalId = window.setInterval(() => {
        const currentClock = cfg.mode === "arrival" ? document.querySelector(".relative_time")?.textContent?.trim().slice(-8) : document.getElementById("serverTime")?.textContent?.trim();
        if (!currentClock) return;
        if (currentClock === targetClock) {
          if (this.intervalId !== null) window.clearInterval(this.intervalId);
          this.intervalId = null;
          window.setTimeout(() => {
            document.getElementById("troop_confirm_submit")?.click();
            this.armed = false;
            this.statusText = `Disparado às ${targetClock} (+${delay}ms)`;
            ActivityLog.add(this.id, this.name, this.statusText, "success");
            ToolEngine.notifyUpdate();
          }, delay);
        }
      }, 5);
      ToolEngine.notifyUpdate();
    }
    getRuntimeInfo() {
      return {
        running: this.armed,
        statusText: this.armed ? this.statusText : "Em espera"
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      const onConfirm = Boolean(document.getElementById("troop_confirm_submit"));
      const currentArrival = document.querySelector(".relative_time")?.textContent?.trim().slice(-8) ?? "—";
      const serverTime = document.getElementById("serverTime")?.textContent?.trim() ?? "—";
      return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Hora do Servidor</span>
                    <strong class="th-mini-val">${escapeHtml(serverTime)}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Chegada Atual</span>
                    <strong class="th-mini-val">${escapeHtml(currentArrival)}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Agendamento Preciso (100% local)</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Modo</span>
                        <select class="th-input" data-cfg="mode">
                            <option value="arrival" ${cfg.mode === "arrival" ? "selected" : ""}>Hora de Chegada (Arrival Time)</option>
                            <option value="send" ${cfg.mode === "send" ? "selected" : ""}>Hora de Envio (Send Time)</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Hora Alvo (HH:MM:SS)</span>
                        <input class="th-input" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}" placeholder="12:00:00">
                    </label>
                    <label class="th-field">
                        <span>Milissegundos (0-999)</span>
                        <input class="th-input" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}">
                    </label>
                    <label class="th-field">
                        <span>Offset de compensação (ms)</span>
                        <input class="th-input" type="number" min="-500" max="500" data-cfg="offsetMs" value="${cfg.offsetMs}">
                    </label>
                </div>

                <div class="th-btn-row">
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="sync-now">Copiar hora atual</button>
                    ${this.armed ? `<button class="th-btn th-btn-danger" type="button" data-tool-action="disarm">Desarmar</button>` : `<button class="th-btn th-btn-primary" type="button" data-tool-action="arm" ${onConfirm ? "" : "disabled"}>${onConfirm ? "Armar disparo" : "Abre a confirmação de ataque"}</button>`}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }
    onAction(action) {
      if (action === "arm") {
        this.arm();
      } else if (action === "disarm") {
        this.disarm();
      } else if (action === "sync-now") {
        const cfg = this.getConfig();
        const clock = cfg.mode === "arrival" ? document.querySelector(".relative_time")?.textContent?.trim().slice(-8) : document.getElementById("serverTime")?.textContent?.trim();
        if (clock && /^\d{2}:\d{2}:\d{2}$/.test(clock)) {
          Store.setToolConfig(this.id, { targetTime: clock });
        }
      }
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      const val = target instanceof HTMLInputElement && target.type === "number" ? Number(target.value) : target.value;
      Store.setToolConfig(this.id, { [key]: val });
    }
  }
  const DEFAULTS$2 = {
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
      return Store.getToolConfig(this.id, DEFAULTS$2);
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
  const DEFAULTS$1 = {
    intervalSec: 60
  };
  class MintCoinsTool {
    id = "mint-coins";
    name = "Cunhar Moedas";
    shortDesc = "Cunha moedas automaticamente na Academia a cada intervalo configurado.";
    category = "recursos";
    screenLabel = "Academia";
    targetScreen = { screen: "snob" };
    accent = "#eab308";
    icon = ICONS.coins;
    running = false;
    nextRunAt = 0;
    mintedCycles = 0;
    statusText = "Pronto";
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS$1);
    }
    matchesScreen(screen) {
      return screen === "snob";
    }
    onEnable() {
      this.running = true;
      this.nextRunAt = Date.now() + 2e3;
      this.statusText = "A aguardar ciclo";
    }
    onDisable() {
      this.running = false;
      this.nextRunAt = 0;
      this.statusText = "Parado";
    }
    onTick(now) {
      if (!this.running || now < this.nextRunAt) return;
      const cfg = this.getConfig();
      this.tryMint();
      this.nextRunAt = now + Math.max(20, Number(cfg.intervalSec) || 60) * 1e3;
    }
    tryMint() {
      const maxLink = document.querySelector("#coin_mint_fill_max");
      maxLink?.click();
      const btn = document.querySelector(
        "input.btn-default[type='submit'], input[value*='Cunhar'], input[value*='Mint']"
      );
      if (btn && !btn.disabled) {
        btn.click();
        this.mintedCycles++;
        this.statusText = `Cunhado (${this.mintedCycles}x)`;
        ActivityLog.add(this.id, this.name, "Ordem de cunhagem enviada.", "success");
      } else {
        this.statusText = "Sem recursos suficientes para cunhar";
      }
    }
    getRuntimeInfo() {
      const sec = this.running && this.nextRunAt > 0 ? Math.max(0, Math.round((this.nextRunAt - Date.now()) / 1e3)) : null;
      return {
        running: this.running,
        statusText: this.running ? this.statusText : "Desligado",
        badge: this.mintedCycles > 0 ? this.mintedCycles : void 0,
        countdownSec: sec
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Configuração de Cunhagem</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Intervalo de verificação (segundos)</span>
                        <input class="th-input" type="number" min="20" max="3600" data-cfg="intervalSec" value="${cfg.intervalSec}">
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
    }
    onChange(target) {
      if (target.dataset.cfg === "intervalSec") {
        Store.setToolConfig(this.id, { intervalSec: Math.max(20, Number(target.value) || 60) });
      }
    }
  }
  const DEFAULTS = {
    alertThresholdPct: 85,
    watchExchangeStock: false,
    minStockAlert: 1e3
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
    name = "Mercado & Armazém";
    shortDesc = "Previsão de enchimento do armazém, alertas de excesso e monitor da Troca Premium.";
    category = "recursos";
    screenLabel = "Mercado / Toda tela";
    targetScreen = { screen: "market", mode: "exchange" };
    accent = "#f59e0b";
    icon = ICONS.scale;
    running = false;
    lastAlertAt = 0;
    getConfig() {
      return Store.getToolConfig(this.id, DEFAULTS);
    }
    matchesScreen() {
      return true;
    }
    onEnable() {
      this.running = true;
    }
    onDisable() {
      this.running = false;
    }
    onTick(now) {
      if (!this.running || now - this.lastAlertAt < 6e4) return;
      const cfg = this.getConfig();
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
        alert: maxPct >= Number(this.getConfig().alertThresholdPct)
      };
    }
    renderTab() {
      const cfg = this.getConfig();
      const forecasts = ResourcesManager.getForecasts();
      const items = [
        ["wood", "Madeira", "#22c55e"],
        ["stone", "Argila", "#f59e0b"],
        ["iron", "Ferro", "#94a3b8"]
      ];
      const bars = items.map(([key, label, color]) => {
        const f = forecasts[key];
        const pct = Math.round(f.fillPercent ?? 0);
        return `
                <div class="th-res-item">
                    <div class="th-res-head">
                        <span>${label}</span>
                        <span><strong>${f.amount.toLocaleString()}</strong> / ${f.storageMax ? f.storageMax.toLocaleString() : "—"} (${pct}%)</span>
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
                    <a class="th-btn th-btn-primary" href="${escapeHtml(buildGameUrl("market", "exchange"))}">Abrir Troca Premium</a>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "send"))}">Enviar Recursos</a>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Alertas de Armazém</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Alertar quando armazém atingir (%)</span>
                        <input class="th-input" type="number" min="50" max="100" data-cfg="alertThresholdPct" value="${cfg.alertThresholdPct}">
                    </label>
                </div>
            </div>
        `;
    }
    onChange(target) {
      const key = target.dataset.cfg;
      if (!key) return;
      Store.setToolConfig(this.id, { [key]: Number(target.value) || 85 });
    }
  }
  const NOTE_LIMIT = 5e3;
  class ReportNotesTool {
    id = "report-notes";
    name = "Notas de Relatórios";
    shortDesc = "Guarda notas locais por relatório com pesquisa e histórico neste mundo.";
    category = "utilidades";
    screenLabel = "Relatórios";
    targetScreen = { screen: "report" };
    accent = "#8b5cf6";
    icon = ICONS.note;
    statusMsg = "";
    getScope() {
      return `${window.location.hostname}:${GameData.playerId || 0}`;
    }
    getCurrentReportId() {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("view");
      if (params.get("screen") !== "report" || !id || !/^\d+$/.test(id)) return null;
      return id;
    }
    getNoteKey(reportId) {
      return `tribos-hub:script:report-notes:${this.getScope()}:${reportId}`;
    }
    listSavedNotes() {
      const prefix = `tribos-hub:script:report-notes:${this.getScope()}:`;
      const items = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k || !k.startsWith(prefix)) continue;
          const id = k.slice(prefix.length);
          if (!/^\d+$/.test(id)) continue;
          const text = localStorage.getItem(k) ?? "";
          if (text.trim()) items.push({ id, text });
        }
      } catch {
      }
      return items.sort((a, b) => Number(b.id) - Number(a.id));
    }
    matchesScreen(screen) {
      return screen === "report";
    }
    getRuntimeInfo() {
      const count = this.listSavedNotes().length;
      return {
        running: Boolean(this.getCurrentReportId()),
        statusText: `${count} nota(s) guardada(s)`,
        badge: count > 0 ? count : void 0
      };
    }
    renderTab() {
      const reportId = this.getCurrentReportId();
      const currentNote = reportId ? localStorage.getItem(this.getNoteKey(reportId)) ?? "" : "";
      const saved = this.listSavedNotes();
      const savedHtml = saved.length ? saved.slice(0, 12).map((n) => `
                <div class="th-note-row">
                    <div>
                        <a class="th-link" href="${escapeHtml(buildGameUrl("report", void 0, { view: n.id }))}">Relatório #${escapeHtml(n.id)}</a>
                        <p class="th-muted" style="margin:4px 0 0">${escapeHtml(n.text.slice(0, 120))}${n.text.length > 120 ? "…" : ""}</p>
                    </div>
                    <button class="th-btn th-btn-ghost th-btn-xs" type="button" data-tool-action="delete-note" data-report-id="${escapeHtml(n.id)}">Apagar</button>
                </div>
            `).join("") : `<p class="th-muted">Ainda não tens notas guardadas neste mundo.</p>`;
      return `
            <div class="th-panel">
                <div class="th-panel-title">${reportId ? `Nota do Relatório #${escapeHtml(reportId)}` : "Editor de Nota"}</div>
                ${reportId ? `
                    <textarea class="th-textarea" rows="5" maxlength="${NOTE_LIMIT}" data-report-note-input placeholder="Escreve notas sobre tropas inimigas, muralha, igreja, etc...">${escapeHtml(currentNote)}</textarea>
                    <div class="th-btn-row">
                        <button class="th-btn th-btn-primary" type="button" data-tool-action="save-note">Guardar nota</button>
                    </div>
                ` : `<p class="th-muted">Abre um relatório específico no jogo para criar ou editar a respetiva nota.</p>`}
                ${this.statusMsg ? `<p class="th-status-msg">${escapeHtml(this.statusMsg)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Notas Guardadas (${saved.length})</div>
                ${savedHtml}
            </div>
        `;
    }
    onAction(action, target, container) {
      if (action === "save-note") {
        const reportId = this.getCurrentReportId();
        if (!reportId) return;
        const text = container.querySelector("[data-report-note-input]")?.value ?? "";
        localStorage.setItem(this.getNoteKey(reportId), text);
        this.statusMsg = `Nota do relatório #${reportId} guardada.`;
        ActivityLog.add(this.id, this.name, this.statusMsg, "success");
      } else if (action === "delete-note") {
        const id = target.dataset.reportId;
        if (!id) return;
        localStorage.removeItem(this.getNoteKey(id));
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
      // Início do mundo
      new BuilderTool(),
      new AutoFarmTool(),
      new RecruitTool(),
      new ScavengeTool(),
      // Defesa
      new AttackTaggerTool(),
      new SnipeCancelTool(),
      new SecurityAlertsTool(),
      // Ataque
      new ArrivalTimerTool(),
      new FakesTool(),
      // Recursos & Gestão
      new MintCoinsTool(),
      new MarketTool(),
      // Utilidades
      new ReportNotesTool(),
      new QuickShortcutsTool()
    ];
    for (const tool of tools) {
      ToolEngine.register(tool);
    }
  }
  function formatCountdown(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }
  class DockBar {
    el;
    onToggleWindow;
    onOpenPage;
    constructor(onToggleWindow, onOpenPage) {
      this.onToggleWindow = onToggleWindow;
      this.onOpenPage = onOpenPage;
      this.el = document.createElement("div");
      this.el.className = "th-dock th-dock-top";
      this.el.addEventListener("click", (e) => this.handleClick(e));
      this.render();
    }
    getElement() {
      return this.el;
    }
    handleClick(e) {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-dock-brand]")) {
        this.onToggleWindow();
        return;
      }
      if (target.closest("[data-dock-collapse]")) {
        const current = Store.load().dockCollapsed;
        Store.update({ dockCollapsed: !current });
        this.render();
        return;
      }
      const toolBtn = target.closest("[data-dock-tool]");
      if (toolBtn?.dataset.dockTool) {
        this.onOpenPage(`tool:${toolBtn.dataset.dockTool}`);
      }
    }
    render() {
      const settings = Store.load();
      const paused = ToolEngine.isGlobalPaused();
      const captcha = ToolEngine.isCaptchaDetected();
      this.el.className = `th-dock th-dock-${settings.dockPosition}`;
      const brandClass = captcha ? "th-dock-brand is-alert" : paused ? "th-dock-brand is-paused" : "th-dock-brand";
      const allTools = ToolEngine.getAll();
      const dockTools = allTools.filter(
        (t) => settings.pinnedDock.includes(t.id) || Store.isToolEnabled(t.id)
      );
      const itemsHtml = settings.dockCollapsed ? "" : `
                <div class="th-dock-divider"></div>
                <div class="th-dock-items">
                    ${dockTools.map((tool) => {
      const enabled = Store.isToolEnabled(tool.id);
      const info = tool.getRuntimeInfo();
      const cls = [
        "th-dock-btn",
        enabled ? "is-enabled" : "",
        info.running ? "is-running" : "",
        info.alert ? "is-alert" : ""
      ].filter(Boolean).join(" ");
      const badgeHtml = info.badge !== void 0 ? `<span class="th-dock-badge">${escapeHtml(String(info.badge))}</span>` : "";
      const timerHtml = info.countdownSec != null && info.countdownSec > 0 ? `<span class="th-dock-timer">${formatCountdown(info.countdownSec)}</span>` : "";
      const dotHtml = info.running ? `<span class="th-dock-dot"></span>` : "";
      return `
                            <button type="button" class="${cls}" data-dock-tool="${escapeHtml(tool.id)}"
                                title="${escapeHtml(tool.name)} — ${escapeHtml(info.statusText)}">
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
                ${settings.dockCollapsed ? ICONS.chevronDown : ICONS.chevronUp}
            </button>
        `;
    }
  }
  const ACCENT_SWATCHES = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4"];
  class HubShell {
    el;
    isOpen = false;
    isMaximized = false;
    currentPage = "overview";
    selectedCategory = "all";
    searchQuery = "";
    logFilter = "all";
    backupMessage = "";
    constructor() {
      this.el = document.createElement("div");
      this.el.className = "th-window is-hidden";
      this.bindEvents();
      this.bindDrag();
      this.bindKeyboard();
    }
    getElement() {
      return this.el;
    }
    open(page) {
      if (page) this.currentPage = page;
      this.isOpen = true;
      this.el.classList.remove("is-hidden");
      this.render();
    }
    close() {
      this.isOpen = false;
      this.el.classList.add("is-hidden");
    }
    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }
    refreshIfOpen() {
      if (!this.isOpen) return;
      const active = document.activeElement;
      if (active && this.el.contains(active) && (active instanceof HTMLTextAreaElement || active instanceof HTMLInputElement && active.type !== "checkbox")) {
        return;
      }
      this.render();
    }
    bindKeyboard() {
      document.addEventListener("keydown", (e) => {
        if (!this.isOpen) return;
        if (e.key === "Escape") {
          this.close();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
          const search = this.el.querySelector("[data-hub-search]");
          if (search) {
            e.preventDefault();
            search.focus();
            search.select();
          }
        }
      });
    }
    bindDrag() {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;
      this.el.addEventListener("mousedown", (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        if (!target.closest(".th-topbar") || target.closest("button, input, a")) return;
        if (this.isMaximized) return;
        dragging = true;
        const rect = this.el.getBoundingClientRect();
        this.el.style.transform = "none";
        this.el.style.left = `${rect.left}px`;
        this.el.style.top = `${rect.top}px`;
        startX = e.clientX;
        startY = e.clientY;
        origLeft = rect.left;
        origTop = rect.top;
        document.body.style.userSelect = "none";
      });
      document.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        const left = Math.max(8, Math.min(window.innerWidth - 120, origLeft + (e.clientX - startX)));
        const top = Math.max(8, Math.min(window.innerHeight - 60, origTop + (e.clientY - startY)));
        this.el.style.left = `${left}px`;
        this.el.style.top = `${top}px`;
      });
      document.addEventListener("mouseup", () => {
        if (!dragging) return;
        dragging = false;
        document.body.style.userSelect = "";
      });
    }
    bindEvents() {
      this.el.addEventListener("click", (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        if (target.closest("[data-win-close]")) {
          this.close();
          return;
        }
        if (target.closest("[data-win-max]")) {
          this.isMaximized = !this.isMaximized;
          this.el.classList.toggle("is-maximized", this.isMaximized);
          if (this.isMaximized) {
            this.el.style.left = "50%";
            this.el.style.top = "56px";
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
          this.render();
          return;
        }
        const catBtn = target.closest("[data-cat]");
        if (catBtn?.dataset.cat) {
          this.selectedCategory = catBtn.dataset.cat;
          this.render();
          return;
        }
        const favBtn = target.closest("[data-fav-tool]");
        if (favBtn?.dataset.favTool) {
          Store.toggleFavorite(favBtn.dataset.favTool);
          this.render();
          return;
        }
        const pinBtn = target.closest("[data-pin-tool]");
        if (pinBtn?.dataset.pinTool) {
          Store.togglePinned(pinBtn.dataset.pinTool);
          this.render();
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
          if (tool?.onAction) {
            const res = tool.onAction(toolAction.dataset.toolAction, toolAction, this.el);
            if (res instanceof Promise) {
              void res.then(() => this.render());
            } else {
              this.render();
            }
          }
        }
      });
      this.el.addEventListener("input", (e) => {
        const target = e.target;
        if (target instanceof HTMLInputElement && target.dataset.hubSearch !== void 0) {
          this.searchQuery = target.value;
          this.renderContentOnly();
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
          this.render();
          return;
        }
        if (target.dataset.hubSetting) {
          const key = target.dataset.hubSetting;
          if (key === "dockPosition") {
            Store.update({ dockPosition: target.value === "bottom" ? "bottom" : "top" });
          }
          this.render();
          return;
        }
        if (this.currentPage.startsWith("tool:")) {
          const tool = ToolEngine.getById(this.currentPage.slice(5));
          if (tool?.onChange) {
            tool.onChange(target, this.el);
            this.render();
          }
        }
      });
    }
    handleHubAction(action, el) {
      if (action === "clear-logs") {
        ActivityLog.clear();
        this.render();
      } else if (action === "set-accent") {
        const color = el.dataset.color;
        if (color) {
          Store.update({ accentColor: color });
          const root = document.getElementById("tribos-hub-root");
          root?.style.setProperty("--th-accent", color);
          this.render();
        }
      } else if (action === "copy-backup") {
        void navigator.clipboard?.writeText(Store.exportJson());
        this.backupMessage = "Configuração copiada para a área de transferência!";
        this.render();
      } else if (action === "import-backup") {
        const input = this.el.querySelector("[data-backup-input]");
        if (!input) return;
        const res = Store.importJson(input.value);
        this.backupMessage = res.ok ? "Backup importado com sucesso!" : res.error ?? "Erro ao importar.";
        this.render();
      } else if (action === "reset-all") {
        Store.reset();
        this.backupMessage = "Definições repostas para os valores de fábrica.";
        this.render();
      }
    }
    render() {
      const settings = Store.load();
      const root = document.getElementById("tribos-hub-root");
      if (root && settings.accentColor) {
        root.style.setProperty("--th-accent", settings.accentColor);
      }
      const summary = ToolEngine.getSummary();
      const paused = ToolEngine.isGlobalPaused();
      const captcha = ToolEngine.isCaptchaDetected();
      const statusClass = captcha ? "th-status-pill is-alert" : paused ? "th-status-pill is-paused" : "th-status-pill";
      const statusText = captcha ? "CAPTCHA DETETADO" : paused ? "Hub em Pausa" : `Ativo · ${summary.runningHereCount} nesta tela`;
      const playerLabel = GameData.playerName || "Visitante";
      const worldLabel = GameData.world || "local";
      const villageLabel = GameData.villageDisplayName || GameData.villageName || "Sem aldeia";
      this.el.innerHTML = `
            <aside class="th-sidebar ${settings.sidebarCollapsed ? "is-collapsed" : ""}">
                <div class="th-sb-header">
                    <div class="th-sb-brand">
                        <div class="th-sb-logo">${ICONS.brand}</div>
                        <div style="min-width:0">
                            <div class="th-sb-title">Tribos Hub</div>
                            <div class="th-sb-sub">${escapeHtml(playerLabel)} · ${escapeHtml(worldLabel)}</div>
                        </div>
                    </div>
                    <button type="button" class="th-icon-btn" data-toggle-sidebar title="Recolher/Expandir barra lateral">
                        ${ICONS.panelLeft}
                    </button>
                </div>

                <div class="th-sb-search">
                    <div class="th-search-box">
                        ${ICONS.search}
                        <input type="text" data-hub-search value="${escapeHtml(this.searchQuery)}" placeholder="Buscar ferramenta">
                        <span class="th-kbd">Ctrl F</span>
                    </div>
                </div>

                <div class="th-sb-nav-grid">
                    ${this.renderNavPill("overview", "Visão geral", ICONS.grid)}
                    ${this.renderNavPill("execution", "Execução", ICONS.activity)}
                    ${this.renderNavPill("logs", "Registo", ICONS.history)}
                    ${this.renderNavPill("village", "Aldeia", ICONS.castle)}
                </div>

                <div class="th-sb-scroll">
                    ${this.renderSidebarTools()}
                </div>

                <div class="th-sb-footer">
                    <button type="button" class="th-footer-btn ${this.currentPage === "appearance" ? "is-active" : ""}" data-nav="appearance">
                        ${ICONS.palette}<span>Aparência</span>
                    </button>
                    <button type="button" class="th-footer-btn ${this.currentPage === "backup" ? "is-active" : ""}" data-nav="backup">
                        ${ICONS.cloud}<span>Backup</span>
                    </button>
                    <button type="button" class="th-footer-btn ${this.currentPage === "help" ? "is-active" : ""}" data-nav="help">
                        ${ICONS.help}<span>Ajuda</span>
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
                        <span class="th-village-pill" title="${escapeHtml(villageLabel)}">${escapeHtml(villageLabel)}</span>
                    </div>
                    <div class="th-topbar-right">
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-toggle-pause>
                            ${ICONS.power}
                            <span>${paused ? "Retomar" : "Pausar tudo"}</span>
                        </button>
                        <button type="button" class="th-icon-btn" data-win-max title="Maximizar / Restaurar">${ICONS.maximize}</button>
                        <button type="button" class="th-icon-btn" data-win-close title="Minimizar para a Dock">${ICONS.minus}</button>
                        <button type="button" class="th-icon-btn" data-win-close title="Fechar">${ICONS.close}</button>
                    </div>
                </header>

                <main class="th-content" id="th-main-content">
                    ${this.renderPageContent()}
                </main>
            </div>
        `;
    }
    renderContentOnly() {
      const content = this.el.querySelector("#th-main-content");
      if (content) content.innerHTML = this.renderPageContent();
      const sb = this.el.querySelector(".th-sb-scroll");
      if (sb) sb.innerHTML = this.renderSidebarTools();
    }
    renderNavPill(page, label, icon) {
      const active = this.currentPage === page ? "is-active" : "";
      return `
            <button type="button" class="th-nav-pill ${active}" data-nav="${page}">
                ${icon}
                <span>${escapeHtml(label)}</span>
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
                <span>${escapeHtml(summary.activeActionText)}</span>
                <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-nav="execution">Ver execução →</button>
            </div>

            <div class="th-kpi-grid">
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:#8b5cf6">${ICONS.power}</div>
                    <div>
                        <div class="th-kpi-val">${summary.enabledCount}/${summary.total}</div>
                        <div class="th-kpi-label">ligadas</div>
                    </div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:#3b82f6">${ICONS.activity}</div>
                    <div>
                        <div class="th-kpi-val">${summary.runningHereCount}</div>
                        <div class="th-kpi-label">a rodar aqui</div>
                    </div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:${incomings > 0 ? "#ef4444" : "#10b981"}">${ICONS.shield}</div>
                    <div>
                        <div class="th-kpi-val">${incomings}</div>
                        <div class="th-kpi-label">ataques a chegar</div>
                    </div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:#f59e0b">${ICONS.scale}</div>
                    <div>
                        <div class="th-kpi-val">${maxStoragePct}%</div>
                        <div class="th-kpi-label">pico do armazém</div>
                    </div>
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

            ${filtered.length === 0 ? `<div class="th-panel"><p class="th-muted">Nenhuma ferramenta encontrada para "${escapeHtml(this.searchQuery)}".</p></div>` : ""}
        `;
    }
    renderToolRow(tool) {
      const enabled = Store.isToolEnabled(tool.id);
      const fav = Store.isFavorite(tool.id);
      const pinned = Store.isPinned(tool.id);
      const info = tool.getRuntimeInfo();
      const pillClass = info.running ? "th-run-pill is-running" : enabled ? "th-run-pill is-armed" : "th-run-pill";
      const pillText = info.running ? "• Rodando" : enabled ? "Ligada" : info.statusText;
      return `
            <div class="th-tool-row">
                <div class="th-tool-icon" style="background:${escapeHtml(tool.accent)}" data-nav="tool:${escapeHtml(tool.id)}">
                    ${tool.icon}
                </div>
                <div class="th-tool-info" data-nav="tool:${escapeHtml(tool.id)}">
                    <div class="th-tool-name">${escapeHtml(tool.name)}</div>
                    <div class="th-tool-desc">${escapeHtml(tool.shortDesc)}</div>
                </div>
                <span class="th-screen-tag" title="${escapeHtml(tool.screenLabel)}">${escapeHtml(tool.screenLabel)}</span>
                <span class="${pillClass}">${escapeHtml(pillText)}</span>
                <div class="th-row-actions">
                    <button type="button" class="th-icon-btn ${pinned ? "th-pin-active" : ""}" data-pin-tool="${escapeHtml(tool.id)}" title="${pinned ? "Remover da barra flutuante" : "Fixar na barra flutuante"}">
                        ${ICONS.pin}
                    </button>
                    <button type="button" class="th-icon-btn ${fav ? "th-star-active" : ""}" data-fav-tool="${escapeHtml(tool.id)}" title="Favorito">
                        ${fav ? ICONS.starFilled : ICONS.star}
                    </button>
                    <label class="th-switch" title="Ligar / Desligar">
                        <input type="checkbox" data-toggle-tool="${escapeHtml(tool.id)}" ${enabled ? "checked" : ""}>
                        <span class="th-slider"></span>
                    </label>
                    <button type="button" class="th-icon-btn" data-nav="tool:${escapeHtml(tool.id)}" title="Abrir aba dedicada">
                        ${ICONS.chevronRight}
                    </button>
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
      const recentLogs = ActivityLog.getAll(tool.id).slice(0, 6);
      const openScreenBtn = !onRightScreen && tool.targetScreen ? `<a class="th-btn th-btn-ghost th-btn-xs" href="${escapeHtml(buildGameUrl(tool.targetScreen.screen, tool.targetScreen.mode))}">${ICONS.external} Abrir tela</a>` : "";
      const tabPillClass = info.running ? "th-run-pill is-running" : enabled ? "th-run-pill is-armed" : "th-run-pill";
      const tabPillText = info.running ? info.statusText : enabled && !onRightScreen ? "Ligada (aguarda tela)" : info.statusText;
      return `
            <div class="th-tab-header">
                <div class="th-tab-header-left">
                    <button type="button" class="th-icon-btn" data-nav="overview" title="Voltar à Visão Geral">
                        ${ICONS.chevronLeft}
                    </button>
                    <div class="th-tool-icon" style="background:${escapeHtml(tool.accent)}">${tool.icon}</div>
                    <div style="min-width:0">
                        <div class="th-tool-name" style="font-size:15px">${escapeHtml(tool.name)}</div>
                        <div class="th-tool-desc">${escapeHtml(tool.shortDesc)}</div>
                    </div>
                </div>
                <div class="th-tab-header-right">
                    ${openScreenBtn}
                    <button type="button" class="th-icon-btn ${pinned ? "th-pin-active" : ""}" data-pin-tool="${escapeHtml(tool.id)}" title="Fixar na barra flutuante">${ICONS.pin}</button>
                    <button type="button" class="th-icon-btn ${fav ? "th-star-active" : ""}" data-fav-tool="${escapeHtml(tool.id)}" title="Favorito">${fav ? ICONS.starFilled : ICONS.star}</button>
                    <span class="${tabPillClass}">${escapeHtml(tabPillText)}</span>
                    <label class="th-switch" title="Ligar / Desligar ferramenta">
                        <input type="checkbox" data-toggle-tool="${escapeHtml(tool.id)}" ${enabled ? "checked" : ""}>
                        <span class="th-slider"></span>
                    </label>
                </div>
            </div>

            ${tool.renderTab()}

            ${recentLogs.length ? `
                <div class="th-panel">
                    <div class="th-panel-title">Atividade Recente (${escapeHtml(tool.name)})</div>
                    ${recentLogs.map((l) => `
                        <div class="th-log-row">
                            <span class="th-log-time">${new Date(l.timestamp).toLocaleTimeString()}</span>
                            <span class="th-badge th-badge-${l.level === "error" ? "red" : l.level === "warn" ? "amber" : l.level === "success" ? "green" : "blue"}">${escapeHtml(l.level)}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
                </div>
            ` : ""}
        `;
    }
    renderExecution() {
      const enabledTools = ToolEngine.getAll().filter((t) => Store.isToolEnabled(t.id));
      const { screen, mode } = getCurrentScreenInfo();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Ferramentas Ativas (${enabledTools.length})</div>
                ${enabledTools.length === 0 ? `<p class="th-muted">Nenhuma ferramenta ligada de momento. Liga ferramentas na Visão Geral ou na respetiva aba.</p>` : `<div class="th-tool-list">${enabledTools.map((t) => {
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
                                <label class="th-switch">
                                    <input type="checkbox" data-toggle-tool="${escapeHtml(t.id)}" checked>
                                    <span class="th-slider"></span>
                                </label>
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
                            <span class="th-log-time">${new Date(l.timestamp).toLocaleTimeString()}</span>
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
                <div class="th-mini-stat">
                    <span class="th-mini-label">Madeira</span>
                    <strong class="th-mini-val th-text-green">${res.wood.toLocaleString()}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Argila</span>
                    <strong class="th-mini-val th-text-amber">${res.stone.toLocaleString()}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Ferro</span>
                    <strong class="th-mini-val">${res.iron.toLocaleString()}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">População</span>
                    <strong class="th-mini-val">${GameData.pop} / ${GameData.popMax}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Tropas Visíveis na Aldeia</div>
                <div class="th-kpi-row" style="margin-bottom:0">
                    <div class="th-mini-stat"><span class="th-mini-label">Lanceiros</span><strong>${escapeHtml(ArmyManager.getSpear())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Espadachins</span><strong>${escapeHtml(ArmyManager.getSword())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Vikings</span><strong>${escapeHtml(ArmyManager.getAxe())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Cav. Leve</span><strong>${escapeHtml(ArmyManager.getLight())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Cav. Pesada</span><strong>${escapeHtml(ArmyManager.getHeavy())}</strong></div>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Fila de Construção</div>
                ${queue.length ? `<table class="th-table"><thead><tr><th>#</th><th>Edifício</th><th>Tempo restante</th></tr></thead><tbody>${queue.map((q, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(q.name)}</td><td>${escapeHtml(q.remainingTime)}</td></tr>`).join("")}</tbody></table>` : `<p class="th-muted">Sem construções visíveis nesta tela.</p>`}
            </div>
        `;
    }
    renderAppearance() {
      const settings = Store.load();
      return `
            <div class="th-panel">
                <div class="th-panel-title">Aparência & Barra Flutuante</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Posição da barra flutuante (Dock)</span>
                        <select class="th-input" data-hub-setting="dockPosition">
                            <option value="top" ${settings.dockPosition === "top" ? "selected" : ""}>Topo (estilo barra flutuante)</option>
                            <option value="bottom" ${settings.dockPosition === "bottom" ? "selected" : ""}>Fundo do ecrã</option>
                        </select>
                    </label>
                    <div class="th-field">
                        <span>Cor de destaque (Accent)</span>
                        <div class="th-swatches">
                            ${ACCENT_SWATCHES.map((c) => `
                                <button type="button" class="th-swatch ${settings.accentColor === c ? "is-active" : ""}"
                                    style="background:${c}" data-hub-action="set-accent" data-color="${c}"></button>
                            `).join("")}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    renderBackup() {
      return `
            <div class="th-panel">
                <div class="th-panel-title">Exportar / Importar Configurações</div>
                <p class="th-help">Guarda ou transfere todas as tuas configurações, etiquetas, listas de fakes e ferramentas favoritas entre mundos ou navegadores.</p>
                <textarea class="th-textarea" rows="8" data-backup-input>${escapeHtml(Store.exportJson())}</textarea>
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
      return `
            <div class="th-panel">
                <div class="th-panel-title">Como usar o Tribos Hub v2.0</div>
                <p class="th-help">• <strong>Barra Flutuante (Dock):</strong> Clica no escudo para abrir/fechar o Hub ou clica em qualquer ícone fixado para saltar diretamente para a aba dessa ferramenta.</p>
                <p class="th-help">• <strong>Aba dedicada por ferramenta:</strong> Cada script tem a sua própria aba na barra lateral, configurações independentes, botão Ligar/Desligar e registo de atividade.</p>
                <p class="th-help">• <strong>Atalhos de teclado:</strong> <code>Ctrl + F</code> pesquisa ferramentas · <code>Esc</code> fecha a janela.</p>
                <p class="th-help">• <strong>Segurança:</strong> 100% código limpo e local, sem scripts remotos nem rastreadores. Pausa automática se surgir Captcha.</p>
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Como adicionar novos scripts no futuro</div>
                <p class="th-help">A arquitetura modular permite adicionar qualquer script em 2 passos:</p>
                <p class="th-help">1. Cria um novo ficheiro em <code>src/tools/MeuScriptTool.ts</code> a implementar <code>HubTool</code>.</p>
                <p class="th-help">2. Regista-o em <code>src/tools/index.ts</code>.</p>
                <p class="th-help">Ele passa automaticamente a ter a sua própria aba, toggle, favoritos, pin na Dock Bar e backup JSON.</p>
            </div>
        `;
    }
  }
  class UIManager {
    static root = null;
    static dock = null;
    static shell = null;
    static uiTimer = null;
    static createRoot() {
      if (this.root) return;
      this.root = document.createElement("div");
      this.root.id = "tribos-hub-root";
      const accent = Store.load().accentColor;
      if (accent) {
        this.root.style.setProperty("--th-accent", accent);
      }
      this.shell = new HubShell();
      this.dock = new DockBar(
        () => this.shell?.toggle(),
        (page) => this.shell?.open(page)
      );
      this.root.appendChild(this.dock.getElement());
      this.root.appendChild(this.shell.getElement());
      document.body.appendChild(this.root);
      const refreshAll = () => {
        this.dock?.render();
        this.shell?.refreshIfOpen();
      };
      Store.subscribe(refreshAll);
      ToolEngine.subscribe(refreshAll);
      ActivityLog.subscribe(() => this.shell?.refreshIfOpen());
      if (this.uiTimer !== null) window.clearInterval(this.uiTimer);
      this.uiTimer = window.setInterval(refreshAll, 1500);
    }
  }
  function bootHub() {
    Theme.load();
    Kernel.boot();
    registerAllTools();
    ToolEngine.start();
    UIManager.createRoot();
    ActivityLog.add(
      "hub",
      "Tribos Hub",
      `Hub v2.0 iniciado (${GameData.playerName || "local"} · ${GameData.world}).`,
      "success"
    );
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootHub, { once: true });
  } else {
    bootHub();
  }

})();
