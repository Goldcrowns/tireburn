// DOM'suz çekirdek: yol, fizik, trafik (x: yol merkezinden yana, +sol; s: yol boyunca)
const LANES=[-6.1,-2.6,2.6,6.1],DT=1/120,VMAX=100/3.6,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const cx=s=>22*Math.sin(s/170),hy=s=>3.5*Math.sin(s/130),slope=s=>(hy(s+.5)-hy(s-.5)),curv=s=>-22/28900*Math.sin(s/170);
const muddy=s=>((s%470)+470)%470>440;
function surf(s,x){if(muddy(s)&&x<-4.4)return{n:'çamur',mu:.28,roll:1.2,b:.05};if(Math.abs(x)>7.85)return{n:'çakıl',mu:.55,roll:.6,b:.04};return{n:'asfalt',mu:.9,roll:.18,b:.006}}
const WH=[[.58,1.49],[-.58,1.49],[.66,-1.85],[-.66,-1.85]];
const newCar=()=>({x:-2.6,s:0,h:0,v:0,vy:0,r:0,steer:0,spin:0,rs:0,y:0,vyy:0,pit:0,pv:0,rol:0,rv:0,w:[0,0,0,0],slip:false,ax:0,nf:100,nos:false,surf:'asfalt'});
function physics(p,i){
 const f=surf(p.s,p.x),av=Math.abs(p.v),g=9.81,m=900,L=3.34,a=1.7,b=1.64;p.surf=f.n;
 const max=.58/(1+av*.13),tgt=i.turn*max;p.steer+=cl(tgt-p.steer,-(i.turn?.7:1.1)*DT,(i.turn?.7:1.1)*DT);
 const shift=cl(m*p.ax*1/L,-1500,1500),Nf=m*g*b/L-shift,Nr=m*g*a/L+shift;
 let drive=0,brake=0;
 if(i.gas)drive=p.v<-.2?0:3600*cl(1-(p.v/33)**4,0,1);
 if(i.brk){if(p.v>.3)brake=5200;else if(p.v>-3)drive=-1600}
 if(i.gas&&p.v<-.2)brake=5200;
 const lim=f.mu*Nr,spin=Math.abs(drive)>lim;drive=cl(drive,-lim,lim);
 // NOS: Shift + gaz. Ek itiş verir, 100 km/sa sınırını aşmaz
 p.nos=!!(i.nos&&i.gas&&p.nf>0&&p.v>=0);p.nf=cl(p.nf+(p.nos?-35:8)*DT,0,100);if(p.nos)drive+=4500;
 brake=Math.min(brake,f.mu*m*g*.7)+(i.hb?Math.min(3500,lim):0);
 const res=f.roll*m*(av>.05?1:0)+1.1*av*av+brake,old=p.v;
 p.ax=(drive-Math.sign(p.v)*res)/m-g*slope(p.s)*Math.cos(p.h);
 p.v+=p.ax*DT;
 if(!i.gas&&!(i.brk&&old<=.3)&&(old*p.v<0||Math.abs(p.v)<.05)&&(brake||!old))p.v=0;
 p.v=cl(p.v,-3,VMAX);
 // lastik: kinematik hedefe, yüzey tutunmasıyla sınırlı hızda yaklaşır
 const rear=f.mu*(i.hb?.35:spin?.6:1);
 const want=p.v*Math.tan(p.steer)/L,lat=f.mu*g*.8/Math.max(av,1),rt=cl(want,-lat,lat)*(i.hb&&av>5?1.35:1);
 p.r+=(rt-p.r)*Math.min(1,12*f.mu*DT);
 p.vy+=(-p.v*p.r*(i.hb?.3:spin?.1:0))*DT;p.vy-=cl(p.vy*8*rear,-rear*g,rear*g)*DT;
 p.slip=(Math.abs(want)>lat*1.15&&av>4)||Math.abs(p.vy)>.5||spin||(i.hb&&av>3)||brake>f.mu*m*g*.68;
 const ds=(p.v*Math.cos(p.h)-p.vy*Math.sin(p.h))*DT;
 p.x+=(p.v*Math.sin(p.h)+p.vy*Math.cos(p.h))*DT;p.s+=ds;p.h+=p.r*DT-curv(p.s)*ds;
 // bariyerler: orta refüj ve dış korkuluk
 const lo=p.x<0?-9.2:1.7,hi=p.x<0?-1.7:9.2;
 if(p.x<lo||p.x>hi){p.x=cl(p.x,lo,hi);p.h*=.9;p.v*=.999;p.vy=0}
 p.spin+=p.v/.46*DT;p.rs+=(spin?20:p.v/.46)*DT;
 // süspansiyon: her tekerin zemini ayrı, gövde yaylı ve sönümlü
 for(let k=0;k<4;k++){const u=p.s+WH[k][1],q=surf(u,p.x+WH[k][0]);p.w[k]=q.b*(Math.sin(u*2.3+k*1.7)+.5*Math.sin(u*5.1+k))*Math.min(1,av/3)}
 const w=p.w,h=(w[0]+w[1]+w[2]+w[3])/4;
 const pt=(w[2]+w[3]-w[0]-w[1])/2/L-p.ax*.006,rt2=(w[0]+w[2]-w[1]-w[3])/2/1.24+cl(p.v*p.r*.008,-.05,.05);
 p.vyy+=((h-p.y)*90-p.vyy*11)*DT;p.y+=p.vyy*DT;
 p.pv+=((pt-p.pit)*60-p.pv*10)*DT;p.pit+=p.pv*DT;
 p.rv+=((rt2-p.rol)*60-p.rv*10)*DT;p.rol+=p.rv*DT;
}
const dirOf=l=>l<2?1:-1;
function newTraffic(ps,rnd=Math.random){return Array.from({length:18},(_,n)=>{const lane=n%4,t={lane,x:LANES[lane],s:ps+30+Math.floor(n/4)*55+lane*13,L:[4.2,4.8,5.2,9,8][n%5],k:n%5,passed:false};t.v=t.cur=(lane==1||lane==2?12:8)+rnd()*3;return t})}
function traffic(list,p,dt,rnd=Math.random){
 for(const t of list){const d=dirOf(t.lane);
  const free=(lane,back,front)=>!list.some(o=>o!==t&&(o.lane==lane||Math.abs(o.x-LANES[lane])<2)&&(o.s-t.s)*d>-back&&(o.s-t.s)*d<front)&&!(Math.abs(p.x-LANES[lane])<2.2&&(p.s-t.s)*d>-back-6&&(p.s-t.s)*d<front);
  let want=t.v,block=false;
  for(const o of [...list,{s:p.s,x:p.x,L:5.7,cur:Math.max(0,p.v*d)}]){if(o===t||Math.abs(o.x-t.x)>2||(o.lane!=null&&dirOf(o.lane)!=d))continue;
   const gap=(o.s-t.s)*d-(o.L+t.L)/2;if(gap>-2&&gap<22){const c=o.cur*cl((gap-3)/15,0,1)+(gap>8?2:0);if(c<want){want=c;block=true}}}
  const other=t.lane^1;
  if(block&&Math.abs(t.x-LANES[t.lane])<.1&&free(other,14,28))t.lane=other;
  t.x+=cl(LANES[t.lane]-t.x,-1.3*dt,1.3*dt);
  t.cur+=cl(want-t.cur,-8*dt,1.8*dt);t.s+=t.cur*d*dt;
  if(t.s-p.s<-60||t.s-p.s>330){const s=p.s+180+rnd()*140;if(!list.some(o=>o!==t&&o.lane==t.lane&&Math.abs(o.s-s)<25)){t.s=s;t.cur=t.v;t.passed=false}}
 }
}
if(typeof module!='undefined')module.exports={LANES,DT,surf,newCar,physics,newTraffic,traffic,dirOf};
