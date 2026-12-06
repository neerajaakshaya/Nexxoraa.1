'use strict';

window.NEXORA = window.NEXORA || {};

(function (NX) {
  function filterTransactions(transactions, opts) {
    const query = (opts.searchQuery || '').trim().toLowerCase();
    const status = opts.status || 'All';
    const plan = opts.plan || 'All';
    const dateFrom = opts.dateFrom || '';
    const dateTo = opts.dateTo || '';

    return transactions.filter((t) => {
      if (status !== 'All' && t.status !== status) return false;
      if (plan !== 'All' && t.plan !== plan) return false;
      if (dateFrom && t.date < dateFrom) return false;
      if (dateTo && t.date > dateTo) return false;
      if (query) {
        const hay = `${t.id} ${t.customer} ${t.customerEmail} ${t.plan} ${t.status} ${t.region}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function sortTransactions(list, field, dir) {
    const factor = dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (field === 'amount') {
        return (a.amount - b.amount) * factor;
      }
      const valA = String(a[field] || '').toLowerCase();
      const valB = String(b[field] || '').toLowerCase();
      if (valA < valB) return -1 * factor;
      if (valA > valB) return 1 * factor;
      return b.id.localeCompare(a.id);
    });
  }

  function paginateItems(items, page, pageSize) {
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const startIdx = (safePage - 1) * pageSize;
    const endIdx = Math.min(startIdx + pageSize, total);
    return {
      items: items.slice(startIdx, endIdx),
      page: safePage,
      pageSize,
      total,
      totalPages,
      startDisplay: total === 0 ? 0 : startIdx + 1,
      endDisplay: endIdx,
    };
  }

  function filterCustomers(customers, opts) {
    const query = (opts.searchQuery || '').trim().toLowerCase();
    const tier = opts.tier || 'All';
    return customers.filter((c) => {
      if (tier !== 'All' && c.plan !== tier) return false;
      if (query) {
        const hay = `${c.id} ${c.name} ${c.contactName} ${c.email} ${c.region} ${c.plan}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function filterReports(reports, opts) {
    const query = (opts.searchQuery || '').trim().toLowerCase();
    const category = opts.category || 'All';
    return reports.filter((r) => {
      if (category !== 'All' && r.category !== category) return false;
      if (query) {
        const hay = `${r.id} ${r.title} ${r.category} ${r.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  NX.filters = {
    filterTransactions,
    sortTransactions,
    paginateItems,
    filterCustomers,
    filterReports,
  };
})(window.NEXORA);
