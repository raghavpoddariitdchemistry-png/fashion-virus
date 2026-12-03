// Fashion Virus — Interactive Custom SVG Analytics Graphics (Zero-Dependency)

function renderAdminCharts(state, timeframe = '30d') {
  renderSalesTrendChart(state, timeframe);
  renderCategoryDonutChart(state);
  renderLeadingProductsChart(state);
  renderChannelReachGraphic(state);
}

// 1. Interactive Area + Bar Sales & Orders Trend Chart
function renderSalesTrendChart(state, timeframe) {
  const container = document.getElementById('salesTrendChartWrap');
  if (!container) return;

  // Base historical series + live dynamic today bump from real user orders
  const extraOrders = Math.max(0, state.orders.length - DEFAULT_ORDERS.length);
  const extraRevenue = state.orders
    .slice(0, extraOrders)
    .reduce((sum, o) => sum + o.total, 0);

  const seriesMap = {
    '7d': [
      { label: 'Mon', revenue: 14200, orders: 6 },
      { label: 'Tue', revenue: 18600, orders: 8 },
      { label: 'Wed', revenue: 16900, orders: 7 },
      { label: 'Thu', revenue: 23400, orders: 10 },
      { label: 'Fri', revenue: 31200, orders: 14 },
      { label: 'Sat', revenue: 42800, orders: 19 },
      { label: 'Today', revenue: 38500 + extraRevenue, orders: 16 + extraOrders }
    ],
    '30d': [
      { label: 'Wk 1', revenue: 64000, orders: 28 },
      { label: 'Wk 2', revenue: 88500, orders: 39 },
      { label: 'Wk 3', revenue: 112000, orders: 48 },
      { label: 'Wk 4', revenue: 146800 + extraRevenue, orders: 64 + extraOrders }
    ],
    '6m': [
      { label: 'Jul', revenue: 95000, orders: 42 },
      { label: 'Aug', revenue: 138000, orders: 61 },
      { label: 'Sep', revenue: 184000, orders: 82 },
      { label: 'Oct', revenue: 262000, orders: 114 },
      { label: 'Nov', revenue: 348000, orders: 151 },
      { label: 'Dec', revenue: 411300 + extraRevenue, orders: 179 + extraOrders }
    ]
  };

  const data = seriesMap[timeframe] || seriesMap['30d'];
  const w = 720;
  const h = 250;
  const pad = { top: 24, right: 24, bottom: 36, left: 58 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const maxRev = Math.max(...data.map(d => d.revenue)) * 1.15;
  const maxOrd = Math.max(...data.map(d => d.orders)) * 1.25;

  const pts = data.map((d, i) => {
    const x = pad.left + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
    const y = pad.top + plotH - (d.revenue / maxRev) * plotH;
    const barH = (d.orders / maxOrd) * (plotH * 0.65);
    return { ...d, x, y, barH };
  });

  // Build smooth SVG path
  let linePath = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const xc = (pts[i].x + pts[i + 1].x) / 2;
    const yc = (pts[i].y + pts[i + 1].y) / 2;
    linePath += ` Q ${pts[i].x} ${pts[i].y}, ${xc} ${yc}`;
  }
  const last = pts[pts.length - 1];
  linePath += ` T ${last.x} ${last.y}`;

  const areaPath = `${linePath} L ${last.x} ${pad.top + plotH} L ${pts[0].x} ${pad.top + plotH} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map(ratio => {
    const gy = pad.top + plotH - ratio * plotH;
    const val = Math.round((maxRev * ratio) / 1000);
    return `
      <line x1="${pad.left}" y1="${gy}" x2="${w - pad.right}" y2="${gy}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4 4"/>
      <text x="${pad.left - 10}" y="${gy + 4}" text-anchor="end" fill="#9aa0ae" font-size="11" font-family="JetBrains Mono">₹${val}k</text>
    `;
  }).join('');

  const barsAndDots = pts.map((p, idx) => `
    <rect x="${p.x - 11}" y="${pad.top + plotH - p.barH}" width="22" height="${p.barH}" rx="4" fill="rgba(56,189,248,0.22)" />
    <text x="${p.x}" y="${h - 12}" text-anchor="middle" fill="#9aa0ae" font-size="11" font-weight="600">${p.label}</text>
    <circle class="chart-hit-dot" data-idx="${idx}" cx="${p.x}" cy="${p.y}" r="6" fill="#d4ff00" stroke="#0b0c10" stroke-width="2.5" style="cursor:pointer;" />
    <circle class="chart-hit-zone" data-idx="${idx}" cx="${p.x}" cy="${p.y}" r="22" fill="transparent" style="cursor:pointer;" />
  `).join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="250" style="overflow:visible;">
      <defs>
        <linearGradient id="fvAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d4ff00" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#d4ff00" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#fvAreaGrad)" />
      <path d="${linePath}" fill="none" stroke="#d4ff00" stroke-width="3" stroke-linecap="round" />
      ${barsAndDots}
    </svg>
    <div class="chart-tooltip" id="salesTrendTooltip" hidden></div>
  `;

  const tooltip = container.querySelector('#salesTrendTooltip');
  const showTip = (idx) => {
    const pt = pts[idx];
    if (!pt || !tooltip) return;
    tooltip.hidden = false;
    tooltip.innerHTML = `
      <strong style="color:#d4ff00;">${pt.label}</strong><br/>
      Revenue: <b>${formatINR(pt.revenue)}</b><br/>
      Orders: <b style="color:#38bdf8;">${pt.orders}</b>
    `;
    const leftPct = Math.min(82, Math.max(18, (pt.x / w) * 100));
    const topPx = Math.max(8, (pt.y / h) * 250 - 74);
    tooltip.style.left = leftPct + '%';
    tooltip.style.transform = 'translateX(-50%)';
    tooltip.style.top = topPx + 'px';
  };

  container.querySelectorAll('.chart-hit-zone, .chart-hit-dot').forEach(el => {
    const idx = Number(el.dataset.idx);
    el.addEventListener('mouseenter', () => showTip(idx));
    el.addEventListener('touchstart', () => showTip(idx), { passive: true });
    el.addEventListener('mouseleave', () => {
      if (tooltip) tooltip.hidden = true;
    });
  });
}

