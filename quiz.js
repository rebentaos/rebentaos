(() => {
  'use strict';
  const app = document.getElementById('quiz-app');
  if (!app) return;
  const es = () => document.documentElement.lang === 'es';
  const t = (ca, castellano) => es() ? castellano : ca;
  const localized = value => Array.isArray(value) ? value[es()?1:0] : value;
  const Q = (category,ca,castellano,answers,extra={}) => ({category,text:[ca,castellano],answers, ...extra});
  // The first answer is correct in the source; question and answer order are shuffled each game.
  const bank = [
    Q('history','En quin any van néixer els Rebentaos?','¿En qué año nacieron los Rebentaos?',['2025','2024','2026','2023']),
    Q('history','Quants integrants formen els Rebentaos?','¿Cuántos integrantes forman los Rebentaos?',['8','6','7','9']),
    Q('history','Quants fundadors originals hi ha?','¿Cuántos fundadores originales hay?',['4','3','5','6']),
    Q('history','Des de quan es coneixen els quatre fundadors?','¿Desde cuándo se conocen los cuatro fundadores?',[['Des de la guarderia','Desde la guardería'],['Des de l’institut','Desde el instituto'],['Des del primer viatge','Desde el primer viaje'],['Des de la universitat','Desde la universidad']]),
    Q('history','Per què van decidir començar a gravar?','¿Por qué decidieron empezar a grabar?',[['Per guardar records dels viatges','Para guardar recuerdos de los viajes'],['Per fer un documental de natura','Para hacer un documental de naturaleza'],['Per participar en un concurs','Para participar en un concurso'],['Per aprendre a cuinar','Para aprender a cocinar']]),
    Q('history','D’on ve el nom «Rebentaos»?','¿De dónde viene el nombre «Rebentaos»?',[['De dir-se sempre que eren uns rebentaos','De decirse siempre que eran unos reventados'],['Del nom d’un videojoc','Del nombre de un videojuego'],['D’un grup de música','De un grupo de música'],['Del nom d’un càmping','Del nombre de un camping']]),
    Q('history','Quins són els quatre fundadors originals?','¿Quiénes son los cuatro fundadores originales?',[['Norbert, Pau, Biel i Genís','Norbert, Pau, Biel y Genís'],['Gabriel, Martí, Víctor i Alfonso','Gabriel, Martí, Víctor y Alfonso'],['Norbert, Gabriel, Biel i Martí','Norbert, Gabriel, Biel y Martí'],['Pau, Víctor, Alfonso i Genís','Pau, Víctor, Alfonso y Genís']]),
    Q('history','On es va gravar la primera sèrie?','¿Dónde se grabó la primera serie?',['L’Ametlla de Mar','Madrid','L’Estartit','Vinaròs']),
    Q('history','En quin mes es va estrenar la primera sèrie?','¿En qué mes se estrenó la primera serie?',[['Juliol de 2025','Julio de 2025'],['Agost de 2025','Agosto de 2025'],['Juny de 2025','Junio de 2025'],['Setembre de 2025','Septiembre de 2025']]),
    Q('history','Quina ciutat protagonitza Rebentaos 2?','¿Qué ciudad protagoniza Rebentaos 2?',['Madrid','Barcelona','València','Girona']),
    Q('history','On van anar a Rebentaos 3?','¿Adónde fueron en Rebentaos 3?',['L’Estartit','Vinaròs','Madrid','Castellbisbal']),
    Q('history','A quin lloc van tornar a Rebentaos 4?','¿A qué lugar volvieron en Rebentaos 4?',['L’Ametlla de Mar','Madrid','L’Estartit','Vinaròs']),
    Q('history','Quina destinació correspon a Rebentaos 5?','¿Qué destino corresponde a Rebentaos 5?',['Vinaròs','Madrid','L’Estartit','Castellbisbal']),
    Q('history','A quina festa major està dedicada la sisena sèrie?','¿A qué fiesta mayor está dedicada la sexta serie?',['Castellbisbal','Terrassa','Rubí','Martorell']),
    Q('history','Quin mes del 2026 es va estrenar la web oficial?','¿En qué mes de 2026 se estrenó la web oficial?',[['Desembre','Diciembre'],['Agost','Agosto'],['Febrer','Febrero'],['Juliol','Julio']]),
    Q('history','Com es diuen els premis propis del grup?','¿Cómo se llaman los premios del grupo?',['Rebentaos Awards','Rebentaos Games','Rebentaos Cup','Rebentaos Festival']),
    Q('members','Quin Rebentao estudia Dret?','¿Qué Rebentao estudia Derecho?',['Gabriel','Alfonso','Biel','Genís']),
    Q('members','Qui estudia Administració i Finances?','¿Quién estudia Administración y Finanzas?',['Alfonso','Pau','Norbert','Víctor']),
    Q('members','Qui diu que és Campió al Rocket League?','¿Quién dice que es Campeón en Rocket League?',['Alfonso','Biel','Martí','Pau']),
    Q('members','Qui diu que serà pilot?','¿Quién dice que será piloto?',['Biel','Gabriel','Víctor','Norbert']),
    Q('members','Qui va dir «cala flys» en la seva primera intervenció?','¿Quién dijo «cala flys» en su primera intervención?',['Norbert','Pau','Genís','Gabriel']),
    Q('members','Qui es passa el dia al laboratori de química, segons la bio?','¿Quién se pasa el día en el laboratorio de química, según su bio?',['Norbert','Gabriel','Alfonso','Martí']),
    Q('members','Qui es pensa que és el protagonista de la pel·lícula, segons la bio?','¿Quién se cree el protagonista de la película, según su bio?',['Pau','Víctor','Alfonso','Martí']),
    Q('members','Qui llegeix llibres de literatura feminista segons la seva bio?','¿Quién lee libros de literatura feminista según su bio?',['Víctor','Martí','Biel','Pau']),
    Q('videos','En quina sèrie van fer un vaixell a mà des de zero?','¿En qué serie hicieron un barco a mano desde cero?',['Rebentaos 3 – Estartit','Rebentaos 2 – Madrid','Rebentaos 5 – Vinaròs','Rebentaos 6 – FM'],{video:'gowckdJjypw'}),
    Q('videos','A quina cala es van trobar una cova a Rebentaos 3?','¿En qué cala encontraron una cueva en Rebentaos 3?',['Cala Pedrosa','Cala Forn','Cala Pepo','Cala Montgó'],{video:'OeanVN8H9So'}),
    Q('videos','En quina sèrie apareix el vaixell pirata?','¿En qué serie aparece el barco pirata?',['Rebentaos 4','Rebentaos 1','Rebentaos 2','Rebentaos 6'],{video:'ywmIr-VFnPA'}),
    Q('videos','En quina sèrie hi ha un vídeo que es diu «FEM BOLERA»?','¿En qué serie hay un vídeo llamado «FEM BOLERA»?',['Rebentaos 5 – Vinaròs','Rebentaos 1 – Ametlla','Rebentaos 2 – Madrid','Rebentaos 6 – FM'],{video:'vATfIUd5aO4'}),
    Q('videos','A quina sèrie pertany el vídeo «LOS REBENTADORES»?','¿A qué serie pertenece el vídeo «LOS REBENTADORES»?',['Rebentaos 3 – Estartit','Rebentaos 2 – Madrid','Rebentaos 5 – Vinaròs','Rebentaos 6 – FM'],{video:'KClTYWSANRs'}),
    Q('videos','Quin títol correspon a un vídeo de Rebentaos 6?','¿Qué título corresponde a un vídeo de Rebentaos 6?',['MILLORS MOMENTS FM CASTELLBISBAL 26','COMUNITAT NICHO','FEM BOLERA','LOS REBENTADORES'],{video:'OYAzS-uAuDQ'}),
    Q('videos','De quina sèrie és el vídeo «ES LIA EN EL RANXO»?','¿De qué serie es el vídeo «ES LIA EN EL RANXO»?',['Rebentaos 4','Rebentaos 2','Rebentaos 5','Rebentaos 6'],{video:'7FstWgZmGtE'}),
    Q('visual','Quin Rebentao és aquest?','¿Qué Rebentao es este?',['Norbert','Biel','Pau','Gabriel'],{image:'assets/norbert.webp',portrait:true}),
    Q('visual','Quin Rebentao és aquest?','¿Qué Rebentao es este?',['Martí','Víctor','Alfonso','Genís'],{image:'assets/marti.webp',portrait:true}),
    Q('visual','Quin Rebentao és aquest?','¿Qué Rebentao es este?',['Alfonso','Pau','Gabriel','Biel'],{image:'assets/alfonso.webp',portrait:true}),
    Q('visual','Quin Rebentao és aquest?','¿Qué Rebentao es este?',['Genís','Norbert','Víctor','Martí'],{image:'assets/genis.webp',portrait:true}),
    Q('visual','Quin Rebentao és aquest?','¿Qué Rebentao es este?',['Víctor','Pau','Alfonso','Biel'],{image:'assets/victor.webp',portrait:true}),
    Q('visual','Quin Rebentao és aquest?','¿Qué Rebentao es este?',['Biel','Norbert','Gabriel','Genís'],{image:'assets/biel.webp',portrait:true}),
    Q('visual','Quin Rebentao és aquest?','¿Qué Rebentao es este?',['Pau','Víctor','Martí','Alfonso'],{image:'assets/pau.webp',portrait:true}),
    Q('visual','A quina sèrie pertany aquesta miniatura?','¿A qué serie pertenece esta miniatura?',['Rebentaos 6','Rebentaos 1','Rebentaos 3','Rebentaos 4'],{image:'https://i.ytimg.com/vi/OYAzS-uAuDQ/mqdefault.jpg',video:'OYAzS-uAuDQ'}),
    Q('visual','A quina sèrie pertany aquesta miniatura?','¿A qué serie pertenece esta miniatura?',['Rebentaos 2','Rebentaos 4','Rebentaos 5','Rebentaos 6'],{image:'https://i.ytimg.com/vi/n4J7FZ0x81I/mqdefault.jpg',video:'n4J7FZ0x81I'})
  ];
  const shuffle = list => {
    const a = [...list];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };
  const makeRound = () => shuffle([['history',3],['members',3],['videos',2],['visual',2]].flatMap(([category,count])=>shuffle(bank.filter(q=>q.category===category)).slice(0,count))).map(q=>({q,options:shuffle(q.answers.map((_,i)=>i))}));
  const key='rebentaos-quiz-best-v1';
  let best=0;
  try { best=Math.max(0,Math.min(10,Number(localStorage.getItem(key))||0)); } catch {}
  let round=[],position=0,score=0,selected=null,phase='start',newRecord=false;
  const used=new Set();
  const labels={history:['Història','Historia'],members:['Integrants','Integrantes'],videos:['Vídeos i sèries','Vídeos y series'],visual:['Qui o què és?','¿Quién o qué es?']};
  function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
  function action(text,fn,outline=false){const button=el('button','btn quiz-btn'+(outline?' outline':''),text);button.type='button';button.addEventListener('click',fn);return button;}
  function focus(node){node.tabIndex=-1;node.focus();}
  function show(node,moveFocus){app.replaceChildren(node);if(moveFocus){const h=app.querySelector('[data-focus]');if(h)focus(h);}}
  function banner(title,subtitle){const b=el('div','quiz-banner');const h=el('h2','',title);h.dataset.focus='';b.append(h);if(subtitle)b.append(el('p','',subtitle));return b;}
  function record(){const node=el('div','quiz-record');node.append(el('strong','',best+'/10'),el('span','',t('El teu rècord personal','Tu récord personal')));return node;}
  function start(){
    round=makeRound();position=0;score=0;selected=null;phase='play';newRecord=false;
    used.clear();round.forEach(item=>used.add(item.q));
    render(true);
  }
  function finish(){
    phase='result';newRecord=score>best;
    if(newRecord){best=score;try{localStorage.setItem(key,String(best));}catch{}}
    render(true);
  }
  function choose(i){
    if(phase!=='play'||selected!==null)return;
    selected=i;if(i===0)score++;
    render(false);
    const feedback=app.querySelector('.quiz-feedback');if(feedback)focus(feedback);
  }
  function next(){
    if(selected===null)return;
    if(position===round.length-1){finish();return;}
    position++;selected=null;render(true);
  }
  function replaceVisual(){
    if(selected!==null||!round[position].q.image)return;
    const available=bank.filter(q=>!q.image&&!used.has(q));
    if(!available.length)return;
    const q=shuffle(available)[0];used.add(q);
    round[position]={q,options:shuffle(q.answers.map((_,i)=>i))};render(true);
  }
  function rank(){
    return score===10?t('REBENTAO DE L’ANY','REBENTAO DEL AÑO'):score>=8?t('Autèntic Rebentao','Auténtico Rebentao'):score>=5?t('Rebentao en pràctiques','Rebentao en prácticas'):t('Decepció de l’any','Decepción del año');
  }
  async function share(){
    const url='https://rebentaos.github.io/rebentaos/quiz.html';
    const message=t('He aconseguit '+score+'/10 al Quiz Rebentaos! '+rank()+'. Em pots superar?','¡He conseguido '+score+'/10 en el Quiz Rebentaos! '+rank()+'. ¿Puedes superarme?');
    const status=app.querySelector('.quiz-status');
    try{
      if(navigator.share){await navigator.share({title:'Quiz Rebentaos',text:message,url});return;}
      if(navigator.clipboard){await navigator.clipboard.writeText(message+' '+url);status.textContent=t('Resultat copiat!','¡Resultado copiado!');return;}
    }catch(error){if(error.name==='AbortError')return;}
    status.textContent=t('Copia aquest resultat:','Copia este resultado:');app.querySelector('.quiz-share-text')?.remove();const text=el('textarea','quiz-share-text');text.readOnly=true;text.value=message+' '+url;status.after(text);text.select();
  }
  function render(moveFocus=false){
    const wrapper=el('div');
    if(phase==='start'){
      wrapper.append(banner(t('Ets un autèntic Rebentao?','¿Eres un auténtico Rebentao?'),t('10 preguntes aleatòries sobre els integrants, els vídeos i la història. A veure si en saps tant com et penses.','10 preguntas aleatorias sobre los integrantes, los vídeos y la historia. A ver si sabes tanto como crees.')));
      const c=el('div','quiz-content');c.append(record());
      const a=el('div','quiz-start-actions');a.append(action(t('Comença el quiz ↗','Empieza el quiz ↗'),start),el('span','',t(bank.length+' preguntes al joc',bank.length+' preguntas en el juego')));c.append(a);wrapper.append(c);
    }else if(phase==='play'){
      const {q,options}=round[position];
      const b=el('div','quiz-banner playing'),head=el('div','quiz-progress-head');head.append(el('span','',t('Pregunta ','Pregunta ')+(position+1)+' / '+round.length),el('span','',score+' '+t('punts','puntos')));
      const progress=el('progress','quiz-progress');progress.max=round.length;progress.value=position+(selected===null?0:1);progress.setAttribute('aria-label',t('Progrés del quiz','Progreso del quiz'));b.append(head,progress);wrapper.append(b);
      const c=el('div','quiz-content');c.append(el('p','quiz-category',localized(labels[q.category])));
      const h=el('h2','quiz-question',localized(q.text));h.dataset.focus='';c.append(h);
      if(q.image){
        const media=el('div','quiz-media'+(q.portrait?' portrait':'')),image=el('img');image.src=q.image;image.alt=t('Imatge de la pregunta. Pots canviar-la si no la pots identificar.','Imagen de la pregunta. Puedes cambiarla si no puedes identificarla.');image.decoding='async';image.addEventListener('error',()=>{media.hidden=true;});media.append(image);c.append(media);
      }
      const grid=el('div','quiz-options');
      options.forEach((i,j)=>{
        const correct=selected!==null&&i===0,wrong=selected===i&&i!==0;
        const btn=el('button','quiz-answer'+(correct?' is-correct':wrong?' is-wrong':''));btn.type='button';btn.disabled=selected!==null;
        const letter=el('span','letter','ABCD'[j]);letter.setAttribute('aria-hidden','true');btn.append(letter,el('span','',localized(q.answers[i])));
        if(correct||wrong){const mark=el('span','answer-state',correct?'✓':'✕');mark.setAttribute('aria-hidden','true');btn.append(mark);btn.setAttribute('aria-label',localized(q.answers[i])+', '+(correct?t('correcta','correcta'):t('incorrecta','incorrecta')));}
        btn.addEventListener('click',()=>choose(i));grid.append(btn);
      });c.append(grid);
      if(selected!==null){
        const f=el('div','quiz-feedback'+(selected===0?'':' wrong'),selected===0?t('Correcte! Ets dels nostres.','¡Correcto! Eres de los nuestros.'):t('Quina decepció! La resposta correcta és: ','¡Qué decepción! La respuesta correcta es: ')+localized(q.answers[0]));
        f.setAttribute('role','status');
        if(q.video){const a=el('a','',t('Reviu el vídeo ↗','Revive el vídeo ↗'));a.href='https://www.youtube.com/watch?v='+q.video;a.target='_blank';a.rel='noopener noreferrer';f.append(a);}c.append(f);
      }
      const a=el('div','quiz-actions');
      if(selected===null&&q.image){const swap=el('button','quiz-secondary',t('Canvia aquesta pregunta','Cambiar esta pregunta'));swap.type='button';swap.addEventListener('click',replaceVisual);a.append(swap);}
      else{a.append(el('span',''));}
      const n=action(position===round.length-1?t('Veure resultat','Ver resultado'):t('Següent pregunta →','Siguiente pregunta →'),next);n.disabled=selected===null;a.append(n);c.append(a);wrapper.append(c);
    }else{
      wrapper.append(banner(t('Resultat final','Resultado final')));
      const c=el('div','quiz-content quiz-result');
      c.append(el('div','quiz-result-score',score+'/10'),el('h2','quiz-result-title',rank()),el('p','',score===10?t('No sabem si felicitar-te o preocupar-nos.','No sabemos si felicitarte o preocuparnos.'):t('Encara et queden uns quants vídeos per veure.','Todavía te quedan unos cuantos vídeos por ver.')));
      if(newRecord)c.append(el('p','',t('Nou rècord personal!','¡Nuevo récord personal!')));
      c.append(record());
      const a=el('div','quiz-actions');a.append(action(t('Torna a jugar','Volver a jugar'),start),action(t('Comparteix el resultat','Compartir resultado'),share,true));c.append(a);
      const status=el('p','quiz-status');status.setAttribute('role','status');c.append(status);wrapper.append(c);
    }
    show(wrapper,moveFocus);
  }
  document.querySelector('#lang')?.addEventListener('change',()=>render());
  render();
})();
