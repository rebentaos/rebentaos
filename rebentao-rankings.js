/* v98.1 — opt-in, cloud-backed leaderboards. Clients are not a trusted game server. */
import { validPhoto } from './rebentao-profile.js?v=98.1';
export const WEEK_MS=604800000, WEEK_OFFSET=345600000;
export const weekKey=(time=Date.now())=>'w'+Math.floor((time-WEEK_OFFSET)/WEEK_MS);
const weekNumber=key=>Number(key.slice(1));
const bounded=(v,max=100000000,min=0)=>Number.isFinite(v)?Math.max(min,Math.min(max,Math.floor(v))):min;
const dataOf=s=>s.exists()?s.data():null;
export const categories=[
  {id:'xp',icon:'⭐',ca:'Nivell',es:'Nivel',unit:'xp'},
  {id:'coins',icon:'🪙',ca:'Fortuna',es:'Fortuna',unit:'coins'},
  {id:'collection',icon:'👑',ca:'Col·leccionista',es:'Coleccionista',unit:'collection'},
  {id:'catch',icon:'🥪',ca:'Caça entrepans',es:'Caza bocadillos',unit:'points'},
  {id:'memory',icon:'🧩',ca:'Memòria',es:'Memoria',unit:'moves',lower:true},
  {id:'reflex',icon:'⚡',ca:'Reflexos',es:'Reflejos',unit:'ms',lower:true},
  {id:'hair',icon:'💇',ca:'Operació cabells',es:'Operación pelo',unit:'seconds',lower:true},
  {id:'scroll',icon:'📱',ca:'Scroll infinit',es:'Scroll infinito',unit:'meters'},
  {id:'rave',icon:'🎵',ca:'Rebentao Rave',es:'Rebentao Rave',unit:'points'},
  {id:'gang',icon:'🌃',ca:'Rebentao Gang',es:'Rebentao Gang',unit:'points'},
  {id:'flight',icon:'✈️',ca:'Vol Rebentao',es:'Vuelo Rebentao',unit:'points'},
];
const weeklyCategory={id:'weekly',icon:'🏆',ca:'XP de la setmana',es:'XP de la semana',unit:'weekly'};
export function extractStats(save){
 const stats={xp:bounded(save.xp),coins:bounded(save.coins),collection:new Set(Array.isArray(save.owned)?save.owned:[]).size};
 const records={
  catch:bounded(save.catchBest,1000),memory:bounded(save.memoryBestMoves,10000),
  reflex:bounded(save.reflexBestMs,3000),hair:bounded(save.hairBestMs,100000000),
  scroll:bounded(save.scrollBest),rave:Math.max(0,...Object.entries(save.raveBest||{}).filter(([k])=>/^[0-2]-[0-2]$/.test(k)).map(([,v])=>bounded(v,1000000))),
  gang:bounded(save.gangBest,1000),flight:bounded(save.flightBest)
 };
 for(const [key,value] of Object.entries(records))if(value>0&&(key!=='memory'||value>=6))stats[key]=value;
 return stats;
}
export function outfitString(save){
 return Object.values(save.outfit||{}).filter(v=>typeof v==='string'&&/^[A-Za-z0-9_]{1,30}$/.test(v)).slice(0,8).join('|').slice(0,200);
}
const fingerprint=save=>JSON.stringify([extractStats(save),outfitString(save),save.rankWeek,!!save.rankCreator]);
export function buildRank(save,old,creator,week){
 if(!save)throw Error('link-required');
 // A creator may compete in every category except fortune. Do not write a coin value.
 const isCreator=!!(creator||old?.creator||save.rankCreator);
 const stats=extractStats(save);
 if(isCreator)delete stats.coins;
 const weekly={...(old?.weekly||{})};
 if(save.rankWeek?.key===week){
  const n=bounded(save.rankWeek.xp);
  if(n>0)weekly[week]=Math.max(weekly[week]||0,n);
 }
 return {creator:isCreator,stats,weekly,week,outfit:outfitString(save)};
}
export async function publishRanking(api,db,uid,{join=false,creator=false,localSave=null,now=Date.now()}={}){
 const rankingRef=api.doc(db,'rankings',uid),profileRef=api.doc(db,'profiles',uid),playerRef=api.doc(db,'players',uid);
 return api.runTransaction(db,async tx=>{
  const old=dataOf(await tx.get(rankingRef));
  if(!old&&!join)return null;
  const profile=dataOf(await tx.get(profileRef));
  if(!profile)throw Error('profile-required');
  const player=dataOf(await tx.get(playerRef));
  // Creator mode is local by design; publish only rank fields, never overwrite the private cloud save.
  const source=creator&&localSave?localSave:player?.save;
  const result=buildRank(source,old,creator,weekKey(now));
  if(old){const {updatedAt,...previous}=old;if(JSON.stringify(previous)===JSON.stringify(result))return previous;}
  tx.set(rankingRef,{...result,updatedAt:api.serverTimestamp()});
  return result;
 });
}
function rankField(cat,week){return cat.id==='weekly'?'weekly.'+week:'stats.'+cat.id;}
function rowValue(row,cat,week){return cat.id==='weekly'?row.weekly?.[week]:row.stats?.[cat.id];}
function currentPosition(rows,cat,week){
 let previous,position=0;
 return rows.map((row,i)=>{const v=rowValue(row.data,cat,week);if(i===0||v!==previous)position=i+1;previous=v;return {...row,position};});
}
export function setupRankings({button,getSession,bridge,openProfile,openAccount,syncGame}){
 const t=(ca,es)=>document.documentElement.lang==='es'?es:ca;
 const dlg=document.createElement('dialog');dlg.className='pet-rank-dialog';dlg.setAttribute('aria-labelledby','rank-title');document.body.append(dlg);
 let mode='global',category='xp',gen=0,enrolled=null,enrolledUid=null,lastFingerprint='',lastWeek='',queue=Promise.resolve(),working=false;
 const node=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e};
 const btn=(label,cls,fn)=>{const e=node('button',cls,label);e.type='button';e.addEventListener('click',fn);return e};
 const txt=(ca,es,cls='rank-note')=>node('p',cls,t(ca,es));
 const current=()=>getSession().user?.uid;
 const ref=(api,db,uid)=>api.doc(db,'rankings',uid);
 function shell(){
  dlg.replaceChildren();const head=node('div','rank-head'),title=node('h2','','🏆 '+t('Classificacions','Clasificaciones'));title.id='rank-title';
  const close=btn('✕','rank-close',()=>dlg.close());close.setAttribute('aria-label',t('Tanca','Cerrar'));head.append(title,close);dlg.append(head);
 }
 function show(){if(!dlg.open)dlg.showModal();void render();}
 function errorText(error){
  if(error.message==='profile-required')return t('Crea un perfil abans de participar.','Crea un perfil antes de participar.');
  if(error.message==='link-required')return t('Vincula la partida al núvol abans de participar.','Vincula la partida a la nube antes de participar.');
  if(error.code==='permission-denied')return t('No es pot accedir. Comprova les normes de Firebase v98.1.','No se puede acceder. Comprueba las reglas de Firebase v98.1.');
  return t('No s’ha pogut connectar. Torna-ho a provar.','No se ha podido conectar. Vuelve a intentarlo.');
 }
 function serial(fn){
  const next=queue.catch(()=>{}).then(fn);queue=next.catch(()=>{});return next;
 }
 function update(join=false){
  const session=getSession(),uid=session.user?.uid;
  if(!uid)return Promise.resolve(null);
  return serial(async()=>{
   if(current()!==uid||(!join&&enrolled!==true))return null;
   const result=await publishRanking(session.api,session.db,uid,{join,creator:bridge.rankCreator(),localSave:bridge.rankCreator()?bridge.snapshot():null});
   if(current()===uid){enrolled=!!result;enrolledUid=uid;}
   return result;
  });
 }
 async function refreshEnrollment(){
  const session=getSession(),uid=session.user?.uid;
  enrolled=null;enrolledUid=uid;lastFingerprint='';lastWeek='';
  if(!uid||!session.ready)return;
  try{
   const snap=await session.api.getDocFromServer(ref(session.api,session.db,uid));
   if(current()!==uid)return;
   enrolled=snap.exists();
   if(enrolled&&bridge.rankCreator())await onSaved(bridge.snapshot());
  }catch(e){console.warn('Ranking enrollment unavailable',e.code||e.message);}
 }
 async function onSaved(save){
  if(enrolled!==true||current()!==enrolledUid)return;
  const key=fingerprint(save)+'|'+bridge.rankCreator(),week=weekKey();
  if(key===lastFingerprint&&week===lastWeek)return;
  try{await update();lastFingerprint=key;lastWeek=week;}catch(e){console.warn('Ranking update',e.code||e.message);}
 }
 // Profile photos are loaded only for the rows being shown, never copied into ranking documents.
 async function loadProfile(api,db,uid,cache){
  if(!cache.has(uid))cache.set(uid,(async()=>{try{return dataOf(await api.getDocFromServer(api.doc(db,'profiles',uid)))}catch{return null}})());
  return cache.get(uid);
 }
 function formatted(cat,value){
  const number=new Intl.NumberFormat(document.documentElement.lang==='es'?'es-ES':'ca-ES');
  if(cat.unit==='xp')return t('Nv. ','Nv. ')+(1+Math.floor(value/100))+' · '+number.format(value)+' XP';
  if(cat.unit==='coins')return number.format(value)+' 🪙';
  if(cat.unit==='collection')return number.format(value)+' '+t('peces','piezas');
  if(cat.unit==='moves')return number.format(value)+' '+t('intents','intentos');
  if(cat.unit==='ms')return number.format(value)+' ms';
  if(cat.unit==='seconds')return (value/1000).toFixed(2)+' s';
  if(cat.unit==='meters')return (value/100).toFixed(1)+' m';
  if(cat.unit==='weekly')return number.format(value)+' XP';
  return number.format(value)+' '+t('pts','pts');
 }
 function playerRow(row,profile,cat,week,own=false){
  const item=node('div','rank-row'+(row.position<=3?' rank-medal rank-medal-'+row.position:'')+(own?' rank-own':''));
  const position=node('span','rank-position',['🥇','🥈','🥉'][row.position-1]||'#'+row.position);
  const avatar=node('div','rank-avatar',profile?.username?.slice(0,2).toUpperCase()||'R');
  if(profile?.photo&&validPhoto(profile.photo)){const img=node('img');img.src=profile.photo;img.alt='';avatar.replaceChildren(img);}
  const person=node('div','rank-player');person.append(node('strong','','@'+(profile?.username||t('Jugador','Jugador'))+(own?' · '+t('Tu','Tú'):'')+(row.data.creator?' · 👑 '+t('Creador','Creador'):'')));
  const look=(row.data.outfit||'').split('|').map(id=>bridge.accessoryIcon?.(id)||'').filter(Boolean).join(' ');
  const info=node('small','',[(profile?.petName||''),look].filter(Boolean).join(' · '));person.append(info);
  const score=node('b','rank-value',formatted(cat,rowValue(row.data,cat,week)));item.append(position,avatar,person,score);return item;
 }
 async function queryTop(api,db,cat,week,limit=10){
  const collection=api.collection(db,'rankings'),field=rankField(cat,week);
  const snap=await api.getDocsFromServer(api.query(collection,api.orderBy(field,cat.lower?'asc':'desc'),api.limit(limit)));
  const rows=snap.docs.map(d=>({id:d.id,data:d.data()})).filter(r=>(cat.id!=='coins'||r.data.creator!==true)&&Number.isFinite(rowValue(r.data,cat,week)));
  return currentPosition(rows,cat,week);
 }
 async function ownPosition(api,db,cat,week,mine){
  const value=rowValue(mine,cat,week);
  if((cat.id==='coins'&&mine?.creator)||!Number.isFinite(value))return null;
  const q=api.query(api.collection(db,'rankings'),api.where(rankField(cat,week),cat.lower?'<':'>',value));
  return 1+(await api.getCountFromServer(q)).data().count;
 }
 const weekLabel=week=>{
  const start=new Date(weekNumber(week)*WEEK_MS+WEEK_OFFSET),end=new Date(start.getTime()+6*86400000);
  const fmt=new Intl.DateTimeFormat(document.documentElement.lang==='es'?'es-ES':'ca-ES',{day:'numeric',month:'short',timeZone:'UTC'});
  return fmt.format(start)+' – '+fmt.format(end);
 };
 async function render(){
  const g=++gen,session=getSession(),uid=session.user?.uid,{api,db}=session;
  const alive=()=>g===gen&&dlg.open&&current()===uid;
  shell();
  if(!session.ready){dlg.append(txt(session.failed?'Firebase no disponible.':'Connectant…',session.failed?'Firebase no disponible.':'Conectando…'));return;}
  if(!uid){
   dlg.append(txt('Inicia sessió per veure el podi dels Rebentaos.','Inicia sesión para ver el podio de los Rebentaos.'),btn(t('Inicia sessió','Iniciar sesión'),'rank-primary',()=>{dlg.close();openAccount();}));return;
  }
  const tabs=node('div','rank-tabs');
  for(const [id,ca,es] of [['global','Global','Global'],['weekly','Setmanal','Semanal'],['history','Historial','Historial']]){
   const b=btn(t(ca,es),'rank-tab',()=>{mode=id;void render()});b.setAttribute('aria-pressed',String(mode===id));tabs.append(b);
  }dlg.append(tabs);
  let cat=mode==='global'?categories.find(c=>c.id===category)||categories[0]:weeklyCategory;
  if(mode==='global'){
   const field=node('label','rank-category-label',t('Classificació','Clasificación')),select=node('select','rank-category');
   for(const c of categories){const option=node('option','',c.icon+' '+t(c.ca,c.es));option.value=c.id;select.append(option);}select.value=cat.id;
   select.addEventListener('change',()=>{category=select.value;void render();});field.append(select);dlg.append(field);
   if(cat.id==='reflex')dlg.append(txt('Mitjana de 5 rondes vàlides; menys temps és millor.','Media de 5 rondas válidas; menos tiempo es mejor.'));
   if(cat.id==='rave')dlg.append(txt('Millor puntuació entre totes les cançons i dificultats.','Mejor puntuación entre todas las canciones y dificultades.'));
  }else if(mode==='weekly')dlg.append(node('div','rank-week',weekLabel(weekKey())),txt('XP guanyada aquesta setmana. Dilluns a les 00:00 UTC comença una altra.','XP ganada esta semana. Cada lunes a las 00:00 UTC empieza otra.'));
  else dlg.append(txt('Podis de les 8 setmanes acabades. Els resultats es basen en els perfils que continuen participant.','Podios de las 8 semanas terminadas. Los resultados se basan en los perfiles que siguen participando.'));
  const control=node('div','rank-enroll'),body=node('div','rank-results'),wait=txt('Carregant classificació…','Cargando clasificación…');body.append(wait);dlg.append(control,body);
  let mine=null,profile=null;const cache=new Map();
  try{
   [mine,profile]=await Promise.all([api.getDocFromServer(ref(api,db,uid)).then(dataOf),loadProfile(api,db,uid,cache)]);
   if(!alive())return;
   enrolled=!!mine;enrolledUid=uid;
   if(mine&&bridge.rankCreator()){
    mine=await update();if(!alive())return;
   }
   if(!profile){
    control.append(txt('Crea el teu perfil per competir amb nom i foto.','Crea tu perfil para competir con nombre y foto.'),btn(t('Crea el perfil','Crear perfil'),'rank-primary',()=>{dlg.close();openProfile();}));
   }else if(!mine){
    control.append(txt('Participació voluntària: es mostraran el perfil, les puntuacions, les monedes (excepte creadors) i els accessoris equipats. Pots sortir-ne quan vulguis.','Participación voluntaria: se mostrarán tu perfil, tus puntuaciones, monedas (excepto creadores) y accesorios equipados. Puedes salir cuando quieras.'));
    control.append(btn(t('Participa a la classificació','Participar en la clasificación'),'rank-primary',async()=>{
     if(working)return;working=true;control.querySelectorAll('button').forEach(b=>b.disabled=true);
     try{await syncGame?.();if(current()!==uid)return;await update(true);if(alive())void render();}catch(e){if(alive()){control.append(node('p','rank-error',errorText(e)));control.append(btn(t('Obre el compte','Abrir mi cuenta'),'rank-secondary',()=>{dlg.close();openAccount();}));control.querySelectorAll('button').forEach(b=>b.disabled=false);}}finally{working=false;}
    }));
   }else{
    control.append(txt(mine.creator?'👑 Creador · Participes en tot excepte Fortuna':'✓ Participes · S’actualitza amb la partida del núvol.',
      mine.creator?'👑 Creador · Participas en todo excepto Fortuna':'✓ Participas · Se actualiza con tu partida en la nube.'));
    const actions=node('div','rank-actions');
    actions.append(btn(t('Actualitza','Actualizar'),'rank-secondary',async()=>{if(working)return;working=true;try{await syncGame?.();if(current()!==uid)return;await update();if(alive())void render()}catch(e){if(alive())control.append(node('p','rank-error',errorText(e)))}finally{working=false;}}));
    actions.append(btn(t('Deixa de participar','Dejar de participar'),'rank-secondary',async()=>{
     if(working||!confirm(t('Eliminar les teves dades de la classificació i els podis? La partida i el perfil es conserven.','¿Eliminar tus datos de la clasificación y los podios? Tu partida y perfil se conservan.')))return;
     working=true;enrolled=false;
     try{await serial(async()=>{if(current()===uid)await api.deleteDoc(ref(api,db,uid));});if(alive())void render();}
     catch(e){enrolled=true;if(alive())control.append(node('p','rank-error',errorText(e)))}finally{working=false;}
    }));control.append(actions);
   }
   if(mode==='history'){
    const weeks=Array.from({length:8},(_,i)=>'w'+(weekNumber(weekKey())-i-1));
    const histories=await Promise.all(weeks.map(async week=>({week,rows:await queryTop(api,db,weeklyCategory,week,3)})));
    const medals=[0,0,0];for(const h of histories)for(const r of h.rows)if(r.id===uid&&r.position<=3)medals[r.position-1]++;
    if(!alive())return;body.replaceChildren(node('h3','','🏅 '+t('Els teus trofeus · últimes 8 setmanes','Tus trofeos · últimas 8 semanas')));
    const summary=node('div','rank-trophies');medals.forEach((v,i)=>summary.append(node('span','',['🥇','🥈','🥉'][i]+' '+v)));body.append(summary);
    for(const h of histories){
     if(!alive())return;
     const section=node('section','rank-history');section.append(node('h3','',weekLabel(h.week)));
     if(!h.rows.length)section.append(txt('Encara no hi ha guanyadors.','Todavía no hay ganadores.'));
     for(const r of h.rows){const p=await loadProfile(api,db,r.id,cache);if(!alive())return;if(p)section.append(playerRow(r,p,weeklyCategory,h.week,r.id===uid));}
     body.append(section);
    }return;
   }
   const week=weekKey(),rows=await queryTop(api,db,cat,week);
   if(!alive())return;
   body.replaceChildren(node('h3','','🏅 '+t('Top 10','Top 10')));
   if(!rows.length)body.append(txt('Encara no hi ha puntuacions. Sigues el primer!','Todavía no hay puntuaciones. ¡Sé el primero!'));
   const profiles=await Promise.all(rows.map(r=>loadProfile(api,db,r.id,cache)));
   if(!alive())return;
   for(let i=0;i<rows.length;i++)if(profiles[i])body.append(playerRow(rows[i],profiles[i],cat,week,rows[i].id===uid));
   if(mine&&profile&&!rows.some(r=>r.id===uid)){
    const pos=await ownPosition(api,db,cat,week,mine);
    if(!alive())return;
    if(pos){body.append(node('h3','','📍 '+t('La teva posició','Tu posición')),playerRow({id:uid,data:mine,position:pos},profile,cat,week,true));}
    else if(cat.id==='coins'&&mine.creator)body.append(txt('El mode creador no participa a Fortuna.','El modo creador no participa en Fortuna.'));
    else body.append(txt('En aquesta categoria encara no tens rècord.','Todavía no tienes récord en esta categoría.'));
   }

  }catch(e){if(alive()){body.replaceChildren(node('p','rank-error',errorText(e)),btn(t('Reintenta','Reintentar'),'rank-secondary',render));}}
 }
 button.addEventListener('click',show);
 dlg.addEventListener('close',()=>{gen++;});
 window.addEventListener('pet-profile-changed',()=>{void refreshEnrollment();if(dlg.open)void render();});
 window.addEventListener('pet-creator-active',()=>{if(enrolled)void onSaved(bridge.snapshot());});
 // Local creator progress is ranked separately from the intentionally paused cloud backup.
 function returnLocalSync(){
  if(bridge.rankCreator()&&enrolled)void onSaved(bridge.snapshot());
 }
 setInterval(returnLocalSync,60000);
 window.addEventListener('online',returnLocalSync);
 return {onSaved,authChanged(){void refreshEnrollment();if(dlg.open)void render();},unavailable(){if(dlg.open)void render();}};
}
