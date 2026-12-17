(() => {
  'use strict';
  const root=document.documentElement;
  const es=()=>root.lang==='es',t=(ca,sp)=>es()?sp:ca;
  const media=window.matchMedia('(display-mode: standalone)');
  const installed=()=>media.matches||navigator.standalone===true;
  let promptEvent=null,finishedInstall=false;
  const buttons=[];
  const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M12 6v8m-3-3 3 3 3-3M11 18h2"/></svg>';
  const dialog=document.createElement('dialog');
  dialog.className='pwa-dialog';
  dialog.innerHTML='<div class="pwa-dialog-head"><img src="app-icon-192.png" alt="" width="52" height="52"><h2 id="pwa-heading"></h2></div><p></p><button type="button"></button>';
  dialog.setAttribute('aria-labelledby','pwa-heading');document.body.append(dialog);
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  function instructions(){
    const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    const android=/Android/i.test(navigator.userAgent);
    if(ios)return t('Obre aquesta pàgina a Safari. Toca Compartir (el quadrat amb la fletxa), selecciona «Afegir a la pantalla d’inici» i activa «Obrir com a app web» si apareix aquesta opció.','Abre esta página en Safari. Pulsa Compartir (el cuadrado con la flecha), selecciona «Añadir a pantalla de inicio» y activa «Abrir como app web» si aparece esa opción.');
    if(android)return t('Obre la web amb Chrome. Toca el menú de tres punts i selecciona «Instal·la l’aplicació» o «Afegeix a la pantalla d’inici».','Abre la web con Chrome. Pulsa el menú de tres puntos y selecciona «Instalar aplicación» o «Añadir a pantalla de inicio».');
    return t('Amb Chrome o Edge, obre el menú del navegador i cerca l’opció d’instal·lar Rebentaos com a aplicació.','Con Chrome o Edge, abre el menú del navegador y busca la opción de instalar Rebentaos como aplicación.');
  }
  function sync(){
    for(const button of buttons){
      button.hidden=installed()||finishedInstall;
      const label=t('Instal·la l’app','Instalar la app');
      button.querySelector('span').textContent=label;
      button.setAttribute('aria-label',label);
      button.title=label;
    }
    dialog.querySelector('h2').textContent=t('Instal·la Rebentaos','Instala Rebentaos');
    dialog.querySelector('p').textContent=instructions();
    dialog.querySelector('button').textContent=t('Entesos','Entendido');
  }
  async function install(){
    if(installed()||finishedInstall)return;
    const drawer=document.getElementById('site-drawer');
    if(drawer?.open)drawer.close();
    if(promptEvent){
      const event=promptEvent;promptEvent=null;
      try{
        await event.prompt();
        const result=await event.userChoice;
        if(result.outcome==='accepted'){finishedInstall=true;sync();}
        return;
      }catch{}
    }
    sync();
    requestAnimationFrame(()=>{if(!dialog.open)dialog.showModal()});
  }
  function add(host, inHeader=false){
    if(!host)return;
    const button=document.createElement('button');button.type='button';button.className='pwa-install-btn';
    button.innerHTML=icon+'<span></span>';button.addEventListener('click',install);if(inHeader){button.classList.add('pwa-header-install');host.prepend(button);}else{host.append(button);}buttons.push(button);
  }
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event;sync()});
  window.addEventListener('appinstalled',()=>{promptEvent=null;finishedInstall=true;sync()});
  media.addEventListener?.('change',sync);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang']});
  add(document.querySelector('.hero .actions'));
  add(document.querySelector('#site-drawer nav'));
  // theme.js creates the header controls on DOMContentLoaded.
  function addHeaderInstall(){
    const controls=document.querySelector('header .header-controls');
    if(controls&&!controls.querySelector('.pwa-header-install'))add(controls,true);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addHeaderInstall,{once:true});
  else if(document.querySelector('header .header-controls'))addHeaderInstall();
  else document.addEventListener('DOMContentLoaded',addHeaderInstall,{once:true});
  sync();
  if('serviceWorker' in navigator&&window.isSecureContext){
    window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(error=>console.warn('Rebentaos PWA:',error)));
  }
})();

