// 두 지구본(실제 지도, 예비용)이 함께 쓰는 입체 모형과 핀
const LIB=(()=>{
const T=THREE,R=Math.PI/180;T.ColorManagement.legacyMode=false;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pos=(lon,lat,r=1)=>{const a=(90-lat)*R,b=(lon+180)*R;return new T.Vector3(-r*Math.sin(a)*Math.cos(b),r*Math.cos(a),r*Math.sin(a)*Math.sin(b))};
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,k)=>a+(b-a)*k, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function makeModels(scene,{tilt,size}){
/* 모형을 만드는 도구 */
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.45,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const spiral=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);
  for(let a=0;a<2;a++)for(let i=0;i<420;i++){const u=i/420,th=a*Math.PI+u*8.2,r=13+u*108,s=(1-u)*13+5;for(let j=0;j<3;j++){const w=(rnd(i*3+j+a*999)-.5)*20*(.3+u);x.globalAlpha=.17*(1-u*.65);x.fillStyle='#fff';x.beginPath();x.arc(Math.cos(th)*(r+w),Math.sin(th)*(r+w),s,0,7);x.fill()}}
  return new T.CanvasTexture(c)})();
const S=size;
function kit(g){
  const ups=[];
  const mat=(c,o)=>new T.MeshLambertMaterial({color:c,flatShading:true,...o});
  const add=(geo,m,x=0,y=0,z=0,to=g)=>{const o=new T.Mesh(geo,m.isMaterial?m:mat(m));o.position.set(x,y,z);to.add(o);return o};
  const K={g,ups,mat,add,
    base:c=>add(new T.CylinderGeometry(1,1.03,.14,56),c,0,.03,0),
    cone:(r,h,c,x=0,z=0,n=9,y=.1)=>add(new T.ConeGeometry(r,h,n),c,x,y+h/2,z),
    ball:(r,c,x,y,z,o)=>add(new T.IcosahedronGeometry(r,1),mat(c,o),x,y,z),
    cloud(x,y,z,s=1,c=0xffffff,o={}){const q=new T.Group();[[0,0,0,.26],[.24,-.03,.05,.2],[-.25,-.03,-.03,.2],[.08,.1,-.12,.2],[-.1,.08,.13,.19],[.42,-.07,0,.13],[-.42,-.07,.04,.13]].forEach(a=>add(new T.IcosahedronGeometry(a[3],2),mat(c,o),a[0],a[1],a[2],q));q.position.set(x,y,z);q.scale.setScalar(s);g.add(q);return q},
    // f(i,t,p)에서 p.x,y,z를 정하고 색을 바꾸려면 p.r,g,b를 쓴다
    parts(n,size,color,f,o={}){const G=new T.BufferGeometry(),P=new Float32Array(n*3),C=new Float32Array(n*4),k=new T.Color(color),p={};
      G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('color',new T.BufferAttribute(C,4));
      const m=new T.Points(G,new T.PointsMaterial({size:size*S,map:dot,transparent:true,depthWrite:false,vertexColors:true,blending:o.glow?T.AdditiveBlending:T.NormalBlending}));m.frustumCulled=false;(o.to||g).add(m);
      ups.push(t=>{for(let i=0;i<n;i++){p.x=p.y=p.z=0;p.a=1;p.r=k.r;p.g=k.g;p.b=k.b;f(i,t,p);P.set([p.x,p.y,p.z],i*3);C.set([p.r,p.g,p.b,p.a],i*4)}G.attributes.position.needsUpdate=G.attributes.color.needsUpdate=true});return m},
    bolt(a,b,c,w=.022,seed=1,to=g){const v=[];for(let i=0;i<=7;i++){const u=i/7,j=i&&i<7?.13:0;v.push(new T.Vector3(mix(a[0],b[0],u)+(rnd(seed+i)-.5)*2*j,mix(a[1],b[1],u),mix(a[2],b[2],u)+(rnd(seed+i+50)-.5)*2*j))}
      const cv=new T.CurvePath();for(let i=0;i<7;i++)cv.add(new T.LineCurve3(v[i],v[i+1]));const o=new T.Mesh(new T.TubeGeometry(cv,42,w,5),new T.MeshBasicMaterial({color:c}));to.add(o);return o},
    sea(f,c=0x1b7f99,w=1.96,d=1.3,o={}){const G=new T.PlaneGeometry(o.rect?w:2,o.rect?d:2,72,40);G.rotateX(-Math.PI/2);const rect=o.rect;o={...o};delete o.rect;if(!rect){const Q=G.attributes.position;for(let i=0;i<Q.count;i++){const x=Q.getX(i),z=Q.getZ(i);Q.setX(i,x*Math.sqrt(1-z*z/2)*.96);Q.setZ(i,z*Math.sqrt(1-x*x/2)*.96)}}const m=add(G,mat(c,{flatShading:false,side:T.DoubleSide,...o}));const P=G.attributes.position;ups.push(t=>{for(let i=0;i<P.count;i++)P.setY(i,f(P.getX(i),P.getZ(i),t));P.needsUpdate=true;G.computeVertexNormals()});return m},
    ring(c,f,n=3){for(let i=0;i<n;i++){const m=new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}),o=add(new T.TorusGeometry(1,.022,6,64),m);o.rotation.x=Math.PI/2;ups.push(t=>{const u=(t*.35+i/n)%1;f(o,u);m.opacity=(1-u)*.95})}},
    up:f=>ups.push(f)};
  return K;
}
const cyc=(t,p)=>(t%p)/p;
const volcano=(K,c,snow)=>{K.add(new T.CylinderGeometry(.16,.72,.62,11),c,0,.38,0);K.add(new T.CylinderGeometry(.12,.12,.02,11),new T.MeshBasicMaterial({color:snow||0xff5a2a}),0,.7,0)};
const plume=(K,y0,c,top)=>K.parts(520,.34,c,(i,t,p)=>{const u=(rnd(i)+t*.09)%1,a=rnd(i+700)*6.283+u*2,cap=smooth(.62,1,u),r=(.08+u*.16+cap*.95*rnd(i+300))*(.4+rnd(i+20)*.7);p.x=Math.cos(a)*r;p.z=Math.sin(a)*r;p.y=y0+Math.min(u/.68,1)*top+cap*.12*(rnd(i+90)-.3);const s=.55+rnd(i+5)*.45;p.r*=s;p.g*=s;p.b*=s;p.a=.85*(1-smooth(.88,1,u))});

