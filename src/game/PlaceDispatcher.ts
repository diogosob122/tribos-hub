import { RequestQueue } from "../core/RequestQueue";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { GameData } from "../modules/game/GameData";
import { UnitId, UNIT_SPECS } from "./UnitDatabase";

export interface DispatchResult {
    ok: boolean;
    error?: string;
    targetCoord: string;
    unitsSent: Partial<Record<UnitId, number>>;
}

/**
 * Despachante seguro via Praça de Reuniões (`screen=place`) para mundos sem Assistente de Saque.
 * Passa sempre pela `RequestQueue` com throttling gaussiano e verificação de Captcha/CSRF.
 */
export class PlaceDispatcher {
    private static cachedHomeUnits: Partial<Record<UnitId, number>> = {};

    /** Lê tropas disponíveis em casa (da Praça de Reuniões atual ou do último snapshot) */
    public static readHomeUnitsFromDom(doc: Document = document): Partial<Record<UnitId, number>> {
        const result: Partial<Record<UnitId, number>> = {};
        let foundAny = false;

        for (const unit of Object.keys(UNIT_SPECS) as UnitId[]) {
            const allLink = doc.querySelector<HTMLElement>(
                `#units_entry_all_${unit}, a.units-entry-all[data-unit='${unit}'], [data-count='${unit}']`
            );
            if (!allLink) continue;
            const digits = (allLink.textContent ?? "").replace(/\D/g, "");
            if (digits) {
                result[unit] = Number(digits);
                foundAny = true;
            }
        }

        if (foundAny) {
            this.cachedHomeUnits = result;
            return { ...result };
        }
        return { ...this.cachedHomeUnits };
    }

    /** Obtém tropas em casa fazendo fetch leve a `screen=place` quando fora da Praça */
    public static async fetchHomeUnits(): Promise<Partial<Record<UnitId, number>>> {
        const fromDom = this.readHomeUnitsFromDom(document);
        if (Object.keys(fromDom).length > 0 && new URLSearchParams(window.location.search).get("screen") === "place") {
            return fromDom;
        }
        try {
            const villageId = GameData.villageId;
            const url = villageId ? `/game.php?village=${villageId}&screen=place` : `/game.php?screen=place`;
            const res = await RequestQueue.enqueue("Ler tropas na Praça", () =>
                fetch(url, { credentials: "same-origin" })
            );
            if (!res.ok) return this.cachedHomeUnits;
            const html = await res.text();
            const doc = new DOMParser().parseFromString(html, "text/html");
            return this.readHomeUnitsFromDom(doc);
        } catch {
            return this.cachedHomeUnits;
        }
    }

