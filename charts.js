'use strict';

window.NEXORA = window.NEXORA || {};

(function (NX) {
  function getThemeVar(name, fallback) {
    const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return val || fallback;
  }

  function renderOverviewTrajectorySvg(containerEl, points, defaultHeadlineText, onHoverUpdate) {
    if (!containerEl) return;
    if (!points || points.length === 0) {
      containerEl.innerHTML = '<p class="empty-sub">No trajectory points for selected filter.</p>';
      return;
    }

    const values = points.map((p) => p.revenue);
    const minVal = Math.min(...values) * 0.85;
    const maxVal = Math.max(...values) * 1.06;
    const span = maxVal - minVal || 1;
    const xStart = 10;
    const xEnd = 310;
    const yTop = 18;
    const yBottom = 116;

    const coords = points.map((p, idx) => {
      const x =
        points.length === 1
          ? 160
          : xStart + (idx / Math.max(points.length - 1, 1)) * (xEnd - xStart);
      const y = yBottom - ((p.revenue - minVal) / span) * (yBottom - yTop);
      return { x, y, ...p };
    });

    const linePath = coords.reduce((acc, pt, i, arr) => {
      if (i === 0) return `M${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = arr[i - 1];
      const cx = ((prev.x + pt.x) / 2).toFixed(1);
      return `${acc} C${cx} ${prev.y.toFixed(1)}, ${cx} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }, '');

    const areaPath =
      coords.length > 1
        ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)} 122 L${coords[0].x.toFixed(1)} 122 Z`
        : '';

    const gridStroke = getThemeVar('--outline-variant', '#C7C4D8');
    const lineColor = getThemeVar('--primary-container', '#4F46E5');
    const dotColor = getThemeVar('--primary', '#3525CD');

    const dotsMarkup = coords
      .map(
        (pt, idx) => `
        <g class="traj-point" data-idx="${idx}">
          <line class="traj-guide" x1="${pt.x.toFixed(1)}" y1="14" x2="${pt.x.toFixed(1)}" y2="122" stroke="${dotColor}" stroke-opacity="0" stroke-dasharray="2 2" />
          <circle class="traj-dot" cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="2.8" fill="${dotColor}" />
          <rect x="${(pt.x - 20).toFixed(1)}" y="0" width="40" height="136" fill="transparent" style="cursor:pointer" data-hover-idx="${idx}" />
        </g>`
      )
      .join('');

    containerEl.innerHTML = `
      <svg viewBox="0 0 320 138" role="img" aria-label="Revenue trajectory area chart">
        <defs>
          <linearGradient id="nexoraOverviewGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${lineColor}" stop-opacity="0.22"></stop>
            <stop offset="100%" stop-color="${lineColor}" stop-opacity="0"></stop>
          </linearGradient>
        </defs>
        <g stroke="${gridStroke}" stroke-dasharray="3 3" stroke-opacity="0.6">
          <line x1="0" y1="20" x2="320" y2="20"></line>
          <line x1="0" y1="65" x2="320" y2="65"></line>
          <line x1="0" y1="110" x2="320" y2="110"></line>
        </g>
        ${areaPath ? `<path d="${areaPath}" fill="url(#nexoraOverviewGrad)"></path>` : ''}
        <path d="${linePath}" fill="none" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round"></path>
        ${dotsMarkup}
      </svg>
    `;

    const svg = containerEl.querySelector('svg');
    if (!svg) return;

    const resetHover = () => {
      svg.querySelectorAll('.traj-guide').forEach((g) => g.setAttribute('stroke-opacity', '0'));
      svg.querySelectorAll('.traj-dot').forEach((d) => d.setAttribute('r', '2.8'));
      if (onHoverUpdate) onHoverUpdate(null, defaultHeadlineText);
    };

    svg.addEventListener('mouseleave', resetHover);
    svg.querySelectorAll('[data-hover-idx]').forEach((rect) => {
      rect.addEventListener('mouseenter', () => {
        const idx = Number(rect.getAttribute('data-hover-idx'));
        svg.querySelectorAll('.traj-guide').forEach((g, i) => {
          g.setAttribute('stroke-opacity', i === idx ? '0.45' : '0');
        });
        svg.querySelectorAll('.traj-dot').forEach((d, i) => {
          d.setAttribute('r', i === idx ? '4.8' : '2.8');
        });
        if (onHoverUpdate && coords[idx]) {
          onHoverUpdate(coords[idx], NX.data.formatCurrency(coords[idx].revenue, 0));
        }
      });
    });
  }

  function renderAnalyticsComparisonSvg(containerEl, series, onHover) {
    if (!containerEl) return;
    const allVals = series.flatMap((p) => [p.actual, p.target]);
    const min = Math.min(...allVals) * 0.85;
    const max = Math.max(...allVals) * 1.08;
    const span = max - min || 1;

    const coords = series.map((p, idx) => {
      const x = 24 + (idx / Math.max(series.length - 1, 1)) * 552;
      const yActual = 175 - ((p.actual - min) / span) * 145;
      const yTarget = 175 - ((p.target - min) / span) * 145;
      return { ...p, x, yActual, yTarget };
    });

    const actualPoly = coords.map((p) => `${p.x.toFixed(1)},${p.yActual.toFixed(1)}`).join(' ');
    const targetPoly = coords.map((p) => `${p.x.toFixed(1)},${p.yTarget.toFixed(1)}`).join(' ');

    const gridStroke = getThemeVar('--outline-variant', '#C7C4D8');
    const primary = getThemeVar('--primary', '#3525CD');
    const secondary = getThemeVar('--secondary', '#712AE2');
    const labelFill = getThemeVar('--on-surface-variant', '#464555');

    const pointsMarkup = coords
      .map(
        (pt, idx) => `
        <g>
          <text x="${pt.x.toFixed(1)}" y="198" text-anchor="middle" fill="${labelFill}" font-size="11" font-family="Source Code Pro, monospace">${NX.data.escapeHtml(pt.label)}</text>
          <circle class="cmp-dot-a" cx="${pt.x.toFixed(1)}" cy="${pt.yActual.toFixed(1)}" r="3.5" fill="${primary}" />
          <circle class="cmp-dot-t" cx="${pt.x.toFixed(1)}" cy="${pt.yTarget.toFixed(1)}" r="2.8" fill="${secondary}" />
          <rect x="${(pt.x - 28).toFixed(1)}" y="0" width="56" height="196" fill="transparent" style="cursor:pointer" data-cmp-idx="${idx}" />
        </g>`
      )
      .join('');

    containerEl.innerHTML = `
      <svg viewBox="0 0 600 205" role="img" aria-label="Actual vs Target revenue comparison chart">
        <g stroke="${gridStroke}" stroke-dasharray="3 3" stroke-opacity="0.55">
          <line x1="20" y1="30" x2="580" y2="30"></line>
          <line x1="20" y1="80" x2="580" y2="80"></line>
          <line x1="20" y1="130" x2="580" y2="130"></line>
          <line x1="20" y1="180" x2="580" y2="180"></line>
        </g>
        <polyline fill="none" stroke="${secondary}" stroke-width="2" stroke-dasharray="5 4" points="${targetPoly}"></polyline>
        <polyline fill="none" stroke="${primary}" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" points="${actualPoly}"></polyline>
        ${pointsMarkup}
      </svg>
    `;

    const svg = containerEl.querySelector('svg');
    if (!svg) return;
    svg.addEventListener('mouseleave', () => {
      svg.querySelectorAll('.cmp-dot-a').forEach((d) => d.setAttribute('r', '3.5'));
      if (onHover) onHover(null);
    });
    svg.querySelectorAll('[data-cmp-idx]').forEach((rect) => {
      rect.addEventListener('mouseenter', () => {
        const idx = Number(rect.getAttribute('data-cmp-idx'));
        svg.querySelectorAll('.cmp-dot-a').forEach((d, i) => d.setAttribute('r', i === idx ? '5.5' : '3.5'));
        if (onHover) onHover(coords[idx] || null);
      });
    });
  }

  function renderAnalyticsPlanCanvas(canvasEl, transactions) {
    if (!canvasEl || !canvasEl.getContext) return;
    const parentWidth = canvasEl.parentElement ? canvasEl.parentElement.clientWidth : 640;
    const width = Math.max(300, parentWidth);
    const height = 220;
    const dpr = window.devicePixelRatio || 1;

    canvasEl.width = width * dpr;
    canvasEl.height = height * dpr;
    canvasEl.style.width = `${width}px`;
    canvasEl.style.height = `${height}px`;

    const ctx = canvasEl.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const plans = [
      { name: 'Enterprise Annual', color: getThemeVar('--primary', '#3525CD') },
      { name: 'Growth Monthly', color: getThemeVar('--secondary', '#712AE2') },
      { name: 'Scale Usage', color: getThemeVar('--primary-container', '#4F46E5') },
    ];

    const totals = plans.map((p) => {
      const sum = transactions
        .filter((t) => t.plan === p.name && t.status !== 'Refunded' && t.status !== 'Failed')
        .reduce((acc, t) => acc + t.amount, 0);
      return { ...p, total: sum };
    });

    const maxVal = Math.max(...totals.map((t) => t.total), 1000) * 1.18;
    const gridColor = getThemeVar('--outline-variant', '#C7C4D8');
    const textColor = getThemeVar('--on-surface', '#0B1C30');
    const mutedColor = getThemeVar('--on-surface-variant', '#464555');

    const padLeft = 24;
    const padRight = 24;
    const padTop = 26;
    const padBottom = 36;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    // Horizontal grid lines
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    for (let i = 0; i <= 3; i++) {
      const y = padTop + (plotH / 3) * i;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const slotW = plotW / totals.length;
    const barW = Math.min(96, slotW * 0.45);

    totals.forEach((item, idx) => {
      const x = padLeft + slotW * idx + (slotW - barW) / 2;
      const barH = Math.max(4, (item.total / maxVal) * plotH);
      const y = padTop + plotH - barH;
      const radius = 6;

      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.moveTo(x, y + barH);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.lineTo(x + barW - radius, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + radius);
      ctx.lineTo(x + barW, y + barH);
      ctx.closePath();
      ctx.fill();

      // Value label
      ctx.fillStyle = textColor;
      ctx.font = '600 12px "Source Code Pro", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(NX.data.formatCurrency(item.total, 0), x + barW / 2, y - 8);

      // Plan label
      ctx.fillStyle = mutedColor;
      ctx.font = '500 12px "Instrument Sans", sans-serif';
      ctx.fillText(item.name, x + barW / 2, height - 12);
    });
  }

  NX.charts = {
    renderOverviewTrajectorySvg,
    renderAnalyticsComparisonSvg,
    renderAnalyticsPlanCanvas,
  };
})(window.NEXORA);
