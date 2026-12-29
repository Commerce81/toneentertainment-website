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
    player.src = 'https://www.youtube-nocookie.com/embed/FWknYsupT-s?autoplay=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
    trioLink.replaceWith(player);
    videos.forEach(video => video.addEventListener('play', () => {
      if (player.isConnected) player.replaceWith(trioLink);
    }, { once: true }));
  });
}

// Site-wide reporting. Keep the booking experience independent of tag loading.
(() => {
  if (location.origin !== 'https://toneent.com') return;
  const id = 'G-3SXZ7LGC2X';
  const page = location.origin + location.pathname;
  const source = document.referrer ? new URL(document.referrer) : null;
  const referringPage = source ? source.origin + (source.origin === location.origin ? source.pathname : '/') : '';
  window.dataLayer = window.dataLayer || [];
  function tag() { window.dataLayer.push(arguments); }
  tag('js', new Date());
  tag('config', id, {
    page_location: page, page_referrer: referringPage,
    allow_google_signals: false, allow_ad_personalization_signals: false
  });
  const loader = document.createElement('script');
  loader.async = true;
  loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(loader);
  const track = (name, params) => tag('event', name, params);
  const titles = {
    'acoustic-duo': 'Matt & Jasmine', sophie: 'Sophie - Don’t Know Why',
    valerie: 'Sophie - Valerie', instrumental: 'Matt - Instrumental guitar',
    percussion: 'Give Me One Reason', dance: 'Dance lighting',
    trio: 'Katie Ferrara Trio - You Can’t Hurry Love'
  };
  function playback(key) {
    const details = {video_title: titles[key], video_provider: key === 'trio' ? 'youtube' : 'html5'};
    let started = false;
    return state => {
      if (state === 1 && !started) {
        started = true;
        track('video_start', details);
      } else if (state === 0 && started) {
        started = false;
        track('video_complete', details);
      }
    };
  }
  document.querySelectorAll('video').forEach(video => {
    let key, record;
    video.addEventListener('playing', () => {
      const current = video.src.split('/').pop().replace('.mp4', '');
      if (!Object.hasOwn(titles, current)) return;
      if (key !== current) record = playback(key = current);
      record(1);
    });
    video.addEventListener('ended', () => record?.(0));
  });
  // Only load YouTube's player API after a visitor requests the trio.
  if (trioLink) trioLink.addEventListener('click', () => {
    const frame = document.querySelector('iframe[src*="FWknYsupT-s"]');
    if (!frame) return;
    const record = playback('trio');
    const attach = () => {
      if (frame.isConnected) new window.YT.Player(frame, {events: {
        onReady: e => record(e.target.getPlayerState()),
        onStateChange: e => record(e.data)
      }});
    };
    if (window.YT?.Player) attach();
    else {
      window.onYouTubeIframeAPIReady = attach;
      if (!document.getElementById('trio-api')) {
        const api = document.createElement('script');
        api.id = 'trio-api';
        api.src = 'https://www.youtube.com/iframe_api';
        document.head.append(api);
      }
    }
  });
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    if (link.protocol === 'mailto:') track('email_click', {});
    if (link.origin !== location.origin) return;
    if (link.pathname === '/contact.html') track('booking_click', {link_url: link.getAttribute('href')});
    if (link.hash && link.pathname === '/services.html') track('service_click', {link_url: page + link.hash});
  });
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        track('service_view', {link_url: page + '#' + entry.target.closest('article').id});
        seen.unobserve(entry.target);
      }
    });
    document.querySelectorAll('article.service[id] h2').forEach(heading => {
      // Observe the heading so tall sections work on phones.
      seen.observe(heading);
    });
  }
  const form = document.getElementById('contact-form');
  if (!form || !window.fetch || !window.AbortSignal?.timeout) return;
  const submit = form.querySelector('button[type=submit]');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  form.after(status);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    status.textContent = 'Sending your inquiry…';
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: new FormData(form), headers: {Accept: 'application/json'},
        signal: AbortSignal.timeout(30000)
      });
      const result = await response.json();
      if (!response.ok || result.errors || result.ok === false) throw new Error();
    } catch {
      submit.disabled = false;
      status.textContent = 'We couldn’t confirm delivery. Please try again or email info@toneent.com.';
      return;
    }
    form.hidden = true;
    form.style.display = 'none';
    status.textContent = 'Thank you! We received your inquiry and will follow up with availability and pricing.';
    status.scrollIntoView({block: 'center'});
    track('generate_lead', {lead_source: source?.origin === location.origin ? source.pathname : 'direct_or_external'});
  });
})();
