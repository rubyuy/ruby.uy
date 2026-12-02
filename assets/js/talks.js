document.addEventListener('DOMContentLoaded', () => {
  const input = document.querySelector('#talks-search');
  if (!input) return;

  const videoOnly = document.querySelector('#talks-video-only');
  const talks = Array.from(document.querySelectorAll('.talk'));
  const years = Array.from(document.querySelectorAll('.talks-year'));
  const count = document.querySelector('[data-talks-count]');
  const total = talks.length;

  // Each year heading owns the .talk siblings that follow it until the
  // next heading; grouping lets us hide a year once it has no matches.
  const groups = years.map((heading) => {
    const items = [];
    let node = heading.nextElementSibling;
    while (node && !node.classList.contains('talks-year')) {
      if (node.classList.contains('talk')) items.push(node);
      node = node.nextElementSibling;
    }
    return { heading, items };
  });

  const apply = () => {
    const query = input.value.trim().toLowerCase();
    const onlyVideo = videoOnly && videoOnly.checked;
    let visible = 0;

    talks.forEach((talk) => {
      const matchesQuery = !query || (talk.dataset.search || '').includes(query);
      const matchesVideo = !onlyVideo || talk.dataset.hasVideo === 'true';
      const matches = matchesQuery && matchesVideo;
      talk.hidden = !matches;
      if (matches) visible += 1;
    });

    groups.forEach((group) => {
      group.heading.hidden = !group.items.some((talk) => !talk.hidden);
    });

    if (count) {
      count.textContent =
        visible === total
          ? `${total} charlas`
          : `${visible} de ${total} charlas`;
    }
  };

  input.addEventListener('input', apply);
  if (videoOnly) videoOnly.addEventListener('change', apply);
  apply();
});
