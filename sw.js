/* REBENTAOS — only the static website is cached. Live data stays online. */
const CACHE='rebentaos-app-v10';
const BASE=new URL(self.registration.scope);
const url=path=>new URL(path,BASE).href;
const CORE=[
  './','index.html','quiz.html','snake.html','style.css','theme.css','menu.css','historia.css',
  'quiz.css','snake.css','script.js','theme.js','menu.js','quiz.js','snake.js','pwa.css','pwa.js',
  'manifest.webmanifest','favicon.png','app-icon-192.png','app-icon-512.png','app-icon-maskable.png',
  'snake-food.webp','assets/genis.webp',
  'rebentao.html','rebentao.css','rebentao.js','rebentao-mascota.webp'
];
const EXTRA=[
  'notificacions.html','notificacions.css','push-config.js','push-client.js','notificacions.js','series.html','series.js','mapa.html','mapa.js','mapa.css','xifres.html','xifres.js','contacte.html',
  'assets/grup.webp','assets/grup-800.webp','assets/grup-1200.webp',
  'assets/youtube.png','assets/twitch.png','assets/instagram.png','assets/tiktok.png',
  'assets/norbert.webp','assets/biel.webp','assets/gabriel.webp','assets/marti.webp',
  'assets/victor.webp','assets/alfonso.webp','assets/pau.webp'
];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(CORE.map(path=>new Request(url(path),{cache:'reload'})));
    await Promise.allSettled(EXTRA.map(path=>cache.add(new Request(url(path),{cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith('rebentaos-app-')&&name!==CACHE)await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  // Never intercept external APIs, streams, videos or changing JSON statistics.
  if(req.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname)||u.pathname.endsWith('.json'))return;
  const isStatic=/\.(?:html|css|js|webp|png|jpe?g|svg|ico|webmanifest)$/i.test(u.pathname);
  if(req.mode!=='navigate'&&!isStatic)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(req,{cache:'no-cache'});
      if(response.ok&&response.type==='basic')try{await cache.put(req,response.clone())}catch{}
      return response;
    }catch(error){
      const saved=await cache.match(req,{ignoreSearch:true});
      if(saved)return saved;
      if(req.mode==='navigate'){
        const path=u.pathname.endsWith('/')?url('index.html'):u.href.split('?')[0];
        const page=await cache.match(path);
        if(page)return page;
        return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Rebentaos</title><body style="font:18px system-ui;background:#350b17;color:#fff4ed;padding:24px"><h1>Rebentaos.</h1><p>Sense connexió / Sin conexión</p><p><a style="color:#fff4ed" href="'+url('./')+'">Inici / Inicio</a></p></body>',{headers:{'Content-Type':'text/html; charset=utf-8'},status:503});
      }
      return Response.error();
    }
  })());
});


self.addEventListener('notificationclick',event=>{
  const link=event.notification.data?.rebentaosLink;
  if(!link)return;
  event.stopImmediatePropagation();
  event.notification.close();
  event.waitUntil((async()=>{
    let target;try{target=new URL(link,BASE);if(target.protocol!=='https:')target=BASE}catch{target=BASE}
    const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const same=clients.find(c=>c.url===target.href);
    if(same)await same.focus();else await self.clients.openWindow(target.href);
  })());
});
// Display Rebentaos notifications immediately inside the service worker.
// Do not rely on Firebase's foreground/background visibility classification:
// Android may consider a recently backgrounded WebAPK window visible momentarily.
// Register before Firebase so recognized Rebentaos messages display exactly once.
self.addEventListener('push',event=>{
  let payload;
  try{payload=event.data?.json()}catch{return}
  const data=payload?.data,n=payload?.notification;
  if(!data||typeof data.eventId!=='string'||!data.eventId||!n||typeof n.title!=='string')return;
  event.stopImmediatePropagation();
  let target=BASE.href;
  try{
    const candidate=new URL(data.url||BASE.href,BASE);
    if(candidate.protocol==='https:'&&!candidate.username&&!candidate.password)target=candidate.href;
  }catch{}
  event.waitUntil(self.registration.showNotification(n.title,{
    body:typeof n.body==='string'?n.body:'',
    icon:url('app-icon-192.png'),
    badge:url('app-icon-192.png'),
    tag:data.eventId,
    data:{rebentaosLink:target}
  }));
});
// Preserve the existing PWA scope; FCM registers against this same service worker.
try {
  importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');
  firebase.initializeApp({
    apiKey:"AIzaSyBOXfloqpjZJSo9itkoF_FRvybQuiHKWJQ",
    projectId:"rebentaos-awards",messagingSenderId:"434854818580",
    appId:"1:434854818580:web:624cd2f0315e325c4e0801"
  });
  // Keep SDK support for subscription changes and any other Firebase messages.
  firebase.messaging();
} catch (error) { console.warn('Rebentaos push unavailable:',error.name); }
