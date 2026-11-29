// HomeLedger charts: hand-rolled canvas bar and ring charts. No libraries,
// no network — the numbers come from the household's own entries.

function prepareCanvas(canvas, cssHeight) {
  const scale = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 560;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(cssHeight * scale);
  canvas.style.height = cssHeight + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  return { ctx, width, height: cssHeight };
}

function shortMoney(n) {
  if (n >= 1000) return '$' + (n / 1000).toFixed(1) + 'k';
  return '$' + Math.round(n);
}

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

/** Vertical bars for a list of {label, value, color}. */
export function barChart(canvas, rows, options = {}) {
  const height = options.height || 220;
  const { ctx, width } = prepareCanvas(canvas, height);
  const top = 16;
  const bottom = 28;
  const left = 46;
  const right = 12;
  const plotHeight = height - top - bottom;
  const plotWidth = width - left - right;
  const biggest = Math.max(1, ...rows.map((row) => row.value));

  ctx.font = '11px ' + FONT;
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#e3ddcc';
  ctx.fillStyle = '#5c6656';
  for (let step = 0; step <= 4; step += 1) {
    const y = top + (plotHeight * step) / 4;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - right, y);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(shortMoney(biggest * (1 - step / 4)), left - 8, y + 4);
  }

  const slot = plotWidth / rows.length;
  const barWidth = Math.min(48, slot * 0.58);
  rows.forEach((row, index) => {
    const x = left + slot * index + (slot - barWidth) / 2;
    const barHeight = (row.value / biggest) * plotHeight;
    const y = top + plotHeight - barHeight;
    ctx.fillStyle = row.color || '#1d5c3f';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, barWidth, barHeight, [5, 5, 0, 0]);
    } else {
      ctx.rect(x, y, barWidth, barHeight);
    }
    ctx.fill();
    ctx.fillStyle = '#22301f';
    ctx.textAlign = 'center';
    ctx.fillText(shortMoney(row.value), x + barWidth / 2, y - 6);
    ctx.fillStyle = '#5c6656';
    ctx.fillText(row.label, x + barWidth / 2, height - 9);
  });
}

/** A ring (donut) chart for a list of {label, value, color}. */
export function ringChart(canvas, rows, options = {}) {
  const height = options.height || 220;
  const { ctx, width } = prepareCanvas(canvas, height);
  const centerX = width / 2;
  const centerY = height / 2;
  const outer = Math.min(width, height) / 2 - 16;
  const hole = outer * 0.6;
  const total = rows.reduce((sum, row) => sum + row.value, 0) || 1;

  let start = -Math.PI / 2;
  for (const row of rows) {
    const sweep = (row.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, outer, start, start + sweep);
    ctx.closePath();
    ctx.fillStyle = row.color;
    ctx.fill();
    start += sweep;
  }

  ctx.beginPath();
  ctx.arc(centerX, centerY, hole, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#22301f';
  ctx.font = '700 18px ' + FONT;
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), centerX, centerY - 2);
  ctx.fillStyle = '#5c6656';
  ctx.font = '12px ' + FONT;
  ctx.fillText('spent in ' + (options.month || 'November'), centerX, centerY + 17);
}
