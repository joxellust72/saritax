(() => {
  'use strict';
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const $ = (id) => document.getElementById(id);
  if (!ctx) {
    $('loadingMessage').textContent = 'Este navegador no pudo iniciar el lienzo. Prueba Chrome actualizado.';
    return;
  }

  const W = 960, H = 540, WORLD_W = 7500;
  const BUILD = 'NIVEL1-V16';
  document.documentElement.dataset.gameBuild = BUILD;
  document.documentElement.dataset.gameReady = 'loading';
  ctx.imageSmoothingEnabled = false;

  const assetFiles = {
    sarita: {
      idle: ['idle_01','idle_02','idle_03','idle_04','idle_05','idle_06'],
      walk: ['walk_01','walk_02','walk_03','walk_04','walk_05','walk_06','walk_07','walk_08'],
      run: ['run'], jump: ['run'], fall: ['fall'], land: ['land'],
      celebrate: ['celebrate'], blink: ['blink'], happy: ['celebrate'],
      surprise: ['surprise'], sad: ['sad'], angry: ['angry'], sleep: ['sleep']
    },
    sanson: {
      idle: ['sanson_idle_01','sanson_idle_02','sanson_idle_03','sanson_idle_04','sanson_idle_05','sanson_idle_06'],
      walk: ['sanson_walk_01','sanson_walk_02','sanson_walk_03','sanson_walk_04','sanson_walk_05','sanson_walk_06','sanson_walk_07','sanson_walk_08'],
      run: ['sanson_run_01','sanson_run_02','sanson_run_03','sanson_run_04','sanson_run_05','sanson_run_06','sanson_run_07','sanson_run_08'],
      jump: ['sanson_jump_01','sanson_jump_02','sanson_jump_03','sanson_jump_04'],
      fall: ['sanson_fall_01','sanson_fall_02','sanson_fall_03','sanson_fall_04'],
      land: ['sanson_land_01','sanson_land_02','sanson_land_03','sanson_land_04'],
      sniff: ['sanson_sniff_01','sanson_sniff_02','sanson_sniff_03','sanson_sniff_04'],
      happy: ['sanson_happy_01','sanson_happy_02','sanson_happy_03','sanson_happy_04'],
      sleep: ['sanson_sleep_01','sanson_sleep_02','sanson_sleep_03','sanson_sleep_04']
    }
  };
  const images = { sarita: {}, sanson: {}, enemies: {} };
  let assetCount = 0, loadedCount = 0, failedAssets = [];
  function updateLoading() {
    if (loadedCount >= assetCount) {
      $('loadingMessage').classList.add('hidden');
      document.documentElement.dataset.gameReady = 'true';
      $('introNext').disabled=false;$('introSkip').disabled=false;
      if (failedAssets.length) showDialogue('Algunos dibujos no cargaron: ' + failedAssets.join(', ') + '. El juego seguirá con los elementos disponibles.');
    }
  }
  function loadImage(folder, key, file) {
    assetCount++;
    const img = new Image();
    img.onload = () => { loadedCount++; updateLoading(); };
    img.onerror = () => { failedAssets.push(`${folder}/${file}.png`); loadedCount++; updateLoading(); };
    img.src = `assets/${folder}/${file}.png?v=${BUILD}`;
    images[folder][key] = img;
  }
  Object.entries(assetFiles.sarita).forEach(([state, frames]) => frames.forEach((f, i) => loadImage('sarita', `${state}_${i}`, f)));
  Object.entries(assetFiles.sanson).forEach(([state, frames]) => frames.forEach((f, i) => loadImage('sanson', `${state}_${i}`, f)));
  loadImage('enemies', 'guardian', 'gray-guardian');

  const backdrop = new Image();
  assetCount++;
  backdrop.onload = () => { loadedCount++; updateLoading(); };
  backdrop.onerror = () => { failedAssets.push('backgrounds/winter-panorama.png'); loadedCount++; updateLoading(); };
  backdrop.src = 'assets/backgrounds/winter-panorama.png?v=v12-panorama';
  window.setTimeout(() => {
    if (!$('loadingMessage').classList.contains('hidden')) {
      $('loadingMessage').classList.add('hidden');
      document.documentElement.dataset.gameReady = 'fallback';
      $('introNext').disabled=false;$('introSkip').disabled=false;
    }
  }, 8000);

  // Nivel ampliado: plataformas escalonadas, tramos de hielo, huecos y rutas alternativas.
  const platforms = [
    {x:0,y:430,w:760}, {x:820,y:390,w:175}, {x:1035,y:350,w:190,ice:true},
    {x:1280,y:430,w:330}, {x:1650,y:380,w:190}, {x:1895,y:330,w:210,ice:true},
    {x:2160,y:430,w:340}, {x:2540,y:390,w:185}, {x:2775,y:340,w:190,ice:true},
    {x:3015,y:430,w:280}, {x:3310,y:390,w:190,ice:true}, {x:3550,y:335,w:200},
    {x:3810,y:430,w:290}, {x:4125,y:380,w:185,ice:true}, {x:4360,y:325,w:210},
    {x:4630,y:430,w:320}, {x:4980,y:390,w:195,ice:true}, {x:5225,y:340,w:205},
    {x:5490,y:430,w:290}, {x:5805,y:385,w:185,ice:true}, {x:6040,y:330,w:205},
    {x:6305,y:430,w:310}, {x:6645,y:385,w:190,ice:true}, {x:6885,y:335,w:190},
    {x:7130,y:430,w:370}
  ];
  // Las estrellas están repartidas por todo el recorrido: cada una exige superar una sección.
  const stars = [
    {x:545,y:365,collected:false}, {x:1770,y:315,collected:false}, {x:2865,y:285,collected:false},
    {x:4455,y:270,collected:false}, {x:6135,y:275,collected:false}
  ];
  const loveNotes = [
    'Hola mi am- sarita estas estrellas te daran pistas de quien soy! muejeje',
    'Nos conocemos desde que teniamos 15! Desde que te conoci llevo armando mi plan malevolo mas grande.',
    'Soy el hombre que mas tiempo ha pasado viendo tus lunares.',
    'Siempre te hago repetir cuando dices cosas graciosas jeje',
    'Yo te amo, aunque sea malvado a veces, soy el hombre que mas te amara, aunque se que mil angeles podrian morir de amor por ti, ninguno sentira lo que yo por ti... ups me delate.'
  ];
  const present = {x:5605,y:414,revealed:false,collected:false};
  const scenery = {
    trees:[120,300,570,780,1040,1320,1570,1810,2070,2350,2590,2840,3100,3380,3620,3890,4140,4410,4670,4920,5180,5440,5700,5960,6220,6480,6740,7000,7280],
    bushes:[410,700,1460,1730,2280,2780,3180,3860,4300,4840,5340,5730,6420,7040],
    lamps:[250,1540,3070,4240,5480,6840,7310],
    gifts:[2170,2680,4380,5860,6980],
    crystals:[1480,2910,3920,5120,6420,7000],
    waterfalls:[{x:2500,top:300,h:190},{x:5050,top:300,h:175},{x:6800,top:285,h:195}]
  };
  const spikes = [
    {x:1460,y:430,w:92}, {x:2220,y:430,w:92}, {x:3860,y:430,w:100},
    {x:4700,y:430,w:112}, {x:6360,y:430,w:105}, {x:6940,y:335,w:62}
  ];

  // Hitboxes are deliberately smaller than the visible artwork for fair platforming.
  const player = {
    x:180,y:430,previousY:430,vx:0,vy:0,hitboxW:38,hitboxH:66,spriteW:88,spriteH:100,
    facing:1,lastDirection:1,iceDirection:1,grounded:true,state:'idle',stateTimer:0,frame:0,frameTimer:0,
    checkpoint:180,checkpointY:430,checkpointIndex:0,lives:3,invuln:0,onIce:false
  };
  const dog = {
    x:68,y:430,hitboxW:34,hitboxH:24,spriteW:76,spriteH:62,mode:'follow',facing:1,
    anim:0,frame:0,frameTimer:0,animState:'idle',isMoving:false,celebrateTimer:0,stunTimer:0,searchMessage:false
  };
  const checkpoints = [
    {x:320,spawnX:180,y:430,reached:true},
    {x:1350,spawnX:1360,y:430,reached:false},
    {x:3150,spawnX:3160,y:430,reached:false},
    {x:4020,spawnX:4030,y:430,reached:false},
    {x:4850,spawnX:4860,y:430,reached:false},
    {x:5620,spawnX:5630,y:430,reached:false},
    {x:6500,spawnX:6510,y:430,reached:false}
  ];
  // Guardianes gris oscuro: los exploradores patrullan y los bombarderos lanzan bolas de nieve.
  const enemies = [
    {x:1160,min:1090,max:1210,y:350,dir:1,speed:48,phase:0,alive:true,kind:'guard'},
    {x:1740,min:1680,max:1815,y:380,dir:-1,speed:34,phase:1,alive:true,kind:'thrower',shootTimer:1.2},
    {x:2640,min:2570,max:2695,y:390,dir:1,speed:55,phase:2,alive:true,kind:'guard'},
    {x:3450,min:3370,max:3490,y:390,dir:-1,speed:42,phase:3,alive:true,kind:'thrower',shootTimer:1.9},
    {x:3930,min:3850,max:4010,y:430,dir:1,speed:60,phase:4,alive:true,kind:'guard'},
    {x:5050,min:5000,max:5145,y:390,dir:-1,speed:48,phase:5,alive:true,kind:'thrower',shootTimer:1.5},
    {x:5380,min:5280,max:5410,y:340,dir:1,speed:52,phase:6,alive:true,kind:'guard'},
    {x:6120,min:6070,max:6200,y:330,dir:-1,speed:44,phase:7,alive:true,kind:'thrower',shootTimer:2.2},
    {x:6740,min:6680,max:6785,y:385,dir:1,speed:58,phase:8,alive:true,kind:'guard'},
    {x:6970,min:6900,max:7040,y:335,dir:-1,speed:50,phase:9,alive:true,kind:'guard'}
  ];
  const snowballs = [];

  let cameraX=0, score=0, paused=true, finished=false, starPopupOpen=false, gameStarted=false, debugHitboxes=false, checkpointToastTimer=0;
  let elapsed=0, interactTarget=null, dialogueTimer=0, runHeld=false;
  let axis=0, jumpQueued=false, touchRun=false, lastZoneName='El despertar', iceHintShown=false;
  const keys = new Set();
  const snowflakes = Array.from({length:125},(_,i)=>({x:(i*137)%W,y:(i*83)%H,s:1+(i%3),v:25+(i%7)*8,drift:Math.sin(i)*12}));
  const zoneInfo = [
    {x:0,name:'El despertar'}, {x:850,name:'El sendero helado'}, {x:2160,name:'El paso de los guardianes'},
    {x:3810,name:'El puente de cristal'}, {x:5490,name:'El valle de los deseos'}, {x:7130,name:'La cabaña'}
  ];

  function showDialogue(text, duration=4300) {
    $('dialogueText').textContent=text;
    $('dialogue').style.opacity='1';
    dialogueTimer=performance.now()+duration;
  }
  $('dialogueClose').addEventListener('click',()=>{$('dialogue').style.opacity='0';dialogueTimer=0;});

  // Opening: minimal character dialogue, then the player chooses to inspect the letter.
  let introStep = 0;
  function setIntroDialogue(text, speaker='Sarita') {
    $('introSpeaker').textContent = speaker;
    $('introDialogueText').textContent = text;
  }
  function startGame(){
    gameStarted=true;paused=false;$('introOverlay').hidden=true;
    $('dialogue').style.opacity='1';
    showDialogue('¡Vamos, Sarita! Sansón te acompaña. Encuentra las cinco estrellas y recupera los regalos. ♡',5200);
  }
  function openIntroLetter(){
    $('introLetterModal').hidden=false;
    $('letterHotspot').classList.add('read');
    $('letterHotspot').setAttribute('aria-label','Carta abierta');
  }
  $('introNext').addEventListener('click',()=>{
    if(introStep===0){
      introStep=1;
      setIntroDialogue('¡Sansón! Tú también estás aquí… Espera, hay una carta sobre esa mesa.');
      $('introNext').hidden=true;
      $('letterHotspot').hidden=false;
    }
  });
  $('letterHotspot').addEventListener('click',openIntroLetter);
  $('letterClose').addEventListener('click',()=>{$('introLetterModal').hidden=true;setIntroDialogue('Parece que la papita malvada quiere que la encontremos. ¿Vamos, Sansón?');});
  $('letterBegin').addEventListener('click',startGame);
  $('introSkip').addEventListener('click',startGame);
  setIntroDialogue('¿Eh…? ¿Dónde estoy? … ¡Sansón!');

  function showStarMessage(index) {
    $('starMessageNumber').textContent = `ESTRELLA ${index+1} DE 5`;
    $('starMessageText').textContent = loveNotes[index] || 'Hay tantas cosas bonitas en ti. ♡';
    $('starMessageOverlay').hidden = false;
    starPopupOpen = true;
    paused = true;
    $('pauseBtn').textContent='▶';
    $('pauseBtn').disabled = true;
  }
  function closeStarMessage() {
    $('starMessageOverlay').hidden = true;
    starPopupOpen = false;
    if (!finished) paused = false;
    $('pauseBtn').textContent=paused?'▶':'Ⅱ';
    $('pauseBtn').disabled = paused;
    if (score===5) showDialogue('¡Tenemos las cinco estrellas! La cabaña nos espera. ♡',4200);
    else showDialogue('¡Guarda esa estrellita en el corazón y sigamos! ♡',2200);
  }
  $('starContinue').addEventListener('click',closeStarMessage);

  function activeImage(folder,key) {
    const img=images[folder][key];
    return img && img.complete && img.naturalWidth ? img : null;
  }
  function drawSprite(folder,key,x,footY,width,height,flip=false,alpha=1) {
    const img=activeImage(folder,key);
    if(!img)return false;
    ctx.save(); ctx.globalAlpha=alpha; ctx.imageSmoothingEnabled=false;
    if(flip){ctx.translate(x,0);ctx.scale(-1,1);ctx.drawImage(img,-width/2,footY-height,width,height);}
    else ctx.drawImage(img,x-width/2,footY-height,width,height);
    ctx.restore(); return true;
  }
  function currentZone(){let z=zoneInfo[0];for(const item of zoneInfo)if(player.x>=item.x)z=item;return z;}
  function platformBelow(x,oldY,newY){
    let best=null;
    for(const p of platforms){
      const half=player.hitboxW/2;
      if(x+half>p.x && x-half<p.x+p.w && oldY<=p.y+3 && newY>=p.y){
        if(!best||p.y<best.y)best=p;
      }
    }
    return best;
  }
  function surfaceAt(x,footY,tolerance=9){
    return platforms.find(p=>x>p.x-8&&x<p.x+p.w+8&&Math.abs(footY-p.y)<=tolerance) || null;
  }
  function supportYAt(x){let best=430;for(const p of platforms)if(x>=p.x&&x<=p.x+p.w)best=Math.min(best,p.y);return best;}
  function bodyRect(entity){
    return {left:entity.x-entity.hitboxW/2,right:entity.x+entity.hitboxW/2,top:entity.y-entity.hitboxH,bottom:entity.y};
  }
  function rectsOverlap(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;}

  function resetPlayer(fromFall=false){
    if(fromFall) player.lives--;
    player.x=player.checkpoint;
    const support=platforms.find(p=>player.x>=p.x-4&&player.x<=p.x+p.w+4);
    player.y=player.checkpointY ?? (support?support.y:430); player.previousY=player.y; player.vx=0; player.vy=0;
    player.grounded=true; player.onIce=!!support?.ice; player.state='sad'; player.stateTimer=.85; player.invuln=1400;
    dog.x=Math.max(24,player.x-player.facing*94);dog.y=player.y;dog.mode='follow';dog.stunTimer=0;dog.frame=0;dog.frameTimer=0;
    if(player.lives<=0){
      player.lives=3; player.x=180; player.y=430; player.checkpoint=180; player.checkpointY=430; player.checkpointIndex=0;
      checkpoints.forEach((cp,i)=>cp.reached=i===0);dog.x=68;dog.y=430;dog.mode='follow';dog.stunTimer=0;
      score=0; stars.forEach(s=>s.collected=false); present.collected=false; present.revealed=false;snowballs.length=0;
      $('starCount').textContent='0 / 5'; $('objective').textContent='Encuentra las 5 estrellas';
      enemies.forEach(e=>{e.alive=true;if(e.kind==='thrower')e.shootTimer=1.4;});snowballs.length=0;
      showDialogue('¡Tomemos aire y volvamos a intentarlo! Las estrellas nos esperan. ♡');
    } else showDialogue(fromFall?'¡Uy! Sarita vuelve al último lugar seguro. Sansón está contigo. ♡':'¡Cuidado! Ese pequeñín te sorprendió.');
    $('lives').textContent=String(player.lives);
  }
  function hurtPlayer(sourceX){
    if(player.invuln>0)return;
    player.lives--; $('lives').textContent=String(player.lives);
    player.invuln=1650; player.vx=player.x<sourceX?-245:245; player.vy=-285;
    player.state='sad'; player.stateTimer=.75; player.grounded=false;
    showDialogue('¡Ay! Esos pequeñines no quieren compartir el camino. ¡Esquívalos o salta sobre ellos!');
    if(player.lives<=0){
      player.lives=3; $('lives').textContent='3';
      player.x=player.checkpoint; player.y=supportYAt(player.checkpoint); player.vx=0; player.vy=0;
      player.grounded=true; player.invuln=1800;
      showDialogue('Sansón está contigo. Volvamos al último punto seguro. ♡');
    }
  }

  // Background: illustrated pixel-art panorama plus foreground decorations.
  function drawMountain(x,y,w,h,color,parallax){const sx=x-cameraX*parallax;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(sx-w/2,y);ctx.lineTo(sx,y-h);ctx.lineTo(sx+w/2,y);ctx.closePath();ctx.fill();ctx.fillStyle='#f7f4ff';ctx.beginPath();ctx.moveTo(sx-w*.19,y-h*.62);ctx.lineTo(sx,y-h);ctx.lineTo(sx+w*.19,y-h*.62);ctx.lineTo(sx+w*.09,y-h*.69);ctx.lineTo(sx,y-h*.53);ctx.lineTo(sx-w*.08,y-h*.69);ctx.closePath();ctx.fill();}
  function drawPine(wx,baseY,scale=1,decorated=false){const x=Math.round(wx-cameraX);if(x<-100||x>W+100)return;const s=scale;ctx.fillStyle='#6f4e55';ctx.fillRect(x-5*s,baseY-22*s,10*s,24*s);ctx.fillStyle='#315e68';for(let i=0;i<3;i++){const yy=baseY-(45+i*27)*s;ctx.beginPath();ctx.moveTo(x,yy-47*s);ctx.lineTo(x-32*s,yy+18*s);ctx.lineTo(x+32*s,yy+18*s);ctx.closePath();ctx.fill();ctx.fillStyle='#e9f2fa';ctx.fillRect(x-22*s,yy+9*s,44*s,5*s);ctx.fillStyle='#315e68';}ctx.fillStyle='#eef5fb';ctx.fillRect(x-19*s,baseY-103*s,38*s,4*s);if(decorated){const bulbs=['#f1b0ca','#f9d27b','#df778f','#bde6e5'];for(let i=0;i<4;i++){ctx.fillStyle=bulbs[i];ctx.fillRect(x+(-14+i*8)*s,baseY-(81-i*10)*s,6*s,6*s);}}}
  function drawCabin(wx,baseY,scale=1){
    const x=wx-cameraX,s=scale;if(x<-230||x>W+230)return;
    // Warm timber walls and snow-capped roof.
    ctx.fillStyle='#684653';ctx.fillRect(x-70*s,baseY-96*s,140*s,97*s);
    ctx.fillStyle='#8f5d68';ctx.fillRect(x-76*s,baseY-99*s,152*s,8*s);
    for(let yy=baseY-82*s;yy<baseY-8*s;yy+=18*s){ctx.fillStyle='#a96e72';ctx.fillRect(x-67*s,yy,134*s,3*s);ctx.fillStyle='#583c50';ctx.fillRect(x-61*s,yy+8*s,4*s,3*s);ctx.fillRect(x+56*s,yy+8*s,4*s,3*s);}
    // Chimney, roof and thick snow layer.
    ctx.fillStyle='#754d5b';ctx.fillRect(x+42*s,baseY-174*s,22*s,50*s);ctx.fillStyle='#b8797d';ctx.fillRect(x+38*s,baseY-177*s,30*s,7*s);
    ctx.fillStyle='#50394f';ctx.beginPath();ctx.moveTo(x-88*s,baseY-91*s);ctx.lineTo(x,baseY-164*s);ctx.lineTo(x+88*s,baseY-91*s);ctx.closePath();ctx.fill();
    ctx.fillStyle='#f7f2f8';ctx.beginPath();ctx.moveTo(x-96*s,baseY-96*s);ctx.lineTo(x,baseY-174*s);ctx.lineTo(x+96*s,baseY-96*s);ctx.lineTo(x+78*s,baseY-101*s);ctx.lineTo(x,baseY-159*s);ctx.lineTo(x-79*s,baseY-101*s);ctx.closePath();ctx.fill();
    // Glowing windows with crossbars.
    for(const wx2 of [-48,30]){ctx.fillStyle='#51394e';ctx.fillRect(x+wx2*s,baseY-73*s,25*s,30*s);ctx.fillStyle='#f5c777';ctx.fillRect(x+(wx2+3)*s,baseY-70*s,19*s,24*s);ctx.fillStyle='#fff0bd';ctx.fillRect(x+(wx2+6)*s,baseY-67*s,6*s,7*s);ctx.fillRect(x+(wx2+14)*s,baseY-67*s,5*s,7*s);ctx.fillStyle='#a45e72';ctx.fillRect(x+(wx2+11)*s,baseY-70*s,3*s,24*s);ctx.fillRect(x+(wx2+3)*s,baseY-58*s,19*s,3*s);}
    // Door, golden handle, wreath and snowy step.
    ctx.fillStyle='#493449';ctx.fillRect(x-11*s,baseY-58*s,22*s,58*s);ctx.fillStyle='#9d6571';ctx.fillRect(x-8*s,baseY-55*s,16*s,54*s);ctx.fillStyle='#f4d18a';ctx.fillRect(x+5*s,baseY-29*s,3*s,4*s);
    ctx.strokeStyle='#4d805e';ctx.lineWidth=4*s;ctx.beginPath();ctx.arc(x,baseY-44*s,7*s,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#d95b79';ctx.fillRect(x-2*s,baseY-54*s,5*s,5*s);ctx.fillStyle='#f3c35d';ctx.fillRect(x-1*s,baseY-43*s,3*s,3*s);
    ctx.fillStyle='#a47782';ctx.fillRect(x-22*s,baseY-5*s,44*s,6*s);ctx.fillStyle='#f7f2f8';ctx.fillRect(x-25*s,baseY-8*s,50*s,5*s);
    // Christmas garland and warm fairy lights under the eaves.
    ctx.strokeStyle='#47745d';ctx.lineWidth=4*s;ctx.beginPath();ctx.moveTo(x-69*s,baseY-101*s);ctx.quadraticCurveTo(x,baseY-84*s,x+69*s,baseY-101*s);ctx.stroke();
    const bulbs=['#f5c66f','#e99bb8','#d8e9ff','#f5c66f'];for(let k=0;k<7;k++){ctx.fillStyle=bulbs[k%4];ctx.fillRect(x+(-55+k*18)*s,baseY-(98+(k%2)*4)*s,5*s,6*s);}
    ctx.fillStyle='#d95f84';ctx.fillRect(x-5*s,baseY-132*s,10*s,7*s);ctx.fillRect(x-2*s,baseY-138*s,4*s,7*s);
  }
  function drawSign(wx,baseY,text){const x=wx-cameraX;if(x<-100||x>W+100)return;ctx.fillStyle='#694653';ctx.fillRect(x-4,baseY-66,8,67);ctx.fillStyle='#b47d68';ctx.fillRect(x-48,baseY-91,96,34);ctx.strokeStyle='#654552';ctx.lineWidth=3;ctx.strokeRect(x-48,baseY-91,96,34);ctx.fillStyle='#fff2e8';ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillText(text,x,baseY-70);}
  function drawLamp(wx,baseY){const x=wx-cameraX;if(x<-50||x>W+50)return;ctx.fillStyle='#624453';ctx.fillRect(x-3,baseY-95,6,95);ctx.fillRect(x-11,baseY-98,22,5);ctx.fillStyle='#ffe4a3';ctx.fillRect(x-9,baseY-91,18,28);ctx.fillStyle='#fff2c0';ctx.fillRect(x-5,baseY-87,10,20);ctx.fillStyle='#ffe8a7';ctx.globalAlpha=.2+Math.sin(elapsed*2+wx)*.07;ctx.beginPath();ctx.arc(x,baseY-77,27,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
  function drawGift(wx,baseY,scale=1){const x=wx-cameraX,s=scale;if(x<-40||x>W+40)return;ctx.fillStyle='#c94f69';ctx.fillRect(x-17*s,baseY-25*s,34*s,25*s);ctx.fillStyle='#f5a9c4';ctx.fillRect(x-3*s,baseY-25*s,6*s,25*s);ctx.fillRect(x-20*s,baseY-29*s,40*s,6*s);ctx.fillRect(x-8*s,baseY-36*s,7*s,8*s);ctx.fillRect(x+1*s,baseY-36*s,7*s,8*s);}
  function drawBush(wx,baseY){const x=wx-cameraX;if(x<-80||x>W+80)return;ctx.fillStyle='#527d72';ctx.fillRect(x-25,baseY-17,50,17);ctx.fillRect(x-17,baseY-25,34,8);ctx.fillStyle='#eff5fb';ctx.fillRect(x-25,baseY-20,50,5);ctx.fillStyle='#df9ab6';ctx.fillRect(x-7,baseY-15,5,5);ctx.fillRect(x+10,baseY-18,5,5);}
  function drawCrystal(wx,baseY,scale=1){const x=Math.round(wx-cameraX),s=scale;if(x<-80||x>W+80)return;ctx.fillStyle='#5aaec8';ctx.beginPath();ctx.moveTo(x,baseY-54*s);ctx.lineTo(x+15*s,baseY-23*s);ctx.lineTo(x+10*s,baseY);ctx.lineTo(x-10*s,baseY);ctx.lineTo(x-15*s,baseY-23*s);ctx.closePath();ctx.fill();ctx.fillStyle='#b9f4ff';ctx.beginPath();ctx.moveTo(x,baseY-54*s);ctx.lineTo(x+5*s,baseY-22*s);ctx.lineTo(x,baseY-8*s);ctx.lineTo(x-5*s,baseY-22*s);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(x-2*s,baseY-43*s,3*s,18*s);}
  function drawWaterfall(wx,topY,height){const x=Math.round(wx-cameraX);if(x<-90||x>W+90)return;ctx.fillStyle='#315a85';ctx.fillRect(x,topY,42,height);ctx.fillStyle='#67c8e8';ctx.fillRect(x+4,topY,8,height);ctx.fillRect(x+18,topY,9,height);ctx.fillStyle='#c9f7ff';ctx.fillRect(x+8,topY,4,height);ctx.fillRect(x+29,topY+8,4,Math.max(0,height-8));ctx.fillStyle='#9be8f5';for(let y=topY+18;y<topY+height;y+=28)ctx.fillRect(x+13+(y%3)*4,y,15,4);ctx.fillStyle='#d7faff';ctx.fillRect(x-6,topY-4,55,5);}
  function drawStringLights(wx1,wx2,y){const x1=wx1-cameraX,x2=wx2-cameraX;if(x2<-50||x1>W+50)return;ctx.strokeStyle='#654a60';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x1,y);ctx.quadraticCurveTo((x1+x2)/2,y+21,x2,y);ctx.stroke();const colors=['#ffcf79','#f6a5c4','#fff3c2','#9fe4df'];for(let i=0;i<=8;i++){const t=i/8,x=x1+(x2-x1)*t,yy=y+Math.sin(t*Math.PI)*21;ctx.fillStyle=colors[i%4];ctx.fillRect(Math.round(x)-3,Math.round(yy),6,6);}}
  function drawBackground(){
    ctx.fillStyle='#9b9bd0';ctx.fillRect(0,0,W,H);
    if(backdrop.complete&&backdrop.naturalWidth){
      const tileW=1620,offset=(cameraX*.22)%tileW,start=-tileW-offset;
      for(let i=0;i<4;i++){
        const dx=start+i*tileW;ctx.save();
        if(i%2){ctx.translate(dx+tileW,0);ctx.scale(-1,1);ctx.drawImage(backdrop,0,0,tileW,H);}
        else ctx.drawImage(backdrop,dx,0,tileW,H);
        ctx.restore();
      }
    } else {
      const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#8987c7');g.addColorStop(.55,'#c6b3dd');g.addColorStop(1,'#ead8ed');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      for(let i=0;i<12;i++)drawMountain(i*230-100,350,260,120+(i%3)*35,['#8494bd','#8998be','#9aa8ca'][i%3],.14);
      for(let i=0;i<17;i++)drawMountain(i*170-40,390,190,75+(i%4)*20,'#a1accb',.28);
    }
    // A little moon-glow and distant sparkles reinforce the winter-night mood.
    ctx.globalAlpha=.72;ctx.fillStyle='#fff0c2';ctx.beginPath();ctx.arc(790-cameraX*.08,85,24,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    for(let i=0;i<44;i++){const x=((i*173-cameraX*.14)%1060+1060)%1060,y=23+(i*67)%235;ctx.fillStyle=i%4===0?'#fff0ca':'#fff8ff';ctx.fillRect(x,y,i%6===0?3:2,i%6===0?3:2);}
    scenery.trees.forEach((x,i)=>drawPine(x,430,.60+(i%3)*.10,i%5===1));
    scenery.bushes.forEach(drawBush);scenery.lamps.forEach(x=>drawLamp(x,430));
    drawStringLights(1450,1790,285);drawStringLights(3000,3370,286);drawStringLights(4110,4460,255);drawStringLights(5550,5950,265);drawStringLights(6760,7130,260);
    scenery.waterfalls.forEach(w=>drawWaterfall(w.x,w.top,w.h));
    scenery.crystals.forEach((x,i)=>drawCrystal(x,430,.75+(i%2)*.25));
    drawSign(1030,430,'HIELO');drawSign(2085,430,'GUARDIANES');drawSign(3890,430,'PUENTE');drawSign(155,430,'BOSQUE ♡');drawSign(5660,430,'VALLE');
    drawCabin(7260,430,1.18);drawPine(7410,430,1.05,true);
    const bx=3220-cameraX;
    if(bx>-220&&bx<W+220){ctx.fillStyle='#77515b';ctx.fillRect(bx-210,392,420,10);for(let x=-190;x<=190;x+=38){ctx.fillRect(bx+x,385,6,45);ctx.fillStyle='#d2a18c';ctx.fillRect(bx+x-3,380,12,6);ctx.fillStyle='#77515b';}ctx.strokeStyle='#76545d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(bx-210,381);ctx.quadraticCurveTo(bx,350,bx+210,381);ctx.stroke();}
    scenery.gifts.forEach((x,i)=>drawGift(x,430,i===1?1.15:.85));
  }

  function drawTerrain(){
    ctx.fillStyle='#625479';ctx.fillRect(0,430,W,110);
    const gaps=[];
    for(let i=0;i<platforms.length-1;i++){const end=platforms[i].x+platforms[i].w;const next=platforms[i+1].x;if(next>end)gaps.push([end,next]);}
    gaps.forEach(([a,b])=>{const x=a-cameraX;ctx.fillStyle='#395d7b';ctx.fillRect(x,430,b-a,110);ctx.fillStyle='#85cfe1';for(let j=0;j<5;j++)ctx.fillRect(x+((j*37)%Math.max(1,b-a)),450+j*16,24,3);});
    platforms.forEach(p=>{
      const x=Math.round(p.x-cameraX);if(x+p.w<0||x>W)return;
      ctx.fillStyle='#594463';ctx.fillRect(x,p.y,p.w,110);
      ctx.fillStyle='#806481';for(let px=0;px<p.w;px+=26){ctx.fillRect(x+px,p.y+20,22,17);ctx.fillRect(x+px+8,p.y+48,16,15);}
      if(p.ice){
        ctx.fillStyle='#66c9e7';ctx.fillRect(x,p.y-8,p.w,12);ctx.fillStyle='#d8fbff';
        for(let px=6;px<p.w-12;px+=34){ctx.fillRect(x+px,p.y-10,20,3);ctx.fillRect(x+px+11,p.y-7,11,2);}
        ctx.fillStyle='#b8eff7';for(let px=18;px<p.w-14;px+=56){ctx.beginPath();ctx.moveTo(x+px,p.y+3);ctx.lineTo(x+px+9,p.y+3);ctx.lineTo(x+px+4,p.y+20);ctx.closePath();ctx.fill();}
        ctx.fillStyle='#fff';ctx.fillRect(x+5,p.y-13,Math.max(0,p.w-10),3);
        ctx.fillStyle='#71d5ec';for(let px=24;px<p.w-30;px+=66){ctx.fillRect(x+px,p.y-4,17,3);ctx.fillRect(x+px+8,p.y-1,9,3);}
      } else {ctx.fillStyle='#edf4fb';ctx.fillRect(x-1,p.y-7,p.w+2,10);ctx.fillStyle='#fff';for(let px=8;px<p.w;px+=43)ctx.fillRect(x+px,p.y-10,19,4);}
    });
    // Parches de pinchos: se pueden superar saltando, y quitan una vida al tocarlos.
    spikes.forEach(h=>{const x=Math.round(h.x-cameraX);if(x+h.w<0||x>W)return;const count=Math.max(2,Math.floor(h.w/18));for(let i=0;i<count;i++){const sx=x+i*(h.w/count);ctx.fillStyle='#8ccbdc';ctx.beginPath();ctx.moveTo(sx,h.y);ctx.lineTo(sx+9,h.y-23);ctx.lineTo(sx+18,h.y);ctx.closePath();ctx.fill();ctx.fillStyle='#f4fcff';ctx.fillRect(sx+7,h.y-18,3,9);}});
    ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillStyle='#f1fbff';
    [[1115,'¡DESLIZA!'],[2815,'HIELO'],[5020,'¡DESLIZA!'],[5840,'HIELO']].forEach(([wx,t])=>{const sx=wx-cameraX;if(sx>-90&&sx<W+90){const p=platforms.find(p=>wx>=p.x&&wx<=p.x+p.w);ctx.fillText(t,sx,(p?p.y:350)-19);}});
  }
  function drawCheckpoints(){
    checkpoints.forEach((cp,i)=>{
      const x=Math.round(cp.x-cameraX),base=cp.y;
      if(x<-60||x>W+60)return;
      const reached=cp.reached;
      if(reached){ctx.save();ctx.globalAlpha=.22+.12*Math.sin(elapsed*4+i);ctx.fillStyle='#ffe48a';ctx.beginPath();ctx.ellipse(x,base-5,30,42,0,0,Math.PI*2);ctx.fill();ctx.restore();}
      ctx.fillStyle='#654454';ctx.fillRect(x-2,base-76,5,76);
      ctx.fillStyle=reached?'#f4c66c':'#b6a2bd';ctx.fillRect(x-5,base-80,11,6);
      ctx.fillStyle=reached?'#d94f79':'#82728e';ctx.beginPath();ctx.moveTo(x+3,base-73);ctx.lineTo(x+42,base-65);ctx.lineTo(x+3,base-51);ctx.closePath();ctx.fill();
      ctx.fillStyle='#fff1f6';ctx.fillRect(x+8,base-66,23,3);ctx.fillRect(x+8,base-60,15,3);
      if(reached){ctx.fillStyle='#ffe49b';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText(i===0?'INICIO':'GUARDADO',x,base-88);}
      else if(Math.abs(player.x-cp.x)<170){ctx.fillStyle='#fff7ff';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText('CHECKPOINT',x,base-88);}
    });
  }
  function updateCheckpoints(){
    if(!player.grounded)return;
    for(let i=1;i<checkpoints.length;i++){
      const cp=checkpoints[i];
      if(cp.reached||player.x<cp.x||player.x>cp.x+185)continue;
      const surface=surfaceAt(player.x,player.y,10);
      if(!surface||surface.ice||spikes.some(h=>player.x+player.hitboxW/2>h.x&&player.x-player.hitboxW/2<h.x+h.w))continue;
      cp.reached=true;cp.y=surface.y;player.checkpoint=Math.min(cp.spawnX,surface.x+surface.w-42);player.checkpointY=surface.y;player.checkpointIndex=i;
      checkpointToastTimer=3.2;
      $('checkpointToast').textContent='⚑ ¡Checkpoint activado! Progreso guardado ♡';
      $('checkpointToast').classList.add('show');
      showDialogue('¡Punto seguro guardado! Si algo sale mal, Sansón y tú volverán aquí. ♡',3200);
      break;
    }
  }

  function drawCollectibles(){
    stars.forEach((s,i)=>{if(s.collected)return;const x=s.x-cameraX,y=s.y+Math.sin(elapsed*3+i)*5;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(elapsed*2+i)*.08);ctx.shadowColor='#fff0a8';ctx.shadowBlur=12;ctx.fillStyle='#a65a32';ctx.beginPath();for(let k=0;k<10;k++){const r=k%2?8:19,a=-Math.PI/2+k*Math.PI/5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.fillStyle='#ffdd62';ctx.beginPath();for(let k=0;k<10;k++){const r=k%2?6:15,a=-Math.PI/2+k*Math.PI/5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.fillStyle='#fff4b8';ctx.fillRect(-3,-10,4,5);ctx.restore();});
    if(present.revealed&&!present.collected)drawGift(present.x,present.y+10,1.05);
  }
  function drawSnow(dt){ctx.fillStyle='#fff';snowflakes.forEach(f=>{f.y+=f.v*dt;f.x+=Math.sin(elapsed+f.drift)*dt*9;if(f.y>H+5){f.y=-5;f.x=(f.x+173)%W;}ctx.fillRect(f.x,f.y,f.s,f.s);});}
  function drawPlayer(){
    const p=player;let key;
    if(p.state==='idle')key=`idle_${Math.floor(p.frame)%6}`;
    else if(p.state==='walk')key=`walk_${Math.floor(p.frame)%8}`;
    else if(p.state==='blink')key='blink_0';
    else if(p.state==='happy'||p.state==='celebrate')key='celebrate_0';
    else if(p.state==='jump')key='run_0';
    else key=`${p.state}_0`;
    const w=p.spriteW,h=p.spriteH;const flicker=p.invuln>0&&Math.floor(elapsed*14)%2===0?.48:1;
    const bob=(p.state==='idle'?Math.sin(elapsed*3)*2:0)+(p.state==='walk'?Math.sin(elapsed*16)*1.5:0);
    ctx.fillStyle='#453b5945';ctx.beginPath();ctx.ellipse(p.x-cameraX,p.y-1,26+(p.vy<0?5:0),6,0,0,Math.PI*2);ctx.fill();
    drawSprite('sarita',key,p.x-cameraX,p.y-h*.02+bob,w,h,p.facing<0,flicker);
  }
  function drawDog(){
    const y=dog.y, moving=dog.isMoving;
    const state=dog.mode==='sleep'?'sleep':dog.mode==='search'?'sniff':dog.mode==='happy'?'happy':
      (moving?(Math.abs(player.vx)>225?'run':'walk'):'idle');
    dog.animState=state;
    const key=`${state}_${dog.frame}`;
    const bob=dog.mode==='sleep'?Math.sin(elapsed*2)*1.2:moving?Math.abs(Math.sin(dog.anim*12))*2.6:Math.sin(dog.anim*3)*1.2;
    const tilt=moving?Math.sin(dog.anim*12)*.035:Math.sin(dog.anim*2)*.008;
    const w=dog.spriteW,h=dog.spriteH;
    ctx.save();ctx.translate(dog.x-cameraX,y-h*.02+bob);ctx.rotate(tilt);ctx.scale(dog.facing<0?-1:1,1);ctx.imageSmoothingEnabled=false;
    const img=activeImage('sanson',key) || activeImage('sanson','idle_0');
    if(img)ctx.drawImage(img,-w/2,-h,w,h);
    ctx.restore();
    if(moving&&Math.floor(dog.anim*13)%2===0){ctx.fillStyle='#f8d9e7';ctx.fillRect(dog.x-cameraX-dog.facing*29,y-9,3,3);ctx.fillRect(dog.x-cameraX-dog.facing*34,y-5,2,2);}
    if(dog.celebrateTimer>0||dog.mode==='happy'){ctx.fillStyle='#f6a6c4';ctx.font='18px sans-serif';ctx.fillText('♥',dog.x-cameraX+25,y-52);}
    if(dog.mode==='search'){ctx.fillStyle='#fff2a9';ctx.font='bold 18px monospace';ctx.fillText('?',dog.x-cameraX+25,y-52);}
    if(dog.mode==='sleep'){ctx.fillStyle='#bda5dc';ctx.font='bold 16px monospace';ctx.fillText('Zz',dog.x-cameraX+24,y-50);}
    if(dog.mode==='surprised'){ctx.fillStyle='#fff1c2';ctx.font='bold 17px monospace';ctx.fillText('!!',dog.x-cameraX+24,y-50);}
  }
  // Guardianes Chikawa gris oscuro, con armas de juguete y bombarderos de nieve.
  function drawEnemy(e){
    if(!e.alive)return;const x=Math.round(e.x-cameraX),y=e.y+Math.sin(elapsed*7+e.phase)*1.8;if(x<-90||x>W+90)return;
    ctx.fillStyle='#453b5945';ctx.beginPath();ctx.ellipse(x,y-1,e.kind==='thrower'?22:24,5,0,0,Math.PI*2);ctx.fill();
    if(e.kind==='guard'){
      const img=activeImage('enemies','guardian');
      if(img){ctx.save();ctx.translate(x,y-1);ctx.scale(e.dir<0?-1:1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(img,-39,-81,78,81);ctx.restore();}
      else drawGrayChikawa(x,y,e.dir,'guard');
    } else drawGrayChikawa(x,y,e.dir,'thrower');
  }
  function drawGrayChikawa(x,y,dir,kind){
    ctx.save();ctx.translate(x,y);ctx.scale(dir<0?-1:1,1);
    // charcoal-gray hood, cream face, burgundy scarf and tiny boots, all on a pixel grid.
    ctx.fillStyle='#262633';ctx.fillRect(-17,-44,34,42);ctx.fillRect(-14,-51,28,13);
    ctx.fillStyle='#555664';ctx.fillRect(-14,-42,28,38);ctx.fillRect(-12,-49,24,10);
    ctx.fillStyle='#d8d3dc';ctx.fillRect(-11,-38,22,24);ctx.fillStyle='#f0dfe8';ctx.fillRect(-8,-35,16,15);
    ctx.fillStyle='#22212e';ctx.fillRect(-7,-30,4,4);ctx.fillRect(4,-30,4,4);ctx.fillRect(-2,-24,5,3);
    ctx.fillStyle='#d985a5';ctx.fillRect(-13,-25,4,4);ctx.fillRect(10,-25,4,4);
    ctx.fillStyle='#692f50';ctx.fillRect(-15,-17,30,8);ctx.fillStyle='#a94770';ctx.fillRect(-3,-16,7,20);
    ctx.fillStyle='#292633';ctx.fillRect(-13,-3,9,6);ctx.fillRect(4,-3,9,6);
    if(kind==='thrower'){
      ctx.fillStyle='#d8e8f4';ctx.beginPath();ctx.arc(23,-21,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8ed6ea';ctx.fillRect(20,-25,4,4);ctx.fillStyle='#fff';ctx.fillRect(18,-27,3,3);
    } else {
      ctx.fillStyle='#76523c';ctx.fillRect(18,-47,4,36);ctx.fillStyle='#e6f0f4';ctx.fillRect(15,-54,10,8);ctx.fillStyle='#a87856';ctx.fillRect(15,-15,10,4);
    }
    // tiny Santa cap
    ctx.fillStyle='#762f52';ctx.fillRect(-15,-57,30,9);ctx.fillStyle='#b94b70';ctx.fillRect(-10,-64,22,9);ctx.fillStyle='#f6edf5';ctx.fillRect(-17,-58,34,5);ctx.fillRect(12,-68,7,7);
    ctx.restore();
  }
  function drawEnemies(){enemies.forEach(drawEnemy);}
  function drawSnowballs(){snowballs.forEach(b=>{const x=b.x-cameraX,y=b.y;ctx.save();ctx.shadowColor='#c5f5ff';ctx.shadowBlur=8;ctx.fillStyle='#78b9d7';ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f3fdff';ctx.beginPath();ctx.arc(x-3,y-3,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a8ddeb';ctx.fillRect(x+1,y+2,5,3);ctx.restore();});}
  function drawWorld(dt){ctx.clearRect(0,0,W,H);drawBackground();drawTerrain();drawCheckpoints();drawCollectibles();drawEnemies();drawSnowballs();drawDog();drawPlayer();if(debugHitboxes)drawHitboxes();drawSnow(dt);}

  function drawHitboxes(){
    const pr=bodyRect(player),dr=bodyRect(dog);
    ctx.save();ctx.lineWidth=2;ctx.setLineDash([5,3]);
    ctx.strokeStyle='#7df0ae';ctx.strokeRect(pr.left-cameraX,pr.top,player.hitboxW,player.hitboxH);
    ctx.strokeStyle='#ffd26f';ctx.strokeRect(dr.left-cameraX,dr.top,dog.hitboxW,dog.hitboxH);
    ctx.restore();
  }
  function updatePlayer(dt){
    const p=player;if(p.invuln>0)p.invuln-=dt*1000;
    const keyboardAxis=(keys.has('ArrowLeft')||keys.has('KeyA')?-1:0)+(keys.has('ArrowRight')||keys.has('KeyD')?1:0);
    const direction=axis!==0?axis:Math.max(-1,Math.min(1,keyboardAxis));
    const running=touchRun||keys.has('ShiftLeft')||keys.has('ShiftRight');
    const wasOnIce=p.onIce;const surface=p.grounded?surfaceAt(p.x,p.y):null;const onIce=!!surface?.ice;
    if(onIce&&!wasOnIce){p.iceDirection=p.lastDirection||p.facing||1;if(Math.abs(p.vx)<90)p.vx=p.iceDirection*220;}
    const emoteLocked=(p.state==='celebrate'||p.state==='happy'||p.state==='sad')&&p.stateTimer>0;
    if(onIce&&!emoteLocked){
      // Sobre el hielo siempre mantiene carrera en la última dirección; las flechas cambian el rumbo.
      if(direction!==0){p.iceDirection=direction;p.lastDirection=direction;p.facing=direction;}
      const iceTarget=p.iceDirection*(running?315:255);
      p.vx+=(iceTarget-p.vx)*Math.min(1,dt*(direction!==0?7.5:3.6));
      if(p.grounded)p.state='run';
    } else if(direction!==0&&!emoteLocked){
      p.lastDirection=direction;p.facing=direction;
      const maxSpeed=running?292:198;const accel=1650;
      p.vx+=direction*accel*dt;p.vx=Math.max(-maxSpeed,Math.min(maxSpeed,p.vx));
      if(p.grounded)p.state=running?'run':'walk';
    } else {
      p.vx*=Math.pow(p.grounded?.00075:.075,dt);if(Math.abs(p.vx)<8)p.vx=0;
      if(p.grounded&&p.state!=='celebrate'&&p.state!=='happy'&&p.state!=='sad')p.state='idle';
    }
    const oldY=p.y;p.previousY=oldY;p.x=Math.max(26,Math.min(WORLD_W-25,p.x+p.vx*dt));
    if(jumpQueued&&p.grounded){p.vy=-555;p.grounded=false;p.state='jump';p.stateTimer=0;}
    jumpQueued=false;
    p.vy+=1320*dt;const nextY=p.y+p.vy*dt;const landing=platformBelow(p.x,oldY,nextY);
    if(landing&&p.vy>=0){p.y=landing.y;p.vy=0;if(!p.grounded){p.state='land';p.stateTimer=.24;}p.grounded=true;p.onIce=!!landing.ice;if(landing.ice&&!wasOnIce){p.iceDirection=p.lastDirection||p.facing||1;if(Math.abs(p.vx)<90)p.vx=p.iceDirection*220;}}
    else{p.y=nextY;p.grounded=false;p.onIce=false;if(p.vy<0)p.state='jump';else if(p.vy>80)p.state='fall';}
    if(p.y>H+100)resetPlayer(true);
    if(p.state==='land'){p.stateTimer-=dt;if(p.stateTimer<=0)p.state=p.onIce?'run':'idle';}
    if(p.state==='celebrate'||p.state==='happy'||p.state==='sad'){p.stateTimer-=dt;if(p.stateTimer<=0)p.state=p.grounded?(p.onIce?'run':'idle'):'fall';}
    if(p.grounded&&(p.state==='walk'||p.state==='idle')){p.frameTimer+=dt;const rate=p.state==='walk'?.095:.22;if(p.frameTimer>=rate){p.frameTimer=0;p.frame++;}}
    else if(p.grounded&&p.state==='run'){p.frameTimer+=dt;if(p.frameTimer>.085){p.frameTimer=0;p.frame++;}}
    if(p.state==='jump'&&p.vy>0)p.state='fall';
    if(onIce&&!iceHintShown){iceHintShown=true;showDialogue('¡Hielo resbaladizo! Sarita correrá sola en la última dirección que moviste; puedes cambiar el rumbo con las flechas. ♡',4600);}
  }

  function updateDog(dt){
    dog.isMoving=false;
    if(dog.stunTimer>0){dog.stunTimer-=dt;if(dog.stunTimer<=0&&dog.mode==='surprised')dog.mode='follow';}
    if(dog.mode==='happy'&&dog.celebrateTimer<=0){dog.mode='follow';$('dogStatus').textContent='Siguiendo a Sarita';document.querySelectorAll('[data-dog]').forEach(b=>b.classList.toggle('selected',b.dataset.dog==='follow'));}
    const target=player.x-player.facing*96;
    if((dog.mode==='follow'||dog.mode==='come')&&dog.stunTimer<=0){
      const diff=target-dog.x;const playerMoving=Math.abs(player.vx)>42;
      const baseSpeed=dog.mode==='come'?350:Math.max(185,Math.min(285,Math.abs(player.vx)+55));
      dog.isMoving=Math.abs(diff)>12||playerMoving;
      if(Math.abs(diff)>12){dog.x+=Math.sign(diff)*Math.min(Math.abs(diff),baseSpeed*dt);dog.facing=diff<0?-1:1;}
    } else if(dog.mode==='search'){
      const diff=present.x-dog.x;
      if(Math.abs(player.x-present.x)<380&&Math.abs(diff)>dog.hitboxW/2+12){dog.isMoving=true;dog.x+=Math.sign(diff)*Math.min(Math.abs(diff),155*dt);dog.facing=diff<0?-1:1;}
      const dogBox=bodyRect(dog),giftBox={left:present.x-17,right:present.x+17,top:present.y-35,bottom:present.y+10};
      if(Math.abs(player.x-present.x)<380&&rectsOverlap(dogBox,giftBox)&&!present.revealed){present.revealed=true;showDialogue('¡Guau, guau! Sansón encontró un regalo escondido. ¡Buen chico! ♡');dog.mode='happy';dog.celebrateTimer=1.2;}
      else if(Math.abs(player.x-present.x)>=380&&!dog.searchMessage){showDialogue('Acércate a los arbustos del valle y vuelve a pedirle a Sansón que busque.');dog.searchMessage=true;}
    }
    dog.x=Math.max(25,Math.min(WORLD_W-25,dog.x));
    const targetY=supportYAt(dog.x);dog.y+=(targetY-dog.y)*Math.min(1,dt*8);
    dog.anim+=dt;if(dog.celebrateTimer>0)dog.celebrateTimer-=dt;
    const state=dog.mode==='sleep'?'sleep':dog.mode==='search'?'sniff':dog.mode==='happy'?'happy':dog.mode==='surprised'?'idle':
      (dog.isMoving?(Math.abs(player.vx)>225?'run':'walk'):'idle');
    if(state!==dog.animState){dog.animState=state;dog.frame=0;dog.frameTimer=0;}
    const frames=(assetFiles.sanson[state]||assetFiles.sanson.idle).length;
    const frameRate=state==='run'?.075:state==='walk'?.105:state==='idle'?.19:state==='sleep'?.24:.13;
    dog.frameTimer+=dt;
    if(dog.frameTimer>=frameRate){dog.frameTimer=0;dog.frame=(dog.frame+1)%frames;}
  }
  function updateEnemies(dt){
    enemies.forEach(e=>{
      if(!e.alive)return;
      e.x+=e.dir*e.speed*dt;if(e.x<e.min){e.x=e.min;e.dir=1;}if(e.x>e.max){e.x=e.max;e.dir=-1;}e.phase+=dt;
      if(e.kind==='thrower'){
        e.shootTimer-=dt;const dx=player.x-e.x;
        if(e.shootTimer<=0&&Math.abs(dx)<610&&Math.abs(dx)>145){
          const sx=e.x+Math.sign(dx)*23, sy=e.y-34, speed=285, t=Math.abs(dx)/speed, gravity=360;
          const targetY=player.y-48;const vy=Math.max(-210,Math.min(165,(targetY-sy-.5*gravity*t*t)/Math.max(.35,t)));
          snowballs.push({x:sx,y:sy,vx:Math.sign(dx)*speed,vy,r:10,alive:true});
          e.dir=dx<0?-1:1;e.shootTimer=2.0+(e.phase%0.9);
        }
      }
    });
    for(const b of snowballs){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=360*dt;if(b.x<0||b.x>WORLD_W||b.y>H+180||Math.abs(b.x-player.x)>950)b.alive=false;}
    for(let i=snowballs.length-1;i>=0;i--){const b=snowballs[i];if(!b.alive)snowballs.splice(i,1);}
  }
  function checkEnemyCollisions(){
    const pBox=bodyRect(player);
    if(player.invuln<=0){
      for(const e of enemies){
        if(!e.alive)continue;
        const eBox={left:e.x-23,right:e.x+23,top:e.y-56,bottom:e.y};
        if(!rectsOverlap(pBox,eBox))continue;
        if(player.vy>85&&player.previousY<=e.y-56+8){e.alive=false;player.vy=-350;player.grounded=false;player.state='jump';dog.celebrateTimer=.9;dog.mode='happy';showDialogue('¡Buen salto, Sarita! Ese guardián ya no estorba. Sansón está orgulloso. ♡',2500);}
        else hurtPlayer(e.x);
        break;
      }
    }
    for(let i=snowballs.length-1;i>=0;i--){
      const b=snowballs[i],box={left:b.x-b.r,right:b.x+b.r,top:b.y-b.r,bottom:b.y+b.r};
      if(rectsOverlap(pBox,box)){snowballs.splice(i,1);hurtPlayer(b.x);continue;}
      const dBox=bodyRect(dog);
      if(rectsOverlap(dBox,box)){
        snowballs.splice(i,1);dog.mode='surprised';dog.stunTimer=.55;dog.isMoving=false;
        showDialogue('¡Pobrecito Sansón! Se sacudió la nieve y ya está bien. ♡',1800);
      }
    }
    for(const h of spikes){
      const hazard={left:h.x,right:h.x+h.w,top:h.y-18,bottom:h.y+8};
      if(rectsOverlap(pBox,hazard)){hurtPlayer(h.x+h.w/2);break;}
    }
  }
  function collectStars(){
    for(let i=0;i<stars.length;i++){
      const s=stars[i];if(s.collected)continue;
      if(Math.hypot(player.x-s.x,player.y-48-s.y)<54){
        s.collected=true;score++;$('starCount').textContent=`${score} / 5`;player.state='celebrate';player.stateTimer=.9;dog.celebrateTimer=1.35;
        if(score===5)$('objective').textContent='¡Ve a la cabaña!';
        showStarMessage(i);break;
      }
    }
  }
  function updateInteract(){
    interactTarget=null;const candidates=[{x:165,label:'Cartel del bosque',action:'sign'},{x:present.x,label:'Regalo escondido',action:'present'},{x:3220,label:'Puente de cristal',action:'bridge'},{x:7285,label:'Puerta de la cabaña',action:'cabin'}];
    let best=Infinity;for(const c of candidates){const d=Math.abs(player.x-c.x);if(d<88&&d<best){best=d;interactTarget=c;}}
    $('interactHint').hidden=!interactTarget;
  }
  // Final cabin sequence: first enter the interior, then click the chest.
  function showFinish(){
    finished=true;paused=false;starPopupOpen=false;
    keys.clear();axis=0;touchRun=false;jumpQueued=false;
    player.vx=0;player.state='idle';player.stateTimer=0;
    $('pauseOverlay').hidden=true;
    $('pauseBtn').textContent='Ⅱ';$('pauseBtn').disabled=true;
    $('interactHint').hidden=true;$('dialogue').style.opacity='0';dialogueTimer=0;
    checkpointToastTimer=0;$('checkpointToast').classList.remove('show');
    $('treasureRoomOverlay').hidden=true;$('treasureDetailOverlay').hidden=true;$('bookReaderOverlay').hidden=true;
    $('skipConfirmOverlay').hidden=true;
    $('cabinInteriorOverlay').hidden=false;
    $('cabinChestButton').focus();
    revealGameFrame();
  }
  // Si el marco 16:9 no cabe en la ventana, lo centramos para que la escena se vea entera.
  function revealGameFrame(){
    const frame=$('cabinInteriorOverlay').closest('.game-frame');
    if(!frame||window.innerWidth<=650)return;
    const r=frame.getBoundingClientRect();
    if(r.bottom>window.innerHeight||r.top<0)frame.scrollIntoView({block:'center',behavior:'smooth'});
  }
  // Leaving the cabin must hand control back to the forest cleanly.
  function leaveCabin(){
    $('cabinInteriorOverlay').hidden=true;
    $('treasureRoomOverlay').hidden=true;$('treasureDetailOverlay').hidden=true;$('bookReaderOverlay').hidden=true;
    finished=false;paused=false;starPopupOpen=false;
    $('pauseBtn').disabled=false;$('pauseBtn').textContent='Ⅱ';
    keys.clear();axis=0;touchRun=false;jumpQueued=false;
    player.vx=0;player.state=player.grounded?'idle':'fall';
    showDialogue('La cabaña te espera cuando quieras volver. ♡');
  }
  function escapeAction(){
    if(!$('skipConfirmOverlay').hidden){closeSkipConfirm();return;}
    if(!$('bookReaderOverlay').hidden){$('bookReaderOverlay').hidden=true;return;}
    if(!$('treasureDetailOverlay').hidden){$('treasureDetailOverlay').hidden=true;return;}
    if(!$('treasureRoomOverlay').hidden){$('treasureRoomOverlay').hidden=true;$('cabinInteriorOverlay').hidden=false;return;}
    if(!$('cabinInteriorOverlay').hidden){leaveCabin();return;}
    togglePause();
  }

  // Atajo de nivel: marca las cinco estrellas y deja a Sarita dentro de la cabaña.
  let skipConfirmResume=false;
  function openSkipConfirm(){
    $('skipConfirmOverlay').hidden=false;
    skipConfirmResume=!paused&&!starPopupOpen&&!finished;
    if(skipConfirmResume){paused=true;axis=0;touchRun=false;keys.clear();}
    $('skipConfirmYes').focus();
  }
  function closeSkipConfirm(){
    $('skipConfirmOverlay').hidden=true;
    if(skipConfirmResume&&!finished&&!starPopupOpen){paused=false;$('pauseBtn').textContent='Ⅱ';}
    skipConfirmResume=false;
    $('skipLevelBtn').focus();
  }
  function skipLevel(){
    $('skipConfirmOverlay').hidden=true;skipConfirmResume=false;
    if(!gameStarted)startGame();
    paused=false;finished=false;starPopupOpen=false;
    $('introOverlay').hidden=true;$('pauseOverlay').hidden=true;$('starMessageOverlay').hidden=true;
    $('cabinInteriorOverlay').hidden=true;$('treasureRoomOverlay').hidden=true;
    $('treasureDetailOverlay').hidden=true;$('bookReaderOverlay').hidden=true;
    $('pauseBtn').disabled=false;$('pauseBtn').textContent='Ⅱ';
    keys.clear();axis=0;touchRun=false;jumpQueued=false;
    score=5;stars.forEach(s=>{s.collected=true;});
    $('starCount').textContent='5 / 5';$('objective').textContent='¡A la cabaña!';
    player.x=7285;player.y=430;player.previousY=430;player.vx=0;player.vy=0;
    player.grounded=true;player.onIce=false;player.state='idle';player.stateTimer=0;player.invuln=0;
    player.checkpoint=7285;player.checkpointY=430;player.checkpointIndex=checkpoints.length-1;
    checkpoints.forEach(cp=>{cp.reached=true;});
    dog.x=7190;dog.y=430;dog.mode='follow';dog.stunTimer=0;dog.celebrateTimer=0;dog.searchMessage=false;
    snowballs.length=0;
    cameraX=Math.max(0,Math.min(WORLD_W-W,player.x-W*.42));
    $('dialogue').style.opacity='0';dialogueTimer=0;$('interactHint').hidden=true;
    $('checkpointToast').classList.remove('show');checkpointToastTimer=0;
    showFinish();
  }
  $('skipLevelBtn').addEventListener('click',openSkipConfirm);
  $('skipConfirmYes').addEventListener('click',skipLevel);
  $('skipConfirmNo').addEventListener('click',closeSkipConfirm);

  // Edit these ten entries directly in VS Code to customize the book.
  // Replace each image file in assets/book-pages/ to change its illustration/photo.
  const bookPages = [
    {title:'Mi sueño',text:'Desde que los vi, la primera vez no he dejado de amarlos, siento que busco su mirada desesperadamente desde entonces, aunque nisiquiera puede verme, llorare el dia que los tenga en frente y por fin me puedan mirar a mi.',image:'assets/book-pages/pagina-01.png'},
    {title:'Su fresita',text:'Cuando la veo siempre pienso, talvez porque estan tierna que quiero comermela entera termino siempre viendo su naricita como una fresa? es gracioso pero su nariz es tan tierna, un dia la mordere sin duda, y no dejare que la aprete como siempre hace.',image:'assets/book-pages/pagina-02.png'},
    {title:'Los pequeños detalles',text:'Me gustan sus lunares, tanto como me gusta ver cuando un destello de sol por un agujero pinta un lunar en el suelo, a veces no puedo dejar de apreciarlos, se que ella ama sus lunares, justo ese encima de su labio... oh Dios es tan precioso dejame tocarlo, solo eso despues podre ir contigo si gustas. .',image:'assets/book-pages/pagina-03.png'},
    {title:'Mi deseo',text:'Es sin duda la puerta hacia el deseo, a veces me da verguenza lo sucio que soy con ella, pero no puedo evitarlo, son tan lindos, tan dulces, tan preciosos, son perfectos y a la vez te vuelven un desastre el solo verlos, daria mi vida solo por un pequeño beso de ellos en mi mejilla..',image:'assets/book-pages/pagina-04.png'},
    {title:'Sus cortinas',text:'Sus lindas pestañas, quiero que siempre sean las cortinas en la ventana de mi corazon.',image:'assets/book-pages/pagina-05.png'},
    {title:'Entre mis dedos',text:'Elegante, eso siempre pienso cuando lo veo, es el glamur de mi muñeca, un dia anhelo poder ayudarla a arreglar su cabello antes de ir a comer los dos, seria un sueño tenerlo entre mis dedos.',image:'assets/book-pages/pagina-06.png'},
    {title:'Esculpeme',text:'Adoro tus manos, y las cosas tan bellas que puedes hacer con ellas, lo fuertes que son cuando entrenas, y lo delicadas que se vuelven cuando se posan en ti, ruego por el dia en que me moldees con ellas, que me toques, sentirlas tan dulces, pequeñas, fuertes y tiernas.',image:'assets/book-pages/pagina-07.png'},
    {title:'Fan',text:'Soy fan de ella, de su estilo! Y lo creativa que es mi fashion girl, me encanta sus looks y espero con ansias siempre que me enseña uno nuevo, un dia la hare vestirme, bueno talvez muchos dias, espero no le moleste.',image:'assets/book-pages/pagina-08.png'},
    {title:'Sediento',text:'Siempre la veo, ella siempre me enseña, tengo tatuada sus curvas, tanto como una gota deja su camino por donde baja, y solo puedo decir que es tan bella, como no si la trabaja tanto, tanto como deseo yo pasar mis labios sedientos por las curvas de esa gota.',image:'assets/book-pages/pagina-09.png'},
    {title:'La foto',text:'Talvez a algunos les de pena, verguenza pero llevo soñandola tanto que es mi manera de poder verme con ella en mi espera, sueño un dia esta foto sea realidad, cuando ese dia llegue, senti que cumpli mis anhelos. ♡',image:'assets/book-pages/pagina-10.png'}
  ];
  let currentBookPage=0;
  function renderBookPage(){
    const page=bookPages[currentBookPage];
    $('bookPageTitle').textContent=`Página ${currentBookPage+1}`;
    $('bookPageNumber').textContent=`${String(currentBookPage+1).padStart(2,'0')} / 10`;
    $('bookPageHeading').textContent=page.title;
    $('bookPageText').textContent=page.text;
    $('bookPageImage').src=page.image;
    $('bookPrev').disabled=currentBookPage===0;
    $('bookNext').disabled=currentBookPage===bookPages.length-1;
    $('bookPageDots').innerHTML='';
    bookPages.forEach((_,i)=>{
      const dot=document.createElement('button');
      dot.type='button';dot.className='book-page-dot'+(i===currentBookPage?' active':'');
      dot.setAttribute('aria-label',`Ir a la página ${i+1}`);
      dot.addEventListener('click',()=>{currentBookPage=i;renderBookPage();});
      $('bookPageDots').appendChild(dot);
    });
  }
  function openBook(){
    currentBookPage=0;renderBookPage();
    $('bookReaderOverlay').hidden=false;
  }
  $('bookPrev').addEventListener('click',()=>{if(currentBookPage>0){currentBookPage--;renderBookPage();}});
  $('bookNext').addEventListener('click',()=>{if(currentBookPage<bookPages.length-1){currentBookPage++;renderBookPage();}});
  $('bookReaderClose').addEventListener('click',()=>{$('bookReaderOverlay').hidden=true;});

  function openTreasureDetail(which){
    const host=$('treasureDetailContent');
    if(which==='book'){openBook();return;}
    if(which==='kisses'){
      host.innerHTML = `
        <p class="treasure-detail-kicker">TESORO N.º 02 · TICKET ×10</p>
        <div class="voucher-ticket kisses-ticket">
          <div class="ticket-side-stamp">♡<br>10×</div>
          <div class="ticket-art"><img src="assets/treasures/pibble-kisses.png" alt="Pibble pequeño rodeado de corazones en pixel art"></div>
          <div class="ticket-main-copy">
            <p class="ticket-overline">VALE CANJEABLE · SIN FECHA LÍMITE</p>
            <h2>Vale de besitos y mimos</h2>
            <p>Vale para cuándo quieras que tu novio se calle si está molestándote, o molesto, y te llene de besitos y mimos.</p>
            <strong class="ticket-quantity">10 VALES</strong>
          </div>
          <div class="ticket-footer">UN CANJE, MUCHOS BESITOS · ♡</div>
        </div>`;
    } else {
      host.innerHTML = `
        <p class="treasure-detail-kicker">TESORO N.º 03 · TICKET ESPECIAL</p>
        <div class="voucher-ticket sports-ticket">
          <div class="ticket-side-stamp">★<br>01</div>
          <div class="ticket-art"><img src="assets/treasures/pink-sports-set.png" alt="Conjunto deportivo rosado en pixel art"></div>
          <div class="ticket-main-copy">
            <p class="ticket-overline">VALE ESPECIAL · REDIMIBLE</p>
            <h2>Vale obligatorio para un conjunto deportivo</h2>
            <p>Vale obligatorio redimible para un conjunto deportivo de tu elección, sí o sí te verás obligada a redimirlo cuando quede cómodo para los dos.</p>
            <strong class="ticket-quantity">A TU ELECCIÓN ♡</strong>
          </div>
          <div class="ticket-footer">VÁLIDO PARA UNA SORPRESA ROSITA · ♡</div>
        </div>`;
    }
    $('treasureDetailOverlay').hidden=false;
  }
  document.querySelectorAll('[data-treasure]').forEach(button=>{
    button.addEventListener('click',()=>openTreasureDetail(button.dataset.treasure));
  });
  $('treasureDetailBack').addEventListener('click',()=>{$('treasureDetailOverlay').hidden=true;});
  $('cabinChestButton').addEventListener('click',()=>{$('cabinInteriorOverlay').hidden=true;$('treasureRoomOverlay').hidden=false;});
  $('treasureRoomBack').addEventListener('click',()=>{$('treasureRoomOverlay').hidden=true;$('cabinInteriorOverlay').hidden=false;$('cabinChestButton').focus();});
  $('cabinLeave').addEventListener('click',leaveCabin);
  function interact(){
    if(!gameStarted||paused||finished||starPopupOpen)return;
    if(!interactTarget){showDialogue('No hay nada cerca para interactuar. ¡Sigue explorando!');return;}
    switch(interactTarget.action){
      case'sign':showDialogue('“Bosque de los Deseos”: dicen que cinco estrellas pueden abrir la cabaña mágica. ♡');break;
      case'present':if(!present.revealed){showDialogue('Parece que hay algo escondido aquí… ¡Pídele a Sansón que busque!');}else if(!present.collected){present.collected=true;showDialogue('¡Un regalito! Sansón lo encontró y Sarita lo recogió. ♡');player.state='celebrate';player.stateTimer=.9;dog.celebrateTimer=1.1;}else showDialogue('El regalito ya está a salvo. ♡');break;
      case'bridge':showDialogue('El puente mágico conecta con la última parte del bosque. ¡Ojo con el hielo!');break;
      case'cabin':if(score>=5)showFinish();else showDialogue(`La puerta está cerrada. Todavía faltan ${5-score} estrella(s). ¡Busquémoslas!`);break;
    }
  }
  function updateHud(){
    const z=currentZone();$('zoneLabel').textContent=z.name;
    if(z.name!==lastZoneName){lastZoneName=z.name;const messages={
      'El sendero helado':'El camino comienza a elevarse. ¡Cuidado: las placas azules te harán correr en la última dirección que moviste!',
      'El paso de los guardianes':'¡Guardianes gris oscuro! Algunos patrullan con lanzas de juguete y otros lanzan bolas de nieve. Salta o esquívalos.',
      'El puente de cristal':'El puente se mueve entre cascadas y hielo. Calcula tus saltos y evita los pinchos.',
      'El valle de los deseos':'El valle esconde otra estrella y un regalo. Sansón puede ayudarte a encontrarlo.',
      'La cabaña':'¡Ya se ve la cabaña! Reúne las cinco estrellas para abrir la puerta. ♡'
    };showDialogue(messages[z.name]||'¡Sigamos explorando! ♡',4200);}
  }

  function setDogMode(mode){
    dog.mode=mode;dog.searchMessage=false;const labels={follow:'Siguiendo a Sarita',wait:'Sansón está esperando',come:'¡Sansón viene!',search:'Sansón está buscando…',happy:'Sansón está feliz',sleep:'Sansón está descansando'};
    $('dogStatus').textContent=labels[mode];document.querySelectorAll('[data-dog]').forEach(b=>b.classList.toggle('selected',b.dataset.dog===mode));
    if(mode==='search')showDialogue('¡Sansón, busca un regalito! 👃');if(mode==='come')showDialogue('¡Sansón, ven aquí! ♡');if(mode==='wait')showDialogue('Sansón espera tranquilito.');if(mode==='follow')showDialogue('¡Vamos juntos! ♡');if(mode==='happy'){dog.celebrateTimer=2.2;showDialogue('¡Sansón está feliz de acompañarte! ♡');}if(mode==='sleep')showDialogue('Sansón se toma una siestita. Pulsa Seguir para continuar. 💤');
  }
  document.querySelectorAll('[data-dog]').forEach(b=>b.addEventListener('click',()=>setDogMode(b.dataset.dog)));
  function togglePause(){if(!gameStarted||finished||starPopupOpen)return;paused=!paused;if(paused){axis=0;touchRun=false;keys.clear();}$('pauseOverlay').hidden=!paused;$('pauseBtn').textContent=paused?'▶':'Ⅱ';}
  function restart(){
    axis=0;touchRun=false;keys.clear();lastZoneName='El despertar';score=0;stars.forEach(s=>s.collected=false);present.revealed=false;present.collected=false;
    player.x=180;player.y=430;player.previousY=430;player.vx=0;player.vy=0;player.grounded=true;player.onIce=false;player.state='idle';player.lives=3;player.checkpoint=180;player.checkpointY=430;player.checkpointIndex=0;player.invuln=0;player.lastDirection=1;player.iceDirection=1;
    checkpoints.forEach((cp,i)=>{cp.reached=i===0;cp.y=430;});
    dog.x=68;dog.y=430;dog.mode='follow';dog.celebrateTimer=0;dog.searchMessage=false;dog.stunTimer=0;dog.animState='idle';dog.frame=0;dog.frameTimer=0;enemies.forEach(e=>{e.alive=true;if(e.kind==='thrower')e.shootTimer=1.4;});snowballs.length=0;
    $('lives').textContent='3';$('starCount').textContent='0 / 5';$('objective').textContent='Encuentra las 5 estrellas';finished=false;paused=false;starPopupOpen=false;
    $('finishOverlay').hidden=true;$('cabinInteriorOverlay').hidden=true;$('treasureRoomOverlay').hidden=true;$('treasureDetailOverlay').hidden=true;$('bookReaderOverlay').hidden=true;$('starMessageOverlay').hidden=true;$('pauseOverlay').hidden=true;$('skipConfirmOverlay').hidden=true;$('pauseBtn').disabled=false;$('pauseBtn').textContent='Ⅱ';cameraX=0;iceHintShown=false;checkpointToastTimer=0;$('checkpointToast').classList.remove('show');gameStarted=true;paused=false;skipConfirmResume=false;setDogMode('follow');showDialogue('¡Volvemos al Bosque de los Deseos! ♡');
  }
  $('pauseBtn').addEventListener('click',togglePause);$('resumeBtn').addEventListener('click',togglePause);$('restartBtn').addEventListener('click',restart);$('finishRestart').addEventListener('click',restart);

  // The player can pick a personal gift image on the final screen (no code edits required).
  $('giftFile').addEventListener('change',(event)=>{
    const file=event.target.files&&event.target.files[0];if(!file)return;
    if(!file.type.startsWith('image/')){showDialogue('Selecciona una imagen (PNG, JPG o WEBP) para tu regalo.');return;}
    const url=URL.createObjectURL(file);const preview=$('giftPreview');preview.onload=()=>{preview.hidden=false;$('giftPlaceholder').hidden=true;};preview.onerror=()=>showDialogue('No pude abrir esa imagen. Prueba con otro archivo.');preview.src=url;
  });

  function bindHold(id,onDown,onUp){const el=$(id);const down=e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(_){}el.classList.add('pressed');onDown();};const up=e=>{if(e)e.preventDefault();el.classList.remove('pressed');onUp();};el.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,up));}
  bindHold('leftBtn',()=>axis=-1,()=>{if(axis===-1)axis=0;});bindHold('rightBtn',()=>axis=1,()=>{if(axis===1)axis=0;});bindHold('runBtn',()=>touchRun=true,()=>touchRun=false);
  $('jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();jumpQueued=true;$('jumpBtn').classList.add('pressed');});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>$('jumpBtn').addEventListener(ev,()=> $('jumpBtn').classList.remove('pressed')));
  $('interactBtn').addEventListener('click',interact);
  window.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();keys.add(e.code);
    if(['ArrowUp','Space','KeyW'].includes(e.code)&&!e.repeat)jumpQueued=true;
    if(e.code==='KeyE'&&!e.repeat)interact();if(e.code==='KeyQ'&&!e.repeat&&!finished)setDogMode('search');if(e.code==='Escape'&&!e.repeat)escapeAction();if(e.code==='F3'&&!e.repeat){debugHitboxes=!debugHitboxes;showDialogue(debugHitboxes?'Hitboxes de Sarita y Sansón activadas.':'Hitboxes ocultas.',1500);}
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{axis=0;touchRun=false;keys.clear();});

  let last=performance.now();
  function tick(now){
    const dt=Math.min(.033,(now-last)/1000);last=now;
    if(gameStarted&&!paused&&!finished){elapsed+=dt;updatePlayer(dt);updateDog(dt);updateEnemies(dt);checkEnemyCollisions();updateCheckpoints();collectStars();updateInteract();updateHud();const target=Math.max(0,Math.min(WORLD_W-W,player.x-W*.42));cameraX+=(target-cameraX)*Math.min(1,dt*5);if(dialogueTimer&&now>dialogueTimer){$('dialogue').style.opacity='0';dialogueTimer=0;}if(checkpointToastTimer>0){checkpointToastTimer-=dt;if(checkpointToastTimer<=0)$('checkpointToast').classList.remove('show');}}
    drawWorld(dt);requestAnimationFrame(tick);
  }
  $('dialogue').style.opacity='0';
  updateLoading();
  requestAnimationFrame(tick);
})();
