import { RequestQueue } from "../core/RequestQueue";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { Store } from "../core/Store";
import { TroopReservationLedger } from "../core/TroopReservationLedger";
import { GameData } from "../modules/game/GameData";
import { UnitId, UNIT_SPECS } from "./UnitDatabase";

export interface DispatchResult {
    ok: boolean;
    error?: string;
    targetCoord: string;
    commandType?: "attack" | "support";
    unitsSent: Partial<Record<UnitId, number>>;
}

export interface OutgoingCommandInfo {
    id: string;
    label: string;
    targetCoord: string;
    cancelHref: string;
    remainingSec: number;
}

/**
 * Despachante seguro via Praça de Reuniões (`screen=place`):
 * - Suporta ataques e apoios (`commandType: "attack" | "support"`).
 * - Respeita prioridades críticas (`critical: true` usa preempção imediata da RequestQueue).
 * - Respeita reservas do `TroopReservationLedger` quando solicitado.
 * - Suporta cancelamento de comandos enviados a partir de qualquer tela.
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

    /** Tropas disponíveis em casa descontando reservas ativas de Snipes/Desvios/OPs */
    public static getAvailableUnits(respectReservations = Store.load().respectTroopReservations): Partial<Record<UnitId, number>> {
        const home = this.readHomeUnitsFromDom(document);
        if (!respectReservations) return home;
        const vid = GameData.villageId;
        if (!vid) return home;
        const asRecord: Record<string, number> = {};
        for (const [k, v] of Object.entries(home)) {
            asRecord[k] = v ?? 0;
        }
        return TroopReservationLedger.getAvailableAfterReservations(vid, asRecord) as Partial<Record<UnitId, number>>;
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
     * Envia ataque ou apoio via Praça de Reuniões em 2 passos (`try=confirm` -> `action=command`).
     */
    public static async sendCommand(
        targetCoord: string,
        units: Partial<Record<UnitId, number>>,
        opts: {
            commandType?: "attack" | "support";
            critical?: boolean;
            minDelayMs?: number;
            maxDelayMs?: number;
            villageId?: number;
        } = {}
    ): Promise<DispatchResult> {
        const commandType = opts.commandType ?? "attack";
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
            return { ok: false, error: "Nenhuma tropa configurada para envio.", targetCoord, commandType, unitsSent: {} };
        }
        const [xStr, yStr] = targetCoord.split("|");
        if (!xStr || !yStr) {
            return { ok: false, error: "Coordenada inválida.", targetCoord, commandType, unitsSent: {} };
        }
        if (CaptchaGuard.check()) {
            return { ok: false, error: "Captcha detetado — envio bloqueado.", targetCoord, commandType, unitsSent: {} };
        }

        const villageId = opts.villageId ?? GameData.villageId;
        const basePlaceUrl = villageId
            ? `/game.php?village=${villageId}&screen=place`
            : `/game.php?screen=place`;

        const runStep = <T>(label: string, fn: () => Promise<T>): Promise<T> =>
            opts.critical
                ? RequestQueue.enqueueCritical(label, fn)
                : RequestQueue.enqueue(label, fn, { minDelayMs: opts.minDelayMs, maxDelayMs: opts.maxDelayMs });

        try {
            const placeHtml = await runStep(`Praça -> ${targetCoord} (prep)`, async () => {
                const r = await fetch(basePlaceUrl, { credentials: "same-origin" });
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.text();
            });

            const placeDoc = new DOMParser().parseFromString(placeHtml, "text/html");
            this.readHomeUnitsFromDom(placeDoc);
            const form = placeDoc.querySelector<HTMLFormElement>("#command-data-form");
            if (!form) {
                return { ok: false, error: "Formulário da Praça de Reuniões indisponível.", targetCoord, commandType, unitsSent: {} };
            }

            const step1Body = new URLSearchParams();
            form.querySelectorAll<HTMLInputElement>("input[type='hidden']").forEach(inp => {
                if (inp.name) step1Body.set(inp.name, inp.value);
            });
            step1Body.set("x", xStr);
            step1Body.set("y", yStr);
            step1Body.set("input", targetCoord);
            if (commandType === "support") {
                step1Body.set("support", "l");
            } else {
                step1Body.set("attack", "l");
            }
            for (const [u, qty] of Object.entries(cleanUnits)) {
                step1Body.set(u, String(qty));
            }

            const confirmUrl = `${basePlaceUrl}&try=confirm`;
            const confirmHtml = await runStep(`Confirmar ${commandType} -> ${targetCoord}`, async () => {
                const r = await fetch(confirmUrl, {
                    method: "POST",
                    credentials: "same-origin",
                    headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
                    body: step1Body.toString()
                });
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.text();
            });

            const confirmDoc = new DOMParser().parseFromString(confirmHtml, "text/html");
            const errorBox = confirmDoc.querySelector(".error_box")?.textContent?.trim();
            if (errorBox) {
                return { ok: false, error: errorBox, targetCoord, commandType, unitsSent: {} };
            }

            const confirmForm = confirmDoc.querySelector<HTMLFormElement>("#command-data-form");
            const chInput = confirmForm?.querySelector<HTMLInputElement>("input[name='ch']");
            if (!confirmForm || !chInput) {
                return { ok: false, error: "Página de confirmação não devolveu token de comando.", targetCoord, commandType, unitsSent: {} };
            }

            const step2Body = new URLSearchParams();
            confirmForm.querySelectorAll<HTMLInputElement>("input[name]").forEach(inp => {
                if (inp.type === "submit" || inp.type === "button") return;
                step2Body.set(inp.name, inp.value);
            });

            const actionUrl = confirmForm.getAttribute("action") || `${basePlaceUrl}&action=command&h=${GameData.csrf}`;

            await runStep(`Enviar ${commandType} -> ${targetCoord}`, async () => {
                const r = await fetch(actionUrl, {
                    method: "POST",
                    credentials: "same-origin",
                    headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
                    body: step2Body.toString()
                });
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.text();
            });

            for (const [u, qty] of Object.entries(cleanUnits)) {
                const uid = u as UnitId;
                const prev = this.cachedHomeUnits[uid] ?? 0;
                this.cachedHomeUnits[uid] = Math.max(0, prev - (qty ?? 0));
            }

            return { ok: true, targetCoord, commandType, unitsSent: cleanUnits };
        } catch (err) {
            return {
                ok: false,
                error: err instanceof Error ? err.message : String(err),
                targetCoord,
                commandType,
                unitsSent: {}
            };
        }
    }

    /** Compatibilidade direta com o Assistente Clandestino e módulos existentes */
    public static async sendAttack(
        targetCoord: string,
        units: Partial<Record<UnitId, number>>,
        opts: { minDelayMs?: number; maxDelayMs?: number; critical?: boolean } = {}
    ): Promise<DispatchResult> {
        return this.sendCommand(targetCoord, units, { ...opts, commandType: "attack" });
    }

    /** Envia apoio via Praça de Reuniões */
    public static async sendSupport(
        targetCoord: string,
        units: Partial<Record<UnitId, number>>,
        opts: { minDelayMs?: number; maxDelayMs?: number; critical?: boolean; villageId?: number } = {}
    ): Promise<DispatchResult> {
        return this.sendCommand(targetCoord, units, { ...opts, commandType: "support" });
    }

    /** Lista comandos canceláveis na Praça (DOM atual ou fetch em background) */
    public static async fetchCancelableOutgoings(villageId = GameData.villageId): Promise<OutgoingCommandInfo[]> {
        try {
            let doc: Document = document;
            const onPlace = new URLSearchParams(window.location.search).get("screen") === "place";
            if (!onPlace) {
                const url = villageId ? `/game.php?village=${villageId}&screen=place` : `/game.php?screen=place`;
                const html = await RequestQueue.enqueueCritical("Ler comandos canceláveis", async () => {
                    const r = await fetch(url, { credentials: "same-origin" });
                    if (!r.ok) throw new Error(`HTTP ${r.status}`);
                    return r.text();
                });
                doc = new DOMParser().parseFromString(html, "text/html");
            }

            const results: OutgoingCommandInfo[] = [];
            doc.querySelectorAll<HTMLAnchorElement>("#commands_outgoings a.command-cancel, a.command-cancel").forEach(a => {
                const row = a.closest("tr");
                const href = a.getAttribute("href") ?? "";
                if (!href) return;
                const label = row?.querySelector(".quickedit-label")?.textContent?.trim() ?? "Comando";
                const coord = label.match(/\b\d{3}\|\d{3}\b/)?.[0] ?? "";
                const idMatch = href.match(/id=(\d+)/);
                results.push({
                    id: idMatch?.[1] ?? href,
                    label,
                    targetCoord: coord,
                    cancelHref: href,
                    remainingSec: 0
                });
            });
            return results;
        } catch {
            return [];
        }
    }

    /** Cancela um comando em marcha (com prioridade CRÍTICA) a partir de qualquer aba */
    public static async cancelOutgoingByCoord(targetCoord?: string, villageId = GameData.villageId): Promise<boolean> {
        const list = await this.fetchCancelableOutgoings(villageId);
        const match = targetCoord
            ? (list.find(c => c.targetCoord === targetCoord) ?? list[list.length - 1])
            : list[list.length - 1];
        if (!match?.cancelHref) return false;
        try {
            await RequestQueue.enqueueCritical(`Cancelar comando ${match.targetCoord || match.id}`, async () => {
                const r = await fetch(match.cancelHref, { credentials: "same-origin" });
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.text();
            });
            return true;
        } catch {
            return false;
        }
    }
}
