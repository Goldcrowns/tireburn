let p,keys={},run=false,view1=false,audio,lives,score,inv,dist,acc=0;
function reset(){p=newCar();lives=3;score=dist=0;inv=2;traffics.forEach(t=>S.remove(t.g));traffics=newTraffic(0);traffics.forEach(mesh)}
reset();
function horn(){if(run)shot('horn')}
function press(k,d){keys[k]=d;if(d&&k=='KeyC')view1=!view1;if(d&&k=='KeyH')horn()}
onkeydown=e=>{if(/Arrow|Space/.test(e.code))e.preventDefault();if(!e.repeat)press(e.code,true)};onkeyup=e=>press(e.code,false);onblur=()=>keys={};
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=()=>press(b.dataset.k,true);b.onpointerup=b.onpointercancel=b.onpointerleave=()=>press(b.dataset.k,false)});
$('go').onclick=()=>{if(p.lives<1)reset();sound();run=true;$('menu').style.display='none';$('go').blur()};

const on=(...a)=>a.some(k=>keys[k])?1:0;
function step(){
 const i={gas:on('ArrowUp','KeyW'),brk:on('ArrowDown','KeyS'),turn:on('ArrowLeft','KeyA')-on('ArrowRight','KeyD'),hb:on('Space'),nos:on('ShiftLeft','ShiftRight')};
 const s0=p.s;physics(p,i);
  // bariyer teması: yalnızca ses, fizik değişmez
  const wall=Math.abs(p.x)===9.2||Math.abs(p.x)===1.7;if(wall&&!p.wall&&Math.abs(p.v)>3)shot('crash',.5);p.wall=wall;
 traffic(traffics,p,DT);inv-=DT;const d=Math.max(0,p.s-s0);dist+=d;score+=d;
 for(const t of traffics){const dx=t.x-p.x,ds=t.s-(p.s-.11),wid=.86+t.w/2+Math.abs(Math.sin(p.h))*2,len=2.85+t.L/2;
  if(Math.abs(dx)<wid&&Math.abs(ds)<len){
   // çarpışma: iç içe geçmeyi ayır, hızı karşı aracın hızına göre değiştir
   const other=t.cur*dirOf(t.lane);if(inv<0){lives--;inv=2;score=Math.max(0,score-200);shot('crash',1,true);p.v=cl(other*.5-p.v*.2,-3,VMAX)}
   p.x-=Math.sign(dx||1)*2*DT;t.s+=Math.sign(ds||1)*6*DT;
   if(lives<1){run=false;$('msg').textContent=`Kaza! Skor ${score|0}, mesafe ${dist|0} m`;$('go').textContent='Tekrar dene';$('menu').style.display='flex'}}
  if(!t.passed&&ds<-len&&p.v>1){t.passed=true;if(inv<0)score+=Math.abs(dx)<wid+.8?150:100}}
}
let last=0,left=0;const eye=new T.Vector3(),look=new T.Vector3(),cp=new T.Vector3(0,5,-12);let cz=0;
const wy={};
R.setAnimationLoop(ms=>{const dt=Math.min((ms-last)/1000,.1);last=ms;if(run){left+=dt;while(left>=DT){step();left-=DT}}
 roadUpdate(p.s);place(car,p.s,p.x,p.y);
 const yaw=car.rotation.y;car.rotation.y+=p.h;car.rotation.x+=p.pit;car.rotation.z=p.rol;
 parts.SteeringWheel.rotation.y=p.steer*4;
 ['FL','FR','RL','RR'].forEach((k,n)=>{const w=parts['Wheel_'+k],o=n<2?parts['Steer_'+k]:w;wy[k]??=o.position.y;
  o.position.y=wy[k]+cl(p.w[n]-p.y-p.pit*-WH[n][1]-p.rol*WH[n][0],-.08,.08);w.rotation.x=n<2?p.spin:p.rs;if(n<2)o.rotation.y=p.steer});
 car.visible=!(inv>0&&run&&ms%200<70);
 for(const t of traffics){place(t.g,t.s,t.x);if(dirOf(t.lane)<0)t.g.rotateY(Math.PI)}
 car.updateMatrixWorld();
 if(view1){car.localToWorld(eye.set(0,2.4,-.75));car.localToWorld(look.set(0,1.5,5));C.position.copy(eye)}
 else{const a=yaw+p.h*.6;eye.set(car.position.x-Math.sin(a)*9.5,car.position.y+4.2,car.position.z-Math.cos(a)*9.5);cp.z+=car.position.z-cz;cp.lerp(eye,1-Math.exp(-6*dt));C.position.copy(cp);look.set(car.position.x+Math.sin(a)*4,car.position.y+1.4,car.position.z+Math.cos(a)*4)}
 cz=car.position.z;C.lookAt(look);
 sun.position.copy(car.position).add(eye.set(8,16,-6));sun.target.position.copy(car.position);
 flames.forEach(f=>{f.visible=p.nos&&run;f.scale.y=.7+Math.random()*.6});
  C.fov+=((p.nos&&run?76:65)-C.fov)*.08;C.updateProjectionMatrix();
  $('nos').style.width=p.nf+'%';$('dial').style.setProperty('--v',Math.abs(p.v)/VMAX);
  if(audio)mix(on('ArrowUp','KeyW'),on('ArrowDown','KeyS'));
 $('spd').textContent=Math.abs(p.v*3.6)|0;$('gear').textContent=(p.v<-.2?'Vites R':p.v<.2?'Vites N':'Vites '+Math.min(6,1+(p.v/4.7|0)))+' · '+p.surf;
 $('score').textContent=`Skor ${score|0} | ${dist|0} m | Can ${lives}`;$('cam').textContent=view1?'Sürücü kamerası':'Takip kamerası';
 R.render(S,C)});
