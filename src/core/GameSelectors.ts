/**
 * Camada central de seletores DOM do Tribal Wars com fallbacks resilientes.
 * Evita índices fixos frágeis e isola mudanças de layout do jogo num único local.
 */
export const GameSelectors = {
    getServerTimeEl(): HTMLElement | null {
        return document.getElementById("serverTime");
    },

    getIncomingsBadgeEl(): HTMLElement | null {
        return document.getElementById("incomings_amount");
    },

    getConfirmSubmitBtn(): HTMLElement | null {
        return document.getElementById("troop_confirm_submit") ??
            document.querySelector<HTMLElement>("input.troop_confirm_go[type='submit']");
    },

    /** Extrai apenas HH:MM:SS da hora de chegada na página de confirmação (ignora sufixo :ms ou texto extra) */
    readArrivalClockHms(): string | null {
        const el = document.querySelector("#date_arrival .relative_time, .relative_time");
        const txt = el?.textContent ?? "";
        const m = txt.match(/(\d{1,2}:\d{2}:\d{2})/);
        if (!m) return null;
        const parts = m[1].split(":");
        return `${parts[0].padStart(2, "0")}:${parts[1]}:${parts[2]}`;
    },

    /** Lê a duração exata de marcha em segundos diretamente do atributo do TW */
    readMarchDurationSec(): number | null {
        const el = document.querySelector<HTMLElement>("#date_arrival span[data-duration], span[data-duration]");
        if (!el) return null;
        const val = Number(el.getAttribute("data-duration"));
        return Number.isFinite(val) && val > 0 ? val : null;
    },

    /** Encontra o índice real da coluna de muralha em #plunder_list sem depender de índice fixo */
    findPlunderWallColumnIndex(): number {
        const headerRow = document.querySelector("#plunder_list tr");
        if (!headerRow) return 6;
        const cells = Array.from(headerRow.querySelectorAll("th, td"));
        const idx = cells.findIndex(cell =>
            Boolean(cell.querySelector('img[src*="wall"]')) ||
            /muralha|wall/i.test(cell.textContent ?? "")
        );
        return idx >= 0 ? idx : 6;
    },

    /** Lê a fila de construção tanto no Edifício Principal (#buildqueue) como na Visão Geral (#overview_buildqueue) */
    readBuildQueue(): Array<{ name: string; remainingTime: string }> {
        const mainRows = Array.from(
            document.querySelectorAll<HTMLTableRowElement>("#buildqueue tr.sortable_row, #buildqueue tr.lit, #buildqueue tr[class*='buildorder_']")
        );
        if (mainRows.length > 0) {
            return mainRows
                .map(row => {
                    const cells = row.querySelectorAll("td");
                    const rawName = cells[0]?.textContent?.trim().replace(/\s+/g, " ") ?? "Edifício";
                    const time = row.querySelector("span.timer, .small")?.textContent?.trim() ??
                        cells[1]?.textContent?.trim() ?? "-";
                    return { name: rawName, remainingTime: time };
                })
                .filter(i => i.name.length > 0);
        }

        const overviewRows = Array.from(
            document.querySelectorAll<HTMLTableRowElement>("#overview_buildqueue tr.queueRow")
        );
        return overviewRows
            .map(row => {
                const cells = row.querySelectorAll("td");
                return {
                    name: cells[1]?.textContent?.split("\n")[0]?.trim() ?? "Edifício",
                    remainingTime: row.querySelector(".small, span.timer")?.textContent?.trim() ?? "-"
                };
            })
            .filter(item => item.name !== "Edifício" || item.remainingTime !== "-");
    },

    getTrainSubmitBtn(): HTMLInputElement | null {
        return document.querySelector<HTMLInputElement>(
            "#train_form input.btn-recruit[type='submit'], #train_form input[type='submit']"
        );
    },

    getMintCoinsBtn(): HTMLInputElement | null {
        return document.querySelector<HTMLInputElement>(
            "#coin_mint_btn, form[action*='action=coin'] input[type='submit'], input[value*='Cunhar'], input[value*='Mint']"
        );
    },

    getTargetInputOnPlace(): HTMLInputElement | null {
        return document.querySelector<HTMLInputElement>(
            "input.target-input-field, #place_target input[name='input'], input[name='input']"
        );
    },

    getIncomingRows(): HTMLTableRowElement[] {
        return Array.from(
            document.querySelectorAll<HTMLTableRowElement>(
                "#incomings_table tr.nowrap, #commands_incomings tr.command-row"
            )
        );
    }
};
