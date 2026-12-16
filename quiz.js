(() => {
  'use strict';
  const app = document.getElementById('quiz-app');
  if (!app) return;
  const es = () => document.documentElement.lang === 'es';
  const t = (ca, castellano) => es() ? castellano : ca;
  const localized = value => Array.isArray(value) ? value[es()?1:0] : value;
  const Q = (category,ca,castellano,answers,extra={}) => ({category,text:[ca,castellano],answers, ...extra});
  const seriesNames = ['Ametlla #1','Madrid Edition','Estartit','Ametlla #2','Vinaròs','Edició FM'];
  const S = n => ['Rebentaos '+n+' — '+seriesNames[n-1], 'Rebentaos '+n+' — '+(n===6?'Edición FM':seriesNames[n-1])];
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
    Q('visual','A quina sèrie pertany aquesta miniatura?','¿A qué serie pertenece esta miniatura?',['Rebentaos 2','Rebentaos 4','Rebentaos 5','Rebentaos 6'],{image:'https://i.ytimg.com/vi/n4J7FZ0x81I/mqdefault.jpg',video:'n4J7FZ0x81I'}),
    Q('lore','Quins Rebentaos es van depilar les aixelles a Vinaròs?','¿Qué Rebentaos se depilaron las axilas en Vinaròs?',[['Cap','Ninguno'],['Pau i Biel','Pau y Biel'],['Gabriel i Genís','Gabriel y Genís'],['Alfonso i Martí','Alfonso y Martí']],{video:'-VlWXVkIl3M'}),
    Q('lore','A quin Rebentao li van preparar un aniversari sorpresa?','¿A qué Rebentao le prepararon un cumpleaños sorpresa?',['Martí','Biel','Norbert','Víctor'],{video:'q3OD64l7Mq0'}),
    Q('lore','D’on ve l’expressió «Comunitat Nicho»?','¿De dónde viene la expresión «Comunitat Nicho»?',[['D’Internet','De Internet'],['D’un llibre de filosofia','De un libro de filosofía'],['De la guarderia','De la guardería'],['D’un programa de cuina','De un programa de cocina']],{video:'uPZ9Y7moFMo'}),
    Q('lore','Quin nom li van posar al vaixell de l’Estartit?','¿Qué nombre le pusieron al barco de l’Estartit?',[['Cap','Ninguno'],'Titanic 2.0','El Rebentat','La Perla Granat'],{video:'gowckdJjypw'}),
    Q('lore','Què significa «cala flys»?','¿Qué significa «cala flys»?',['Cala Mosques','Cala Pedrosa','Cala Pepo','Cala Forn']),
    Q('lore','Qui va dir per primera vegada «loco con la peca»?','¿Quién dijo por primera vez «loco con la peca»?',['Norbert','Pau','Genís','Gabriel']),
    Q('lore','Quins Rebentaos van anar a Madrid?','¿Qué Rebentaos fueron a Madrid?',[[ 'Norbert, Gabriel, Pau i Biel','Norbert, Gabriel, Pau y Biel'],['Norbert, Genís, Pau i Biel','Norbert, Genís, Pau y Biel'],['Gabriel, Víctor, Alfonso i Martí','Gabriel, Víctor, Alfonso y Martí'],['Gabriel, Pau, Martí i Genís','Gabriel, Pau, Martí y Genís']]),
    Q('members','Qui és el Rebentao més jove?','¿Quién es el Rebentao más joven?',['Martí','Pau','Biel','Alfonso']),
    Q('lore','Quins Rebentaos apareixen al primer vídeo?','¿Qué Rebentaos aparecen en el primer vídeo?',[['Norbert, Biel, Pau i Genís','Norbert, Biel, Pau y Genís'],['Norbert, Gabriel, Biel i Pau','Norbert, Gabriel, Biel y Pau'],['Alfonso, Martí, Víctor i Gabriel','Alfonso, Martí, Víctor y Gabriel'],['Pau, Martí, Biel i Genís','Pau, Martí, Biel y Genís']],{video:'UmKk0qnzS9I'}),
    Q('members','Quins Rebentaos no editen vídeos?','¿Qué Rebentaos no editan vídeos?',[['Norbert, Martí i Alfonso','Norbert, Martí y Alfonso'],['Pau, Biel i Genís','Pau, Biel y Genís'],['Norbert, Gabriel i Víctor','Norbert, Gabriel y Víctor'],['Alfonso, Pau i Gabriel','Alfonso, Pau y Gabriel']]),
    Q('lore','Quin va ser el primer videojoc que van jugar a Twitch?','¿Cuál fue el primer videojuego que jugaron en Twitch?',['Mineirinho Ultradventures','Minecraft','Rocket League','GTA V']),
    Q('history','Qui va crear el canal de YouTube?','¿Quién creó el canal de YouTube?',['Biel','Genís','Pau','Norbert']),
    Q('members','Quins Rebentaos han participat en totes les sèries?','¿Qué Rebentaos han participado en todas las series?',[['Pau i Biel','Pau y Biel'],['Norbert i Genís','Norbert y Genís'],['Gabriel i Pau','Gabriel y Pau'],['Alfonso i Víctor','Alfonso y Víctor']]),
    Q('lore','En quina sèrie apareix per primera vegada Gabriel?','¿En qué serie aparece por primera vez Gabriel?',[S(2),S(1),S(3),S(5)]),
    Q('lore','En quina sèrie apareix per primera vegada Víctor?','¿En qué serie aparece por primera vez Víctor?',[S(3),S(1),S(2),S(5)]),
    Q('lore','En quina sèrie apareix per primera vegada Alfonso?','¿En qué serie aparece por primera vez Alfonso?',[S(3),S(2),S(4),S(5)]),
    Q('lore','En quina sèrie apareix per primera vegada Martí?','¿En qué serie aparece por primera vez Martí?',[S(3),S(1),S(2),S(5)]),
    Q('lore','Quin d’aquests esports han practicat en un vídeo?','¿Cuál de estos deportes han practicado en un vídeo?',[['Futbol','Fútbol'],'Curling',['Hoquei sobre gel','Hockey sobre hielo'],['Salt d’esquí','Salto de esquí']]),
    Q('lore','Quina pel·lícula va inspirar el títol «ENDGAME»?','¿Qué película inspiró el título «ENDGAME»?',['Avengers: Endgame','Titanic','Avatar','Interstellar'],{video:'XYHbLVkGa_s'}),
    Q('lore','Qui va participar en la vetllada de Vinaròs?','¿Quién participó en la velada de Vinaròs?',[['Gabriel i Odeifs','Gabriel y Odeifs'],['Pau i Biel','Pau y Biel'],['Norbert i Genís','Norbert y Genís'],['Martí i Víctor','Martí y Víctor']],{video:'LCmdaCDXpWc'}),
    Q('lore','En quina sèrie van conèixer unes franceses?','¿En qué serie conocieron a unas francesas?',[S(3),S(5),S(2),S(4)],{video:'XYHbLVkGa_s'}),
    Q('members','Qui és l’únic Rebentao que no beu alcohol?','¿Quién es el único Rebentao que no bebe alcohol?',['Víctor','Biel','Pau','Gabriel']),
    Q('members','De quin equip de futbol és en Martí?','¿De qué equipo de fútbol es Martí?',['Sevilla FC','FC Barcelona','Real Madrid','Real Betis']),
    Q('members','Quin Rebentao toca la guitarra?','¿Qué Rebentao toca la guitarra?',['Norbert','Pau','Biel','Alfonso']),
    Q('members','Quins dos Rebentaos fan anys el 4 i el 5 de juliol?','¿Qué dos Rebentaos cumplen años el 4 y el 5 de julio?',[['Genís i Gabriel','Genís y Gabriel'],['Pau i Biel','Pau y Biel'],['Norbert i Martí','Norbert y Martí'],['Alfonso i Víctor','Alfonso y Víctor']]),
    Q('lore','En quina sèrie es va dir per primera vegada «cala flys»?','¿En qué serie se dijo por primera vez «cala flys»?',[S(1),S(2),S(3),S(4)]),
    Q('lore','Què és «la Penya»?','¿Qué es «la Penya»?',[['Un equip de futbol de Castellbisbal','Un equipo de fútbol de Castellbisbal'],['Una discoteca de Madrid','Una discoteca de Madrid'],['Una sèrie de Netflix','Una serie de Netflix'],['Un grup de música','Un grupo de música']]),
    Q('lore','Quins Rebentaos van pujar al vaixell pirata?','¿Qué Rebentaos subieron al barco pirata?',[['Norbert i Genís','Norbert y Genís'],['Biel i Pau','Biel y Pau'],['Gabriel i Martí','Gabriel y Martí'],['Alfonso i Víctor','Alfonso y Víctor']],{video:'ywmIr-VFnPA'}),
    Q('lore','Amb què van construir el vaixell de l’Estartit?','¿Con qué construyeron el barco de l’Estartit?',[['Troncs i molta fe','Troncos y mucha fe'],['Peces de LEGO','Piezas de LEGO'],['Cartró i supercola','Cartón y superpegamento'],['Un manual d’IKEA','Un manual de IKEA']],{video:'gowckdJjypw'}),
    Q('lore','Quin equip de futbol van veure a Madrid per la televisió?','¿Qué equipo de fútbol vieron en Madrid por televisión?',['Atlético de Madrid','Real Madrid','Getafe','Rayo Vallecano']),
    Q('lore','En quina sèrie apareix Odeifs per primera vegada?','¿En qué serie aparece Odeifs por primera vez?',[S(5),S(2),S(3),S(4)]),
    Q('lore','Quins Rebentaos van anar a l’Estartit?','¿Qué Rebentaos fueron a l’Estartit?',[['Tots els vuit','Los ocho'],['Només els quatre fundadors','Solo los cuatro fundadores'],['Només Gabriel i Pau','Solo Gabriel y Pau'],['Tots menys Martí','Todos menos Martí']]),
    Q('lore','Quins Rebentaos van anar al segon viatge a l’Ametlla?','¿Qué Rebentaos fueron al segundo viaje a l’Ametlla?',[['Norbert, Biel, Pau i Genís','Norbert, Biel, Pau y Genís'],['Norbert, Gabriel, Pau i Biel','Norbert, Gabriel, Pau y Biel'],['Gabriel, Martí, Víctor i Alfonso','Gabriel, Martí, Víctor y Alfonso'],['Pau, Biel, Genís i Martí','Pau, Biel, Genís y Martí']]),
    Q('lore','En quina sèrie apareix per primera vegada la zazza?','¿En qué serie aparece por primera vez la zazza?',[S(4),S(2),S(3),S(5)]),
    Q('lore','Què va passar a San Fermín de Vinaròs?','¿Qué pasó en San Fermín de Vinaròs?',[['Què NO va passar?','¿Qué NO pasó?'],['Es van passar el dia llegint','Se pasaron el día leyendo'],['Van fer un torneig d’escacs','Hicieron un torneo de ajedrez'],['Una reunió de la comunitat de veïns','Una reunión de la comunidad de vecinos']],{video:'pYmAs2WINxc'}),
    Q('lore','Qui gravava habitualment durant la primera sèrie?','¿Quién grababa habitualmente durante la primera serie?',[['Tots','Todos'],'Norbert','Biel','Genís']),
    Q('history','Com es deia originalment el canal de YouTube?','¿Cómo se llamaba originalmente el canal de YouTube?',['Beugat YT','Rebentaos TV','Penya Gaming','Cala Flys TV']),
    Q('lore','D’on ve el nom «Rebentaos Gayming» de Twitch?','¿De dónde viene el nombre «Rebentaos Gayming» de Twitch?',[['Els Rebentaos són gamers','Los Rebentaos son gamers'],['Només jugaven a la Nintendo DS','Solo jugaban a la Nintendo DS'],['Era el nom d’una discoteca','Era el nombre de una discoteca'],['Twitch els va posar el nom','Twitch les puso el nombre']]),
    Q('lore','Qui fa les miniatures dels vídeos de YouTube?','¿Quién hace las miniaturas de los vídeos de YouTube?',['ChatGPT','Biel','Norbert','Odeifs']),
    Q('members','Quins tres Rebentaos apareixen en menys sèries?','¿Qué tres Rebentaos aparecen en menos series?',[['Alfonso, Víctor i Martí','Alfonso, Víctor y Martí'],['Norbert, Biel i Pau','Norbert, Biel y Pau'],['Genís, Gabriel i Biel','Genís, Gabriel y Biel'],['Pau, Martí i Norbert','Pau, Martí y Norbert']]),
    Q('members','Qui és conegut pels seus balls a les raves?','¿Quién es conocido por sus bailes en las raves?',['Norbert','Víctor','Genís','Alfonso']),
    Q('lore','On van celebrar l’aniversari sorpresa d’en Martí?','¿Dónde celebraron el cumpleaños sorpresa de Martí?',[['A casa seva i a LaLiada','En su casa y en LaLiada'],['A Madrid i a la bolera','En Madrid y en la bolera'],['A la platja de Vinaròs','En la playa de Vinaròs'],['Al port de l’Estartit','En el puerto de l’Estartit']],{video:'q3OD64l7Mq0'}),
    Q('lore','Què li van regalar a en Martí pel seu aniversari?','¿Qué le regalaron a Martí por su cumpleaños?',[['Calçotets gitanos, una pancarta electoral de Pedro Sánchez i un cony de plàstic','Calzoncillos gitanos, una pancarta electoral de Pedro Sánchez y un coño de plástico'],['Una guitarra, uns mitjons i una pilota','Una guitarra, unos calcetines y un balón'],['Una PS5, una samarreta i uns auriculars','Una PS5, una camiseta y unos auriculares'],['Una torradora, una tassa i un llibre','Una tostadora, una taza y un libro']],{video:'q3OD64l7Mq0'}),
    Q('history','Quina va ser la primera sèrie que va tenir tràiler?','¿Cuál fue la primera serie que tuvo tráiler?',[S(2),S(1),S(3),S(5)],{video:'T3Of2w7oa9M'}),
    Q('lore','Quina famosa truita van preparar en un dels viatges?','¿Qué famosa tortilla prepararon en uno de los viajes?',['Tortilla Manel','Tortilla Biel','Tortilla Deluxe','Tortilla Cala Flys']),
    Q('lore','Qui va preparar la Tortilla Manel?','¿Quién preparó la Tortilla Manel?',['Odeifs','Gabriel','Pau','Alfonso']),
    Q('lore','Qui és en Manel?','¿Quién es Manel?',[['El pare d’en Gabriel','El padre de Gabriel'],['El pare d’en Norbert','El padre de Norbert'],['El germà d’en Pau','El hermano de Pau'],['El cosí d’en Biel','El primo de Biel']]),
    Q('lore','En quina sèrie apareix per primera vegada «Comunitat Nicho»?','¿En qué serie aparece por primera vez «Comunitat Nicho»?',[S(4),S(1),S(3),S(5)],{video:'uPZ9Y7moFMo'}),
    Q('lore','Qui va crear la web oficial dels Rebentaos?','¿Quién creó la web oficial de los Rebentaos?',['Genís, aqui present, hola (estic explotat ajuda)','Norbert, el químic','Biel, el pilot','Odeifs, la cabra']),
    Q('history','En quin any van fer el primer directe de Twitch?','¿En qué año hicieron su primer directo de Twitch?',['2026','2025','2024','2023']),
    Q('members','Quin és el malnom d’en Gabriel?','¿Cuál es el apodo de Gabriel?',['Lil Gabro','Lil Norbi','El Manel','Cala Flys']),
    Q('lore','Qui és Odeifs?','¿Quién es Odeifs?',[['La cabra','La cabra'],['El CEO de Twitch','El CEO de Twitch'],['Un pilot de Fórmula 1','Un piloto de Fórmula 1'],['El ministre de Cultura','El ministro de Cultura']]),
    Q('lore','En quina sèrie apareix per primera vegada la Tortilla Manel?','¿En qué serie aparece por primera vez la Tortilla Manel?',[S(5),S(1),S(2),S(3)]),
    Q('lore','Quin ingredient portava la Tortilla Manel?','¿Qué ingrediente llevaba la Tortilla Manel?',[['Ous','Huevos'],['Xocolata','Chocolate'],['Gelat de vainilla','Helado de vainilla'],['Cereals amb llet','Cereales con leche']]),
    Q('lore','Què significa «zazza» dins del lore dels Rebentaos?','¿Qué significa «zazza» dentro del lore de los Rebentaos?',[['Fum','Humo'],['Foc','Fuego'],['Aigua','Agua'],['Soroll','Ruido']]),
    Q('lore','Qui va dissenyar la web dels Rebentaos Awards?','¿Quién diseñó la web de los Rebentaos Awards?',['Aqui el Genís, hola, estic explotat ajuda perfa.','Norbert, el científic','Pau, el protagonista','Gabriel, l’advocat']),
    Q('members','Quins Rebentaos porten ulleres habitualment?','¿Qué Rebentaos llevan gafas habitualmente?',[['Víctor i Martí','Víctor y Martí'],['Pau i Biel','Pau y Biel'],['Norbert i Gabriel','Norbert y Gabriel'],['Alfonso i Genís','Alfonso y Genís']]),
    Q('lore','Qui va dir per primera vegada «Tortilla Manel»?','¿Quién dijo por primera vez «Tortilla Manel»?',['Odeifs','Manel','Genís','Biel']),
    Q('history','Amb què van gravar Rebentaos 1?','¿Con qué grabaron Rebentaos 1?',[['Amb el mòbil','Con el móvil'],['Amb una càmera de cinema','Con una cámara de cine'],['Amb una GoPro','Con una GoPro'],['Amb una càmera VHS','Con una cámara VHS']]),
    Q('history','Amb quin dispositiu continuen gravant els vídeos actualment?','¿Con qué dispositivo siguen grabando los vídeos actualmente?',[['Amb el mòbil','Con el móvil'],['Amb una càmera professional de cinema','Con una cámara profesional de cine'],['Amb un dron','Con un dron'],['Amb una càmera VHS','Con una cámara VHS']])
  ];
  // Use full series names in answer choices, except where the answer is the destination itself.
  bank.forEach(q=>{q.answers=q.answers.map(a=>{const m=typeof a==='string'&&a.match(/^Rebentaos ([1-6])(?: [–—-] .*)?$/);return m?S(Number(m[1])):a;});});
  const shuffle = list => {
    const a = [...list];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };
  const makeRound = () => shuffle(bank).slice(0,10).map(q=>({q,options:shuffle(q.answers.map((_,i)=>i))}));
  const key='rebentaos-quiz-best-v1';
  let best=0;
  try { best=Math.max(0,Math.min(10,Number(localStorage.getItem(key))||0)); } catch {}
  let round=[],position=0,score=0,selected=null,phase='start',newRecord=false;
  const used=new Set();
  const labels={history:['Història','Historia'],members:['Integrants','Integrantes'],videos:['Vídeos i sèries','Vídeos y series'],visual:['Qui o què és?','¿Quién o qué es?'],lore:['Lore rebentao','Lore rebentao']};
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
  function resultPhrase(){
    if(score===10)return t('No sabem si felicitar-te o preocupar-nos.','No sabemos si felicitarte o preocuparnos.');
    if(score>=8)return t('Ja pots demanar la nacionalitat rebentao.','Ya puedes pedir la nacionalidad rebentao.');
    if(score>=5)return t('Aprovat pels pèls. No et flipis.','Aprobado por los pelos. No te flipes.');
    return t('Quina decepció. Torna a mirar les sèries.','Qué decepción. Vuelve a ver las series.');
  }
  const quizUrl='https://rebentaos.github.io/rebentaos/quiz.html';
  function shareMessage(){
    return t('He aconseguit '+score+'/10 al Quiz Rebentaos! '+rank()+'. Em pots superar?','¡He conseguido '+score+'/10 en el Quiz Rebentaos! '+rank()+'. ¿Puedes superarme?')+'\n'+quizUrl;
  }
  let cachedShareCard=null;
  function drawShareCard(){
    const canvas=el('canvas');
    canvas.width=1080;canvas.height=1080;
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error('Canvas unavailable');
    const gradient=ctx.createLinearGradient(0,0,1080,1080);
    gradient.addColorStop(0,'#350b17');gradient.addColorStop(.6,'#600d25');gradient.addColorStop(1,'#79263e');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,1080);
    ctx.strokeStyle='#c891a0';ctx.lineWidth=2;ctx.strokeRect(38,38,1004,1004);
    ctx.fillStyle='#edb8c5';ctx.fillRect(38,38,110,5);ctx.fillRect(932,1037,110,5);
    ctx.textAlign='center';ctx.textBaseline='middle';
    function line(text,y,size,color,weight=700,italic=false,max=880){
      ctx.font=(italic?'italic ':'')+weight+' '+size+'px Arial, sans-serif';
      while(ctx.measureText(text).width>max&&size>16){size--;ctx.font=(italic?'italic ':'')+weight+' '+size+'px Arial, sans-serif';}
      ctx.fillStyle=color;ctx.fillText(text,540,y);
    }
    function paragraph(text,y,size,color,maxWidth=790){
      ctx.font='600 '+size+'px Arial, sans-serif';
      const lines=[];let current='';
      for(const word of text.split(/\s+/)){const trial=current?current+' '+word:word;if(current&&ctx.measureText(trial).width>maxWidth){lines.push(current);current=word;}else current=trial;}
      if(current)lines.push(current);
      lines.forEach((v,i)=>line(v,y+(i-(lines.length-1)/2)*(size+14),size,color,600,false,maxWidth));
    }
    line('REBENTAOS.',114,63,'#f5f0e8',900,true);
    line(t('RESULTAT DEL QUIZ','RESULTADO DEL QUIZ'),197,29,'#e5b7c5',700);
    ctx.strokeStyle='#b7788a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(405,242);ctx.lineTo(675,242);ctx.stroke();
    line(score+'/10',393,220,'#f5f0e8',900,true,890);
    // Ten segments show exactly how many questions were answered correctly.
    for(let i=0;i<10;i++){ctx.fillStyle=i<score?'#f5f0e8':'#9b5367';ctx.fillRect(180+i*73,532,63,12);}
    line(rank(),642,63,'#f5f0e8',900,false,895);
    paragraph(resultPhrase(),744,42,'#edc9d2');
    ctx.strokeStyle='#b7788a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(120,855);ctx.lineTo(960,855);ctx.stroke();
    line(t('Em pots superar?','¿Puedes superarme?'),911,42,'#f5f0e8',800);
    line('rebentaos.github.io/rebentaos/quiz.html',971,30,'#edc9d2',600);
    const dataUrl=canvas.toDataURL('image/png');
    let file=null;
    try{
      const data=atob(dataUrl.split(',')[1]);
      const bytes=Uint8Array.from(data,c=>c.charCodeAt(0));
      file=new File([bytes],'rebentaos-quiz-'+score+'-de-10.png',{type:'image/png'});
    }catch{}
    return {dataUrl,file,filename:'rebentaos-quiz-'+score+'-de-10.png'};
  }
  function getShareCard(){
    const key=score+'-'+(es()?'es':'ca');
    if(cachedShareCard?.key===key)return cachedShareCard;
    try{cachedShareCard={key,...drawShareCard()};return cachedShareCard;}
    catch(error){console.warn('No s’ha pogut generar la imatge del quiz:',error);return null;}
  }
  function downloadImage(card){
    if(!card)return;
    const a=el('a');a.href=card.dataUrl;a.download=card.filename;
    document.body.append(a);a.click();a.remove();
  }
  function showShareFallback(card,manual=false){
    app.querySelector('.quiz-share-fallback')?.remove();
    const status=app.querySelector('.quiz-status');
    if(!status)return;
    status.textContent=card
      ? t('Adjunta la imatge a WhatsApp i enganxa el text com a peu de foto.','Adjunta la imagen en WhatsApp y pega el texto como pie de foto.')
      : t('No s’ha pogut crear la imatge. Pots compartir el resultat com a text.','No se ha podido crear la imagen. Puedes compartir el resultado como texto.');
    const panel=el('div','quiz-share-fallback');
    if(card){
      const image=el('img','quiz-share-preview');image.src=card.dataUrl;image.alt=t('Resultat del quiz: ','Resultado del quiz: ')+score+'/10. '+rank()+'. '+resultPhrase();image.width=1080;image.height=1080;panel.append(image);
    }
    const label=el('label','quiz-caption-label',t('Peu de foto per a WhatsApp','Pie de foto para WhatsApp'));
    label.htmlFor='quiz-caption';
    const caption=el('textarea','quiz-share-text');caption.id='quiz-caption';caption.readOnly=true;caption.value=shareMessage();caption.rows=4;
    panel.append(label,caption);
    const feedback=el('p','quiz-caption-feedback');feedback.setAttribute('role','status');
    async function copyCaption(){
      try{
        if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
        await navigator.clipboard.writeText(caption.value);
        feedback.textContent=t('Peu de foto copiat! Enganxa’l a la descripció de la imatge.','¡Pie de foto copiado! Pégalo en la descripción de la imagen.');
      }catch{
        caption.focus();caption.select();
        feedback.textContent=t('Text seleccionat. Copia’l manualment.','Texto seleccionado. Cópialo manualmente.');
      }
    }
    const actions=el('div','quiz-share-options');
    if(card)actions.append(action(t('Descarrega la imatge','Descargar la imagen'),()=>downloadImage(card)));
    actions.append(action(t('Copia el peu de foto','Copiar pie de foto'),copyCaption,true));
    panel.append(actions,feedback);status.after(panel);
    if(manual)panel.scrollIntoView?.({block:'nearest',behavior:'auto'});
  }
  async function share(){
    // The PNG was prepared when the result appeared, so native sharing is invoked
    // directly during the user's click (before any asynchronous work).
    const card=getShareCard();
    try{
      if(card?.file&&navigator.share&&navigator.canShare?.({files:[card.file]})){
        // Pass only the image and a single caption string. The target decides its presentation.
        await navigator.share({files:[card.file],text:shareMessage()});
        return;
      }
    }catch(error){if(error.name==='AbortError')return;}
    showShareFallback(card);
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
      getShareCard();
      wrapper.append(banner(t('Resultat final','Resultado final')));
      const c=el('div','quiz-content quiz-result');
      c.append(el('div','quiz-result-score',score+'/10'),el('h2','quiz-result-title',rank()),el('p','',resultPhrase()));
      if(newRecord)c.append(el('p','',t('Nou rècord personal!','¡Nuevo récord personal!')));
      c.append(record());
      const a=el('div','quiz-actions');a.append(action(t('Torna a jugar','Volver a jugar'),start),action(t('Comparteix el resultat','Compartir resultado'),share,true));c.append(a);
      const captionButton=el('button','quiz-secondary quiz-caption-button',t('Preparar foto amb peu de foto','Preparar foto con pie de foto'));captionButton.type='button';captionButton.addEventListener('click',()=>showShareFallback(getShareCard(),true));c.append(captionButton);
      const status=el('p','quiz-status');status.setAttribute('role','status');c.append(status);wrapper.append(c);
    }
    show(wrapper,moveFocus);
  }
  document.querySelector('#lang')?.addEventListener('change',()=>render());
  render();
})();



