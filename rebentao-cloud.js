import { setupProfiles } from './rebentao-profile.js?v=98.1';
import { setupRankings } from './rebentao-rankings.js?v=98.1';
const button=document.getElementById('pet-cloud'),label=document.getElementById('pet-cloud-label'),bridge=window.petCloudBridge;
const t=(ca,es)=>document.documentElement.lang==='es'?es:ca;
const dlg=document.createElement('dialog');dlg.className='pet-cloud-dialog';document.body.append(dlg);
let auth,db,api,active=null,revision=null,busy=false,paused=true,last='',message='',loaded=false,authReady=false,failed=false;
// Keep the sign-in action readable; detailed sync state remains in the account panel.
let accountStatus=['Compte Google','Cuenta Google'];
function renderAccountLabel(){
 const [ca,es]=accountStatus;
 message=t(ca,es);
 const connecting=ca==='Connectant…';
 const warning=/error|conflicte|no disponible/i.test(ca);
 const text=connecting?t('Connectant…','Conectando…'):
  active?t('El meu compte','Mi cuenta'):t('Inicia sessió','Iniciar sesión');
 const badge=warning?' ⚠':active&&ca==='☁ Desat'?' ✓':'';
 label.textContent=text+badge;
 button.title=message;
 button.setAttribute('aria-label',text+' · '+message);
}
const status=(ca,es)=>{accountStatus=[ca,es];renderAccountLabel()};
document.getElementById('lang')?.addEventListener('change',()=>queueMicrotask(renderAccountLabel));
renderAccountLabel();
function panel(title,body,actions){dlg.replaceChildren();const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=body;dlg.append(h,p);for(const [name,fn] of actions){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{dlg.close();void fn()};dlg.append(b)}if(!dlg.open)dlg.showModal()}
const close=()=>{};
const ref=()=>api.doc(db,'players',active.uid);
const LINK_KEY='rebentaos-pet-cloud-link-v1';
function rememberLink(){try{if(active&&Number.isInteger(revision))localStorage.setItem(LINK_KEY,JSON.stringify({uid:active.uid,revision,saveId:bridge.snapshot().saveId}))}catch{}}
function forgetLink(){try{localStorage.removeItem(LINK_KEY)}catch{}}
async function resumeLink(user){
 if(!user||bridge.blocked())return;
 let link;
 try{link=JSON.parse(localStorage.getItem(LINK_KEY)||'null')}catch{return}
 if(link?.uid!==user.uid||!Number.isInteger(link.revision)||!link.saveId||link.saveId!==bridge.snapshot().saveId)return;
 try{
  const snap=await api.getDocFromServer(api.doc(db,'players',user.uid));
  if(active?.uid!==user.uid||busy||!paused||bridge.blocked()||!snap.exists()||link.saveId!==bridge.snapshot().saveId||localStorage.getItem(LINK_KEY)!==JSON.stringify(link))return;
  const remote=snap.data();
  if(remote.revision!==link.revision||!remote.save)return;
  revision=remote.revision;last=JSON.stringify(remote.save);paused=false;
  status('☁ Desat','☁ Guardado');
  void sync();
 }catch(e){console.warn('Cloud resume',e.code||e.message)}
}

