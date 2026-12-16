(() => {
  const root = document.querySelector('#series-catalog');
  const status = document.querySelector('#catalog-status');
  const lang = document.querySelector('#lang');
  if (!root || !status) return;
  const seasonPattern = /\bREBENTAOS\s*[-–—:]?\s*(\d+)\b/i;
  const firstSeasonPattern = /^AMETLLA\b.*#\s*\d+/iu;
  const knownLabels = {
    1: ['Ametlla de Mar','Ametlla de Mar'],
    2: ['Madrid','Madrid'],
    3: ['Estartit','Estartit'],
    4: ['Ametlla de Mar (part 2)','Ametlla de Mar (parte 2)'],
    5: ['Vinaròs','Vinaròs'],
    6: ['Edició FM','Edición FM']
  };
  function seasonNumber(title) {
    const match = title.match(seasonPattern);
    return match ? Number(match[1]) : firstSeasonPattern.test(title) ? 1 : null;
  }
  function episodeOrder(a,b) {
    const aTrailer = /tr[aàá]iler/i.test(a.title), bTrailer = /tr[aàá]iler/i.test(b.title);
    if(aTrailer !== bTrailer) return aTrailer ? -1 : 1;
    const aNum = a.title.match(/#\s*(\d+)/), bNum = b.title.match(/#\s*(\d+)/);
    if(aNum && bNum) return Number(aNum[1]) - Number(bNum[1]);
    return String(a.publishedAt||'').localeCompare(String(b.publishedAt||''));
  }
  const make = (tag, cls, content) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content != null) node.textContent = content;
    return node;
  };
  const bilingual = (tag, cls, ca, es) => {
    const node = make(tag, cls, document.documentElement.lang === 'es' ? es : ca);
    node.dataset.ca = ca;
    node.dataset.es = es;
    return node;
  };
  function card(video) {
    const link = make('a','video-card');
    link.href = 'https://www.youtube.com/watch?v=' + video.id;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const thumb = make('div','video-thumb');
    const img = make('img');
    img.loading = 'lazy'; img.decoding='async'; img.width=320;img.height=180;
    img.src = 'https://i.ytimg.com/vi/' + video.id + '/mqdefault.jpg';
    img.alt = '';
    const play = make('span','video-play','▶');
    play.setAttribute('aria-hidden','true');
    thumb.append(img,play);
    const info = make('div','video-info');
    info.append(make('h3','',video.title.replace(/\s*\|\s*REBENTAOS\s*[-–—:]?\s*\d+\b.*$/i,'').trim() || video.title),
      bilingual('span','','Mira el vídeo ↗','Ver vídeo ↗'));
    link.append(thumb,info);
    return link;
  }
  function section(items, number) {
    const sec = make('section');
    const head = make('div','season-head');
    if(number) {
      head.append(make('h2','', 'REBENTAOS ' + number));
      const known = knownLabels[number];
      if (known) head.append(bilingual('span','',...known));
      else {
        const label = items.map(v => v.title.match(/\bREBENTAOS\s*[-–—:]?\s*\d+\s*[-–—:]\s*(.+)$/i)?.[1]?.trim()).find(Boolean);
        if(label) head.append(make('span','',label));
      }
    } else head.append(bilingual('h2','','Altres vídeos','Otros vídeos'));
    const grid = make('div','video-grid');
    items.forEach(item => grid.append(card(item)));
    sec.append(head,grid);
    return sec;
  }
  async function load() {
    try {
      const response = await fetch('series.json', {cache:'no-cache'});
      if (!response.ok) throw new Error('Pending catalogue');
      const data = await response.json();
      if(!Array.isArray(data)) throw new Error('Invalid catalogue');
      const groups = new Map(), others = [], seen = new Set();
      for(const v of data) {
        if(!v || !/^[\w-]{11}$/.test(v.id) || typeof v.title !== 'string' || seen.has(v.id)) continue;
        seen.add(v.id);
        const key = seasonNumber(v.title);
        if(key !== null) {
          if(!groups.has(key)) groups.set(key,[]);
          groups.get(key).push(v);
        } else others.push(v);
      }
      if(!groups.size && !others.length) throw new Error('Empty catalogue');
      const fragment = document.createDocumentFragment();
      for(const n of [...groups.keys()].sort((a,b)=>b-a)) {
        const items = groups.get(n).sort(episodeOrder);
        fragment.append(section(items,n));
      }
      if(others.length) fragment.append(section(others,null));
      root.replaceChildren(fragment);
    } catch {
      const message = bilingual('span','','El catàleg complet encara no està disponible.','El catálogo completo todavía no está disponible.');
      status.replaceChildren(message);
      status.hidden = false;
    }
  }
  load();
})();

