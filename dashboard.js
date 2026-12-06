'use strict';

window.NEXORA = window.NEXORA || {};

(function (NX) {
  const CHANNEL_METRICS = {
    All: { nrr: '118.4%', conversion: '4.62%', mrr: '$107,076', churn: '1.14%', share: 1 },
    'Direct Enterprise': { nrr: '126.2%', conversion: '18.40%', mrr: '$62,104', churn: '0.45%', share: 0.58 },
    'Self-Serve Web': { nrr: '111.8%', conversion: '3.95%', mrr: '$29,981', churn: '1.82%', share: 0.28 },
    'Partner API': { nrr: '114.5%', conversion: '9.10%', mrr: '$14,991', churn: '0.96%', share: 0.14 },
  };

  const REGIONAL_BREAKDOWN = [
    { region: 'North America', share: 48, revenue: 616762, growth: '+16.4%' },
    { region: 'Europe', share: 29, revenue: 372627, growth: '+14.1%' },
    { region: 'Asia-Pacific', share: 16, revenue: 205587, growth: '+19.8%' },
    { region: 'Latin America', share: 7, revenue: 89944, growth: '+8.2%' },
  ];

  function renderSparkline(type, positive) {
    const colorVar =
      type === 'primary'
        ? 'var(--primary)'
        : type === 'secondary'
        ? 'var(--secondary)'
        : type === 'success'
        ? 'var(--success)'
        : positive
        ? 'var(--success)'
        : 'var(--error)';

    const paths = {
      revenue: { d: 'M2 21L13 17L24 18L35 11L46 13L56 7L62 3', cy: 3 },
      orders: { d: 'M2 20L13 22L24 16L35 15L46 10L56 8L62 4', cy: 4 },
      customers: { d: 'M2 22L13 18L24 17L35 13L46 10L56 7L62 3', cy: 3 },
      aovUp: { d: 'M2 19L13 17L24 14L35 12L46 9L56 6L62 4', cy: 4 },
      aovDown: { d: 'M2 7L13 9L24 6L35 12L46 15L56 17L62 19', cy: 19 },
    };
    const key = type === 'aov' ? (positive ? 'aovUp' : 'aovDown') : type;
    const shape = paths[key] || paths.revenue;

    return `
      <svg width="64" height="26" viewBox="0 0 64 26" fill="none" aria-hidden="true" style="color:${colorVar};flex-shrink:0">
        <path d="${shape.d}" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>
        <circle cx="62" cy="${shape.cy}" r="2.5" fill="currentColor"></circle>
      </svg>
    `;
  }

  function renderOverview() {
    const { state, computeDynamicOverviewMetrics, formatCurrency, escapeHtml, statusBadgeHtml } = NX.data;
    const metrics = computeDynamicOverviewMetrics();

    const kpiGrid = document.getElementById('overview-kpi-grid');
    if (kpiGrid) {
      const cards = [
        {
          label: 'Total Revenue',
          icon: 'payments',
          secondary: false,
          value: metrics.revenueFormatted,
          delta: metrics.revenueDelta,
          positive: metrics.revenuePositive,
          spark: renderSparkline('primary', true),
        },
        {
          label: 'Total Orders',
          icon: 'shopping_bag',
          secondary: true,
          value: metrics.ordersFormatted,
          delta: metrics.ordersDelta,
          positive: metrics.ordersPositive,
          spark: renderSparkline('secondary', true),
        },
        {
          label: 'Total Customers',
          icon: 'group_add',
          secondary: false,
          value: metrics.customersFormatted,
          delta: metrics.customersDelta,
          positive: metrics.customersPositive,
          spark: renderSparkline('success', true),
        },
        {
          label: 'Average Order Value',
          icon: 'analytics',
          secondary: true,
          value: metrics.aovFormatted,
          delta: metrics.aovDelta,
          positive: metrics.aovPositive,
          spark: renderSparkline('aov', metrics.aovPositive),
        },
      ];

      kpiGrid.innerHTML = cards
        .map(
          (c) => `
          <article class="card kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">${escapeHtml(c.label)}</span>
              <span class="kpi-icon-box ${c.secondary ? 'is-secondary' : ''}">
                <span class="material-symbols-outlined" aria-hidden="true">${c.icon}</span>
              </span>
            </div>
            <div class="kpi-middle">
              <p class="kpi-value">${escapeHtml(c.value)}</p>
              ${c.spark}
            </div>
            <div class="kpi-bottom">
              <span class="delta-pill ${c.positive ? 'is-up' : 'is-down'}">
                <span class="material-symbols-outlined" aria-hidden="true">${c.positive ? 'arrow_upward' : 'arrow_downward'}</span>
                <span>${escapeHtml(c.delta)}</span>
              </span>
              <span class="section-sub">vs prior period</span>
            </div>
          </article>
        `
        )
        .join('');
    }

    const headlineEl = document.getElementById('overview-chart-headline');
    const hoverLabelEl = document.getElementById('overview-chart-hover-label');
    const badgeEl = document.getElementById('overview-chart-badge');
    if (headlineEl) headlineEl.textContent = metrics.revenueFormatted;
    if (hoverLabelEl) hoverLabelEl.textContent = '';
    if (badgeEl) badgeEl.textContent = metrics.badgeLabel;

    NX.charts.renderOverviewTrajectorySvg(
      document.getElementById('overview-trajectory-chart'),
      metrics.trajectoryPoints,
      metrics.revenueFormatted,
      (point, formattedVal) => {
        if (headlineEl) headlineEl.textContent = formattedVal;
        if (hoverLabelEl) hoverLabelEl.textContent = point ? point.label : '';
      }
    );

    const mixWrap = document.getElementById('overview-plan-mix');
    if (mixWrap) {
      mixWrap.innerHTML = metrics.planMix
        .map(
          (tier) => `
          <div class="mix-item">
            <div class="mix-row">
              <span class="mix-name">${escapeHtml(tier.name)}</span>
              <div class="mix-values">
                <span class="mono-muted tabular-nums">${escapeHtml(tier.revenue)}</span>
                <span class="mix-percent tabular-nums">${tier.percent}%</span>
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${tier.colorClass}" style="width:${tier.percent}%"></div>
            </div>
          </div>
        `
        )
        .join('');
    }

    // Recent transactions (filtered by search + category + custom dates if active)
    const recentFiltered = NX.filters.filterTransactions(state.transactions, {
      searchQuery: state.searchQuery,
      plan: state.overview.category,
      dateFrom: state.overview.range === 'custom' ? state.overview.customStart : '',
      dateTo: state.overview.range === 'custom' ? state.overview.customEnd : '',
    });
    const recentRows = recentFiltered.slice(0, 5);
    const tbody = document.getElementById('overview-recent-tbody');
    const emptyEl = document.getElementById('overview-recent-empty');
    if (tbody && emptyEl) {
      if (recentRows.length === 0) {
        tbody.innerHTML = '';
        emptyEl.hidden = false;
      } else {
        emptyEl.hidden = true;
        tbody.innerHTML = recentRows
          .map(
            (txn) => `
            <tr data-txn-id="${escapeHtml(txn.id)}">
              <td class="mono-muted">${escapeHtml(txn.id)}</td>
              <td>${escapeHtml(txn.customer)}</td>
              <td class="section-sub">${escapeHtml(txn.plan)}</td>
              <td>${statusBadgeHtml(txn.status)}</td>
              <td class="text-right tabular-nums">${formatCurrency(txn.amount)}</td>
            </tr>
          `
          )
          .join('');
      }
    }
  }

  function renderAnalytics() {
    const { state, PERIOD_BASELINES, formatCurrency, escapeHtml } = NX.data;
    const { range, channel } = state.analytics;
    const base = PERIOD_BASELINES[range] || PERIOD_BASELINES['30d'];
    const ch = CHANNEL_METRICS[channel] || CHANNEL_METRICS.All;

    const kpiGrid = document.getElementById('analytics-kpi-grid');
    if (kpiGrid) {
      const items = [
        { label: 'Net Revenue Retention', value: ch.nrr, sub: 'Expansion outpaces contraction', accent: 'var(--success)' },
        { label: 'Lead-to-Paid Conversion', value: ch.conversion, sub: 'Qualified funnel efficiency', accent: 'var(--on-surface-variant)' },
        { label: 'Active Monthly Run Rate', value: ch.mrr, sub: 'Contracted recurring base', accent: 'var(--primary)' },
        { label: 'Logo Churn Rate', value: ch.churn, sub: '30-day rolling average', accent: 'var(--on-surface-variant)' },
      ];
      kpiGrid.innerHTML = items
        .map(
          (i) => `
          <article class="card kpi-card">
            <span class="kpi-label">${escapeHtml(i.label)}</span>
            <p class="kpi-value">${escapeHtml(i.value)}</p>
            <span class="section-sub" style="color:${i.accent}">${escapeHtml(i.sub)}</span>
          </article>
        `
        )
        .join('');
    }

    const chartSub = document.getElementById('analytics-chart-sub');
    if (chartSub) {
      chartSub.textContent = `${channel === 'All' ? 'All acquisition channels' : channel} · ${base.badgeLabel}`;
    }

    const series = base.trajectoryPoints.map((pt) => ({
      label: pt.label,
      actual: Math.round(pt.revenue * ch.share),
      target: Math.round(pt.target * ch.share),
    }));

    const hoverBar = document.getElementById('analytics-hover-bar');
    const hoverLabel = document.getElementById('analytics-hover-label');
    const hoverActual = document.getElementById('analytics-hover-actual');
    const hoverTarget = document.getElementById('analytics-hover-target');

    NX.charts.renderAnalyticsComparisonSvg(
      document.getElementById('analytics-comparison-chart'),
      series,
      (point) => {
        if (!hoverBar) return;
        if (!point) {
          hoverBar.hidden = true;
          return;
        }
        hoverBar.hidden = false;
        if (hoverLabel) hoverLabel.textContent = point.label;
        if (hoverActual) hoverActual.textContent = `Actual: ${formatCurrency(point.actual, 0)}`;
        if (hoverTarget) hoverTarget.textContent = `Target: ${formatCurrency(point.target, 0)}`;
      }
    );

    const regWrap = document.getElementById('analytics-regional-list');
    if (regWrap) {
      regWrap.innerHTML = REGIONAL_BREAKDOWN.map(
        (r) => `
        <div class="mix-item">
          <div class="mix-row">
            <span class="mix-name">${escapeHtml(r.region)}</span>
            <div class="mix-values tabular-nums">
              <span class="mono-muted" style="color:var(--success)">${escapeHtml(r.growth)}</span>
              <span class="mix-percent">${r.share}%</span>
            </div>
          </div>
          <div class="progress-track">
            <div class="progress-fill primary" style="width:${r.share}%"></div>
          </div>
          <span class="mono-muted tabular-nums">${formatCurrency(Math.round(r.revenue * ch.share), 0)}</span>
        </div>
      `
      ).join('');
    }

    NX.charts.renderAnalyticsPlanCanvas(
      document.getElementById('analytics-plan-canvas'),
      state.transactions
    );
  }

  function init() {
    const rangeSel = document.getElementById('overview-date-range');
    const catSel = document.getElementById('overview-category-filter');
    const customBar = document.getElementById('overview-custom-dates');
    const startInput = document.getElementById('overview-start-date');
    const endInput = document.getElementById('overview-end-date');
    const applyDatesBtn = document.getElementById('overview-apply-dates-btn');
    const exportBtn = document.getElementById('overview-export-btn');
    const recentTbody = document.getElementById('overview-recent-tbody');

    if (startInput) startInput.value = NX.data.state.overview.customStart;
    if (endInput) endInput.value = NX.data.state.overview.customEnd;

    if (rangeSel) {
      rangeSel.addEventListener('change', (e) => {
        NX.data.state.overview.range = e.target.value;
        if (customBar) customBar.hidden = e.target.value !== 'custom';
        renderOverview();
      });
    }

    if (catSel) {
      catSel.addEventListener('change', (e) => {
        NX.data.state.overview.category = e.target.value;
        renderOverview();
      });
    }

    if (applyDatesBtn) {
      applyDatesBtn.addEventListener('click', () => {
        NX.data.state.overview.customStart = startInput ? startInput.value : '';
        NX.data.state.overview.customEnd = endInput ? endInput.value : '';
        renderOverview();
        NX.data.showToast('Custom date range applied');
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const { state, downloadCsv, showToast } = NX.data;
        const rows = NX.filters.filterTransactions(state.transactions, {
          searchQuery: state.searchQuery,
          plan: state.overview.category,
        });
        downloadCsv(
          `nexora-overview-${state.overview.range}.csv`,
          ['ID', 'Customer', 'Plan', 'Channel', 'Status', 'Date', 'Region', 'Amount'],
          rows.map((t) => [t.id, t.customer, t.plan, t.channel, t.status, t.date, t.region, t.amount.toFixed(2)])
        );
        showToast(`Exported ${rows.length} overview records to CSV`);
      });
    }

    if (recentTbody) {
      recentTbody.addEventListener('click', (e) => {
        const row = e.target.closest('tr[data-txn-id]');
        if (!row) return;
        NX.transactions.openDetailModal(row.getAttribute('data-txn-id'));
      });
    }

    // Analytics listeners
    const channelTabs = document.getElementById('analytics-channel-tabs');
    const analyticsRange = document.getElementById('analytics-date-range');
    if (channelTabs) {
      channelTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-channel]');
        if (!btn) return;
        NX.data.state.analytics.channel = btn.getAttribute('data-channel');
        channelTabs.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderAnalytics();
      });
    }
    if (analyticsRange) {
      analyticsRange.addEventListener('change', (e) => {
        NX.data.state.analytics.range = e.target.value;
        renderAnalytics();
      });
    }
  }

  NX.dashboard = {
    init,
    renderOverview,
    renderAnalytics,
  };
})(window.NEXORA);
