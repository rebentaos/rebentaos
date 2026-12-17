(() => {
  const header = document.querySelector('header');
  const brand = header?.querySelector('.brand');
  if (!brand) return;
  const page = document.body.dataset.page;
  const standalone = page === 'series' || page === 'stats' || page === 'contact' || page === 'map' || page === 'quiz' || page === 'snake' || page === 'pet';
  const base = standalone ? 'index.html' : '';
  const group = document.createElement('div');
  group.className = 'brand-group';
  brand.before(group);
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.className='menu-toggle';
  toggle.setAttribute('aria-haspopup','dialog'); toggle.setAttribute('aria-controls','site-drawer'); toggle.setAttribute('aria-expanded','false');
  toggle.innerHTML='<span class="hamburger" aria-hidden="true"><i></i><i></i><i></i></span>';
  group.append(toggle,brand);
  const drawer = document.createElement('dialog');
  drawer.id='site-drawer'; drawer.className='drawer'; drawer.setAttribute('aria-label','Menú');
  const links=[
    ['#inici','Inici','Inicio','M3 10 12 3l9 7v11h-6v-7H9v7H3z'],
    ['series.html','Sèries','Series','M3 8h18v13H3z M3 8l2-5 16 3-2 2 M8 4l2 4 M15 5l2 3'],
    ['xifres.html','Rebentaos en xifres','Rebentaos en cifras','M3 3v18h18 M7 17v-5 M12 17V7 M17 17V4'],
    ['mapa.html','Mapa d’aventures','Mapa de aventuras','M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15'],
    ['quiz.html','Quiz Rebentaos','Quiz Rebentaos','M7 3h10v7a5 5 0 0 1-10 0z M7 5H3v4a4 4 0 0 0 4 4 M17 5h4v4a4 4 0 0 1-4 4 M12 15v5 M7 21h10'],
    ['#contingut','Contingut','Contenido','M4 5h16v14H4z M10 9l5 3-5 3z'],
    ['#videos','Últims vídeos','Últimos vídeos','M4 5h16v14H4z M10 9l5 3-5 3z'],
    ['#integrants','Integrants','Integrantes','M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8'],
    ['#esdeveniments','Pròxims esdeveniments','Próximos eventos','M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18'],
    ['#awards','Rebentaos Awards','Rebentaos Awards','M7 3h10v7a5 5 0 0 1-10 0z M7 5H3v4a4 4 0 0 0 4 4 M17 5h4v4a4 4 0 0 1-4 4 M12 15v5 M7 21h10'],
    ['#historia','Història','Historia','M3 12a9 9 0 1 0 3-7 M3 3v5h5 M12 7v5l3 2'],
    ['contacte.html','Contacte','Contacto','M3 5h18v14H3z M3 6l9 7 9-7']
  ];
  const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  const current = {'series':'series.html','stats':'xifres.html','contact':'contacte.html','map':'mapa.html','quiz':'quiz.html','snake':'snake.html','pet':'rebentao.html'}[page];
  function link([href,ca,es,path]) {
    return '<a href="'+(href[0]==='#'?base+href:href)+'"'+(current===href?' aria-current="page"':'')+'>'+icon(path)+'<span data-ca="'+ca+'" data-es="'+es+'">'+ca+'</span><span class="drawer-arrow" aria-hidden="true">›</span></a>';
  }
  const gameLinks = [links.find(item=>item[0]==='quiz.html'),['snake.html','Snake Rebentaos','Snake Rebentaos','M4 5h12a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h12 M17 14l3 3-3 3'],['rebentao.html','El meu Rebentao','Mi Rebentao','M12 21S3 15 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 7-9 13-9 13z']];
  const games = '<details class="drawer-games"'+((page==='quiz'||page==='snake'||page==='pet')?' open':'')+'><summary>'+icon('M7 6h10a4 4 0 0 1 3.8 2.8l1.1 5a2.8 2.8 0 0 1-4.6 2.7L15 14H9l-2.3 2.5a2.8 2.8 0 0 1-4.6-2.7l1.1-5A4 4 0 0 1 7 6 M6 10v4 M4 12h4 M15 10h.01 M18 13h.01')+'<span data-ca="Jocs" data-es="Juegos">Jocs</span><span class="drawer-games-arrow" aria-hidden="true">›</span></summary><div class="drawer-game-links">'+gameLinks.map(link).join('')+'</div></details>';
  drawer.innerHTML='<div class="drawer-head"><a class="brand" href="'+base+'#inici">REBENTAOS<span> EST. 2025</span></a><button type="button" class="drawer-close" aria-label="Tancar menú">✕</button></div><nav aria-label="Menú">'+links.map(item=>item[0]==='quiz.html'?games:link(item)).join('')+'</nav>';
  document.body.append(drawer);
  const close=drawer.querySelector('.drawer-close');
  const lang=document.querySelector('#lang');
  function sync(){
    const l=document.documentElement.lang==='es'?'es':'ca';
    header.querySelector('nav')?.setAttribute('aria-label',l==='es'?'Navegación principal':'Navegació principal');
    drawer.querySelector('nav')?.setAttribute('aria-label',l==='es'?'Menú lateral':'Menú lateral');
    toggle.setAttribute('aria-label',l==='es'?'Abrir menú':'Obrir menú');
    close.setAttribute('aria-label',l==='es'?'Cerrar menú':'Tancar menú');
    if(standalone){document.querySelectorAll('[data-ca]').forEach(el=>el.textContent=el.dataset[l]);}
    else{drawer.querySelectorAll('[data-ca]').forEach(el=>el.textContent=el.dataset[l]);}
  }
  if(standalone){
    let saved='ca';try{saved=localStorage.getItem('rebentaos-lang')||'ca'}catch{}
    document.documentElement.lang=saved==='es'?'es':'ca';lang.value=document.documentElement.lang;
    lang.addEventListener('change',()=>{document.documentElement.lang=lang.value;try{localStorage.setItem('rebentaos-lang',lang.value)}catch{}sync();});
  }else{lang?.addEventListener('change',sync);}
  sync();
  document.querySelector('.skip-link')?.addEventListener('click',()=>document.getElementById('main-content')?.focus());
  toggle.addEventListener('click',()=>{drawer.showModal();toggle.setAttribute('aria-expanded','true');close.focus();});
  close.addEventListener('click',()=>drawer.close());
  drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)drawer.close();}else if(e.target.closest('a'))drawer.close();});
  drawer.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true});});
})();










