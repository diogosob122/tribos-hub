import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ToolEngine } from "../core/ToolEngine";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface AutoFarmConfig extends Record<string, unknown> {
    mode: "smart" | "a" | "b";
    minIntervalMs: number;
    maxIntervalMs: number;
    maxWallLevel: number;
    skipUnknownWall: boolean;
    autoReloadSec: number;
    switchVillageWhenEmpty: boolean;
}

const DEFAULTS: AutoFarmConfig = {
    mode: "smart",
    minIntervalMs: 280,
    maxIntervalMs: 480,
    maxWallLevel: 2,
    skipUnknownWall: false,
    autoReloadSec: 300,
    switchVillageWhenEmpty: false
};

export class AutoFarmTool implements HubTool {
    public readonly id = "auto-farm";
    public readonly name = "Auto Farm";
    public readonly shortDesc = "Envia ataques A/B inteligentes no Assistente de Farm com filtro de muralha.";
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
    private statusText = "Pronto";

    private getConfig(): AutoFarmConfig {
        return Store.getToolConfig(this.id, DEFAULTS);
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
        this.statusText = "Parado";
    }

    public onTick(now: number): void {
        if (!this.running || !this.reloadAt) return;
        if (now >= this.reloadAt) {
            ActivityLog.add(this.id, this.name, "Recarregando página para novo ciclo de farm.", "info");
            window.location.reload();
        }
    }

    private scheduleNextAttack(): void {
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
        if (!this.running || ToolEngine.isCaptchaDetected()) return;

        const cfg = this.getConfig();
        const rows = Array.from(
            document.querySelectorAll<HTMLTableRowElement>("#plunder_list tr[id^='village_']")
        ).filter(row => row.style.display !== "none" && row.dataset.thProcessed !== "1");

        if (rows.length === 0) {
            this.statusText = "Sem aldeias na lista";
            if (cfg.switchVillageWhenEmpty) {
                const nextBtn = document.querySelector<HTMLElement>(".arrowRight, .groupRight");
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

        if ((wallCell === "?" && cfg.skipUnknownWall) || (!isNaN(wallNum) && wallNum > cfg.maxWallLevel)) {
            row.dataset.thProcessed = "1";
            this.skippedCount++;
            this.statusText = `Ignorada (muralha ${wallCell})`;
            return;
        }

        const templatesObj = typeof Accountmanager !== "undefined" ? Accountmanager?.farm?.templates : undefined;
        const [templateA, templateB] = templatesObj ? Object.values(templatesObj) : [undefined, undefined];

        const lootImg = row.querySelector<HTMLImageElement>("img[src*='max_loot']");
        const isFullLoot = Boolean(lootImg?.getAttribute("src")?.endsWith("1.png"));

        let chosen: "a" | "b" = "a";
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

        const link = row.querySelector<HTMLAnchorElement>(`a.farm_icon.farm_icon_${chosen}`);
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

    public getRuntimeInfo(): ToolRuntimeInfo {
        const remaining = this.reloadAt ? Math.max(0, Math.round((this.reloadAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.sentCount > 0 ? this.sentCount : undefined,
            countdownSec: this.running ? remaining : null
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        const remaining = this.reloadAt ? Math.max(0, Math.round((this.reloadAt - Date.now()) / 1000)) : null;
        const remainingStr = remaining !== null
            ? `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`
            : "—";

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
