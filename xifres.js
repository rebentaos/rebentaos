(() => {
  const $ = id => document.getElementById(id);
  const state = {youtube:null,catalog:null,twitch:null};
  const ca = () => document.documentElement.lang !== 'es';
  const t = (c,e) => ca() ? c : e;
  const n = value => typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? new Intl.NumberFormat(ca()?'ca-ES':'es-ES').format(value) : '—';
  const make = (tag, cls, txt) => {
    const node = document.createElement(tag);
    if(cls) node.className = cls;
    if(txt != null) node.textContent = txt;
    return node;
  };
  function seasonNumber(title) {
    const match = title.match(/\bREBENTAOS\s*[-–—:]?\s*(\d+)\b/i);
    return match ? Number(match[1]) : /^AMETLLA\b.*#\s*\d+/iu.test(title) ? 1 : null;
  }
  function render() {
    const y = state.youtube;
    $('subscribers').textContent = n(y?.subscribers);
    $('views').textContent = n(y?.views);
    $('uploads').textContent = n(y?.uploads);
    const date = y?.updatedAt ? new Date(y.updatedAt) : null;
    $('yt-update').textContent = date && !Number.isNaN(date.getTime())
      ? t('Última actualització: ','Última actualización: ')+new Intl.DateTimeFormat(ca()?'ca-ES':'es-ES',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Madrid'}).format(date)
      : t('Estadístiques pendents d’actualitzar.','Estadísticas pendientes de actualizar.');
    if(Array.isArray(state.catalog)) {
      const known = state.catalog.filter(v=>typeof v?.title==='string' && seasonNumber(v.title)!==null);
      $('seasons').textContent = n(new Set(known.map(v=>seasonNumber(v.title))).size);
      $('episodes').textContent = n(new Set(known.map(v=>v.id)).size);
    }
    const rank = $('ranking');
    rank.replaceChildren();
    const top = Array.isArray(y?.topVideos) ? y.topVideos.filter(v=>v && /^[\w-]{11}$/.test(v.id) && typeof v.title==='string' && Number.isFinite(v.views)).slice(0,3) : [];
    top.forEach((v,i)=>{
      const li=make('li'), a=make('a','rank-card');
      a.href='https://www.youtube.com/watch?v='+v.id;
      a.target='_blank';a.rel='noopener noreferrer';
      const img=make('img');img.src='https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg';img.alt='';img.loading='lazy';img.decoding='async';img.width=320;img.height=180;
      const count=make('div','rank-count',n(v.views));
      count.append(make('span','',t('visualitzacions','visualizaciones')));
      a.append(make('span','rank-number',String(i+1)),img,make('span','rank-title',v.title),count);
      li.append(a);rank.append(li);
    });
    $('ranking-status').textContent=top.length?'':t('El rànquing s’ampliarà quan arribin les estadístiques.','El ranking aparecerá cuando lleguen las estadísticas.');
    const tw=state.twitch;
    const live=tw?.live===true;
    $('twitch-state').dataset.live=String(live);
    $('twitch-state').textContent= typeof tw?.live!=='boolean'?t('Estat no disponible','Estado no disponible'):live?t('En directe','En directo'):t('Fora de directe','Fuera de directo');
    $('tw-followers').textContent = n(tw?.followers);
    $('tw-subs').textContent = n(tw?.subscribers);
    $('tw-viewers').textContent = n(tw?.live === false ? 0 : tw?.viewers);
    const notes = [];
    if (!Number.isFinite(tw?.followers) || !Number.isFinite(tw?.subscribers)) notes.push(t('Seguidors o subscripcions pendents d’autoritzar.','Seguidores o suscripciones pendientes de autorizar.'));
    if (tw?.followersSource === 'manual' || tw?.subscribersSource === 'manual') notes.push(t('Algunes xifres s’actualitzen manualment.','Algunas cifras se actualizan manualmente.'));
    $('tw-stats-note').textContent = notes.join(' ');
    $('twitch-detail').textContent=live?[tw.title,typeof tw.viewers==='number'?n(tw.viewers)+' '+t('espectadors','espectadores'):''].filter(Boolean).join(' · '):'';
  }
  async function get(key,path) {
    const urls = key === 'twitch' ? ['https://raw.githubusercontent.com/rebentaos/rebentaos/main/twitch.json',path] : [path];
    for (const url of urls) {
      try {const response=await fetch(url,{cache:'no-cache'});if(!response.ok)throw Error('not available');state[key]=await response.json();break;} catch {}
    }
    render();
  }
  document.querySelector('#lang')?.addEventListener('change',render);
  render();
  get('youtube','youtube-stats.json');
  get('catalog','series.json');
  get('twitch','twitch.json');
  setInterval(()=>{if(!document.hidden)get('twitch','twitch.json');},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)get('twitch','twitch.json');});
})();


