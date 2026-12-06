(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');
let W=960;const H=540;
const keys={left:false,right:false,jump:false,up:false,down:false},touch={left:false,right:false,jump:false,down:false};
const CONTENT=window.SPOR_CONTENT;
const chapter=CONTENT.chapters.chapter01;
const scene=CONTENT.scenes[chapter.scene];
const chapterLabel=document.querySelector('#hud span'); if(chapterLabel) chapterLabel.innerHTML='\u2733 '+chapter.title.toUpperCase().replace(' \u00b7 ',' <i>\u00b7</i> ');
$('next-chapter-title').textContent=chapter.next.title.toUpperCase();
$('next-chapter-status').textContent=chapter.next.status.toUpperCase();
const FLOOR=scene.floor,WORLD=scene.width;
const signalPuzzle=CONTENT.puzzles.signal;
const actors=scene.actors.map(a=>({...a,y:a.y===scene.floor?FLOOR:a.y}));
const farmsteadArt=new Image();farmsteadArt.src=window.SPOR_CONTENT.scenes[window.SPOR_CONTENT.chapters.chapter01.scene].background;
const images={};[1,5,6,7,8,9,10].forEach(n=>{const im=new Image();im.src='./assets/processed/player/player_'+String(n).padStart(3,'0')+'.png';images[n]=im});
function loadSave(){const defaults={version:1,started:false,x:105,beamPicked:false,beamPlaced:false,barnDoorOpen:false,lanternLit:false,signalPulled:false,metAncestor:false,ancestorRevealed:false,secretFound:false,revealFound:false,chapter01Complete:false,found_herbs:false,found_lantern:false,found_tracks:false,found_nest:false,found_trough:false};try{const s=JSON.parse(localStorage.getItem('spor-adventure-v1'));if(s&&s.version===1)return Object.assign({},defaults,s)}catch(e){}return Object.assign({},defaults)}
const state=loadSave();let camera=0,last=0,tick=0,dialog=null,dialogIndex=0,near=null,started=!!state.started,journal=false,toast='',toastUntil=0,discoveryUntil=0,discoveryX=0,discoveryY=0;
const player={x:state.x??105,y:FLOOR-44,w:27,h:44,vx:0,vy:0,face:1,grounded:false,climbing:false};
const world={...scene.world,beam:{...scene.world.beam,held:!!state.beamPicked&&!state.beamPlaced,placed:!!state.beamPlaced},barnDoorOpen:!!state.barnDoorOpen,secretFound:!!state.secretFound,revealFound:!!state.revealFound};
function save(){state.x=Math.round(player.x);state.started=started;state.updated=Date.now();try{localStorage.setItem('spor-adventure-v1',JSON.stringify(state));$('save-status').textContent='Gemt lokalt'}catch(e){$('save-status').textContent='Kunne ikke gemme'}}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));const s=canvas.height/H;W=canvas.width/s;ctx.setTransform(s,0,0,s,0,0);ctx.imageSmoothingEnabled=false;ctx.imageSmoothingQuality='low'}
new ResizeObserver(resize).observe(canvas);resize();
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function path(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function sx(x){return Math.round(x-camera)}
function drawBackground(){
 if(farmsteadArt.complete&&farmsteadArt.naturalWidth){
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(farmsteadArt,-camera,-320,WORLD,1035);
  ctx.fillStyle='#0a142088';ctx.fillRect(0,0,W,90);
  ctx.fillStyle='#1a203040';ctx.fillRect(0,90,W,120);
  ctx.fillStyle='#00000030';ctx.fillRect(0,H-80,W,80);
 }else{
  ctx.fillStyle='#1a2840';ctx.fillRect(0,0,W,H*0.45);
  ctx.fillStyle='#3d4a38';ctx.fillRect(0,H*0.45,W,H*0.25);
  ctx.fillStyle='#6b5a3e';ctx.fillRect(0,H*0.7,W,H*0.3);
 }
}
function drawProps(){const a=sx(world.beam.x);if(!world.beam.placed&&!world.beam.held){rect(a,world.beam.y,world.beam.w,world.beam.h,'#79543a');rect(a+5,world.beam.y+2,world.beam.w-10,3,'#b18a60');rect(a+14,world.beam.y+7,3,3,'#4f3d2e')}
 const px=sx(1150);rect(px-3,275,6,47,'#654c37');rect(px-19,275,38,5,'#b48b5e');rect(px-7,286,14,13,'#c7a46d');rect(px,299,2,28,'#4b4033');
 if(world.barnDoorOpen){rect(sx(963),325,8,104,'#5e4937');rect(sx(971),325,4,104,'#94704c')}
}
function drawInterestProps(){
 let x=sx(165);
 rect(x-38,418,80,10,'#76563c');rect(x-34,408,72,8,'#594a35');
 for(let i=0;i<7;i++){const px=x-29+i*9;rect(px,393-(i%3)*5,4,22,'#52734a');rect(px-4,391-(i%3)*5,8,6,i%2?'#d1b16d':'#e0c47e')}
 x=sx(610);const glow=ctx.createRadialGradient(x,390,3,x,390,76);glow.addColorStop(0,'#ffd77b70');glow.addColorStop(.5,'#ffd77b28');glow.addColorStop(1,'#ffd77b00');ctx.fillStyle=glow;ctx.fillRect(x-80,310,160,150);
 rect(x-4,357,8,80,'#694c34');rect(x-17,362,34,6,'#a17a4f');rect(x-14,369,28,37,'#b68b52');rect(x-9,373,18,28,'#f6d58a');rect(x-6,376,12,22,'#ffe9a8');rect(x-19,366,38,5,'#554637');rect(x-14,407,28,6,'#554637');rect(x-9,350,18,7,'#554637');rect(x-5,343,10,8,'#9b764c');rect(x-3,338,6,7,'#554637');
 x=sx(875);ctx.strokeStyle='#51432f';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(x-65,426);ctx.quadraticCurveTo(x-18,407,x+53,427);ctx.stroke();ctx.strokeStyle='#a18a65';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-61,422);ctx.quadraticCurveTo(x-14,404,x+49,423);ctx.stroke();
 x=sx(1265);rect(x-18,255,36,18,'#7a5a3a');rect(x-14,248,28,12,'#9a7548');rect(x-8,252,6,6,'#e8d5a0');rect(x-1,252,6,6,'#e8d5a0');rect(x+6,252,6,6,'#e8d5a0');
 x=sx(1580);rect(x-40,420,80,18,'#6b5338');rect(x-36,412,72,12,'#8a6d48');rect(x-30,408,60,8,'#7eb0c8');
}
function drawInterestMarkers(){
 const items=[['herbs',165,365],['lantern',610,319],['tracks',875,380],['nest',1265,232],['trough',1580,350]];
 const t=performance.now()/360;
 for(const [id,wx,wy] of items){
  if(state['found_'+id])continue;
  const x=sx(wx),bob=Math.sin(t+wx*.01)*3,y=wy+bob;
  const halo=ctx.createRadialGradient(x,y,1,x,y,23);halo.addColorStop(0,'#ffe5a05c');halo.addColorStop(1,'#ffe5a000');ctx.fillStyle=halo;ctx.fillRect(x-25,y-25,50,50);
  ctx.fillStyle='#f3d28e';ctx.beginPath();ctx.moveTo(x,y-12);ctx.lineTo(x+7,y-4);ctx.lineTo(x,y+4);ctx.lineTo(x-7,y-4);ctx.closePath();ctx.fill();
  ctx.fillStyle='#fff0c8';ctx.fillRect(x-1,y-7,2,6);ctx.fillRect(x-1,y-1,2,2);
 }
}
function drawInterestCue(){
 if(!near||near.type!=='detail'||dialog||journal)return;
 const x=sx(near.x),t=performance.now()/240,pulse=1+Math.sin(t)*.12;
 const y=near.id==='nest'?282:near.id==='trough'?407:near.id==='lantern'?388:near.id==='tracks'?426:402;
 ctx.save();ctx.globalAlpha=.72;ctx.strokeStyle='#ffe2a0';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,25*pulse,13*pulse,0,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=.9;ctx.fillStyle='#ffe8ae';for(let i=0;i<3;i++){const a=t+i*Math.PI*2/3,px=x+Math.cos(a)*31,py=y-17+Math.sin(a)*13;rect(px-1,py-3,2,6,'#ffe8ae');rect(px-3,py-1,6,2,'#ffe8ae')}
 ctx.restore();
}
function drawCharacter(x,y,kind){const a=sx(Math.round(x));
 if(kind==='ancestor'){
  ctx.save();ctx.globalAlpha=.85;
  rect(a-14,y-28,28,60,'#2a403822');
  rect(a-11,y+4,22,30,'#5a7a6a');rect(a-9,y+6,18,26,'#6e8f7e');
  rect(a-8,y+32,6,10,'#4a6358');rect(a+2,y+32,6,10,'#4a6358');
  rect(a-9,y-6,18,14,'#c4a878');rect(a-7,y-4,14,10,'#d4bc90');
  rect(a-13,y-4,4,14,'#b8c8b0');rect(a+9,y-4,4,14,'#b8c8b0');
  rect(a-8,y-22,16,16,'#e0c8a0');
  rect(a-10,y-26,20,6,'#3d5c50');rect(a-11,y-24,6,10,'#3d5c50');
  rect(a-5,y-16,3,3,'#1a2820');rect(a+2,y-16,3,3,'#1a2820');
  ctx.restore();
 }else{
  rect(a-10,y-2,20,26,'#2a3c48');
  rect(a-8,y+0,16,18,'#3a5060');
  rect(a-9,y+22,7,16,'#3a3228');
  rect(a+2,y+22,7,16,'#3a3228');
  rect(a-8,y-20,16,18,'#d4a878');
  rect(a-10,y-26,20,8,'#2a2420');
  rect(a-5,y-14,3,3,'#1a1a18');
  rect(a+2,y-14,3,3,'#1a1a18');
  rect(a-7,y+2,14,10,'#c9a05a');
 }
}
function drawPlayer(){const moving=Math.abs(player.vx)>8,frame=moving?[5,6,7,8,9,10][Math.floor(tick/8)%6]:1,im=images[frame],x=sx(Math.round(player.x+(player.w-24)/2)),y=Math.round(player.y+player.h-48);ctx.imageSmoothingEnabled=false;if(im&&im.complete&&im.naturalWidth){ctx.save();if(player.face<0){ctx.translate(x+24,0);ctx.scale(-1,1);ctx.drawImage(im,0,y,24,48)}else ctx.drawImage(im,x,y,24,48);ctx.restore()}else drawCharacter(player.x+13,player.y+player.h-40,'johannes')}
function findNear(){let best=null,dist=Infinity;for(const a of actors){if(a.id==='barn-door'&&world.barnDoorOpen)continue;if(a.id==='pulley'&&!world.barnDoorOpen)continue;if(a.id==='secret'&&state.secretFound)continue;if(a.id==='reveal'&&state.revealFound)continue;if(a.type==='detail'&&state['found_'+a.id])continue;if(a.id==='beam'&&(world.beam.held||world.beam.placed))continue;const rad=(a.id==='barn-door'&&world.beam.held)?Math.max(a.radius,110):a.radius;const d=Math.hypot(player.x+player.w/2-a.x,(player.y+player.h)-(a.y??FLOOR));if(d<rad&&d<dist){best=a;dist=d}}return best}
function draw(){drawBackground();drawProps();drawInterestProps();drawInterestMarkers();
 for(let i=0;i<100;i++){const x=((i*97-camera*.75)%1050+1050)%1050-35;const y=433+(i%5)*19;rect(x,y,2,7,i%3?'#6c8458':'#8b9864')}
 const lx=sx(world.ladder.x);rect(lx-9,world.ladder.top,5,FLOOR-world.ladder.top,'#775438');rect(lx+8,world.ladder.top,5,FLOOR-world.ladder.top,'#775438');for(let y=world.ladder.top+10;y<FLOOR;y+=17)rect(lx-9,y,22,4,'#bd9461');
 rect(sx(1050),300,300,9,'#76563e');rect(sx(1050),309,300,5,'#a17a52');rect(sx(1420),300,250,9,'#76563e');
 drawCharacter(420,FLOOR-41,'ancestor');
 {const ax=sx(420),pulse=.18+Math.sin(tick*.045)*.035;ctx.save();ctx.globalAlpha=pulse;ctx.fillStyle='#b9d8c5';ctx.beginPath();ctx.ellipse(ax,FLOOR-22,24,39,0,0,Math.PI*2);ctx.fill();ctx.restore();}
 if(world.beam.held){const bx=sx(player.x+player.w/2+player.face*28),by=player.y+6;ctx.fillStyle='#00000044';ctx.fillRect(bx-28,by+12,56,5);rect(bx-28,by,56,12,'#6a4530');rect(bx-26,by+2,52,4,'#b8925c');rect(bx-24,by+7,48,3,'#8a6240');rect(bx-30,by-1,4,14,'#5a3a28');rect(bx+26,by-1,4,14,'#5a3a28')}
 if(world.barnDoorOpen){rect(sx(972),325,6,105,'#604632');}
 drawPlayer();
 drawInterestCue();
 if(near&&!dialog&&!journal){const px=Math.max(100,Math.min(W-100,sx(player.x+player.w/2))),py=Math.max(36,player.y-60);
  ctx.fillStyle='#0a0a12';ctx.fillRect(px-96,py-16,192,36);
  ctx.strokeStyle='#f0c040';ctx.lineWidth=3;ctx.strokeRect(px-96,py-16,192,36);
  ctx.fillStyle='#1a1a2e';ctx.fillRect(px-93,py-13,186,30);
  ctx.textAlign='center';ctx.font='10px monospace';ctx.fillStyle='#f0c040';ctx.fillText('E / TRYK BRUG',px,py);ctx.font='11px monospace';ctx.fillStyle='#e8e0d0';ctx.fillText(near.label.toUpperCase(),px,py+14);ctx.textAlign='left'}
 ctx.fillStyle='#00000028';ctx.fillRect(0,0,18,H);ctx.fillRect(W-18,0,18,H);ctx.fillRect(0,0,W,10);ctx.fillRect(0,H-12,W,12);
 if(performance.now()<discoveryUntil){const p=(discoveryUntil-performance.now())/850;ctx.save();ctx.globalAlpha=p;ctx.strokeStyle='#ffe6a4';ctx.lineWidth=2;for(let i=0;i<8;i++){const a=i*Math.PI/4,r=17+(1-p)*25;const dx=discoveryX+Math.cos(a)*r,dy=discoveryY+Math.sin(a)*r;ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(dx+Math.cos(a)*7,dy+Math.sin(a)*7);ctx.stroke()}ctx.restore()}
 if(toast&&performance.now()<toastUntil){ctx.font='12px monospace';const tw=Math.min(W-24,Math.max(240,ctx.measureText(toast).width+32)),tx=(W-tw)/2,ty=Math.max(56,H-84);ctx.fillStyle='#0a0a12';ctx.fillRect(tx-3,ty-3,tw+6,40);ctx.fillStyle='#1a1a2e';ctx.fillRect(tx,ty,tw,34);ctx.strokeStyle='#f0c040';ctx.lineWidth=3;ctx.strokeRect(tx,ty,tw,34);ctx.fillStyle='#f0c040';ctx.textAlign='center';ctx.fillText(toast,W/2,ty+22);ctx.textAlign='left'}
}
function openDialog(speaker,lines,onDone){dialog={speaker,lines,onDone};dialogIndex=0;$('speaker').textContent=speaker.toUpperCase();$('line').textContent=lines[0];$('next').textContent='Videre \u2197';$('dialog').hidden=false}
function advance(){if(!dialog)return;if(dialogIndex<dialog.lines.length-1){dialogIndex++;$('line').textContent=dialog.lines[dialogIndex];return}const done=dialog.onDone;dialog=null;$('dialog').hidden=true;if(done)done()}
function start(){$('start').hidden=true;$('transition').hidden=false;}
function enterFarmstead(){if(started)return;$('transition').hidden=true;started=true;save();$('hud').hidden=false;$('game-controls').hidden=false;openDialog(chapter.opening.speaker,chapter.opening.lines,()=>{toast='G\u00c5 MOD G\u00c5RDEN';toastUntil=performance.now()+2400;$('objective').textContent=chapter.startObjective})}
function activatePuzzleStep(actorId){
 const step=signalPuzzle.steps.find(item=>item.actor===actorId);
 if(!step)return {ok:false,step:null};
 if(step.requires&&!state[step.requires])return {ok:false,step};
 if(!state[step.flag]){state[step.flag]=true;save()}
 return {ok:true,step};
}
function interact(){if(dialog){advance();return}if(journal){toggleJournal();return}near=findNear();if(!near)return;
 switch(near.id){
 case'keepsake':openDialog('Johannes',['Messingknappen er varm. P\u00e5 bagsiden er der ridset et lille m\u00e6rke: en stjerne med fem sk\u00e6ve takker.','Det samme m\u00e6rke kan anes p\u00e5 fotografiets hj\u00f8rne. Jeg m\u00e5 finde ud af, hvor jeg er.']);break;
 case'lantern':if(!state.lanternLit){const step=activatePuzzleStep('lantern').step;state.found_lantern=true;save();openDialog('Johannes',['Der er olie nok. Flinten sl\u00e5r gnister \u2014 og lygten t\u00e6nder.','Et varmt lys breder sig over g\u00e5rden. Et sted ovenp\u00e5 svarer noget med et svagt klirr.'],()=>{if(!world.barnDoorOpen)$('objective').textContent=state.beamPicked?'Plac\u00e9r bj\u00e6lken under staldd\u00f8rens kant.':'Hent bj\u00e6lken, og \u00e5bn staldd\u00f8ren.';else $('objective').textContent='Find hejsev\u00e6rket p\u00e5 loftet.';toast='LYGTEN ER T\u00c6NDT';toastUntil=performance.now()+2200})}else openDialog('Johannes',['Flammen st\u00e5r roligt. Lyset peger mod loftet.']);break;
 case'herbs':case'tracks':case'nest':case'trough':{const found=near;state['found_'+found.id]=true;save();toast='\u2726  '+CONTENT.discoveries[found.id].observation;toastUntil=performance.now()+3900;discoveryX=sx(found.x);discoveryY=found.id==='nest'?280:found.id==='trough'?405:found.id==='tracks'?425:400;discoveryUntil=performance.now()+850;break;}
 case'ancestor':if(!state.metAncestor){state.metAncestor=true;openDialog(CONTENT.characters.ancestor.name,CONTENT.characters.ancestor.firstMeeting,()=>{$('objective').textContent='Hent bj\u00e6lken ved vognen, og brug den ved staldd\u00f8ren.';save()})}else if(state.signalPulled)openDialog(CONTENT.characters.ancestor.name,CONTENT.characters.ancestor.afterPuzzle,()=>{state.ancestorRevealed=true;save()});else openDialog(CONTENT.characters.ancestor.name,CONTENT.characters.ancestor.repeat);break;
 case'beam':world.beam.held=true;state.beamPicked=true;toast='BJ\u00c6LKEN ER SAMLET OP';toastUntil=performance.now()+1800;$('objective').textContent='Plac\u00e9r bj\u00e6lken under staldd\u00f8rens kant.';save();break;
 case'barn-door':if(world.beam.held){world.beam.held=false;world.beam.placed=true;world.barnDoorOpen=true;state.beamPlaced=true;state.barnDoorOpen=true;save();openDialog('Johannes',['Den passer. Hvis jeg trykker her\u2026','Tr\u00e6et giver sig med et langt knirk. D\u00f8ren l\u00f8fter sig lige nok til, at jeg kan komme ind.']);$('objective').textContent=state.lanternLit?'Lygten br\u00e6nder. Find hejsev\u00e6rket p\u00e5 loftet.':'G\u00e5 ind i laden, og t\u00e6nd lygten hvis n\u00f8dvendigt.';toast='STALDD\u00d8REN ER \u00c5BEN';toastUntil=performance.now()+2200}else openDialog('Staldd\u00f8ren',['Den nederste kant sidder fast i jorden. Der skal noget solidt ind under den.']);break;
 case'pulley':if(!world.barnDoorOpen){openDialog('Johannes',['Jeg kan ikke n\u00e5 hejsev\u00e6rket nedefra. F\u00f8rst m\u00e5 jeg ind i laden.']);break}{const result=activatePuzzleStep('pulley');if(!result.ok){openDialog('Johannes',['Rebet er stramt, men mekanismen er m\u00f8rk. Jeg m\u00e5 t\u00e6nde lygten i g\u00e5rden f\u00f8rst.']);break}openDialog('Johannes',['Jeg tr\u00e6kker i rebet. F\u00f8rst sker der ingenting.','S\u00e5 l\u00f8ber en vibration gennem bj\u00e6lkerne \u2014 og en klokke ringer et sted langt v\u00e6k.'],()=>{$('objective').textContent=result.step.objective;toast='KLOKKEN HAR LYDT';toastUntil=performance.now()+2600})}break;
 case'secret':state.secretFound=true;save();openDialog(CONTENT.secrets.loft.speaker,CONTENT.secrets.loft.lines,()=>{$('objective').textContent='Se n\u00e6rmere p\u00e5 det skjulte rum bag h\u00f8et.'});break;
 case'reveal':if(!chapter.completionPrerequisites.every(flag=>state[flag])){openDialog('Johannes',['Der er noget bag br\u00e6dderne, men det f\u00f8les forkert at \u00e5bne det endnu. Klokken m\u00e5 ringe f\u00f8rst.']);break}state.revealFound=true;save();openDialog('Johannes',chapter.endingLines,()=>{state[chapter.endFlag]=true;$('objective').textContent=chapter.completionObjective;save();$('complete').hidden=false});break;
 default:break;
 }
}
function toggleJournal(){journal=!journal;$('journal').hidden=!journal;if(journal){$('journal-title').textContent='Det Johannes har fundet';const e=CONTENT.journal.entries;$('journal-copy').textContent=[CONTENT.journal.base,state.beamPicked&&e.beamPicked,state.lanternLit&&e.lanternLit,state.signalPulled&&e.signalPulled,state.secretFound&&e.secretFound,state.revealFound&&e.revealFound,...['herbs','lantern','tracks','nest','trough'].filter(id=>state['found_'+id]).map(id=>CONTENT.discoveries[id].journal)].filter(Boolean).map(s=>'\u2022 '+s).join('\n')} }
function move(dt){if(!started||dialog||journal)return;const left=keys.left||touch.left,right=keys.right||touch.right,down=keys.down||touch.down;const ladder=Math.abs(player.x+player.w/2-world.ladder.x)<25&&player.y+player.h>world.ladder.top-5&&player.y<FLOOR+5;player.vx=((right?1:0)-(left?1:0))*190;if(player.vx)player.face=Math.sign(player.vx);if(ladder&&(keys.up||touch.jump||down)){player.climbing=true;player.vx=0;player.vy=down?120:-120;player.x=world.ladder.x-player.w/2;player.y+=player.vy*dt;if(player.y+player.h<=world.ladder.top){player.y=world.ladder.top-player.h;player.climbing=false;player.vy=0;player.grounded=true}if(player.y+player.h>=FLOOR){player.y=FLOOR-player.h;player.climbing=false;player.vy=0;player.grounded=true}}else{player.climbing=false;if((keys.jump||touch.jump)&&player.grounded){player.vy=-450;player.grounded=false}player.vy+=1180*dt;const oldY=player.y;player.x=Math.max(0,Math.min(WORLD-player.w,player.x+player.vx*dt));if(world.beam.held===false&&!world.beam.placed){const bx=world.beam.x;if(player.x+player.w>bx&&player.x<bx+world.beam.w&&player.y+player.h>FLOOR-18&&player.vx){player.x=player.vx>0?bx-player.w:bx+world.beam.w}}if(!world.barnDoorOpen){const doorX=1040,doorW=30;if(player.x+player.w>doorX&&player.x<doorX+doorW&&player.y+player.h>FLOOR-122){player.x=player.vx>0?doorX-player.w:doorX+doorW}}player.y+=player.vy*dt;player.grounded=false;if(player.vy>=0&&oldY+player.h<=FLOOR&&player.y+player.h>=FLOOR){player.y=FLOOR-player.h;player.vy=0;player.grounded=true}for(const plat of world.platforms.slice(1)){if(player.vy>=0&&oldY+player.h<=plat.y+3&&player.y+player.h>=plat.y&&player.x+player.w>plat.x&&player.x<plat.x+plat.w){player.y=plat.y-player.h;player.vy=0;player.grounded=true}}if(player.y>H+100){player.y=FLOOR-player.h;player.vy=0;player.grounded=true}}
 camera=Math.max(0,Math.min(WORLD-W,player.x-W*.42));near=findNear();tick+=dt*60}
