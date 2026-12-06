'use strict';

window.NEXORA = window.NEXORA || {};

(function (NX) {
  function syncThemeCards() {
    const isDark = NX.data.state.theme === 'dark';
    const lightBtn = document.getElementById('choose-light-btn');
    const darkBtn = document.getElementById('choose-dark-btn');
    if (lightBtn) lightBtn.classList.toggle('is-selected', !isDark);
    if (darkBtn) darkBtn.classList.toggle('is-selected', isDark);
  }

  function render() {
    const s = NX.data.state.settings;
    const orgInput = document.getElementById('set-org-name');
    const curSel = document.getElementById('set-currency');
    const userInput = document.getElementById('set-user-name');
    const roleInput = document.getElementById('set-user-role');
    const largeChk = document.getElementById('set-alert-large');
    const digestChk = document.getElementById('set-alert-digest');
    const webhookInput = document.getElementById('set-webhook');
    const syncLabel = document.getElementById('settings-sync-label');

    if (orgInput) orgInput.value = s.organizationName;
    if (curSel) curSel.value = s.currency;
    if (userInput) userInput.value = s.userName;
    if (roleInput) roleInput.value = s.userRole;
    if (largeChk) largeChk.checked = Boolean(s.largeTransactionAlerts);
    if (digestChk) digestChk.checked = Boolean(s.weeklyExecutiveDigest);
    if (webhookInput) webhookInput.value = s.webhookEndpoint;
    if (syncLabel) syncLabel.textContent = s.syncRate;

    syncThemeCards();
  }

  function init() {
    const form = document.getElementById('settings-form');
    const lightBtn = document.getElementById('choose-light-btn');
    const darkBtn = document.getElementById('choose-dark-btn');
    const verifyBtn = document.getElementById('verify-sync-btn');

    if (lightBtn) {
      lightBtn.addEventListener('click', () => {
        NX.app.setTheme('light');
        syncThemeCards();
      });
    }
    if (darkBtn) {
      darkBtn.addEventListener('click', () => {
        NX.app.setTheme('dark');
        syncThemeCards();
      });
    }

    if (verifyBtn) {
      verifyBtn.addEventListener('click', () => {
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verifying...';
        setTimeout(() => {
          verifyBtn.disabled = false;
          verifyBtn.textContent = 'Verify Sync';
          NX.data.state.settings.syncRate = '99.98%';
          NX.data.persist();
          render();
          NX.app.syncProfileHeader();
          NX.data.showToast('API ledger reconciliation verified (99.98% uptime)');
        }, 420);
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const s = NX.data.state.settings;
        s.organizationName = document.getElementById('set-org-name').value.trim() || 'NEXORA Inc.';
        s.currency = document.getElementById('set-currency').value;
        s.userName = document.getElementById('set-user-name').value.trim() || 'Elena Vance';
        s.userRole = document.getElementById('set-user-role').value.trim() || 'VP of Revenue Operations';
        s.largeTransactionAlerts = document.getElementById('set-alert-large').checked;
        s.weeklyExecutiveDigest = document.getElementById('set-alert-digest').checked;
        s.webhookEndpoint = document.getElementById('set-webhook').value.trim() || s.webhookEndpoint;

        NX.data.persist();
        NX.app.syncProfileHeader();
        NX.app.refreshAll();
        NX.data.showToast('Workspace settings saved');
      });
    }
  }

  NX.settings = {
    init,
    render,
    syncThemeCards,
  };
})(window.NEXORA);
