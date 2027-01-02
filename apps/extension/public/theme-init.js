// MV3 blocks inline scripts in extension pages, so the popup's flash-prevention
// theme/lang bootstrap lives here and is loaded synchronously from <head>.
(function () {
  try {
    var root = document.documentElement;
    var theme = localStorage.getItem('xf:v1:theme');
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    var lang = localStorage.getItem('xf:v1:lang');
    root.setAttribute('lang', lang === 'en' ? 'en' : 'zh-CN');
    root.setAttribute('data-lang', lang === 'en' ? 'en' : 'zh');
  } catch {
    // localStorage may be unavailable; fall back to the default theme/lang.
  }
})();
