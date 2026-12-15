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
