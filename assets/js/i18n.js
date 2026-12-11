// Client-side UI language toggle (Spanish default <-> English).
// Reads the dictionary embedded by _includes/i18n_data.html into window.__I18N
// and swaps text / placeholder / aria-label on every [data-i18n*] element.
(function () {
  var STORAGE_KEY = 'lang';
  var DEFAULT_LANG = 'es';
  var LANGS = ['es', 'en'];

  function dict() {
    return window.__I18N || {};
  }

  function stored() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function current() {
    var lang = stored();
    return LANGS.indexOf(lang) !== -1 ? lang : DEFAULT_LANG;
  }

  function persist(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Private mode or storage disabled — toggle still works for this page view.
    }
  }

  function translate(key, lang) {
    var entry = dict()[key];
    if (!entry) return null;
    return entry[lang] != null ? entry[lang] : entry[DEFAULT_LANG];
  }

  function applyTo(el, lang) {
    var textKey = el.getAttribute('data-i18n');
    if (textKey) {
      var text = translate(textKey, lang);
      if (text != null) el.textContent = text;
    }
    var phKey = el.getAttribute('data-i18n-ph');
    if (phKey) {
      var ph = translate(phKey, lang);
      if (ph != null) el.setAttribute('placeholder', ph);
    }
    var alKey = el.getAttribute('data-i18n-al');
    if (alKey) {
      var al = translate(alKey, lang);
      if (al != null) el.setAttribute('aria-label', al);
    }
  }

  function syncToggles(lang) {
    var next = lang === 'es' ? 'en' : 'es';
    var toggles = document.querySelectorAll('[data-lang-toggle]');
    for (var i = 0; i < toggles.length; i++) {
      var btn = toggles[i];
      var labelEl = btn.querySelector('[data-lang-current]');
      if (labelEl) labelEl.textContent = next.toUpperCase();
      var base = translate('lang_toggle', lang) || 'Change language';
      btn.setAttribute('aria-label', base + ' (' + next.toUpperCase() + ')');
    }
  }

  function apply(lang) {
    document.documentElement.setAttribute('lang', lang);
    var nodes = document.querySelectorAll('[data-i18n], [data-i18n-ph], [data-i18n-al]');
    for (var i = 0; i < nodes.length; i++) applyTo(nodes[i], lang);
    syncToggles(lang);
    // Let dynamic renderers (e.g. the talks counter) re-localize themselves.
    document.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: lang } }));
  }

  function set(lang) {
    if (LANGS.indexOf(lang) === -1) lang = DEFAULT_LANG;
    persist(lang);
    apply(lang);
  }

  function toggle() {
    set(current() === 'es' ? 'en' : 'es');
  }

  function init() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-lang-toggle]') : null;
      if (!btn) return;
      e.preventDefault();
      toggle();
    });
    apply(current());
  }

  window.__piI18n = { current: current, translate: translate, set: set };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
