import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ToolEngine } from "../core/ToolEngine";
import { gaussianDelay } from "../core/RequestQueue";
import { GameSelectors } from "../core/GameSelectors";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { EventBus } from "../core/EventBus";
import { HubDB } from "../storage/HubDB";
import { GameData } from "../modules/game/GameData";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface AutoFarmConfig extends Record<string, unknown> {
    mode: "smart" | "a" | "b";
    minIntervalMs: number;
    maxIntervalMs: number;
    maxWallLevel: number;
    skipUnknownWall: boolean;
    stopOnLosses: boolean;
    autoReloadSec: number;
    switchVillageWhenEmpty: boolean;
}

const DEFAULTS: AutoFarmConfig = {
    mode: "smart",
    minIntervalMs: 320,
    maxIntervalMs: 620,
    maxWallLevel: 2,
    skipUnknownWall: false,
    stopOnLosses: true,
    autoReloadSec: 300,
    switchVillageWhenEmpty: false
};

/**
 * Assistente de Farm oficial (screen=am_farm) — corrigido na v3.0:
 * - Identificação segura de templates A/B sem depender de Object.values()
 * - Coluna de muralha detetada dinamicamente pelo cabeçalho (#plunder_list)
 * - Atrasos Gaussianos humanos + bloqueio de reload se houver Snipe/Agendador armado
 */
