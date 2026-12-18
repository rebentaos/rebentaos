'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const HOME='https://rebentaos.github.io/rebentaos/';
const TOPIC='rebentaos_avisos_v1';
const WORKER='rebentaos-push-worker-v1';
const clip=(s,n)=>String(s??'').trim().slice(0,n).replace(/[\uD800-\uDBFF]$/,'');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function safeURL(s){
  const u=new URL(String(s||HOME));
  if(u.protocol!=='https:'||u.username||u.password||u.href.length>512)throw Error('Enlace no válido');
  return u.href;
}
function event(title,body,url,source,now=Date.now()){
  return {title:clip(title,100),body:clip(body,240),url:safeURL(url),source,status:'pending',createdAt:now};
}
function detect(videos,twitch,old,now=Date.now()){
  const out=[], next={...old};
  if(Array.isArray(videos)&&videos.length&&videos.every(v=>v&&/^[A-Za-z0-9_-]{11}$/.test(v.id))){
    const ids=videos.map(v=>v.id),seen=new Set(Array.isArray(old.videos)?old.videos:[]);
    // First run only establishes the baseline; no spam about old uploads.
    if(Array.isArray(old.videos)){
      for(const v of [...videos].reverse())if(!seen.has(v.id)){
        out.push(['video_'+v.id,event('Nou vídeo dels Rebentaos!',v.title||'Ja disponible a YouTube.','https://www.youtube.com/watch?v='+v.id,'youtube',now)]);
      }
    }
    next.videos=[...new Set([...ids,...seen])].slice(0,200);
  }
  if(twitch&&typeof twitch.live==='boolean'){
    const identity=twitch.streamId||twitch.startedAt||null;
    const isNew=twitch.live&&(old.live===false||(identity&&old.live===true&&old.streamIdentity&&old.streamIdentity!==identity));
    if(isNew){
      const id='twitch_'+(identity?hash(String(identity)).slice(0,24):String(now));
      out.push([id,event('Els Rebentaos estan en directe!',twitch.title||'Vine a Twitch!','https://www.twitch.tv/rebentaos_gayming','twitch',now)]);
    }
    next.live=twitch.live;next.streamIdentity=identity;
  }
  return {out,next};
}
function readJSON(file){try{return JSON.parse(fs.readFileSync(file,'utf8'))}catch{return null}}
function payload(item,id,platform){
  if(typeof item.title!=='string'||typeof item.body!=='string'||!item.title.trim()||!item.body.trim()||item.title.length>200||item.body.length>480)throw Error('Contenido no válido');
  const url=safeURL(item.url);
  const title=clip(item.title,100),body=clip(item.body,240);
  const message={notification:{title,body},data:{url,eventId:id}};
  if(platform==='web')message.webpush={headers:{TTL:item.source==='twitch'?'1800':'86400',Urgency:'high'},notification:{icon:HOME+'app-icon-192.png',badge:HOME+'app-icon-192.png',tag:id},fcmOptions:{link:url}};
  else message.android={priority:'high',ttl:item.source==='twitch'?1800000:86400000,notification:{channelId:'rebentaos_avisos',tag:id}};
  return message;
}
async function latestYouTube(){
  const key=process.env.YOUTUBE_API_KEY;
  if(!key)return null;
  const api=async(endpoint,params)=>{
    const u=new URL('https://www.googleapis.com/youtube/v3/'+endpoint);
    for(const [k,v] of Object.entries({...params,key}))u.searchParams.set(k,v);
    const r=await fetch(u,{signal:AbortSignal.timeout(20000)});
    if(!r.ok)throw Error('YouTube HTTP '+r.status);
    return r.json();
  };
  const channel=await api('channels',{part:'contentDetails',id:'UCDS4FxMOqNVoZkriMrbiziA'});
  const playlist=channel.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if(!playlist)throw Error('Sin lista de subidas');
  const list=await api('playlistItems',{part:'contentDetails',playlistId:playlist,maxResults:'50'});
  const ids=list.items.map(v=>v.contentDetails.videoId);
  if(!ids.length)return [];
  const details=await api('videos',{part:'snippet,status',id:ids.join(',')});
  const byId=new Map(details.items.map(v=>[v.id,v]));
  return ids.map(id=>byId.get(id)).filter(v=>v&&v.status.privacyStatus==='public'&&v.snippet.liveBroadcastContent==='none').map(v=>({id:v.id,title:v.snippet.title}));
}
// Use explicit HTTPS requests rather than a persistent RTDB socket. Every database
// operation is awaited, with its HTTP status checked and a bounded timeout.
function restDatabase(base,credential,fetcher=fetch){
  let accessToken='',validUntil=0;
  async function request(parts,method='GET',body,extraHeaders={}){
    if(!accessToken||Date.now()>=validUntil){
      const token=await credential.getAccessToken();
      if(!token.access_token)throw Error('No se obtuvo un token de servicio');
      accessToken=token.access_token;validUntil=Date.now()+Math.max(0,Number(token.expires_in||3600)-60)*1000;
    }
    const url=new URL(base+'/'+parts.map(encodeURIComponent).join('/')+'.json');
    // Match the permission boundary used by the earlier Admin SDK.
    url.searchParams.set('auth_variable_override',JSON.stringify({uid:WORKER}));
    const headers={Authorization:'Bearer '+accessToken,...extraHeaders};
    if(body!==undefined)headers['Content-Type']='application/json';
    const response=await fetcher(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(25000),redirect:'error'});
    if(response.status===412)return {conflict:true};
    if(!response.ok){
      // Never print credentials, registration tokens, or the database response body.
      await response.text().catch(()=>{});
      const error=Error('Realtime Database HTTP '+response.status+' ('+method+' '+parts.slice(0,2).join('/')+')');
      error.code='RTDB_HTTP_'+response.status;throw error;
    }
    const json=await response.json();
    return {value:json,etag:response.headers.get('etag')};
  }
  function ref(parts){
    return {
      child:key=>ref([...parts,key]),
      get:async()=>{const r=await request(parts);return {val:()=>r.value}},
      set:async value=>{await request(parts,'PUT',value)},
      update:async value=>{await request(parts,'PATCH',value)},
      remove:async()=>{await request(parts,'DELETE')},
      transaction:async mutate=>{
        for(let i=0;i<5;i++){
          const before=await request(parts,'GET',undefined,{'X-Firebase-ETag':'true'});
          const next=mutate(before.value);
          if(next===undefined)return {committed:false};
          if(!before.etag)throw Error('Realtime Database no devolvió ETag');
          const result=await request(parts,'PUT',next,{'if-match':before.etag});
          if(!result.conflict)return {committed:true};
        }
        throw Error('Conflicto al reservar aviso');
      }
    };
  }
  return {ref:key=>ref([key])};
}
async function main(){
  const {initializeApp,cert,deleteApp}=require('firebase-admin/app');
  const {getMessaging}=require('firebase-admin/messaging');
  const credentials=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT||'{}');
  if(credentials.project_id!=='rebentaos-awards'||!credentials.private_key)throw Error('Falta el secreto FIREBASE_SERVICE_ACCOUNT correcto');
  const config=fs.readFileSync('push-config.js','utf8');
  const dbUrl=/databaseURL:\s*"([^"]+)"/.exec(config)?.[1];
  if(!dbUrl||!/^https:\/\/[a-z0-9-]+(?:\.firebaseio\.com|\.[a-z0-9-]+\.firebasedatabase\.app)$/.test(dbUrl))throw Error('Configura databaseURL');
  const credential=cert(credentials);
  const app=initializeApp({credential,projectId:credentials.project_id});
  const db=restDatabase(dbUrl,credential),root=db.ref('rebentaosPush'),queue=root.child('queue'),messaging=getMessaging(app);
  console.log('Rebentaos notificaciones v78: conectando con Firebase mediante HTTPS.');
  try{
    const old=(await root.child('state').get()).val()||{};
    console.log('Lectura de estado: OK.');
    let videos=null;
    try{videos=await latestYouTube()}catch(e){console.warn('No se pudo consultar YouTube: se reintentará en la próxima ejecución.')}
    if(!videos)console.warn('YouTube sin datos; no se modifica su estado.');
    const {out,next}=detect(videos,readJSON('twitch.json'),old);
    for(const [id,data] of out)await queue.child(id).transaction(v=>v===null?data:undefined);
    await root.child('state').set(next);
    console.log('Estado actualizado. Novedades detectadas:',out.length);
    const records=(await root.child('webTokens').get()).val()||{};
    const tokens=[];
    const cutoff=Date.now()-1000*60*60*24*90;
    for(const [id,r] of Object.entries(records)){
      if(!r||typeof r.token!=='string'||id!==hash(r.token)||r.updatedAt<cutoff){
        await root.child('webTokens').child(id).remove();continue;
      }
      tokens.push({id,token:r.token});
    }
    const pending=(await queue.get()).val()||{};
    console.log('Dispositivos web registrados:',tokens.length,'| Avisos pendientes:',Object.values(pending).filter(x=>x?.status==='pending').length);
    for(const [id,item] of Object.entries(pending).sort((a,b)=>(a[1].createdAt||0)-(b[1].createdAt||0))){
      if(item.status!=='pending'){
        // Keep 30 days of history; do not silently retry a potentially delivered send.
        if(item.status==='processing'&&Date.now()-Number(item.claimedAt||0)>3600000)await queue.child(id).update({status:'partial',finishedAt:Date.now(),reason:'Resultado no confirmado; posible envío.'});
        if(item.status!=='processing'&&item.createdAt<Date.now()-30*86400000)await queue.child(id).remove();
        continue;
      }
      const claim=await queue.child(id).transaction(v=>v?.status==='pending'?{...v,status:'processing',claimedAt:Date.now()}:undefined);
      if(!claim.committed)continue;
      let sent=0,failed=0,android=false;
      try{
        const web=payload(item,id,'web'),native=payload(item,id,'android');
        if(item.source==='twitch'&&Date.now()-item.createdAt>30*60000)throw Error('Aviso de directo caducado');
        try{await messaging.send({...native,topic:TOPIC});android=true}catch(e){console.warn('FCM Android:',e.code||e.name)}
        for(let i=0;i<tokens.length;i+=500){
          const batch=tokens.slice(i,i+500);
          try{
            const result=await messaging.sendEachForMulticast({...web,tokens:batch.map(r=>r.token)});
            sent+=result.successCount;failed+=result.failureCount;
            for(let j=0;j<result.responses.length;j++){
              const code=result.responses[j].error?.code;
              if(code)console.warn('FCM web respuesta:',code);
              if(code==='messaging/registration-token-not-registered'||code==='messaging/invalid-registration-token')await root.child('webTokens').child(batch[j].id).remove();
            }
          }catch(e){failed+=batch.length;console.warn('FCM web:',e.code||e.name)}
        }
        const status=android&&!failed?'sent':(android||sent?'partial':'failed');
        await queue.child(id).update({status,finishedAt:Date.now(),webAccepted:sent,webFailed:failed,androidAccepted:android});
        console.log('Aviso procesado:',id,status,'web aceptadas:',sent,'web fallidas:',failed,'tema Android aceptado:',android);
      }catch(e){
        await queue.child(id).update({status:android||sent?'partial':'failed',finishedAt:Date.now(),reason:'Error de procesamiento'});
        console.warn('Aviso no completado:',id,e.name);
      }
    }
    console.log('Procesamiento completado.');
  }finally{await deleteApp(app)}
}
if(require.main===module){
  // Do not allow the process to finish successfully before all asynchronous work has returned.
  const watchdog=setTimeout(()=>{console.error('Tiempo máximo agotado al procesar notificaciones.');process.exit(1)},8*60*1000);
  main().catch(e=>{console.error('Error de configuración o ejecución:',e.code||e.name, e.code?.startsWith('RTDB_HTTP_')?e.message:'');process.exitCode=1}).finally(()=>clearTimeout(watchdog));
}
module.exports={detect,payload,event,safeURL,hash,latestYouTube,restDatabase};
