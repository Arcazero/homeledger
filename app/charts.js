// HomeLedger charts: plain canvas bar and donut charts, no libraries.

function setup(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const height = heightCss;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, width, height };
}

function moneyShort(n) {
  if (n >= 1000) return '$' + (n / 1000).toFixed(1) + 'k';
  return '$' + Math.round(n);
}

export function drawBars(canvas, entries, opts = {}) {
  // entries: [{label, value, color}]
  const { ctx, width, height } = setup(canvas, opts.height || 220);
  const padL = 44, padB = 26, padT = 14, padR = 10;
  const max = Math.max(1, ...entries.map((e) => e.value));
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const slot = plotW / entries.length;
  const barW = Math.min(46, slot * 0.55);

  ctx.font = '11px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillStyle = '#5c6656';
  ctx.strokeStyle = '#e3ddcc';
  ctx.lineWidth = 1;
  // gridlines + y labels
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    const val = max * (1 - i / 4);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(width - padR, y); ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(moneyShort(val), padL - 6, y + 4);
  }
  // bars + x labels
  entries.forEach((e, i) => {
    const x = padL + slot * i + (slot - barW) / 2;
    const h = (e.value / max) * plotH;
    const y = padT + plotH - h;
    ctx.fillStyle = e.color || '#1d5c3f';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, h, [4, 4, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#22301f';
    ctx.textAlign = 'center';
    ctx.fillText(moneyShort(e.value), x + barW / 2, y - 5);
    ctx.fillStyle = '#5c6656';
    ctx.fillText(e.label, x + barW / 2, height - 8);
  });
}

export function drawDonut(canvas, entries, opts = {}) {
  // entries: [{label, value, color}]
  const { ctx, width, height } = setup(canvas, opts.height || 220);
  const cx = width / 2, cy = height / 2;
  const radius = Math.min(width, height) / 2 - 14;
  const inner = radius * 0.62;
  const total = entries.reduce((s, e) => s + e.value, 0) || 1;
  let angle = -Math.PI / 2;
  for (const e of entries) {
    const sweep = (e.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = e.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#22301f';
  ctx.font = '700 17px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.fillStyle = '#5c6656';
  ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('spent in ' + (opts.monthLabel || 'November'), cx, cy + 16);
}
