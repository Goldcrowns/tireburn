// trafik araçları: yan profilden kalıplanmış gövde, cam, jantlı teker, far ve stop
const cols=[0xd8d8d8,0xb8302a,0x2d5f9e,0xe0b030,0x3a3a3f,0x4e8a55];
let traffics=[];
const std=(c,o={})=>mats['s'+c]||(mats['s'+c]=new T.MeshStandardMaterial({color:c,roughness:.3,metalness:.5,...o}));
const glass=std(0x17232e,{metalness:.9,roughness:.1}),rubber=std(0x111111,{metalness:0,roughness:.9}),rim=std(0xc4c8cc,{metalness:.9}),
 lampF=std(0xfff6cc,{emissive:0x998844}),lampR=std(0xcc1111,{emissive:0x660000}),geos={};
function prism(key,pts,w){if(!geos[key]){const sh=new T.Shape(pts.map(a=>new T.Vector2(...a)));
 geos[key]=new T.ExtrudeGeometry(sh,{depth:w-.16,bevelThickness:.08,bevelSize:.07,bevelSegments:3}).translate(0,0,-(w-.16)/2).rotateY(-Math.PI/2)}return geos[key]}
function part(g,geo,m,s,x,y,z){const o=new T.Mesh(geo,m);o.scale.set(...s);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o}
function mesh(t,n){const l=t.L,h=l/2,k=t.k,g=new T.Group(),paint=std(cols[n%6]),w=[1.8,1.9,2,2.4,2.4][k];
 const P=(key,m,pts,wd=w)=>part(g,prism(k+key,pts,wd),m,[1,1,1],0,0,0);
 if(k<3){const top=[1.45,1.75,2.05][k],back=[-.27,-.42,-.47][k]*l,nose=[.08,.1,.28][k]*l;
  P('b',paint,[[-h,.4],[h,.4],[h,.72],[h-.25,.9],[-h+.12,.98],[-h,.8]]);
  P('c',glass,[[back-.3,.95],[back+.15,top-.05],[nose,top-.05],[nose+.7,.9]],w-.14);
  P('r',paint,[[back+.1,top-.08],[nose+.05,top-.08],[nose-.1,top+.04],[back+.25,top+.04]],w-.1);
  part(g,cube,paint,[w-.1,top-.95,.1],0,(top+.95)/2,(back+nose)/2)}
 else{const top=k==3?3.2:2.9;
  P('f',rubber,[[-h,.6],[h-.2,.6],[h-.2,.95],[-h,.95]],w-.5);
  P('b',paint,[[h-2.1,.7],[h,.7],[h,1.8],[h-.35,2.7],[h-2.1,2.7]]);
  part(g,cube,glass,[w-.25,.7,.1],0,2.15,h-.15).rotation.x=-.37;
  P('k',std(0xe6e6e6,{metalness:.2}),[[-h,1],[h-2.3,1],[h-2.3,top],[-h,top]])}
 for(const x of[-1,1]){for(const z of k<3?[h-.75,-h+.75]:[h-1,-h+1,-h+2.2]){const r=k<3?.38:.52;
   part(g,cyl,rubber,[.28,r,r],x*(w/2-.08),r,z);part(g,cyl,rim,[.3,r*.58,r*.58],x*(w/2-.08),r,z)}
  part(g,cube,lampF,[.34,.14,.06],x*(w/2-.35),k<3?.7:1.05,h+.06);part(g,cube,lampR,[.28,.16,.06],x*(w/2-.3),k<3?.78:1.1,-h-.06)}
 t.g=g;S.add(g)}
// NOS alevi
const flames=[-.35,.35].map(x=>{const f=new T.Mesh(new T.ConeGeometry(.13,.9,8),new T.MeshBasicMaterial({color:0x55bbff,transparent:true,opacity:.85}));f.rotation.x=-Math.PI/2;f.position.set(x,.6,-2.9);f.visible=false;car.add(f);return f});
