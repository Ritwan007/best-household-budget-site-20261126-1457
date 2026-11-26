// Small inline SVG charts, drawn from the books with no library:
// a spending donut and a daily-spending bar chart for the month.
import { formatRupiah } from './store.js';

function polar(cx, cy, radius, angleDeg) {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

function donutSlice(cx, cy, rOuter, rInner, startAngle, endAngle, color) {
  const large = endAngle - startAngle > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOuter, startAngle);
  const [x2, y2] = polar(cx, cy, rOuter, endAngle);
  const [x3, y3] = polar(cx, cy, rInner, endAngle);
  const [x4, y4] = polar(cx, cy, rInner, startAngle);
  return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="${color}"><title>${color}</title></path>`;
}

export function spendingDonut(slices, total) {
  const cx = 110;
  const cy = 110;
  const size = 220;
  if (!slices.length || total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="No spending recorded yet"><circle cx="${cx}" cy="${cy}" r="80" fill="none" stroke="#efe8d8" stroke-width="34" /><text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#7a8579">No spending yet</text></svg>`;
  }
  let angle = 0;
  const paths = slices.map((s) => {
    const sweep = (s.amount / total) * 360;
    const path = donutSlice(cx, cy, 100, 66, angle, angle + sweep, s.color);
    angle += sweep;
    return path;
  }).join('');
  const label = formatRupiah(total);
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category, ${label} in total">${paths}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#7a8579">Spent in Nov</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="16" font-weight="700" fill="#1e3d2f">${label}</text></svg>`;
}

export function dailyBars(days, height = 180) {
  const width = 640;
  const barGap = 4;
  const barWidth = (width - days.length * barGap) / days.length;
  const max = Math.max(...days.map((d) => d.amount), 1);
  const chartHeight = height - 26;
  const bars = days.map((d, i) => {
    const h = Math.max(2, (d.amount / max) * chartHeight);
    const x = i * (barWidth + barGap);
    const y = chartHeight - h;
    const label = d.day % 5 === 0 || i === 0 ? `<text x="${(x + barWidth / 2).toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="11" fill="#7a8579">${d.day}</text>` : '';
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="#c05a2e"><title>${d.day} Nov — ${formatRupiah(d.amount)}</title></rect>${label}`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Daily spending bars for November">${bars}</svg>`;
}
