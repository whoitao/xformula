(function () {
  var THEME_KEY = 'xf-design-theme';
  var LANG_KEY = 'xf-design-lang';
  var root = document.documentElement;
  var query = new URLSearchParams(location.search);

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  /* theme: light (default) / dark */
  function applyTheme(theme) {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
  }

  function syncTheme() {
    var dark = root.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      var label = dark ? '切换到浅色模式' : '切换到深色模式';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    });
  }

  var initialTheme = query.get('theme');
  applyTheme(initialTheme === 'dark' || initialTheme === 'light' ? initialTheme : read(THEME_KEY));
  syncTheme();

  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      write(THEME_KEY, next);
      syncTheme();
    });
  });

  /* language: zh (default) / en */
  function applyLang(lang) {
    if (lang === 'en') root.setAttribute('lang', 'en');
    else root.setAttribute('lang', 'zh-CN');
    root.setAttribute('data-lang', lang === 'en' ? 'en' : 'zh');
  }

  function syncLang() {
    var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'zh';
    document.querySelectorAll('[data-lang-menu]').forEach(function (menu) {
      var label = menu.querySelector('.lang-btn-label');
      if (label) label.textContent = lang === 'en' ? 'EN' : '中';
      menu.querySelectorAll('[data-lang-choice]').forEach(function (opt) {
        var on = opt.getAttribute('data-lang-choice') === lang;
        opt.classList.toggle('active', on);
        opt.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    });
  }

  function closeMenu(menu) {
    menu.classList.remove('open');
    var btn = menu.querySelector('.lang-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  var initialLang = query.get('lang');
  applyLang(initialLang === 'en' || initialLang === 'zh' ? initialLang : read(LANG_KEY) || 'zh');
  syncLang();

  document.querySelectorAll('[data-lang-menu]').forEach(function (menu) {
    var btn = menu.querySelector('.lang-btn');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !menu.classList.contains('open');
      document.querySelectorAll('[data-lang-menu].open').forEach(closeMenu);
      if (open) {
        menu.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
    menu.querySelectorAll('[data-lang-choice]').forEach(function (opt) {
      opt.addEventListener('click', function () {
        var lang = opt.getAttribute('data-lang-choice') === 'en' ? 'en' : 'zh';
        applyLang(lang);
        write(LANG_KEY, lang);
        syncLang();
        closeMenu(menu);
        btn.focus();
      });
    });
  });

  document.addEventListener('click', function (e) {
    document.querySelectorAll('[data-lang-menu].open').forEach(function (menu) {
      if (!menu.contains(e.target)) closeMenu(menu);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('[data-lang-menu].open').forEach(function (menu) {
      closeMenu(menu);
      menu.querySelector('.lang-btn').focus();
    });
  });
})();
