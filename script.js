const names=['Norbert','Biel','Gabriel','Martí','Víctor','Alfonso','Pau','Genís'];for(const name of names){const card=document.createElement('article');card.className='member';const avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=name[0];const label=document.createElement('b');label.textContent=name;card.append(avatar,label);document.querySelector('#members').append(card)}const selector=document.querySelector('#lang');function language(lang){document.documentElement.lang=lang;document.querySelectorAll('[data-ca]').forEach(el=>el.textContent=el.dataset[lang]);selector.value=lang;try{localStorage.setItem('rebentaos-lang',lang)}catch{}}selector.addEventListener('change',()=>language(selector.value));let saved='ca';try{saved=localStorage.getItem('rebentaos-lang')||'ca'}catch{}language(saved==='es'?'es':'ca');

const awardsDate = Date.parse('2027-01-04T22:00:00+01:00');
function updateCountdown(){
 if(document.hidden)return;
 const remaining = Math.max(0, Math.ceil((awardsDate-Date.now())/1000));
 const values = {days:Math.floor(remaining/86400),hours:Math.floor(remaining/3600)%24,minutes:Math.floor(remaining/60)%60,seconds:remaining%60};
 for(const [key,value] of Object.entries(values)) {const element=document.getElementById('cd-'+key);const next=String(value).padStart(2,'0');if(element.textContent!==next)element.textContent=next;}
 document.getElementById('countdown-clock').hidden=remaining===0;
 document.getElementById('countdown-ended').hidden=remaining!==0;
}
updateCountdown();setInterval(updateCountdown,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateCountdown();});