function frameLoop(t){const dt=Math.min((t-last)/1000||0,.033);last=t;move(dt);draw();requestAnimationFrame(frameLoop)}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown',' ','w','a','s','d','e','j','enter'].includes(k))e.preventDefault();if(k==='arrowleft'||k==='a')keys.left=true;if(k==='arrowright'||k==='d')keys.right=true;if(k==='arrowup'||k==='w')keys.up=true;if(k==='arrowdown'||k==='s')keys.down=true;if(k===' ')keys.jump=true;if(k==='e'||k==='enter')interact();if(k==='j')toggleJournal()});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')keys.left=false;if(k==='arrowright'||k==='d')keys.right=false;if(k==='arrowup'||k==='w')keys.up=false;if(k==='arrowdown'||k==='s')keys.down=false;if(k===' ')keys.jump=false});
window.addEventListener('blur',()=>{Object.keys(keys).forEach(k=>keys[k]=false);Object.keys(touch).forEach(k=>touch[k]=false)});
document.querySelectorAll('[data-key]').forEach(b=>{
 const k=b.dataset.key;
 const press=e=>{if(e.cancelable)e.preventDefault();if(k==='use')interact();else touch[k]=true};
 const release=e=>{if(e.cancelable)e.preventDefault();touch[k]=false};
 b.addEventListener('contextmenu',e=>e.preventDefault());
 b.addEventListener('selectstart',e=>e.preventDefault());
 b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){if(e.cancelable)e.preventDefault();return}press(e);if(b.setPointerCapture&&e.pointerId!==undefined){try{b.setPointerCapture(e.pointerId)}catch(_){}}});
 ['pointerup','pointerleave','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,release));
 b.addEventListener('touchstart',press,{passive:false});
 b.addEventListener('touchend',release,{passive:false});
 b.addEventListener('touchcancel',release,{passive:false});
});
document.addEventListener('contextmenu',e=>{if(e.target.closest('button,a,[role="button"],input,select,summary,[tabindex]:not([tabindex="-1"])'))e.preventDefault()});
document.addEventListener('selectstart',e=>{if(e.target.closest('button,a,[role="button"],input,select,summary,[tabindex]:not([tabindex="-1"])'))e.preventDefault()});
const bindTap=(el,fn)=>{if(!el)return;let last=0;const run=e=>{const now=performance.now();if(now-last<400)return;last=now;fn(e)};el.addEventListener('click',e=>{e.preventDefault();run(e)},{passive:false});el.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){e.preventDefault();run(e)}},{passive:false});};
bindTap($('start-btn'),start);bindTap($('transition-btn'),enterFarmstead);bindTap($('next'),advance);bindTap($('journal-btn'),toggleJournal);bindTap($('close'),toggleJournal);
$('reset').onclick=()=>{if(confirm('Begynd eventyret forfra?')){localStorage.removeItem('spor-adventure-v1');location.reload()}};
if(started){$('start').hidden=true;$('hud').hidden=false;$('game-controls').hidden=false;$('objective').textContent=state.revealFound?'Du har fundet fotografiet.':'Forts\u00e6t din udforskning af g\u00e5rden.'}
if(state.revealFound)$('complete').hidden=false;
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
window.addEventListener('online',()=>$('network').textContent='\u25cf Online \u00b7 virker ogs\u00e5 offline');window.addEventListener('offline',()=>$('network').textContent='\u25cf Offline \u00b7 du kan stadig spille');
requestAnimationFrame(frameLoop);
})();
