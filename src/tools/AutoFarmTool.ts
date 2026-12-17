import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ToolEngine } from "../core/ToolEngine";
import { gaussianDelay } from "../core/RequestQueue";
import { GameSelectors } from "../core/GameSelectors";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { EventBus } from "../core/EventBus";
import { ServerClock } from "../core/ServerClock";
import { TroopReservationLedger } from "../core/TroopReservationLedger";
import { HubDB } from "../storage/HubDB";
import { GameData } from "../modules/game/GameData";
import { getPageWindow } from "../game/pageWindow";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

export type ReportAction = "ab" | "a" | "b" | "wall" | "skip";

export interface AutoFarmProfile {
    id: string;
    name: string;
    mode: "smart" | "a" | "b";
    sendStrategy: "standard" | "optimized" | "wall_server";
    minIntervalMs: number;
    maxIntervalMs: number;
    maxDistA: number;
    maxDistB: number;
    maxWallLevel: number;
    skipUnknownWall: boolean;
    stopOnLosses: boolean;
    fullLootFirst: boolean;
    emptyOrder: "A_B" | "B_A";
    fullOrder: "B_A" | "A_B";
    actionGreen: ReportAction;
    actionYellow: ReportAction;
    actionBlue: ReportAction;
    actionRed: ReportAction;
    minBarbPoints: number;
    maxBarbPoints: number;
    autoReloadSec: number;
    switchVillageWhenEmpty: boolean;
}

const DEFAULT_PROFILE: AutoFarmProfile = {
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
    maxBarbPoints: 3000,
    autoReloadSec: 300,
    switchVillageWhenEmpty: false
};

interface AutoFarmConfig extends Record<string, unknown> {
    activeProfileId: string;
    profiles: AutoFarmProfile[];
}

const DEFAULTS: AutoFarmConfig = {
    activeProfileId: "default",
    profiles: [DEFAULT_PROFILE]
};

/**
 * FASE 3 — Auto Farm (AS Oficial) Multi-Perfil:
 * - Suporta múltiplos perfis guardados (`Padrão`, `+ Novo perfil`)
 * - Regras separadas por distância A/B, ordem em saque vazio vs. cheio
 * - Ações por cor do relatório (Verde / Amarelo / Azul / Vermelho)
 * - Respeita `TroopReservationLedger` e bloqueia reload se houver Snipe armado
 */
export class AutoFarmTool implements HubTool {
    public readonly id = "auto-farm";
    public readonly name = "Auto Farm (AS)";
    public readonly shortDesc = "Farm inteligente no Assistente de Saque oficial com perfis, regras por relatório e delay gaussiano.";
    public readonly category = "inicio" as const;
    public readonly screenLabel = "Assistente de Farm";
    public readonly targetScreen = { screen: "am_farm" };
    public readonly accent = "#f59e0b";
    public readonly icon = ICONS.wheat;

    private running = false;
    private attackTimer: number | null = null;
    private reloadAt: number | null = null;
    private sentCount = 0;
    private skippedCount = 0;
    private lastRunAt: number | null = null;
    private statusText = "Pronto";

    private getConfig(): AutoFarmConfig {
        const raw = Store.getToolConfig<AutoFarmConfig>(this.id, DEFAULTS);
        const profiles = Array.isArray(raw.profiles) && raw.profiles.length > 0
            ? raw.profiles.map(p => ({ ...DEFAULT_PROFILE, ...p }))
            : [DEFAULT_PROFILE];
        const activeId = profiles.some(p => p.id === raw.activeProfileId) ? raw.activeProfileId : profiles[0].id;
        return { activeProfileId: activeId, profiles };
    }

    private getActiveProfile(): AutoFarmProfile {
        const cfg = this.getConfig();
        return cfg.profiles.find(p => p.id === cfg.activeProfileId) ?? cfg.profiles[0];
    }

    private updateActiveProfile(patch: Partial<AutoFarmProfile>): void {
        const cfg = this.getConfig();
        const profiles = cfg.profiles.map(p =>
            p.id === cfg.activeProfileId ? { ...p, ...patch } : p
        );
        Store.setToolConfig(this.id, { profiles });
    }