// Actualització automàtica dels últims vídeos; conserva el contingut original si falla.
let videosPending=false;
async function refreshVideos() {
  if(document.hidden||videosPending)return;
  const grid = document.querySelector('#videos .video-grid');
  const template = grid?.querySelector('.video-card');
  if (!template) return;
  videosPending=true;
  try {
    const response = await fetch('https://raw.githubusercontent.com/rebentaos/rebentaos/main/videos.json', {cache: 'no-cache'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const videos = await response.json();
    if (!Array.isArray(videos) || videos.length < 5 || !videos.slice(0,5).every(v => v && /^[A-Za-z0-9_-]{11}$/.test(v.id) && typeof v.title === 'string' && v.title.trim())) return;
    const current=[...grid.querySelectorAll('.video-card')];
    if(current.length===5&&videos.slice(0,5).every((v,i)=>current[i].href==='https://www.youtube.com/watch?v='+v.id&&current[i].querySelector('h3').textContent===v.title.trim()))return;
    if(grid.contains(document.activeElement))return;
    const cards = videos.slice(0,5).map(v => {
      const card = template.cloneNode(true);
      card.href = 'https://www.youtube.com/watch?v=' + v.id;
      card.querySelector('img').src = 'https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg';
      card.querySelector('h3').textContent = v.title.trim();
      const cta = card.querySelector('[data-ca]');
      cta.textContent = cta.dataset[document.documentElement.lang === 'es' ? 'es' : 'ca'];
      return card;
    });
    grid.replaceChildren(...cards);
  } catch (error) {
    console.warn('No s’han pogut actualitzar els vídeos:', error);
  } finally {videosPending=false;}
}
refreshVideos();
setInterval(refreshVideos, 300000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshVideos();});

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
  function translated(el,ca,es){el.dataset.ca=ca;el.dataset.es=es;const next=el.dataset[document.documentElement.lang==='es'?'es':'ca'];if(el.textContent!==next)el.textContent=next;}
  function renderTwitch(data){
    const live=data?.live===true, offline=data?.live===false;
    status.classList.toggle('is-live',live);
    translated(label,live?'EN DIRECTE':offline?'FORA DE LÍNIA':'Estat no disponible',live?'EN DIRECTO':offline?'FUERA DE LÍNEA':'Estado no disponible');
    title.textContent=live&&typeof data.title==='string'?data.title:'';title.hidden=!title.textContent;
    translated(cta,live?'Veure directe ↗':'Veure canal ↗',live?'Ver directo ↗':'Ver canal ↗');
  }
  renderTwitch(null);
  let twitchPending=false;
  async function refreshTwitch(){
    if(document.hidden||twitchPending)return;
    twitchPending=true;
    try{const response=await fetch('https://raw.githubusercontent.com/rebentaos/rebentaos/main/twitch.json',{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();if(typeof data.live!=='boolean')throw Error('Invalid status');renderTwitch(data);}catch{renderTwitch(null);}finally{twitchPending=false;}
  }
  refreshTwitch();setInterval(refreshTwitch,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshTwitch();});
}

// Fitxes dels integrants
const victorCard = [...document.querySelectorAll('#members .member')].find(card => card.querySelector('b')?.textContent === 'Víctor');
if (victorCard) {
  const avatar = victorCard.querySelector('.avatar');
  const photo = document.createElement('img');
  photo.src = 'assets/victor.webp'; photo.alt = 'Víctor'; photo.className = 'member-photo'; photo.loading = 'lazy'; photo.decoding = 'async';
  avatar.replaceChildren(photo);
  const details = document.createElement('div'); details.open = false; details.className = 'member-details';
  const summary = document.createElement('button'); summary.type='button'; summary.setAttribute('aria-expanded','false');
  const label = document.createElement('span');
  const bio = document.createElement('p');
  bio.dataset.ca = "Un noi chill de collons que llegeix llibres de literatura feminista, no beu alcohol, va al gimnàs i fa 1,94 m d’alçada. L’exemple per excel·lència que fa que els Rebentaos no siguin uns rebentaos.";
  bio.dataset.es = "Un tío chill de cojones que lee libros de literatura feminista, no bebe alcohol, va al gimnasio y mide 1,94 m. El ejemplo por excelencia que hace que los Rebentaos no sean unos rebentaos.";
  function updateMemberLabel(){label.dataset.ca=details.open?'Menys informació':'Més informació';label.dataset.es=details.open?'Menos información':'Más información';label.textContent=label.dataset[document.documentElement.lang];}
  const panel=document.createElement('div'); panel.className='member-panel'; const inner=document.createElement('div'); inner.className='member-panel-inner'; inner.append(bio); panel.append(inner); panel.id='victor-bio'; panel.inert=true; summary.setAttribute('aria-controls',panel.id); summary.append(label); details.append(summary,panel); victorCard.append(details);
  bio.textContent=bio.dataset[document.documentElement.lang]; updateMemberLabel(); summary.addEventListener('click',()=>{details.open=!details.open; details.classList.toggle('is-open',details.open); summary.setAttribute('aria-expanded',String(details.open)); panel.inert=!details.open; updateMemberLabel();});
  const style=document.createElement('style'); style.textContent=`#members{align-items:start}.member{align-self:start;min-width:0}.member .avatar{overflow:hidden;position:relative;width:160px;height:160px;max-width:100%;margin-bottom:8px;box-sizing:border-box}.member-photo{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:50% 32%;border-radius:50%;display:block;transform:scale(1.65);transform-origin:50% 32%}.member .avatar:has(.member-photo){border:3px solid var(--wine)}.member>b{font-size:1.2rem}.member-details{margin-top:12px}.member-details button{cursor:pointer;background:var(--wine);color:var(--pearl);border-radius:7px;padding:8px 5px;font-size:.95rem;font-weight:700;list-style:none}.member-details button::-webkit-details-marker{display:none}.member-details button::after{content:' ▾'}.member-details.is-open button::after{content:' ▴'}.member-details button{width:100%;border:0;font-family:inherit}.member-panel{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .55s cubic-bezier(.22,.61,.36,1),opacity .45s ease}.member-panel-inner{min-height:0;overflow:hidden}.member-details.is-open .member-panel{grid-template-rows:1fr;opacity:1}@media(prefers-reduced-motion:reduce){.member-panel{transition:none}}.member-details p{font-size:1rem;line-height:1.5;text-align:left;overflow-wrap:anywhere;margin:12px 0 0}.member-details button:focus-visible{outline:2px solid var(--wine);outline-offset:3px}@media(max-width:700px){.member .avatar{width:65px;height:65px;max-width:65px;margin-bottom:6px}.member>b{font-size:1.05rem}.member-details button{font-size:.82rem}.member-details p{font-size:.88rem}}`; document.head.append(style);
}

const pauCard = [...document.querySelectorAll('#members .member')].find(card => card.querySelector('b')?.textContent === 'Pau');
if (pauCard) {
  const avatar = pauCard.querySelector('.avatar');
  const photo = document.createElement('img');
  photo.src = 'assets/pau.webp'; photo.alt = 'Pau'; photo.className = 'member-photo pau-photo'; photo.loading = 'lazy'; photo.decoding = 'async';
  avatar.replaceChildren(photo);
  const details = document.createElement('div'); details.open = false; details.className = 'member-details';
  const summary = document.createElement('button'); summary.type='button'; summary.setAttribute('aria-expanded','false');
  const label = document.createElement('span');
  const bio = document.createElement('p');
  bio.dataset.ca = "Un dels fundadors dels Rebentaos. Es creu guapo i, per desgràcia, ho és. Un noi molt sexy, encara que amb menys triomfs que la Penya. Es pensa que és el protagonista de la pel·lícula, però ni la seva pròpia família sap qui és. Tot i així, se l'estima igualment.";
  bio.dataset.es = "Uno de los fundadores de los Rebentaos. Se cree guapo y, por desgracia, lo es. Un tío muy sexy, aunque con menos triunfos que la Penya. Se cree el protagonista de la película, pero ni su propia familia sabe quién es. Aun así, se le quiere igualmente.";
  function updateMemberLabel(){label.dataset.ca=details.open?'Menys informació':'Més informació';label.dataset.es=details.open?'Menos información':'Más información';label.textContent=label.dataset[document.documentElement.lang];}
  const panel=document.createElement('div'); panel.className='member-panel'; const inner=document.createElement('div'); inner.className='member-panel-inner'; inner.append(bio); panel.append(inner); panel.id='pau-bio'; panel.inert=true; summary.setAttribute('aria-controls',panel.id); summary.append(label); details.append(summary,panel); pauCard.append(details);
  bio.textContent=bio.dataset[document.documentElement.lang]; updateMemberLabel(); summary.addEventListener('click',()=>{details.open=!details.open; details.classList.toggle('is-open',details.open); summary.setAttribute('aria-expanded',String(details.open)); panel.inert=!details.open; updateMemberLabel();});
}
const pauStyle=document.createElement("style");pauStyle.textContent=".member-photo.pau-photo{transform:none;object-position:center}";document.head.append(pauStyle);

const bielCard = [...document.querySelectorAll('#members .member')].find(card => card.querySelector('b')?.textContent === 'Biel');
if (bielCard) {
  const avatar = bielCard.querySelector('.avatar');
  const photo = document.createElement('img');
  photo.src = 'assets/biel.webp'; photo.alt = 'Biel'; photo.className = 'member-photo biel-photo'; photo.loading = 'lazy'; photo.decoding = 'async';
  avatar.replaceChildren(photo);
  const details = document.createElement('div'); details.open = false; details.className = 'member-details';
  const summary = document.createElement('button'); summary.type='button'; summary.setAttribute('aria-expanded','false');
  const label = document.createElement('span');
  const bio = document.createElement('p');
  bio.dataset.ca = "Un dels fundadors dels Rebentaos. És un espècimen humà de dubtosa estabilitat mental, amb una obsessió preocupant per fer-se el guapo. El nano pensa que serà pilot, però acabarà sent un espantador de noies professional.";
  bio.dataset.es = "Uno de los fundadores de los Rebentaos. Es un espécimen humano de dudosa estabilidad mental, con una obsesión preocupante por hacerse el guapo. El chaval piensa que será piloto, pero acabará siendo un espantador de chicas profesional.";
  function updateMemberLabel(){label.dataset.ca=details.open?'Menys informació':'Més informació';label.dataset.es=details.open?'Menos información':'Más información';label.textContent=label.dataset[document.documentElement.lang];}
  const panel=document.createElement('div'); panel.className='member-panel'; const inner=document.createElement('div'); inner.className='member-panel-inner'; inner.append(bio); panel.append(inner); panel.id='biel-bio'; panel.inert=true; summary.setAttribute('aria-controls',panel.id); summary.append(label); details.append(summary,panel); bielCard.append(details);
  bio.textContent=bio.dataset[document.documentElement.lang]; updateMemberLabel(); summary.addEventListener('click',()=>{details.open=!details.open; details.classList.toggle('is-open',details.open); summary.setAttribute('aria-expanded',String(details.open)); panel.inert=!details.open; updateMemberLabel();});
}

const gabrielCard = [...document.querySelectorAll('#members .member')].find(card => card.querySelector('b')?.textContent === 'Gabriel');
if (gabrielCard) {
  const avatar = gabrielCard.querySelector('.avatar');
  const photo = document.createElement('img');
  photo.src = 'assets/gabriel.webp'; photo.alt = 'Gabriel'; photo.className = 'member-photo gabriel-photo'; photo.loading = 'lazy'; photo.decoding = 'async';
  avatar.replaceChildren(photo);
  const details = document.createElement('div'); details.open = false; details.className = 'member-details';
  const summary = document.createElement('button'); summary.type='button'; summary.setAttribute('aria-expanded','false');
  const label = document.createElement('span');
  const bio = document.createElement('p');
  bio.dataset.ca = "Un noi de dubtosa estabilitat emocional que estudia Dret perquè algú haurà de defensar-lo quan iniciï una rave il·legal amb zazza a la línia 3 del metro de Barcelona. És un romàntic incomprès (perquè no l’estima ningú) i filòsof de barra de bar. Ha sobreviscut a l’Estartit, FM, Vinaròs i Madrid, tot i que encara no se sap ben bé com.";
  bio.dataset.es = "Un chico de dudosa estabilidad emocional que estudia Derecho porque alguien tendrá que defenderlo cuando inicie una rave ilegal con zazza en la línea 3 del metro de Barcelona. Es un romántico incomprendido (porque no lo quiere nadie) y filósofo de barra de bar. Ha sobrevivido a l’Estartit, FM, Vinaròs y Madrid, aunque todavía no se sabe muy bien cómo.";
  function updateMemberLabel(){label.dataset.ca=details.open?'Menys informació':'Més informació';label.dataset.es=details.open?'Menos información':'Más información';label.textContent=label.dataset[document.documentElement.lang];}
  const panel=document.createElement('div'); panel.className='member-panel'; const inner=document.createElement('div'); inner.className='member-panel-inner'; inner.append(bio); panel.append(inner); panel.id='gabriel-bio'; panel.inert=true; summary.setAttribute('aria-controls',panel.id); summary.append(label); details.append(summary,panel); gabrielCard.append(details);
  bio.textContent=bio.dataset[document.documentElement.lang]; updateMemberLabel(); summary.addEventListener('click',()=>{details.open=!details.open; details.classList.toggle('is-open',details.open); summary.setAttribute('aria-expanded',String(details.open)); panel.inert=!details.open; updateMemberLabel();});
}

const newMemberStyle=document.createElement("style");newMemberStyle.textContent=".member-photo.biel-photo,.member-photo.gabriel-photo{transform:none;object-position:center}";document.head.append(newMemberStyle);

const genisCard = [...document.querySelectorAll('#members .member')].find(card => card.querySelector('b')?.textContent === 'Genís');
if (genisCard) {
  const avatar = genisCard.querySelector('.avatar');
  const photo = document.createElement('img');
  photo.src = 'assets/genis.webp'; photo.alt = 'Genís'; photo.className = 'member-photo genis-photo'; photo.loading = 'lazy'; photo.decoding = 'async';
  avatar.replaceChildren(photo);
  const details = document.createElement('div'); details.open = false; details.className = 'member-details';
  const summary = document.createElement('button'); summary.type='button'; summary.setAttribute('aria-expanded','false');
  const label = document.createElement('span');
  const bio = document.createElement('p');
  bio.dataset.ca = "Un dels fundadors dels Rebentaos. Un ésser humà amb una estranya por al sexe femení, encara que molt feminista. Encara no se sap com no s'ha convertit en cérvol de tant Jägermeister que beu (està al límit de l'addicció). No intenta fer-se el guapo ni el sexi, ja que no serviria de res: continuaria sent igual de pringat. Un clar exemple d'un bon rebentao.";
  bio.dataset.es = "Uno de los fundadores de los Rebentaos. Un ser humano con un extraño miedo al sexo femenino, aunque muy feminista. Todavía no se sabe cómo no se ha convertido en ciervo de tanto Jägermeister que bebe (está al límite de la adicción). No intenta hacerse el guapo ni el sexy, ya que no serviría de nada: seguiría siendo igual de pringado. Un claro ejemplo de un buen rebentao.";
  function updateMemberLabel(){label.dataset.ca=details.open?'Menys informació':'Més informació';label.dataset.es=details.open?'Menos información':'Más información';label.textContent=label.dataset[document.documentElement.lang];}
  const panel=document.createElement('div'); panel.className='member-panel'; const inner=document.createElement('div'); inner.className='member-panel-inner'; inner.append(bio); panel.append(inner); panel.id='genis-bio'; panel.inert=true; summary.setAttribute('aria-controls',panel.id); summary.append(label); details.append(summary,panel); genisCard.append(details);
  bio.textContent=bio.dataset[document.documentElement.lang]; updateMemberLabel(); summary.addEventListener('click',()=>{details.open=!details.open; details.classList.toggle('is-open',details.open); summary.setAttribute('aria-expanded',String(details.open)); panel.inert=!details.open; updateMemberLabel();});
}


const genisStyle=document.createElement("style");genisStyle.textContent=".member-photo.genis-photo{transform:none;object-position:center}";document.head.append(genisStyle);


const alfonsoCard = [...document.querySelectorAll('#members .member')].find(card => card.querySelector('b')?.textContent === 'Alfonso');
if (alfonsoCard) {
  const avatar = alfonsoCard.querySelector('.avatar');
  const photo = document.createElement('img');
  photo.src = 'assets/alfonso.webp'; photo.alt = 'Alfonso'; photo.className = 'member-photo alfonso-photo'; photo.loading = 'lazy'; photo.decoding = 'async';
  avatar.replaceChildren(photo);
  const details = document.createElement('div'); details.open = false; details.className = 'member-details';
  const summary = document.createElement('button'); summary.type='button'; summary.setAttribute('aria-expanded','false');
  const label = document.createElement('span');
  const bio = document.createElement('p');
  bio.dataset.ca = "Estudiant d’Administració i Finances, enemic número 1 de la comptabilitat. Rang de Campió al Rocket League (segons ell). Amb 1,80 m d’alçada, és un defensor oficial dels drets de les dones i de les compreses gratuïtes. Amant del català, tot i que el 95 % del seu vocabulari són insults. Persona extremadament amable amb tothom, fins i tot amb gent que no s’ho mereix. Un exemple a seguir per a la societat.";
  bio.dataset.es = "Estudiante de Administración y Finanzas, enemigo número 1 de la contabilidad. Rango de Campeón en Rocket League (según él). Con 1,80 m de altura, es un defensor oficial de los derechos de las mujeres y de las compresas gratuitas. Amante del catalán, aunque el 95 % de su vocabulario son insultos. Persona extremadamente amable con todo el mundo, incluso con quienes no se lo merecen. Un ejemplo a seguir para la sociedad.";
  function updateMemberLabel(){label.dataset.ca=details.open?'Menys informació':'Més informació';label.dataset.es=details.open?'Menos información':'Más información';label.textContent=label.dataset[document.documentElement.lang];}
  const panel=document.createElement('div'); panel.className='member-panel'; const inner=document.createElement('div'); inner.className='member-panel-inner'; inner.append(bio); panel.append(inner); panel.id='alfonso-bio'; panel.inert=true; summary.setAttribute('aria-controls',panel.id); summary.append(label); details.append(summary,panel); alfonsoCard.append(details);
  bio.textContent=bio.dataset[document.documentElement.lang]; updateMemberLabel(); summary.addEventListener('click',()=>{details.open=!details.open; details.classList.toggle('is-open',details.open); summary.setAttribute('aria-expanded',String(details.open)); panel.inert=!details.open; updateMemberLabel();});
}


const alfonsoStyle=document.createElement("style");alfonsoStyle.textContent=".member-photo.alfonso-photo{inset:auto;left:-51%;top:-26%;width:152%;height:152%;max-width:none;object-fit:cover;object-position:50% 34%;transform:none;border-radius:0}";document.head.append(alfonsoStyle);


const norbertCard = [...document.querySelectorAll('#members .member')].find(card => card.querySelector('b')?.textContent === 'Norbert');
if (norbertCard) {
  const avatar = norbertCard.querySelector('.avatar');
  const photo = document.createElement('img');
  photo.src = 'assets/norbert.webp'; photo.alt = 'Norbert'; photo.className = 'member-photo norbert-photo'; photo.loading = 'lazy'; photo.decoding = 'async';
  avatar.replaceChildren(photo);
  const details = document.createElement('div'); details.open = false; details.className = 'member-details';
  const summary = document.createElement('button'); summary.type='button'; summary.setAttribute('aria-expanded','false');
  const label = document.createElement('span');
  const bio = document.createElement('p');
  bio.dataset.ca = "Un dels fundadors dels Rebentaos. La seva primera intervenció va ser dient «cala flys». Avui dia se'l coneix com el creador dels balls de les raves il·legals. És un jugador que es veu poc, ja que es passa tot el dia al laboratori de química, però, quan surt, es converteix en el vertader «loco con la peca». El més català del grup i defensor de la terra.";
  bio.dataset.es = "Uno de los fundadores de los Rebentaos. Su primera intervención fue diciendo «cala flys». Hoy en día se le conoce como el creador de los bailes de las raves ilegales. Es un jugador al que se ve poco, ya que se pasa todo el día en el laboratorio de química, pero, cuando sale, se convierte en el verdadero «loco con la peca». El más catalán del grupo y defensor de la tierra.";
  function updateMemberLabel(){label.dataset.ca=details.open?'Menys informació':'Més informació';label.dataset.es=details.open?'Menos información':'Más información';label.textContent=label.dataset[document.documentElement.lang];}
  const panel=document.createElement('div'); panel.className='member-panel'; const inner=document.createElement('div'); inner.className='member-panel-inner'; inner.append(bio); panel.append(inner); panel.id='norbert-bio'; panel.inert=true; summary.setAttribute('aria-controls',panel.id); summary.append(label); details.append(summary,panel); norbertCard.append(details);
  bio.textContent=bio.dataset[document.documentElement.lang]; updateMemberLabel(); summary.addEventListener('click',()=>{details.open=!details.open; details.classList.toggle('is-open',details.open); summary.setAttribute('aria-expanded',String(details.open)); panel.inert=!details.open; updateMemberLabel();});
}
const norbertStyle=document.createElement('style');norbertStyle.textContent='.member-photo.norbert-photo{inset:auto;left:-78%;top:-75%;width:180%;height:auto;max-width:none;transform:none;border-radius:0}';document.head.append(norbertStyle);



const martiCard = [...document.querySelectorAll('#members .member')].find(card => card.querySelector('b')?.textContent === 'Martí');
if (martiCard) {
  const avatar = martiCard.querySelector('.avatar');
  const photo = document.createElement('img');
  photo.src = 'assets/marti.webp'; photo.alt = 'Martí'; photo.className = 'member-photo marti-photo'; photo.loading = 'lazy'; photo.decoding = 'async';
  avatar.replaceChildren(photo);
  const details = document.createElement('div'); details.open = false; details.className = 'member-details';
  const summary = document.createElement('button'); summary.type='button'; summary.setAttribute('aria-expanded','false');
  const label = document.createElement('span');
  const bio = document.createElement('p');
  bio.dataset.ca = "Un rebentao que està sobreexplotat a la seva feina de cuiner, encara que no ho vulgui acceptar. Ara bé, quan pot sortir, ho dona tot i treu l'alcohòlic que porta dins. Intenta lligar, però siguem realistes: estant en aquest grup, és impossible. Li encanta parlar de política. No se sap si li agrada més beure o debatre amb en Norbert. I, encara que sembli el més gran, sempre serà el més petit, el nostre bebè.";
  bio.dataset.es = "Un rebentao que está sobreexplotado en su trabajo de cocinero, aunque no quiera aceptarlo. Eso sí, cuando puede salir, lo da todo y saca al alcohólico que lleva dentro. Intenta ligar, pero seamos realistas: estando en este grupo, es imposible. Le encanta hablar de política. No se sabe si le gusta más beber o debatir con Norbert. Y, aunque parezca el mayor, siempre será el más pequeño, nuestro bebé.";
  function updateMemberLabel(){label.dataset.ca=details.open?'Menys informació':'Més informació';label.dataset.es=details.open?'Menos información':'Más información';label.textContent=label.dataset[document.documentElement.lang];}
  const panel=document.createElement('div'); panel.className='member-panel'; const inner=document.createElement('div'); inner.className='member-panel-inner'; inner.append(bio); panel.append(inner); panel.id='marti-bio'; panel.inert=true; summary.setAttribute('aria-controls',panel.id); summary.append(label); details.append(summary,panel); martiCard.append(details);
  bio.textContent=bio.dataset[document.documentElement.lang]; updateMemberLabel(); summary.addEventListener('click',()=>{details.open=!details.open; details.classList.toggle('is-open',details.open); summary.setAttribute('aria-expanded',String(details.open)); panel.inert=!details.open; updateMemberLabel();});
}
const martiStyle=document.createElement('style');martiStyle.textContent='.member-photo.marti-photo{inset:auto;left:-97.5%;top:-135%;width:295%;height:auto;max-width:none;transform:none;border-radius:0}';document.head.append(martiStyle);



