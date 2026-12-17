(() => {
  'use strict';
  const N=22, CELL=24, key='rebentaos-snake-best';
  const $=id=>document.getElementById(id);
  const canvas=$('snake-canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const overlay=$('snake-overlay'),play=$('snake-play'),pause=$('snake-pause'),board=$('snake-board');
  const es=()=>document.documentElement.lang==='es',t=(ca,sp)=>es()?sp:ca;
  const dirs={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  const same=(a,b)=>a.x===b.x&&a.y===b.y;
  let snake,food,direction,queue,score,state='ready',timer=null,best=0;
  try{const b=Number(localStorage.getItem(key));if(Number.isFinite(b)&&b>=0)best=Math.floor(b)}catch{}
  const level=()=>1+Math.floor(score/5);
  const delay=()=>Math.max(58,175-(level()-1)*14);
  function spawn(){
    const free=[];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c={x,y};if(!snake.some(s=>same(s,c)))free.push(c)}
    return free.length?free[Math.floor(Math.random()*free.length)]:null;
  }
  function updateScore(){
    $('snake-score').textContent=String(score);$('snake-best').textContent=String(best);$('snake-level').textContent=String(level());
  }
  const foodPhoto=new Image(),headPhoto=new Image();
  foodPhoto.src='snake-food.webp';
  headPhoto.src='assets/genis.webp';
  for(const image of [foodPhoto,headPhoto])image.addEventListener('load',()=>{if(snake)draw()});
  function portrait(image,x,y,crop,outline){
    if(!image.complete||!image.naturalWidth)return false;
    const px=x*CELL,py=y*CELL;
    ctx.save();
    ctx.beginPath();(ctx.roundRect||ctx.rect).call(ctx,px+0.5,py+0.5,CELL-1,CELL-1,4);ctx.clip();
    const [sx,sy,sw]=crop;
    ctx.drawImage(image,image.naturalWidth*sx,image.naturalHeight*sy,image.naturalWidth*sw,image.naturalWidth*sw,px,py,CELL,CELL);
    ctx.restore();
    ctx.strokeStyle=outline;ctx.lineWidth=1.5;
    ctx.beginPath();(ctx.roundRect||ctx.rect).call(ctx,px+0.75,py+0.75,CELL-1.5,CELL-1.5,4);ctx.stroke();
    return true;
  }
  function draw(){
    ctx.fillStyle='#28111c';ctx.fillRect(0,0,canvas.width,canvas.height);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)if((x+y)%2===0){ctx.fillStyle='#301622';ctx.fillRect(x*CELL,y*CELL,CELL,CELL)}
    if(food&&!portrait(foodPhoto,food.x,food.y,[.205,.15,.71],'#f6eadf')){
      ctx.fillStyle='#f6eadf';ctx.beginPath();(ctx.roundRect||ctx.rect).call(ctx,food.x*CELL+2,food.y*CELL+2,CELL-4,CELL-4,5);ctx.fill();
      ctx.fillStyle='#781a3e';ctx.font='italic 900 17px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('R',food.x*CELL+CELL/2,food.y*CELL+CELL/2+1);
    }
    // Draw the face last, so it remains clear even when the tail is nearby.
    snake.forEach((s,i)=>{
      if(i===0)return;
      ctx.fillStyle=i%2===0?'#a84466':'#bc5576';
      ctx.beginPath();(ctx.roundRect||ctx.rect).call(ctx,s.x*CELL+1.5,s.y*CELL+1.5,CELL-3,CELL-3,4);ctx.fill();
    });
    const head=snake[0];
    if(!portrait(headPhoto,head.x,head.y,[.155,.07,.75],'#f0a9bf')){
      ctx.fillStyle='#f0a9bf';
      ctx.beginPath();(ctx.roundRect||ctx.rect).call(ctx,head.x*CELL+1.5,head.y*CELL+1.5,CELL-3,CELL-3,7);ctx.fill();
      const cx=head.x*CELL+CELL/2,cy=head.y*CELL+CELL/2;
      ctx.fillStyle='#351021';
      for(const side of [-1,1]){ctx.beginPath();ctx.arc(cx+direction.x*5-direction.y*side*4,cy+direction.y*5+direction.x*side*4,2,0,2*Math.PI);ctx.fill()}
    }
  }
  function showState(announce=true){
    overlay.hidden=state==='playing';pause.disabled=!['playing','paused'].includes(state);
    const copy={
      ready:[t('A punt?','¿Preparado?'),t('A veure quantes fotos pots recollir.','A ver cuántas fotos puedes recoger.'),t('Comença la partida','Empieza la partida')],
      paused:[t('En pausa','En pausa'),t('Respira, Rebentao.','Respira, Rebentao.'),t('Continua','Continuar')],
      over:[t('Ben rebentat!','¡Bien reventado!'),t('Has aconseguit '+score+' punts.','Has conseguido '+score+' puntos.'),t('Torna a jugar','Volver a jugar')],
      won:[t('Rebentao suprem!','¡Rebentao supremo!'),t('Has omplert tot el tauler!','¡Has llenado todo el tablero!'),t('Torna a jugar','Volver a jugar')]
    };
    if(copy[state]){
      const [title,msg,cta]=copy[state];$('snake-title').textContent=title;$('snake-message').textContent=msg;play.textContent=cta;
      // Preserve current labels when the shared language switch runs.
      delete play.dataset.ca;delete play.dataset.es;
      if(announce)$('snake-status').textContent=title+' '+msg;
    }
    pause.textContent=state==='paused'?t('Continua','Continuar'):t('Pausa','Pausa');delete pause.dataset.ca;delete pause.dataset.es;
  }
  function reset(){
    clearTimeout(timer);timer=null;snake=[{x:10,y:11},{x:9,y:11},{x:8,y:11}];direction=dirs.right;queue=[];score=0;food=spawn();state='ready';updateScore();draw();
  }
  function schedule(){clearTimeout(timer);if(state==='playing')timer=setTimeout(tick,delay())}
  function start(){if(state==='playing')return;if(state!=='paused')reset();state='playing';showState();schedule()}
  function stop(next){clearTimeout(timer);timer=null;state=next;queue=[];showState()}
  function togglePause(){if(state==='playing')stop('paused');else if(state==='paused')start()}
  function turn(name){
    if(state!=='playing'||!dirs[name])return;
    const d=dirs[name],last=queue.at(-1)||direction;
    if(same(d,last)||d.x===-last.x&&d.y===-last.y||queue.length>=2)return;
    queue.push(d);
  }
  function tick(){
    if(state!=='playing')return;
    if(queue.length)direction=queue.shift();
    const h={x:snake[0].x+direction.x,y:snake[0].y+direction.y};
    const eating=food&&same(h,food),body=eating?snake:snake.slice(0,-1);
    if(h.x<0||h.y<0||h.x>=N||h.y>=N||body.some(s=>same(s,h))){stop('over');return}
    snake.unshift(h);
    if(eating){
      score++;
      if(score>best){best=score;try{localStorage.setItem(key,String(best))}catch{}}
      food=spawn();updateScore();
    }else snake.pop();
    draw();
    if(!food){stop('won');return}
    schedule();
  }
  play.addEventListener('click',start);pause.addEventListener('click',togglePause);
  $('snake-restart').addEventListener('click',()=>{reset();start()});
  document.querySelectorAll('.snake-dir').forEach(button=>button.addEventListener('click',()=>turn(button.dataset.dir)));
  const keyboard={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('.drawer[open]')||e.target.matches?.('input,select,textarea,[contenteditable=true]'))return;
    const d=keyboard[e.key]||keyboard[e.key.toLowerCase()];
    if(d&&state==='playing'){e.preventDefault();turn(d)}
    else if((e.key===' '||e.key.toLowerCase()==='p')&&!e.target.closest?.('button,a')&&['playing','paused'].includes(state)){e.preventDefault();togglePause()}
  });
  let gesture=null;
  board.addEventListener('pointerdown',e=>{if(state!=='playing'||e.target!==canvas)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};board.setPointerCapture?.(e.pointerId)});
  board.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId||state!=='playing')return;const x=e.clientX-gesture.x,y=e.clientY-gesture.y;if(Math.max(Math.abs(x),Math.abs(y))<14)return;turn(Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up'));gesture.x=e.clientX;gesture.y=e.clientY});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(name,()=>gesture=null);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')stop('paused')});
  const drawer=document.getElementById('site-drawer');
  if(drawer)new MutationObserver(()=>{if(drawer.open&&state==='playing')stop('paused')}).observe(drawer,{attributes:true,attributeFilter:['open']});
  new MutationObserver(()=>showState(false)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  reset();showState(false);
})();