const FX={
  none(){},
  coral(K){K.base(0x1f7f95);const m=[];for(let i=0;i<34;i++){const a=rnd(i)*6.283,r=Math.sqrt(rnd(i+40))*.85,c=new T.Color([0xff5f8a,0xff9a3d,0xb45cff,0x36c98f][i%4]),x=K.mat(c);m.push([x,c]);const h=.22+rnd(i+80)*.4,q=new T.Group();q.position.set(Math.cos(a)*r,.1,Math.sin(a)*r);K.g.add(q);
      K.add(new T.CylinderGeometry(.035,.055,h,6),x,0,h/2,0,q);for(let j=0;j<3;j++){const b=K.add(new T.CylinderGeometry(.022,.034,h*.7,5),x,Math.cos(j*2.1)*.07,h*.75,Math.sin(j*2.1)*.07,q);b.rotation.set(Math.sin(j*2.1)*.6,0,-Math.cos(j*2.1)*.6)}}
    const w=new T.Color(0xf6f3ea);K.up(t=>{const k=smooth(-.35,.45,Math.sin(t*.7));m.forEach(([x,c])=>x.color.copy(c).lerp(w,k))})},
  wave(K){K.base(0xb99b6b);K.sea((x,z,t)=>{const d=x-(-1.2+cyc(t,4)*2.4),w=1-smooth(.8,.97,Math.hypot(x,z));return .12+w*(.42+.12*Math.sin(z*5))*(d>0?Math.exp(-((d/.05)**2)):Math.exp(-((d/.42)**2)))},0x2391ad,1.9,1.3);
    K.parts(130,.1,0xffffff,(i,t,p)=>{p.x=-1.2+cyc(t,4)*2.4+.03+rnd(i)*.05;p.z=(rnd(i+9)-.5)*1.15;p.y=.2+rnd(i+30)*.4+.05*Math.sin(t*9+i);p.a=Math.abs(p.x)<.85?.9:0})},
  seiche(K){K.base(0x5b6468);[-1,1].forEach(s=>{for(let i=0;i<4;i++)K.cone(.3+rnd(i+s)*.1,.75+rnd(i*3+s)*.4,i%2?0x77716a:0x8c867d,s*.95,-.6+i*.4,6);K.cone(.16,.3,0xf4f8fa,s*1,-.2,6,.85)});
    K.sea((x,z,t)=>.24+.2*Math.sin(t*2.2)*Math.sin(x*1.9)+.02*Math.sin(x*14+t*4),0x3aa7b8,1.35,1.35,{rect:1})},
  dome(K){K.g.scale.multiplyScalar(1.35);const m=new T.MeshPhongMaterial({color:0xff6a3c,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false,shininess:70});const d=K.add(new T.SphereGeometry(1,48,24,0,6.284,0,1.571),m,0,.05,0);d.scale.y=.72;
    K.add(new T.CircleGeometry(.96,48).rotateX(-1.571),new T.MeshBasicMaterial({color:0xff3b1f,transparent:true,opacity:.5,depthWrite:false}),0,.13,0);
    K.parts(260,.13,0xffd9a0,(i,t,p)=>{const u=(rnd(i)+t*.13)%1,a=rnd(i+90)*6.283,r=Math.sqrt(rnd(i+200))*.85;p.x=Math.cos(a)*r;p.z=Math.sin(a)*r;p.y=.12+(1-u)*.68*Math.sqrt(1-r*r);p.g=mix(.9,.12,u);p.b=mix(.75,.02,u);p.r=1});
    K.parts(110,.14,0xaeeaff,(i,t,p)=>{const u=(i/110+t*.06)%1,a=mix(3.9,-.76,u);p.x=Math.cos(a)*1.2;p.z=-Math.sin(a)*1.2;p.y=.3+.06*Math.sin(i*2.3);p.a=Math.sin(u*3.14)})},
  ice(K){K.base(0x0c4a66);for(let i=0;i<26;i++){const a=i*2.4,r=Math.sqrt(i/26)*.88,o=K.add(new T.CylinderGeometry(.17,.17,.1,6),0xf4fbff,Math.cos(a)*r,.13,Math.sin(a)*r);o.rotation.y=rnd(i)*3;K.up(t=>{const k=1.05-r+.55*Math.sin(t*.7);o.scale.setScalar(clamp(k*1.5,.001,1.05))})}
    K.parts(80,.09,0xffe27a,(i,t,p)=>{const u=(rnd(i)+t*.45)%1,x=(rnd(i+4)-.5)*1.4,z=(rnd(i+8)-.5)*1.4,b=Math.hypot(x,z)<.55;p.x=x+u*.3;p.z=z;p.y=u<.5?.2+(1-u*2)*1.1:.2+(u*2-1)*1.1;p.a=u<.5||b?1:0},{glow:1})},
  snow(K){K.base(0xc9743a);const c=K.mat(0xd98445),w=new T.Color(0xffffff),o=new T.Color(0xd98445),tip=K.mat(0xd98445);[[-.35,.1,.5],[.35,-.15,.42],[.05,.5,.34],[-.1,-.5,.36]].forEach(([x,z,r])=>{const d=K.add(new T.SphereGeometry(r,14,9,0,6.284,0,1.571),c,x,.09,z);d.scale.y=.62;const e=K.add(new T.SphereGeometry(r*1.01,14,5,0,6.284,0,.95),tip,x,.1,z);e.scale.y=.64});
    K.up(t=>tip.color.copy(o).lerp(w,smooth(-.6,.5,Math.sin(t*.6))));K.cloud(0,1.25,0,1.15,0xdfe7ea);K.parts(170,.09,0xffffff,(i,t,p)=>{const u=(rnd(i)+t*.22)%1;p.x=(rnd(i+3)-.5)*1.3+.05*Math.sin(t*2+i);p.z=(rnd(i+7)-.5)*1.1;p.y=1.15-u*1})},
  storm(K){K.base(0x3c6b45);K.add(new T.CylinderGeometry(.55,.55,.02,30),0x2a8fb0,0,.12,.1);for(let i=0;i<11;i++){const a=2.7+i*.39;K.cone(.2,.4+rnd(i)*.25,i%2?0x5b6b52:0x6d7a5e,Math.cos(a)*.82,Math.sin(a)*.82,7)}
    const c=K.cloud(0,1.2,0,1.5,0x6b7a88),L=[1,2,3,4,5].map(i=>K.bolt([(i-3)*.18,1.05,0],[(rnd(i)-.5)*.8,.14,(rnd(i+8)-.5)*.6],0xfff3a8,.02,i*17));
    K.up(t=>{const n=Math.floor(t*2.6);let on=0;L.forEach((b,i)=>{b.visible=rnd(n*7+i)>.62&&(t*2.6)%1<.45;on|=b.visible});c.children.forEach(m=>m.material.emissive.set(on?0x8a8450:0x000000))})},
  roll(K){K.g.rotateY(.95);for(let j=0;j<3;j++){const G=new T.CylinderGeometry(.17,.17,2.1,18,42),P=G.attributes.position;for(let i=0;i<P.count;i++){const s=1+.22*Math.sin(P.getY(i)*9+j)+.12*Math.sin(P.getY(i)*23);P.setX(i,P.getX(i)*s);P.setZ(i,P.getZ(i)*s)}G.computeVertexNormals();const o=K.add(G,0xffffff);o.rotation.x=1.571;const q=new T.Group();q.add(o);K.g.add(q);
    K.up(t=>{const u=(cyc(t,12)+j/3)%1;q.position.set(.95-u*1.9,.42,0);q.rotation.z=t*1.2;q.scale.setScalar(Math.max(.001,smooth(0,.12,u)*(1-smooth(.88,1,u))))})}},
  gas(K){K.base(0x4d7a3f);K.add(new T.CylinderGeometry(.42,.42,.03,32),0x8a5a3c,0,.115,0);[[.7,.3],[-.65,.4],[.3,-.72],[-.5,-.55],[.1,.8]].forEach(([x,z])=>{K.add(new T.BoxGeometry(.12,.1,.12),0xe9dfc8,x,.15,z);K.cone(.1,.09,0xa8573a,x,z,4,.2)});
    K.parts(520,.3,0xf2fbff,(i,t,p)=>{const u=(rnd(i)+t*.12)%1,a=rnd(i+60)*6.283,h=smooth(0,.22,u)*(1-smooth(.25,.5,u));p.x=Math.cos(a)*u*1.05;p.z=Math.sin(a)*u*1.05;p.y=.14+h*.75*rnd(i+7)+.07*rnd(i+3);p.a=.55*(1-u)})},
  burst(K){K.base(0xa9b59a);const hole=K.add(new T.CylinderGeometry(.34,.34,.02,24),new T.MeshBasicMaterial({color:0x101a1c}),0,.105,0),rim=K.add(new T.TorusGeometry(.38,.09,7,22),0x7b6a53,0,.1,0),b=K.add(new T.SphereGeometry(.45,18,10,0,6.284,0,1.571),0xb9c4a8,0,.08,0);rim.rotation.x=1.571;
    K.up(t=>{const u=cyc(t,5),o=u>.5;hole.visible=rim.visible=o;b.visible=!o;b.scale.y=.1+smooth(0,.5,u)*.95});
    K.parts(260,.13,0x8a765c,(i,t,p)=>{const u=(cyc(t,5)-.5)*2.6,a=rnd(i)*6.283,s=.25+rnd(i+5)*.75;p.x=Math.cos(a)*s*u*1.2;p.z=Math.sin(a)*s*u*1.2;p.y=.15+(rnd(i+9)*3.4+.6)*u-4.2*u*u;p.a=u>0&&p.y>.1?1:0;if(i%3==0)p.r=p.g=p.b=.95})},
  plume(K){K.g.scale.multiplyScalar(1.15);K.base(0x146a86);K.cone(.3,.16,0x4a4038);K.ring(0xffffff,(o,u)=>{o.scale.setScalar(.2+u*.8);o.position.y=.12},2);plume(K,.2,0xe8edf0,1.35)},
  ashbolt(K){K.base(0x2b7d94);volcano(K,0x5a4b44);plume(K,.7,0x6d6a6a,.85);const L=[1,2,3,4].map(i=>K.bolt([(rnd(i)-.5)*.6,1.75,(rnd(i+3)-.5)*.6],[(rnd(i+5)-.5)*.2,.75,.12],0xd9c8ff,.018,i*31));K.up(t=>{const n=Math.floor(t*3);L.forEach((b,i)=>b.visible=rnd(n*5+i)>.6&&(t*3)%1<.5)})},
  rift(K){K.base(0x3a2b26);const lava=new T.MeshBasicMaterial({color:0xff6a1f});const l=K.add(new T.BoxGeometry(.5,.06,1.5),lava,0,.12,0),a=[-1,1].map(s=>{const q=new T.Group();K.g.add(q);const o=K.add(new T.BoxGeometry(.72,.3,1.45,3,1,8),0xb98a5c,0,.25,0,q),P=o.geometry.attributes.position;for(let i=0;i<P.count;i++)if(P.getX(i)*s<-.3)P.setX(i,P.getX(i)+.07*Math.sin(P.getZ(i)*13)*1);o.geometry.computeVertexNormals();K.add(new T.ConeGeometry(.16,.2,7),0x8a6242,s*.15,.48,-.4*s,q);return[q,s]});
    K.up(t=>{const k=smooth(-.8,.8,Math.sin(t*.6));a.forEach(([q,s])=>q.position.x=s*(.38+k*.13));lava.color.setHSL(.05+.02*Math.sin(t*5),1,.5)});K.parts(60,.12,0xffa040,(i,t,p)=>{const u=(rnd(i)+t*.4)%1;p.x=(rnd(i+2)-.5)*.16;p.z=(rnd(i+6)-.5)*1.3;p.y=.15+u*.6;p.a=1-u},{glow:1})},
  sink(K){K.base(0xd9c08c);K.add(new T.CylinderGeometry(.36,.36,.02,36),0x3fb0b8,.45,.108,-.42).scale.x=1.25;[[-.4,.3,.2],[-.12,-.1,.24],[.3,.42,.19],[-.3,-.62,.16],[-.68,-.12,.14]].forEach(([x,z,r],i)=>{const q=new T.Group();q.position.set(x,.105,z);K.g.add(q);K.add(new T.CircleGeometry(r,22).rotateX(-1.571),new T.MeshBasicMaterial({color:0x2a2018}),0,.004,0,q);const m=K.add(new T.TorusGeometry(r,.03,6,22),0xb7955c,0,.004,0,q);m.rotation.x=1.571;K.up(t=>q.scale.setScalar(Math.max(.001,smooth(i*.13,i*.13+.1,cyc(t,8))*(1-smooth(.94,1,cyc(t,8))))))})},
  quake(K,id){const slow=id==='slow-slip';K.base(0x5d6b4f);const a=[-1,1].map(s=>K.add(new T.BoxGeometry(.68,.2,1.2),s<0?0x8a7a5e:0x9b8a6b,s*.35,.18,0)),h=[];for(let i=0;i<7;i++){const y=.15+rnd(i)*.25;h.push([K.add(new T.BoxGeometry(.13,y,.13),0xeceff0,-.55+(i%4)*.36,.28+y/2,i<4?.32:-.3),rnd(i)])}
    K.up(t=>{const u=cyc(t,4),s=slow?Math.sin(t*.4)*.09:(u<.35?Math.sin(t*46)*.035:0);a[0].position.z=s;a[1].position.z=-s;h.forEach(([o,r])=>o.rotation.z=slow?0:s*(1.5+r*3))});K.ring(slow?0x9fe3d2:0xffd23f,(o,u)=>{o.scale.setScalar(.1+u*(slow?1.1:1.7));o.position.y=.32},slow?5:4)},
  fire(K){K.base(0xc9a673);K.add(new T.CircleGeometry(.62,40).rotateX(-1.571),new T.MeshBasicMaterial({color:0x5a1c08}),0,.107,0);const r=K.add(new T.TorusGeometry(.66,.08,7,40),0x9a7448,0,.1,0);r.rotation.x=1.571;K.parts(420,.26,0xff9a2a,(i,t,p)=>{const u=(rnd(i)+t*(.5+rnd(i+1)*.4))%1,a=rnd(i+50)*6.283,q=Math.sqrt(rnd(i+90))*.58*(1-u*.35);p.x=Math.cos(a)*q;p.z=Math.sin(a)*q;p.y=.11+u*(.25+rnd(i+2)*.6);p.g=mix(.55,.05,u);p.b=mix(.12,0,u);p.a=(1-u)*.55},{glow:1})},
  bluefire(K){K.base(0x4d6b52);volcano(K,0x6e6a5a,0x59d6c8);K.parts(420,.17,0x3c6bff,(i,t,p)=>{const u=(rnd(i)+t*.22)%1,l=i%4,a=.6+l*.45+Math.sin(u*7+l)*.12,r=.2+u*.55;p.x=Math.cos(a)*r;p.z=Math.sin(a)*r;p.y=.68-u*.55+rnd(i+4)*.2*(1-u*.4);p.g=.12+rnd(i)*.25;p.b=1;p.r=.12;p.a=(1-u*.7)*.4},{glow:1})},
  field(K,id,W){const m=new T.LineBasicMaterial({color:0xc9a6ff,transparent:true,opacity:.55});for(let i=0;i<14;i++)[1.5,2.05].forEach(L=>{const v=[],e=Math.acos(Math.sqrt(1/L));for(let j=0;j<=60;j++){const a=mix(-e,e,j/60);v.push(pos(i*360/14,a/R,L*Math.cos(a)**2))}const l=new T.Line(new T.BufferGeometry().setFromPoints(v),m);l.rotation.z=.18;W.add(l)});
    K.parts(150,.13,0xf0dcff,(i,t,p)=>{const u=(rnd(i)+t*.3)%1,a=rnd(i+9)*6.283,r=Math.sqrt(rnd(i+70))*2*(.6+.4*u);p.x=Math.cos(a)*r;p.z=Math.sin(a)*r;p.y=3.2*(1-u)+.4;p.a=Math.sin(u*3.14)},{glow:1})},
  aurora(K){[0,1,2].forEach(j=>{const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},j:{value:j}},vertexShader:'uniform float t,j;varying vec2 u;void main(){u=uv;vec3 p=position;p.z+=.22*sin(p.x*3.+t*.8+j*2.)+.09*sin(p.x*8.-t+j);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'uniform float t,j;varying vec2 u;void main(){float s=.55+.45*sin(u.x*60.+sin(u.x*17.+t)*4.+j);vec3 c=mix(vec3(.1,1.,.45),vec3(1.,.08,.28),smoothstep(.15,.65,u.y));float a=smoothstep(0.,.08,u.y)*pow(1.-u.y,1.3)*s*smoothstep(0.,.15,u.x)*smoothstep(1.,.85,u.x);gl_FragColor=vec4(c,a*.95);}'});
    K.add(new T.PlaneGeometry(3,1.5,90,1),m,0,1.05,-.45+j*.42);K.up(t=>m.uniforms.t.value=t)})},
  nlc(K){[0,1].forEach(j=>{const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'uniform float t;varying vec2 u;void main(){u=uv;vec3 p=position;p.y+=.07*sin(p.x*5.+t)+.05*sin(p.z*9.-t*.7);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'uniform float t;varying vec2 u;void main(){float s=.5+.5*sin(u.y*70.+5.*sin(u.x*7.+t*.3));s*=.6+.4*sin(u.x*23.+u.y*11.);vec2 q=(u-.5)*2.;float a=(1.-smoothstep(.5,1.,length(q)))*(.25+.75*s);gl_FragColor=vec4(.55,.85,1.,a*.8);}'});
    K.add(new T.PlaneGeometry(3,2,60,40).rotateX(-1.571),m,0,1.25+j*.18,0);K.up(t=>m.uniforms.t.value=t+j*3)});K.parts(24,.09,0xffe9b0,(i,t,p)=>{const u=(rnd(i)+t*.5)%1;p.x=(rnd(i+2)-.5)*2+u*.5;p.z=(rnd(i+7)-.5)*1.4;p.y=2.3-u*.9;p.a=1-u},{glow:1})},
  ozone(K,id,W){const n=2600,v=[],c=[],o=pos(0,-90);for(let i=0;i<n*3&&v.length<n*3;i++){const la=-90+rnd(i)*62,lo=rnd(i+5e3)*360-180;if(rnd(i+9e3)>Math.cos(la*R)*1.1)continue;const d=90+la,k=smooth(20,32,d);if(rnd(i+2e4)>k+.03)continue;const p=pos(lo,la,1.12+rnd(i+77)*.035);v.push(p.x,p.y,p.z);c.push(mix(.5,.35,k),mix(.4,.85,k),1)}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));G.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Points(G,new T.PointsMaterial({size:.021,map:dot,transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending}));W.add(m);K.up(t=>m.rotation.y=t*.05);
    const r=new T.Mesh(new T.TorusGeometry(Math.sin(24.4*R)*1.13,.005,8,90),new T.MeshBasicMaterial({color:0xffd23f}));r.rotation.x=1.571;r.position.y=-Math.cos(24.4*R)*1.13;W.add(r)},
  flowers(K){K.base(0xc58a5a);for(let i=0;i<95;i++){const a=i*2.4,r=Math.sqrt(i/95)*.92,q=new T.Group();q.position.set(Math.cos(a)*r,.1,Math.sin(a)*r);K.g.add(q);K.add(new T.CylinderGeometry(.01,.01,.2,4),0x3f8a45,0,.1,0,q);K.add(new T.IcosahedronGeometry(.062,0),[0xd94ba6,0xff7bc4,0xffd23f,0xffffff,0x9a5cff][i%5],0,.22,0,q);K.up(t=>{const u=cyc(t,9);q.scale.setScalar(Math.max(.001,smooth(r*.35+.05,r*.35+.25,u)*(1-smooth(.92,1,u))*(.8+rnd(i)*.5)))})}},
  blood(K){K.base(0x7a7268);const G=new T.BoxGeometry(1.5,.75,.8,10,4,4),P=G.attributes.position;for(let i=0;i<P.count;i++)if(P.getZ(i)>.1)P.setZ(i,P.getZ(i)+(.375-P.getY(i))*.35+(rnd(i)-.5)*.06);G.computeVertexNormals();K.add(G,0xeaf5fa,0,.46,-.35);const s=K.add(new T.PlaneGeometry(.3,.82),K.mat(0xa3200f,{side:T.DoubleSide}),0,.47,.24);s.rotation.x=-.32;K.add(new T.CylinderGeometry(.42,.42,.02,26),0x9a2412,0,.115,.62).scale.x=1.2;
    K.parts(130,.09,0xd23318,(i,t,p)=>{const u=(rnd(i)+t*.3)%1;p.x=(rnd(i+3)-.5)*(.24+u*.3);p.y=.84-u*.7;p.z=.13+u*.4})},
  stones(K){K.base(0xcdb58c);[[-.45,.1,.12],[-.05,.35,.09],[.1,-.35,.14]].forEach(([x,z,r],i)=>{const tr=K.add(new T.BoxGeometry(1,.012,r*1.2),0xa48a62,0,.108,z),s=K.add(new T.DodecahedronGeometry(r,0),0x4a4540,0,.1+r*.7,z),ic=K.add(new T.CylinderGeometry(.42,.42,.02,7),K.mat(0xd8f4ff,{transparent:true,opacity:.5}),0,.13,z);K.up(t=>{const u=smooth(.15,.8,cyc(t,8)),l=u*.75+.001;s.position.x=x+l;tr.scale.x=l;tr.position.x=x+l/2;ic.position.x=x+l-.42-r*.5;ic.material.opacity=.55*(1-smooth(.8,.95,cyc(t,8)))})})},
  circles(K){K.base(0xc98f56);const C=[[0,0]];for(let i=0;i<6;i++)C.push([Math.cos(i*1.047)*.62,Math.sin(i*1.047)*.62]);C.forEach(([x,z])=>K.add(new T.CylinderGeometry(.2,.2,.012,24),0xd9a56c,x,.107,z));const g=new T.InstancedMesh(new T.ConeGeometry(.022,.12,4),K.mat(0xb9b45a),900),m=new T.Matrix4();let n=0;for(let i=0;i<1600&&n<900;i++){const a=rnd(i)*6.283,r=Math.sqrt(rnd(i+3e3))*.97,x=Math.cos(a)*r,z=Math.sin(a)*r,d=Math.min(...C.map(c=>Math.hypot(c[0]-x,c[1]-z)));if(d<.2)continue;const s=d<.26?1.9:.9+rnd(i)*.4;m.makeScale(s,s,s).setPosition(x,.1+.06*s,z);g.setMatrixAt(n++,m)}g.count=n;K.g.add(g)},
  icerock(K){K.base(0x4f7a48);for(let i=0;i<46;i++){const x=-.7+rnd(i)*1.4,z=-.6+rnd(i+50)*1.2,y=.1+Math.max(0,.55-(z+.6)*.45);const o=K.add(new T.DodecahedronGeometry(.12+rnd(i+9)*.09,0),i%3?0x7b7f80:0x989b99,x,y,z);o.rotation.set(i,i*2,i)}for(let i=0;i<16;i++){const x=-.6+rnd(i+70)*1.2,z=-.1+rnd(i+90)*.6,o=K.add(new T.ConeGeometry(.032,.22,6),0xd4f3ff,x,.12+Math.max(0,.55-(z+.6)*.45)+.02,z+.13);o.rotation.x=3.1416;K.up(t=>o.scale.setScalar(.55+.5*smooth(-1,1,Math.sin(t*.7+i))))}
    K.parts(170,.22,0xdaf6ff,(i,t,p)=>{const u=(rnd(i)+t*.16)%1;p.x=(rnd(i+3)-.5)*1.1;p.z=-.1+u*1;p.y=.42-u*.28;p.a=.5*Math.sin(u*3.14)})},
  vortex(K){const q=new T.Group();q.rotation.y=-.78;K.g.add(q);q.translateX(.75);K.add(new T.ConeGeometry(.3,.42,12),0x4a8f55,-.75,.22,0,q);K.add(new T.ConeGeometry(.12,.17,12),0x8a8f86,-.75,.355,0,q);const n=8;for(let i=0;i<n;i++){const s=i%2?1:-1,o=K.add(new T.PlaneGeometry(1,1).rotateX(-1.571),new T.MeshBasicMaterial({map:spiral,transparent:true,depthWrite:false,side:T.DoubleSide}),0,.3,0,q);K.up(t=>{const u=(i/n+t*.045)%1;o.position.set(-.6+u*3,.26,s*(.2+u*.16));o.rotation.y=s*t*1.1;const k=.22+u*.52;o.scale.set(k*s,1,k);o.material.opacity=Math.min(1,u*8)*(1-smooth(.75,1,u))})}
    K.parts(120,.09,0xffffff,(i,t,p)=>{const u=(rnd(i)+t*.2)%1;p.x=-1.9+u*1.2;p.z=(rnd(i+4)-.5)*(1+u*.3)*.9;p.y=.28;p.a=.8*Math.sin(u*3.14)},{to:q})},
  foehn(K){K.g.rotateY(-.8);K.base(0x5b8a4c);for(let i=0;i<8;i++){K.cone(.28,.42+rnd(i)*.2,i%2?0x5d6f4c:0x6f7f5a,(rnd(i+4)-.5)*.14,-.8+i*.23,7)}K.add(new T.CylinderGeometry(1.01,1.01,.02,40,1,false,.85,1.45),0x2391ad,0,.1,0);
    K.parts(330,.12,0x8fd8ff,(i,t,p)=>{const v=(rnd(i)+t*.24)%1,u=v<.55?v/.55*.5:.5+(v-.55)/.45*.5;p.x=-1.25+u*2.5;p.z=(rnd(i+5)-.5)*1.5;p.y=.2+.6*Math.exp(-((p.x/.36)**2))+rnd(i+8)*.14;const h=smooth(-.1,.5,p.x);p.r=mix(.3,1,h);p.g=mix(.7,.12,h);p.b=mix(1,.03,h);p.a=Math.sin(u*3.14)})},
  lens(K){K.base(0x47704a);K.cone(.55,.75,0x6d6f72,0,0,10);K.cone(.3,.41,0xf7fbff,0,0,10,.445);[[1.12,.5],[1.24,.42],[1.34,.3]].forEach(([y,r],j)=>{const o=K.add(new T.SphereGeometry(r,32,14),K.mat(0xffffff,{flatShading:false}),.08*j,y,0);o.scale.y=.13;K.up(t=>o.position.y=y+.012*Math.sin(t+j))});
    K.parts(200,.08,0xbfeaff,(i,t,p)=>{const u=(rnd(i)+t*.2)%1;p.x=-1.4+u*2.8;p.z=(rnd(i+5)-.5)*.8;p.y=.62+rnd(i+8)*.2+.42*Math.exp(-((p.x/.45)**2))+(p.x>.4?.12*Math.sin((p.x-.4)*7):0);p.a=.9*Math.sin(u*3.14)})},
  dust(K){K.base(0xc79a5b);[[-.4,.2,.4],[.3,-.3,.45],[.2,.5,.3]].forEach(([x,z,r])=>{K.add(new T.SphereGeometry(r,14,8,0,6.284,0,1.571),0xd7aa68,x,.08,z).scale.y=.4});K.parts(620,.3,0xe0b05e,(i,t,p)=>{const u=(rnd(i)+t*.09)%1;p.x=-.7+rnd(i+3)*.9+u*u*2.6;p.z=(rnd(i+7)-.5)*1.3*(1+u*.5);p.y=.15+Math.sin(Math.min(1,u*1.7)*1.571)*(.35+rnd(i+11)*.8)+.05*Math.sin(t*2+i);p.a=.5*(1-smooth(.7,1,u))*smooth(0,.08,u)})},
  dustwall(K){K.g.rotateY(-.85);K.base(0xd1a468);for(let i=0;i<14;i++){const h=.08+rnd(i)*.16;K.add(new T.BoxGeometry(.12,h,.12),0xe9dcc4,.1+rnd(i+3)*.7,.1+h/2,-.55+rnd(i+9)*1.1)}K.cloud(-.75,1.25,0,1.2,0x7a7f88);K.parts(900,.32,0xc58945,(i,t,p)=>{const f=-.75+cyc(t,9)*1.7,a=rnd(i+2),y=Math.pow(rnd(i),1.2)*.85;p.x=f-a*a*.65+.16*Math.sqrt(1-Math.min(1,Math.abs(y-.35)/.6))+.03*Math.sin(t*3+i);p.y=.12+y*(1-a*.3);p.z=(rnd(i+5)-.5)*1.6;const s=.7+rnd(i+8)*.4;p.r*=s;p.g*=s;p.b*=s;p.a=.8*(1-smooth(.85,1,cyc(t,9)))})},
  sprite(K){K.base(0x4c7a44);const c=K.cloud(0,.75,0,1.35,0x5d6b7a),b=K.bolt([0,.6,0],[.1,.12,.1],0xfff3c0,.028,5),q=new T.Group();K.g.add(q);const m=new T.MeshBasicMaterial({color:0xff2f45,transparent:true,blending:T.AdditiveBlending,depthWrite:false});for(let i=0;i<9;i++){const a=i*.7,r=.12+rnd(i)*.2,o=K.add(new T.CylinderGeometry(.032,.004,.85,6),m,Math.cos(a)*r,1.6,Math.sin(a)*r,q);o.rotation.set(Math.sin(a)*.18,0,-Math.cos(a)*.18)}const h=K.add(new T.SphereGeometry(.4,20,12,0,6.284,0,1.571),m,0,1.95,0,q);h.scale.y=.5;
    K.up(t=>{const u=cyc(t,2.4);b.visible=u<.16;c.children.forEach(x=>x.material.emissive.set(u<.16?0x888060:0));m.opacity=.95*smooth(.08,.16,u)*(1-smooth(.35,.75,u))})},
  cyclone(K){K.g.scale.multiplyScalar(1.45);[0,1,2].forEach(j=>{const o=K.add(new T.PlaneGeometry(2.2-j*.3,2.2-j*.3).rotateX(-1.571),new T.MeshBasicMaterial({map:spiral,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:1-j*.15}),0,.16+j*.07,0);K.up(t=>o.rotation.y=-t*(.5+j*.12))});K.parts(200,.09,0xffffff,(i,t,p)=>{const r=.12+Math.sqrt(rnd(i))*.85,a=rnd(i+8)*6.283+t*.55/Math.sqrt(r);p.x=Math.cos(a)*r;p.z=Math.sin(a)*r;p.y=.2+.16*(1-r);p.a=.7})},
  brinicle(K){K.base(0x2a6b80);const w=K.add(new T.CylinderGeometry(.98,.98,1.25,40,1,true),new T.MeshBasicMaterial({color:0x1b86a8,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false}),0,.7,0);K.add(new T.CylinderGeometry(1,1,.14,40),K.mat(0xf0fbff,{transparent:true,opacity:.9}),0,1.38,0);[[-.05,0,.09],[.45,.2,.05],[-.5,.25,.06]].forEach(([x,z,r],j)=>{const G=new T.CylinderGeometry(r,r*.7,1.2,9,10);G.translate(0,-.6,0);const o=K.add(G,K.mat(0xdff6ff,{transparent:true,opacity:.92}),x,1.32,z);K.up(t=>o.scale.y=.05+smooth(.03,.65,cyc(t+j*.4,9))*(j?.55:1))});
    const f=K.add(new T.CylinderGeometry(.55,.55,.02,18),0xeafaff,-.05,.112,0);K.up(t=>f.scale.setScalar(Math.max(.001,smooth(.65,.92,cyc(t,9)))));for(let i=0;i<5;i++){const q=new T.Group();q.position.set(Math.cos(i*1.4)*.55,.13,Math.sin(i*1.4)*.5+.1);K.g.add(q);for(let j=0;j<5;j++){const o=K.add(new T.ConeGeometry(.03,.13,4),0xe8573f,Math.cos(j*1.257)*.05,0,Math.sin(j*1.257)*.05,q);o.rotation.set(0,-j*1.257,-1.571,'YXZ')}}},
  weed(K){K.base(0x11607a);const f=(x,z,t)=>.13+.05*Math.sin(x*6+t*1.5)+.03*Math.sin(z*8+t);K.sea(f,0x1d86a0,1.75,1.05);for(let i=0;i<60;i++){const x=(rnd(i)-.5)*1.7,z=(rnd(i+70)-.5)*.6+.18*Math.sin(x*3),o=K.ball(.05+rnd(i+4)*.06,i%3?0xa8701f:0xc78f2e,x,0,z);o.scale.y=.45;K.up(t=>o.position.y=f(x,z,t)+.02)}},
  tide(K){K.base(0x11607a);const f=(x,z,t)=>.13+.03*Math.sin(x*6+t*1.5)+.02*Math.sin(z*8+t);K.sea(f,0x1d86a0,1.75,1.05);K.parts(620,.17,0xc4331d,(i,t,p)=>{const g=.35+.65*smooth(-1,1,Math.sin(t*.5)),a=rnd(i)*6.283+t*.12,r=Math.sqrt(rnd(i+7))*.62*g,c=i%2;p.x=Math.cos(a)*r*1.1+(c?.18:-.22);p.z=Math.sin(a)*r*.65+(c?-.08:.08);p.y=.18+f(p.x,p.z,t)-.12;p.a=.75});[[-.55,-.3],[.5,.32]].forEach(([x,z])=>{for(let j=0;j<4;j++){const o=K.add(new T.TorusGeometry(.09,.012,5,16),0xf4f0e0,x+(j%2)*.2,.2,z+(j>1)*.2);o.rotation.x=1.571}})},
  path(K){K.base(0xa88f62);const G=new T.PlaneGeometry(1.5,.3,40,6).rotateX(-1.571),P=G.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setZ(i,z+.12*Math.sin(x*3));P.setY(i,.24-(z/.15)**2*.13)}G.computeVertexNormals();K.add(G,K.mat(0xe2cb95,{side:T.DoubleSide}));[-.82,.82].forEach((x,i)=>{const o=K.add(new T.SphereGeometry(.3,12,8,0,6.284,0,1.571),0x4f8f52,x,.1,0);o.scale.y=1.05});K.sea((x,z,t)=>.215+.095*Math.sin(t*.7)+.008*Math.sin(x*16+t*3),0x2a95ae,1.6,1.15,{transparent:true,opacity:.86})},
  mirror(K){K.add(new T.CylinderGeometry(1,1.03,.14,56),0xf4f6f6,0,.03,0);K.add(new T.CylinderGeometry(.93,.93,.01,56),new T.MeshPhongMaterial({color:0x8fd0ee,shininess:200,specular:0xffffff}),0,.106,0);[[-.3,.05,.75],[.4,-.25,.55],[.1,.4,.45]].forEach(([x,z,s],j)=>{const a=K.cloud(x,.85,z,s),b=K.cloud(x,.115,z,s,0xffffff,{transparent:true,opacity:.75});b.scale.y=.012;K.up(t=>{a.position.x=b.position.x=x+.18*Math.sin(t*.35+j)})});K.add(new T.CylinderGeometry(.025,.03,.16,6),0xd8412f,.05,.19,.1);K.ball(.032,0x3a2b22,.05,.3,.1)},
  pinklake(K){K.base(0x1a6f9a);const a=K.add(new T.CylinderGeometry(.78,.82,.1,26),0x3d7d49,0,.13,0);a.scale.z=.8;const b=K.add(new T.CylinderGeometry(.5,.5,.02,30),0xf8f2ea,.05,.19,.02);b.scale.z=.6;const m=K.mat(0xff7fb6),c=K.add(new T.CylinderGeometry(.45,.45,.02,30),m,.05,.2,.02);c.scale.z=.57;for(let i=0;i<34;i++){const t=i*2.4,r=.6+rnd(i)*.12;K.cone(.05,.14,i%2?0x2f6b3c:0x47894f,Math.cos(t)*r,Math.sin(t)*r*.78,5,.18)}K.up(t=>m.color.setHSL(.93,1,.74+.03*Math.sin(t)))},
  geyser(K){K.base(0xcfc3a8);K.add(new T.CylinderGeometry(.12,.45,.14,18),0xe9e2d0,0,.16,0);[[.5,.3,.14],[-.55,-.2,.17],[.1,-.6,.1]].forEach(([x,z,r])=>K.add(new T.CylinderGeometry(r,r,.012,20),0x3fc3c9,x,.106,z));K.parts(480,.17,0xf4fcff,(i,t,p)=>{const w=smooth(.35,.45,cyc(t,7))*(1-smooth(.85,1,cyc(t,7))),u=(rnd(i)+t*.65)%1,a=rnd(i+4)*6.283,v=.45+rnd(i+6)*.55,k=u<.5?u*2:2-u*2;p.x=Math.cos(a)*u*.24*v+.12*u*u;p.z=Math.sin(a)*u*.24*v;p.y=.22+(1-(1-k)**2)*1.45*v*Math.max(w,.05);p.a=.85*Math.max(w,.35)})},
  spikes(K){K.base(0xe8f3f8);for(let i=0;i<120;i++){const a=i*2.4,r=Math.sqrt(i/120)*.92,h=.3+rnd(i)*.42,G=new T.ConeGeometry(.065,h,4);G.translate(0,h/2,0);const o=K.add(G,i%3?0xf6fcff:0xcfe9f4,Math.cos(a)*r,.09,Math.sin(a)*r);o.rotation.set(.16,rnd(i+5),0);o.scale.x=.55;K.up(t=>o.scale.y=.12+.95*smooth(.03,.6,cyc(t,9))*(1-smooth(.95,1,cyc(t,9))))}},
  dune(K){K.base(0xd9a75e);const G=new T.ConeGeometry(.85,.8,40,14),P=G.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);P.setX(i,x+(y+.4)*.25);P.setZ(i,P.getZ(i)*(.85+.1*Math.sin(x*4)))}G.computeVertexNormals();K.add(G,K.mat(0xe9b96e,{flatShading:false}),0,.49,0);K.parts(260,.07,0xfff0c8,(i,t,p)=>{const u=(rnd(i)+t*.22)%1,a=1.2+(rnd(i+4)-.5)*.75;p.x=.2*(1-u)+Math.cos(a)*u*.8;p.z=Math.sin(a)*u*.74;p.y=.92-u*.78;p.a=1-u*.4});K.ring(0xffffff,(o,u)=>{o.position.set(.1,.55,.35);o.rotation.x=.35;o.scale.setScalar(.12+u*1)},4)}
};
const HOT='#ff4326',COLD='#2f74ff',AC={'el-nino':[HOT],iod:[HOT,COLD],'cold-blob':[COLD],'milky-sea':['#eafcff'],'heat-dome':['#ff7a3c'],saa:['#a96bff'],arctic:['#e8f8ff'],ozone:[null]};

