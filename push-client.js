import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getMessaging,isSupported,getToken,deleteToken,onMessage} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging.js';
import {firebaseConfig,VAPID,ROOT} from './push-config.js';
const app=getApps().find(a=>a.name==='rebentaos-push')||initializeApp(firebaseConfig,'rebentaos-push');
const OPT='rebentaos-push-optin',REC='rebentaos-push-record';
let listening=false;
const home=new URL('./',import.meta.url).href;
export const supports=()=>isSupported();
async function digest(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('')}
function endpoint(id){return firebaseConfig.databaseURL+'/'+ROOT+'/webTokens/'+id+'.json'}
async function write(id,record){
  const res=await fetch(endpoint(id),{method:record?'PUT':'DELETE',headers:record?{'Content-Type':'application/json'}:{},body:record?JSON.stringify(record):undefined});
  if(!res.ok)throw Error('Database '+res.status);
}
async function registration(){
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
  await reg.update().catch(()=>{});
  return navigator.serviceWorker.ready;
}
function listen(m,reg){
  if(listening)return;listening=true;
  onMessage(m,p=>{
    const n=p.notification;if(!n)return;
    const link=p.fcmOptions?.link||p.data?.url||home;
    // Foreground: system notification too. Background delivery is handled by the SW.
    reg.showNotification(n.title||'Rebentaos',{body:n.body||'',icon:home+'app-icon-192.png',badge:home+'app-icon-192.png',tag:p.data?.eventId||'rebentaos',data:{rebentaosLink:link}}).catch(()=>{});
  });
}
async function register(){
  if(!await supports())throw Error('unsupported');
  if(Notification.permission!=='granted')throw Error('permission');
  const reg=await registration(), m=getMessaging(app);
  const token=await getToken(m,{vapidKey:VAPID,serviceWorkerRegistration:reg});
  if(!token)throw Error('No token');
  const id=await digest(token),previous=localStorage.getItem(REC);
  await write(id,{token,updatedAt:{'.sv':'timestamp'}});
  if(previous&&previous!==id)await write(previous,null).catch(()=>{});
  localStorage.setItem(REC,id);localStorage.setItem(OPT,'1');listen(m,reg);
}
export async function activate(){
  if(!('Notification' in window))throw Error('unsupported');
  // Call directly from the user's click so Safari can grant permission.
  if(await Notification.requestPermission()!=='granted')throw Error('permission');
  await register();
}
export async function deactivate(){
  // Delete FCM token first: even if removing its record fails, it can no longer receive messages.
  if(await supports())await deleteToken(getMessaging(app));
  const id=localStorage.getItem(REC);
  if(id)await write(id,null).catch(()=>{});
  localStorage.removeItem(OPT);localStorage.removeItem(REC);
}
export async function refresh(){
  if(localStorage.getItem(OPT)!=='1'||!('Notification' in window)||Notification.permission!=='granted')return;
  await register();
}
export const isActive=()=>localStorage.getItem(OPT)==='1'&&'Notification' in window&&Notification.permission==='granted';
