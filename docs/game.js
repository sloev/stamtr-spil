(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');
let W=960;const H=540;
const keys={left:false,right:false,jump:false,up:false,down:false},touch={left:false,right:false,jump:false,down:false};
const CONTENT=window.SPOR_CONTENT;
const chapter=CONTENT.chapters.chapter01;
const scene=CONTENT.scenes[chapter.scene];
$('chapter-label').textContent='✳ '+chapter.title.toUpperCase();
$('next-chapter-title').textContent=chapter.next.title.toUpperCase();
$('next-chapter-status').textContent=chapter.next.status.toUpperCase();
const FLOOR=scene.floor,WORLD=scene.width;
const signalPuzzle=CONTENT.puzzles.signal;
const actors=scene.actors.map(a=>({...a,y:a.y===scene.floor?FLOOR:a.y}));
const farmsteadArt=new Image();farmsteadArt.src=window.SPOR_CONTENT.scenes[window.SPOR_CONTENT.chapters.chapter01.scene].background;
const images={};[1,5,6,7,8,9,10].forEach(n=>{const im=new Image();im.src='./assets/processed/player/player_'+String(n).padStart(3,'0')+'.png';images[n]=im});
const state=loadSave();let camera=0,last=0,tick=0,dialog=null,dialogIndex=0,near=null,started=!!state.started,journal=false,toast='',toastUntil=0,discoveryUntil=0,discoveryX=0,discoveryY=0;
const player={x:state.x??105,y:FLOOR-44,w:27,h:44,vx:0,vy:0,face:1,grounded:false,climbing:false};
const world={...scene.world,beam:{...scene.world.beam,held:!!state.beamPicked&&!state.beamPlaced,placed:!!state.beamPlaced},barnDoorOpen:!!state.barnDoorOpen,secretFound:!!state.secretFound,revealFound:!!state.revealFound};

function loadSave(){try{const s=JSON.parse(localStorage.getItem('spor-adventure-v1'));if(s&&s.version===1)return s}catch(e){}return{version:1,started:false,x:105,beamPlaced:false,barnDoorOpen:false,secretFound:false,revealFound:false}}
function save(){state.x=Math.round(player.x);state.started=started;state.updated=Date.now();try{localStorage.setItem('spor-adventure-v1',JSON.stringify(state));$('save-status').textContent='Gemt lokalt'}catch(e){$('save-status').textContent='Kunne ikke gemme'}}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));const s=canvas.height/H;W=canvas.width/s;ctx.setTransform(s,0,0,s,0,0);ctx.imageSmoothingEnabled=false}
new ResizeObserver(resize).observe(canvas);resize();
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function path(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function sx(x){return Math.round(x-camera)}
function tree(x,y,scale=1){const a=sx(x);rect(a-7*scale,y-3*scale,14*scale,43*scale,'#684936');for(const [dx,dy,w,h,col] of [[-36,-43,72,48,'#315b45'],[-28,-68,58,43,'#416c4d'],[-15,-88,35,34,'#547d56'],[-28,-26,20,20,'#527b50'],[8,-37,25,24,'#365f47']])rect(a+dx*scale,y+dy*scale,w*scale,h*scale,col);rect(a-17*scale,y-48*scale,5*scale,4*scale,'#78935c')}
function house(x,y,w,h){const a=sx(x);rect(a-8,y+h-5,w+16,10,'#4e4033');rect(a,y,w,h,'#b88d65');rect(a+7,y+7,w-14,6,'#d7b78b');path([[a-13,y+8],[a+w*.48,y-42],[a+w+13,y+8]],'#514039');path([[a-5,y+5],[a+w*.48,y-32],[a+w+5,y+5]],'#745346');rect(a+w*.17,y+27,29,30,'#71918a');rect(a+w*.17+12,y+27,4,30,'#b9b08b');rect(a+w*.69,y+27,29,30,'#71918a');rect(a+w*.69+12,y+27,4,30,'#b9b08b');rect(a+w*.43,y+h-48,34,48,'#604533');rect(a+w*.43+25,y+h-23,4,4,'#e4bd72');rect(a+5,y+9,w-10,4,'#e4c69b')}
function drawBackground(){
 if(farmsteadArt.complete&&farmsteadArt.naturalWidth){
  ctx.drawImage(farmsteadArt,-camera,-320,WORLD,1035);
  const haze=ctx.createLinearGradient(0,0,0,H);haze.addColorStop(0,'#1c30351f');haze.addColorStop(.42,'#5264480b');haze.addColorStop(1,'#283b2012');ctx.fillStyle=haze;ctx.fillRect(0,0,W,H);const light=ctx.createRadialGradient(690,125,18,690,125,570);light.addColorStop(0,'#ffe0a02a');light.addColorStop(1,'#ffe0a000');ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
 }else{
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#172b30');sky.addColorStop(.6,'#68725f');sky.addColorStop(1,'#a58a65');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 }
}function drawProps(){const a=sx(world.beam.x);if(!world.beam.placed&&!world.beam.held){rect(a,world.beam.y,world.beam.w,world.beam.h,'#79543a');rect(a+5,world.beam.y+2,world.beam.w-10,3,'#b18a60');rect(a+14,world.beam.y+7,3,3,'#4f3d2e')}
 // Barn pulley, rope and raised loft silhouette
 const px=sx(1150);rect(px-3,275,6,47,'#654c37');rect(px-19,275,38,5,'#b48b5e');rect(px-7,286,14,13,'#c7a46d');rect(px,299,2,28,'#4b4033');
 if(world.barnDoorOpen){rect(sx(963),325,8,104,'#5e4937');rect(sx(971),325,4,104,'#94704c')}
 // Movable-looking cart, trough and well
 const cx=sx(670);rect(cx-28,411,62,7,'#684c36');rect(cx-22,394,6,18,'#8e6847');rect(cx+18,394,6,18,'#8e6847');ctx.fillStyle='#302e29';ctx.beginPath();ctx.arc(cx-12,423,7,0,Math.PI*2);ctx.arc(cx+23,423,7,0,Math.PI*2);ctx.fill();
 const well=sx(560);rect(well-22,396,45,9,'#71634f');rect(well-17,378,35,20,'#80755e');rect(well-21,374,43,5,'#c0a27a');rect(well-3,350,6,25,'#6c5038');rect(well-17,350,34,4,'#6c5038');
 // Ambient drifting leaves and warm motes
 for(let i=0;i<13;i++){const x=((i*113+tick*.24)%1020)-30,y=270+Math.sin(tick*.018+i)*58;rect(x,y,3,2,i%2?'#d9b982':'#a9b78a')}
}
function drawInterestProps(){
 let x=sx(165);
 // Herb bed: keep the original readable landmark.
 rect(x-38,418,80,10,'#76563c');rect(x-34,408,72,8,'#594a35');
 for(let i=0;i<7;i++){const px=x-29+i*9;rect(px,393-(i%3)*5,4,22,'#52734a');rect(px-4,391-(i%3)*5,8,6,i%2?'#d1b16d':'#e0c47e')}
 // Lantern: taller frame, broad warm glass and a stronger pool of light.
 x=sx(610);const glow=ctx.createRadialGradient(x,390,3,x,390,76);glow.addColorStop(0,'#ffd77b70');glow.addColorStop(.5,'#ffd77b28');glow.addColorStop(1,'#ffd77b00');ctx.fillStyle=glow;ctx.fillRect(x-80,310,160,150);
 rect(x-4,357,8,80,'#694c34');rect(x-17,362,34,6,'#a17a4f');rect(x-14,369,28,37,'#b68b52');rect(x-9,373,18,28,'#f6d58a');rect(x-6,376,12,22,'#ffe9a8');rect(x-19,366,38,5,'#554637');rect(x-14,407,28,6,'#554637');rect(x-9,350,18,7,'#554637');rect(x-5,343,10,8,'#9b764c');rect(x-3,338,6,7,'#554637');
 // Muddy tracks: wider, darker ruts with raised wet edges and wheel impressions.
 x=sx(875);ctx.strokeStyle='#51432f';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(x-65,426);ctx.quadraticCurveTo(x-18,407,x+53,427);ctx.stroke();ctx.strokeStyle='#a18a65';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-61,422);ctx.quadraticCurveTo(x-18,405,x+49,423);ctx.stroke();ctx.strokeStyle='#51432f';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(x-57,442);ctx.quadraticCurveTo(x-8,423,x+59,442);ctx.stroke();ctx.strokeStyle='#b4a078';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-53,439);ctx.quadraticCurveTo(x-8,422,x+54,438);ctx.stroke();
 for(let i=0;i<7;i++){rect(x-53+i*16,429+(i%2)*8,9,4,i%2?'#c2ae88':'#8c8065');}
 // Nest: enlarged, with a clear rim, woven twigs and three eggs.
 x=sx(1265);rect(x-27,291,56,7,'#5b4432');rect(x-23,282,48,11,'#8c6745');rect(x-19,278,40,7,'#bd9866');rect(x-17,274,35,5,'#5b4432');rect(x-11,269,25,7,'#9b784d');rect(x-7,266,16,6,'#d2b37b');rect(x-8,276,6,5,'#e6d5aa');rect(x+3,275,7,5,'#e6d5aa');rect(x+12,276,6,5,'#e6d5aa');rect(x-24,286,49,3,'#c39a63');
 // Trough: larger timber basin with visible water, rim, legs and ripple.
 x=sx(1580);rect(x-37,414,74,8,'#513d2d');rect(x-31,421,8,17,'#684a35');rect(x+23,421,8,17,'#684a35');rect(x-39,395,78,23,'#8a6847');rect(x-34,398,68,15,'#76918a');rect(x-32,395,64,5,'#c29b68');rect(x-30,415,60,4,'#5e4937');rect(x-8,401,18,2,'#d8dfb0');rect(x+12,405,9,2,'#c0c99a');ctx.strokeStyle='#c9d6b0';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x-2,406,15,3,0,0,Math.PI*2);ctx.stroke();
 // Small ground-level colour and texture.
 for(const [wx,wy] of [[350,427],[392,431],[720,425],[990,429],[1375,428],[1715,427]]){const px=sx(wx);rect(px,wy,3,8,'#c5b18a');rect(px-4,wy-3,11,4,'#b97859');rect(px-2,wy-5,6,3,'#d69a6b')}
 for(const [wx,wy] of [[305,434],[535,430],[790,438],[1195,433],[1460,436],[1790,430]]){const px=sx(wx);rect(px,wy,10,4,'#8c8065');rect(px+2,wy-2,5,2,'#b5a27e')}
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
  ctx.strokeStyle='#e7c889';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+5);ctx.lineTo(x,y+12);ctx.stroke();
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
function drawCharacter(x,y,kind){const a=sx(x);if(kind==='ancestor'){ctx.save();ctx.globalAlpha=.78;rect(a-9,y-2,18,25,'#b7c8b3');rect(a-9,y+22,7,17,'#8fa99b');rect(a+2,y+22,7,17,'#8fa99b');rect(a-9,y-20,18,19,'#d7c6a4');rect(a-11,y-25,22,7,'#a5bba8');rect(a-5,y-14,3,3,'#33483e');rect(a+4,y-14,3,3,'#33483e');rect(a-8,y+1,16,16,'#c4b38e');ctx.restore()}else if(kind==='maren'){// warm, sturdy silhouette, headscarf and apron
 rect(a-10,y-2,20,26,'#6d5943');rect(a-9,y+22,7,17,'#453d35');rect(a+2,y+22,7,17,'#453d35');rect(a-10,y-20,20,19,'#d7a47b');rect(a-12,y-25,24,8,'#6a493c');rect(a-13,y-25,26,5,'#b96e54');rect(a-7,y-14,3,3,'#302f2a');rect(a+4,y-14,3,3,'#302f2a');rect(a-9,y+1,18,16,'#b6a17d');rect(a-13,y+4,5,17,'#6d5943');rect(a+9,y+4,5,17,'#6d5943');rect(a-2,y-3,4,4,'#f0d7a6');
 }else{rect(a-9,y-2,18,25,'#384e4c');rect(a-9,y+22,7,17,'#4d453d');rect(a+2,y+22,7,17,'#4d453d');rect(a-9,y-20,18,19,'#d6a77f');rect(a-11,y-25,22,7,'#4c4037');rect(a-5,y-14,3,3,'#293c3a');rect(a+4,y-14,3,3,'#293c3a');rect(a-8,y+1,16,16,'#d6b36f')}}