/* 넓은 구역을 지구 표면에서 솟은 면으로 그린다 */
function patch(a,color){
  const N=a.at?[18,72]:[40,16],v=[],c=[],ix=[],k=new T.Color(color),q=new T.Quaternion();
  const n=a.at&&pos(a.at[0],a.at[1]),e=a.at&&new T.Vector3(0,1,0).cross(n);if(e&&e.length()<.01)e.set(1,0,0);e&&e.normalize();
  const D0=[],E=[];
  for(let i=0;i<=N[0];i++)for(let j=0;j<=N[1];j++){let d,f;
    if(a.at){const r=i/N[0];d=n.clone().applyQuaternion(q.setFromAxisAngle(e,r*a.r*R)).applyQuaternion(q.setFromAxisAngle(n,j/N[1]*6.28318));f=1-r*r}
    else{const x=i/N[0],y=j/N[1];d=pos(mix(a.box[0],a.box[2],x),mix(a.box[1],a.box[3],y));f=Math.min(1,16*x*(1-x)*y*(1-y)*1.6)}
    D0.push(d);E.push(f);v.push(0,0,0);c.push(k.r,k.g,k.b,(.12+.72*Math.sqrt(f))*(a.r>20?.6:1));
    if(i<N[0]&&j<N[1]){const o=i*(N[1]+1)+j;ix.push(o,o+N[1]+1,o+1,o+1,o+N[1]+1,o+N[1]+2)}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));G.setAttribute('color',new T.Float32BufferAttribute(c,4));G.setIndex(ix);
  const m=new T.Mesh(G,new T.MeshLambertMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,emissive:k,emissiveIntensity:.25}));m.frustumCulled=false;
  const h=a.box?.075:Math.min(.07,a.r*.007)+.004,P=G.attributes.position;
  return[m,t=>{for(let i=0;i<D0.length;i++){const d=D0[i],r=1.014+Math.sqrt(E[i])*h*(.85+.15*Math.sin(t*1.6+d.x*14+d.y*9));P.setXYZ(i,d.x*r,d.y*r,d.z*r)}P.needsUpdate=true;G.computeVertexNormals()}];
}

