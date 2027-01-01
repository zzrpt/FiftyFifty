// Classic script in old syntax on purpose: it must run where ES modules cannot.
(function () {
  var root = document.documentElement;

  function preferredLanguage() {
    var tag = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    return String(tag).toLowerCase().indexOf('hu') === 0 ? 'hu' : 'en';
  }

  function fail(reason) {
    root.setAttribute('data-boot', 'failed');
    function show() {
      var box = document.getElementById('boot-failure');
      var message = box && box.querySelector('[data-reason="' + reason + '"][data-lang="' + preferredLanguage() + '"]');
      if (!message) return;
      box.hidden = false;
      message.hidden = false;
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
    else show();
  }

  function isSupported() {
    return 'noModule' in HTMLScriptElement.prototype &&
      typeof HTMLDialogElement === 'function' &&
      typeof Intl.PluralRules === 'function' &&
      !!(window.CSS && CSS.supports('container-type', 'inline-size') && CSS.supports('color', 'light-dark(#000, #fff)'));
  }

  if (location.protocol === 'file:') return fail('file');
  if (!isSupported()) return fail('browser');

  // A module that fails to download or parse would otherwise leave a blank page.
  window.addEventListener('error', function (event) {
    if (event.target && event.target.tagName === 'SCRIPT') fail('load');
  }, true);

  // Applied before first paint so a chosen theme never flashes. Same key as platform/storage.js.
  try {
    var theme = JSON.parse(localStorage.getItem('fiftyfifty:prefs')).theme;
    if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
  } catch (error) { /* no stored preference */ }
})();
