(() => {
  const key = 'tasc.theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const normalize = value => value === 'light' || value === 'dark' ? value : 'system';
  let preference = 'system';

  function restore() {
    try {
      preference = normalize(localStorage.getItem(key));
    } catch {
      // Storage can be blocked. Keep the current selection on this page.
    }
  }

  function apply() {
    document.documentElement.dataset.theme = preference === 'system'
      ? (system.matches ? 'dark' : 'light')
      : preference;
  }

  // This script runs in the head, before the stylesheet and first paint.
  restore();
  apply();
  system.addEventListener('change', apply);

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.getElementById('theme');
    picker.value = preference;
    picker.parentElement.hidden = false;
    picker.addEventListener('change', () => {
      preference = normalize(picker.value);
      apply();
      try {
        if (preference === 'system') localStorage.removeItem(key);
        else localStorage.setItem(key, preference);
      } catch {
        // The visual change still works without persistence.
      }
    });

    function refresh() {
      restore();
      picker.value = preference;
      apply();
    }
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) refresh();
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) refresh();
    });
  });
})();
