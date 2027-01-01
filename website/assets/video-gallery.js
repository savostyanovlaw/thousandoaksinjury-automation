/* The ordinary YouTube links also work without JavaScript. Only the explicit
   player request below contacts YouTube. No autoplay or remote thumbnails. */
(() => {
  const ru = document.documentElement.lang === 'ru';
  const filters = document.querySelector('.filters');
  const cards = [...document.querySelectorAll('.episode')];
  let closePlayer;
  cards.forEach(card => {
    const row = card.querySelector('.watch');
    const id = new URL(row.querySelector('a').href).searchParams.get('v');
    if (!/^[\w-]{11}$/.test(id)) return;
    const button = document.createElement('button');
    const label = ru ? '▶ Загрузить YouTube' : '▶ Load YouTube player';
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-expanded', 'false');
    card.querySelector('h2').id = 'video-' + id;
    button.setAttribute('aria-describedby', 'video-' + id);
    row.prepend(button);
    let frame;
    button.onclick = () => {
      const wasOpen = Boolean(frame);
      if (closePlayer) closePlayer();
      if (wasOpen) return;
      frame = document.createElement('iframe');
      frame.title = card.querySelector('h2').textContent;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0';
      row.after(frame);
      button.setAttribute('aria-expanded', 'true');
      button.textContent = ru ? 'Закрыть плеер' : 'Close player';
      closePlayer = () => {
        frame.remove();
        frame = null;
        button.textContent = label;
        button.setAttribute('aria-expanded', 'false');
        closePlayer = null;
      };
    };
  });
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    if (closePlayer) closePlayer();
    for (const option of filters.children) option.setAttribute('aria-pressed', String(option === button));
    const topic = button.dataset.filter;
    cards.forEach(card => { card.hidden = topic !== 'all' && topic !== card.dataset.topic; });
    document.getElementById('count').textContent = (ru ? 'Видео: ' : 'Videos: ') + cards.filter(card => !card.hidden).length;
  });
  window.addEventListener('pagehide', () => { if (closePlayer) closePlayer(); });
})();
