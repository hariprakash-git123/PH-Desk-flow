/* Ensures Cloud White (#FFFFFF) loads by default on first visit unless user explicitly chooses dark theme. */
(function () {
  try {
    var pref = localStorage.getItem('ph-theme-mode') || 'light';
    if (pref === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
