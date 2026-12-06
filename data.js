'use strict';

window.NEXORA = window.NEXORA || {};

(function (NX) {
  const STORAGE_KEYS = {
    theme: 'nexora_vanilla_theme',
    settings: 'nexora_vanilla_settings',
    transactions: 'nexora_vanilla_transactions',
    customers: 'nexora_vanilla_customers',
    reports: 'nexora_vanilla_reports',
    notifications: 'nexora_vanilla_notifications',
  };

  const INITIAL_TRANSACTIONS = [
    {
      id: 'TXN-9841',
      customer: 'Vanguard Systems',
      customerEmail: 'billing@vanguardsystems.io',
      plan: 'Enterprise Annual',
      channel: 'Direct Enterprise',
      status: 'Paid',
      amount: 12400.0,
      date: '2026-12-05',
      paymentMethod: 'ACH Wire •• 4419',
      region: 'North America',
      notes: 'Annual renewal with 45 additional telemetry seats.',
    },
    {
      id: 'TXN-9840',
      customer: 'Northstar Labs',
      customerEmail: 'ap@northstarlabs.ai',
      plan: 'Growth Monthly',
      channel: 'Self-Serve Web',
      status: 'Paid',
      amount: 2480.0,
      date: '2026-12-05',
      paymentMethod: 'Visa Corporate •• 8821',
      region: 'North America',
      notes: 'Monthly recurring cycle.',
    },
    {
      id: 'TXN-9839',
      customer: 'Acme Cloud Corp',
      customerEmail: 'finance@acmecloud.com',
      plan: 'Scale Usage',
      channel: 'Partner API',
      status: 'Pending',
      amount: 4280.0,
      date: '2026-12-04',
      paymentMethod: 'Net-15 Invoice',
      region: 'Europe',
      notes: 'Awaiting SEPA clearing confirmation.',
    },
    {
      id: 'TXN-9838',
      customer: 'Helios Robotics',
      customerEmail: 'accounts@heliosrobotics.de',
      plan: 'Enterprise Annual',
      channel: 'Direct Enterprise',
      status: 'Paid',
      amount: 18900.0,
      date: '2026-12-04',
      paymentMethod: 'SEPA Transfer •• 9104',
      region: 'Europe',
      notes: 'Multi-region workspace expansion.',
    },
    {
      id: 'TXN-9837',
      customer: 'Kestrel Analytics',
      customerEmail: 'ops@kestrelanalytics.co',
      plan: 'Growth Monthly',
      channel: 'Self-Serve Web',
      status: 'Paid',
      amount: 1960.0,
      date: '2026-12-03',
      paymentMethod: 'Mastercard •• 3108',
      region: 'Asia-Pacific',
      notes: '',
    },
    {
      id: 'TXN-9836',
      customer: 'Meridian Freight',
      customerEmail: 'billing@meridianfreight.net',
      plan: 'Scale Usage',
      channel: 'Partner API',
      status: 'Failed',
      amount: 3150.0,
      date: '2026-12-03',
      paymentMethod: 'Amex •• 1004',
      region: 'North America',
      notes: 'Card expired; automated dunning email dispatched.',
    },
    {
      id: 'TXN-9835',
      customer: 'Solstice Bio',
      customerEmail: 'treasury@solsticebio.org',
      plan: 'Enterprise Annual',
      channel: 'Direct Enterprise',
      status: 'Paid',
      amount: 24500.0,
      date: '2026-12-02',
      paymentMethod: 'ACH Wire •• 7732',
      region: 'North America',
      notes: 'Enterprise clinical analytics bundle.',
    },
    {
      id: 'TXN-9834',
      customer: 'Aether Retail Group',
      customerEmail: 'pay@aetherretail.jp',
      plan: 'Growth Monthly',
      channel: 'Self-Serve Web',
      status: 'Refunded',
      amount: 1240.0,
      date: '2026-12-01',
      paymentMethod: 'Visa •• 5590',
      region: 'Asia-Pacific',
      notes: 'Prorated credit issued upon plan consolidation.',
    },
    {
      id: 'TXN-9833',
      customer: 'Cobalt Mobility',
      customerEmail: 'finance@cobaltmobility.eu',
      plan: 'Scale Usage',
      channel: 'Partner API',
      status: 'Paid',
      amount: 6420.0,
      date: '2026-11-30',
      paymentMethod: 'SEPA Transfer •• 2241',
      region: 'Europe',
      notes: '',
    },
    {
      id: 'TXN-9832',
      customer: 'Veridian Energy',
      customerEmail: 'ap@veridianenergy.com',
      plan: 'Enterprise Annual',
      channel: 'Direct Enterprise',
      status: 'Pending',
      amount: 15800.0,
      date: '2026-11-29',
      paymentMethod: 'Net-30 Invoice',
      region: 'Latin America',
      notes: 'Purchase order PO-2026-884 verified.',
    },
    {
      id: 'TXN-9831',
      customer: 'Stratos Logistics',
      customerEmail: 'billing@stratoslogistics.io',
      plan: 'Growth Monthly',
      channel: 'Self-Serve Web',
      status: 'Paid',
      amount: 3420.0,
      date: '2026-11-24',
      paymentMethod: 'Visa Corporate •• 6721',
      region: 'North America',
      notes: '',
    },
    {
      id: 'TXN-9830',
      customer: 'Borealis Health',
      customerEmail: 'ap@borealishealth.ca',
      plan: 'Enterprise Annual',
      channel: 'Direct Enterprise',
      status: 'Paid',
      amount: 21400.0,
      date: '2026-11-19',
      paymentMethod: 'ACH Wire •• 1185',
      region: 'North America',
      notes: 'HIPAA compliant deployment tier.',
    },
    {
      id: 'TXN-9829',
      customer: 'Orbital Compute',
      customerEmail: 'accounts@orbitalcompute.ai',
      plan: 'Scale Usage',
      channel: 'Partner API',
      status: 'Paid',
      amount: 7850.0,
      date: '2026-11-14',
      paymentMethod: 'Stripe ACH •• 9912',
      region: 'Europe',
      notes: '',
    },
    {
      id: 'TXN-9828',
      customer: 'Lumen Photonics',
      customerEmail: 'finance@lumenphotonics.sg',
      plan: 'Growth Monthly',
      channel: 'Self-Serve Web',
      status: 'Paid',
      amount: 2890.0,
      date: '2026-11-08',
      paymentMethod: 'Mastercard •• 4401',
      region: 'Asia-Pacific',
      notes: '',
    },
  ];

  const INITIAL_CUSTOMERS = [
    {
      id: 'CUS-401',
      name: 'Vanguard Systems',
      contactName: 'Marcus Chen',
      email: 'm.chen@vanguardsystems.io',
      plan: 'Enterprise Annual',
      arr: 148800,
      seats: 185,
      region: 'North America',
      health: 'Expanding',
      joinedDate: '2024-03-14',
      lastActive: '12 mins ago',
    },
    {
      id: 'CUS-402',
      name: 'Helios Robotics',
      contactName: 'Katrin Weber',
      email: 'k.weber@heliosrobotics.de',
      plan: 'Enterprise Annual',
      arr: 226800,
      seats: 240,
      region: 'Europe',
      health: 'Healthy',
      joinedDate: '2023-11-02',
      lastActive: '38 mins ago',
    },
    {
      id: 'CUS-403',
      name: 'Northstar Labs',
      contactName: 'Devon Brooks',
      email: 'devon@northstarlabs.ai',
      plan: 'Growth Monthly',
      arr: 29760,
      seats: 42,
      region: 'North America',
      health: 'Healthy',
      joinedDate: '2025-01-19',
      lastActive: '2 hours ago',
    },
    {
      id: 'CUS-404',
      name: 'Acme Cloud Corp',
      contactName: 'Soren Lindqvist',
      email: 'soren@acmecloud.com',
      plan: 'Scale Usage',
      arr: 51360,
      seats: 68,
      region: 'Europe',
      health: 'Healthy',
      joinedDate: '2024-08-07',
      lastActive: '4 hours ago',
    },
    {
      id: 'CUS-405',
      name: 'Solstice Bio',
      contactName: 'Dr. Priya Nair',
      email: 'pnair@solsticebio.org',
      plan: 'Enterprise Annual',
      arr: 294000,
      seats: 310,
      region: 'North America',
      health: 'Expanding',
      joinedDate: '2023-06-22',
      lastActive: '18 mins ago',
    },
    {
      id: 'CUS-406',
      name: 'Meridian Freight',
      contactName: 'Carlos Mendez',
      email: 'cmendez@meridianfreight.net',
      plan: 'Scale Usage',
      arr: 37800,
      seats: 54,
      region: 'North America',
      health: 'At Risk',
      joinedDate: '2025-04-11',
      lastActive: '3 days ago',
    },
    {
      id: 'CUS-407',
      name: 'Kestrel Analytics',
      contactName: 'Hannah Park',
      email: 'hannah@kestrelanalytics.co',
      plan: 'Growth Monthly',
      arr: 23520,
      seats: 31,
      region: 'Asia-Pacific',
      health: 'Healthy',
      joinedDate: '2025-07-03',
      lastActive: '1 hour ago',
    },
    {
      id: 'CUS-408',
      name: 'Cobalt Mobility',
      contactName: 'Lucas Moreau',
      email: 'l.moreau@cobaltmobility.eu',
      plan: 'Scale Usage',
      arr: 77040,
      seats: 96,
      region: 'Europe',
      health: 'Expanding',
      joinedDate: '2024-05-29',
      lastActive: '52 mins ago',
    },
  ];

  const INITIAL_REPORTS = [
    {
      id: 'RPT-2026-12',
      title: 'Monthly Revenue Recognition (ASC 606)',
      category: 'Financial',
      cadence: 'Monthly · 1st of month',
      lastGenerated: '2026-12-01',
      size: '1.8 MB',
      rowsCount: 18432,
      description: 'Deferred and recognized subscription revenue broken down by plan tier and billing cycle.',
    },
    {
      id: 'RPT-2026-11',
      title: 'Net Retention & Cohort Expansion',
      category: 'Cohort',
      cadence: 'Weekly · Mondays',
      lastGenerated: '2026-12-02',
      size: '940 KB',
      rowsCount: 4891,
      description: '12-month cohort survival curves, seat expansion velocity, and contraction drivers.',
    },
    {
      id: 'RPT-2026-10',
      title: 'Global Tax & VAT Settlement Ledger',
      category: 'Compliance',
      cadence: 'Quarterly',
      lastGenerated: '2026-11-30',
      size: '2.4 MB',
      rowsCount: 12040,
      description: 'Jurisdiction-level tax collected across North America, EU VAT, and APAC GST.',
    },
    {
      id: 'RPT-2026-09',
      title: 'Channel Attribution & CAC Payback',
      category: 'Attribution',
      cadence: 'Bi-weekly',
      lastGenerated: '2026-11-28',
      size: '680 KB',
      rowsCount: 1420,
      description: 'Direct Enterprise vs. Self-Serve Web vs. Partner API conversion efficiency and payback window.',
    },
  ];

  const INITIAL_NOTIFICATIONS = [
    {
      id: 'NTF-1',
      title: 'Enterprise renewal cleared',
      detail: 'Vanguard Systems (TXN-9841) settled $12,400.00 via ACH Wire.',
      timestamp: '14m ago',
      unread: true,
      targetSection: 'transactions',
    },
    {
      id: 'NTF-2',
      title: 'Payment retry required',
      detail: 'Meridian Freight (TXN-9836) card authorization failed ($3,150.00).',
      timestamp: '2h ago',
      unread: true,
      targetSection: 'transactions',
    },
    {
      id: 'NTF-3',
      title: 'Monthly ASC 606 report ready',
      detail: 'November close dataset verified with 99.98% API reconciliation.',
      timestamp: '1d ago',
      unread: false,
      targetSection: 'reports',
    },
  ];

  const DEFAULT_SETTINGS = {
    organizationName: 'NEXORA Inc.',
    currency: 'USD',
    fiscalYearStart: 'January',
    userName: 'Elena Vance',
    userRole: 'VP of Revenue Operations',
    userEmail: 'elena.vance@nexora.io',
    largeTransactionAlerts: true,
    weeklyExecutiveDigest: true,
    webhookEndpoint: 'https://hooks.nexora.io/v2/ledger-events',
    syncRate: '99.98%',
  };

  const PERIOD_BASELINES = {
    '30d': {
      revenue: 1284920,
      revenueDelta: '+14.8%',
      revenuePositive: true,
      orders: 18432,
      ordersDelta: '+9.2%',
      ordersPositive: true,
      customers: 4891,
      customersDelta: '+12.4%',
      customersPositive: true,
      aov: 69.71,
      aovDelta: '-1.8%',
      aovPositive: false,
      badgeLabel: '30D',
      trajectoryPoints: [
        { label: 'Nov 06', revenue: 162400, target: 150000, orders: 2340 },
        { label: 'Nov 11', revenue: 184200, target: 170000, orders: 2610 },
        { label: 'Nov 16', revenue: 196800, target: 185000, orders: 2840 },
        { label: 'Nov 21', revenue: 191500, target: 192000, orders: 2780 },
        { label: 'Nov 26', revenue: 248600, target: 220000, orders: 3560 },
        { label: 'Dec 01', revenue: 301420, target: 265000, orders: 4302 },
      ],
      planMix: [
        { name: 'Enterprise Annual', percent: 54, colorClass: 'primary' },
        { name: 'Growth Monthly', percent: 28, colorClass: 'secondary' },
        { name: 'Scale Usage', percent: 18, colorClass: 'container' },
      ],
    },
    '7d': {
      revenue: 342610,
      revenueDelta: '+18.3%',
      revenuePositive: true,
      orders: 4715,
      ordersDelta: '+11.6%',
      ordersPositive: true,
      customers: 1342,
      customersDelta: '+8.9%',
      customersPositive: true,
      aov: 72.66,
      aovDelta: '+4.2%',
      aovPositive: true,
      badgeLabel: '7D',
      trajectoryPoints: [
        { label: 'Nov 29', revenue: 41200, target: 39000, orders: 572 },
        { label: 'Nov 30', revenue: 44800, target: 41000, orders: 618 },
        { label: 'Dec 01', revenue: 48900, target: 45000, orders: 675 },
        { label: 'Dec 02', revenue: 46100, target: 47000, orders: 634 },
        { label: 'Dec 03', revenue: 52400, target: 48500, orders: 721 },
        { label: 'Dec 04', revenue: 54910, target: 50000, orders: 755 },
        { label: 'Dec 05', revenue: 54300, target: 51500, orders: 740 },
      ],
      planMix: [
        { name: 'Enterprise Annual', percent: 58, colorClass: 'primary' },
        { name: 'Growth Monthly', percent: 26, colorClass: 'secondary' },
        { name: 'Scale Usage', percent: 16, colorClass: 'container' },
      ],
    },
    '1y': {
      revenue: 14620480,
      revenueDelta: '+31.4%',
      revenuePositive: true,
      orders: 204190,
      ordersDelta: '+24.7%',
      ordersPositive: true,
      customers: 18940,
      customersDelta: '+28.1%',
      customersPositive: true,
      aov: 71.6,
      aovDelta: '+5.4%',
      aovPositive: true,
      badgeLabel: '1Y',
      trajectoryPoints: [
        { label: 'Jan–Feb', revenue: 1840000, target: 1700000, orders: 26400 },
        { label: 'Mar–Apr', revenue: 2120000, target: 1980000, orders: 30100 },
        { label: 'May–Jun', revenue: 2295000, target: 2150000, orders: 32500 },
        { label: 'Jul–Aug', revenue: 2480000, target: 2320000, orders: 34800 },
        { label: 'Sep–Oct', revenue: 2810000, target: 2600000, orders: 38900 },
        { label: 'Nov–Dec', revenue: 3075480, target: 2850000, orders: 41490 },
      ],
      planMix: [
        { name: 'Enterprise Annual', percent: 51, colorClass: 'primary' },
        { name: 'Growth Monthly', percent: 31, colorClass: 'secondary' },
        { name: 'Scale Usage', percent: 18, colorClass: 'container' },
      ],
    },
  };

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : structuredClone(fallback);
    } catch {
      return structuredClone(fallback);
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  const initialLedgerSum = INITIAL_TRANSACTIONS.reduce(
    (sum, t) => sum + (t.status === 'Paid' || t.status === 'Pending' ? t.amount : 0),
    0
  );
  const initialLedgerCount = INITIAL_TRANSACTIONS.length;

  const state = {
    activeSection: 'overview',
    theme: readStorage(STORAGE_KEYS.theme, 'light') === 'dark' ? 'dark' : 'light',
    settings: readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
    transactions: readStorage(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS),
    customers: readStorage(STORAGE_KEYS.customers, INITIAL_CUSTOMERS),
    reports: readStorage(STORAGE_KEYS.reports, INITIAL_REPORTS),
    notifications: readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS),
    searchQuery: '',
    overview: {
      range: '30d',
      category: 'All',
      customStart: '2026-11-01',
      customEnd: '2026-12-05',
    },
    analytics: {
      range: '30d',
      channel: 'All',
    },
    transactionsView: {
      status: 'All',
      plan: 'All',
      dateFrom: '',
      dateTo: '',
      sortField: 'date',
      sortDir: 'desc',
      page: 1,
      pageSize: 6,
    },
    customersView: {
      tier: 'All',
    },
    reportsView: {
      category: 'All',
    },
    activeTxnId: null,
    pendingDeleteTxnId: null,
  };

  function persist() {
    writeStorage(STORAGE_KEYS.theme, state.theme);
    writeStorage(STORAGE_KEYS.settings, state.settings);
    writeStorage(STORAGE_KEYS.transactions, state.transactions);
    writeStorage(STORAGE_KEYS.customers, state.customers);
    writeStorage(STORAGE_KEYS.reports, state.reports);
    writeStorage(STORAGE_KEYS.notifications, state.notifications);
  }

  function getCurrencySymbol(currency) {
    const code = currency || state.settings.currency || 'USD';
    return code === 'EUR' ? '€' : code === 'GBP' ? '£' : '$';
  }

  function formatCurrency(amount, decimals = 2) {
    const sym = getCurrencySymbol();
    return (
      sym +
      Number(amount || 0).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    );
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function statusBadgeHtml(status) {
    const cls = 'status-' + String(status || 'Pending').toLowerCase().replace(/\s+/g, '-');
    return `<span class="status-badge ${cls}">${escapeHtml(status)}</span>`;
  }

  function computeDynamicOverviewMetrics() {
    const { range, category, customStart, customEnd } = state.overview;
    const currentLedgerSum = state.transactions.reduce(
      (sum, t) => sum + (t.status === 'Paid' || t.status === 'Pending' ? t.amount : 0),
      0
    );
    const ledgerDeltaAmount = currentLedgerSum - initialLedgerSum;
    const ledgerCountDelta = state.transactions.length - initialLedgerCount;
    const customerDelta = state.customers.length - INITIAL_CUSTOMERS.length;

    if (range === 'custom') {
      const matching = state.transactions.filter((t) => {
        if (category !== 'All' && t.plan !== category) return false;
        if (customStart && t.date < customStart) return false;
        if (customEnd && t.date > customEnd) return false;
        return true;
      });
      const rev = matching.reduce((s, t) => s + (t.status !== 'Refunded' && t.status !== 'Failed' ? t.amount : 0), 0);
      const orders = matching.length;
      const uniqCustomers = new Set(matching.map((t) => t.customer)).size;
      const aov = orders > 0 ? rev / orders : 0;

      const byDate = {};
      matching.forEach((t) => {
        byDate[t.date] = (byDate[t.date] || 0) + (t.status !== 'Refunded' && t.status !== 'Failed' ? t.amount : 0);
      });
      const sortedDates = Object.keys(byDate).sort();
      const pts =
        sortedDates.length > 0
          ? sortedDates.map((d) => ({ label: d.slice(5), revenue: byDate[d], orders: 1 }))
          : [{ label: 'Empty', revenue: 0, orders: 0 }];

      const planTotals = { 'Enterprise Annual': 0, 'Growth Monthly': 0, 'Scale Usage': 0 };
      matching.forEach((t) => {
        if (t.status !== 'Refunded' && t.status !== 'Failed') {
          planTotals[t.plan] = (planTotals[t.plan] || 0) + t.amount;
        }
      });
      const totalMix = Object.values(planTotals).reduce((a, b) => a + b, 0) || 1;
      const planMix = [
        { name: 'Enterprise Annual', colorClass: 'primary' },
        { name: 'Growth Monthly', colorClass: 'secondary' },
        { name: 'Scale Usage', colorClass: 'container' },
      ].map((p) => {
        const val = planTotals[p.name] || 0;
        return {
          name: p.name,
          colorClass: p.colorClass,
          percent: Math.round((val / totalMix) * 100),
          revenue: formatCurrency(val, 0),
        };
      });

      return {
        revenueFormatted: formatCurrency(rev, 0),
        revenueNumeric: rev,
        revenueDelta: 'Custom',
        revenuePositive: true,
        ordersFormatted: orders.toLocaleString('en-US'),
        ordersDelta: 'Filtered',
        ordersPositive: true,
        customersFormatted: uniqCustomers.toLocaleString('en-US'),
        customersDelta: 'Active',
        customersPositive: true,
        aovFormatted: formatCurrency(aov, 2),
        aovDelta: orders > 0 ? '+0.0%' : '0.0%',
        aovPositive: true,
        badgeLabel: 'CUSTOM',
        trajectoryPoints: pts,
        planMix,
      };
    }

    const base = PERIOD_BASELINES[range] || PERIOD_BASELINES['30d'];
    const planShareMap = {};
    base.planMix.forEach((p) => {
      planShareMap[p.name] = p.percent / 100;
    });

    const catFactor = category === 'All' ? 1 : planShareMap[category] || 0.25;
    const catLedgerDelta =
      category === 'All'
        ? ledgerDeltaAmount
        : state.transactions
            .filter((t) => t.plan === category && (t.status === 'Paid' || t.status === 'Pending'))
            .reduce((s, t) => s + t.amount, 0) -
          INITIAL_TRANSACTIONS.filter((t) => t.plan === category && (t.status === 'Paid' || t.status === 'Pending')).reduce(
            (s, t) => s + t.amount,
            0
          );

    const revNumeric = Math.max(0, Math.round(base.revenue * catFactor + catLedgerDelta));
    const ordersCount = Math.max(1, Math.round(base.orders * catFactor + ledgerCountDelta));
    const customersCount = Math.max(1, Math.round(base.customers * catFactor + customerDelta));
    const aovValue =
      category === 'All' && ledgerDeltaAmount === 0 && ledgerCountDelta === 0
        ? base.aov
        : revNumeric / ordersCount;

    const pts = base.trajectoryPoints.map((pt, idx) => {
      const addLast = idx === base.trajectoryPoints.length - 1 ? catLedgerDelta : 0;
      return {
        label: pt.label,
        revenue: Math.max(0, Math.round(pt.revenue * catFactor + addLast)),
        target: Math.round(pt.target * catFactor),
        orders: Math.max(1, Math.round(pt.orders * catFactor)),
      };
    });

    // Compute dynamic plan mix adjusting for live ledger mutations
    const planTotalsLive = { 'Enterprise Annual': 0, 'Growth Monthly': 0, 'Scale Usage': 0 };
    base.planMix.forEach((p) => {
      planTotalsLive[p.name] = Math.round(base.revenue * (p.percent / 100));
    });
    const initialByPlan = { 'Enterprise Annual': 0, 'Growth Monthly': 0, 'Scale Usage': 0 };
    INITIAL_TRANSACTIONS.forEach((t) => {
      if (t.status === 'Paid' || t.status === 'Pending') initialByPlan[t.plan] += t.amount;
    });
    const currentByPlan = { 'Enterprise Annual': 0, 'Growth Monthly': 0, 'Scale Usage': 0 };
    state.transactions.forEach((t) => {
      if (t.status === 'Paid' || t.status === 'Pending') currentByPlan[t.plan] += t.amount;
    });
    Object.keys(planTotalsLive).forEach((planName) => {
      planTotalsLive[planName] = Math.max(
        0,
        planTotalsLive[planName] + (currentByPlan[planName] - initialByPlan[planName])
      );
    });

    const mixGrandTotal = Object.values(planTotalsLive).reduce((a, b) => a + b, 0) || 1;
    const planMix = base.planMix.map((p) => {
      const val = planTotalsLive[p.name] || 0;
      return {
        name: p.name,
        colorClass: p.colorClass,
        percent: Math.round((val / mixGrandTotal) * 100),
        revenue: formatCurrency(val, 0),
      };
    });

    return {
      revenueFormatted: formatCurrency(revNumeric, 0),
      revenueNumeric: revNumeric,
      revenueDelta: base.revenueDelta,
      revenuePositive: base.revenuePositive,
      ordersFormatted: ordersCount.toLocaleString('en-US'),
      ordersDelta: base.ordersDelta,
      ordersPositive: base.ordersPositive,
      customersFormatted: customersCount.toLocaleString('en-US'),
      customersDelta: base.customersDelta,
      customersPositive: base.customersPositive,
      aovFormatted: formatCurrency(aovValue, 2),
      aovDelta: base.aovDelta,
      aovPositive: base.aovPositive,
      badgeLabel: base.badgeLabel,
      trajectoryPoints: pts,
      planMix,
    };
  }

  function downloadCsv(filename, headers, rows) {
    const escapeCell = (val) => {
      const s = String(val == null ? '' : val);
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3200);
  }

  NX.data = {
    state,
    PERIOD_BASELINES,
    INITIAL_TRANSACTIONS,
    persist,
    formatCurrency,
    escapeHtml,
    statusBadgeHtml,
    computeDynamicOverviewMetrics,
    downloadCsv,
    showToast,
  };
})(window.NEXORA);
