import { escapeHtml } from "../ui/escapeHtml";

/**
 * Gráficos SVG leves e responsivos (zero dependências externas) para o painel Analytics.
 */
export function renderAreaLineChart(
    points: Array<{ label: string; value: number }>,
    color = "#3b82f6",
    emptyLabel = "Sem dados suficientes ainda — o histórico acumula automaticamente."
): string {
    if (points.length === 0 || points.every(p => p.value === 0)) {
        return `<div class="th-chart-empty">${escapeHtml(emptyLabel)}</div>`;
    }

    const w = 440;
    const h = 150;
    const padX = 28;
    const padY = 18;
    const maxVal = Math.max(1, ...points.map(p => p.value));
    const minVal = Math.min(0, ...points.map(p => p.value));
    const span = Math.max(1, maxVal - minVal);
    const stepX = points.length > 1 ? (w - padX * 2) / (points.length - 1) : 0;

    const coords = points.map((p, i) => {
        const x = padX + i * stepX;
        const y = h - padY - ((p.value - minVal) / span) * (h - padY * 2);
        return { x, y, ...p };
    });

    const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L${coords[coords.length - 1].x.toFixed(1)},${(h - padY).toFixed(1)} L${coords[0].x.toFixed(1)},${(h - padY).toFixed(1)} Z`;

    const dots = coords
        .map(c => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="${color}"><title>${escapeHtml(c.label)}: ${c.value.toLocaleString()}</title></circle>`)
        .join("");

    const labels = coords
        .filter((_, i) => i === 0 || i === coords.length - 1 || i % Math.max(1, Math.floor(coords.length / 4)) === 0)
        .map(c => `<text x="${c.x.toFixed(1)}" y="${h - 3}" text-anchor="middle" fill="#64748b" font-size="9">${escapeHtml(c.label)}</text>`)
        .join("");

    return `
        <svg viewBox="0 0 ${w} ${h}" class="th-svg-chart" preserveAspectRatio="none">
            <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
            <line x1="${padX}" y1="${padY}" x2="${w - padX}" y2="${padY}" stroke="rgba(255,255,255,0.05)" stroke-dasharray="3,3" stroke-width="1" />
            <text x="${padX - 4}" y="${padY + 3}" text-anchor="end" fill="#64748b" font-size="9">${maxVal.toLocaleString()}</text>
            <path d="${areaD}" fill="${color}" fill-opacity="0.16" />
            <path d="${lineD}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
            ${dots}
            ${labels}
        </svg>
    `;
}

export function renderDonutChart(
    segments: Array<{ label: string; value: number; color: string }>
): string {
    const total = segments.reduce((acc, s) => acc + Math.max(0, s.value), 0);
    if (total <= 0) {
        return `<div class="th-chart-empty">Sem relatórios de saque classificados neste período.</div>`;
    }

    const r = 46;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const arcs = segments
        .filter(s => s.value > 0)
        .map(s => {
            const frac = s.value / total;
            const dash = frac * circ;
            const el = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${s.color}" stroke-width="14"
                stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}"
                stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 60 60)">
                <title>${escapeHtml(s.label)}: ${s.value} (${Math.round(frac * 100)}%)</title>
            </circle>`;
            offset += dash;
            return el;
        })
        .join("");

    const legend = segments
        .map(s => {
            const pct = Math.round((s.value / total) * 100);
            return `
                <div class="th-legend-row">
                    <span class="th-legend-dot" style="background:${s.color}"></span>
                    <span class="th-legend-name">${escapeHtml(s.label)}</span>
                    <strong class="th-mono">${s.value} (${pct}%)</strong>
                </div>
            `;
        })
        .join("");

    return `
        <div class="th-donut-wrap">
            <svg viewBox="0 0 120 120" class="th-donut-svg">
                <circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="14" />
                ${arcs}
                <text x="60" y="58" text-anchor="middle" fill="#f1f5f9" font-size="16" font-weight="800">${total}</text>
                <text x="60" y="72" text-anchor="middle" fill="#94a3b8" font-size="9">relatórios</text>
            </svg>
            <div class="th-donut-legend">${legend}</div>
        </div>
    `;
}
