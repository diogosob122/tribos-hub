import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ICONS } from "../ui/icons";

interface ScavengeConfig extends Record<string, unknown> {
    reserveSpear: number;
    reserveSword: number;
    useLight: boolean;
    preferredOption: number; // 1..4
    intervalSec: number;
}

const DEFAULTS: ScavengeConfig = {
    reserveSpear: 0,
    reserveSword: 0,
    useLight: false,
    preferredOption: 4,
    intervalSec: 120
};

export class ScavengeTool implements HubTool {
    public readonly id = "scavenge";
    public readonly name = "Coleta Individual";
    public readonly shortDesc = "Preenche e despacha buscas de coleta automaticamente respeitando reservas.";
    public readonly category = "inicio" as const;
    public readonly screenLabel = "Praça > Coleta";
    public readonly targetScreen = { screen: "place", mode: "scavenge" };
    public readonly accent = "#14b8a6";
    public readonly icon = ICONS.compass;

    private running = false;
    private nextCheckAt = 0;
    private dispatches = 0;
    private statusText = "Pronto";

    private getConfig(): ScavengeConfig {
        return Store.getToolConfig(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string, mode: string): boolean {
        return screen === "place" && mode === "scavenge";
    }

    public onEnable(): void {
        this.running = true;
        this.nextCheckAt = Date.now() + 2000;
        this.statusText = "A verificar coletas";
    }

    public onDisable(): void {
        this.running = false;
        this.nextCheckAt = 0;
        this.statusText = "Parado";
    }

    public onTick(now: number): void {
        if (!this.running || now < this.nextCheckAt) return;
        const cfg = this.getConfig();
        this.tryDispatch(cfg);
        this.nextCheckAt = now + Math.max(30, Number(cfg.intervalSec) || 120) * 1000;
    }

    private tryDispatch(cfg: ScavengeConfig): void {
        const sendBtns = Array.from(document.querySelectorAll<HTMLAnchorElement>(".free_send_button:not(.btn-disabled)"));
        if (sendBtns.length === 0) {
            this.statusText = "Nenhuma coleta livre";
            return;
        }

        const fillUnit = (name: string, reserve: number) => {
            const availEl = document.querySelector<HTMLElement>(`a.units-entry-all[data-unit='${name}']`);
            const input = document.querySelector<HTMLInputElement>(`input.unitsInput[name='${name}']`);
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

    public getRuntimeInfo(): ToolRuntimeInfo {
        const sec = this.running && this.nextCheckAt > 0 ? Math.max(0, Math.round((this.nextCheckAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.dispatches > 0 ? this.dispatches : undefined,
            countdownSec: sec
        };
    }

    public renderTab(): string {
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

    public onAction(action: string): void {
        if (action === "dispatch-now") {
            this.tryDispatch(this.getConfig());
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : Number(target.value);
        Store.setToolConfig(this.id, { [key]: val });
    }
}
