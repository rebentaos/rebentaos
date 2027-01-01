(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const t=(ca,es)=>document.documentElement.lang==='es'?es:ca;
  const KEY='rebentaos-pet-v1';
  const clamp=n=>Math.max(0,Math.min(100,n));
  const nextAccident=()=>Date.now()+(6+Math.random()*6)*3600000;
  const rankWeekKey=()=> 'w'+Math.floor((Date.now()-345600000)/604800000);
  const initial=()=>({saveId:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),catchBest:0,memoryBestMoves:0,reflexBestMs:0,rankWeek:{key:rankWeekKey(),xp:0},rankCreator:false,name:'Rebentao',coins:35,xp:0,rewardedLevel:1,food:85,clean:85,energy:85,happy:85,asleep:false,owned:[],equipped:'',outfit:{},hairBestMs:0,scrollBest:0,flightBest:0,raveBest:{},gangBest:0,last:Date.now(),poop:false,lastToilet:0,wet:false,nextAccident:nextAccident()});
  const accessories={
    crown:{icon:"👑",ca:"Corona",es:"Corona",price:1425,slot:"head"},
    cap:{icon:"🧢",ca:"Gorra R",es:"Gorra R",price:209,slot:"head"},
    beanie:{icon:"🧶",ca:"Gorro de llana",es:"Gorro de lana",price:333,slot:"head"},
    headphones:{icon:"🎧",ca:"Auriculars",es:"Auriculares",price:903,slot:"head"},
    capBlack:{icon:"🧢",ca:"Gorra negra",es:"Gorra negra",price:238,slot:"head"},
    capGreen:{icon:"🧢",ca:"Gorra verda",es:"Gorra verde",price:266,slot:"head"},
    beaniePink:{icon:"🧶",ca:"Gorro rosa",es:"Gorro rosa",price:380,slot:"head"},
    headphonesGold:{icon:"🎧",ca:"Auriculars daurats",es:"Auriculares dorados",price:2375,slot:"head"},
    bucket:{icon:"👒",ca:"Barret de pescador",es:"Sombrero de pescador",price:570,slot:"head"},
    topHat:{icon:"🎩",ca:"Barret de copa",es:"Sombrero de copa",price:855,slot:"head"},
    cowboy:{icon:"🤠",ca:"Barret de cowboy",es:"Sombrero de vaquero",price:760,slot:"head"},
    beret:{icon:"🎨",ca:"Boina",es:"Boina",price:428,slot:"head"},
    graduation:{icon:"🎓",ca:"Birret",es:"Birrete",price:1140,slot:"head"},
    pirate:{icon:"🏴‍☠️",ca:"Barret pirata",es:"Sombrero pirata",price:1710,slot:"head"},
    halo:{icon:"😇",ca:"Aurèola",es:"Aureola",price:4750,slot:"head"},
    devil:{icon:"😈",ca:"Banyes de dimoni",es:"Cuernos de diablo",price:2850,slot:"head"},
    diamondCrown:{icon:"💎",ca:"Corona de diamants",es:"Corona de diamantes",price:19000,slot:"head"},
    glasses:{icon:"🕶️",ca:"Ulleres",es:"Gafas",price:171,slot:"face"},
    heart:{icon:"💗",ca:"Ulleres de cor",es:"Gafas de corazón",price:304,slot:"face"},
    monocle:{icon:"🧐",ca:"Monocle",es:"Monóculo",price:618,slot:"face"},
    roundGlasses:{icon:"👓",ca:"Ulleres rodones",es:"Gafas redondas",price:247,slot:"face"},
    goldGlasses:{icon:"✨",ca:"Ulleres daurades",es:"Gafas doradas",price:1140,slot:"face"},
    pixelGlasses:{icon:"😎",ca:"Ulleres pixel",es:"Gafas pixel",price:760,slot:"face"},
    skiGoggles:{icon:"🥽",ca:"Ulleres d’esquí",es:"Gafas de esquí",price:1330,slot:"face"},
    starGlasses:{icon:"⭐",ca:"Ulleres d’estrella",es:"Gafas de estrella",price:1520,slot:"face"},
    blueGlasses:{icon:"🕶️",ca:"Ulleres blaves",es:"Gafas azules",price:399,slot:"face"},
    mask:{icon:"😷",ca:"Mascareta",es:"Mascarilla",price:285,slot:"face"},
    moustache:{icon:"🥸",ca:"Bigoti",es:"Bigote",price:285,slot:"facial"},
    handlebar:{icon:"👨🏻",ca:"Bigoti de senyor",es:"Bigote de señor",price:570,slot:"facial"},
    beard:{icon:"🧔",ca:"Barba de llenyataire",es:"Barba de leñador",price:1710,slot:"facial"},
    goatee:{icon:"🧔🏻",ca:"Perilla",es:"Perilla",price:665,slot:"facial"},
    scarf:{icon:"🧣",ca:"Bufanda",es:"Bufanda",price:143,slot:"neck"},
    tie:{icon:"👔",ca:"Corbata",es:"Corbata",price:209,slot:"neck"},
    bow:{icon:"🎀",ca:"Corbatí",es:"Pajarita",price:238,slot:"neck"},
    chain:{icon:"🏅",ca:"Medalla R",es:"Medalla R",price:1140,slot:"neck"},
    scarfBlue:{icon:"🧣",ca:"Bufanda blava",es:"Bufanda azul",price:228,slot:"neck"},
    tieGold:{icon:"👔",ca:"Corbata daurada",es:"Corbata dorada",price:570,slot:"neck"},
    bowMint:{icon:"🎀",ca:"Corbatí menta",es:"Pajarita menta",price:285,slot:"neck"},
    diamondChain:{icon:"💎",ca:"Cadena de diamants",es:"Cadena de diamantes",price:6175,slot:"neck"},
    rainbowScarf:{icon:"🌈",ca:"Bufanda arc de Sant Martí",es:"Bufanda arcoíris",price:903,slot:"neck"},
    blue:{icon:"👟",ca:"Bambes blaves",es:"Zapatillas azules",price:399,slot:"feet"},
    gold:{icon:"✨",ca:"Bambes daurades",es:"Zapatillas doradas",price:1710,slot:"feet"},
    redShoes:{icon:"👟",ca:"Bambes vermelles",es:"Zapatillas rojas",price:333,slot:"feet"},
    blackShoes:{icon:"👟",ca:"Bambes negres",es:"Zapatillas negras",price:380,slot:"feet"},
    whiteShoes:{icon:"👟",ca:"Bambes blanques",es:"Zapatillas blancas",price:475,slot:"feet"},
    pinkShoes:{icon:"👟",ca:"Bambes roses",es:"Zapatillas rosas",price:428,slot:"feet"},
    greenShoes:{icon:"👟",ca:"Bambes llima",es:"Zapatillas lima",price:523,slot:"feet"},
    rainbowShoes:{icon:"🌈",ca:"Bambes arc de Sant Martí",es:"Zapatillas arcoíris",price:2280,slot:"feet"},
    green:{icon:"🟢",ca:"Catifa verda",es:"Alfombra verde",price:190,slot:"decor"},
    purple:{icon:"🟣",ca:"Catifa lila",es:"Alfombra lila",price:190,slot:"decor"},
    neon:{icon:"💡",ca:"Llum de neó",es:"Luz de neón",price:1425,slot:"decor"},
    redRug:{icon:"🔴",ca:"Catifa vermella",es:"Alfombra roja",price:190,slot:"decor"},
    blueRug:{icon:"🔵",ca:"Catifa blava",es:"Alfombra azul",price:190,slot:"decor"},
    checkerRug:{icon:"🏁",ca:"Catifa de quadres",es:"Alfombra de cuadros",price:475,slot:"decor"},
    leopardRug:{icon:"🐆",ca:"Catifa de lleopard",es:"Alfombra de leopardo",price:760,slot:"decor"},
    starRug:{icon:"🌟",ca:"Catifa estrellada",es:"Alfombra estrellada",price:1615,slot:"decor"},
    goldRug:{icon:"🟡",ca:"Catifa daurada",es:"Alfombra dorada",price:3040,slot:"decor"},
    rainbowRug:{icon:"🌈",ca:"Catifa arc de Sant Martí",es:"Alfombra arcoíris",price:1330,slot:"decor"},
    oceanWall:{icon:"🌊",ca:"Paret oceànica",es:"Pared oceánica",price:1995,slot:"decor"},
    galaxyWall:{icon:"🌌",ca:"Paret galàctica",es:"Pared galáctica",price:4275,slot:"decor"},
    earrings:{icon:"💍",ca:"Arracades daurades",es:"Pendientes dorados",price:713,slot:"extra"},
    diamondStuds:{icon:"💎",ca:"Arracades de diamant",es:"Pendientes de diamante",price:3800,slot:"extra"},
    angelWings:{icon:"🪽",ca:"Ales d’àngel",es:"Alas de ángel",price:5700,slot:"extra"},
    batWings:{icon:"🦇",ca:"Ales de ratpenat",es:"Alas de murciélago",price:3325,slot:"extra"},
    butterflyWings:{icon:"🦋",ca:"Ales de papallona",es:"Alas de mariposa",price:2375,slot:"extra"},
    capWhite:{icon:"🧢",ca:"Gorra blanca",es:"Gorra blanca",price:228,slot:"head"},
    capBlue:{icon:"🧢",ca:"Gorra blava",es:"Gorra azul",price:247,slot:"head"},
    beanieOrange:{icon:"🧶",ca:"Gorro taronja",es:"Gorro naranja",price:380,slot:"head"},
    bucketNight:{icon:"👒",ca:"Barret de pescador negre",es:"Sombrero de pescador negro",price:523,slot:"head"},
    chefHat:{icon:"👨‍🍳",ca:"Barret de cuiner",es:"Gorro de cocinero",price:950,slot:"head"},
    spaceHelmet:{icon:"🪖",ca:"Casc espacial",es:"Casco espacial",price:4750,slot:"head"},
    emeraldCrown:{icon:"👑",ca:"Corona d’esmaragdes",es:"Corona de esmeraldas",price:5700,slot:"head"},
    maskBlack:{icon:"😷",ca:"Mascareta negra",es:"Mascarilla negra",price:266,slot:"face"},
    redGlasses:{icon:"👓",ca:"Ulleres vermelles",es:"Gafas rojas",price:380,slot:"face"},
    clearRoundGlasses:{icon:"👓",ca:"Ulleres transparents",es:"Gafas transparentes",price:475,slot:"face"},
    gingerMoustache:{icon:"🥸",ca:"Bigoti pèl-roig",es:"Bigote pelirrojo",price:475,slot:"facial"},
    neonGlasses:{icon:"🕶️",ca:"Ulleres de neó",es:"Gafas de neón",price:1900,slot:"face"},
    rubyGlasses:{icon:"💎",ca:"Ulleres de robins",es:"Gafas de rubíes",price:4370,slot:"face"},
    goldMask:{icon:"🎭",ca:"Màscara daurada",es:"Máscara dorada",price:5320,slot:"face"},
    cosmicVisor:{icon:"🌌",ca:"Visor còsmic",es:"Visor cósmico",price:18050,slot:"face"},
    scarfYellow:{icon:"🧣",ca:"Bufanda groga",es:"Bufanda amarilla",price:333,slot:"neck"},
    bowBlack:{icon:"🎀",ca:"Corbatí negre",es:"Pajarita negra",price:333,slot:"neck"},
    tieNavy:{icon:"👔",ca:"Corbata blava",es:"Corbata azul",price:428,slot:"neck"},
    scarfGreen:{icon:"🧣",ca:"Bufanda verda",es:"Bufanda verde",price:475,slot:"neck"},
    pearlNecklace:{icon:"🤍",ca:"Collaret de perles",es:"Collar de perlas",price:570,slot:"neck"},
    silverPendant:{icon:"🥈",ca:"Medalla de plata",es:"Medalla de plata",price:855,slot:"neck"},
    tartanScarf:{icon:"🧣",ca:"Bufanda escocesa",es:"Bufanda escocesa",price:950,slot:"neck"},
    bowStriped:{icon:"🎀",ca:"Corbatí de ratlles",es:"Pajarita de rayas",price:760,slot:"neck"},
    rubyPendant:{icon:"❤️",ca:"Penjoll de robí",es:"Colgante de rubí",price:2375,slot:"neck"},
    goldScarf:{icon:"🧣",ca:"Bufanda daurada",es:"Bufanda dorada",price:1900,slot:"neck"},
    tiePrism:{icon:"👔",ca:"Corbata prismàtica",es:"Corbata prismática",price:2660,slot:"neck"},
    cosmicNecklace:{icon:"☄️",ca:"Collaret de l’univers",es:"Collar del universo",price:19000,slot:"neck"},
    sandals:{icon:"🩴",ca:"Sandàlies",es:"Sandalias",price:171,slot:"feet"},
    flipFlops:{icon:"🩴",ca:"Xancletes blaves",es:"Chanclas azules",price:190,slot:"feet"},
    socksWhite:{icon:"🧦",ca:"Mitjons blancs",es:"Calcetines blancos",price:209,slot:"feet"},
    socksStriped:{icon:"🧦",ca:"Mitjons de ratlles",es:"Calcetines de rayas",price:238,slot:"feet"},
    slippers:{icon:"🥿",ca:"Sabatilles de casa",es:"Zapatillas de casa",price:266,slot:"feet"},
    hikingBoots:{icon:"🥾",ca:"Botes de muntanya",es:"Botas de montaña",price:760,slot:"feet"},
    highTops:{icon:"👟",ca:"Bambes altes vermelles",es:"Zapatillas altas rojas",price:903,slot:"feet"},
    footballBoots:{icon:"⚽",ca:"Botes de futbol",es:"Botas de fútbol",price:855,slot:"feet"},
    skateShoes:{icon:"🛹",ca:"Bambes de skate",es:"Zapatillas de skate",price:950,slot:"feet"},
    snowBoots:{icon:"🥾",ca:"Botes de neu",es:"Botas de nieve",price:1140,slot:"feet"},
    flameShoes:{icon:"🔥",ca:"Bambes de foc",es:"Zapatillas de fuego",price:2375,slot:"feet"},
    iceShoes:{icon:"❄️",ca:"Bambes de gel",es:"Zapatillas de hielo",price:2660,slot:"feet"},
    emeraldShoes:{icon:"💚",ca:"Bambes d’esmaragdes",es:"Zapatillas de esmeraldas",price:4275,slot:"feet"},
    neonShoes:{icon:"💡",ca:"Bambes de neó",es:"Zapatillas de neón",price:4750,slot:"feet"},
    rubyBoots:{icon:"💎",ca:"Botes de robí",es:"Botas de rubí",price:5700,slot:"feet"},
    diamondShoes:{icon:"💎",ca:"Bambes de diamants",es:"Zapatillas de diamantes",price:19000,slot:"feet"},
    orangeRug:{icon:"🟠",ca:"Catifa taronja",es:"Alfombra naranja",price:190,slot:"decor"},
    mintRug:{icon:"🟢",ca:"Catifa menta",es:"Alfombra menta",price:333,slot:"decor"},
    dotRug:{icon:"⚪",ca:"Catifa de punts",es:"Alfombra de lunares",price:428,slot:"decor"},
    woodWall:{icon:"🪵",ca:"Paret de fusta",es:"Pared de madera",price:523,slot:"decor"},
    pinkWall:{icon:"🌸",ca:"Paret rosa",es:"Pared rosa",price:380,slot:"decor"},
    brickWall:{icon:"🧱",ca:"Paret de maons",es:"Pared de ladrillos",price:570,slot:"decor"},
    marbleRug:{icon:"⬜",ca:"Catifa de marbre",es:"Alfombra de mármol",price:855,slot:"decor"},
    retroWall:{icon:"🟡",ca:"Paret retro",es:"Pared retro",price:903,slot:"decor"},
    mountainWall:{icon:"🏔️",ca:"Paret de muntanya",es:"Pared de montaña",price:1140,slot:"decor"},
    mosaicRug:{icon:"🔷",ca:"Catifa de mosaic",es:"Alfombra de mosaico",price:1045,slot:"decor"},
    lavaWall:{icon:"🌋",ca:"Paret de lava",es:"Pared de lava",price:5700,slot:"decor"},
    royalCosmos:{icon:"✨",ca:"Palau còsmic",es:"Palacio cósmico",price:19000,slot:"decor"},
    veteran96:{icon:"🎖️",ca:"Medalla de veterà",es:"Medalla de veterano",price:0,slot:"neck",level:50},
    supreme96:{icon:"👑",ca:"Corona Rebentao suprem",es:"Corona Rebentao supremo",price:0,slot:"head",level:100},
    realHair:{icon:"💇",ca:"Cabells de veritat",es:"Pelo de verdad",price:1000000,slot:"hair"}
  };
  const shopGroups={head:['Cap','Cabeza'],face:['Cara','Cara'],neck:['Coll','Cuello'],feet:['Calçat','Calzado'],decor:['Decoració','Decoración'],hair:['Cabells','Pelo']};
  const shopCategory=(id,item)=>item.slot==='facial'?'face':item.slot==='extra'?(id==='earrings'||id==='diamondStuds'?'face':'neck'):item.slot;
  const coinLabel=n=>String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
  const rarities={
    common:['Comú','Común'],
    uncommon:['Poc comú','Poco común'],
    rare:['Rar','Raro'],
    epic:['Èpic','Épico'],
    legendary:['Legendari','Legendario'],
    mythic:['Mític','Mítico'],
    hair:['Cabells','Pelo']
  };
  const shopRarityOf=item=>item.level?'mythic':item.slot==='hair'?'hair':item.price<=285?'common':item.price<=570?'uncommon':item.price<=1140?'rare':item.price<=2850?'epic':item.price<=6175?'legendary':'mythic';
  const levelRequirements={common:1,uncommon:5,rare:10,epic:15,legendary:20,mythic:30,hair:1};
  const playerLevel=()=>1+Math.floor(state.xp/100);
  const requiredLevel=item=>item.level||levelRequirements[shopRarityOf(item)]||1;
  const levelLocked=(id,item)=>!creatorMode&&!state.owned.includes(id)&&playerLevel()<requiredLevel(item);
  function levelReward(n){return Math.min(500,25+n*5)}
  function rewardLevels(){
    const n=playerLevel(),previous=state.rewardedLevel||n;
    if(n<=previous)return;
    state.rewardedLevel=n;
    if(creatorMode)return;
    let total=0;for(let i=previous+1;i<=n;i++)total+=levelReward(i);
    state.coins+=total;
    const toast=$('level-toast');toast.textContent=t('Nivell ','Nivel ')+n+'! +'+coinLabel(total)+' 🪙';toast.hidden=false;
    clearTimeout(levelToastTimer);levelToastTimer=setTimeout(()=>toast.hidden=true,3500);
  }
  let levelToastTimer=0;
  function showLevels(){
    if(game)return;
    const n=playerLevel();const dialog=$('level-dialog');
    $('level-title').textContent=t('Progressió','Progresión');
    $('level-summary').textContent=t('Nivell ','Nivel ')+n+' · '+(state.xp%100)+'/100 XP · '+t('Següent premi: ','Próximo premio: ')+levelReward(n+1)+' 🪙';
    $('level-list').innerHTML=[[1,'Comuns','Comunes'],[5,'Poc comuns','Poco comunes'],[10,'Rars','Raros'],[15,'Èpics','Épicos'],[20,'Legendari','Legendarios'],[30,'Mítics','Míticos'],[50,'Medalla de veterà','Medalla de veterano'],[100,'Corona Rebentao suprem','Corona Rebentao supremo']].map(([l,ca,es])=>'<div class="level-row"><b>'+ (n>=l?'✓':'🔒')+' '+t('Nivell ','Nivel ')+l+'</b><span>'+t(ca,es)+'</span></div>').join('');
    if(!dialog.open)dialog.showModal();
  }
  let shopFilter='all',shopRarity='all';
  // Local creator unlock; no account or other player's save is affected.
  // Only a one-way verifier is distributed. The activation code stays private.
  const CREATOR_KEY='rebentaos-pet-creator-proof-v1';
  const CREATOR_HISTORY='rebentaos-pet-creator-history-v1';
  const CREATOR_VERIFY='4c689fd5fccfd1f02b9aff14d9190ab85c50680f9845d1f61b98af4fd04ba4ee';
  let creatorMode=false,creatorBusy=false,creatorTaps=0,creatorTapStarted=0;
  async function digest(text){
    const value=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    return Array.from(new Uint8Array(value),b=>b.toString(16).padStart(2,'0')).join('');
  }
  const canAfford=cost=>creatorMode||state.coins>=cost;
  function spend(cost){if(!creatorMode)state.coins-=cost}
  function applyCreatorMode(active){
    creatorMode=active;
    if(active){
      state.rankCreator=true;
      try{localStorage.setItem(CREATOR_HISTORY,'1')}catch{}
      save();
      window.dispatchEvent(new Event("pet-creator-active"));
    }
    renderStats();renderPanel();
  }
  async function restoreCreator(){
    try{
      const proof=localStorage.getItem(CREATOR_KEY)||'';
      if(/^[a-f0-9]{64}$/.test(proof)&&await digest(proof)===CREATOR_VERIFY)applyCreatorMode(true);
    }catch{}
  }
  async function creatorUnlock(){
    if(creatorBusy||game)return;
    if(creatorMode){
      if(!confirm(t('Desactivar el mode creador? Conservaràs les compres i el saldo original.','¿Desactivar el modo creador? Conservarás las compras y el saldo original.')))return;
      try{localStorage.removeItem(CREATOR_KEY)}catch{
        say('No s’ha pogut desactivar el mode en aquest dispositiu.','No se ha podido desactivar el modo en este dispositivo.');return;
      }
      applyCreatorMode(false);say('Mode creador desactivat.','Modo creador desactivado.');return;
    }
    const input=prompt(t('Codi privat del creador','Código privado del creador'),'');
    if(!input)return;
    creatorBusy=true;
    try{
      const code=input.trim().toUpperCase().replace(/[-\s]/g,'');
      if(!/^RB[A-F0-9]{24}$/.test(code)){
        say('Codi incorrecte.','Código incorrecto.');return;
      }
      const proof=await digest(code);
      if(await digest(proof)!==CREATOR_VERIFY){
        say('Codi incorrecte.','Código incorrecto.');return;
      }
      try{localStorage.setItem(CREATOR_KEY,proof)}catch{
        say('No es pot desar el mode creador.','No se puede guardar el modo creador.');return;
      }
      applyCreatorMode(true);say('Mode creador activat: monedes il·limitades!','¡Modo creador activado: monedas ilimitadas!','∞');
    }catch{say('No s’ha pogut verificar el codi.','No se ha podido verificar el código.')}
    finally{creatorBusy=false}
  }
  function tapCreator(){
    const now=Date.now();
    if(creatorTaps===0||now-creatorTapStarted>4000){creatorTaps=0;creatorTapStarted=now}
    creatorTaps++;
    if(creatorTaps>=5){creatorTaps=0;void creatorUnlock()}
  }


  function dailyDate(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
  function normalizeDaily(d){const date=dailyDate(),targets=[3,2,3];return {date,counts:targets.map((n,i)=>d?.date===date?Math.min(n,Math.max(0,Math.floor(Number(d.counts?.[i])||0))):0),claimed:[0,1,2,3].map(i=>d?.date===date&&d.claimed?.[i]===true)}}
  function dailyState(){if(state.daily?.date!==dailyDate())state.daily=normalizeDaily(null);return state.daily}
  function dailyAdd(i){const d=dailyState();d.counts[i]=Math.min([3,2,3][i],d.counts[i]+1)}
  function refreshDailyButton(){const b=$('pet-daily');if(!b)return;const d=dailyState();const n=d.counts.filter((n,i)=>n>=[3,2,3][i]).length;b.textContent='📋 '+n+'/3';b.setAttribute('aria-label',t('Missions','Misiones')+' '+n+'/3')}
  function renderDaily(){const d=dailyState(),dialog=$('pet-daily-dialog');const labels=[t('Dona menjar 3 vegades','Alimenta 3 veces'),t('Neteja 2 vegades','Limpia 2 veces'),t('Acaba 3 minijocs','Completa 3 minijuegos'),t('Completa totes les missions','Completa todas las misiones')];const goals=[3,2,3,3],counts=[...d.counts,d.counts.filter((n,i)=>n>=goals[i]).length],coins=[50,75,150,100],xp=[25,35,75,50];dialog.querySelector('h2').textContent=t('Missions diàries','Misiones diarias');dialog.querySelector('.daily-bottom-close').textContent=t('Tanca','Cerrar');dialog.querySelector('#daily-list').innerHTML=labels.map((label,i)=>'<section><strong>'+label+'</strong><progress max="'+goals[i]+'" value="'+counts[i]+'"></progress><small>'+counts[i]+'/'+goals[i]+' · '+coins[i]+' 🪙 · '+xp[i]+' XP</small><button type="button" data-daily="'+i+'" '+(d.claimed[i]||counts[i]<goals[i]?'disabled':'')+'>'+(d.claimed[i]?t('Reclamat','Reclamado'):t('Reclama','Reclamar'))+'</button></section>').join('');dailyClock()}
  function dailyClock(){const el=$('daily-clock');if(!el)return;const now=new Date(),end=new Date(now);end.setHours(24,0,0,0);const seconds=Math.max(0,Math.floor((end-now)/1000));el.textContent=t('Es renoven en ','Se renuevan en ')+[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':')}
  function claimDaily(i){const d=dailyState(),goals=[3,2,3],done=i===3?d.counts.every((n,j)=>n>=goals[j]):d.counts[i]>=goals[i];if(!done||d.claimed[i])return;d.claimed[i]=true;state.coins+=[50,75,150,100][i];state.xp+=[25,35,75,50][i];persist();renderDaily()}
  function read(source){
    const d=initial();
    try{
      const data=source===undefined?JSON.parse(localStorage.getItem(KEY)||'null'):source;
      if(!data||typeof data!=='object')return d;
      if(typeof data.saveId==='string'&&/^[a-z0-9-]{8,80}$/.test(data.saveId))d.saveId=data.saveId;
      for(const k of ['food','clean','energy','happy'])if(Number.isFinite(data[k]))d[k]=clamp(data[k]);
      for(const k of ['coins','xp'])if(Number.isFinite(data[k]))d[k]=Math.max(0,Math.min(1e8,Math.floor(data[k])));
      if(typeof data.name==='string'&&data.name.trim())d.name=data.name.trim().slice(0,20);
      d.asleep=data.asleep===true;
      d.owned=Array.isArray(data.owned)?[...new Set(data.owned.filter(k=>Object.prototype.hasOwnProperty.call(accessories,k)))]:[];
      d.equipped=d.owned.includes(data.equipped)?data.equipped:'';
      if(data.outfit&&typeof data.outfit==='object'){
        for(const [slot,id] of Object.entries(data.outfit))if(d.owned.includes(id)&&accessories[id]?.slot===slot)d.outfit[slot]=id;
      }else if(d.equipped)d.outfit[accessories[d.equipped].slot]=d.equipped;
      for(const k of ['catchBest','memoryBestMoves','reflexBestMs'])if(Number.isFinite(data[k]))d[k]=Math.max(0,Math.min(1e8,Math.floor(data[k])));
      if(data.rankWeek?.key===rankWeekKey()&&Number.isFinite(data.rankWeek.xp))d.rankWeek={key:rankWeekKey(),xp:Math.max(0,Math.min(1e8,Math.floor(data.rankWeek.xp)))};
      d.rankCreator=data.rankCreator===true;
      if(Number.isFinite(data.hairBestMs))d.hairBestMs=Math.max(0,data.hairBestMs);
      if(Number.isFinite(data.scrollBest))d.scrollBest=Math.max(0,data.scrollBest);
      if(Number.isFinite(data.flightBest))d.flightBest=Math.max(0,Math.floor(data.flightBest));
      if(data.raveBest&&typeof data.raveBest==='object')for(const [k,v] of Object.entries(data.raveBest))if(/^[0-2]-[0-2]$/.test(k)&&Number.isFinite(v))d.raveBest[k]=Math.max(0,v);if(Number.isFinite(data.gangBest))d.gangBest=Math.max(0,data.gangBest);
      d.daily=normalizeDaily(data.daily);
      d.poop=data.poop===true;d.wet=data.wet===true;
      if(Number.isFinite(data.lastToilet))d.lastToilet=Math.max(0,Math.min(Date.now(),data.lastToilet));
      if(Number.isFinite(data.nextAccident)&&data.nextAccident>0)d.nextAccident=data.nextAccident;
      if(Number.isFinite(data.last))d.last=Math.min(Date.now(),Math.max(0,data.last));
    }catch{}
    d.rewardedLevel=Math.max(1+Math.floor(d.xp/100),d.rewardedLevel||1);
    return d;
  }
  let state=read(),room='living',game=null,timeoutIds=new Set(),intervalIds=new Set(),messageTimer=0,touchTime=0,careTimer=0;
  let rankXpMarker=state.xp;
  function rankCreator(){
    try{return creatorMode||state.rankCreator||!!localStorage.getItem(CREATOR_HISTORY)||!!localStorage.getItem(CREATOR_KEY)}
    catch{return creatorMode||state.rankCreator}
  }
  function trackRankXp(){
    const key=rankWeekKey(),now=Math.max(0,Math.floor(state.xp));
    if(state.rankWeek?.key!==key)state.rankWeek={key,xp:0};
    if(rankCreator())state.rankCreator=true;
    else if(now>rankXpMarker)state.rankWeek.xp=Math.min(1e8,state.rankWeek.xp+now-rankXpMarker);
    rankXpMarker=now;
  }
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
    $('pet-coins').textContent=creatorMode?'∞':coinLabel(state.coins);$('pet-name').textContent=state.name;
    $('pet-level').textContent=1+Math.floor(state.xp/100);$('pet-xp').style.width=(state.xp%100)+'%';
    for(const k of ['food','clean','energy','happy']){
      const n=Math.floor(state[k]);$('stat-'+k).value=n;$('value-'+k).textContent=n;
      $('stat-'+k).setAttribute('aria-label',n+'%');
    }
    $('pet-stage').dataset.sleeping=String(state.asleep);
    const wear=$('pet-accessory');
    wear.dataset.kind=state.equipped||'';
    for(const slot of ['head','face','facial','neck','feet','extra','hair'])wear.dataset[slot]=state.outfit[slot]||'';
    $('pet-character').dataset.extra=state.outfit.extra||'';
    $('pet-stage').dataset.decor=state.outfit.decor||'';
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
  function persist(){rewardLevels();trackRankXp();save();renderStats();refreshDailyButton()}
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
    if(!canAfford(cost)){say('No tens prou monedes. Juga una partida!','No tienes monedas suficientes. ¡Juega una partida!');persist();return}
    spend(cost);state[stat]=clamp(state[stat]+amount);state.xp+=4;
    if(stat==='food'&&effect!=='💧')dailyAdd(0);if(stat==='clean')dailyAdd(1);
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
  function shopItem(id,item){
    const owned=state.owned.includes(id),equipped=state.outfit[item.slot]===id,afford=canAfford(item.price);
    const locked=levelLocked(id,item);
    const desc=locked?'🔒 '+t('Nivell ','Nivel ')+requiredLevel(item)+' · 🪙 '+coinLabel(item.price):equipped?t('Equipat · Treu-lo','Equipado · Quitar'):owned?t('Posa-te’l','Equipar'):creatorMode?t('Gratis · Creador','Gratis · Creador'):'🪙 '+coinLabel(item.price);
    const rarity=shopRarityOf(item);
    return '<button type="button" class="pet-item shop-product" data-action="shop-'+id+'" data-rarity="'+rarity+'" data-owned="'+owned+'" aria-pressed="'+equipped+'"'+(!owned&&(!afford||locked)?' disabled':'')+'><span aria-hidden="true">'+item.icon+'</span><b>'+t(item.ca,item.es)+'</b><small>'+desc+'</small></button>';
  }
  function renderHairOffer(){
    const item=accessories.realHair,owned=state.owned.includes('realHair'),equipped=state.outfit.hair==='realHair';
    const progress=creatorMode?100:Math.min(100,state.coins/item.price*100);
    return '<section class="shop-hair-offer" data-rarity="hair"><div class="shop-hair-top"><span class="shop-hair-icon" aria-hidden="true">💇</span><div><h3>'+t('Cabells de veritat','Pelo de verdad')+'</h3><span class="shop-hair-price">'+(owned?t('Cosmètic exclusiu desbloquejat','Cosmético exclusivo desbloqueado'):'🪙 '+coinLabel(item.price))+'</span></div></div>'+
      (owned?'':'<progress max="100" value="'+progress+'" aria-label="'+t('Progrés per comprar els cabells','Progreso para comprar el pelo')+'"></progress><small>'+(creatorMode?t('Monedes il·limitades','Monedas ilimitadas'):coinLabel(Math.min(state.coins,item.price))+' / '+coinLabel(item.price))+'</small>')+
      '<button class="shop-hair-button" type="button" data-action="shop-realHair" aria-pressed="'+equipped+'"'+(!owned&&!canAfford(item.price)?' disabled':'')+'>'+ (equipped?t('Treu els cabells','Quitar el pelo'):owned?t('Posa’t els cabells','Poner el pelo'):t('Compra els cabells','Comprar el pelo'))+'</button></section>';
  }
  function renderShop(){
    const all=['all',['Tot','Todo']];
    const categories=[all,...Object.entries(shopGroups)];
    const rarityOptions=[all,...Object.entries(rarities)];
    const filterRow=(options,action,selected,label,kind)=>'<div class="shop-filter-group"><div class="shop-filter-label">'+label+'</div><div class="shop-filters '+kind+'" role="group" aria-label="'+label+'">'+options.map(([key,labels])=>'<button type="button" data-action="'+action+key+'"'+(kind==='shop-rarity-filters'&&key!=='all'?' data-rarity="'+key+'"':'')+' aria-pressed="'+(selected===key)+'">'+t(...labels)+'</button>').join('')+'</div></div>';
    const rarityTabs=filterRow(rarityOptions,'shop-rarity-',shopRarity,t('Raresa','Rareza'),'shop-rarity-filters');
    const typeTabs=filterRow(categories,'shop-filter-',shopFilter,t('Tipus','Tipo'),'shop-type-filters');
    const visible=Object.entries(accessories).filter(([id,item])=>(shopFilter==='all'||shopCategory(id,item)===shopFilter)&&(shopRarity==='all'||shopRarityOf(item)===shopRarity));
    const sections=Object.entries(rarities).map(([rarity,labels])=>{
      const items=visible.filter(([,a])=>shopRarityOf(a)===rarity).sort((a,b)=>a[1].price-b[1].price);
      if(!items.length)return '';
      const heading='<h3 class="pet-shop-category shop-rarity-title" data-rarity="'+rarity+'">'+t(...labels)+'</h3>';
      return heading+(rarity==='hair'?renderHairOffer():'<div class="pet-items">'+items.map(([id,item])=>shopItem(id,item)).join('')+'</div>');
    }).join('');
    return '<div class="shop-heading"><h2 class="pet-shop-title">'+t('Botiga de Rebentaos','Tienda de Rebentaos')+'</h2><small>'+state.owned.length+' / '+Object.keys(accessories).length+' '+t('obtinguts','obtenidos')+'</small></div>'+rarityTabs+typeTabs+(sections||'<p class="shop-empty">'+t('No hi ha cosmètics amb aquests filtres.','No hay cosméticos con estos filtros.')+'</p>');
  }

  const foods=[["💧", "Aigua", "Agua", 10, 0], ["🍕", "Pizza", "Pizza", 30, 8], ["🥪", "Entrepà", "Bocadillo", 20, 5], ["🍎", "Poma", "Manzana", 12, 3], ["🍐", "Pera", "Pera", 12, 3], ["🍌", "Plàtan", "Plátano", 15, 4], ["🍊", "Taronja", "Naranja", 12, 3], ["🍇", "Raïm", "Uvas", 14, 4], ["🍓", "Maduixes", "Fresas", 15, 4], ["🍉", "Síndria", "Sandía", 18, 5], ["🍒", "Cireres", "Cerezas", 14, 4], ["🍍", "Pinya", "Piña", 18, 5], ["🥭", "Mango", "Mango", 18, 5], ["🥝", "Kiwi", "Kiwi", 12, 3], ["🍑", "Préssec", "Melocotón", 14, 4], ["🥕", "Pastanaga", "Zanahoria", 10, 2], ["🥦", "Bròquil", "Brócoli", 12, 3], ["🥒", "Cogombre", "Pepino", 10, 2], ["🍅", "Tomàquet", "Tomate", 10, 2], ["🥑", "Alvocat", "Aguacate", 20, 5], ["🌽", "Blat de moro", "Maíz", 18, 4], ["🥗", "Amanida", "Ensalada", 24, 6], ["🍔", "Hamburguesa", "Hamburguesa", 35, 10], ["🍟", "Patates fregides", "Patatas fritas", 22, 6], ["🌭", "Frankfurt", "Perrito caliente", 25, 7], ["🌮", "Taco", "Taco", 28, 8], ["🌯", "Burrito", "Burrito", 35, 10], ["🥙", "Kebab", "Kebab", 38, 11], ["🍗", "Pollastre", "Pollo", 35, 10], ["🥩", "Bistec", "Filete", 45, 15], ["🍝", "Pasta", "Pasta", 38, 11], ["🍜", "Ramen", "Ramen", 35, 10], ["🍚", "Arròs", "Arroz", 25, 6], ["🥘", "Paella", "Paella", 45, 15], ["🍣", "Sushi", "Sushi", 40, 14], ["🍤", "Gambes", "Gambas", 30, 10], ["🍲", "Estofat", "Estofado", 40, 12], ["🥣", "Sopa", "Sopa", 24, 6], ["🍳", "Ou ferrat", "Huevo frito", 20, 5], ["🥚", "Ou dur", "Huevo duro", 16, 4], ["🧀", "Formatge", "Queso", 18, 5], ["🥖", "Pa", "Pan", 15, 3], ["🥐", "Croissant", "Cruasán", 20, 5], ["🥞", "Creps", "Crepes", 28, 8], ["🧇", "Gofre", "Gofre", 28, 8], ["🍩", "Dònut", "Dónut", 18, 5], ["🍪", "Galeta", "Galleta", 12, 3], ["🍫", "Xocolata", "Chocolate", 20, 6], ["🍰", "Pastís", "Tarta", 30, 9], ["🧁", "Magdalena", "Magdalena", 20, 5], ["🍦", "Gelat", "Helado", 22, 6], ["🍿", "Crispetes", "Palomitas", 16, 4], ["🍬", "Caramels", "Caramelos", 10, 3], ["🥛", "Llet", "Leche", 15, 4], ["🧃", "Suc", "Zumo", 14, 4], ["🥤", "Refresc", "Refresco", 12, 4], ["☕", "Cafè", "Café", 8, 3], ["🍵", "Te", "Té", 8, 2], ["🥨", "Pretzel", "Pretzel", 18, 5], ["🥟", "Crestes", "Empanadillas", 26, 7]];
  const potions=[['🔴','Alimentació','Alimentación','food',100],['🔵','Higiene','Higiene','clean',120],['🟡','Energia','Energía','energy',150],['🟢','Felicitat','Felicidad','happy',120],['🟣','Poció suprema','Poción suprema','all',400]];
  function careBar(content){return '<div class="care-bar">'+content+'</div>'}
  function kitchenMenu(kind){
    const sheet=$('kitchen-sheet');if(!sheet)return;
    if(kind==='close'){sheet.hidden=true;return}
    const food=kind==='food';
    sheet.innerHTML='<div class="games-sheet-head"><strong>'+ (food?t('Menjar','Comida'):t('Pocions','Pociones'))+'</strong><button type="button" data-action="kitchen-close" aria-label="'+t('Tancar','Cerrar')+'">✕</button></div><div class="kitchen-grid">'+(food?foods.map((x,i)=>button('eat-'+i,x[0],t(x[1],x[2]),'+'+x[3]+' · '+(x[4]?'🪙 '+x[4]:t('Gratis','Gratis')),!canAfford(x[4]))):potions.map((x,i)=>button('potion-'+i,x[0],t(x[1],x[2]),'100% · 🪙 '+x[4],!canAfford(x[4])))).join('')+'</div>';sheet.hidden=false;
  }
  function drinkPotion(i){const x=potions[i];if(!x)return;tick();if(state.asleep){say('Estic dormint!','¡Estoy durmiendo!');persist();return}const keys=x[3]==='all'?['food','clean','energy','happy']:[x[3]];if(keys.every(k=>state[k]>=99.5)&&!(keys.includes('clean')&&state.wet)){say('Ja en tinc prou!','¡Ya tengo suficiente!');persist();return}if(!canAfford(x[4])){say('No tens prou monedes.','No tienes monedas suficientes.');persist();return}spend(x[4]);keys.forEach(k=>state[k]=100);if(keys.includes('clean')&&state.wet){state.wet=false;state.nextAccident=nextAccident()}state.xp+=4;animateCare('food','🧪');say('Com nou!','¡Como nuevo!','✨');persist();renderPanel()}
  function renderPanel(){
    const panel=$('pet-panel');
    if(game)return;
    const previousScroll=room==='shop'?panel.scrollTop:0;
    $('pet-stage').dataset.game='false';$('pet-stage').dataset.gameKind='';
    if(room==='living'){
      panel.innerHTML=careBar(button('pet','♥',t('Acaricia’l','Acarícialo'),t('+4 felicitat','+4 felicidad'))+button('games','🎮',t('Juga','Juega'),t('Guanya monedes','Gana monedas'))+button('water','💧',t('Aigua','Agua'),t('+10 gana · Gratis','+10 hambre · Gratis')));
    }else if(room==='kitchen'){
      panel.innerHTML=careBar(button('water','💧',t('Aigua','Agua'),t('Gratis','Gratis'))+button('kitchen-food','🍔',t('Menjar','Comida'),'60 '+t('aliments','alimentos'))+button('kitchen-potions','🧪',t('Pocions','Pociones'),'5 '+t('tipus','tipos')))+'<div class=\"games-sheet kitchen-sheet\" id=\"kitchen-sheet\" hidden></div>';
    }else if(room==='bath'){
      panel.innerHTML=careBar(button('soap','🧼',t('Sabó','Jabón'),'+25 · '+t('Gratis','Gratis'))+button('shower','🚿',t('Dutxa','Ducha'),'+45 · 🪙 3',!canAfford(3))+button('toilet','🚽',t('Vàter','Retrete'),state.poop?t('Recull la caca','Recoge la caca'):t('Gratis','Gratis')));
    }else if(room==='bed'){
      panel.innerHTML=careBar(button('sleep',state.asleep?'☀️':'💡',state.asleep?t('Desperta’l','Despiértalo'):t('Apaga el llum','Apaga la luz'),state.asleep?t('Llum encès','Encender luz'):t('A dormir','A dormir')));
    }else if(room==='games'){
      panel.innerHTML='<button type="button" class="games-launch" data-action="open-games" aria-expanded="false" aria-controls="games-sheet"><span>🎮</span><span><strong>'+t('Jugar','Jugar')+'</strong><small>'+t('8 minijocs','8 minijuegos')+'</small></span><span>⌃</span></button><div class="games-sheet" id="games-sheet" hidden><div class="games-sheet-head"><strong>'+t('Tria un joc','Elige un juego')+'</strong><button type="button" data-action="close-games" aria-label="'+t('Tancar','Cerrar')+'">✕</button></div><div class="games-list">' +button('catch','🥪',t('Caça entrepans','Caza bocadillos'),t('20 segons','20 segundos'))+button('memory','🧩',t('Memòria','Memoria'),t('6 parelles','6 parejas'))+button('reflex','⚡',t('Reflexos','Reflejos'),t('5 rondes','5 rondas'))+button('hair','💇',t('Operació cabells','Operación pelo'),t('36 flocs','36 mechones'))+button('scroll','📱',t('Scroll infinit','Scroll infinito'),t('15 segons','15 segundos'))+button('rave','🎵','Rebentao Rave',t('Segueix el ritme','Sigue el ritmo'))+button('gang','🌃','Rebentao Gang',t('Barri nocturn','Barrio nocturno'))+button('flight','✈️',t('Vol Rebentao','Vuelo Rebentao'),t('Esquiva les torres','Esquiva las torres'))+ '</div></div>';
    }else{
      panel.innerHTML=renderShop();
      panel.scrollTop=previousScroll||0;
    }
  }
  function selectRoom(next){
    if(!Object.prototype.hasOwnProperty.call(rooms,next))return;
    if(game)clearGame();
    clearCare();
    $('pet-stage').dataset.game='false';$('pet-stage').dataset.gameKind='';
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
  function clearGame(){if(game?.audio){game.audio.pause();window.petGameMusic?.(false)}for(const id of timeoutIds)clearTimeout(id);for(const id of intervalIds)clearInterval(id);timeoutIds.clear();intervalIds.clear();game=null}
  function finishGame(coins,xp,label){
    if(!game)return;
    if(game.kind==='catch')state.catchBest=Math.max(state.catchBest||0,game.points);
    if(game.kind==='memory'&&game.matched.size===12){const n=game.moves;if(n>=6&&(!state.memoryBestMoves||n<state.memoryBestMoves))state.memoryBestMoves=n}
    if(game.kind==='reflex'&&game.results.length===5&&game.results.every(n=>Number.isFinite(n))){
      const average=Math.max(1,Math.round(game.results.reduce((a,b)=>a+b,0)/5));
      if(!state.reflexBestMs||average<state.reflexBestMs)state.reflexBestMs=average;
    }
    clearGame();tick();dailyAdd(2);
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
  // 36 individual tufts fill the scalp row by row. Pick one and tap the head, or drag it.
  const HAIR_TOTAL=36;
  const hairRows=[[4,36,64,-1],[6,29,71,3],[8,24,76,7],[9,20,80,11],[9,16,84,15]];
  const hairPositions=hairRows.flatMap(([n,left,right,y])=>Array.from({length:n},(_,i)=>({x:left+(right-left)*i/Math.max(1,n-1),y,r:(i%3-1)*13})));
  function startHair(){
    $('pet-stage').dataset.game='true';$('pet-stage').dataset.gameKind='hair';
    game={kind:'hair',picked:null,used:new Set(),count:0,start:Date.now(),done:false};
    const panel=$('pet-panel');
    panel.innerHTML=gameHeader(t('Operació cabells','Operación pelo'))+
      '<p class="pet-score" id="game-score">0 / '+HAIR_TOTAL+'</p>'+
      '<div class="pet-hair-work"><button type="button" class="pet-hair-head" id="hair-head" data-action="place-hair" aria-label="'+t('Posa el floc al cap','Coloca el mechón en la cabeza')+'"><img src="rebentao-mascota.webp" alt="" draggable="false"><span class="hair-scalp" aria-hidden="true">'+hairPositions.map((p,i)=>'<i class="hair-lock" data-hair-pos="'+i+'" style="--x:'+p.x+'%;--y:'+p.y+'%;--r:'+p.r+'deg"></i>').join('')+'</span></button><div class="hair-pick-status" id="hair-instruction">'+t('Tria un floc i toca el cap. També pots arrossegar-lo.','Elige un mechón y toca la cabeza. También puedes arrastrarlo.')+'</div></div>'+
      '<div class="hair-basket" id="hair-basket" aria-label="'+t('Flocs de cabell','Mechones de pelo')+'">'+Array.from({length:HAIR_TOTAL},(_,i)=>'<button type="button" class="hair-pick" data-action="tuft-'+i+'" aria-label="'+t('Floc ','Mechón ')+(i+1)+'"><i class="hair-lock" style="--r:'+((i%5-2)*12)+'deg" aria-hidden="true"></i></button>').join('')+'</div>';
    const basket=$('hair-basket');let drag=null;
    basket.addEventListener('pointerdown',e=>{const b=e.target.closest('.hair-pick');if(!b||b.disabled||game?.kind!=='hair')return;drag={id:Number(b.dataset.action.slice(5)),x:e.clientX,y:e.clientY,pointer:e.pointerId};try{b.setPointerCapture(e.pointerId)}catch{}});
    basket.addEventListener('pointerup',e=>{if(!drag||drag.pointer!==e.pointerId)return;const d=drag;drag=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>15&&document.elementFromPoint(e.clientX,e.clientY)?.closest('#hair-head')){pickHair(d.id);placeHair()}});
    basket.addEventListener('pointercancel',()=>{drag=null});
    paintHair();
  }
  function paintHair(){
    if(game?.kind!=='hair')return;
    $('game-score').textContent=game.count+' / '+HAIR_TOTAL+' · '+Math.floor(game.count/HAIR_TOTAL*100)+'%';
    $('hair-instruction').textContent=game.done?t('Cabellera completada!','¡Melena completada!'):game.picked===null?t('Tria un floc i toca el cap.','Elige un mechón y toca la cabeza.'):t('Ara posa’l al cap!','¡Ahora ponlo en la cabeza!');
    $('hair-head').classList.toggle('has-hair',game.picked!==null);
    document.querySelectorAll('#hair-basket button').forEach((b,i)=>{b.disabled=game.used.has(i)||game.done;b.classList.toggle('used',game.used.has(i));b.classList.toggle('selected',game.picked===i);b.setAttribute('aria-pressed',String(game.picked===i))});
    document.querySelectorAll('[data-hair-pos]').forEach((b,i)=>b.classList.toggle('planted',i<game.count));
  }
  function pickHair(i){
    if(game?.kind!=='hair'||game.done||!Number.isInteger(i)||i<0||i>=HAIR_TOTAL||game.used.has(i))return;
    game.picked=i;paintHair();
  }
  function placeHair(){
    if(game?.kind!=='hair'||game.done||game.picked===null)return;
    game.used.add(game.picked);game.picked=null;game.count++;
    if(game.count===HAIR_TOTAL){
      game.done=true;const ms=Math.max(1,Date.now()-game.start),record=!state.hairBestMs||ms<state.hairBestMs;
      if(record){state.hairBestMs=ms;save()}
      paintHair();
      later(()=>{if(game?.kind==='hair')finishGame(45,60,t('36 flocs! Temps: ','¡36 mechones! Tiempo: ')+(ms/1000).toFixed(1)+' s'+(record?t(' · Nou rècord!',' · ¡Nuevo récord!'):''))},1100);
    }else paintHair();
  }

  // Real vertical scrolling: only the furthest position counts, never moving up and down.
  const scrollPosts=[['🎸','Un altre hit de Rebentaos','Otro temazo de Rebentaos'],['⚽','Un partit més','Un partido más'],['🥪','Entrepà de campions','Bocadillo de campeones'],['🗺️','La pròxima aventura','La próxima aventura'],['🎮','La partida que no s’acaba','La partida que no termina'],['💬','El grup no calla','El grupo no se calla'],['🚌','Un viatge més','Un viaje más'],['🎬','Gravant un altre vídeo','Grabando otro vídeo']];
  function appendScrollFeed(){
    if(game?.kind!=='scroll')return;
    const track=$('scroll-track');
    const start=game.rows;game.rows+=90;
    track.insertAdjacentHTML('beforeend',Array.from({length:90},(_,i)=>{const n=start+i+1,p=scrollPosts[(n-1)%scrollPosts.length];return '<div class="scroll-post"><span aria-hidden="true">'+p[0]+'</span><div><b>'+t(p[1],p[2])+'</b><small>@rebentaos · #'+n+'</small></div><i>♥</i></div>'}).join(''));
  }
  function startScroll(){
    $('pet-stage').dataset.game='true';$('pet-stage').dataset.gameKind='scroll';
    game={kind:'scroll',running:false,end:0,distance:0,rows:0};
    $('pet-panel').innerHTML=gameHeader(t('Scroll infinit','Scroll infinito'))+'<p class="pet-score" id="game-score">15s · 0 m</p><p class="scroll-help" id="scroll-help">'+t('Desplaça el feed cap avall tan ràpid com puguis.','Desplaza el feed hacia abajo tan rápido como puedas.')+'</p><button class="pet-action" id="scroll-start" type="button" data-action="scroll-start">'+t('Comença!','¡Empieza!')+'</button><div class="scroll-track" id="scroll-track" data-running="false" tabindex="0" role="region" aria-label="'+t('Feed per desplaçar','Feed para desplazar')+'"></div>';
    appendScrollFeed();
    $('scroll-track').addEventListener('scroll',()=>{
      if(game?.kind!=='scroll'||!game.running)return;
      if(Date.now()>=game.end){finishScroll();return}
      const track=$('scroll-track');game.distance=Math.max(game.distance,Math.max(0,track.scrollTop));
      if(track.scrollHeight-track.clientHeight-track.scrollTop<2000&&game.rows<4500)appendScrollFeed();
      paintScroll();
    },{passive:true});
  }
  function paintScroll(){
    if(game?.kind!=='scroll'||!game.running)return;
    const remaining=Math.max(0,Math.ceil((game.end-Date.now())/1000));
    $('game-score').textContent=remaining+'s · '+(game.distance/100).toFixed(1)+' m';
    if(!remaining)finishScroll();
  }
  function beginScroll(){
    if(game?.kind!=='scroll'||game.running)return;
    game.running=true;game.end=Date.now()+15000;const track=$('scroll-track');track.scrollTop=0;track.dataset.running='true';
    $('scroll-start').hidden=true;$('scroll-help').hidden=true;
    track.focus?.({preventScroll:true});paintScroll();every(paintScroll,100);
  }
  function finishScroll(){
    if(game?.kind!=='scroll'||!game.running)return;
    const d=Math.floor(game.distance),record=d>state.scrollBest;
    if(record){state.scrollBest=d;save()}
    const coins=d>0?Math.min(60,Math.max(1,Math.floor(d/350))):0;
    finishGame(coins,Math.min(65,coins*2),t('Distància: ','Distancia: ')+(d/100).toFixed(1)+' m'+(record?t(' · Nou rècord!',' · ¡Nuevo récord!'):''));
  }

  // Original one-touch endless aerial obstacle course.
  const FLIGHT_W=360,FLIGHT_H=480,FLIGHT_X=91;
  function startFlight(){
    $('pet-stage').dataset.game='true';$('pet-stage').dataset.gameKind='flight';
    $('pet-panel').innerHTML=gameHeader(t('Vol Rebentao','Vuelo Rebentao'))+
      '<p class="pet-score" id="game-score">0 · '+t('Rècord: ','Récord: ')+state.flightBest+'</p>'+
      '<div class="flight-board"><canvas id="flight-canvas" width="360" height="480" tabindex="0" aria-label="'+t('Toca per volar entre les torres','Toca para volar entre las torres')+'"></canvas></div>'+
      '<button class="pet-action flight-flap" data-action="flight-flap" type="button" id="flight-flap">'+t('✈️ Toca per volar','✈️ Toca para volar')+'</button>';
    const canvas=$('flight-canvas'),ctx=canvas.getContext('2d');
    if(!ctx){$('game-score').textContent=t('El joc no és compatible amb aquest dispositiu.','El juego no es compatible con este dispositivo.');return}
    const sprite=new Image();sprite.src='rebentao-mascota.webp';
    game={kind:'flight',ctx,sprite,y:FLIGHT_H*.49,vy:0,obstacles:[],score:0,running:false,last:0,time:0,first:true,prevGap:240};
    addFlightGate(game,FLIGHT_W+55);
    canvas.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0)return;e.preventDefault();flightFlap()});
    canvas.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(!e.repeat)flightFlap()}});
    sprite.onload=()=>{if(game?.kind==='flight'&&game.sprite===sprite)drawFlight(game)};
    drawFlight(game);
  }
  function addFlightGate(g,x){
    const gap=Math.max(132,170-Math.min(g.score,25)*1.5);
    const center=Math.max(105,Math.min(FLIGHT_H-105,g.prevGap+(Math.random()-.5)*140));
    g.prevGap=center;
    g.obstacles.push({x,w:62,top:center-gap/2,bottom:center+gap/2,passed:false,shade:g.obstacles.length%2});
  }
  function flightFlap(){
    if(game?.kind!=='flight')return;
    if(!game.running){game.running=true;game.last=performance.now();$('flight-flap').textContent=t('▲ Puja','▲ Sube');every(stepFlight,16)}
    game.vy=-250;
  }
  function stepFlight(){
    const g=game;if(g?.kind!=='flight'||!g.running)return;
    const now=performance.now(),dt=Math.max(0,Math.min(.045,(now-g.last)/1000));g.last=now;g.time+=dt;
    g.vy+=675*dt;g.y+=g.vy*dt;
    const speed=Math.min(210,133+g.score*2.7);
    for(const o of g.obstacles)o.x-=speed*dt;
    const last=g.obstacles[g.obstacles.length-1];
    if(last&&last.x<FLIGHT_W-190)addFlightGate(g,last.x+235);
    if(g.y-23<0||g.y+13>FLIGHT_H){endFlight();return}
    for(const o of g.obstacles){
      const inX=FLIGHT_X+24>o.x&&FLIGHT_X-23<o.x+o.w;
      if(inX&&(g.y-22<o.top||g.y+13>o.bottom)){endFlight();return}
      if(!o.passed&&o.x+o.w<FLIGHT_X-23){o.passed=true;g.score++;$('game-score').textContent=g.score+' · '+t('Rècord: ','Récord: ')+Math.max(g.score,state.flightBest)}
    }
    g.obstacles=g.obstacles.filter(o=>o.x+o.w>=-15);
    drawFlight(g);
  }
  function endFlight(){
    if(game?.kind!=='flight')return;
    const n=game.score,record=n>state.flightBest;
    if(record){state.flightBest=n;save()}
    finishGame(Math.min(100,n*3),Math.min(100,n*4),t('Torres superades: ','Torres superadas: ')+n+(record?t(' · Nou rècord!',' · ¡Nuevo récord!'):''));
    $('pet-panel').insertAdjacentHTML('beforeend','<button class="pet-action flight-replay" data-action="flight" type="button">'+t('Torna a volar','Volver a volar')+'</button>');
  }
  function fEllipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
  function fPolygon(c,points,color){c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.fill()}
  function drawFlight(g){
    const c=g.ctx,W=FLIGHT_W,H=FLIGHT_H;
    const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#42629d');sky.addColorStop(.58,'#b4a2d4');sky.addColorStop(1,'#ffccaf');c.fillStyle=sky;c.fillRect(0,0,W,H);
    fEllipse(c,278,108,38,38,'#ffe7ae');
    // Far, softly colored fictional skyline and clouds; no recognizable real-world buildings.
    const cloudShift=(g.time*13)%480;
    for(let i=0;i<5;i++){const x=((i*106+80-cloudShift+960)%480)-45,y=65+(i%3)*78;fEllipse(c,x,y,27,9,'#ffe4e851');fEllipse(c,x+17,y-5,14,12,'#ffe4e851')}
    for(let i=0;i<9;i++){let x=i*48-8,h=25+(i*19)%53;c.fillStyle=i%2?'#635d9360':'#766b986a';c.fillRect(x,H-h,33,h);c.fillRect(x+4,H-h-6,21,6)}
    c.fillStyle='#ffecd980';c.fillRect(0,H-3,W,3);
    for(const o of g.obstacles){
      drawFlightTower(c,o.x,0,o.w,o.top,true,o.shade);
      drawFlightTower(c,o.x,o.bottom,o.w,H-o.bottom,false,o.shade);
      // Air-course edge markers are visible only at the two ends of the gap.
      c.fillStyle='#ffe0a6';c.fillRect(o.x,o.top-4,o.w,4);c.fillRect(o.x,o.bottom,o.w,4);
    }
    c.save();c.translate(FLIGHT_X,g.y);c.rotate(Math.max(-.24,Math.min(.25,g.vy*.0008)));
    // Two wings, tail and burgundy fuselage, drawn as original vector-like canvas shapes.
    fPolygon(c,[[-25,3],[-37,-9],[-30,-12],[-15,0]],'#f6c6d3');
    fPolygon(c,[[-19,7],[5,-1],[28,10],[4,16]],'#f0a3b9');
    fPolygon(c,[[-12,9],[-7,26],[4,26],[15,9]],'#ad3155');
    fEllipse(c,0,7,32,8,'#8e2348');fEllipse(c,-1,4,27,5,'#c65777');
    c.fillStyle='#f9e3ce';c.fillRect(-21,6,40,2);
    fEllipse(c,19,4,7,7,'#253446');
    if(g.sprite.complete&&g.sprite.naturalWidth){c.drawImage(g.sprite,-19,-31,38,30)}else{fEllipse(c,0,-12,16,15,'#edc3a6');fEllipse(c,-6,-13,1.8,1.8,'#47333b');fEllipse(c,6,-13,1.8,1.8,'#47333b')}
    fEllipse(c,31,6,2.1,13*Math.max(.2,Math.abs(Math.sin(g.time*35))),'#ffe7edbb');
    c.restore();
    if(!g.running){c.fillStyle='#251b3bce';c.fillRect(34,181,W-68,100);c.fillStyle='#fff3e5';c.textAlign='center';c.font='bold 23px system-ui';c.fillText(t('A volar!','¡A volar!'),W/2,216);c.font='13px system-ui';c.fillText(t('Toca per pujar i esquiva les torres','Toca para subir y esquiva las torres'),W/2,242);c.textAlign='start'}
  }
  function drawFlightTower(c,x,y,w,h,top,shade){
    if(h<=0)return;
    c.fillStyle=shade?'#65415c':'#71334f';c.fillRect(x,y,w,h);
    c.fillStyle=shade?'#442d46':'#4c203c';c.fillRect(x+w-9,y,9,h);
    c.fillStyle='#cb74946b';c.fillRect(x+3,y,4,h);
    for(let wy=y+10;wy<y+h-7;wy+=15){
      for(let wx=x+10;wx<x+w-12;wx+=13){c.fillStyle=((Math.floor(wy/15)+Math.floor(wx/13))%4===0)?'#ffd9a0':'#9a82ad';c.fillRect(wx,wy,7,9)}
    }
    // Flat roofs, no antennae.
    c.fillStyle='#ead0cf';c.fillRect(x,top?y+h-5:y,w,5);
  }

  function startRave(){
    $('pet-stage').dataset.game='true';$('pet-stage').dataset.gameKind='rave';
    game={kind:'rave',score:0,combo:0,notes:[],running:false};
    $('pet-panel').innerHTML=gameHeader('Rebentao Rave')+'<p class="pet-score" id="game-score">'+t('Tria una cançó','Elige una canción')+'</p><div class="rave-setup"><select id="rave-song"><option value="0">Raventaos</option><option value="1">Rebentao gang</option><option value="2">Cuida al Pou</option></select><select id="rave-level"><option value="0">'+t('Fàcil','Fácil')+'</option><option value="1">Normal</option><option value="2">'+t('Difícil','Difícil')+'</option></select><button class="pet-action" data-action="rave-start">'+t('Comença','Empezar')+'</button></div><div class="rave-stage"><img src="rebentao-mascota.webp" alt=""><div id="rave-lanes"></div></div><div class="rave-keys">'+['←','↓','↑','→'].map((x,i)=>'<button data-action="rave-hit-'+i+'">'+x+'</button>').join('')+'</div><small>'+t('Toca quan la fletxa arriba a la línia.','Pulsa cuando la flecha llegue a la línea.')+'</small>';
  }
  function beginRave(){const g=game;if(g.running)return;g.running=true;g.song=+$('rave-song').value;g.level=+$('rave-level').value;g.audio=document.createElement('audio');g.audio.src=['assets/raventaos.mp3','assets/rebentao-gang.mp3','assets/rebentao-musica.mp3'][g.song];window.petGameMusic?.(true,g.audio);g.audio.play().catch(()=>{});g.start=performance.now();g.notes=window.raveBeats[g.song].filter((x,i)=>x>=2&&x<32&&(g.level===2||i%(g.level===0?4:2)===0)).map((time,i)=>({time,lane:(i*3+Math.floor(i/5))%4,done:false}));$('pet-panel').querySelector('.rave-setup').hidden=true;every(()=>{if(game!==g)return;const now=g.audio.currentTime||0;for(const n of g.notes)if(!n.done&&now>n.time+.23){n.done=true;g.combo=0} $('rave-lanes').innerHTML=g.notes.filter(n=>!n.done&&n.time-now<1.8).map(n=>'<i style="left:'+n.lane*25+'%;top:'+Math.max(0,Math.min(95,85-(n.time-now)*47))+'%">'+['←','↓','↑','→'][n.lane]+'</i>').join('');if(now>=33||g.audio.ended||performance.now()-g.start>45000){const key=g.song+'-'+g.level;state.raveBest[key]=Math.max(state.raveBest[key]||0,g.score);finishGame(Math.min(100,Math.floor(g.score/100)),Math.min(100,Math.floor(g.score/80)),t('Punts: ','Puntos: ')+g.score+' · '+t('Rècord: ','Récord: ')+state.raveBest[key])}},30)}
  function raveHit(lane){const g=game;if(!g.running)return;const now=g.audio.currentTime;const n=g.notes.filter(n=>!n.done&&n.lane===lane&&Math.abs(n.time-now)<=.23).sort((a,b)=>Math.abs(a.time-now)-Math.abs(b.time-now))[0];if(n){n.done=true;g.combo++;g.score+=(Math.abs(n.time-now)<.10?100:60)+Math.min(50,g.combo*2);$('game-score').textContent=(Math.abs(n.time-now)<.10?'Perfect!':'Bé!')+' · '+g.score+' · x'+g.combo;const img=$('pet-panel').querySelector('.rave-stage img');img.animate([{transform:'rotate(-15deg) translateY(-12px)'},{transform:'rotate(15deg)'},{transform:'none'}],{duration:280})}else{g.combo=0;$('game-score').textContent='Miss · '+g.score}}
  function startGang(){ $('pet-stage').dataset.game='true';$('pet-stage').dataset.gameKind='gang';game={kind:'gang',score:0,lane:1,objects:[],time:0,last:0,running:false,lives:3};$('pet-panel').innerHTML=gameHeader('Rebentao Gang')+'<p class="pet-score" id="game-score">0 · ♥♥♥</p><canvas id="gang-canvas" width="360" height="280" aria-label="Barri nocturn"></canvas><div class="rave-keys"><button data-action="gang-up">▲</button><button data-action="gang-start">'+t('Comença','Empezar')+'</button><button data-action="gang-down">▼</button></div><small>'+t('Recull bosses i esquiva les àvies i la policia.','Recoge bolsos y esquiva a las abuelas y la policía.')+'</small>';game.ctx=$('gang-canvas').getContext('2d');game.sprite=new Image();game.sprite.src='rebentao-mascota.webp';drawGang(game);game.sprite.onload=()=>{if(game?.kind==='gang')drawGang(game)}}
  function drawGang(g){const c=g.ctx;if(!c)return;const sky=c.createLinearGradient(0,0,0,280);sky.addColorStop(0,'#100d2b');sky.addColorStop(1,'#482044');c.fillStyle=sky;c.fillRect(0,0,360,280);c.fillStyle='#f8e6bd';c.beginPath();c.arc(310,28,15,0,7);c.fill();for(let i=-1;i<7;i++){let x=i*75-(g.time*25%75),h=65+(i+7)%3*20;c.fillStyle=['#34243e','#4c3047','#29273e'][(i+7)%3];c.fillRect(x,115-h,70,h+30);for(let j=0;j<3;j++)for(let k=0;k<3;k++){c.fillStyle=(j+k+i)%3?'#1d1b32':'#e9b55e';c.fillRect(x+8+j*19,120-h+k*19,10,12)}c.strokeStyle='#151323';c.strokeRect(x+42,65,21,55);c.fillStyle='#bc518e';c.font='bold 12px sans-serif';c.fillText('R',x+8,137)}c.fillStyle='#363143';c.fillRect(0,145,360,135);c.strokeStyle='#81738b';c.setLineDash([12,10]);for(const y of [190,235]){c.beginPath();c.moveTo(0,y);c.lineTo(360,y);c.stroke()}c.setLineDash([]);for(const o of g.objects){const y=165+o.lane*45;c.fillStyle=o.type==='bag'?'#dca44b':o.type==='cop'?'#4568b6':'#9c6390';c.fillRect(o.x-12,y-12,24,24);c.strokeStyle='#e9d3ba';c.lineWidth=2;c.strokeRect(o.x-7,y-17,14,9);if(o.type!=='bag'){c.fillStyle='#f1c8a9';c.beginPath();c.arc(o.x,y-13,9,0,7);c.fill();c.fillStyle=o.type==='cop'?'#253f80':'#ddd6d8';c.fillRect(o.x-10,y-21,20,6);if(o.type==='cop'){c.fillStyle=Math.floor(g.time*8)%2?'#ff3e59':'#4ba9ff';c.fillRect(o.x-9,y-25,18,4)}}}const y=165+g.lane*45;c.fillStyle='#14131e';c.beginPath();c.ellipse(65,y,23,20,0,0,7);c.fill();if(g.sprite.complete&&g.sprite.naturalWidth)c.drawImage(g.sprite,43,y-26,44,44);c.fillStyle='#15141b';c.fillRect(43,y-26,35,8);c.fillStyle='#f1bd42';c.fillRect(56,y+10,18,3)}
  function beginGang(){const g=game;if(g.running)return;g.running=true;g.audio=new Audio('assets/rebentao-gang.mp3');g.audio.loop=true;window.petGameMusic?.(true,g.audio);g.audio.play().catch(()=>{});g.last=performance.now();let spawn=0;every(()=>{if(game!==g)return;const now=performance.now(),dt=Math.min(.05,(now-g.last)/1000);g.last=now;g.time+=dt;spawn-=dt;if(spawn<=0){spawn=Math.max(.48,1.1-g.time*.012);g.objects.push({x:380,lane:Math.floor(Math.random()*3),type:Math.random()<.58?'bag':Math.random()<.5?'cop':'granny'})}for(const o of g.objects){o.x-=(105+g.time*2)*dt;if(!o.hit&&Math.abs(o.x-65)<22&&o.lane===g.lane){o.hit=true;if(o.type==='bag')g.score++;else g.lives--}}g.objects=g.objects.filter(o=>!o.hit&&o.x>-25);$('game-score').textContent=g.score+' · '+'♥'.repeat(Math.max(0,g.lives));drawGang(g);if(g.lives<=0||g.time>=60){state.gangBest=Math.max(state.gangBest,g.score);finishGame(Math.min(100,g.score*3),Math.min(100,g.score*4),t('Bosses: ','Bolsos: ')+g.score+' · '+t('Rècord: ','Récord: ')+state.gangBest)}},20)}

  $('pet-panel').addEventListener('click',e=>{
    const b=e.target.closest('button[data-action]');if(!b)return;const a=b.dataset.action;
    if(a==='games'){selectRoom('games');return}
    if(!game&&room==='games'&&(a==='open-games'||a==='close-games')){const sheet=$('games-sheet');const launch=$('pet-panel').querySelector('.games-launch');const open=a==='open-games';sheet.hidden=!open;launch.setAttribute('aria-expanded',String(open));if(open)sheet.querySelector('button').focus();else launch.focus();return}
    if(game){
      if(game.kind==='rave'){if(a==='rave-start')beginRave();if(a.startsWith('rave-hit-'))raveHit(+a.slice(-1));return}if(game.kind==='gang'){if(a==='gang-start')beginGang();if(a==='gang-up')game.lane=Math.max(0,game.lane-1);if(a==='gang-down')game.lane=Math.min(2,game.lane+1);drawGang(game);return}
      if(a.startsWith('catch-')&&game.kind==='catch'&&Date.now()<game.end&&+a.slice(6)===game.target){game.points++;game.target=(game.target+1+Math.floor(Math.random()*8))%9;game.paint()}
      if(a.startsWith('memory-')&&game.kind==='memory'&&!game.lock){const i=+a.slice(7);if(game.matched.has(i)||game.opened.includes(i))return;game.opened.push(i);game.paint();if(game.opened.length===2){game.moves++;game.lock=true;const [x,y]=game.opened;if(game.deck[x]===game.deck[y]){game.matched.add(x);game.matched.add(y);game.opened=[];game.lock=false;game.paint();if(game.matched.size===12){const n=game.moves;finishGame(Math.max(8,40-n),45,t('Parelles trobades en ','Parejas encontradas en ')+n+' '+t('intents.','intentos.'))}}else{later(()=>{if(game?.kind==='memory'){game.opened=[];game.lock=false;game.paint()}},700)}}}
      if(a==='react')react();
      if(game?.kind==='hair'&&a.startsWith('tuft-'))pickHair(Number(a.slice(5)));
      if(game?.kind==='hair'&&a==='place-hair')placeHair();
      if(game?.kind==='scroll'&&a==='scroll-start')beginScroll();
      if(game?.kind==='flight'&&a==='flight-flap')flightFlap();
      return;
    }
    if(room==='kitchen'){
      if(a==='kitchen-food'||a==='kitchen-potions'||a==='kitchen-close'){kitchenMenu(a.slice(8));return}
      if(a.startsWith('eat-')){const x=foods[Number(a.slice(4))];if(x)action('food',x[3],x[4],'Boníssim!','¡Buenísimo!',x[0],'food');return}
      if(a.startsWith('potion-')){drinkPotion(Number(a.slice(7)));return}
    }
    if(a==='pet'){pet();return}
    if(a==='water')action('food',10,0,'Glup!','¡Glup!','💧','food');
    if(a==='pizza')action('food',30,8,'Visca la pizza!','¡Viva la pizza!','🍕','food');
    if(a==='sandwich')action('food',20,5,'Boníssim!','¡Buenísimo!','🥪','food');
    if(a==='toilet'){toilet();return}
    if(a==='soap')action('clean',25,0,'Com nou!','¡Como nuevo!','🫧','soap');
    if(a==='shower')action('clean',45,3,'Ni una mica de pudor.','Ni un poco de olor.','🫧','shower');
    if(a==='sleep'){tick();state.asleep=!state.asleep;state.last=Date.now();say(state.asleep?'Bona nit!':'Bon dia!',state.asleep?'¡Buenas noches!':'¡Buenos días!',state.asleep?'💤':'☀️');persist();renderPanel()}
    if(['catch','memory','reflex','hair','scroll','flight','rave','gang'].includes(a)){tick();if(state.asleep){say('Desperta’m abans!','¡Despiértame primero!','💤');persist();return}if(a==='catch')startCatch();if(a==='memory')startMemory();if(a==='reflex')startReflex();if(a==='hair')startHair();if(a==='scroll')startScroll();if(a==='flight')startFlight();if(a==='rave')startRave();if(a==='gang')startGang()}
    if(a.startsWith('shop-rarity-')&&room==='shop'){
      const rarity=a.slice('shop-rarity-'.length);if(rarity!=='all'&&!Object.prototype.hasOwnProperty.call(rarities,rarity))return;
      shopRarity=rarity;
      if(rarity==='hair'||shopFilter==='hair')shopFilter='all';
      $('pet-panel').scrollTop=0;renderPanel();$('pet-panel').querySelector?.('[data-action="'+a+'"]')?.focus();return;
    }
    if(a.startsWith('shop-filter-')&&room==='shop'){
      const slot=a.slice('shop-filter-'.length);if(slot!=='all'&&!Object.prototype.hasOwnProperty.call(shopGroups,slot))return;
      shopFilter=slot;
      if(slot==='hair'||shopRarity==='hair')shopRarity='all';
      $('pet-panel').scrollTop=0;renderPanel();$('pet-panel').querySelector?.('[data-action="'+a+'"]')?.focus();return;
    }
    if(a.startsWith('shop-')&&room==='shop'){
      const id=a.slice(5),item=Object.prototype.hasOwnProperty.call(accessories,id)?accessories[id]:null;if(!item)return;
      if(!state.owned.includes(id)){
        if(levelLocked(id,item)||!canAfford(item.price))return;
        if(!creatorMode&&item.price>=5000&&!confirm(t('Compra '+item.ca+' per '+coinLabel(item.price)+' monedes?','¿Comprar '+item.es+' por '+coinLabel(item.price)+' monedas?')))return;
        spend(item.price);state.owned.push(id);state.xp+=8;say('Quin estil!','¡Qué estilo!','✨');
      }
      if(state.outfit[item.slot]===id){delete state.outfit[item.slot];state.equipped=''}else{state.outfit[item.slot]=id;state.equipped=id}
      persist();renderPanel();$('pet-panel').querySelector?.('[data-action="'+a+'"]')?.focus();
    }
  });
  $('pet-hotspots')?.addEventListener('click',e=>{const b=e.target.closest('button[data-scene-action]');if(!b||game)return;if(room==='kitchen'&&b.dataset.sceneAction==='sandwich'){kitchenMenu('food');return}const target=$('pet-panel').querySelector('[data-action="'+b.dataset.sceneAction+'"]');if(target&&!target.disabled)target.click();else say('No disponible ara.','No disponible ahora.')});
  $('pet-rooms').addEventListener('click',e=>{const b=e.target.closest('button[data-room]');if(b)selectRoom(b.dataset.room)});
  $('pet-poop')?.addEventListener('click',collectPoop);
  $('pet-character').addEventListener('click',pet);
  $('pet-coins').addEventListener('click',tapCreator);
  $('pet-level-open').addEventListener('click',showLevels);
  $('level-close').addEventListener('click',()=>$('level-dialog').close());
  $('pet-rename').addEventListener('click',()=>{const name=prompt(t('Com es diu el teu Rebentao?','¿Cómo se llama tu Rebentao?'),state.name);if(name?.trim()){state.name=name.trim().slice(0,20);persist()}});
  const languageButton=$('pet-language');
  function syncLanguageButton(){if(languageButton)languageButton.textContent=document.documentElement.lang==='es'?'ESP':'CAT'}
  if(languageButton)languageButton.addEventListener('click',()=>{const select=$('lang');select.value=document.documentElement.lang==='es'?'ca':'es';select.dispatchEvent(new Event('change',{bubbles:true}))});
  $('lang').addEventListener('change',()=>{syncLanguageButton();clearGame();clearTimeout(messageTimer);messageTimer=0;selectRoom(room)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearCare();tick();save();if(game){clearGame();renderPanel()}}else{tick();persist()}});
  window.addEventListener('pagehide',()=>{tick();save()});
  setInterval(()=>{const wasAsleep=state.asleep;tick();persist();if(wasAsleep!==state.asleep&&room==='bed')renderPanel()},15000);
  let swipe=null;
  $('pet-stage').addEventListener('touchstart',e=>{if(game||e.target.closest('button,.games-sheet')){swipe=null;return}const p=e.changedTouches[0];swipe={x:p.clientX,y:p.clientY}},{passive:true});
  $('pet-stage').addEventListener('touchend',e=>{if(!swipe||game)return;const p=e.changedTouches[0],dx=p.clientX-swipe.x,dy=p.clientY-swipe.y;swipe=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.3){const keys=Object.keys(rooms),i=keys.indexOf(room);selectRoom(keys[(i+(dx<0?1:keys.length-1))%keys.length])}},{passive:true});
  window.petCloudBridge={snapshot:()=>JSON.parse(JSON.stringify(state)),blocked:()=>creatorMode||!!localStorage.getItem(CREATOR_KEY)||!!game,rankCreator,accessoryIcon:id=>Object.prototype.hasOwnProperty.call(accessories,id)?accessories[id].icon:'',restore:data=>{if(game)throw Error('game active');localStorage.setItem(KEY+'-backup-'+Date.now(),JSON.stringify(state));state=read(data);rankXpMarker=state.xp;selectRoom(room)}};
  $('pet-daily').addEventListener('click',()=>{if(game)return;renderDaily();$('pet-daily-dialog').showModal();$('pet-daily-dialog').scrollTop=0});
  $('daily-close').addEventListener('click',()=>$('pet-daily-dialog').close());
  $('daily-list').addEventListener('click',e=>{const b=e.target.closest('[data-daily]');if(b&&!b.disabled)claimDaily(Number(b.dataset.daily))});
  setInterval(()=>{const old=state.daily?.date;refreshDailyButton();if(old!==state.daily?.date){save();if($('pet-daily-dialog').open)renderDaily()}dailyClock()},1000);
  syncLanguageButton();tick();selectRoom('living');refreshDailyButton();void restoreCreator();
})();
