(() => {
  const container = document.getElementById('adventure-map');
  const status = document.getElementById('map-status');
  const reset = document.getElementById('map-reset');
  const selector = document.querySelector('#lang');
  const cards = [...document.querySelectorAll('.map-destination')];
  const coordinates = {
    ametlla:[40.885,0.804], madrid:[40.4168,-3.7038], estartit:[42.053,3.196],
    vinaros:[40.470,0.475], castellbisbal:[41.475,1.981]
  };
  const covers = {
    1:'UmKk0qnzS9I', 2:'n4J7FZ0x81I', 3:'1Qw-TVcbTY4',
    4:'7FstWgZmGtE', 5:'5GgJpseTfcg', 6:'OYAzS-uAuDQ'
  };
  const es = () => document.documentElement.lang === 'es';
  function message(ca, castellano) {
    status.dataset.ca=ca; status.dataset.es=castellano;
    status.textContent=es()?castellano:ca;
  }
  function unavailable() {
    container.hidden=true;
    message('No s’ha pogut carregar el mapa. Pots veure totes les sèries a la llista.',
      'No se ha podido cargar el mapa. Puedes ver todas las series en la lista.');
  }
  if (!container || !window.L) { unavailable(); return; }
  try {
    const map = L.map(container,{scrollWheelZoom:false, maxZoom:18, zoomControl:false});
    const zoom = L.control.zoom({
      zoomInTitle:es()?'Acercar':'Apropar',zoomOutTitle:es()?'Alejar':'Allunyar'
    }).addTo(map);
    const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    let tileErrors=0;
    tiles.on('tileerror',()=>{if(++tileErrors>=3){status.hidden=false;message('La cartografia no està disponible temporalment. Pots consultar les sèries a la llista.','La cartografía no está disponible temporalmente. Puedes consultar las series en la lista.');}});
    tiles.on('tileload',()=>{tileErrors=0;status.hidden=true;});
    const markers = [];
    function popup(card) {
      const node=document.createElement('div');
      const heading=document.createElement('h3');
      heading.textContent=card.querySelector('h3').textContent;
      node.append(heading);
      const grid=document.createElement('div');
      grid.className='map-popup-series';
      const links=card.querySelectorAll('.destination-link');
      if(links.length>1)grid.classList.add('map-popup-series-double');
      links.forEach(link=>{
        const title=link.querySelector('b').textContent;
        const id=covers[Number(title.match(/\d+$/)?.[0])];
        const item=document.createElement('div');
        item.className='map-popup-item';
        if(id){
          const image=document.createElement('img');
          image.className='map-popup-cover';
          image.src='https://i.ytimg.com/vi/'+id+'/mqdefault.jpg';
          image.alt='';
          image.width=320; image.height=180;
          image.decoding='async';
          image.addEventListener('error',()=>image.hidden=true);
          item.append(image);
        }
        const anchor=document.createElement('a');
        anchor.href=link.href; anchor.target='_blank';anchor.rel='noopener noreferrer';
        anchor.textContent=title+' ↗';
        item.append(anchor);
        grid.append(item);
      });
      node.append(grid);
      return node;
    }
    function select(card) {
      cards.forEach(item=>item.classList.toggle('is-selected',item===card));
    }
    const bounds=L.latLngBounds([]);
    cards.forEach(card=>{
      const position=coordinates[card.dataset.location];
      if(!position)return;
      const title=card.querySelector('h3').textContent;
      const number=card.querySelector('.destination-number').textContent;
      const width=number.includes('/')?48:30;
      const marker=L.marker(position,{
        title,alt:title,keyboard:true,
        icon:L.divIcon({className:'adventure-marker',html:number,iconSize:[width,30],iconAnchor:[width/2,15],popupAnchor:[0,-15]})
      }).addTo(map).bindPopup(popup(card),{maxWidth:248,minWidth:190,autoPanPadding:[12,12]});
      marker.on('popupopen',()=>select(card));
      marker.on('popupclose',()=>card.classList.remove('is-selected'));
      markers.push(marker); bounds.extend(position);
      const focus=card.querySelector('.destination-focus');
      focus.disabled=false;
      focus.addEventListener('click',()=>{
        map.setView(position,9,{animate:false});
        marker.openPopup();
        if(window.matchMedia('(max-width: 900px)').matches)container.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      });
    });
    function fit(){map.closePopup();select(null);map.fitBounds(bounds,{padding:[32,32],maxZoom:7,animate:false});}
    fit(); reset.disabled=false; reset.addEventListener('click',fit);
    status.hidden=true;
    function language(){
      container.setAttribute('aria-label',es()?'Mapa interactivo':'Mapa interactiu');
      const z=zoom.getContainer();
      const translations=[es()?'Acercar':'Apropar',es()?'Alejar':'Allunyar'];
      z.querySelectorAll('a').forEach((a,i)=>{a.title=translations[i];a.setAttribute('aria-label',translations[i]);});
    }
    selector.addEventListener('change',language);language();
    if(window.ResizeObserver)new ResizeObserver(()=>map.invalidateSize({pan:false})).observe(container);
  }catch(error){console.warn('Mapa:',error);unavailable();}
})();