/* 고른 현상을 지구본에 올린다 */
let model=null,ups=[],anchor=null,sel=null,clock=0;
function build(d){
  if(model){scene.remove(model);model.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()})}
  model=new T.Group();ups=[];scene.add(model);sel=d;anchor=null;
  (d.area||[]).forEach((a,i)=>{
    const col=(AC[d.id]||[])[i];
    if(a.line){const cv=new T.CatmullRomCurve3(a.line.map(([x,y])=>pos(x,y,1.03))),c=getComputedStyle(document.documentElement).getPropertyValue('--'+d.c).trim();
      model.add(new T.Mesh(new T.TubeGeometry(cv,90,.006,7),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.75})));
      const K=kit(model);K.parts(26,.22,'#ffffff',(i,t,p)=>{const u=(i/26+t*.05)%1,v=cv.getPointAt(u);p.x=v.x*1.006;p.y=v.y*1.006;p.z=v.z*1.006});ups.push(...K.ups)}
    else if(col!==null){const [m,u]=patch(a,col||'#ffffff');model.add(m);ups.push(u)}
  });
  const g=new T.Group(),n=pos(...d.p),e=new T.Vector3(0,1,0).cross(n).normalize(),low=tilt&&d.p[1]<-45&&d.id!=='ozone',up=n.clone();
  if(low){const v=pos(d.p[0],d.p[1]+26,1.88).sub(n).normalize(),u=v.clone().cross(e).normalize();up.copy(v).multiplyScalar(Math.cos(.95)).addScaledVector(u,Math.sin(.95))}
  const s=e.clone().cross(up);
  g.matrixAutoUpdate=true;g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(e,up,s));g.position.copy(n).multiplyScalar(low?1.15:d.area&&d.area[0].at&&d.id!=='arctic'?1.03:1.012);g.scale.setScalar(S);model.add(g);
  const f=X[d.id].fx,K=kit(g);FX[f](K,d.id,model);ups.push(...K.ups);
  if(f!=='none'&&f!=='ozone'&&f!=='field')anchor=n.clone().multiplyScalar(low?1.15:1.02).addScaledVector(s,1.22*g.scale.x);
  ups.forEach(u=>u(still?2.6:clock));
}

