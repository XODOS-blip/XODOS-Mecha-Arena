(async()=>{
const cv=document.getElementById('c'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
const W=800,H=450,GROUND=390,GRAV=0.55;
const PLAT=[{x:140,w:200,y:290},{x:460,w:200,y:290},{x:300,w:200,y:190}];
const chars=await (await fetch('characters.json')).json();
const imgs={};
await Promise.all(chars.flatMap(c=>Object.values(c.anims).flat()).map(src=>new Promise(r=>{const i=new Image();i.onload=r;i.onerror=r;i.src=src;imgs[src]=i;})));
const keys={};const K=(k,v)=>{keys[k]=v};
const map={KeyA:'l1',KeyD:'r1',KeyW:'j1',KeyF:'a1',ArrowLeft:'l2',ArrowRight:'r2',ArrowUp:'j2',Slash:'a2'};
addEventListener('keydown',e=>{if(map[e.code]){K(map[e.code],1);e.preventDefault()}onKey(e.code)});
addEventListener('keyup',e=>{if(map[e.code])K(map[e.code],0)});
if('ontouchstart' in window||navigator.maxTouchPoints>0)document.body.classList.add('touch');
document.querySelectorAll('.btn').forEach(b=>{
 const k=b.dataset.k,on=e=>{K(k,1);b.classList.add('on');e.preventDefault()},off=e=>{K(k,0);b.classList.remove('on');e.preventDefault()};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);});
let state='menu',sel=[0,4],twoP=false,msg='',t=0,fighters=[],shots=[],touchMenu=null;
function onKey(c){if(state==='menu'){
 if(c==='KeyA')sel[0]=(sel[0]+chars.length-1)%chars.length;if(c==='KeyD')sel[0]=(sel[0]+1)%chars.length;
 if(c==='ArrowLeft')sel[1]=(sel[1]+chars.length-1)%chars.length;if(c==='ArrowRight')sel[1]=(sel[1]+1)%chars.length;
 if(c==='KeyM'||c==='Tab')toggle2P();if(c==='Enter'||c==='Space')start();}
 else if(state==='over'&&(c==='Enter'||c==='Space'))state='menu';}
function toggle2P(){twoP=!twoP;document.body.classList.toggle('p2',twoP)}
function start(){fighters=[mk(0,sel[0],220,1,false),mk(1,sel[1],580,-1,!twoP)];shots=[];state='play';t=0;}
function mk(n,ci,x,face,cpu){const c=chars[ci];return{n,c,x,y:GROUND,vx:0,vy:0,face,hp:c.hp,max:c.hp,on:true,jumps:2,atk:0,cd:0,hit:false,stun:0,anim:0,cpu,ai:0,jp:false,k:n?['l2','r2','j2','a2']:['l1','r1','j1','a1']};}
function input(f){
 if(f.cpu){const o=fighters[1-f.n],d=o.x-f.x,ad=Math.abs(d);f.ai--;
  const r={l:0,r:0,j:0,a:0};
  if(ad>(f.c.kind==='ranged'?260:55))r[d>0?'r':'l']=1;else if(f.c.kind==='ranged'&&ad<120)r[d>0?'l':'r']=1;
  if(ad<(f.c.kind==='ranged'?400:70)&&Math.random()<0.04)r.a=1;
  if((o.y<f.y-60||Math.random()<0.006)&&f.on)r.j=1;return r;}
 return{l:keys[f.k[0]],r:keys[f.k[1]],j:keys[f.k[2]],a:keys[f.k[3]]};}
function step(f){
 const o=fighters[1-f.n],i=input(f);
 if(f.cd>0)f.cd--;if(f.stun>0)f.stun--;
 if(!f.stun&&!f.atk){
  const sp=f.c.speed;f.vx=i.l?-sp:i.r?sp:0;if(i.l)f.face=-1;if(i.r)f.face=1;
  if(i.j&&!f.jp&&f.jumps>0){f.vy=-11;f.jumps--;f.on=false}
  if(i.a&&!f.cd){f.atk=22;f.hit=false;f.cd=34;f.vx=0;}
 }else if(f.atk){f.vx*=0.8;}
 f.jp=!!i.j;
 if(f.atk){f.atk--;const ph=22-f.atk;
  if(f.c.kind==='ranged'&&ph===7)shots.push({x:f.x+f.face*30,y:f.y-f.c.height*0.55,vx:f.face*7,o:f,life:90,c:f.c.id});
  if(f.c.kind==='melee'&&!f.hit&&ph>=6&&ph<=12){const rx=f.c.id==='masterhand'?90:58;const hx=f.x+f.face*rx/2;
   if(Math.abs(o.x-hx)<rx/2+20&&Math.abs(o.y-f.y)<70){hurt(o,f,f.c.dmg);f.hit=true}}}
 f.vy+=GRAV;f.x+=f.vx;const py=f.y;f.y+=f.vy;f.on=false;
 if(f.y>=GROUND){f.y=GROUND;f.vy=0;f.on=true}
 else if(f.vy>0)for(const p of PLAT)if(f.x>p.x&&f.x<p.x+p.w&&py<=p.y&&f.y>=p.y){f.y=p.y;f.vy=0;f.on=true}
 if(f.on)f.jumps=2;
 f.x=Math.max(30,Math.min(W-30,f.x));f.anim++;}
function hurt(v,by,d){v.hp=Math.max(0,v.hp-d);v.stun=14;v.vx=by.face*6;v.vy=-5;v.on=false;v.atk=0;}
function stepShots(){for(const s of shots){s.x+=s.vx;s.life--;const v=fighters[1-s.o.n];
 if(v.hp>0&&Math.abs(v.x-s.x)<24&&Math.abs((v.y-v.c.height/2)-s.y)<v.c.height/2){hurt(v,s.o,6);s.life=0}}
 shots=shots.filter(s=>s.life>0&&s.x>-20&&s.x<W+20);}
function draw(f){
 const c=f.c;let an='idle',fr=0;
 if(f.stun){an='idle'}else if(f.atk){an='attack';fr=Math.floor((22-f.atk)/(22/c.anims.attack.length))}
 else if(!f.on){an='jump';fr=f.vy<0?0:c.anims.jump.length-1}
 else if(f.vx){an='run';fr=Math.floor(f.anim/5)}else fr=Math.floor(f.anim/12);
 const list=c.anims[an];const im=imgs[list[fr%list.length]];if(!im||!im.width)return;
 const sc=c.height/c.idleH,w=im.width*sc,h=im.height*sc;
 g.save();g.translate(f.x,f.y);if((f.face<0)!==c.flip)g.scale(-1,1);
 if(f.stun&&f.anim%4<2)g.globalAlpha=.5;
 g.drawImage(im,-w/2,-h,w,h);g.restore();}
function bar(f,x,al){const w=300;g.fillStyle='#222';g.fillRect(x,16,w,16);g.fillStyle=f.hp>f.max*.3?'#3ddc84':'#ff5252';
 const fw=w*f.hp/f.max;g.fillRect(al<0?x+w-fw:x,16,fw,16);g.strokeStyle='#fff';g.strokeRect(x,16,w,16);
 g.fillStyle='#fff';g.font='14px sans-serif';g.textAlign=al<0?'right':'left';g.fillText(f.c.name+(f.cpu?' (CPU)':''),al<0?x+w:x,48);}
function arena(){g.fillStyle='#141a2b';g.fillRect(0,0,W,H);g.fillStyle='#1f2a48';g.fillRect(0,GROUND,W,H-GROUND);
 g.fillStyle='#3b4a7a';g.fillRect(0,GROUND,W,4);for(const p of PLAT){g.fillStyle='#4b5d94';g.fillRect(p.x,p.y,p.w,10);}}
function menu(){arena();g.fillStyle='#fff';g.textAlign='center';g.font='bold 34px sans-serif';g.fillText('XODOS MECHA ARENA',W/2,60);
 g.font='16px sans-serif';g.fillText('Demo privada · toca el nombre para cambiar de luchador',W/2,86);
 [0,1].forEach(n=>{const c=chars[sel[n]],x=n?600:200;const list=c.anims.idle,im=imgs[list[Math.floor(t/12)%list.length]];
  if(im&&im.width){const sc=c.height/c.idleH,w=im.width*sc,h=im.height*sc;g.save();g.translate(x,300);if((n?1:-1)>0===!c.flip){}if(n)g.scale(-1,1);g.drawImage(im,-w/2,-h,w,h);g.restore();}
  g.fillStyle='#ffd54a';g.font='bold 22px sans-serif';g.fillText('◀ '+c.name+' ▶',x,340);g.fillStyle='#aaa';g.font='14px sans-serif';
  g.fillText(n===0?'JUGADOR 1':(twoP?'JUGADOR 2':'CPU'),x,130);});
 g.fillStyle='#fff';g.font='bold 22px sans-serif';g.fillText('[ '+(twoP?'2 JUGADORES':'1 JUGADOR vs CPU')+' ]',W/2,380);
 g.fillStyle='#3ddc84';g.fillRect(W/2-90,400,180,40);g.fillStyle='#000';g.fillText('¡JUGAR!',W/2,429);
 touchMenu=[{x:120,y:315,w:160,h:35,f:()=>sel[0]=(sel[0]+1)%chars.length},{x:520,y:315,w:160,h:35,f:()=>sel[1]=(sel[1]+1)%chars.length},
  {x:W/2-130,y:355,w:260,h:35,f:toggle2P},{x:W/2-90,y:400,w:180,h:40,f:start}];}
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 if(state==='over'){state='menu';return}if(state!=='menu')return;
 for(const b of touchMenu||[])if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h){b.f();break}});
function fit(){const s=Math.min(innerWidth/W,innerHeight/H);cv.style.width=W*s+'px';cv.style.height=H*s+'px'}
addEventListener('resize',fit);fit();
function loop(){t++;
 if(state==='menu')menu();
 else{arena();if(state==='play'){fighters.forEach(step);stepShots();
   const dead=fighters.find(f=>f.hp<=0);if(dead){state='over';msg=fighters[1-dead.n].c.name+' gana';}}
  fighters.forEach(draw);
  for(const s of shots){g.fillStyle=s.c==='samus'?'#ffb74d':s.c==='mewtwo'?'#b46bff':'#4fc3f7';g.beginPath();g.arc(s.x,s.y,9,0,7);g.fill();}
  bar(fighters[0],20,1);bar(fighters[1],W-320,-1);
  if(state==='over'){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='center';g.font='bold 40px sans-serif';g.fillText(msg,W/2,H/2);g.font='18px sans-serif';g.fillText('Toca o pulsa Enter para volver al menú',W/2,H/2+36);}}
 requestAnimationFrame(loop);}
loop();
})();
