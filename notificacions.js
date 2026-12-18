const $=id=>document.getElementById(id);
const get=(key,defaultValue='')=>{try{return localStorage.getItem(key)??defaultValue}catch{return defaultValue}};
const set=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const t=(ca,es)=>document.documentElement.lang==='es'?es:ca;
document.documentElement.dataset.theme=get('rebentaos-theme','light');
$('lang').value=get('rebentaos-lang','ca')==='es'?'es':'ca';
let status=['Comprovant compatibilitat…','Comprobando compatibilidad…'];
function message(ca,es){status=[ca,es];$('status').textContent=t(...status)}
function lang(){document.documentElement.lang=$('lang').value;set('rebentaos-lang',$('lang').value);document.querySelectorAll('[data-ca]').forEach(e=>e.textContent=t(e.dataset.ca,e.dataset.es));$('status').textContent=t(...status)}
$('lang').addEventListener('change',lang);lang();
const native=navigator.userAgent.includes('RebentaosAPK/');
let client=null,busy=false;
function buttons(active,available=true){$('enable').hidden=active;$('enable').disabled=!available||busy;$('disable').hidden=!active;$('disable').disabled=busy}
function activeMessage(active){message(active?'Notificacions activades en aquest dispositiu.':'Notificacions desactivades en aquest dispositiu.',active?'Notificaciones activadas en este dispositivo.':'Notificaciones desactivadas en este dispositivo.');buttons(active)}
window.rebentaosNativePushState=(state)=>{
  busy=false;
  if(state==='active')activeMessage(true);else if(state==='denied'){message('Permís desactivat. Revisa els ajustos del mòbil.','Permiso desactivado. Revisa los ajustes del móvil.');buttons(false)}
  else if(state==='disable-error'){message('No s’han pogut desactivar els avisos. Reintenta-ho o canvia els permisos del mòbil.','No se han podido desactivar los avisos. Inténtalo otra vez o cambia los permisos del móvil.');buttons(true)}
  else if(state==='error'){message('No s’han pogut activar els avisos. Torna-ho a provar.','No se han podido activar los avisos. Inténtalo otra vez.');buttons(false)}
  else activeMessage(false);
};
function nativeAction(action){location.href='rebentaos://notifications/'+action}
async function initialize(){
  if(native){nativeAction('status');return}
  try{
    client=await import('./push-client.js');
    if(!await client.supports())throw Error('unsupported');
    if(client.isActive()){await client.refresh();activeMessage(true)}
    else if(Notification.permission==='denied'){message('Permís bloquejat. Canvia els permisos del lloc al navegador.','Permiso bloqueado. Cambia los permisos del sitio en el navegador.');buttons(false,false)}
    else activeMessage(false);
  }catch(e){
    if(e.message!=='unsupported'&&client&&'Notification' in window&&Notification.permission!=='denied'){
      message('No s’ha pogut connectar. Torna-ho a provar.','No se ha podido conectar. Inténtalo otra vez.');buttons(false,true);
    }else{
      message('Aquest navegador no permet avisos. A iPhone, afegeix la web a la pantalla d’inici i obre l’app. Si tens l’APK antiga, actualitza-la.','Este navegador no permite avisos. En iPhone, añade la web a la pantalla de inicio y abre la app. Si tienes la APK antigua, actualízala.');buttons(false,false)
    }
  }
}
$('enable').onclick=async()=>{
  if(busy)return;busy=true;buttons(false);
  if(native){nativeAction('enable');return}
  try{await client.activate();busy=false;activeMessage(true)}
  catch(e){busy=false;if(e.message==='permission'){message('Has de permetre els avisos al navegador.','Debes permitir los avisos en el navegador.');buttons(false,Notification.permission!=='denied')}else{message('No s’ha pogut activar. Torna-ho a provar.','No se ha podido activar. Inténtalo otra vez.');buttons(false)}}
};
$('disable').onclick=async()=>{
  if(busy)return;busy=true;buttons(true);
  if(native){nativeAction('disable');return}
  try{await client.deactivate();busy=false;activeMessage(false)}
  catch{busy=false;message('No s’ha pogut desactivar. Torna-ho a provar.','No se ha podido desactivar. Inténtalo otra vez.');buttons(true)}
};
initialize();
const keys=['rebentaos-pet-v1','rebentaos-quiz-best-v1','rebentaos-snake-best'];
function encode(data){return 'REBENTAOS1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))))}
function decode(code){if(!code.startsWith('REBENTAOS1.')||code.length>200000)throw Error();return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.slice(11)),c=>c.charCodeAt(0))))}
function backupMessage(ca,es){$('backup-status').textContent=t(ca,es)}
$('export').onclick=()=>{const out={};keys.forEach(k=>{const v=get(k,null);if(v!==null)out[k]=v});$('backup-area').hidden=false;$('import').hidden=true;$('backup').value=encode(out);backupMessage('Còpia preparada. Desa el codi fora de l’app.','Copia preparada. Guarda el código fuera de la app.')};
$('restore').onclick=()=>{$('backup-area').hidden=false;$('import').hidden=false;$('backup').value='';$('backup').focus()};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('backup').value);backupMessage('Codi copiat.','Código copiado.')}catch{$('backup').select();backupMessage('Mantingues premut sobre el text i copia’l.','Mantén pulsado el texto y cópialo.')}};
$('import').onclick=()=>{try{const data=decode($('backup').value.trim());if(!data||typeof data!=='object'||Array.isArray(data)||!Object.keys(data).length||Object.keys(data).some(k=>!keys.includes(k)||typeof data[k]!=='string'))throw Error();if(data[keys[0]]!==undefined){const pet=JSON.parse(data[keys[0]]);if(!pet||typeof pet!=='object'||Array.isArray(pet))throw Error()}for(const k of keys.slice(1))if(data[k]!==undefined&&(!/^\d+$/.test(data[k])||Number(data[k])>1000000))throw Error();if(!confirm(t('Vols substituir la partida actual per aquesta còpia?','¿Quieres sustituir la partida actual por esta copia?')))return;for(const [k,v] of Object.entries(data))localStorage.setItem(k,v);backupMessage('Còpia restaurada!','¡Copia restaurada!')}catch{backupMessage('Codi de còpia no vàlid.','Código de copia no válido.')}};