    public matchesScreen(screen: string): boolean {
        return screen === "am_farm";
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "geral", label: "Geral & Perfis", icon: ICONS.sliders },
            { id: "relatorios", label: "Relatórios & Filtros", icon: ICONS.shield },
            { id: "historico", label: "Histórico", icon: ICONS.history, badge: this.sentCount || undefined }
        ];
    }

    public onEnable(): void {
        if (this.running) return;
        this.running = true;
        const p = this.getActiveProfile();
        this.reloadAt = p.autoReloadSec > 0 ? Date.now() + p.autoReloadSec * 1000 : null;
        this.statusText = `A farmar (${p.name})...`;
        ActivityLog.add(this.id, this.name, `Iniciado perfil "${p.name}" (muralha <= ${p.maxWallLevel}).`, "success");
        this.scheduleNextAttack();
    }

    public onDisable(): void {
        this.running = false;
        if (this.attackTimer !== null) {
            window.clearTimeout(this.attackTimer);
            this.attackTimer = null;
        }
        this.reloadAt = null;
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || !this.reloadAt) return;
        if (now >= this.reloadAt) {
            if (ToolEngine.hasCriticalArmedTool()) {
                this.reloadAt = now + 60_000;
                return;
            }
            ActivityLog.add(this.id, this.name, "Recarregando página para novo ciclo de farm.", "info");
            window.location.reload();
        }
    }

    public executeNow(): void {
        this.executeOneAttack();
    }

    private scheduleNextAttack(): void {
        if (!this.running) return;
        const p = this.getActiveProfile();
        const wait = gaussianDelay(Math.max(220, Number(p.minIntervalMs) || 320), Math.max(300, Number(p.maxIntervalMs) || 620));
        this.attackTimer = window.setTimeout(() => {
            this.attackTimer = null;
            this.executeOneAttack();
            if (this.running) this.scheduleNextAttack();
        }, wait);
    }

    private resolveTemplates(): { a?: Record<string, number>; b?: Record<string, number> } {
        const templates = getPageWindow().Accountmanager?.farm?.templates;
        if (!templates) return {};
        const entries = Object.entries(templates);
        const btnA = document.querySelector<HTMLAnchorElement>("#plunder_list a.farm_icon_a");
        const btnB = document.querySelector<HTMLAnchorElement>("#plunder_list a.farm_icon_b");
        const idA = btnA?.getAttribute("onclick")?.match(/,\s*(\d+)\s*\)/)?.[1];
        const idB = btnB?.getAttribute("onclick")?.match(/,\s*(\d+)\s*\)/)?.[1];

        const findById = (id?: string) => (id ? templates[`t_${id}`] ?? templates[id] : undefined);
        return {
            a: findById(idA) ?? entries[0]?.[1],
            b: findById(idB) ?? entries[1]?.[1]
        };
    }

    private hasEnoughUnits(template?: Record<string, number>): boolean {
        const current = getPageWindow().Accountmanager?.farm?.current_units;
        if (!template || !current) return true;
        const avail =
            Store.load().respectTroopReservations && GameData.villageId
                ? TroopReservationLedger.getAvailableAfterReservations(GameData.villageId, current)
                : current;

        for (const [unit, needed] of Object.entries(template)) {
            if (needed > 0 && (avail[unit] ?? 0) < needed) return false;
        }
        return true;
    }

    private executeOneAttack(): void {
        if (!this.running || CaptchaGuard.check()) return;

        const p = this.getActiveProfile();
        const wallColIdx = GameSelectors.findPlunderWallColumnIndex();
        let rows = Array.from(
            document.querySelectorAll<HTMLTableRowElement>("#plunder_list tr[id^='village_']")
        ).filter(row => row.style.display !== "none" && row.dataset.thProcessed !== "1");

        if (rows.length === 0) {
            this.statusText = "Sem aldeias na lista";
            if (p.switchVillageWhenEmpty && !ToolEngine.hasCriticalArmedTool()) {
                document.querySelector<HTMLElement>(".arrowRight, .groupRight")?.click();
            }
            return;
        }

        // Priorizar aldeias com saque cheio primeiro quando ativo
        if (p.fullLootFirst) {
            rows.sort((r1, r2) => {
                const f1 = r1.querySelector<HTMLImageElement>("img[src*='max_loot']")?.getAttribute("src")?.endsWith("1.png") ? 1 : 0;
                const f2 = r2.querySelector<HTMLImageElement>("img[src*='max_loot']")?.getAttribute("src")?.endsWith("1.png") ? 1 : 0;
                return f2 - f1;
            });
        }

        const row = rows[0];
        const cells = row.querySelectorAll("td");

        // Avaliar cor do relatório
        const dotSrc = row.querySelector<HTMLImageElement>("img[src*='dots/']")?.getAttribute("src") ?? "";
        let reportAction: ReportAction = p.actionGreen;
        if (dotSrc.includes("red")) reportAction = p.actionRed;
        else if (dotSrc.includes("yellow")) reportAction = p.actionYellow;
        else if (dotSrc.includes("blue")) reportAction = p.actionBlue;

        if (reportAction === "skip" || (p.stopOnLosses && (dotSrc.includes("red") || dotSrc.includes("yellow")))) {
            row.dataset.thProcessed = "1";
            this.skippedCount++;
            this.statusText = "Ignorada pela regra de relatório";
            return;
        }

        const wallCell = cells[wallColIdx]?.textContent?.trim() ?? "?";
        const wallNum = parseInt(wallCell, 10);
        if ((wallCell === "?" && p.skipUnknownWall) || (!isNaN(wallNum) && wallNum > p.maxWallLevel)) {
            row.dataset.thProcessed = "1";
            this.skippedCount++;
            this.statusText = `Ignorada (muralha ${wallCell})`;
            return;
        }

        // Verificar distância
        const distCell = Array.from(cells).find(c => /^\d+[.,]\d+$/.test(c.textContent?.trim() ?? ""));
        const dist = distCell ? parseFloat(distCell.textContent!.trim().replace(",", ".")) : 0;

        const { a: templateA, b: templateB } = this.resolveTemplates();
        const isFullLoot = Boolean(row.querySelector<HTMLImageElement>("img[src*='max_loot']")?.getAttribute("src")?.endsWith("1.png"));

        let chosen: "a" | "b" = isFullLoot
            ? (p.fullOrder === "B_A" ? "b" : "a")
            : (p.emptyOrder === "B_A" ? "b" : "a");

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
            const alt: "a" | "b" = chosen === "b" ? "a" : "b";
            const altTpl = alt === "b" ? templateB : templateA;
            if (this.hasEnoughUnits(altTpl)) chosen = alt;
            else {
                this.statusText = "A aguardar tropas (respeitando reservas)...";
                return;
            }
        }

        const link = row.querySelector<HTMLAnchorElement>(`a.farm_icon.farm_icon_${chosen}`);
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

    public getRuntimeInfo(): ToolRuntimeInfo {
        const p = this.getActiveProfile();
        const remaining = this.reloadAt ? Math.max(0, Math.round((this.reloadAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.sentCount > 0 ? this.sentCount : undefined,
            countdownSec: this.running ? remaining : null,
            intervalSec: p.autoReloadSec > 0 ? p.autoReloadSec : null,
            nextRunAt: this.reloadAt,
            lastRunAt: this.lastRunAt,
            lastSummary: this.sentCount > 0 ? `${this.sentCount} enviados · ${this.skippedCount} ignorados` : undefined,
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "geral"): string {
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
                    ${logs.length === 0
                        ? `<p class="th-muted">Sem atividade registada nesta sessão.</p>`
                        : logs.slice(0, 40).map(l => `
                            <div class="th-log-row">
                                <span class="th-log-time">${ServerClock.formatMs(l.timestamp).slice(0, 8)}</span>
                                <span>${escapeHtml(l.message)}</span>
                            </div>
                        `).join("")}
                </div>
            `;
        }

        if (activeSubTab === "relatorios") {
            const renderActSel = (key: string, val: ReportAction) => `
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
                        ${cfg.profiles.map(prof => `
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

    public onAction(action: string, target: HTMLElement): void {
        const cfg = this.getConfig();
        if (action === "select-profile" && target.dataset.profId) {
            Store.setToolConfig(this.id, { activeProfileId: target.dataset.profId });
        } else if (action === "new-profile") {
            const id = `prof_${Date.now().toString(36)}`;
            const next: AutoFarmProfile = { ...this.getActiveProfile(), id, name: `Perfil ${cfg.profiles.length + 1}` };
            Store.setToolConfig(this.id, { activeProfileId: id, profiles: [...cfg.profiles, next] });
        } else if (action === "del-profile" && cfg.profiles.length > 1) {
            const remaining = cfg.profiles.filter(p => p.id !== cfg.activeProfileId);
            Store.setToolConfig(this.id, { activeProfileId: remaining[0].id, profiles: remaining });
        } else if (action === "reset-stats") {
            this.sentCount = 0;
            this.skippedCount = 0;
            document.querySelectorAll<HTMLElement>("#plunder_list tr[data-th-processed]").forEach(r => {
                delete r.dataset.thProcessed;
            });
            ActivityLog.add(this.id, this.name, "Contadores e lista reiniciados.", "info");
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg as keyof AutoFarmProfile | undefined;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : target instanceof HTMLInputElement && target.type === "number"
                ? Number(target.value)
                : target.value;
        this.updateActiveProfile({ [key]: val } as Partial<AutoFarmProfile>);
    }
}
