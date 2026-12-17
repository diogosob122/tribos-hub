import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { GameSelectors } from "../core/GameSelectors";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { ICONS } from "../ui/icons";

interface MintConfig extends Record<string, unknown> {
    intervalSec: number;
}

const DEFAULTS: MintConfig = {
    intervalSec: 60
};

export class MintCoinsTool implements HubTool {
    public readonly id = "mint-coins";
    public readonly name = "Cunhar Moedas";
    public readonly shortDesc = "Cunha moedas automaticamente na Academia com seletor dedicado e seguro.";
    public readonly category = "recursos" as const;
    public readonly screenLabel = "Academia";
    public readonly targetScreen = { screen: "snob" };
    public readonly accent = "#eab308";
    public readonly icon = ICONS.coins;

    private running = false;
    private nextRunAt = 0;
    private lastRunAt: number | null = null;
    private mintedCycles = 0;
    private statusText = "Pronto";

    private getConfig(): MintConfig {
        return Store.getToolConfig<MintConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string): boolean {
        return screen === "snob";
    }

    public onEnable(): void {
        this.running = true;
        this.nextRunAt = Date.now() + 2000;
        this.statusText = "A aguardar ciclo";
    }

    public onDisable(): void {
        this.running = false;
        this.nextRunAt = 0;
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || now < this.nextRunAt) return;
        this.tryMint();
        this.nextRunAt = now + Math.max(20, Number(this.getConfig().intervalSec) || 60) * 1000;
    }

    public executeNow(): void {
        this.tryMint();
    }

    private tryMint(): void {
        if (CaptchaGuard.check()) return;
        const maxLink = document.querySelector<HTMLAnchorElement>("#coin_mint_fill_max");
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

    public getRuntimeInfo(): ToolRuntimeInfo {
        const sec = this.running && this.nextRunAt > 0 ? Math.max(0, Math.round((this.nextRunAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.mintedCycles > 0 ? this.mintedCycles : undefined,
            countdownSec: sec,
            nextRunAt: this.running ? this.nextRunAt : null,
            lastRunAt: this.lastRunAt,
            canExecuteNow: true
        };
    }

    public renderTab(): string {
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

    public onAction(action: string): void {
        if (action === "mint-now") this.tryMint();
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        if (target.dataset.cfg === "intervalSec") {
            Store.setToolConfig(this.id, { intervalSec: Math.max(20, Number(target.value) || 60) });
        }
    }
}
