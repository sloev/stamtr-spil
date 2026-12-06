(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');
const W=960,H=540,FLOOR=438,WORLD=1840;
const keys={left:false,right:false,jump:false,up:false,down:false},touch={left:false,right:false,jump:false,down:false};
const images={};[1,5,6,7,8,9,10].forEach(n=>{const im=new Image();im.src='./assets/processed/player/player_'+String(n).padStart(3,'0')+'.png';images[n]=im});
const state=loadSave();let camera=0,last=0,tick=0,dialog=null,dialogIndex=0,near=null,started=!!state.started,journal=false,toast='',toastUntil=0;
const player={x:state.x||105,y:FLOOR-44,w:27,h:44,vx:0,vy:0,face:1,grounded:false,climbing:false};
const world={platforms:[{x:0,y:FLOOR,w:WORLD,h:100},{x:1050,y:300,w:300,h:18},{x:1420,y:300,w:250,h:18}],ladder:{x:1090,top:300,bottom:FLOOR},beam:{x:755,y:FLOOR-13,w:74,h:13,held:!!state.beamPlaced,placed:!!state.beamPlaced},barnDoorOpen:!!state.barnDoorOpen,secretFound:!!state.secretFound,revealFound:!!state.revealFound};
const actors=[
{id:'maren',type:'person',x:420,y:FLOOR,label:'Maren',radius:72},
{id:'beam',type:'beam',x:755,y:FLOOR,label:'En løs egetræsbjælke',radius:54},
{id:'barn-door',type:'door',x:965,y:FLOOR,label:'Den fastklemte stalddør',radius:72},
{id:'pulley',type:'pulley',x:1150,y:300,label:'Loftets hejseværk',radius:70},
{id:'secret',type:'secret',x:1515,y:300,label:'En løs gulvplanke',radius:48},
{id:'reveal',type:'reveal',x:1645,y:300,label:'Noget gemt bag brædderne',radius:65},
{id:'keepsake',type:'keepsake',x:270,y:FLOOR,label:'Johannes’ messingknap',radius:48}
];
function loadSave(){try{const s=JSON.parse(localStorage.getItem('spor-adventure-v1'));if(s&&s.version===1)return s}catch(e){}return{version:1,started:false,x:105,beamPlaced:false,barnDoorOpen:false,secretFound:false,revealFound:false}}
function save(){state.x=Math.round(player.x);state.started=started;state.updated=Date.now();try{localStorage.setItem('spor-adventure-v1',JSON.stringify(state));$('save-status').textContent='Gemt lokalt'}catch(e){$('save-status').textContent='Kunne ikke gemme'}}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));const s=Math.min(canvas.width/W,canvas.height/H);ctx.setTransform(s,0,0,s,(canvas.width-W*s)/2,(canvas.height-H*s)/2);ctx.imageSmoothingEnabled=false}
new ResizeObserver(resize).observe(canvas);resize();
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function path(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function sx(x){return Math.round(x-camera)}
function tree(x,y,scale=1){const a=sx(x);rect(a-7*scale,y-3*scale,14*scale,43*scale,'#684936');for(const [dx,dy,w,h,col] of [[-36,-43,72,48,'#315b45'],[-28,-68,58,43,'#416c4d'],[-15,-88,35,34,'#547d56'],[-28,-26,20,20,'#527b50'],[8,-37,25,24,'#365f47']])rect(a+dx*scale,y+dy*scale,w*scale,h*scale,col);rect(a-17*scale,y-48*scale,5*scale,4*scale,'#78935c')}
function house(x,y,w,h){const a=sx(x);rect(a-8,y+h-5,w+16,10,'#4e4033');rect(a,y,w,h,'#b88d65');rect(a+7,y+7,w-14,6,'#d7b78b');path([[a-13,y+8],[a+w*.48,y-42],[a+w+13,y+8]],'#514039');path([[a-5,y+5],[a+w*.48,y-32],[a+w+5,y+5]],'#745346');rect(a+w*.17,y+27,29,30,'#71918a');rect(a+w*.17+12,y+27,4,30,'#b9b08b');rect(a+w*.69,y+27,29,30,'#71918a');rect(a+w*.69+12,y+27,4,30,'#b9b08b');rect(a+w*.43,y+h-48,34,48,'#604533');rect(a+w*.43+25,y+h-23,4,4,'#e4bd72');rect(a+5,y+9,w-10,4,'#e4c69b')}
function drawBackground(){const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#789a9b');sky.addColorStop(.55,'#b7b995');sky.addColorStop(1,'#e2c18b');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // Distant Danish fields, hedgerows and wind-softened sky
 for(let i=0;i<8;i++){const x=((i*270-camera*.12)%1250+1250)%1250-120;path([[x,295],[x+65,252],[x+138,274],[x+215,238],[x+285,295]],i%2?'#81977d':'#8ba087')}
 rect(0,330,W,110,'#899e77');path([[0,386],[260,350],[490,375],[760,344],[960,366],[960,540],[0,540]],'#a6a17a');
 for(let i=0;i<6;i++){const x=((i*390-camera*.22)%1400+1400)%1400-80;rect(x,324,9,110,'#557457');rect(x-25,308,62,43,'#557457');rect(x-15,288,42,30,'#64845c')}
 // Distant farmhouse and barn
 house(175,274,185,164);house(1190,265,280,173);
 // Main farm buildings
 house(355,292,166,146);const b=sx(855);rect(b,286,360,152,'#826449');rect(b-8,280,376,12,'#b08a61');path([[b-18,288],[b+174,208],[b+376,288]],'#4e423a');path([[b-8,286],[b+174,220],[b+366,286]],'#735442');
 // Barn doors, timber braces and loft windows
 rect(b+28,325,125,113,'#503f35');rect(b+160,325,125,113,'#503f35');rect(b+35,331,111,101,'#79543f');rect(b+167,331,111,101,'#79543f');
 for(let x of [b+48,b+274]){rect(x,330,7,103,'#b18a5e');rect(x+14,330,5,103,'#b18a5e')}
 rect(b+155,263,48,29,'#3e4b43');rect(b+162,269,34,16,'#a8b1a0');
 // Yard path, wheel ruts and flagstones
 path([[0,453],[250,421],[540,432],[760,404],[960,424],[960,540],[0,540]],'#c0a77d');
 for(let i=0;i<22;i++){const x=sx(i*93+25);rect(x,466+(i%3)*8,36,3,'#9b8b68');rect(x+7,472+(i%3)*8,22,2,'#d4bd8e')}
 // Fence and orchard
 for(let x=45;x<760;x+=48){const a=sx(x);rect(a,390,5,53,'#70513b');rect(a+17,390,5,53,'#70513b');rect(a-2,402,26,5,'#98734e');rect(a-2,423,26,5,'#98734e')}
 tree(70,390,.85);tree(590,390,1.15);tree(720,390,.75);tree(1570,390,1.1);tree(1780,390,.8);
 // Garden beds, laundry line and lived-in props
 for(let x=250;x<345;x+=20){const a=sx(x);rect(a,415,13,7,'#506c43');rect(a+5,407,4,9,'#7c9a60');rect(a+8,411,5,5,'#d9b17a')}
 const line=sx(540);rect(line,315,4,112,'#70513b');rect(line+125,315,4,112,'#70513b');rect(line,321,129,2,'#d9d1b6');for(let i=0;i<3;i++){rect(line+20+i*34,323,20,29,i===1?'#a66e58':'#d6c6a2');rect(line+23+i*34,326,14,22,'#e0d1b0')}
 // Windmill silhouette beyond the fields
 const wx=sx(700);rect(wx,195,9,112,'#75614a');path([[wx-17,197],[wx+4,166],[wx+25,197]],'#665542');for(let i=0;i<4;i++){ctx.save();ctx.translate(wx+4,180);ctx.rotate(tick*.001+i*Math.PI/2);rect(-2,-62,4,62,'#d5c7a2');rect(-3,-62,6,19,'#f0dfb8');ctx.restore()}
 // Warm light from windows
 rect(sx(378),326,9,19,'#e9bd73');rect(sx(485),326,9,19,'#e9bd73');
}
function drawProps(){const a=sx(world.beam.x);if(!world.beam.placed&&!world.beam.held){rect(a,world.beam.y,world.beam.w,world.beam.h,'#79543a');rect(a+5,world.beam.y+2,world.beam.w-10,3,'#b18a60');rect(a+14,world.beam.y+7,3,3,'#4f3d2e')}
 // Barn pulley, rope and raised loft silhouette
 const px=sx(1150);rect(px-3,275,6,47,'#654c37');rect(px-19,275,38,5,'#b48b5e');rect(px-7,286,14,13,'#c7a46d');rect(px,299,2,28,'#4b4033');
 if(world.barnDoorOpen){rect(sx(963),325,8,104,'#5e4937');rect(sx(971),325,4,104,'#94704c')}
 // Movable-looking cart, trough and well
 const cx=sx(670);rect(cx-28,411,62,7,'#684c36');rect(cx-22,394,6,18,'#8e6847');rect(cx+18,394,6,18,'#8e6847');ctx.fillStyle='#302e29';ctx.beginPath();ctx.arc(cx-12,423,7,0,Math.PI*2);ctx.arc(cx+23,423,7,0,Math.PI*2);ctx.fill();
 const well=sx(560);rect(well-22,396,45,9,'#71634f');rect(well-17,378,35,20,'#80755e');rect(well-21,374,43,5,'#c0a27a');rect(well-3,350,6,25,'#6c5038');rect(well-17,350,34,4,'#6c5038');
 // Ambient drifting leaves and warm motes
 for(let i=0;i<13;i++){const x=((i*113+tick*.24)%1020)-30,y=270+Math.sin(tick*.018+i)*58;rect(x,y,3,2,i%2?'#d9b982':'#a9b78a')}
}
function drawCharacter(x,y,kind){const a=sx(x);if(kind==='maren'){// warm, sturdy silhouette, headscarf and apron
 rect(a-10,y-2,20,26,'#6d5943');rect(a-9,y+22,7,17,'#453d35');rect(a+2,y+22,7,17,'#453d35');rect(a-10,y-20,20,19,'#d7a47b');rect(a-12,y-25,24,8,'#6a493c');rect(a-13,y-25,26,5,'#b96e54');rect(a-7,y-14,3,3,'#302f2a');rect(a+4,y-14,3,3,'#302f2a');rect(a-9,y+1,18,16,'#b6a17d');rect(a-13,y+4,5,17,'#6d5943');rect(a+9,y+4,5,17,'#6d5943');rect(a-2,y-3,4,4,'#f0d7a6');
 }else{rect(a-9,y-2,18,25,'#384e4c');rect(a-9,y+22,7,17,'#4d453d');rect(a+2,y+22,7,17,'#4d453d');rect(a-9,y-20,18,19,'#d6a77f');rect(a-11,y-25,22,7,'#4c4037');rect(a-5,y-14,3,3,'#293c3a');rect(a+4,y-14,3,3,'#293c3a');rect(a-8,y+1,16,16,'#d6b36f')}}
function drawPlayer(){const moving=Math.abs(player.vx)>8,frame=moving?[5,6,7,8,9,10][Math.floor(tick/8)%6]:1,im=images[frame],x=sx(player.x+(player.w-21)/2),y=player.y+player.h-44;if(im&&im.complete&&im.naturalWidth){ctx.save();if(player.face<0){ctx.translate(x+21,0);ctx.scale(-1,1);ctx.drawImage(im,0,y,21,44)}else ctx.drawImage(im,x,y,21,44);ctx.restore()}else drawCharacter(player.x+13,player.y+player.h-40,'johannes')}
function findNear(){let best=null,dist=Infinity;for(const a of actors){if(a.id==='barn-door'&&world.barnDoorOpen)continue;if(a.id==='pulley'&&!world.barnDoorOpen)continue;if(a.id==='secret'&&state.secretFound)continue;if(a.id==='reveal'&&state.revealFound)continue;if(a.id==='beam'&&(world.beam.held||world.beam.placed))continue;const d=Math.hypot(player.x+player.w/2-a.x,(player.y+player.h)-(a.y??FLOOR));if(d<a.radius&&d<dist){best=a;dist=d}}return best}
function draw(){drawBackground();drawProps();
 // foreground grass blades
 for(let i=0;i<100;i++){const x=((i*97-camera*.75)%1050+1050)%1050-35;const y=433+(i%5)*19;rect(x,y,2,7,i%3?'#6c8458':'#8b9864')}
 // upper loft and ladder
 const lx=sx(world.ladder.x);rect(lx-9,world.ladder.top,5,FLOOR-world.ladder.top,'#775438');rect(lx+8,world.ladder.top,5,FLOOR-world.ladder.top,'#775438');for(let y=world.ladder.top+10;y<FLOOR;y+=17)rect(lx-9,y,22,4,'#bd9461');
 rect(sx(1050),300,300,9,'#76563e');rect(sx(1050),309,300,5,'#a17a52');rect(sx(1420),300,250,9,'#76563e');
 drawCharacter(420,FLOOR-41,'maren');if(!world.beam.held&&!world.beam.placed)drawProps();
 if(world.beam.held){const bx=sx(player.x+player.w/2+player.face*23);rect(bx-25,player.y+9,50,8,'#79543a');rect(bx-19,player.y+11,38,2,'#b18a60')}
 if(world.barnDoorOpen){rect(sx(972),325,6,105,'#604632');}
 drawPlayer();
 if(near&&!dialog&&!journal){ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillStyle='#172c2a';ctx.fillText('E',sx(near.x),player.y-15);ctx.fillStyle='#f8e6bd';ctx.fillText('E  '+near.label.toUpperCase(),sx(near.x),player.y-30);ctx.textAlign='left'}
 // atmospheric vignette and warm edge
 const vg=ctx.createRadialGradient(W/2,H/2,120,W/2,H/2,620);vg.addColorStop(0,'#0000');vg.addColorStop(1,'#15231d55');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 if(toast&&performance.now()<toastUntil){ctx.fillStyle='#172b32dd';ctx.fillRect(300,24,360,34);ctx.fillStyle='#f0d5a0';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText(toast,480,46);ctx.textAlign='left'}
}
function openDialog(speaker,lines,onDone){dialog={speaker,lines,onDone};dialogIndex=0;$('speaker').textContent=speaker.toUpperCase();$('line').textContent=lines[0];$('next').textContent='Videre ↗';$('dialog').hidden=false}
function advance(){if(!dialog)return;if(dialogIndex<dialog.lines.length-1){dialogIndex++;$('line').textContent=dialog.lines[dialogIndex];return}const done=dialog.onDone;dialog=null;$('dialog').hidden=true;if(done)done()}
function start(){if(started)return;$('start').hidden=true;$('transition').hidden=false;}function enterFarmstead(){if(started)return;$('transition').hidden=true;started=true;save();$('hud').hidden=false;openDialog('Johannes',['Det var bare en gammel knap. Men da jeg holdt den mod fotografiet, blev lyden fra huset pludselig helt tæt på.','Som om nogen stod på den anden side af døren. Og ventede.'],()=>{toast='GÅ MOD GÅRDEN';toastUntil=performance.now()+2400;$('objective').textContent='Find ud af, hvem der kalder fra gården.'})}
function interact(){if(dialog){advance();return}if(journal){toggleJournal();return}near=findNear();if(!near)return;
 switch(near.id){
 case'keepsake':openDialog('Johannes',['Messingknappen er varm. På bagsiden er der ridset et lille mærke: en stjerne med fem skæve takker.','Det samme mærke kan anes på fotografiets hjørne. Jeg må finde ud af, hvor jeg er.']);break;
 case'maren':if(!state.metMaren){state.metMaren=true;openDialog('Maren',['Nå! Der er du jo. Jeg troede næsten, du var stukket af med vinden.','Hvis du er kommet for at hjælpe, så kig på stalddøren. Den har sat sig fast igen.','Der ligger en bjælke ved vognen. Vi kan bruge den som vægtstang. Men pas på tæerne — de er sværere at erstatte end en dør.'],()=>{$('objective').textContent='Hent bjælken ved vognen, og brug den ved stalddøren.';save()})}else if(!world.barnDoorOpen)openDialog('Maren',['En bjælke under kanten — så kan vi løfte døren fri.','Jeg ville selv gøre det, men nogen skal jo holde øje med, at du ikke får storhedsvanvid.']);else openDialog('Maren',['Se dér! Det var bedre end at sparke til den.','Loftet har ikke været åbnet i årevis. Hvis du hører noget deroppe, så er det nok bare huset, der sukker.']);break;
 case'beam':world.beam.held=true;state.beamPicked=true;toast='BJÆLKEN ER SAMLET OP';toastUntil=performance.now()+1800;$('objective').textContent='Placér bjælken under stalddørens kant.';save();break;
 case'barn-door':if(world.beam.held){world.beam.held=false;world.beam.placed=true;world.barnDoorOpen=true;state.beamPlaced=true;state.barnDoorOpen=true;save();openDialog('Johannes',['Den passer. Hvis jeg trykker her…','Træet giver sig med et langt knirk. Døren løfter sig lige nok til, at jeg kan komme ind.']);$('objective').textContent='Gå ind i laden, og find vej op på loftet.'}else openDialog('Stalddøren',['Den nederste kant sidder fast i jorden. Der skal noget solidt ind under den.']);break;
 case'pulley':openDialog('Johannes',['Et gammelt hejseværk. Rebet forsvinder op gennem loftet.','Krogen mangler — men rebet er stadig spændt. Jeg kan måske bruge det til at trække den løse loftslem fri.'],()=>{state.pulleySeen=true;save();$('objective').textContent='Undersøg loftet og lyt efter, hvor trækket kommer fra.'});break;
 case'secret':state.secretFound=true;save();openDialog('Johannes',['Brættet er løst. Under det ligger en lille stofpose.','En messingnøgle og en lap papir med den samme skæve stjerne. Det må være gemt med vilje.'],()=>{$('objective').textContent='Se nærmere på det skjulte rum bag høet.'});break;
 case'reveal':state.revealFound=true;save();openDialog('Johannes',['Der er et fotografi bag brædderne. En ung mand står ved gårdens port — med hånden på skulderen af en dreng.','På bagsiden står der kun: “Til den, der kommer efter os. Se efter stjernen, når huset tier.”','Det er det samme mærke som på min knap. Jeg er ikke bare et sted i fortiden. Jeg er blevet ledt hertil.'],()=>{$('objective').textContent='Maren vil vide, hvad du fandt. Kapitel 1 er på vej videre.';save();$('complete').hidden=false});break;
 default:break;
 }
}
function toggleJournal(){journal=!journal;$('journal').hidden=!journal;if(journal){$('journal-title').textContent='Det Johannes har fundet';$('journal-copy').textContent=[state.beamPicked?'• En bjælke blev brugt til at få stalddøren fri.':'• Johannes er ankommet til en ukendt gård.',state.secretFound?'• En skjult pose med en nøgle og et stjernemærke.':'',state.revealFound?'• Et fotografi med en besked til den, der kommer efter.':''].filter(Boolean).join('\n')} }
function move(dt){if(!started||dialog||journal)return;const left=keys.left||touch.left,right=keys.right||touch.right,down=keys.down||touch.down;const ladder=Math.abs(player.x+player.w/2-world.ladder.x)<25&&player.y+player.h>world.ladder.top-5&&player.y<FLOOR+5;player.vx=((right?1:0)-(left?1:0))*190;if(player.vx)player.face=Math.sign(player.vx);if(ladder&&(keys.up||touch.jump||down)){player.climbing=true;player.vx=0;player.vy=down?120:-120;player.x=world.ladder.x-player.w/2;player.y+=player.vy*dt;if(player.y+player.h<=world.ladder.top){player.y=world.ladder.top-player.h;player.climbing=false;player.vy=0;player.grounded=true}if(player.y+player.h>=FLOOR){player.y=FLOOR-player.h;player.climbing=false;player.vy=0;player.grounded=true}}else{player.climbing=false;if((keys.jump||touch.jump)&&player.grounded){player.vy=-450;player.grounded=false}player.vy+=1180*dt;const oldY=player.y;player.x=Math.max(0,Math.min(WORLD-player.w,player.x+player.vx*dt));if(world.beam.held===false&&!world.beam.placed){const bx=world.beam.x;if(player.x+player.w>bx&&player.x<bx+world.beam.w&&player.y+player.h>FLOOR-18&&player.vx){player.x=player.vx>0?bx-player.w:bx+world.beam.w}}if(!world.barnDoorOpen){const doorX=950,doorW=30;if(player.x+player.w>doorX&&player.x<doorX+doorW&&player.y+player.h>FLOOR-122){player.x=player.vx>0?doorX-player.w:doorX+doorW}}player.y+=player.vy*dt;player.grounded=false;if(player.vy>=0&&oldY+player.h<=FLOOR&&player.y+player.h>=FLOOR){player.y=FLOOR-player.h;player.vy=0;player.grounded=true}for(const plat of world.platforms.slice(1)){if(player.vy>=0&&oldY+player.h<=plat.y+3&&player.y+player.h>=plat.y&&player.x+player.w>plat.x&&player.x<plat.x+plat.w){player.y=plat.y-player.h;player.vy=0;player.grounded=true}}if(player.y>H+100){player.y=FLOOR-player.h;player.vy=0;player.grounded=true}}
 camera=Math.max(0,Math.min(WORLD-W,player.x-W*.42));near=findNear();tick+=dt*60}
function frameLoop(t){const dt=Math.min((t-last)/1000||0,.033);last=t;move(dt);draw();requestAnimationFrame(frameLoop)}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown',' ','w','a','s','d','e','j','enter'].includes(k))e.preventDefault();if(k==='arrowleft'||k==='a')keys.left=true;if(k==='arrowright'||k==='d')keys.right=true;if(k==='arrowup'||k==='w')keys.up=true;if(k==='arrowdown'||k==='s')keys.down=true;if(k===' ' )keys.jump=true;if(k==='e'||k==='enter')interact();if(k==='j')toggleJournal()});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')keys.left=false;if(k==='arrowright'||k==='d')keys.right=false;if(k==='arrowup'||k==='w')keys.up=false;if(k==='arrowdown'||k==='s')keys.down=false;if(k===' ')keys.jump=false});
window.addEventListener('blur',()=>{Object.keys(keys).forEach(k=>keys[k]=false);Object.keys(touch).forEach(k=>touch[k]=false)});
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();if(k==='use')interact();else touch[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,e=>{e.preventDefault();touch[k]=false}))});
$('start-btn').onclick=start;$('transition-btn').onclick=enterFarmstead;$('next').onclick=advance;$('journal-btn').onclick=toggleJournal;$('close').onclick=toggleJournal;
$('reset').onclick=()=>{if(confirm('Begynd eventyret forfra?')){localStorage.removeItem('spor-adventure-v1');location.reload()}};
if(started){$('start').hidden=true;$('hud').hidden=false;$('objective').textContent=state.revealFound?'Du har fundet fotografiet.':'Fortsæt din udforskning af gården.'}
if(state.revealFound)$('complete').hidden=false;
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
window.addEventListener('online',()=>$('network').textContent='● Online · virker også offline');window.addEventListener('offline',()=>$('network').textContent='● Offline · du kan stadig spille');
requestAnimationFrame(frameLoop);
})();