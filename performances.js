const videos = document.querySelectorAll('.act video');
for (const video of videos) {
  video.addEventListener('play', () => {
    for (const other of videos) if (other !== video) other.pause();
  });
}
for (const button of document.querySelectorAll('[data-song]')) {
  button.addEventListener('click', () => {
    const card = button.closest('.act');
    const video = card.querySelector('video');
    const song = button.dataset.song;
    if (button.getAttribute('aria-pressed') !== 'true') {
      card.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      video.poster = 'media/' + song + '.jpg';
      video.src = 'media/' + song + '.mp4';
      video.classList.toggle('compact', song === 'valerie');
      video.setAttribute('aria-label', 'Sophie — ' + button.textContent);
    }
    video.play().catch(() => { /* Native controls remain available. */ });
  });
}

const trioLink = document.getElementById('katie-video');
if (trioLink && location.protocol === 'https:') {
  trioLink.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    videos.forEach(video => video.pause());
    const player = document.createElement('iframe');
    player.title = 'Katie Ferrara Trio — You Can’t Hurry Love';
    player.allow = 'autoplay; encrypted-media; picture-in-picture';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = 'https://www.youtube-nocookie.com/embed/FWknYsupT-s?autoplay=1';
    trioLink.replaceWith(player);
    videos.forEach(video => video.addEventListener('play', () => {
      if (player.isConnected) player.replaceWith(trioLink);
    }, { once: true }));
  });
}