// 2. Category Sales Mix Donut Chart
function renderCategoryDonutChart(state) {
  const container = document.getElementById('categoryDonutWrap');
  if (!container) return;

  const palette = ['#d4ff00', '#38bdf8', '#ff5d73', '#a78bfa', '#34d399'];
  const catMap = {};
  state.products.forEach(p => {
    const rev = p.price * p.unitsSold;
    catMap[p.category] = (catMap[p.category] || 0) + rev;
  });

  const entries = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
  const totalRev = entries.reduce((s, [, v]) => s + v, 0) || 1;

  const r = 68;
  const cx = 90;
  const cy = 90;
  const circumference = 2 * Math.PI * r;
  let offset = 0;

  const segments = entries.map(([cat, rev], i) => {
    const frac = rev / totalRev;
    const dash = frac * circumference;
    const color = palette[i % palette.length];
    const seg = `
      <circle
        cx="${cx}" cy="${cy}" r="${r}"
        fill="none"
        stroke="${color}"
        stroke-width="24"
        stroke-dasharray="${dash} ${circumference - dash}"
        stroke-dashoffset="${-offset}"
        transform="rotate(-90 ${cx} ${cy})"
      />
    `;
    offset += dash;
    return { cat, rev, pct: Math.round(frac * 100), color, seg };
  });

  container.innerHTML = `
    <svg viewBox="0 0 180 180" width="180" height="180">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1e222d" stroke-width="24" />
      ${segments.map(s => s.seg).join('')}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="#f4f5f7" font-size="14" font-weight="800" font-family="JetBrains Mono">
        ${formatINR(Math.round(totalRev / 1000))}k
      </text>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="#9aa0ae" font-size="10">
        GROSS SALES
      </text>
    </svg>
    <div class="donut-legend">
      ${segments.map(s => `
        <div class="legend-item">
          <div class="legend-left">
            <span class="legend-swatch" style="background:${s.color};"></span>
            <span>${s.cat}</span>
          </div>
          <strong>${s.pct}% · ${formatINR(s.rev)}</strong>
        </div>
      `).join('')}
    </div>
  `;
}

// 3. Leading Products Ranked Bar Chart
function renderLeadingProductsChart(state) {
  const container = document.getElementById('leadingProductsChartWrap');
  if (!container) return;

  const sorted = [...state.products]
    .sort((a, b) => (b.unitsSold * b.price) - (a.unitsSold * a.price))
    .slice(0, 5);
  const topUnits = Math.max(...sorted.map(p => p.unitsSold), 1);

  container.innerHTML = sorted.map((p, idx) => {
    const pct = Math.round((p.unitsSold / topUnits) * 100);
    const rev = p.unitsSold * p.price;
    return `
      <div class="lb-row">
        <div class="lb-head">
          <span>${idx === 0 ? '🏆 ' : `#${idx + 1} `}${p.name}</span>
          <strong>${p.unitsSold} sold · ${formatINR(rev)}</strong>
        </div>
        <div class="lb-track">
          <div class="lb-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

// 4. Channel & Regional Reach Graphic
function renderChannelReachGraphic(state) {
  const container = document.getElementById('channelReachWrap');
  if (!container) return;

  const channels = {
    'Sector 18 Flagship': { orders: 0, rev: 0, color: '#d4ff00', desc: 'Walk-ins & In-Store Pickups (Noida)' },
    'Online NCR': { orders: 0, rev: 0, color: '#38bdf8', desc: 'Same-day Noida, Delhi & Gurugram' },
    'Pan-India Express': { orders: 0, rev: 0, color: '#a78bfa', desc: 'Mumbai, Bengaluru, Pune & 15+ cities' }
  };

  state.orders.forEach(o => {
    const key = channels[o.channel] ? o.channel : 'Online NCR';
    channels[key].orders += 1;
    channels[key].rev += o.total;
  });

  const totalOrders = Math.max(state.orders.length, 1);
  const entries = Object.entries(channels);

  container.innerHTML = `
    <div class="channel-stacked-bar">
      ${entries.map(([name, info]) => {
        const w = Math.max(8, Math.round((info.orders / totalOrders) * 100));
        return `<div title="${name}: ${info.orders} orders" style="width:${w}%;background:${info.color};"></div>`;
      }).join('')}
    </div>
    <div class="channel-cards">
      ${entries.map(([name, info]) => {
        const pct = Math.round((info.orders / totalOrders) * 100);
        return `
          <div class="channel-card" style="border-top:3px solid ${info.color};">
            <small>${name} (${pct}%)</small>
            <strong>${formatINR(info.rev)}</strong>
            <span>${info.orders} orders · ${info.desc}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}
