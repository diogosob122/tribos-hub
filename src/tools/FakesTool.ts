import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface FakesConfig extends Record<string, unknown> {
    coordsText: string;
    order: "sequential" | "random";
    cursor: number;
    ram: number;
    catapult: number;
    spy: number;
    spear: number;
    axe: number;
}

const DEFAULTS: FakesConfig = {
    coordsText: "",
    order: "sequential",
    cursor: 0,
    ram: 1,
    catapult: 0,
    spy: 1,
    spear: 0,
    axe: 0
};

function extractCoords(text: string): string[] {
    const matches = text.match(/\b\d{3}\|\d{3}\b/g);
    if (!matches) return [];
    return Array.from(new Set(matches));
}

export class FakesTool implements HubTool {
    public readonly id = "fakes";
    public readonly name = "Gerador de Fakes";
    public readonly shortDesc = "Preenche coordenadas e tropas de fake na Praça de Reunião com rotação sequencial ou aleatória.";
    public readonly category = "ataque" as const;
    public readonly screenLabel = "Praça de Reunião";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#f43f5e";
    public readonly icon = ICONS.target;

    private lastFilled = "";

    private getConfig(): FakesConfig {
        return Store.getToolConfig(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string): boolean {
        return screen === "place";
    }

    private fillNext(): void {
        const cfg = this.getConfig();
        const coords = extractCoords(cfg.coordsText);
        if (coords.length === 0) {
            this.lastFilled = "Adiciona coordenadas válidas (ex: 500|500) primeiro.";
            return;
        }
        let chosen: string;
        if (cfg.order === "random") {
            chosen = coords[Math.floor(Math.random() * coords.length)];
        } else {
            const idx = cfg.cursor % coords.length;
            chosen = coords[idx];
            Store.setToolConfig(this.id, { cursor: idx + 1 });
        }

        const targetInput = document.querySelector<HTMLInputElement>("input.target-input-field, input[name='input']");
        if (targetInput) {
            targetInput.value = chosen;
            targetInput.dispatchEvent(new Event("input", { bubbles: true }));
            targetInput.dispatchEvent(new Event("change", { bubbles: true }));
        }

        const unitMap: Array<[string, number]> = [
            ["ram", Number(cfg.ram) || 0],
            ["catapult", Number(cfg.catapult) || 0],
            ["spy", Number(cfg.spy) || 0],
            ["spear", Number(cfg.spear) || 0],
            ["axe", Number(cfg.axe) || 0]
        ];
        for (const [unit, qty] of unitMap) {
            const el = document.querySelector<HTMLInputElement>(`#unit_input_${unit}, input[name='${unit}']`);
            if (el && qty > 0) {
                el.value = String(qty);
                el.dispatchEvent(new Event("input", { bubbles: true }));
            }
        }

        this.lastFilled = `Preenchido alvo ${chosen} (${cfg.cursor + 1}/${coords.length}).`;
        ActivityLog.add(this.id, this.name, this.lastFilled, "info");
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const coords = extractCoords(this.getConfig().coordsText);
        return {
            running: false,
            statusText: coords.length ? `${coords.length} alvos carregados` : "Sem lista de alvos",
            badge: coords.length || undefined
        };
    }

    public renderTab(): string {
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

    public onAction(action: string): void {
        if (action === "fill-next") {
            this.fillNext();
        } else if (action === "reset-cursor") {
            Store.setToolConfig(this.id, { cursor: 0 });
            this.lastFilled = "Contador reiniciado para o 1.º alvo.";
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "number"
            ? Number(target.value)
            : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