const summary=s=>`${s.name||'Rebentao'} · ${t('Nivell','Nivel')} ${1+Math.floor((s.xp||0)/100)} · ${s.coins||0} 🪙`;
function error(e){console.warn('Pet cloud',e.code||e.message);status('Núvol: error · reintenta','Nube: error · reintenta')}
async function write(expected){if(!active||bridge.blocked())return;const user=active.uid,doc=ref(),data=bridge.snapshot();await api.runTransaction(db,async tx=>{const snap=await tx.get(doc);const rev=snap.exists()?snap.data().revision:null;if(rev!==expected)throw Error('conflict');tx.set(doc,{save:data,revision:(rev||0)+1,updatedAt:api.serverTimestamp()})});if(active?.uid!==user)return;revision=(expected||0)+1;last=JSON.stringify(data);paused=false;rememberLink();status('☁ Desat','☁ Guardado');void rankings.onSaved(data)}
async function reconcile(){if(busy||!active||bridge.blocked())return;busy=true;paused=true;try{const uid=active.uid,snap=await api.getDocFromServer(ref());if(active?.uid!==uid)return;const local=bridge.snapshot();if(!snap.exists()){panel(t('Vincula la partida','Vincula la partida'),summary(local),[[t('Puja la partida actual','Subir partida actual'),()=>choose(null,false,uid)],[t('Cancel·la','Cancelar'),close]]);return}const remote=snap.data();if(!remote.save||!Number.isInteger(remote.revision))throw Error('invalid save');const rev=remote.revision;panel(t('Tria la partida','Elige la partida'),`${t('Dispositiu','Dispositivo')}: ${summary(local)}\n${t('Núvol','Nube')}: ${summary(remote.save)}`,[[t('Conserva la del núvol','Conservar la de la nube'),()=>choose(rev,true,uid,remote.save)],[t('Conserva la del dispositiu','Conservar la del dispositivo'),()=>choose(rev,false,uid)],[t('Ara no','Ahora no'),close]])}catch(e){error(e)}finally{busy=false}}
async function choose(rev,remote,uid,data){if(busy||active?.uid!==uid||bridge.blocked())return;busy=true;try{if(remote){bridge.restore(data);revision=rev;last=JSON.stringify(bridge.snapshot());paused=false;rememberLink();status('☁ Desat','☁ Guardado');void rankings.onSaved(bridge.snapshot())}else await write(rev)}catch(e){error(e)}finally{busy=false}}
async function sync(){if(busy||paused||!active||bridge.blocked()||!navigator.onLine)return;const data=JSON.stringify(bridge.snapshot());if(data===last)return;busy=true;try{await write(revision)}catch(e){if(e.message==='conflict'){paused=true;status('Conflicte · obre el compte','Conflicto · abre la cuenta')}else error(e)}finally{busy=false}}
async function logout(){paused=true;forgetLink();await api.signOut(auth);status('Compte Google','Cuenta Google')}
const nativeGoogle=navigator.userAgent.includes('PetGoogle/1');
let nativePending=false,nativeTimer,nativeProfile=false;
const profiles=setupProfiles({
 button:document.getElementById('pet-profile'),
 getSession:()=>({ready:authReady,failed,user:active,api,db}),
 signIn:()=>beginLogin(true),
 petName:()=>bridge.snapshot().name,
 nativeGoogle
});
const rankings=setupRankings({
 button:document.getElementById('pet-rankings'),
 getSession:()=>({ready:authReady,failed,user:active,api,db}),
 bridge,
 openProfile:()=>document.getElementById('pet-profile').click(),
 openAccount:()=>button.click(),
 syncGame:()=>sync()
});
function failedLogin(fromProfile,reason){
 status('Compte Google','Cuenta Google');
 if(fromProfile){profiles.loginFailed();return}
 if(reason!=='cancelled')panel(t('Inici de sessió','Inicio de sesión'),t('No s’ha pogut connectar amb Google. Torna-ho a provar.','No se ha podido conectar con Google. Vuelve a intentarlo.'),[[t('Tanca','Cerrar'),close]]);
}
window.rebentaosPetGoogleResult=async(token,reason)=>{
 if(!nativePending)return;
 const fromProfile=nativeProfile;
 nativePending=false;clearTimeout(nativeTimer);button.disabled=false;
 if(!token){failedLogin(fromProfile,reason);return}
 try{await api.signInWithCredential(auth,api.GoogleAuthProvider.credential(token));}
 catch(e){error(e);failedLogin(fromProfile);}
};
async function beginLogin(fromProfile=false){
 if(!loaded||!authReady){failedLogin(fromProfile);return}
 if(active){profiles.authChanged();return}
 if(nativeGoogle){
  if(nativePending){if(fromProfile)nativeProfile=true;return}
  nativePending=true;nativeProfile=fromProfile;button.disabled=true;status('Connectant…','Conectando…');
  nativeTimer=setTimeout(()=>{nativePending=false;button.disabled=false;failedLogin(nativeProfile,'cancelled')},120000);
  location.href='rebentaos://pet/google';return;
 }
 try{await api.signInWithPopup(auth,new api.GoogleAuthProvider())}
 catch(e){error(e);failedLogin(fromProfile,e.code==='auth/popup-closed-by-user'?'cancelled':null);}
}
button.onclick=async()=>{
 if(!loaded){status('Núvol no disponible','Nube no disponible');return}
 if(!active){await beginLogin();return}
 if(bridge.blocked()){panel(t('Compte Google','Cuenta Google'),t('Tanca el minijoc o desactiva el mode creador abans de sincronitzar.','Cierra el minijuego o desactiva el modo creador antes de sincronizar.'),[[t('El meu perfil','Mi perfil'),()=>document.getElementById('pet-profile').click()],[t('Tanca sessió','Cerrar sesión'),logout],[t('Tanca','Cerrar'),close]]);return}
 if(active){panel(t('Compte Google','Cuenta Google'),`${active.email||''}\n${message}`,[[t('El meu perfil','Mi perfil'),()=>document.getElementById('pet-profile').click()],[t('Tria o recupera partida','Elegir o recuperar partida'),reconcile],[t('Desa ara','Guardar ahora'),()=>paused?reconcile():sync()],[t('Tanca sessió','Cerrar sesión'),logout],[t('Tanca','Cerrar'),close]]);return}
};
window.addEventListener('pet-creator-active',()=>{paused=true;forgetLink();status('Mode creador · local','Modo creador · local')});
(async()=>{try{const base='https://www.gstatic.com/firebasejs/13.5.1/';const [app,a,f]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);api={...a,...f};const instance=app.initializeApp({apiKey:'AIzaSyBCbnA6yEqf8lz6JN5YEqHG1qcIKBQ7L1s',authDomain:'rebentaos-pet.firebaseapp.com',projectId:'rebentaos-pet',storageBucket:'rebentaos-pet.firebasestorage.app',messagingSenderId:'142508429813',appId:'1:142508429813:web:5895edc160d86e23d610bc'});auth=a.getAuth(instance);db=f.getFirestore(instance);loaded=true;a.onAuthStateChanged(auth,user=>{active=user;authReady=true;paused=true;revision=null;status(user?'Compte · vincula partida':'Compte Google',user?'Cuenta · vincula partida':'Cuenta Google');profiles.authChanged();rankings.authChanged();void resumeLink(user)});setInterval(sync,60000);window.addEventListener('online',sync)}catch(e){failed=true;error(e);profiles.unavailable();rankings.unavailable()}})();