function drawPlayer(){const moving=Math.abs(player.vx)>8,frame=moving?[5,6,7,8,9,10][Math.floor(tick/8)%6]:1,im=images[frame],x=sx(player.x+(player.w-21)/2),y=player.y+player.h-44;if(im&&im.complete&&im.naturalWidth){ctx.save();if(player.face<0){ctx.translate(x+21,0);ctx.scale(-1,1);ctx.drawImage(im,0,y,21,44)}else ctx.drawImage(im,x,y,21,44);ctx.restore()}else drawCharacter(player.x+13,player.y+player.h-40,'johannes')}
function findNear(){let best=null,dist=Infinity;for(const a of actors){if(a.id==='barn-door'&&world.barnDoorOpen)continue;if(a.id==='pulley'&&!world.barnDoorOpen)continue;if(a.id==='secret'&&state.secretFound)continue;if(a.id==='reveal'&&state.revealFound)continue;if(a.type==='detail'&&state['found_'+a.id])continue;if(a.id==='beam'&&(world.beam.held||world.beam.placed))continue;const d=Math.hypot(player.x+player.w/2-a.x,(player.y+player.h)-(a.y??FLOOR));if(d<a.radius&&d<dist){best=a;dist=d}}return best}
function draw(){drawBackground();drawProps();drawInterestProps();drawInterestMarkers();
 // foreground grass blades
 for(let i=0;i<100;i++){const x=((i*97-camera*.75)%1050+1050)%1050-35;const y=433+(i%5)*19;rect(x,y,2,7,i%3?'#6c8458':'#8b9864')}
 // upper loft and ladder
 const lx=sx(world.ladder.x);rect(lx-9,world.ladder.top,5,FLOOR-world.ladder.top,'#775438');rect(lx+8,world.ladder.top,5,FLOOR-world.ladder.top,'#775438');for(let y=world.ladder.top+10;y<FLOOR;y+=17)rect(lx-9,y,22,4,'#bd9461');
 rect(sx(1050),300,300,9,'#76563e');rect(sx(1050),309,300,5,'#a17a52');rect(sx(1420),300,250,9,'#76563e');
 drawCharacter(420,FLOOR-41,'ancestor');
 // Ane is a memory made visible: a soft, translucent silhouette rather than a living NPC.
 {const ax=sx(420),pulse=.18+Math.sin(tick*.045)*.035;ctx.save();ctx.globalAlpha=pulse;ctx.fillStyle='#b9d8c5';ctx.beginPath();ctx.ellipse(ax,FLOOR-22,24,39,0,0,Math.PI*2);ctx.fill();ctx.restore();}
 if(world.beam.held){const bx=sx(player.x+player.w/2+player.face*23);rect(bx-25,player.y+9,50,8,'#79543a');rect(bx-19,player.y+11,38,2,'#b18a60')}
 if(world.barnDoorOpen){rect(sx(972),325,6,105,'#604632');}
 drawPlayer();
 drawInterestCue();
 if(near&&!dialog&&!journal){const px=Math.max(94,Math.min(W-94,sx(player.x+player.w/2))),py=Math.max(34,player.y-57);ctx.fillStyle='#172b32eF';ctx.fillRect(px-91,py-13,182,30);ctx.strokeStyle=near.type==='detail'?'#e6c27f':'#9eaa8d';ctx.lineWidth=1;ctx.strokeRect(px-91,py-13,182,30);ctx.textAlign='center';ctx.font='bold 11px monospace';ctx.fillStyle='#ffe5ad';ctx.fillText('E  /  TRYK BRUG',px,py-1);ctx.font='10px monospace';ctx.fillStyle='#f4e8cf';ctx.fillText(near.label.toUpperCase(),px,py+11);ctx.textAlign='left'}
 // atmospheric vignette and warm edge
 const vg=ctx.createRadialGradient(W/2,H/2,120,W/2,H/2,620);vg.addColorStop(0,'#0000');vg.addColorStop(1,'#15231d24');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 if(performance.now()<discoveryUntil){const p=(discoveryUntil-performance.now())/850;ctx.save();ctx.globalAlpha=p;ctx.strokeStyle='#ffe6a4';ctx.lineWidth=2;for(let i=0;i<8;i++){const a=i*Math.PI/4,r=17+(1-p)*25;const dx=discoveryX+Math.cos(a)*r,dy=discoveryY+Math.sin(a)*r;ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(dx+Math.cos(a)*7,dy+Math.sin(a)*7);ctx.stroke()}ctx.restore()}
 if(toast&&performance.now()<toastUntil){ctx.font='11px monospace';const tw=Math.min(W-24,Math.max(230,ctx.measureText(toast).width+28)),tx=(W-tw)/2;ctx.fillStyle='#172b32ed';ctx.fillRect(tx,18,tw,36);ctx.strokeStyle='#d8b779';ctx.strokeRect(tx,18,tw,36);ctx.fillStyle='#f6dfad';ctx.textAlign='center';ctx.fillText(toast,W/2,40);ctx.textAlign='left'}
}
function openDialog(speaker,lines,onDone){dialog={speaker,lines,onDone};dialogIndex=0;$('speaker').textContent=speaker.toUpperCase();$('line').textContent=lines[0];$('next').textContent='Videre ↗';$('dialog').hidden=false}
function advance(){if(!dialog)return;if(dialogIndex<dialog.lines.length-1){dialogIndex++;$('line').textContent=dialog.lines[dialogIndex];return}const done=dialog.onDone;dialog=null;$('dialog').hidden=true;if(done)done()}
function start(){if(started)return;$('start').hidden=true;$('transition').hidden=false;}function enterFarmstead(){if(started)return;$('transition').hidden=true;started=true;save();$('hud').hidden=false;$('game-controls').hidden=false;openDialog(chapter.opening.speaker,chapter.opening.lines,()=>{toast='GÅ MOD GÅRDEN';toastUntil=performance.now()+2400;$('objective').textContent=chapter.startObjective})}
function activatePuzzleStep(actorId){
 const step=signalPuzzle.steps.find(item=>item.actor===actorId);
 if(!step)return {ok:false,step:null};
 if(step.requires&&!state[step.requires])return {ok:false,step};
 if(!state[step.flag]){state[step.flag]=true;save()}
 return {ok:true,step};
}
function interact(){if(dialog){advance();return}if(journal){toggleJournal();return}near=findNear();if(!near)return;
 switch(near.id){
 case'keepsake':openDialog('Johannes',['Messingknappen er varm. På bagsiden er der ridset et lille mærke: en stjerne med fem skæve takker.','Det samme mærke kan anes på fotografiets hjørne. Jeg må finde ud af, hvor jeg er.']);break;
 case'lantern':if(!state.lanternLit){const step=activatePuzzleStep('lantern').step;state.found_lantern=true;save();openDialog('Johannes',['Der er olie nok. Flinten slår gnister — og lygten tænder.','Et varmt lys breder sig over gården. Et sted ovenpå svarer noget med et svagt klirr.'],()=>{$('objective').textContent=step.objective;toast='LYGTEN ER TÆNDT';toastUntil=performance.now()+2200})}else openDialog('Johannes',['Flammen står roligt. Lyset peger mod loftet.']);break;
 case'herbs':case'tracks':case'nest':case'trough':{const found=near;state['found_'+found.id]=true;save();toast='✦  '+CONTENT.discoveries[found.id].observation;toastUntil=performance.now()+3900;discoveryX=sx(found.x);discoveryY=found.id==='nest'?280:found.id==='trough'?405:found.id==='tracks'?425:400;discoveryUntil=performance.now()+850;break;}
 case'ancestor':if(!state.metAncestor){state.metAncestor=true;openDialog(CONTENT.characters.ancestor.name,CONTENT.characters.ancestor.firstMeeting,()=>{$('objective').textContent='Hent bjælken ved vognen, og brug den ved stalddøren.';save()})}else if(state.signalPulled)openDialog(CONTENT.characters.ancestor.name,CONTENT.characters.ancestor.afterPuzzle,()=>{state.ancestorRevealed=true;save()});else openDialog(CONTENT.characters.ancestor.name,CONTENT.characters.ancestor.repeat);break;
 case'beam':world.beam.held=true;state.beamPicked=true;toast='BJÆLKEN ER SAMLET OP';toastUntil=performance.now()+1800;$('objective').textContent='Placér bjælken under stalddørens kant.';save();break;
 case'barn-door':if(world.beam.held){world.beam.held=false;world.beam.placed=true;world.barnDoorOpen=true;state.beamPlaced=true;state.barnDoorOpen=true;save();openDialog('Johannes',['Den passer. Hvis jeg trykker her…','Træet giver sig med et langt knirk. Døren løfter sig lige nok til, at jeg kan komme ind.']);$('objective').textContent='Gå ind i laden, og find vej op på loftet.'}else openDialog('Stalddøren',['Den nederste kant sidder fast i jorden. Der skal noget solidt ind under den.']);break;
 case'pulley':if(!world.barnDoorOpen){openDialog('Johannes',['Jeg kan ikke nå hejseværket nedefra. Først må jeg ind i laden.']);break}{const result=activatePuzzleStep('pulley');if(!result.ok){openDialog('Johannes',['Rebet er stramt, men mekanismen er mørk. Jeg må tænde lygten i gården først.']);break}openDialog('Johannes',['Jeg trækker i rebet. Først sker der ingenting.','Så løber en vibration gennem bjælkerne — og en klokke ringer et sted langt væk.'],()=>{$('objective').textContent=result.step.objective;toast='KLOKKEN HAR LYDT';toastUntil=performance.now()+2600})}break;
 case'secret':state.secretFound=true;save();openDialog(CONTENT.secrets.loft.speaker,CONTENT.secrets.loft.lines,()=>{$('objective').textContent='Se nærmere på det skjulte rum bag høet.'});break;
 case'reveal':if(!chapter.completionPrerequisites.every(flag=>state[flag])){openDialog('Johannes',['Der er noget bag brædderne, men det føles forkert at åbne det endnu. Klokken må ringe først.']);break}state.revealFound=true;save();openDialog('Johannes',chapter.endingLines,()=>{state[chapter.endFlag]=true;$('objective').textContent=chapter.completionObjective;save();$('complete').hidden=false});break;
 default:break;
 }
}
function toggleJournal(){journal=!journal;$('journal').hidden=!journal;if(journal){$('journal-title').textContent='Det Johannes har fundet';const e=CONTENT.journal.entries;$('journal-copy').textContent=[CONTENT.journal.base,state.beamPicked&&e.beamPicked,state.lanternLit&&e.lanternLit,state.signalPulled&&e.signalPulled,state.secretFound&&e.secretFound,state.revealFound&&e.revealFound,...['herbs','lantern','tracks','nest','trough'].filter(id=>state['found_'+id]).map(id=>CONTENT.discoveries[id].journal)].filter(Boolean).map(s=>'• '+s).join('\\n')} }
function move(dt){if(!started||dialog||journal)return;const left=keys.left||touch.left,right=keys.right||touch.right,down=keys.down||touch.down;const ladder=Math.abs(player.x+player.w/2-world.ladder.x)<25&&player.y+player.h>world.ladder.top-5&&player.y<FLOOR+5;player.vx=((right?1:0)-(left?1:0))*190;if(player.vx)player.face=Math.sign(player.vx);if(ladder&&(keys.up||touch.jump||down)){player.climbing=true;player.vx=0;player.vy=down?120:-120;player.x=world.ladder.x-player.w/2;player.y+=player.vy*dt;if(player.y+player.h<=world.ladder.top){player.y=world.ladder.top-player.h;player.climbing=false;player.vy=0;player.grounded=true}if(player.y+player.h>=FLOOR){player.y=FLOOR-player.h;player.climbing=false;player.vy=0;player.grounded=true}}else{player.climbing=false;if((keys.jump||touch.jump)&&player.grounded){player.vy=-450;player.grounded=false}player.vy+=1180*dt;const oldY=player.y;player.x=Math.max(0,Math.min(WORLD-player.w,player.x+player.vx*dt));if(world.beam.held===false&&!world.beam.placed){const bx=world.beam.x;if(player.x+player.w>bx&&player.x<bx+world.beam.w&&player.y+player.h>FLOOR-18&&player.vx){player.x=player.vx>0?bx-player.w:bx+world.beam.w}}if(!world.barnDoorOpen){const doorX=1040,doorW=30;if(player.x+player.w>doorX&&player.x<doorX+doorW&&player.y+player.h>FLOOR-122){player.x=player.vx>0?doorX-player.w:doorX+doorW}}player.y+=player.vy*dt;player.grounded=false;if(player.vy>=0&&oldY+player.h<=FLOOR&&player.y+player.h>=FLOOR){player.y=FLOOR-player.h;player.vy=0;player.grounded=true}for(const plat of world.platforms.slice(1)){if(player.vy>=0&&oldY+player.h<=plat.y+3&&player.y+player.h>=plat.y&&player.x+player.w>plat.x&&player.x<plat.x+plat.w){player.y=plat.y-player.h;player.vy=0;player.grounded=true}}if(player.y>H+100){player.y=FLOOR-player.h;player.vy=0;player.grounded=true}}
 camera=Math.max(0,Math.min(WORLD-W,player.x-W*.42));near=findNear();tick+=dt*60}
