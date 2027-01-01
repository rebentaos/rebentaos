/* v97.1 — opt-in profiles with the Android system photo picker. */
export const normalizeUsername = value => String(value).trim().toLowerCase();
export const validUsername = value => /^[a-z0-9_]{3,20}$/.test(value);
export const validPhoto = value => typeof value === 'string' &&
  (value === '' || (value.length <= 100000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)));
const sameRevision = (a,b) => a === b || (!!a && !!b &&
  a.username === b.username && a.updatedAt?.isEqual?.(b.updatedAt));
const fail = code => { throw new Error(code); };
const dataOf = snap => snap.exists() ? snap.data() : null;

// All reads precede writes, so one transaction handles reservation + public record.
export async function saveProfile(api,db,uid,expected,values) {
  const username = normalizeUsername(values.username);
  const photo = values.photo;
  const petName = String(values.petName || 'Rebentao').trim().slice(0,20) || 'Rebentao';
  if (!validUsername(username)) fail('invalid-name');
  if (!validPhoto(photo)) fail('invalid-photo');
  const profileRef = api.doc(db,'profiles',uid);
  const newRef = api.doc(db,'usernames',username);
  await api.runTransaction(db,async tx => {
    const current = dataOf(await tx.get(profileRef));
    if (!sameRevision(current,expected)) fail('profile-changed');
    const reservation = dataOf(await tx.get(newRef));
    if (reservation && reservation.uid !== uid) fail('name-taken');
    const oldRef = current && validUsername(current.username) && current.username !== username
      ? api.doc(db,'usernames',current.username) : null;
    const old = oldRef ? dataOf(await tx.get(oldRef)) : null;
    if (!reservation) tx.set(newRef,{uid});
    tx.set(profileRef,{username,photo,petName,updatedAt:api.serverTimestamp()});
    if (oldRef && old?.uid === uid) tx.delete(oldRef);
  });
}

export async function deleteProfile(api,db,uid,expected) {
  const profileRef = api.doc(db,'profiles',uid);
  await api.runTransaction(db,async tx => {
    const current = dataOf(await tx.get(profileRef));
    if (!sameRevision(current,expected)) fail('profile-changed');
    if (!current) return;
    const ref = validUsername(current.username) ? api.doc(db,'usernames',current.username) : null;
    const reservation = ref ? dataOf(await tx.get(ref)) : null;
    const rankingRef=api.doc(db,'rankings',uid);
    const ranking=dataOf(await tx.get(rankingRef));
    if(ranking)tx.delete(rankingRef);
    tx.delete(profileRef);
    if (ref && reservation?.uid === uid) tx.delete(ref);
  });
}

// Center crop locally; the original photo and its EXIF metadata never leave the device.
async function compressPhoto(file) {
  if (!file || file.size > 20*1024*1024 || !/^image\//.test(file.type) || file.type === 'image/svg+xml') fail('invalid-photo');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src=url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) fail('invalid-photo');
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    if (!ctx) fail('invalid-photo');
    const side=Math.min(img.naturalWidth,img.naturalHeight);
    for(const size of [256,192,128]){
      canvas.width=canvas.height=size;
      ctx.fillStyle='#f5e7df';ctx.fillRect(0,0,size,size);
      ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,size,size);
      for(const q of [.86,.7,.5]) {
        const image=canvas.toDataURL('image/jpeg',q);
        if(validPhoto(image))return image;
      }
    }
    fail('invalid-photo');
  } finally { URL.revokeObjectURL(url); }
}

