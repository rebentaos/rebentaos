import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getDatabase,ref,set,query,orderByChild,limitToLast,onValue,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';
import {firebaseConfig,ADMIN_UID,ROOT} from './push-config.js';
const $=id=>document.getElementById(id);
try{document.documentElement.dataset.theme=localStorage.getItem('rebentaos-theme')||'light'}catch{}
const app=initializeApp(firebaseConfig,'rebentaos-admin'),auth=getAuth(app),db=getDatabase(app);
let stop=null,allowed=false;
$('sign-in').disabled=false;
$('sign-in').onclick=async()=>{try{const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await signInWithPopup(auth,provider)}catch{$('login-status').textContent='No se ha podido iniciar sesión. Usa Chrome o Safari fuera de la APK y permite las ventanas emergentes.'}};
$('sign-out').onclick=$('sign-out-denied').onclick=()=>signOut(auth);
function renderHistory(snap){
  const values=[];snap.forEach(ch=>values.push(ch.val()));$('history').replaceChildren();$('history-status').textContent=values.length?'Últimos 20 avisos':'Todavía no hay avisos.';
  for(const item of values.reverse()){
    const li=document.createElement('li'),head=document.createElement('strong'),p=document.createElement('p'),time=document.createElement('time');
    head.textContent=item.title||'Sin título';p.textContent=item.body||'';
    const statuses={pending:'En cola',processing:'Enviando / resultado pendiente',sent:'Enviado a FCM',partial:'Envío parcial',failed:'Error de envío'};
    time.textContent=(statuses[item.status]||'Desconocido')+(item.createdAt?' · '+new Date(item.createdAt).toLocaleString('es-ES'):'');li.append(head,p,time);$('history').append(li)
  }
}
onAuthStateChanged(auth,async user=>{
  if(stop){stop();stop=null}allowed=false;$('private-panel').hidden=true;$('login').hidden=false;$('sign-out-denied').hidden=!user;
  if(!user){$('login-status').textContent='Solo la cuenta autorizada puede enviar avisos.';return}
  try{
    const token=await user.getIdTokenResult();
    if(auth.currentUser!==user)return;
    allowed=user.uid===ADMIN_UID&&token.signInProvider==='google.com';
    if(!allowed){$('login-status').textContent='Esta cuenta no tiene acceso al panel.';return}
    $('login').hidden=true;$('private-panel').hidden=false;$('account').textContent=user.email||'Sesión autorizada';
    stop=onValue(query(ref(db,ROOT+'/queue'),orderByChild('createdAt'),limitToLast(20)),renderHistory,()=>{$('history-status').textContent='No se pudo consultar la base de datos. Revisa la configuración.'});
  }catch{$('login-status').textContent='No se pudo verificar la sesión.'}
});
$('title').oninput=()=>{$('preview-title').textContent=$('title').value||'Rebentaos'};
$('body').oninput=()=>{$('preview-body').textContent=$('body').value||'Tu mensaje aparecerá aquí'};
$('form').onsubmit=async e=>{
  e.preventDefault();if(!allowed||!auth.currentUser)return;
  const title=$('title').value.trim(),body=$('body').value.trim(),url=$('url').value.trim();
  try{const parsed=new URL(url);if(parsed.protocol!=='https:'||parsed.username||parsed.password||!title||!body)throw Error()}catch{$('send-status').textContent='Introduce título, mensaje y un enlace HTTPS válido.';return}
  if(!confirm('¿Enviar este aviso a todos los dispositivos suscritos?'))return;
  $('send').disabled=true;$('send-status').textContent='Guardando aviso…';
  try{
    await set(ref(db,ROOT+'/queue/manual_'+crypto.randomUUID()),{title,body,url,createdAt:serverTimestamp(),status:'pending',source:'manual'});
    $('send-status').textContent='Aviso en cola. Se enviará en la siguiente ejecución.';$('title').value='';$('body').value='';$('title').oninput();$('body').oninput()
  }catch{$('send-status').textContent='No se ha podido guardar el aviso. Revisa la conexión y las reglas de Firebase.'}
  finally{$('send').disabled=false}
};
