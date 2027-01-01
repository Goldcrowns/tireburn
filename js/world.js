const $=id=>document.getElementById(id),T=THREE;
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;document.body.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color(0x9cc4e4);S.fog=new T.Fog(0x9cc4e4,80,260);
const C=new T.PerspectiveCamera(65,1,.1,600);
const fit=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};onresize=fit;fit();
S.add(new T.HemisphereLight(0xdfefff,0x60703a,1.8));
const sun=new T.DirectionalLight(0xfff0d0,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});S.add(sun,sun.target);
const mats={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,12).rotateZ(Math.PI/2),cone=new T.ConeGeometry(1,1,7);
function add(p,g,c,s,x,y,z){const m=new T.Mesh(g,mat(c));m.scale.set(...s);m.position.set(x,y,z);p.add(m);return m}

// modüler otoyol: 10 m'lik parçalar, araçla birlikte ileri taşınır
const N=36,segs=[];
function place(o,s,x=0,y=0){const dx=(cx(s+.5)-cx(s-.5)),dy=slope(s),a=Math.atan(dx);o.position.set(cx(s)+x*Math.cos(a),hy(s)+y,s-x*Math.sin(a));o.rotation.set(-Math.atan(dy),a,0,'YXZ')}
function segment(k){const g=new T.Group(),q=(c,sx,sy,sz,x,y,z=0)=>add(g,cube,c,[sx,sy,sz],x,y,z);
 q(0x6f8f3e,220,.1,10.6,0,-.25);q(0x8c8577,20.4,.1,10.6,0,-.08).receiveShadow=true;q(0x404247,15.7,.1,10.6,0,-.05).receiveShadow=true;
 q(0x6f8f3e,1.6,.12,10.6,0,0);q(0xb9bcc0,.25,.8,10.6,0,.4);
 for(const x of[-1,1]){q(0xeeeeee,.15,.02,10.6,x*.9,.01);q(0xeeeeee,.15,.02,10.6,x*7.85,.01);q(0xeeeeee,.15,.02,4,x*4.35,.01);q(0xb9bcc0,.1,.3,10.6,x*10.2,.7);q(0x777777,.12,.7,.12,x*10.2,.35);
  const z=(k*7+x*3)%10-5,d=14+(k*13+x*5+40)%17;q(0x6b4a2f,.4,2,.4,x*d,1,z);add(g,cone,0x3d6b2f,[1.7,4,1.7],x*d,3.8,z);
  if(k%6==0)add(g,cone,0x55763b,[25,9+k%4*2,25],x*75,3,0)}
 if(k%4==0){q(0x666a70,.18,7,.18,0,3.5);q(0xfff3b0,2.4,.15,.4,0,7)}
 if(k%18==9){for(const x of[-11,0,11])q(0x9a9a92,.8,5.4,1.5,x,2.7);q(0x8d8d86,26,.9,5,0,5.9)}
 if(k%18==3){q(0x777777,.2,5,.2,-10.8,2.5);const cv=document.createElement('canvas');cv.width=256;cv.height=96;const c=cv.getContext('2d');c.fillStyle='#14509b';c.fillRect(0,0,256,96);c.fillStyle='#fff';c.font='bold 34px sans-serif';c.fillText(['↑ Ankara 24','↑ Polatlı 12','↗ Köy yolu'][k%3],16,60);
  const m=new T.Mesh(new T.PlaneGeometry(4.6,1.7),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)}));m.position.set(-10.8,5.2,0);m.rotation.y=Math.PI;g.add(m)}
 if(k%47==45||k%47==46||k%47==44)q(0x5b4127,3.6,.02,10,-6.1,.02);
 S.add(g);return g}
for(let k=-4;k<N-4;k++)segs.push({k:null,g:null,i:k});
function roadUpdate(s){const first=Math.floor(s/10)-4;for(let k=first;k<first+N;k++){const o=segs[((k%N)+N)%N];if(o.k!==k){if(o.g)S.remove(o.g);o.g=segment(k);o.k=k;place(o.g,k*10+5)}}}