export function setupProfiles({button,getSession,signIn,petName,nativeGoogle}) {
  const t=(ca,es)=>document.documentElement.lang==='es'?es:ca;
  const dlg=document.createElement('dialog');
  dlg.className='pet-profile-dialog';dlg.setAttribute('aria-labelledby','pet-profile-title');
  document.body.append(dlg);
  const nativePhoto = nativeGoogle && navigator.userAgent.includes('PetPhoto/1');
  const canChoosePhoto = !nativeGoogle || nativePhoto;
  let generation=0, working=false, loginPending=false, loginError='', photoPending=null;
  function clearPendingPhoto(){
    if(photoPending)clearTimeout(photoPending.timer);
    photoPending=null;
  }
  window.rebentaosPetPhotoResult=(request,image,reason)=>{
    if(!photoPending||photoPending.request!==request)return;
    const finish=photoPending.finish;
    clearPendingPhoto();finish(image,reason);
  };
  const el=(tag,cls,content)=> {const e=document.createElement(tag);if(cls)e.className=cls;if(content)e.textContent=content;return e};
  function btn(label,cls,run) {
    const b=el('button',cls,label);b.type='button';b.addEventListener('click',run);return b;
  }
  function shell(title){
    dlg.replaceChildren();
    const head=el('div','profile-head'), h=el('h2','',title);
    h.id='pet-profile-title';
    const close=btn('✕','profile-close',()=>{if(!working)dlg.close()});
    close.setAttribute('aria-label',t('Tanca','Cerrar'));close.disabled=working;
    head.append(h,close);dlg.append(head);
  }
  function note(text,cls='profile-note'){return el('p',cls,text);}
  function show(){
    if(!dlg.open)dlg.showModal();
    void render();
  }
  function markWorking(value){
    working=value;
    dlg.querySelectorAll('button,input').forEach(e=>{e.disabled=value;});
  }
  function messageFor(e){
    switch(e.message){
      case 'invalid-name':return t('Fes servir entre 3 i 20 lletres, números o _.','Usa de 3 a 20 letras, números o _.');
      case 'invalid-photo':return t('No hem pogut llegir aquesta foto. Prova un JPG o PNG de menys de 20 MB.','No hemos podido leer esa foto. Prueba un JPG o PNG de menos de 20 MB.');
      case 'profile-changed':return t('El perfil ha canviat en un altre dispositiu. Tanca i torna a obrir el perfil.','El perfil ha cambiado en otro dispositivo. Cierra y vuelve a abrir el perfil.');
      case 'name-taken':return t('Aquest nom ja està ocupat. Tria’n un altre.','Ese nombre ya está ocupado. Elige otro.');
      default:return e.code==='permission-denied' ? t('Firebase ha denegat l’operació. Comprova les normes de perfils.','Firebase ha denegado la operación. Comprueba las reglas de perfiles.') : t('No s’ha pogut connectar. Comprova internet i torna-ho a provar.','No se ha podido conectar. Comprueba internet y vuelve a intentarlo.');
    }
  }
  async function render(){
    clearPendingPhoto();
    const gen=++generation;
    working=false;
    const {ready,failed,user,api,db}=getSession();
    shell(t('El meu perfil','Mi perfil'));
    if(failed){dlg.append(note(t('Firebase no està disponible. Comprova internet i torna a carregar.','Firebase no está disponible. Comprueba internet y vuelve a cargar.'),'profile-error'));return}
    if(!ready){dlg.append(note(t('Connectant amb Firebase…','Conectando con Firebase…')));return}
    if(!user){
      dlg.append(note(t('Inicia sessió amb Google per crear el teu perfil de jugador. La teva partida no es modificarà.','Inicia sesión con Google para crear tu perfil de jugador. Tu partida no se modificará.')));
      const login=btn(loginPending?t('Connectant…','Conectando…'):t('Continua amb Google','Continuar con Google'),'profile-primary',()=>{
        loginPending=true;loginError='';void render();void signIn();
      });
      login.disabled=loginPending;
      dlg.append(login);
      if(loginError)dlg.append(note(loginError,'profile-error'));
      return;
    }
    dlg.append(note(t('Carregant el teu perfil…','Cargando tu perfil…')));
    let current;
    try{current=dataOf(await api.getDocFromServer(api.doc(db,'profiles',user.uid)));}
    catch(e){if(gen!==generation||!dlg.open)return;shell(t('El meu perfil','Mi perfil'));dlg.append(note(messageFor(e),'profile-error'),btn(t('Reintenta','Reintentar'),'profile-primary',render));return;}
    if(gen!==generation||!dlg.open||getSession().user?.uid!==user.uid)return;
    shell(t('El meu perfil','Mi perfil'));
    const form=el('form','profile-form');
    const card=el('div','profile-preview');
    const avatar=canChoosePhoto
      ? btn('','profile-avatar profile-avatar-action',()=>pickPhoto())
      : el('div','profile-avatar');
    if(canChoosePhoto){
      avatar.setAttribute('aria-label',t('Canvia la foto de perfil','Cambiar foto de perfil'));
      avatar.title=t('Canvia la foto de perfil','Cambiar foto de perfil');
    }
    const avatarImage=el('img');avatarImage.alt='';avatarImage.hidden=true;
    const initials=el('span','', 'R');avatar.append(initials,avatarImage);
    const words=el('div','profile-identity'), display=el('strong','','@rebentao'), petText=el('small');
    words.append(display,petText);card.append(avatar,words);form.append(card);
    let photo=validPhoto(current?.photo)?current.photo:'';
    const label=el('label','profile-label',t('Nom d’usuari únic','Nombre de usuario único'));
    const name=el('input');name.type='text';name.id='profile-username';name.autocomplete='off';name.autocapitalize='none';name.spellcheck=false;name.maxLength=20;name.minLength=3;name.required=true;name.pattern='[a-zA-Z0-9_]{3,20}';name.placeholder='ex: rebentao_01';name.value=current?.username||'';label.htmlFor=name.id;
    form.append(label,name,note(t('De 3 a 20 caràcters: lletres, números i _','De 3 a 20 caracteres: letras, números y _')));
    const petLabel=el('label','profile-label',t('Nom de la mascota al perfil','Nombre de la mascota en el perfil'));
    const petInput=el('input');petInput.type='text';petInput.id='profile-pet-name';petInput.maxLength=20;petInput.required=true;petInput.value=String(current?.petName||petName()||'Rebentao').slice(0,20);petLabel.htmlFor=petInput.id;
    form.append(petLabel,petInput);
    const photoTools=el('div','profile-photo-tools');
    const file=el('input');file.type='file';file.accept='image/jpeg,image/png,image/webp,image/heic,image/heif';file.id='profile-photo';file.className='profile-file';
    const photoBtn=btn(t('📷 Tria una foto','📷 Elegir foto'),'profile-secondary',()=>pickPhoto());
    const remove=btn(t('Treu la foto','Quitar foto'),'profile-secondary',()=>{photo='';file.value='';preview();});
    photoTools.append(photoBtn,remove,file);form.append(photoTools);
    const error=note('','profile-error');error.setAttribute('role','status');error.setAttribute('aria-live','polite');
    if(nativeGoogle && !nativePhoto) {
      // Old APKs retain the browser fallback until upgraded.
      photoBtn.hidden=true;
      const hint=note(t('Per posar o canviar la foto a l’APK, obre aquest enllaç amb Chrome i entra amb el mateix Google. La foto se sincronitza.','Para poner o cambiar la foto en la APK, abre este enlace en Chrome e inicia sesión con el mismo Google. La foto se sincroniza.'));
      const link='https://rebentaos.github.io/rebentaos/rebentao.html?profile=1';
      const url=el('input','profile-url');url.type='text';url.readOnly=true;url.value=link;url.setAttribute('aria-label',t('Enllaç a Chrome','Enlace a Chrome'));
      url.onclick=()=>url.select();
      const copy=btn(t('Copia l’enllaç','Copiar enlace'),'profile-secondary',async()=>{try{await navigator.clipboard.writeText(link);error.textContent=t('Enllaç copiat! Obre Chrome i enganxa’l.','¡Enlace copiado! Abre Chrome y pégalo.')}catch{url.select();error.textContent=t('Mantén premut l’enllaç per copiar-lo.','Mantén pulsado el enlace para copiarlo.')}});
      form.append(hint,url,copy);
    }
    function pickPhoto(){
      if(working||!canChoosePhoto)return;
      if(!nativePhoto){file.click();return}
      // The native app opens Android's system picker and returns only a small JPEG.
      const request=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
      markWorking(true);error.textContent=t('Tria una foto…','Elige una foto…');
      const finish=(image,reason)=>{
        if(gen!==generation||!dlg.open)return;
        markWorking(false);
        if(reason==='cancelled'){error.textContent='';return}
        if(!reason&&validPhoto(image)&&image){
          photo=image;preview();error.textContent=t('Foto seleccionada. Desa els canvis.','Foto seleccionada. Guarda los cambios.');
        }else if(reason==='busy'){
          error.textContent=t('Hi ha un selector obert. Tanca’l i torna-ho a provar.','Hay un selector abierto. Ciérralo y vuelve a intentarlo.');
        }else{
          error.textContent=t('No s’ha pogut obrir aquesta foto. Torna-ho a provar.','No se ha podido abrir esa foto. Vuelve a intentarlo.');
        }
      };
      photoPending={request,finish,timer:setTimeout(()=>{
        if(photoPending?.request===request){clearPendingPhoto();finish(null,'timeout');}
      },300000)};
      location.href='rebentaos://pet/photo?request='+request;
    }
    function preview(){
      const username=normalizeUsername(name.value)||'rebentao';
      display.textContent='@'+username;petText.textContent=petInput.value.trim()||'Rebentao';
      initials.textContent=username.slice(0,2).toUpperCase();
      avatarImage.hidden=!photo;initials.hidden=!!photo;
      if(photo)avatarImage.src=photo;else avatarImage.removeAttribute('src');
      remove.hidden=!photo;
    }
    name.addEventListener('input',preview);petInput.addEventListener('input',preview);
    file.addEventListener('change',async()=>{
      if(!file.files?.[0])return;
      markWorking(true);error.textContent=t('Preparant la foto…','Preparando la foto…');
      try{const next=await compressPhoto(file.files[0]);if(gen===generation){photo=next;preview();error.textContent='';}}
      catch(e){if(gen===generation)error.textContent=messageFor(e);}
      finally{if(gen===generation){file.value='';markWorking(false);}}
    });
    form.append(note(t('En publicar, el teu nom, foto i nom de mascota seran visibles per als altres jugadors que hagin iniciat sessió. Les monedes i les partides continuen sent privades.','Al publicar, tu nombre, foto y nombre de mascota serán visibles para los demás jugadores que hayan iniciado sesión. Las monedas y partidas siguen siendo privadas.')));
    const save=el('button','profile-primary',current?t('Desa els canvis','Guardar cambios'):t('Publica el perfil','Publicar perfil'));save.type='submit';form.append(save,error);
    if(current)form.append(btn(t('Elimina el perfil','Eliminar perfil'),'profile-danger',()=>{
      if(!confirm(t('Eliminar el perfil públic i alliberar el nom? La partida es conservarà.','¿Eliminar el perfil público y liberar el nombre? La partida se conservará.')))return;
      void persist(true);
    }));
    async function persist(deleting){
      if(working||getSession().user?.uid!==user.uid)return;
      markWorking(true);error.textContent=t('Desant…','Guardando…');
      try {
        if(deleting)await deleteProfile(api,db,user.uid,current);
        else await saveProfile(api,db,user.uid,current,{username:name.value,photo,petName:petInput.value});
        window.dispatchEvent(new Event('pet-profile-changed'));
        if(gen!==generation||!dlg.open)return;
        working=false;shell(deleting?t('Perfil eliminat','Perfil eliminado'):t('Perfil desat!','¡Perfil guardado!'));
        dlg.append(note(deleting?t('La partida no s’ha modificat.','La partida no se ha modificado.'):t('El perfil ja està al núvol. El veuràs en qualsevol dispositiu amb el mateix compte.','El perfil ya está en la nube. Lo verás en cualquier dispositivo con la misma cuenta.')),btn(t('Fet','Listo'),'profile-primary',()=>dlg.close()));
      }catch(e){if(gen===generation&&dlg.open){error.textContent=messageFor(e);markWorking(false);}}
    }
    form.addEventListener('submit',e=>{e.preventDefault();void persist(false)});
    preview();dlg.append(form);
  }
  button.addEventListener('click',show);
  dlg.addEventListener('cancel',e=>{if(working)e.preventDefault()});
  dlg.addEventListener('close',()=>{clearPendingPhoto();generation++;working=false;});
  if(new URLSearchParams(location.search).get('profile')==='1')show();
  return {
    authChanged(){loginPending=false;loginError='';if(dlg.open)void render();},
    loginFailed(){loginPending=false;loginError=t('No s’ha iniciat sessió. Torna-ho a provar.','No se ha iniciado sesión. Vuelve a intentarlo.');if(dlg.open)void render();},
    unavailable(){if(dlg.open){generation++;shell(t('El meu perfil','Mi perfil'));dlg.append(note(t('Firebase no està disponible. Comprova internet i torna a carregar.','Firebase no está disponible. Comprueba internet y vuelve a cargar.'),'profile-error'));}}
  };
}
