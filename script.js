const names=['Norbert','Biel','Gabriel','Martí','Victor','Alfonso','Pau','Genís'];for(const name of names){const card=document.createElement('article');card.className='member';const avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=name[0];const label=document.createElement('b');label.textContent=name;card.append(avatar,label);document.querySelector('#members').append(card)}const selector=document.querySelector('#lang');function language(lang){document.documentElement.lang=lang;document.querySelectorAll('[data-ca]').forEach(el=>el.textContent=el.dataset[lang]);selector.value=lang;try{localStorage.setItem('rebentaos-lang',lang)}catch{}}selector.addEventListener('change',()=>language(selector.value));let saved='ca';try{saved=localStorage.getItem('rebentaos-lang')||'ca'}catch{}language(saved==='es'?'es':'ca');

const awardsDate = Date.parse('2027-01-04T22:00:00+01:00');
function updateCountdown(){
 const remaining = Math.max(0, Math.ceil((awardsDate-Date.now())/1000));
 const values = {days:Math.floor(remaining/86400),hours:Math.floor(remaining/3600)%24,minutes:Math.floor(remaining/60)%60,seconds:remaining%60};
 for(const [key,value] of Object.entries(values)) document.getElementById('cd-'+key).textContent=String(value).padStart(2,'0');
 document.getElementById('countdown-clock').hidden=remaining===0;
 document.getElementById('countdown-ended').hidden=remaining!==0;
}
updateCountdown();setInterval(updateCountdown,1000);

// Actualització automàtica dels últims vídeos; conserva el contingut original si falla.
async function refreshVideos() {
  const grid = document.querySelector('#videos .video-grid');
  const template = grid?.querySelector('.video-card');
  if (!template) return;
  try {
    const response = await fetch('https://raw.githubusercontent.com/rebentaos/rebentaos/main/videos.json', {cache: 'no-store'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const videos = await response.json();
    if (!Array.isArray(videos) || videos.length < 5 || !videos.slice(0,5).every(v => v && /^[A-Za-z0-9_-]{11}$/.test(v.id) && typeof v.title === 'string' && v.title.trim())) return;
    const cards = videos.slice(0,5).map(v => {
      const card = template.cloneNode(true);
      card.href = 'https://www.youtube.com/watch?v=' + v.id;
      card.querySelector('img').src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg';
      card.querySelector('h3').textContent = v.title.trim();
      const cta = card.querySelector('[data-ca]');
      cta.textContent = cta.dataset[document.documentElement.lang === 'es' ? 'es' : 'ca'];
      return card;
    });
    grid.replaceChildren(...cards);
  } catch (error) {
    console.warn('No s’han pogut actualitzar els vídeos:', error);
  }
}
refreshVideos();
setInterval(refreshVideos, 300000);

// Estat de Twitch, sense exposar credencials.
const twitchCard = document.querySelector('.social-card[href="https://www.twitch.tv/rebentaos_gayming"]');
if (twitchCard) {
  const style = document.createElement('style');
  style.textContent = `.twitch-state{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:.72rem;font-weight:800;line-height:1.3;margin:4px 0}.twitch-dot{width:8px;height:8px;border-radius:50%;background:#999;flex:none}.twitch-state.is-live .twitch-dot{background:#e53935;animation:twitchPulse 1.5s infinite}.twitch-state.is-live{color:inherit}.twitch-title{font-size:.8rem;overflow-wrap:anywhere;margin:2px 0 6px}@keyframes twitchPulse{50%{opacity:.35}}@media(prefers-reduced-motion:reduce){.twitch-dot{animation:none!important}}`;
  document.head.append(style);
  const status = document.createElement('div'); status.className='twitch-state'; status.setAttribute('role','status');
  const dot = document.createElement('span'); dot.className='twitch-dot'; dot.setAttribute('aria-hidden','true');
  const label = document.createElement('span'); status.append(dot,label);
  const title = document.createElement('div'); title.className='twitch-title'; title.hidden=true;
  const handle = twitchCard.querySelector('.social-handle'); handle.after(status,title);
  const cta = twitchCard.querySelector('.social-cta');
  function translated(el,ca,es){el.dataset.ca=ca;el.dataset.es=es;el.textContent=el.dataset[document.documentElement.lang==='es'?'es':'ca'];}
  function renderTwitch(data){
    const live=data?.live===true, offline=data?.live===false;
    status.classList.toggle('is-live',live);
    translated(label,live?'EN DIRECTE':offline?'FORA DE LÍNIA':'Estat no disponible',live?'EN DIRECTO':offline?'FUERA DE LÍNEA':'Estado no disponible');
    title.textContent=live&&typeof data.title==='string'?data.title:'';title.hidden=!title.textContent;
    translated(cta,live?'Veure directe ↗':'Veure canal ↗',live?'Ver directo ↗':'Ver canal ↗');
  }
  renderTwitch(null);
  async function refreshTwitch(){
    try{const response=await fetch('https://raw.githubusercontent.com/rebentaos/rebentaos/main/twitch.json',{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();if(typeof data.live!=='boolean')throw Error('Invalid status');renderTwitch(data);}catch{renderTwitch(null);}
  }
  refreshTwitch();setInterval(refreshTwitch,60000);
}