export class AutoFarmTool implements HubTool {
    public readonly id = "auto-farm";
    public readonly name = "Auto Farm (AS)";
    public readonly shortDesc = "Envia ataques A/B inteligentes no Assistente de Farm oficial com atraso gaussiano.";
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
        return Store.getToolConfig<AutoFarmConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string): boolean {
        return screen === "am_farm";
    }

    public onEnable(): void {
        if (this.running) return;
        this.running = true;
        const cfg = this.getConfig();
        this.reloadAt = cfg.autoReloadSec > 0 ? Date.now() + cfg.autoReloadSec * 1000 : null;
        this.statusText = "A farmar...";
        ActivityLog.add(this.id, this.name, `Iniciado em modo ${cfg.mode.toUpperCase()} (muralha <= ${cfg.maxWallLevel}).`, "success");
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
            // Segurança: nunca recarregar se existir Snipe/Agendador armado!
            if (ToolEngine.hasCriticalArmedTool()) {
                this.reloadAt = now + 60_000;
                return;
            }
            ActivityLog.add(this.id, this.name, "Recarregando página para novo ciclo de farm.", "info");
            window.location.reload();
        }
    }

    private scheduleNextAttack(): void {
        if (!this.running) return;
        const cfg = this.getConfig();
        const wait = gaussianDelay(Math.max(250, Number(cfg.minIntervalMs) || 320), Math.max(350, Number(cfg.maxIntervalMs) || 620));
        this.attackTimer = window.setTimeout(() => {
            this.attackTimer = null;
            this.executeOneAttack();
            if (this.running) this.scheduleNextAttack();
        }, wait);
    }

    /** Mapeia corretamente template A e template B pelo atributo onclick/data-id do DOM do AS */
    private resolveTemplates(): { a?: Record<string, number>; b?: Record<string, number> } {
        const templates = typeof Accountmanager !== "undefined" ? Accountmanager?.farm?.templates : undefined;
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
        if (!template || typeof Accountmanager === "undefined" || !Accountmanager?.farm?.current_units) {
            return true;
        }
        const current = Accountmanager.farm.current_units;
        for (const [unit, needed] of Object.entries(template)) {
            if (needed > 0 && (current[unit] ?? 0) < needed) return false;
        }
        return true;
    }

    private executeOneAttack(): void {
        if (!this.running || CaptchaGuard.check()) return;

        const cfg = this.getConfig();
        const wallColIdx = GameSelectors.findPlunderWallColumnIndex();
        const rows = Array.from(
            document.querySelectorAll<HTMLTableRowElement>("#plunder_list tr[id^='village_']")
        ).filter(row => row.style.display !== "none" && row.dataset.thProcessed !== "1");

        if (rows.length === 0) {
            this.statusText = "Sem aldeias na lista";
            if (cfg.switchVillageWhenEmpty && !ToolEngine.hasCriticalArmedTool()) {
                const nextBtn = document.querySelector<HTMLElement>(".arrowRight, .groupRight");
                nextBtn?.click();
            }
            return;
        }

        const row = rows[0];
        const cells = row.querySelectorAll("td");

        // Paragem preventiva se relatório anterior foi vermelho/amarelo (perdas)
        if (cfg.stopOnLosses) {
            const dotSrc = row.querySelector<HTMLImageElement>("img[src*='dots/']")?.getAttribute("src") ?? "";
            if (dotSrc.includes("red") || dotSrc.includes("yellow")) {
                row.dataset.thProcessed = "1";
                this.skippedCount++;
                this.statusText = "Ignorada (perdas no relatório)";
                return;
            }
        }

        const wallCell = cells[wallColIdx]?.textContent?.trim() ?? "?";
        const wallNum = parseInt(wallCell, 10);
        if ((wallCell === "?" && cfg.skipUnknownWall) || (!isNaN(wallNum) && wallNum > cfg.maxWallLevel)) {
            row.dataset.thProcessed = "1";
            this.skippedCount++;
            this.statusText = `Ignorada (muralha ${wallCell})`;
            return;
        }

        const { a: templateA, b: templateB } = this.resolveTemplates();
        const lootImg = row.querySelector<HTMLImageElement>("img[src*='max_loot']");
        const isFullLoot = Boolean(lootImg?.getAttribute("src")?.endsWith("1.png"));

        let chosen: "a" | "b" = "a";
        if (cfg.mode === "b") chosen = "b";
        else if (cfg.mode === "smart" && isFullLoot && this.hasEnoughUnits(templateB)) chosen = "b";

        const chosenTpl = chosen === "b" ? templateB : templateA;
        if (!this.hasEnoughUnits(chosenTpl)) {
            if (chosen === "b" && this.hasEnoughUnits(templateA)) {
                chosen = "a";
            } else {
                this.statusText = "A aguardar tropas...";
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
        const remaining = this.reloadAt ? Math.max(0, Math.round((this.reloadAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.sentCount > 0 ? this.sentCount : undefined,
            countdownSec: this.running ? remaining : null,
            nextRunAt: this.reloadAt,
            lastRunAt: this.lastRunAt,
            lastSummary: this.sentCount > 0 ? `${this.sentCount} enviados · ${this.skippedCount} ignorados` : undefined
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Enviados (sessão)</span>
                    <strong class="th-mini-val">${this.sentCount}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Ignorados (muralha/perdas)</span>
                    <strong class="th-mini-val">${this.skippedCount}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Configuração do Auto Farm (AS Oficial)</div>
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
                        <span>Delay mínimo (ms — Gaussiano)</span>
                        <input class="th-input" type="number" min="250" max="5000" step="20" data-cfg="minIntervalMs" value="${cfg.minIntervalMs}">
                    </label>
                    <label class="th-field">
                        <span>Delay máximo (ms — Gaussiano)</span>
                        <input class="th-input" type="number" min="300" max="10000" step="20" data-cfg="maxIntervalMs" value="${cfg.maxIntervalMs}">
                    </label>
                    <label class="th-field">
                        <span>Auto-reload (segundos, 0 = off)</span>
                        <input class="th-input" type="number" min="0" max="3600" step="30" data-cfg="autoReloadSec" value="${cfg.autoReloadSec}">
                    </label>
                </div>

                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="stopOnLosses" ${cfg.stopOnLosses ? "checked" : ""}>
                        <span>Ignorar aldeias com perdas (relatório amarelo/vermelho)</span>
                    </label>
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

    public onAction(action: string): void {
        if (action === "reset-stats") {
            this.sentCount = 0;
            this.skippedCount = 0;
            document.querySelectorAll<HTMLElement>("#plunder_list tr[data-th-processed]").forEach(r => {
                delete r.dataset.thProcessed;
            });
            ActivityLog.add(this.id, this.name, "Contadores e lista reiniciados.", "info");
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : target instanceof HTMLInputElement && target.type === "number"
                ? Number(target.value)
                : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
