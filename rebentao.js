(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const t=(ca,es)=>document.documentElement.lang==='es'?es:ca;
  const KEY='rebentaos-pet-v1';
  const clamp=n=>Math.max(0,Math.min(100,n));
  const nextAccident=()=>Date.now()+(6+Math.random()*6)*3600000;
  const initial=()=>({name:'Rebentao',coins:35,xp:0,food:85,clean:85,energy:85,happy:85,asleep:false,owned:[],equipped:'',last:Date.now(),poop:false,lastToilet:0,wet:false,nextAccident:nextAccident()});
  const accessories={crown:{icon:'👑',ca:'Corona',es:'Corona',price:35},glasses:{icon:'🕶️',ca:'Ulleres',es:'Gafas',price:25},scarf:{icon:'🧣',ca:'Bufanda',es:'Bufanda',price:20}};
  function read(){
    const d=initial();
    try{
      const data=JSON.parse(localStorage.getItem(KEY)||'null');
      if(!data||typeof data!=='object')return d;
      for(const k of ['food','clean','energy','happy'])if(Number.isFinite(data[k]))d[k]=clamp(data[k]);
      for(const k of ['coins','xp'])if(Number.isFinite(data[k]))d[k]=Math.max(0,Math.min(1e8,Math.floor(data[k])));
      if(typeof data.name==='string'&&data.name.trim())d.name=data.name.trim().slice(0,20);
      d.asleep=data.asleep===true;
      d.owned=Array.isArray(data.owned)?[...new Set(data.owned.filter(k=>Object.prototype.hasOwnProperty.call(accessories,k)))]:[];
      d.equipped=d.owned.includes(data.equipped)?data.equipped:'';
      d.poop=data.poop===true;d.wet=data.wet===true;
      if(Number.isFinite(data.lastToilet))d.lastToilet=Math.max(0,Math.min(Date.now(),data.lastToilet));
      if(Number.isFinite(data.nextAccident)&&data.nextAccident>0)d.nextAccident=data.nextAccident;
      if(Number.isFinite(data.last))d.last=Math.min(Date.now(),Math.max(0,data.last));
    }catch{}
    return d;
  }
  let state=read(),room='living',game=null,timeoutIds=new Set(),intervalIds=new Set(),messageTimer=0,touchTime=0,careTimer=0;
  let storageOK=true;
  const rooms={living:['Sala','Sala'],kitchen:['Cuina','Cocina'],bath:['Bany','Baño'],bed:['Habitació','Habitación'],games:['Sala de jocs','Sala de juegos'],shop:['Botiga','Tienda']};
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}catch{storageOK=false}}
  function tick(){
    const now=Date.now(),mins=Math.max(0,Math.min(24*60,(now-state.last)/60000));
    state.last=now;
    state.food=clamp(state.food-mins*.18);
    state.clean=clamp(state.clean-mins*.12);
    state.happy=clamp(state.happy-mins*.10);
    state.energy=clamp(state.energy+mins*(state.asleep?2.3:-.15));
    if(state.asleep&&state.energy>=100)state.asleep=false;
    // Accidents are infrequent, never stack, and persist until cleaned.
    if(!state.wet&&now>=state.nextAccident){state.wet=true;state.clean=clamp(state.clean-18);state.nextAccident=nextAccident()}
  }
  function status(){if(!storageOK){$('pet-status').textContent=t('No es pot desar en aquest dispositiu.','No se puede guardar en este dispositivo.');return} $('pet-status').textContent=t('La teva partida es desa en aquest dispositiu.','Tu partida se guarda en este dispositivo.')}
  function mood(){
    if(state.asleep)return t('Zzz... fins demà.','Zzz... hasta mañana.');
    if(state.wet)return t('Ai! M’he pixat... necessito una dutxa.','¡Uy! Me he meado... necesito una ducha.');
    if(state.food<25)return t('Tinc una gana de por!','¡Me muero de hambre!');
    if(state.clean<25)return t('Faig pudor de Rebentao.','Huelo a Rebentao.');
    if(state.energy<25)return t('Estic rebentat...','Estoy reventado...');
    if(state.happy<25)return t('Fem una partida?','¿Echamos una partida?');
    return t('Ei, rebentao!','¡Ey, rebentao!');
  }
  function renderStats(){
    $('pet-coins').textContent=Math.floor(state.coins);$('pet-name').textContent=state.name;
    $('pet-level').textContent=1+Math.floor(state.xp/100);$('pet-xp').style.width=(state.xp%100)+'%';
    for(const k of ['food','clean','energy','happy']){
      const n=Math.floor(state[k]);$('stat-'+k).value=n;$('value-'+k).textContent=n;
      $('stat-'+k).setAttribute('aria-label',n+'%');
    }
    $('pet-stage').dataset.sleeping=String(state.asleep);
    $('pet-accessory').dataset.kind=state.equipped||'';
    $('pet-stage').dataset.wet=String(state.wet);
    const poop=$('pet-poop');if(poop)poop.hidden=!state.poop||room!=='bath';
    const puddle=$('pet-puddle');if(puddle)puddle.hidden=!state.wet;
    if(!messageTimer)$('pet-speech').textContent=mood();
    status();
  }
  function say(ca,es,effect=''){
    clearTimeout(messageTimer);
    $('pet-speech').textContent=t(ca,es);$('pet-effect').textContent=effect;
    messageTimer=setTimeout(()=>{messageTimer=0;$('pet-effect').textContent='';$('pet-speech').textContent=mood()},2700);
  }
  function persist(){save();renderStats()}
  function clearCare(){
    clearTimeout(careTimer);careTimer=0;
    const fx=$('pet-care-fx');if(fx)fx.dataset.care='';
    const food=$('pet-food-fx');if(food)food.textContent='';
  }
  function animateCare(kind,icon=''){
    if(!kind)return;clearCare();
    const fx=$('pet-care-fx');if(!fx)return;
    const food=$('pet-food-fx');if(food)food.textContent=icon;
    // Force animation restart even when the same object is tapped twice.
    void fx.offsetWidth;fx.dataset.care=kind;
    careTimer=setTimeout(clearCare,kind==='shower'?4300:kind==='soap'?3800:1300);
  }
  function action(stat,amount,cost,ca,es,effect,visual=''){
    tick();
    if(state.asleep){say('Estic dormint!','¡Estoy durmiendo!','💤');persist();return}
    if(state[stat]>=99.5&&!(stat==='clean'&&state.wet)){if(visual==='soap'||visual==='shower')animateCare(visual);say('Ja en tinc prou!','¡Ya tengo suficiente!');persist();return}
    if(state.coins<cost){say('No tens prou monedes. Juga una partida!','No tienes monedas suficientes. ¡Juega una partida!');persist();return}
    state.coins-=cost;state[stat]=clamp(state[stat]+amount);state.xp+=4;
    if(stat==='food')state.happy=clamp(state.happy+2);
    if(stat==='clean'&&state.wet){state.wet=false;state.nextAccident=nextAccident()}
    animateCare(visual,effect);say(ca,es,visual?'':effect);persist();renderPanel();
  }
  function toilet(){
    tick();
    if(room!=='bath'||state.asleep){say('Ara no!','¡Ahora no!');persist();return}
    if(state.poop){say('Recull primer la caca!','¡Recoge primero la caca!');persist();return}
    if(state.lastToilet&&Date.now()-state.lastToilet<180000){say('Encara no tinc ganes.','Todavía no tengo ganas.');persist();return}
    state.poop=true;state.lastToilet=Date.now();say('Ja està! Quina pau.','¡Ya está! Qué paz.','💩');persist();renderPanel();
  }
  function collectPoop(){
    if(room!=='bath'||!state.poop)return;
    state.poop=false;state.coins+=1;say('+1 moneda!','¡+1 moneda!','🪙');persist();renderPanel();
  }
  const button=(id,icon,label,desc,disabled=false)=>'<button type="button" class="pet-item" data-action="'+id+'"'+(disabled?' disabled':'')+'><span aria-hidden="true">'+icon+'</span><b>'+label+'</b><small>'+desc+'</small></button>';
  function renderPanel(){
    const panel=$('pet-panel');
    if(game)return;
    $('pet-stage').dataset.game='false';
    if(room==='living'){
      panel.innerHTML='<h2>'+t('Què fem avui?','¿Qué hacemos hoy?')+'</h2><p>'+t('Toca el Rebentao per animar-lo o visita una habitació.','Toca al Rebentao para animarlo o visita una habitación.')+'</p><div class="pet-items">'+button('pet','♥',t('Acaricia’l','Acarícialo'),t('+4 felicitat','+4 felicidad'))+button('games','🎮',t('Juga','Juega'),t('Guanya monedes','Gana monedas'))+button('water','💧',t('Aigua','Agua'),t('+10 gana · Gratis','+10 hambre · Gratis'))+'</div>';
    }else if(room==='kitchen'){
      panel.innerHTML='<h2>'+t('Hora de menjar','Hora de comer')+'</h2><div class="pet-items">'+button('water','💧',t('Aigua','Agua'),t('+10 gana · Gratis','+10 hambre · Gratis'))+button('pizza','🍕',t('Pizza','Pizza'),'+30 · 🪙 8',state.coins<8)+button('sandwich','🥪',t('Entrepà','Bocadillo'),'+20 · 🪙 5',state.coins<5)+'</div>';
    }else if(room==='bath'){
      panel.innerHTML='<h2>'+t('Que no faci pudor!','¡Que no huela mal!')+'</h2><p>'+t('Una dutxa li farà bé.','Una ducha le sentará bien.')+'</p><div class="pet-items">'+button('soap','🧼',t('Sabó','Jabón'),'+25 · '+t('Gratis','Gratis'))+button('shower','🚿',t('Dutxa','Ducha'),'+45 · 🪙 3',state.coins<3)+button('toilet','🚽',t('Vàter','Retrete'),state.poop?t('Recull la caca','Recoge la caca'):t('Gratis','Gratis'))+'</div>';
    }else if(room==='bed'){
      panel.innerHTML='<h2>'+t('Descansa, rebentao.','Descansa, rebentao.')+'</h2><p>'+t('Dormir recupera energia amb el temps, fins i tot amb l’app tancada.','Dormir recupera energía con el tiempo, incluso con la app cerrada.')+'</p><div class="pet-items">'+button('sleep',state.asleep?'☀️':'💡',state.asleep?t('Desperta’l','Despiértalo'):t('Apaga el llum','Apaga la luz'),state.asleep?t('Llum encès','Encender luz'):t('A dormir','A dormir'))+'</div>';
    }else if(room==='games'){
      panel.innerHTML='<h2>'+t('Sala de jocs','Sala de juegos')+'</h2><p>'+t('Guanya monedes i experiència.','Gana monedas y experiencia.')+'</p><div class="pet-items">'+button('catch','🥪',t('Caça entrepans','Caza bocadillos'),t('20 segons','20 segundos'))+button('memory','🧩',t('Memòria','Memoria'),t('6 parelles','6 parejas'))+button('reflex','⚡',t('Reflexos','Reflejos'),t('5 rondes','5 rondas'))+'</div>';
    }else{
      panel.innerHTML='<h2>'+t('Botiga de Rebentaos','Tienda de Rebentaos')+'</h2><p>'+t('Dona-li personalitat al teu Rebentao.','Dale personalidad a tu Rebentao.')+'</p><div class="pet-items">'+Object.entries(accessories).map(([id,a])=>button('shop-'+id,a.icon,t(a.ca,a.es),state.equipped===id?t('Equipat · Treu-lo','Equipado · Quitar'):state.owned.includes(id)?t('Posa-te’l','Equipar'):'🪙 '+a.price,!state.owned.includes(id)&&state.coins<a.price)).join('')+'</div>';
    }
  }
  function selectRoom(next){
    if(!Object.prototype.hasOwnProperty.call(rooms,next))return;
    if(game)clearGame();
    clearCare();
    $('pet-stage').dataset.game='false';
    tick();room=next;
    $('pet-stage').dataset.room=room;$('pet-room-sign').textContent=t(...rooms[room]);
    document.querySelectorAll('#pet-rooms [data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===room)));
    persist();renderPanel();
  }
  function pet(){
    if(Date.now()-touchTime<1800)return;
    touchTime=Date.now();action('happy',4,0,'Això sí que és vida.','Esto sí que es vida.','♥');
  }
  function later(fn,ms){const id=setTimeout(()=>{timeoutIds.delete(id);fn()},ms);timeoutIds.add(id);return id}
  function every(fn,ms){const id=setInterval(fn,ms);intervalIds.add(id);return id}
  function clearGame(){for(const id of timeoutIds)clearTimeout(id);for(const id of intervalIds)clearInterval(id);timeoutIds.clear();intervalIds.clear();game=null}
  function finishGame(coins,xp,label){
    if(!game)return;clearGame();tick();
    state.coins+=Math.max(0,coins);state.xp+=Math.max(0,xp);state.happy=clamp(state.happy+12);state.energy=clamp(state.energy-4);persist();
    $('pet-panel').innerHTML='<div class="pet-game-top"><h2>'+t('Partida acabada!','¡Partida terminada!')+'</h2></div><p>'+label+'</p><p class="pet-score">+'+coins+' 🪙 · +'+xp+' XP</p><button type="button" class="pet-action" data-action="games">'+t('Torna als jocs','Volver a los juegos')+'</button>';
    say('Ben jugat!','¡Bien jugado!','🎉');
  }
  function gameHeader(title){return '<div class="pet-game-top"><h2>'+title+'</h2><button class="pet-game-back" type="button" data-action="games">'+t('Surt','Salir')+'</button></div>'}
  function startCatch(){
    $('pet-stage').dataset.game='true';
    game={kind:'catch',points:0,target:Math.floor(Math.random()*9),end:Date.now()+20000};
    $('pet-panel').innerHTML=gameHeader(t('Caça entrepans','Caza bocadillos'))+'<p class="pet-score" id="game-score">20s · 0</p><div class="pet-grid" id="catch-grid">'+Array.from({length:9},(_,i)=>'<button type="button" class="pet-tap" data-action="catch-'+i+'" aria-label="Casella '+(i+1)+'"></button>').join('')+'</div>';
    function paint(){if(game?.kind!=='catch')return;const remaining=Math.max(0,Math.ceil((game.end-Date.now())/1000));if(!remaining){const n=game.points;finishGame(n*2,n*3,t('Entrepans: ','Bocadillos: ')+n);return}$('game-score').textContent=remaining+'s · '+game.points;document.querySelectorAll('#catch-grid button').forEach((b,i)=>{const active=i===game.target;b.textContent=active?'🥪':'·';b.classList.toggle('target',active);b.setAttribute('aria-label',active?t('Entrepà!','¡Bocadillo!'):t('Buit','Vacío'))})}
    game.paint=paint;paint();
    every(()=>{if(game?.kind==='catch'){let n=(game.target+1+Math.floor(Math.random()*8))%9;game.target=n;paint()}},1050);
    every(paint,200);
  }
  function startMemory(){
    $('pet-stage').dataset.game='true';
    const deck=['🍕','🎸','⚽','🎮','🧃','🎧'].flatMap(x=>[x,x]);
    for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    game={kind:'memory',deck,matched:new Set(),opened:[],moves:0,lock:false};
    $('pet-panel').innerHTML=gameHeader(t('Memòria','Memoria'))+'<p id="game-score" class="pet-score">0 / 6</p><div class="pet-grid pet-memory" id="memory-grid">'+deck.map((_,i)=>'<button class="pet-tap" type="button" data-action="memory-'+i+'" aria-label="Carta '+(i+1)+'">?</button>').join('')+'</div>';
    game.paint=()=>{if(game?.kind!=='memory')return;$('game-score').textContent=(game.matched.size/2)+' / 6 · '+game.moves+' '+t('intents','intentos');document.querySelectorAll('#memory-grid button').forEach((b,i)=>{let show=game.opened.includes(i)||game.matched.has(i);b.textContent=show?game.deck[i]:'?';b.classList.toggle('revealed',show);b.classList.toggle('matched',game.matched.has(i));b.disabled=game.matched.has(i);b.setAttribute('aria-label',show?game.deck[i]:t('Carta tapada','Carta oculta')+' '+(i+1))})};
  }
  function startReflex(){
    $('pet-stage').dataset.game='true';
    game={kind:'reflex',round:0,results:[],phase:'idle',readyAt:0};
    $('pet-panel').innerHTML=gameHeader(t('Reflexos','Reflejos'))+'<p id="game-score" class="pet-score"></p><button class="pet-action pet-react" type="button" id="react-target" data-action="react"></button>';
    nextReflex();
  }
  function nextReflex(){
    if(game?.kind!=='reflex')return;
    if(game.round>=5){let valid=game.results.filter(x=>x!==null);let average=valid.length?Math.round(valid.reduce((a,b)=>a+b,0)/valid.length):0;let coins=game.results.reduce((n,r)=>n+(r===null?0:r<250?8:r<450?6:3),0);finishGame(coins,valid.length*8,valid.length?t('Mitjana: ','Media: ')+average+' ms · '+valid.length+'/5':t('Cap ronda vàlida.','Ninguna ronda válida.'));return}
    game.phase='wait';const token=++game.round;$('react-target').classList.remove('ready');$('react-target').textContent=t('Espera al verd...','Espera al verde...');$('game-score').textContent=t('Ronda ','Ronda ')+token+'/5';
    later(()=>{if(game?.kind!=='reflex'||game.round!==token||game.phase!=='wait')return;game.phase='ready';game.readyAt=performance.now();$('react-target').textContent=t('ARA!','¡AHORA!');$('react-target').classList.add('ready');later(()=>{if(game?.kind==='reflex'&&game.round===token&&game.phase==='ready'){game.results.push(null);game.phase='result';$('react-target').classList.remove('ready');$('react-target').textContent=t('Massa tard!','¡Demasiado tarde!');later(nextReflex,900)}},3000)},1000+Math.random()*2400);
  }
  function react(){
    if(game?.kind!=='reflex'||game.phase==='result')return;
    const valid=game.phase==='ready',ms=valid?Math.max(1,Math.round(performance.now()-game.readyAt)):null;game.results.push(ms);game.phase='result';$('react-target').classList.remove('ready');$('react-target').textContent=valid?ms+' ms':t('Massa aviat!','¡Demasiado pronto!');
    later(nextReflex,900);
  }
  $('pet-panel').addEventListener('click',e=>{
    const b=e.target.closest('button[data-action]');if(!b)return;const a=b.dataset.action;
    if(a==='games'){selectRoom('games');return}
    if(game){
      if(a.startsWith('catch-')&&game.kind==='catch'&&Date.now()<game.end&&+a.slice(6)===game.target){game.points++;game.target=(game.target+1+Math.floor(Math.random()*8))%9;game.paint()}
      if(a.startsWith('memory-')&&game.kind==='memory'&&!game.lock){const i=+a.slice(7);if(game.matched.has(i)||game.opened.includes(i))return;game.opened.push(i);game.paint();if(game.opened.length===2){game.moves++;game.lock=true;const [x,y]=game.opened;if(game.deck[x]===game.deck[y]){game.matched.add(x);game.matched.add(y);game.opened=[];game.lock=false;game.paint();if(game.matched.size===12){const n=game.moves;finishGame(Math.max(8,40-n),45,t('Parelles trobades en ','Parejas encontradas en ')+n+' '+t('intents.','intentos.'))}}else{later(()=>{if(game?.kind==='memory'){game.opened=[];game.lock=false;game.paint()}},700)}}}
      if(a==='react')react();return;
    }
    if(a==='pet'){pet();return}
    if(a==='water')action('food',10,0,'Glup!','¡Glup!','💧','food');
    if(a==='pizza')action('food',30,8,'Visca la pizza!','¡Viva la pizza!','🍕','food');
    if(a==='sandwich')action('food',20,5,'Boníssim!','¡Buenísimo!','🥪','food');
    if(a==='toilet'){toilet();return}
    if(a==='soap')action('clean',25,0,'Com nou!','¡Como nuevo!','🫧','soap');
    if(a==='shower')action('clean',45,3,'Ni una mica de pudor.','Ni un poco de olor.','🫧','shower');
    if(a==='sleep'){tick();state.asleep=!state.asleep;state.last=Date.now();say(state.asleep?'Bona nit!':'Bon dia!',state.asleep?'¡Buenas noches!':'¡Buenos días!',state.asleep?'💤':'☀️');persist();renderPanel()}
    if(a==='catch'||a==='memory'||a==='reflex'){tick();if(state.asleep){say('Desperta’m abans!','¡Despiértame primero!','💤');persist();return}if(a==='catch')startCatch();if(a==='memory')startMemory();if(a==='reflex')startReflex()}
    if(a.startsWith('shop-')){const id=a.slice(5),item=accessories[id];if(!item)return;if(state.owned.includes(id)){state.equipped=state.equipped===id?'':id}else if(state.coins>=item.price){state.coins-=item.price;state.owned.push(id);state.equipped=id;state.xp+=8;say('Quin estil!','¡Qué estilo!','✨')}persist();renderPanel()}
  });
  $('pet-hotspots')?.addEventListener('click',e=>{const b=e.target.closest('button[data-scene-action]');if(!b||game)return;const target=$('pet-panel').querySelector('[data-action="'+b.dataset.sceneAction+'"]');if(target&&!target.disabled)target.click();else say('No disponible ara.','No disponible ahora.')});
  $('pet-rooms').addEventListener('click',e=>{const b=e.target.closest('button[data-room]');if(b)selectRoom(b.dataset.room)});
  $('pet-poop')?.addEventListener('click',collectPoop);
  $('pet-character').addEventListener('click',pet);
  $('pet-rename').addEventListener('click',()=>{const name=prompt(t('Com es diu el teu Rebentao?','¿Cómo se llama tu Rebentao?'),state.name);if(name?.trim()){state.name=name.trim().slice(0,20);persist()}});
  const languageButton=$('pet-language');
  function syncLanguageButton(){if(languageButton)languageButton.textContent=document.documentElement.lang==='es'?'ESP':'CAT'}
  if(languageButton)languageButton.addEventListener('click',()=>{const select=$('lang');select.value=document.documentElement.lang==='es'?'ca':'es';select.dispatchEvent(new Event('change',{bubbles:true}))});
  $('lang').addEventListener('change',()=>{syncLanguageButton();clearGame();clearTimeout(messageTimer);messageTimer=0;selectRoom(room)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearCare();tick();save();if(game){clearGame();renderPanel()}}else{tick();persist()}});
  window.addEventListener('pagehide',()=>{tick();save()});
  setInterval(()=>{const wasAsleep=state.asleep;tick();persist();if(wasAsleep!==state.asleep&&room==='bed')renderPanel()},15000);
  let swipe=null;
  $('pet-stage').addEventListener('touchstart',e=>{if(game||e.target.closest('button')){swipe=null;return}const p=e.changedTouches[0];swipe={x:p.clientX,y:p.clientY}},{passive:true});
  $('pet-stage').addEventListener('touchend',e=>{if(!swipe||game)return;const p=e.changedTouches[0],dx=p.clientX-swipe.x,dy=p.clientY-swipe.y;swipe=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.3){const keys=Object.keys(rooms),i=keys.indexOf(room);selectRoom(keys[(i+(dx<0?1:keys.length-1))%keys.length])}},{passive:true});
  syncLanguageButton();tick();selectRoom('living');
})();
