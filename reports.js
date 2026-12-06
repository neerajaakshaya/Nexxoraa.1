'use strict';

window.NEXORA = window.NEXORA || {};

(function (NX) {
  function render() {
    const { state, escapeHtml } = NX.data;
    const filtered = NX.filters.filterReports(state.reports, {
      searchQuery: state.searchQuery,
      category: state.reportsView.category,
    });

    const grid = document.getElementById('reports-grid');
    if (!grid) return;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="card empty-state" style="grid-column:1 / -1">
          <p class="empty-title">No reports match your filter</p>
          <p class="empty-sub">Select another report category or clear the search bar.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (r) => `
        <article class="card report-card">
          <div style="display:flex;flex-direction:column;gap:8px">
            <div class="report-meta-top">
              <span class="report-id">${escapeHtml(r.id)} · ${escapeHtml(r.category)}</span>
              <span class="mono-muted tabular-nums">${escapeHtml(r.size)}</span>
            </div>
            <h3 class="card-title">${escapeHtml(r.title)}</h3>
            <p class="section-sub">${escapeHtml(r.description)}</p>
          </div>
          <div class="report-footer">
            <span class="section-sub">${escapeHtml(r.cadence)} · Updated <span class="mono tabular-nums">${escapeHtml(r.lastGenerated)}</span></span>
            <button type="button" class="btn btn-secondary compact" data-download-report="${escapeHtml(r.id)}">
              <span class="material-symbols-outlined" aria-hidden="true">download</span>
              <span>CSV</span>
            </button>
          </div>
        </article>
      `
      )
      .join('');
  }

  function downloadReport(reportId) {
    const { state, downloadCsv, showToast } = NX.data;
    const report = state.reports.find((r) => r.id === reportId);
    if (!report) return;

    if (report.category === 'Cohort') {
      downloadCsv(
        `${report.id.toLowerCase()}.csv`,
        ['Account ID', 'Company', 'Plan', 'Region', 'Health', 'Seats', 'ARR'],
        state.customers.map((c) => [c.id, c.name, c.plan, c.region, c.health, c.seats, c.arr])
      );
    } else {
      downloadCsv(
        `${report.id.toLowerCase()}.csv`,
        ['Transaction ID', 'Customer', 'Plan', 'Channel', 'Status', 'Date', 'Region', 'Amount'],
        state.transactions.map((t) => [
          t.id,
          t.customer,
          t.plan,
          t.channel,
          t.status,
          t.date,
          t.region,
          t.amount.toFixed(2),
        ])
      );
    }
    showToast(`Downloaded ${report.title}`);
  }

  function init() {
    const catTabs = document.getElementById('reports-cat-tabs');
    const grid = document.getElementById('reports-grid');
    const builderForm = document.getElementById('report-builder-form');

    if (catTabs) {
      catTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-category]');
        if (!btn) return;
        NX.data.state.reportsView.category = btn.getAttribute('data-category');
        catTabs.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    }

    if (grid) {
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-download-report]');
        if (btn) downloadReport(btn.getAttribute('data-download-report'));
      });
    }

    if (builderForm) {
      builderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const { state, persist, showToast } = NX.data;
        const title = document.getElementById('report-custom-title').value.trim();
        const category = document.getElementById('report-custom-cat').value;
        if (!title) return;

        const rowCount = category === 'Cohort' ? state.customers.length : state.transactions.length;
        const newId = `RPT-2026-${String(state.reports.length + 13).padStart(2, '0')}`;
        state.reports.unshift({
          id: newId,
          title,
          category,
          cadence: 'On-Demand',
          lastGenerated: new Date().toISOString().slice(0, 10),
          size: `${Math.max(12, rowCount * 4)} KB`,
          rowsCount: rowCount,
          description: `Custom ${category.toLowerCase()} snapshot generated from live NEXORA workspace records.`,
        });
        persist();
        render();
        showToast(`Generated "${title}"`);
      });
    }
  }

  NX.reports = {
    init,
    render,
  };
})(window.NEXORA);
