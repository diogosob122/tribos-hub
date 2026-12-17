import { AnalyticsSummary, TimeframeKey } from "../../analytics/MetricsCollector";
import { renderAreaLineChart, renderDonutChart } from "../../analytics/Charts";
import { escapeHtml } from "../escapeHtml";

export function renderAnalyticsView(summary: AnalyticsSummary | null, timeframe: TimeframeKey): string {
    const tfButtons = (["24h", "7d", "30d"] as TimeframeKey[])
        .map(tf => `
            <button type="button" class="th-chip ${timeframe === tf ? "is-active" : ""}"
                data-analytics-tf="${tf}">${tf === "24h" ? "Últimas 24h" : tf === "7d" ? "7 dias" : "30 dias"}</button>
        `)
        .join("");

    if (!summary) {
        return `
            <div class="th-panel">
                <div class="th-panel-title">Analytics & Estatísticas</div>
                <p class="th-muted">A carregar métricas históricas do IndexedDB...</p>
            </div>
        `;
    }

    const haulDonut = renderDonutChart([
        { label: "Saque cheio", value: summary.fullCount, color: "#22c55e" },
        { label: "Saque parcial", value: summary.partialCount, color: "#3b82f6" },
        { label: "Aldeia vazia", value: summary.emptyCount, color: "#f59e0b" },
        { label: "Perdas (vermelho)", value: summary.lossCount, color: "#ef4444" }
    ]);

    const villageBars = summary.villageEfficiency.length
        ? (() => {
            const maxVal = Math.max(1, ...summary.villageEfficiency.map(v => v.looted || v.attacks));
            return summary.villageEfficiency.map(v => {
                const metric = v.looted || v.attacks;
                const pct = Math.min(100, Math.round((metric / maxVal) * 100));
                return `
                    <div class="th-res-item">
                        <div class="th-res-head">
                            <span>${escapeHtml(v.name)}</span>
                            <span class="th-mono"><strong>${v.looted.toLocaleString()}</strong> rec · ${v.attacks} atq</span>
                        </div>
                        <div class="th-progress-track">
                            <div class="th-progress-fill" style="width:${pct}%;background:#3b82f6"></div>
                        </div>
                    </div>
                `;
            }).join("");
        })()
        : `<p class="th-muted">Sem atividade de farm por aldeia neste período.</p>`;

    const topBarbsRows = summary.topBarbs.length
        ? summary.topBarbs.map(b => `
            <tr>
                <td><strong>${escapeHtml(b.coord)}</strong></td>
                <td class="th-num th-mono">${b.totalLooted.toLocaleString()}</td>
                <td class="th-num">${b.totalAttacks}</td>
                <td class="th-num">${b.wallLevel !== null ? `Nv ${b.wallLevel}` : "—"}</td>
                <td class="th-num ${b.totalLosses > 0 ? "th-text-red" : "th-muted"}">${b.totalLosses}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="5" class="th-muted">Sem bárbaras catalogadas ainda. Usa o Assistente Clandestino ou lê relatórios.</td></tr>`;

    return `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div class="th-chips" style="margin:0">${tfButtons}</div>
            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-hub-action="refresh-analytics">Atualizar dados</button>
        </div>

        <div class="th-kpi-grid">
            <div class="th-kpi-card">
                <div>
                    <div class="th-kpi-val th-mono th-text-green">${summary.totalLooted.toLocaleString()}</div>
                    <div class="th-kpi-label">Recursos saqueados (${timeframe})</div>
                </div>
            </div>
            <div class="th-kpi-card">
                <div>
                    <div class="th-kpi-val th-mono">${summary.lootPerHour.toLocaleString()}/h</div>
                    <div class="th-kpi-label">Média saque/hora · ${summary.totalAttacks} envios</div>
                </div>
            </div>
            <div class="th-kpi-card">
                <div>
                    <div class="th-kpi-val th-mono th-text-blue">${summary.avgCapacityUsagePct}%</div>
                    <div class="th-kpi-label">Uso da capacidade de carga</div>
                </div>
            </div>
            <div class="th-kpi-card">
                <div>
                    <div class="th-kpi-val th-mono ${summary.totalUnitsLost > 0 ? "th-text-red" : ""}">${summary.totalUnitsLost}</div>
                    <div class="th-kpi-label">Tropas perdidas acumuladas</div>
                </div>
            </div>
        </div>

        <div class="th-analytics-grid">
            <div class="th-panel">
                <div class="th-panel-title">Recursos Saqueados (${timeframe})</div>
                ${renderAreaLineChart(summary.lootByBucket, "#22c55e")}
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Qualidade dos Saques (Cheios vs. Vazios vs. Perdas)</div>
                ${haulDonut}
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Crescimento da Conta — Pontos</div>
                ${renderAreaLineChart(summary.pointsSeries, "#3b82f6", "Snapshots recolhidos a cada 5 minutos.")}
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Produção Horária Total (Madeira + Argila + Ferro)</div>
                ${renderAreaLineChart(summary.prodSeries, "#f59e0b", "Snapshots de produção acumulam automaticamente.")}
            </div>
        </div>

        <div class="th-analytics-grid">
            <div class="th-panel">
                <div class="th-panel-title">Eficiência por Aldeia</div>
                ${villageBars}
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Bárbaras Mais Rentáveis</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr><th>Coord</th><th class="th-num">Saqueado</th><th class="th-num">Ataques</th><th class="th-num">Muralha</th><th class="th-num">Perdas</th></tr></thead>
                        <tbody>${topBarbsRows}</tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}