    /**
     * Envia um ataque normal via Praça de Reuniões em 2 passos (try=confirm -> action=command),
     * sem depender da API do Assistente de Saque.
     */
    public static async sendAttack(
        targetCoord: string,
        units: Partial<Record<UnitId, number>>,
        opts: { minDelayMs?: number; maxDelayMs?: number } = {}
    ): Promise<DispatchResult> {
        const cleanUnits: Partial<Record<UnitId, number>> = {};
        let total = 0;
        for (const [u, qty] of Object.entries(units)) {
            const n = Math.max(0, Math.floor(Number(qty) || 0));
            if (n > 0) {
                cleanUnits[u as UnitId] = n;
                total += n;
            }
        }
        if (total <= 0) {
            return { ok: false, error: "Nenhuma tropa configurada para envio.", targetCoord, unitsSent: {} };
        }
        const [xStr, yStr] = targetCoord.split("|");
        if (!xStr || !yStr) {
            return { ok: false, error: "Coordenada inválida.", targetCoord, unitsSent: {} };
        }
        if (CaptchaGuard.check()) {
            return { ok: false, error: "Captcha detetado — envio bloqueado.", targetCoord, unitsSent: {} };
        }

        const villageId = GameData.villageId;
        const basePlaceUrl = villageId
            ? `/game.php?village=${villageId}&screen=place`
            : `/game.php?screen=place`;

        try {
            // Passo 1: ler token de formulário da Praça de Reuniões
            const placeHtml = await RequestQueue.enqueue(
                `Praça -> ${targetCoord} (prep)`,
                async () => {
                    const r = await fetch(basePlaceUrl, { credentials: "same-origin" });
                    if (!r.ok) throw new Error(`HTTP ${r.status}`);
                    return r.text();
                },
                opts
            );

            const placeDoc = new DOMParser().parseFromString(placeHtml, "text/html");
            this.readHomeUnitsFromDom(placeDoc);
            const form = placeDoc.querySelector<HTMLFormElement>("#command-data-form");
            if (!form) {
                return { ok: false, error: "Formulário da Praça de Reuniões indisponível.", targetCoord, unitsSent: {} };
            }

            const step1Body = new URLSearchParams();
            form.querySelectorAll<HTMLInputElement>("input[type='hidden']").forEach(inp => {
                if (inp.name) step1Body.set(inp.name, inp.value);
            });
            step1Body.set("x", xStr);
            step1Body.set("y", yStr);
            step1Body.set("input", targetCoord);
            step1Body.set("attack", "l");
            for (const [u, qty] of Object.entries(cleanUnits)) {
                step1Body.set(u, String(qty));
            }

            // Passo 2: submeter para try=confirm
            const confirmUrl = `${basePlaceUrl}&try=confirm`;
            const confirmHtml = await RequestQueue.enqueue(
                `Confirmar -> ${targetCoord}`,
                async () => {
                    const r = await fetch(confirmUrl, {
                        method: "POST",
                        credentials: "same-origin",
                        headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
                        body: step1Body.toString()
                    });
                    if (!r.ok) throw new Error(`HTTP ${r.status}`);
                    return r.text();
                },
                opts
            );

            const confirmDoc = new DOMParser().parseFromString(confirmHtml, "text/html");
            const errorBox = confirmDoc.querySelector(".error_box")?.textContent?.trim();
            if (errorBox) {
                return { ok: false, error: errorBox, targetCoord, unitsSent: {} };
            }

            const confirmForm = confirmDoc.querySelector<HTMLFormElement>("#command-data-form");
            const chInput = confirmForm?.querySelector<HTMLInputElement>("input[name='ch']");
            if (!confirmForm || !chInput) {
                return { ok: false, error: "Página de confirmação não devolveu token de comando.", targetCoord, unitsSent: {} };
            }

            const step2Body = new URLSearchParams();
            confirmForm.querySelectorAll<HTMLInputElement>("input[name]").forEach(inp => {
                if (inp.type === "submit" || inp.type === "button") return;
                step2Body.set(inp.name, inp.value);
            });

            const actionUrl = confirmForm.getAttribute("action") || `${basePlaceUrl}&action=command&h=${GameData.csrf}`;

            // Passo 3: confirmar ataque
            await RequestQueue.enqueue(
                `Enviar ataque -> ${targetCoord}`,
                async () => {
                    const r = await fetch(actionUrl, {
                        method: "POST",
                        credentials: "same-origin",
                        headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
                        body: step2Body.toString()
                    });
                    if (!r.ok) throw new Error(`HTTP ${r.status}`);
                    return r.text();
                },
                opts
            );

            // Descontar localmente das tropas em casa em cache
            for (const [u, qty] of Object.entries(cleanUnits)) {
                const uid = u as UnitId;
                const prev = this.cachedHomeUnits[uid] ?? 0;
                this.cachedHomeUnits[uid] = Math.max(0, prev - (qty ?? 0));
            }

            return { ok: true, targetCoord, unitsSent: cleanUnits };
        } catch (err) {
            return {
                ok: false,
                error: err instanceof Error ? err.message : String(err),
                targetCoord,
                unitsSent: {}
            };
        }
    }
}
