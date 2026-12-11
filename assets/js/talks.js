document.addEventListener('DOMContentLoaded', () => {
  const input = document.querySelector('#talks-search');
  if (!input) return;

  const talks = Array.from(document.querySelectorAll('.talk'));
  const count = document.querySelector('[data-talks-count]');
  const total = talks.length;

  const i18n = () => window.__piI18n || null;

  const word = (key, fallback) => {
    const api = i18n();
    if (!api) return fallback;
    const value = api.translate(key, api.current());
    return value != null ? value : fallback;
  };

  const render = () => {
    if (!count) return;
    const query = input.value.trim().toLowerCase();
    let visible = 0;

    talks.forEach((talk) => {
      const matches = !query || (talk.dataset.search || '').includes(query);
      talk.hidden = !matches;
      if (matches) visible += 1;
    });

    const talksWord = word('talks_word', 'charlas');
    const ofWord = word('talks_of', 'de');
    count.textContent =
      visible === total
        ? `${total} ${talksWord}`
        : `${visible} ${ofWord} ${total} ${talksWord}`;
  };

  input.addEventListener('input', render);
  // Re-localize the counter when the UI language changes.
  document.addEventListener('i18n:change', render);
  render();
});
