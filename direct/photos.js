(() => {
  'use strict';
  const get = name => document.getElementById('photos-' + name);
  const text = (fr, sw) => window.langue() === 'sw' ? sw : fr;
  const raw = 'https://raw.githubusercontent.com/JackMutobu/SarahAndJ/';
  const ref = 'refs/heads/photos-en-direct';
  const api = 'https://api.github.com/repos/JackMutobu/SarahAndJ/git/' + ref;
  const ended = () => Date.now() >= Date.parse('2026-12-20T02:00:00+02:00');
  const grid = get('grid'), viewer = get('view'), status = get('status');
  const clock = new Intl.DateTimeFormat('fr-FR', {timeZone: window.SITE.fuseau, hour:'2-digit', minute:'2-digit',hourCycle:'h23'});
  let photos = [], limit = 24, current, version = '', busy = false, offline = false, skipApiUntil = 0;
  function label(photo) {
    return text('Photo du mariage à ', 'Picha ya harusi saa ') + clock.format(photo.at * 1000) + ' · Bunia';
  }
  function updateStatus() {
    const n = photos.length;
    const count = text(n + (n === 1 ? ' photo' : ' photos'), 'Picha ' + n);
    status.dataset.state = offline ? 'offline' : ended() ? 'done' : 'online';
    status.textContent = offline ? text('Connexion interrompue', 'Muunganisho umekatika') :
      busy ? text('Chargement…', 'Inapakia…') :
      ended() ? count : (n ? count + ' · ' : '') + text('Mise à jour automatique', 'Picha zinaongezwa kiotomatiki');
    get('empty').hidden = !!n || offline || busy || ended();
    get('refresh').disabled = busy;
    get('more').hidden = limit >= n;
  }
  function render() {
    const fragment = document.createDocumentFragment();
    photos.slice(0,limit).forEach(photo => {
      const btn = document.createElement('button'), img = new Image(), time = document.createElement('time');
      btn.type = 'button';
      btn.setAttribute('aria-label', label(photo));
      img.loading = 'lazy';
      img.alt = '';
      img.src = photo.url + '-s.jpg';
      time.dateTime = new Date(photo.at * 1000).toISOString();
      time.textContent = clock.format(photo.at * 1000);
      btn.append(img,time);
      btn.onclick = () => show(photo);
      fragment.append(btn);
    });
    grid.replaceChildren(fragment);
    updateStatus();
  }
  function show(photo) {
    current = photo;
    const full = get('full');
    full.alt = label(photo);
    if (full.src !== photo.url + '.jpg') full.src = photo.url + '.jpg';
    get('counter').textContent = (photos.indexOf(photo)+1) + ' / ' + photos.length + '  ·  ' + clock.format(photo.at*1000) + ' Bunia';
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
      if (!sha && entries.length < photos.length) return;
      if (viewer.open) return;
      if (entries.map(p=>p.id).join() !== photos.map(p=>p.id).join()) {
        const previous = new Map(photos.map(p=>[p.id,p]));
        photos = entries.map(p=>previous.get(p.id) || {...p,url:base+p.id});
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
