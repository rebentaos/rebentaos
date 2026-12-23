(()=>{
 const $=id=>document.getElementById(id), audio=$('pet-background-music'), button=$('pet-music'), menu=$('pet-music-menu');
 const tracks=[['Raventaos','assets/raventaos.mp3'],['Rebentao gang','assets/rebentao-gang.mp3'],['Cuida al Pou','assets/rebentao-musica.mp3']];
 const key='rebentaos-pet-music';let state={enabled:true,index:2,volume:35,mode:0};
 try{let old=localStorage.getItem(key);if(old==='off')state.enabled=false;else if(old&&old.startsWith('{'))Object.assign(state,JSON.parse(old))}catch(e){}
 if(!tracks[state.index])state.index=2;state.volume=Math.max(0,Math.min(100,Number(state.volume)||0));if(![0,1,2].includes(state.mode))state.mode=0;
 function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch(e){}}
 function sync(){if(state.enabled&&!document.hidden)audio.play().catch(()=>{});else audio.pause()}
 function render(){let es=document.documentElement.lang==='es';button.textContent=state.enabled?'🎵':'🔇';button.setAttribute('aria-label',es?'Menú de música':'Menú de música');$('music-toggle').textContent=state.enabled?(es?'🔇 Silenciar':'🔇 Silencia'):(es?'🔊 Activar':'🔊 Activa');$('music-mode').textContent=(es?['🔁 Repetir','➡ Lista','🔀 Aleatorio']:['🔁 Repeteix','➡ Llista','🔀 Aleatori'])[state.mode];$('music-volume-label').textContent=es?'Volumen':'Volum';$('music-volume').value=state.volume;audio.volume=state.volume/100;audio.loop=state.mode===0;$('music-tracks').replaceChildren(...tracks.map(([name],i)=>{let b=document.createElement('button');b.type='button';b.textContent=(i===state.index?'♫  ':'▷  ')+name;b.setAttribute('aria-pressed',String(i===state.index));b.onclick=()=>{state.enabled=true;select(i)};return b}));}
 function select(i){state.index=i;audio.src=tracks[i][1];save();render();sync()}
 audio.src=tracks[state.index][1];button.onclick=()=>{menu.showModal();button.setAttribute('aria-expanded','true');sync()};$('music-close').onclick=()=>menu.close();menu.addEventListener('close',()=>button.setAttribute('aria-expanded','false'));
 $('music-toggle').onclick=()=>{state.enabled=!state.enabled;save();render();sync()};$('music-mode').onclick=()=>{state.mode=(state.mode+1)%3;save();render()};$('music-volume').oninput=e=>{state.volume=Number(e.target.value);audio.volume=state.volume/100;save()};audio.addEventListener('ended',()=>select(state.mode===2?(state.index+1+Math.floor(Math.random()*2))%3:(state.index+1)%3));
 document.addEventListener('click',sync);document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',()=>audio.pause());window.addEventListener('pageshow',sync);new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});render();sync();
})();
