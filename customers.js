'use strict';

window.NEXORA = window.NEXORA || {};

(function (NX) {
  function render() {
    const { state, formatCurrency, escapeHtml, statusBadgeHtml } = NX.data;
    const filtered = NX.filters.filterCustomers(state.customers, {
      searchQuery: state.searchQuery,
      tier: state.customersView.tier,
    });

    const totalArr = filtered.reduce((acc, c) => acc + c.arr, 0);
    const totalSeats = filtered.reduce((acc, c) => acc + c.seats, 0);

    const summaryGrid = document.getElementById('cust-summary-grid');
    if (summaryGrid) {
      summaryGrid.innerHTML = `
        <article class="card kpi-card">
          <span class="kpi-label">Displayed Accounts</span>
          <p class="kpi-value">${filtered.length}</p>
        </article>
        <article class="card kpi-card">
          <span class="kpi-label">Contracted ARR</span>
          <p class="kpi-value">${formatCurrency(totalArr, 0)}</p>
        </article>
        <article class="card kpi-card">
          <span class="kpi-label">Provisioned Seats</span>
          <p class="kpi-value">${totalSeats.toLocaleString('en-US')}</p>
        </article>
      `;
    }

    const tbody = document.getElementById('cust-table-body');
    const emptyEl = document.getElementById('cust-empty-state');
    if (tbody && emptyEl) {
      if (filtered.length === 0) {
        tbody.innerHTML = '';
        emptyEl.hidden = false;
      } else {
        emptyEl.hidden = true;
        tbody.innerHTML = filtered
          .map(
            (cust) => `
            <tr data-cust-id="${escapeHtml(cust.id)}">
              <td>
                <div style="font-weight:500">${escapeHtml(cust.name)}</div>
                <div class="mono-muted">${escapeHtml(cust.region)}</div>
              </td>
              <td>
                <div>${escapeHtml(cust.contactName)}</div>
                <div class="mono-muted">${escapeHtml(cust.email)}</div>
              </td>
              <td class="section-sub">${escapeHtml(cust.plan)}</td>
              <td>${statusBadgeHtml(cust.health)}</td>
              <td class="text-right mono tabular-nums">${cust.seats}</td>
              <td class="text-right tabular-nums">${formatCurrency(cust.arr)}</td>
            </tr>
          `
          )
          .join('');
      }
    }
  }

  function openCustomerDetail(custId) {
    const { state, formatCurrency, escapeHtml, statusBadgeHtml } = NX.data;
    const cust = state.customers.find((c) => c.id === custId);
    if (!cust) return;

    document.getElementById('detail-cust-id').textContent = cust.id;
    document.getElementById('detail-cust-name').textContent = cust.name;
    document.getElementById('detail-cust-arr').textContent = formatCurrency(cust.arr);
    document.getElementById('detail-cust-health-wrap').innerHTML = statusBadgeHtml(cust.health);
    document.getElementById('detail-cust-meta').innerHTML = `
      <div class="meta-dl-row"><dt>Executive Sponsor</dt><dd><strong>${escapeHtml(cust.contactName)}</strong></dd></div>
      <div class="meta-dl-row"><dt>Email</dt><dd class="mono" style="color:var(--primary)">${escapeHtml(cust.email)}</dd></div>
      <div class="meta-dl-row"><dt>Subscription Plan</dt><dd>${escapeHtml(cust.plan)}</dd></div>
      <div class="meta-dl-row"><dt>Provisioned Seats</dt><dd class="mono tabular-nums">${cust.seats} seats</dd></div>
      <div class="meta-dl-row"><dt>Customer Since</dt><dd class="mono tabular-nums">${escapeHtml(cust.joinedDate)}</dd></div>
      <div class="meta-dl-row"><dt>Last Workspace Activity</dt><dd>${escapeHtml(cust.lastActive)}</dd></div>
    `;
    NX.app.openModal('customer-detail-modal');
  }

  function init() {
    const tierTabs = document.getElementById('cust-tier-tabs');
    const tbody = document.getElementById('cust-table-body');
    const addBtn = document.getElementById('cust-add-btn');
    const resetBtn = document.getElementById('cust-reset-btn');
    const form = document.getElementById('customer-form');

    if (tierTabs) {
      tierTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tier]');
        if (!btn) return;
        NX.data.state.customersView.tier = btn.getAttribute('data-tier');
        tierTabs.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        NX.data.state.customersView.tier = 'All';
        NX.data.state.searchQuery = '';
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) searchInput.value = '';
        if (tierTabs) {
          tierTabs.querySelectorAll('.seg-btn').forEach((b) => {
            b.classList.toggle('is-active', b.getAttribute('data-tier') === 'All');
          });
        }
        render();
      });
    }

    if (tbody) {
      tbody.addEventListener('click', (e) => {
        const row = e.target.closest('tr[data-cust-id]');
        if (row) openCustomerDetail(row.getAttribute('data-cust-id'));
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', () => NX.app.openModal('customer-form-modal'));
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const { state, persist, showToast } = NX.data;
        const name = document.getElementById('cust-form-name').value.trim();
        const contactName = document.getElementById('cust-form-contact').value.trim();
        const emailRaw = document.getElementById('cust-form-email').value.trim();
        const region = document.getElementById('cust-form-region').value;
        const plan = document.getElementById('cust-form-plan').value;
        const arr = Math.max(1000, Number(document.getElementById('cust-form-arr').value) || 12000);
        const seats = Math.max(1, Number(document.getElementById('cust-form-seats').value) || 10);

        if (!name || !contactName) return;

        const maxNum = state.customers.reduce((max, c) => {
          const n = parseInt(c.id.replace(/\D+/g, ''), 10);
          return Number.isNaN(n) ? max : Math.max(max, n);
        }, 408);

        state.customers.unshift({
          id: `CUS-${maxNum + 1}`,
          name,
          contactName,
          email: emailRaw || `contact@${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.com`,
          plan,
          arr,
          seats,
          region,
          health: 'Healthy',
          joinedDate: new Date().toISOString().slice(0, 10),
          lastActive: 'Just now',
        });

        persist();
        form.reset();
        document.getElementById('cust-form-arr').value = '36000';
        document.getElementById('cust-form-seats').value = '40';
        NX.app.closeModal('customer-form-modal');
        NX.app.refreshAll();
        showToast(`Added ${name} to Customer Accounts`);
      });
    }
  }

  NX.customers = {
    init,
    render,
  };
})(window.NEXORA);