return{build,step(t){clock=t;if(!still)ups.forEach(u=>u(t))},anchor:()=>anchor,show(v){if(model)model.visible=v}};
}
function makePins({layer,shown,current,go}){
/* 핀: 글자가 또렷하도록 HTML로 겹쳐 놓는다 */
const pins=new Map();
D.forEach(d=>{const b=document.createElement('button');b.className='pin';b.style.setProperty('--c',`var(--${d.c})`);b.setAttribute('aria-label',`${d.n}, ${d.place}`);
  b.innerHTML=`<svg viewBox="-3 -3 22 22" aria-hidden="true"><path d="${CATS[d.c].g}"/></svg><span>${d.n}</span>`;
  b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',()=>go(d.id));layer.append(b);pins.set(d.id,{d,b,n:pos(...d.p),w:[...d.n].reduce((s,c)=>s+(c===' '?4:14),0)})});
let list=[];
function refresh(){const c=current();list=shown().map(d=>pins.get(d.id));list.sort((a,b)=>(b.d.id===c)-(a.d.id===c));pins.forEach(p=>{p.b.hidden=true;p.b.classList.toggle('on',p.d.id===c)})}
// at(고정점, 핀, 선택 여부)는 화면 좌표와 보이는지를 [x, y, 보임]으로 돌려준다
function place(at,anchor,W,H){
  const used=[],hit=b=>used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]);
  for(const p of list){
    const on=p.d.id===current(),an=on?anchor():null,[x,y,see]=an?at(an,p,true):at(null,p,on);
    if(!see||x<-20||x>W+20||y<-20||y>H+20){p.b.hidden=true;continue}
    let c='pin',b;
    if(an){b=[x-p.w*.62,y-4,x+p.w*.62,y+30];c+=' on below'}
    else{const r=on?20:14;b=[x-r,y-r,x+r,y+r];
      if(!on&&hit(b))c+=' dot';
      else{if(on)c+=' on';const rt=[x+r,y-12,x+r+8+p.w*(on?1.2:1),y+12],lt=[x-r-8-p.w*(on?1.2:1),y-12,x-r,y+12];
        if(on||(!hit(rt)&&rt[2]<W-4))used.push(rt);else if(!hit(lt)&&lt[0]>4){c+=' left';used.push(lt)}else c+=' bare'}}
    if(!c.includes('dot'))used.push(b);
    if(p.b.className!==c)p.b.className=c;p.b.hidden=false;p.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
}
return{refresh,place};
}
return{T,R,still,pos,rnd,clamp,mix,smooth,makeModels,makePins};
})();