function frameLoop(t){const dt=Math.min((t-last)/1000||0,.033);last=t;move(dt);draw();requestAnimationFrame(frameLoop)}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown',' ','w','a','s','d','e','j','enter'].includes(k))e.preventDefault();if(k==='arrowleft'||k==='a')keys.left=true;if(k==='arrowright'||k==='d')keys.right=true;if(k==='arrowup'||k==='w')keys.up=true;if(k==='arrowdown'||k==='s')keys.down=true;if(k===' ' )keys.jump=true;if(k==='e'||k==='enter')interact();if(k==='j')toggleJournal()});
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
// Suppress the native long-press selection/copy menu on interactive controls.
document.addEventListener('contextmenu',e=>{if(e.target.closest('button,a,[role="button"],input,select,summary,[tabindex]:not([tabindex="-1"])'))e.preventDefault()});
document.addEventListener('selectstart',e=>{if(e.target.closest('button,a,[role="button"],input,select,summary,[tabindex]:not([tabindex="-1"])'))e.preventDefault()});
$('start-btn').onclick=start;$('transition-btn').onclick=enterFarmstead;$('next').onclick=advance;$('journal-btn').onclick=toggleJournal;$('close').onclick=toggleJournal;
$('reset').onclick=()=>{if(confirm('Begynd eventyret forfra?')){localStorage.removeItem('spor-adventure-v1');location.reload()}};
if(started){$('start').hidden=true;$('hud').hidden=false;$('game-controls').hidden=false;$('objective').textContent=state.revealFound?'Du har fundet fotografiet.':'Fortsæt din udforskning af gården.'}
if(state.revealFound)$('complete').hidden=false;
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
window.addEventListener('online',()=>$('network').textContent='● Online · virker også offline');window.addEventListener('offline',()=>$('network').textContent='● Offline · du kan stadig spille');
requestAnimationFrame(frameLoop);
})();