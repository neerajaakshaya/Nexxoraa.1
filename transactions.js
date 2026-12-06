'use strict';

window.NEXORA = window.NEXORA || {};

(function (NX) {
  function getFilteredAndSorted() {
    const { state } = NX.data;
    const tv = state.transactionsView;
    const filtered = NX.filters.filterTransactions(state.transactions, {
      searchQuery: state.searchQuery,
      status: tv.status,
      plan: tv.plan,
      dateFrom: tv.dateFrom,
      dateTo: tv.dateTo,
    });
    return NX.filters.sortTransactions(filtered, tv.sortField, tv.sortDir);
  }

  function updateSortIndicators() {
    const { sortField, sortDir } = NX.data.state.transactionsView;
    document.querySelectorAll('#view-transactions .sort-btn').forEach((btn) => {
      const field = btn.getAttribute('data-sort');
      const ind = btn.querySelector('.sort-indicator');
      if (!ind) return;
      if (field === sortField) {
        ind.textContent = sortDir === 'asc' ? '↑' : '↓';
      } else {
        ind.textContent = '';
      }
    });
  }

  function render() {
    const { state, formatCurrency, escapeHtml, statusBadgeHtml } = NX.data;
    const tv = state.transactionsView;
    const sorted = getFilteredAndSorted();

    const settledVolume = sorted.reduce(
      (sum, t) => sum + (t.status !== 'Refunded' && t.status !== 'Failed' ? t.amount : 0),
      0
    );

    const summaryLine = document.getElementById('txn-summary-line');
    if (summaryLine) {
      summaryLine.innerHTML = `Settled volume: <strong class="mono tabular-nums">${formatCurrency(settledVolume)}</strong> across ${sorted.length} records`;
    }

    const paged = NX.filters.paginateItems(sorted, tv.page, tv.pageSize);
    tv.page = paged.page;

    const tbody = document.getElementById('txn-table-body');
    const emptyEl = document.getElementById('txn-empty-state');
    const pagBar = document.getElementById('txn-pagination-bar');

    if (tbody && emptyEl) {
      if (paged.total === 0) {
        tbody.innerHTML = '';
        emptyEl.hidden = false;
        if (pagBar) pagBar.hidden = true;
      } else {
        emptyEl.hidden = true;
        if (pagBar) pagBar.hidden = false;
        tbody.innerHTML = paged.items
          .map(
            (txn) => `
            <tr data-txn-id="${escapeHtml(txn.id)}">
              <td class="mono-muted">${escapeHtml(txn.id)}</td>
              <td>${escapeHtml(txn.customer)}</td>
              <td class="section-sub">${escapeHtml(txn.plan)}</td>
              <td class="mono-muted tabular-nums">${escapeHtml(txn.date)}</td>
              <td>${statusBadgeHtml(txn.status)}</td>
              <td class="text-right tabular-nums">${formatCurrency(txn.amount)}</td>
              <td class="text-right">
                <div class="row-actions">
                  <button type="button" class="row-action-btn" data-action="edit" data-id="${escapeHtml(txn.id)}" aria-label="Edit ${escapeHtml(txn.id)}" title="Edit transaction">
                    <span class="material-symbols-outlined" aria-hidden="true">edit</span>
                  </button>
                  <button type="button" class="row-action-btn is-delete" data-action="delete" data-id="${escapeHtml(txn.id)}" aria-label="Delete ${escapeHtml(txn.id)}" title="Delete transaction">
                    <span class="material-symbols-outlined" aria-hidden="true">delete</span>
                  </button>
                </div>
              </td>
            </tr>
          `
          )
          .join('');
      }
    }

    updateSortIndicators();
    renderPagination(paged);
  }

  function renderPagination(paged) {
    const summaryEl = document.getElementById('txn-page-summary');
    const buttonsEl = document.getElementById('txn-page-buttons');
    if (summaryEl) {
      summaryEl.textContent = `Showing ${paged.startDisplay}–${paged.endDisplay} of ${paged.total}`;
    }
    if (!buttonsEl) return;

    const btns = [];
    btns.push(
      `<button type="button" class="page-btn" data-page="${paged.page - 1}" ${paged.page <= 1 ? 'disabled' : ''}>Prev</button>`
    );
    for (let p = 1; p <= paged.totalPages; p++) {
      btns.push(
        `<button type="button" class="page-btn ${p === paged.page ? 'is-active' : ''}" data-page="${p}">${p}</button>`
      );
    }
    btns.push(
      `<button type="button" class="page-btn" data-page="${paged.page + 1}" ${paged.page >= paged.totalPages ? 'disabled' : ''}>Next</button>`
    );
    buttonsEl.innerHTML = btns.join('');
  }

  function openDetailModal(txnId) {
    const { state, formatCurrency, escapeHtml, statusBadgeHtml } = NX.data;
    const txn = state.transactions.find((t) => t.id === txnId);
    if (!txn) return;
    state.activeTxnId = txn.id;

    document.getElementById('detail-txn-id').textContent = txn.id;
    document.getElementById('detail-txn-customer').textContent = txn.customer;
    document.getElementById('detail-txn-amount').textContent = formatCurrency(txn.amount);
    document.getElementById('detail-txn-status-wrap').innerHTML = statusBadgeHtml(txn.status);

    document.getElementById('detail-txn-meta').innerHTML = `
      <div class="meta-dl-row"><dt>Plan Tier</dt><dd><strong>${escapeHtml(txn.plan)}</strong></dd></div>
      <div class="meta-dl-row"><dt>Acquisition Channel</dt><dd>${escapeHtml(txn.channel)}</dd></div>
      <div class="meta-dl-row"><dt>Billing Date</dt><dd class="mono tabular-nums">${escapeHtml(txn.date)}</dd></div>
      <div class="meta-dl-row"><dt>Payment Method</dt><dd>${escapeHtml(txn.paymentMethod)}</dd></div>
      <div class="meta-dl-row"><dt>Region</dt><dd>${escapeHtml(txn.region)}</dd></div>
      <div class="meta-dl-row"><dt>Billing Contact</dt><dd class="mono" style="color:var(--primary)">${escapeHtml(txn.customerEmail)}</dd></div>
    `;

    const notesWrap = document.getElementById('detail-txn-notes-wrap');
    const notesEl = document.getElementById('detail-txn-notes');
    if (txn.notes) {
      notesWrap.hidden = false;
      notesEl.textContent = txn.notes;
    } else {
      notesWrap.hidden = true;
    }

    const markPaidBtn = document.getElementById('detail-mark-paid-btn');
    const refundBtn = document.getElementById('detail-refund-btn');
    if (markPaidBtn) markPaidBtn.hidden = txn.status === 'Paid';
    if (refundBtn) refundBtn.hidden = txn.status !== 'Paid';

    NX.app.openModal('txn-detail-modal');
  }

  function openFormModal(editTxnId) {
    const { state } = NX.data;
    const heading = document.getElementById('txn-modal-heading');
    const idField = document.getElementById('txn-form-id');
    const customerField = document.getElementById('txn-form-customer');
    const emailField = document.getElementById('txn-form-email');
    const planField = document.getElementById('txn-form-plan');
    const channelField = document.getElementById('txn-form-channel');
    const amountField = document.getElementById('txn-form-amount');
    const statusField = document.getElementById('txn-form-status');
    const dateField = document.getElementById('txn-form-date');
    const regionField = document.getElementById('txn-form-region');
    const notesField = document.getElementById('txn-form-notes');

    if (editTxnId) {
      const txn = state.transactions.find((t) => t.id === editTxnId);
      if (!txn) return;
      heading.textContent = `Edit ${txn.id}`;
      idField.value = txn.id;
      customerField.value = txn.customer;
      emailField.value = txn.customerEmail;
      planField.value = txn.plan;
      channelField.value = txn.channel;
      amountField.value = String(txn.amount);
      statusField.value = txn.status;
      dateField.value = txn.date;
      regionField.value = txn.region;
      notesField.value = txn.notes || '';
    } else {
      heading.textContent = 'Record Invoice';
      idField.value = '';
      customerField.value = '';
      emailField.value = '';
      planField.value = 'Enterprise Annual';
      channelField.value = 'Direct Enterprise';
      amountField.value = '4500';
      statusField.value = 'Paid';
      dateField.value = new Date().toISOString().slice(0, 10);
      regionField.value = 'North America';
      notesField.value = '';
    }

    NX.app.openModal('txn-form-modal');
  }

  function openDeleteConfirm(txnId) {
    const txn = NX.data.state.transactions.find((t) => t.id === txnId);
    if (!txn) return;
    NX.data.state.pendingDeleteTxnId = txnId;
    const msg = document.getElementById('delete-modal-message');
    if (msg) {
      msg.textContent = `Permanently delete ${txn.id} (${txn.customer} — ${NX.data.formatCurrency(txn.amount)}) from the ledger?`;
    }
    NX.app.openModal('txn-delete-modal');
  }

  function resetFilters() {
    const tv = NX.data.state.transactionsView;
    tv.status = 'All';
    tv.plan = 'All';
    tv.dateFrom = '';
    tv.dateTo = '';
    tv.page = 1;
    NX.data.state.searchQuery = '';

    const searchInput = document.getElementById('global-search-input');
    const planSelect = document.getElementById('txn-plan-filter');
    const fromInput = document.getElementById('txn-date-from');
    const toInput = document.getElementById('txn-date-to');
    if (searchInput) searchInput.value = '';
    if (planSelect) planSelect.value = 'All';
    if (fromInput) fromInput.value = '';
    if (toInput) toInput.value = '';

    document.querySelectorAll('#txn-status-tabs .seg-btn').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-status') === 'All');
    });
    render();
  }

  function init() {
    const statusTabs = document.getElementById('txn-status-tabs');
    const planFilter = document.getElementById('txn-plan-filter');
    const dateFrom = document.getElementById('txn-date-from');
    const dateTo = document.getElementById('txn-date-to');
    const resetBtn = document.getElementById('txn-reset-filters-btn');
    const emptyResetBtn = document.getElementById('txn-empty-reset-btn');
    const exportBtn = document.getElementById('txn-export-btn');
    const addBtn = document.getElementById('txn-add-btn');
    const pageSizeSel = document.getElementById('txn-page-size');
    const pageButtons = document.getElementById('txn-page-buttons');
    const tbody = document.getElementById('txn-table-body');
    const txnForm = document.getElementById('txn-form');

    if (statusTabs) {
      statusTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-status]');
        if (!btn) return;
        NX.data.state.transactionsView.status = btn.getAttribute('data-status');
        NX.data.state.transactionsView.page = 1;
        statusTabs.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    }

    if (planFilter) {
      planFilter.addEventListener('change', (e) => {
        NX.data.state.transactionsView.plan = e.target.value;
        NX.data.state.transactionsView.page = 1;
        render();
      });
    }

    if (dateFrom) {
      dateFrom.addEventListener('change', (e) => {
        NX.data.state.transactionsView.dateFrom = e.target.value;
        NX.data.state.transactionsView.page = 1;
        render();
      });
    }

    if (dateTo) {
      dateTo.addEventListener('change', (e) => {
        NX.data.state.transactionsView.dateTo = e.target.value;
        NX.data.state.transactionsView.page = 1;
        render();
      });
    }

    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);

    document.querySelectorAll('#view-transactions .sort-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const field = btn.getAttribute('data-sort');
        const tv = NX.data.state.transactionsView;
        if (tv.sortField === field) {
          tv.sortDir = tv.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          tv.sortField = field;
          tv.sortDir = field === 'amount' || field === 'date' ? 'desc' : 'asc';
        }
        render();
      });
    });

    if (pageSizeSel) {
      pageSizeSel.addEventListener('change', (e) => {
        NX.data.state.transactionsView.pageSize = Number(e.target.value) || 6;
        NX.data.state.transactionsView.page = 1;
        render();
      });
    }

    if (pageButtons) {
      pageButtons.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-page]');
        if (!btn || btn.disabled) return;
        NX.data.state.transactionsView.page = Number(btn.getAttribute('data-page'));
        render();
      });
    }

    if (tbody) {
      tbody.addEventListener('click', (e) => {
        const actionBtn = e.target.closest('[data-action]');
        if (actionBtn) {
          e.stopPropagation();
          const action = actionBtn.getAttribute('data-action');
          const id = actionBtn.getAttribute('data-id');
          if (action === 'edit') openFormModal(id);
          if (action === 'delete') openDeleteConfirm(id);
          return;
        }
        const row = e.target.closest('tr[data-txn-id]');
        if (row) openDetailModal(row.getAttribute('data-txn-id'));
      });
    }

    if (addBtn) addBtn.addEventListener('click', () => openFormModal(null));

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const rows = getFilteredAndSorted();
        NX.data.downloadCsv(
          'nexora-transactions-ledger.csv',
          ['ID', 'Customer', 'Email', 'Plan', 'Channel', 'Status', 'Date', 'Region', 'Amount'],
          rows.map((t) => [
            t.id,
            t.customer,
            t.customerEmail,
            t.plan,
            t.channel,
            t.status,
            t.date,
            t.region,
            t.amount.toFixed(2),
          ])
        );
        NX.data.showToast(`Exported ${rows.length} transactions to CSV`);
      });
    }

    if (txnForm) {
      txnForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const { state, persist, showToast } = NX.data;
        const editId = document.getElementById('txn-form-id').value.trim();
        const customer = document.getElementById('txn-form-customer').value.trim();
        const emailRaw = document.getElementById('txn-form-email').value.trim();
        const plan = document.getElementById('txn-form-plan').value;
        const channel = document.getElementById('txn-form-channel').value;
        const amount = parseFloat(document.getElementById('txn-form-amount').value);
        const status = document.getElementById('txn-form-status').value;
        const date = document.getElementById('txn-form-date').value || new Date().toISOString().slice(0, 10);
        const region = document.getElementById('txn-form-region').value;
        const notes = document.getElementById('txn-form-notes').value.trim();

        if (!customer || Number.isNaN(amount) || amount <= 0) return;
        const customerEmail = emailRaw || `billing@${customer.toLowerCase().replace(/[^a-z0-9]+/g, '')}.com`;

        if (editId) {
          state.transactions = state.transactions.map((t) =>
            t.id === editId
              ? { ...t, customer, customerEmail, plan, channel, amount, status, date, region, notes }
              : t
          );
          showToast(`Updated transaction ${editId}`);
        } else {
          const maxNum = state.transactions.reduce((max, t) => {
            const n = parseInt(t.id.replace(/\D+/g, ''), 10);
            return Number.isNaN(n) ? max : Math.max(max, n);
          }, 9841);
          const newId = `TXN-${maxNum + 1}`;
          state.transactions.unshift({
            id: newId,
            customer,
            customerEmail,
            plan,
            channel,
            status,
            amount,
            date,
            paymentMethod: status === 'Pending' ? 'Net-30 Invoice' : 'ACH Wire •• 3920',
            region,
            notes: notes || 'Recorded via Transactions Ledger.',
          });
          showToast(`Recorded invoice ${newId} for ${customer}`);
        }

        persist();
        NX.app.closeModal('txn-form-modal');
        NX.app.refreshAll();
      });
    }

    // Detail drawer actions
    const markPaidBtn = document.getElementById('detail-mark-paid-btn');
    const refundBtn = document.getElementById('detail-refund-btn');
    const detailEditBtn = document.getElementById('detail-edit-btn');
    const detailDeleteBtn = document.getElementById('detail-delete-btn');
    const confirmDeleteBtn = document.getElementById('confirm-delete-txn-btn');

    const updateStatus = (nextStatus) => {
      const { state, persist, showToast } = NX.data;
      const id = state.activeTxnId;
      if (!id) return;
      state.transactions = state.transactions.map((t) =>
        t.id === id ? { ...t, status: nextStatus } : t
      );
      persist();
      openDetailModal(id);
      NX.app.refreshAll();
      showToast(`Updated ${id} status to ${nextStatus}`);
    };

    if (markPaidBtn) markPaidBtn.addEventListener('click', () => updateStatus('Paid'));
    if (refundBtn) refundBtn.addEventListener('click', () => updateStatus('Refunded'));
    if (detailEditBtn) {
      detailEditBtn.addEventListener('click', () => {
        const id = NX.data.state.activeTxnId;
        NX.app.closeModal('txn-detail-modal');
        openFormModal(id);
      });
    }
    if (detailDeleteBtn) {
      detailDeleteBtn.addEventListener('click', () => {
        const id = NX.data.state.activeTxnId;
        NX.app.closeModal('txn-detail-modal');
        openDeleteConfirm(id);
      });
    }
    if (confirmDeleteBtn) {
      confirmDeleteBtn.addEventListener('click', () => {
        const { state, persist, showToast } = NX.data;
        const id = state.pendingDeleteTxnId;
        if (!id) return;
        state.transactions = state.transactions.filter((t) => t.id !== id);
        state.pendingDeleteTxnId = null;
        persist();
        NX.app.closeModal('txn-delete-modal');
        NX.app.refreshAll();
        showToast(`Deleted transaction ${id}`);
      });
    }
  }

  NX.transactions = {
    init,
    render,
    openDetailModal,
    openFormModal,
  };
})(window.NEXORA);
