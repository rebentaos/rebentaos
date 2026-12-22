(()=>{
 const audio=document.getElementById('pet-background-music'), button=document.getElementById('pet-music');
 const key='rebentaos-pet-music'; let enabled=true;
 try{enabled=localStorage.getItem(key)!=='off'}catch(e){}
 audio.volume=.35;
 function render(){const es=document.documentElement.lang==='es';button.textContent=enabled?'🔊':'🔇';button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',enabled?(es?'Desactivar música':'Desactiva la música'):(es?'Activar música':'Activa la música'));}
 function sync(){if(enabled&&!document.hidden)audio.play().catch(()=>{});else audio.pause();}
 button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'on':'off')}catch(e){}render();sync()});
 document.addEventListener('click',e=>{if(!button.contains(e.target))sync()});
 document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',()=>audio.pause());window.addEventListener('pageshow',sync);
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});render();sync();
})();
