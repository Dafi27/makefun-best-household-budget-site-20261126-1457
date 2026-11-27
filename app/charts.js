// RumahKu — grafik SVG yang digambar tangan (tanpa pustaka, tanpa jaringan).
// donutChart: lingkaran pengeluaran per kategori.
// barChart: batang pengeluaran bulanan.
// pairedBars: pemasukan vs pengeluaran per bulan.

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

export function donutChart(parts, size = 220, thickness = 34) {
  const total = parts.reduce((s, p) => s + p.amount, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - thickness) / 2;
  let angle = 0;
  const arcs = parts.map((p) => {
    const frac = p.amount / total;
    const start = angle;
    angle += frac * 360;
    const end = angle;
    const [x1, y1] = polar(cx, cy, r, start);
    const [x2, y2] = polar(cx, cy, r, end);
    const large = end - start > 180 ? 1 : 0;
    const d = frac >= 0.999
      ? ''
      : `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    return { d, color: p.color, full: frac >= 0.999 };
  });
  const ring = arcs.map((a) => a.full
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${a.color}" stroke-width="${thickness}"/>`
    : `<path d="${a.d}" fill="none" stroke="${a.color}" stroke-width="${thickness}"/>`).join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Diagram lingkaran pengeluaran per kategori" class="chart-svg">${ring}
  <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">Total</text>
  <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-value">${'Rp' + (total / 1000000).toFixed(1).replace('.', ',') + ' jt'}</text></svg>`;
}

export function barChart(series, width = 640, height = 260) {
  const max = Math.max(...series.map((s) => s.value), 1);
  const padL = 46;
  const padB = 30;
  const padT = 14;
  const innerW = width - padL - 12;
  const innerH = height - padT - padB;
  const slot = innerW / series.length;
  const bw = Math.min(44, slot * 0.6);
  const bars = series.map((s, i) => {
    const h = (s.value / max) * innerH;
    const x = padL + i * slot + (slot - bw) / 2;
    const y = padT + innerH - h;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="4" fill="${s.color || '#2e9e6b'}"><title>${s.label}: Rp${s.value.toLocaleString('id-ID')}</title></rect>
    <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="bar-value">${(s.value / 1000000).toFixed(1).replace('.', ',')} jt</text>
    <text x="${(x + bw / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="bar-label">${s.label}</text>`;
  }).join('');
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - 12}" y2="${y.toFixed(1)}" class="grid-line"/>
    <text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="grid-label">${(max * f / 1000000).toFixed(0)} jt</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Diagram batang pengeluaran bulanan" class="chart-svg">${grid}${bars}</svg>`;
}

export function pairedBars(series, width = 640, height = 260) {
  const max = Math.max(...series.flatMap((s) => [s.income, s.expense]), 1);
  const padL = 46;
  const padB = 30;
  const padT = 14;
  const innerW = width - padL - 12;
  const innerH = height - padT - padB;
  const slot = innerW / series.length;
  const bw = Math.min(26, slot * 0.28);
  const bars = series.map((s, i) => {
    const x0 = padL + i * slot + slot / 2;
    const hI = (s.income / max) * innerH;
    const hE = (s.expense / max) * innerH;
    return `<rect x="${(x0 - bw - 3).toFixed(1)}" y="${(padT + innerH - hI).toFixed(1)}" width="${bw}" height="${hI.toFixed(1)}" rx="3" fill="#2e9e6b"><title>${s.label} pemasukan: Rp${s.income.toLocaleString('id-ID')}</title></rect>
    <rect x="${(x0 + 3).toFixed(1)}" y="${(padT + innerH - hE).toFixed(1)}" width="${bw}" height="${hE.toFixed(1)}" rx="3" fill="#d6456b"><title>${s.label} pengeluaran: Rp${s.expense.toLocaleString('id-ID')}</title></rect>
    <text x="${x0.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="bar-label">${s.label}</text>`;
  }).join('');
  const grid = [0.5, 1].map((f) => {
    const y = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - 12}" y2="${y.toFixed(1)}" class="grid-line"/>
    <text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="grid-label">${(max * f / 1000000).toFixed(0)} jt</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Pemasukan dan pengeluaran per bulan" class="chart-svg">${grid}${bars}</svg>
  <p class="legend"><span class="swatch" style="background:#2e9e6b"></span> Pemasukan &nbsp; <span class="swatch" style="background:#d6456b"></span> Pengeluaran</p>`;
}
