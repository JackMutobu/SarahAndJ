(() => {
  'use strict';
  const get = name => document.getElementById('photos-' + name);
  const text = (fr, sw) => window.langue() === 'sw' ? sw : fr;
  const raw = 'https://raw.githubusercontent.com/JackMutobu/SarahAndJ/';
  const ref = 'refs/heads/photos-en-direct';
  const api = 'https://api.github.com/repos/JackMutobu/SarahAndJ/git/' + ref;
  const ended = () => Date.now() >= Date.parse('2026-12-20T02:00:00+02:00');
  const grid = get('grid'), viewer = get('view'), status = get('status');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const selectedFilter = () => filters.find(btn => '#' + btn.dataset.filter === location.hash)?.dataset.filter || 'all';
  let active = selectedFilter(), album = [];
  let photos = [], limit = 24, current, version = '', busy = false, offline = false, skipApiUntil = 0;
  function ceremony(photo) {
    if (photo.category === 'kingakati') return text('Séance à Kingakati','Picha za Kingakati');
    if (photo.category === 'soiree') return text('Soirée','Sherehe');
    if (photo.category === 'civil') return window.t('moment.civil');
    if (photo.category === 'religieux') return window.t('moment.eglise');
    return text('Notre journée','Siku yetu');
  }
  filters.forEach(btn => btn.onclick = () => {
    active = btn.dataset.filter;
    history.replaceState(null, '', active === 'all' ? '#photos' : '#' + active);
    limit = 24;
    render();
  });
  window.addEventListener('hashchange', () => {
    active = selectedFilter();
    limit = 24;
    render();
  });
  function updateStatus() {
    const n = photos.length;
    const count = text(n + (n === 1 ? ' photo' : ' photos'), 'Picha ' + n);
    status.dataset.state = offline ? 'offline' : ended() ? 'done' : 'online';
    status.textContent = offline ? text('Connexion interrompue', 'Muunganisho umekatika') :
      busy ? text('Chargement…', 'Inapakia…') :
      ended() ? count : text('Mise à jour automatique', 'Picha zinaongezwa kiotomatiki');
    get('empty').hidden = !!n || offline || busy || ended();
    get('refresh').disabled = busy;
    get('more').hidden = limit >= n;
  }
  function render() {
    photos = active === 'all' ? album : album.filter(p => p.category === active);
    for (const btn of filters) {
      const key = btn.dataset.filter;
      btn.setAttribute('aria-pressed', key === active);
      btn.querySelector('small').textContent = album.length ? (key === 'all' ? album.length : album.filter(p => p.category === key).length) : '';
    }
    const fragment = document.createDocumentFragment();
    photos.slice(0,limit).forEach((photo,index) => {
      const btn = document.createElement('button'), img = new Image(), caption = document.createElement('span');
      btn.type = 'button';
      btn.setAttribute('aria-label', ceremony(photo) + ' · ' + (index+1) + ' / ' + photos.length);
      img.loading = index < 3 ? 'eager' : 'lazy';
      img.alt = '';
      img.onload = () => btn.classList.toggle('wide', img.naturalWidth > img.naturalHeight);
      img.src = photo.url + (index === 0 || photos.length <= 2 ? '.jpg' : '-s.jpg');
      caption.textContent = ceremony(photo);
      btn.append(img);
      if (active === 'all' && photo.category) btn.append(caption);
      btn.onclick = () => show(photo);
      fragment.append(btn);
    });
    grid.replaceChildren(fragment);
    updateStatus();
  }
  function show(photo) {
    current = photo;
    const full = get('full');
    full.alt = ceremony(photo);
    if (full.src !== photo.url + '.jpg') full.src = photo.url + '.jpg';
    get('counter').textContent = (photos.indexOf(photo)+1) + ' / ' + photos.length + '  ·  ' + ceremony(photo);
    get('back').hidden = get('next').hidden = photos.length < 2;
    if (!viewer.open) viewer.showModal();
  }
  function move(delta) {
    show(photos[(photos.indexOf(current)+delta+photos.length)%photos.length]);
  }
  get('next').onclick = () => move(1);
  get('back').onclick = () => move(-1);
  get('close').onclick = () => viewer.close();
  viewer.onkeydown = e => {
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'ArrowLeft') move(-1);
  };
  let start;
  viewer.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null; };
  viewer.ontouchend = e => {
    if (!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5) move(dx<0 ? 1 : -1);
    start=null;
  };
  async function json(url) {
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res = await fetch(url, {signal:ctrl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
      if (!res.ok) throw new Error('feed');
      return await res.json();
    } finally { clearTimeout(timer); }
  }
  async function refresh() {
    if (busy || viewer.open || document.hidden) return;
    busy=true;
    updateStatus();
    try {
      let sha;
      if (Date.now() >= skipApiUntil) {
        try {
          const head = await json(api);
          if (/^[a-f0-9]{40}$/.test(head.object.sha)) sha = head.object.sha;
        } catch (_) { skipApiUntil = Date.now()+300000; }
      }
      if (sha && sha === version) { offline=false; return; }
      const base = raw + (sha || ref) + '/';
      const result = await json(base+'photos.json');
      const entries = result.photos.filter(p => /^[a-f0-9]{24}$/.test(p.id) && Number.isInteger(p.at));
      if (!sha && entries.length < album.length) return;
      if (viewer.open) return;
      if (entries.map(p=>p.id+p.category).join() !== album.map(p=>p.id+p.category).join()) {
        const previous = new Map(album.map(p=>[p.id,p]));
        album = entries.map(p=>({...p, url:previous.get(p.id)?.url || base+p.id}));
        render();
      }
      version=sha;
      offline=false;
    } catch (_) {
      offline=true;
    } finally {
      busy=false;
      updateStatus();
    }
  }
  function language() {
    get('close').setAttribute('aria-label', text('Fermer','Funga'));
    get('next').setAttribute('aria-label',text('Photo suivante','Picha inayofuata'));
    get('back').setAttribute('aria-label',text('Photo précédente','Picha iliyotangulia'));
    render();
  }
  document.addEventListener('langue',language);
  get('more').onclick = () => { limit+=24; render(); };
  get('refresh').onclick=refresh;
  window.addEventListener('online', refresh);
  document.addEventListener('visibilitychange', () => { if (!ended()) refresh(); });
  language();
  refresh();
  setInterval(() => { if (!ended()) refresh(); }, 90000);
})();
