// 두 지구본(실제 지도, 예비용)이 함께 쓰는 입체 모형과 핀
const LIB=(()=>{
const T=THREE,R=Math.PI/180;T.ColorManagement.legacyMode=false;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pos=(lon,lat,r=1)=>{const a=(90-lat)*R,b=(lon+180)*R;return new T.Vector3(-r*Math.sin(a)*Math.cos(b),r*Math.cos(a),r*Math.sin(a)*Math.sin(b))};
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,k)=>a+(b-a)*k, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function makeModels(scene,{tilt,size,lift}){
const S=size,{kit,FX}=makeEffects({T,pos,rnd,clamp,mix,smooth},S,lift);
const HOT='#ff4326',COLD='#2f74ff',AC={'el-nino':[HOT],iod:[HOT,COLD],'cold-blob':[COLD],'milky-sea':['#eafcff'],'heat-dome':[null],saa:['#a96bff'],arctic:[null],ozone:[null]};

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
let model=null,ups=[],anchor=null,sel=null,clock=0,pit=null;
function build(d){
  if(model){scene.remove(model);model.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&[].concat(o.material).forEach(m=>m.dispose())})}
  model=new T.Group();ups=[];scene.add(model);sel=d;anchor=null;
  (d.area||[]).forEach((a,i)=>{
    const col=(AC[d.id]||[])[i];
    if(a.line){const cv=new T.CatmullRomCurve3(a.line.map(([x,y])=>pos(x,y,1.03))),c=getComputedStyle(document.documentElement).getPropertyValue('--'+d.c).trim();
      model.add(new T.Mesh(new T.TubeGeometry(cv,120,.0014,6),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.75})));
      const K=kit(model,S);K.parts(26,.09,'#ffffff',(i,t,p)=>{const u=(i/26+t*.05)%1,v=cv.getPointAt(u);p.x=v.x*1.006;p.y=v.y*1.006;p.z=v.z*1.006});ups.push(...K.ups)}
    else if(col!==null){const [m,u]=patch(a,col||'#ffffff');model.add(m);ups.push(u)}
  });
  const g=new T.Group(),n=pos(...d.p),e=new T.Vector3(0,1,0).cross(n).normalize(),low=tilt&&d.p[1]<-45&&d.id!=='ozone',up=n.clone();
  if(low){const v=pos(d.p[0],d.p[1]+26,1.88).sub(n).normalize(),u=v.clone().cross(e).normalize();up.copy(v).multiplyScalar(Math.cos(.95)).addScaledVector(u,Math.sin(.95))}
  const s=e.clone().cross(up);
  g.matrixAutoUpdate=true;g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(e,up,s));g.position.copy(n).multiplyScalar(low?1.15:d.area&&d.area[0].at&&d.id!=='arctic'?1.03:1.004);g.scale.setScalar(S);model.add(g);
  const f=X[d.id].fx,K=kit(g);FX[f](K,d.id,model);ups.push(...K.ups);
  pit=K.pit?{dir:n,cos:Math.cos(1.02*g.scale.x)}:null;if(lift&&K.pit)g.position.addScaledVector(n,K.pit*g.scale.x);
  if(f!=='none'&&f!=='ozone'&&f!=='field')anchor=n.clone().multiplyScalar(low?1.15:1.02).addScaledVector(s,1.22*g.scale.x);
  ups.forEach(u=>u(still?2.6:clock));
}

return{build,step(t){clock=t;if(!still)ups.forEach(u=>u(t))},anchor:()=>anchor,radius:()=>anchor&&model?model.children[model.children.length-1].scale.x:0,pit:()=>pit,show(v){if(model)model.visible=v}};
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
