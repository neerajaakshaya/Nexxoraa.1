'use strict';

window.NEXORA = window.NEXORA || {};

(function (NX) {
  const SECTION_TITLES = {
    overview: 'Overview',
    analytics: 'Analytics',
    transactions: 'Transactions',
    customers: 'Customers',
    reports: 'Reports',
    settings: 'Settings',
  };

  function setTheme(nextTheme) {
    NX.data.state.theme = nextTheme === 'dark' ? 'dark' : 'light';
    const root = document.documentElement;
    root.classList.toggle('dark', NX.data.state.theme === 'dark');
    root.classList.toggle('light', NX.data.state.theme === 'light');
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
      themeIcon.textContent = NX.data.state.theme === 'dark' ? 'light_mode' : 'dark_mode';
    }
    NX.data.persist();
    NX.settings.syncThemeCards();
    if (NX.data.state.activeSection === 'overview') NX.dashboard.renderOverview();
    if (NX.data.state.activeSection === 'analytics') NX.dashboard.renderAnalytics();
  }

  function setSidebarOpen(open) {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.toggle('is-open', open);
    if (backdrop) backdrop.hidden = !open;
  }

  function navigate(section) {
    if (!SECTION_TITLES[section]) return;
    NX.data.state.activeSection = section;

    const titleEl = document.getElementById('page-title');
    if (titleEl) titleEl.textContent = SECTION_TITLES[section];

    document.querySelectorAll('.sidebar-nav .nav-item').forEach((btn) => {
      const isMatch = btn.getAttribute('data-nav') === section;
      btn.classList.toggle('is-active', isMatch);
      if (isMatch) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    Object.keys(SECTION_TITLES).forEach((key) => {
      const view = document.getElementById(`view-${key}`);
      if (view) view.hidden = key !== section;
    });

    setSidebarOpen(false);
    renderActiveSection();
  }

  function renderActiveSection() {
    const active = NX.data.state.activeSection;
    if (active === 'overview') NX.dashboard.renderOverview();
    if (active === 'analytics') NX.dashboard.renderAnalytics();
    if (active === 'transactions') NX.transactions.render();
    if (active === 'customers') NX.customers.render();
    if (active === 'reports') NX.reports.render();
    if (active === 'settings') NX.settings.render();
  }

  function refreshAll() {
    NX.dashboard.renderOverview();
    if (NX.data.state.activeSection === 'analytics') {
      NX.dashboard.renderAnalytics();
    }
    NX.transactions.render();
    NX.customers.render();
    NX.reports.render();
  }

  function renderNotifications() {
    const { state, escapeHtml } = NX.data;
    const list = document.getElementById('notif-list');
    const badge = document.getElementById('notif-badge');
    const unreadCount = state.notifications.filter((n) => n.unread).length;
    if (badge) badge.hidden = unreadCount === 0;
    if (!list) return;

    list.innerHTML = state.notifications
      .map(
        (n) => `
        <button type="button" class="notif-item ${n.unread ? 'is-unread' : ''}" data-notif-id="${escapeHtml(n.id)}">
          <div class="notif-item-head">
            <span class="notif-item-title">${escapeHtml(n.title)}</span>
            <span class="mono-muted">${escapeHtml(n.timestamp)}</span>
          </div>
          <p class="notif-item-detail">${escapeHtml(n.detail)}</p>
        </button>
      `
      )
      .join('');
  }

  function syncProfileHeader() {
    const s = NX.data.state.settings;
    const nameEl = document.getElementById('popover-user-name');
    const roleEl = document.getElementById('popover-user-role');
    const emailEl = document.getElementById('popover-user-email');
    const syncRateEl = document.getElementById('sidebar-sync-rate');
    if (nameEl) nameEl.textContent = s.userName;
    if (roleEl) roleEl.textContent = s.userRole;
    if (emailEl) emailEl.textContent = s.userEmail;
    if (syncRateEl) syncRateEl.textContent = s.syncRate;
  }

  function openModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.hidden = false;
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.hidden = true;
  }

  function closeAllModals() {
    ['txn-detail-modal', 'txn-form-modal', 'txn-delete-modal', 'customer-detail-modal', 'customer-form-modal'].forEach(
      closeModal
    );
  }

  function initNavigationAndPopovers() {
    document.addEventListener('click', (e) => {
      const navTrigger = e.target.closest('[data-nav]');
      if (navTrigger) {
        e.preventDefault();
        const target = navTrigger.getAttribute('data-nav');
        const profilePop = document.getElementById('profile-popover');
        if (profilePop) profilePop.hidden = true;
        navigate(target);
        return;
      }

      const closeTrigger = e.target.closest('[data-close-modal]');
      if (closeTrigger) {
        closeModal(closeTrigger.getAttribute('data-close-modal'));
        return;
      }

      // Outside click closes popovers
      const notifWrap = document.getElementById('notif-container');
      const notifPop = document.getElementById('notif-popover');
      const notifBtn = document.getElementById('notif-btn');
      if (notifPop && !notifPop.hidden && notifWrap && !notifWrap.contains(e.target)) {
        notifPop.hidden = true;
        if (notifBtn) notifBtn.setAttribute('aria-expanded', 'false');
      }

      const profWrap = document.getElementById('profile-container');
      const profPop = document.getElementById('profile-popover');
      const profBtn = document.getElementById('profile-btn');
      if (profPop && !profPop.hidden && profWrap && !profWrap.contains(e.target)) {
        profPop.hidden = true;
        if (profBtn) profBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllModals();
        setSidebarOpen(false);
        const notifPop = document.getElementById('notif-popover');
        const profPop = document.getElementById('profile-popover');
        if (notifPop) notifPop.hidden = true;
        if (profPop) profPop.hidden = true;
      }
    });

    const openSidebarBtn = document.getElementById('open-sidebar-btn');
    const closeSidebarBtn = document.getElementById('close-sidebar-btn');
    const backdrop = document.getElementById('sidebar-backdrop');
    const syncBtn = document.getElementById('sidebar-sync-btn');
    if (openSidebarBtn) openSidebarBtn.addEventListener('click', () => setSidebarOpen(true));
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', () => setSidebarOpen(false));
    if (backdrop) backdrop.addEventListener('click', () => setSidebarOpen(false));
    if (syncBtn) syncBtn.addEventListener('click', () => navigate('settings'));

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        setTheme(NX.data.state.theme === 'light' ? 'dark' : 'light');
      });
    }

    const notifBtn = document.getElementById('notif-btn');
    const notifPop = document.getElementById('notif-popover');
    const markReadBtn = document.getElementById('mark-all-read-btn');
    const notifList = document.getElementById('notif-list');
    if (notifBtn && notifPop) {
      notifBtn.addEventListener('click', () => {
        const nextHidden = !notifPop.hidden;
        notifPop.hidden = nextHidden;
        notifBtn.setAttribute('aria-expanded', String(!nextHidden));
      });
    }
    if (markReadBtn) {
      markReadBtn.addEventListener('click', () => {
        NX.data.state.notifications.forEach((n) => {
          n.unread = false;
        });
        NX.data.persist();
        renderNotifications();
      });
    }
    if (notifList) {
      notifList.addEventListener('click', (e) => {
        const item = e.target.closest('[data-notif-id]');
        if (!item) return;
        const id = item.getAttribute('data-notif-id');
        const found = NX.data.state.notifications.find((n) => n.id === id);
        if (found) {
          found.unread = false;
          NX.data.persist();
          renderNotifications();
          if (notifPop) notifPop.hidden = true;
          navigate(found.targetSection);
        }
      });
    }

    const profBtn = document.getElementById('profile-btn');
    const profPop = document.getElementById('profile-popover');
    if (profBtn && profPop) {
      profBtn.addEventListener('click', () => {
        const nextHidden = !profPop.hidden;
        profPop.hidden = nextHidden;
        profBtn.setAttribute('aria-expanded', String(!nextHidden));
      });
    }

    const searchForm = document.getElementById('global-search-form');
    const searchInput = document.getElementById('global-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        NX.data.state.searchQuery = e.target.value;
        NX.data.state.transactionsView.page = 1;
        renderActiveSection();
      });
    }
    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (NX.data.state.searchQuery.trim() && NX.data.state.activeSection === 'overview') {
          navigate('transactions');
        }
      });
    }

    const avatarImg = document.getElementById('header-avatar-img');
    if (avatarImg) {
      avatarImg.addEventListener('error', () => {
        avatarImg.src = './assets/avatar-elena.svg';
      });
    }

    window.addEventListener('resize', () => {
      if (NX.data.state.activeSection === 'analytics') {
        NX.charts.renderAnalyticsPlanCanvas(
          document.getElementById('analytics-plan-canvas'),
          NX.data.state.transactions
        );
      }
    });
  }

  function bootstrap() {
    setTheme(NX.data.state.theme);
    syncProfileHeader();
    renderNotifications();
    initNavigationAndPopovers();

    NX.dashboard.init();
    NX.transactions.init();
    NX.customers.init();
    NX.reports.init();
    NX.settings.init();

    navigate('overview');
  }

  NX.app = {
    bootstrap,
    navigate,
    setTheme,
    openModal,
    closeModal,
    refreshAll,
    syncProfileHeader,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window.NEXORA);
