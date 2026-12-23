// 예비용 지구본: 실제 지도 서버를 쓸 수 없는 곳(claude.ai 웹 링크 등)에서만 쓴다
function startGlobe({box,layer,shown,current,go,onReady}){
const{T,R,still,pos,rnd,clamp,mix,smooth,makeModels,makePins}=LIB;

const gl=new T.WebGLRenderer({antialias:true,alpha:true});
gl.outputEncoding=T.sRGBEncoding;gl.setPixelRatio(Math.min(devicePixelRatio,2));
box.prepend(gl.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.01,60);
scene.add(cam,new T.AmbientLight(0xffffff,.6));
const sun=new T.DirectionalLight(0xfff4e0,.95);sun.position.set(-1.6,1.5,1.2);cam.add(sun);
const ctl=new T.OrbitControls(cam,box);
Object.assign(ctl,{enablePan:false,enableDamping:true,dampingFactor:.07,minDistance:1.32,autoRotateSpeed:.7});

/* 별, 지구, 대기, 구름 */
{const v=[];for(let i=0;i<1500;i++){const z=rnd(i)*2-1,a=rnd(i+9e3)*6.283,s=Math.sqrt(1-z*z)*25;v.push(s*Math.cos(a),z*25,s*Math.sin(a))}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));scene.add(new T.Points(g,new T.PointsMaterial({color:0xcfe6ea,size:1.5,sizeAttenuation:false})))}
const earthMat=new T.MeshPhongMaterial({color:0x0b4f5e,shininess:26,specular:0x04080a});
const earth=new T.Mesh(new T.SphereGeometry(1,400,200),earthMat);scene.add(earth);
scene.add(new T.Mesh(new T.SphereGeometry(1.1,64,48),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);p=normalize(m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader:'varying vec3 n,p;void main(){float f=pow(clamp(dot(n,p),0.,1.)*2.05,4.6);gl_FragColor=vec4(.35,.78,1.,clamp(f*.75,0.,.8));}'})));
// 구름 무늬는 처음 한 번만 그림으로 만들어 두고 천천히 돌린다
const cloudRT=new T.WebGLRenderTarget(2048,1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const cloudArt=new T.ShaderMaterial({blending:T.NoBlending,depthTest:false,
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;
  float h(vec3 q){q=fract(floor(q+.5)*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
  float v(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 q){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*v(q);q=q*2.07+3.1;w*=.5;}return s;}
  void main(){float b=u.x*6.2831853,s=sin((1.-u.y)*3.14159265);vec3 q=vec3(-s*cos(b),cos((1.-u.y)*3.14159265),s*sin(b))*vec3(2.4,4.2,2.4)+7.;float d=fb(q+1.6*vec3(fb(q+4.),fb(q+9.),fb(q+2.)));
  float c=smoothstep(.52,.78,d);gl_FragColor=vec4(1.,1.,1.,c);}`});
{const q=new T.Mesh(new T.PlaneGeometry(2,2),cloudArt);q.frustumCulled=false;const sc=new T.Scene();sc.add(q);gl.setRenderTarget(cloudRT);gl.render(sc,cam);gl.setRenderTarget(null)}
const cloudMat=new T.MeshLambertMaterial({map:cloudRT.texture,transparent:true,depthWrite:false});
const clouds=new T.Mesh(new T.SphereGeometry(1.045,96,64),cloudMat);scene.add(clouds);let cloudOn=true;

const base='https://cdn.jsdelivr.net/npm/three-globe@2.31.0/example/img/',tl=new T.TextureLoader();tl.setCrossOrigin('anonymous');
const max=gl.capabilities.getMaxAnisotropy();
tl.load(base+'earth-blue-marble.jpg',x=>{x.encoding=T.sRGBEncoding;x.anisotropy=max;earthMat.color.set(0xffffff);earthMat.map=x;earthMat.needsUpdate=true;onReady(true)},undefined,drawEarth);
tl.load(base+'earth-topology.png',x=>{Object.assign(earthMat,{displacementMap:x,displacementScale:.034,bumpMap:x,bumpScale:.012});earthMat.needsUpdate=true},undefined,()=>{});
tl.load(base+'earth-water.png',x=>{earthMat.specularMap=x;earthMat.specular.set(0x05090c);earthMat.needsUpdate=true},undefined,()=>{});

// 위성사진을 쓸 수 없는 곳에서는 해안선 자료로 지구 그림을 직접 그린다
async function drawEarth(){
  const js=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
  try{
    await js('https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js');
    await js('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js');
    await js('https://cdn.jsdelivr.net/npm/datamaps@0.5.9/dist/datamaps.world.min.js');
    const w=2048,h=1024,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
    const tp=Datamap.prototype.worldTopo,land=topojson.merge(tp,tp.objects.world.geometries);
    const pr=d3.geoEquirectangular().translate([w/2,h/2]).scale(w/6.28318);
    const m=mk(),mx=m.getContext('2d');mx.fillStyle='#fff';mx.beginPath();d3.geoPath(pr,mx)(land);mx.fill();
    const b=mk(),bx=b.getContext('2d');bx.filter='blur(16px)';bx.drawImage(m,0,0);
    const A=mx.getImageData(0,0,w,h).data,B=bx.getImageData(0,0,w,h).data;
    const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,s=k=>k*k*(3-2*k),r=(a,c)=>rnd(a*57+c*131);return mix(mix(r(i,j),r(i+1,j),s(f)),mix(r(i,j+1),r(i+1,j+1),s(f)),s(g))};
    const fb=(x,y)=>n2(x,y)*.5+n2(x*2.1,y*2.1)*.27+n2(x*4.3,y*4.3)*.15+n2(x*9,y*9)*.08;
    const L=[[0,[46,94,46]],[12,[78,110,52]],[20,[190,160,104]],[31,[186,158,108]],[40,[112,122,68]],[55,[62,92,58]],[66,[112,116,96]],[74,[226,232,234]],[90,[246,249,250]]];
    const out=mk(),ox=out.getContext('2d'),im=ox.createImageData(w,h),O=im.data;
    for(let y=0;y<h;y++){const la=90-(y+.5)/h*180;for(let x=0;x<w;x++){
      const k=(y*w+x)*4,q=fb(x/60,y/60);let c;
      if(A[k+3]>127){let l=clamp(Math.abs(la)+(q-.5)*26,0,89.9);if(la<-61)l=89;const lo=x/w*360-180;if(lo>-60&&lo<-20&&la>60&&la<83)l=88;let i=0;while(L[i+1][0]<l)i++;const u=(l-L[i][0])/(L[i+1][0]-L[i][0]),sh=.82+q*.36;c=L[i][1].map((a,j)=>mix(a,L[i+1][1][j],u)*sh)}
      else{const u=B[k+3]/255;c=[mix(8,46,u*1.5),mix(44,140,u*1.4),mix(78,158,u*1.3)].map(a=>a*(.93+q*.14))}
      O[k]=c[0];O[k+1]=c[1];O[k+2]=c[2];O[k+3]=255}}
    ox.putImageData(im,0,0);const x=new T.CanvasTexture(out);x.encoding=T.sRGBEncoding;x.anisotropy=max;
    earthMat.color.set(0xffffff);earthMat.map=x;earthMat.needsUpdate=true;onReady(true);
  }catch(e){console.error(e);onReady(false)}
}

const M=makeModels(scene,{tilt:true,lift:true,size:.125}),P=makePins({layer,shown,current,go}),v3=new T.Vector3();
/* 카메라 */
let W=0,H=0,fly=null,side=1,sideTo=1,clock=0;
const far=()=>1.12/Math.sin(Math.atan(Math.tan(20*R)*Math.min(1,W/H)));
const view={'milky-sea':1.6,ozone:2.5,saa:2.6,'el-nino':2.5,iod:2.35,arctic:2.3,sargassum:2.35,'cold-blob':2.1,'yellow-dust':2.15,'heat-dome':2.05};
function flyTo(dir,dist){
  const a=cam.position.clone().normalize(),d0=cam.position.length();
  if(still){cam.position.copy(dir).multiplyScalar(dist);fly=null;return}
  fly={a,b:dir.clone(),d0,d1:dist,u:0,lift:Math.min(.6,a.angleTo(dir)*.35)};ctl.enabled=false;
}
function select(d,first){
  M.build(d);sideTo=d.p[1]<-45?-1:1;if(first)side=sideTo;
  const la=d.p[1]-26*sideTo,dir=pos(d.p[0],clamp(la,-80,80));
  if(first){cam.position.copy(pos(clamp(d.p[0],-180,180)+(d.id==='el-nino'?-32:0),d.id==='el-nino'?12:clamp(la,-60,60),far()))}
  else flyTo(dir,Math.min((view[d.id]||1.88)*(W<H*.95?1.1:1),far()));
}
let padL=0,padX=0;
function size(){W=box.clientWidth;H=box.clientHeight;if(!W||!H)return;gl.setSize(W,H,false);cam.aspect=W/H;ctl.maxDistance=far()*1.02;cam.updateProjectionMatrix()}
const zoomBy=k=>flyTo(cam.position.clone().normalize(),clamp(cam.position.length()*k,ctl.minDistance,ctl.maxDistance));
// 다 축소한 상태에서 휠을 더 내리면 지구본 대신 페이지가 내려간다
box.addEventListener('wheel',e=>{if(e.deltaY>0&&cam.position.length()>=ctl.maxDistance*.995||fly)e.stopImmediatePropagation()},{capture:true,passive:true});
let last=0,seen=true;
const io=new IntersectionObserver(e=>seen=e[0].isIntersecting);io.observe(box);
function frame(ms){
  requestAnimationFrame(frame);if(!seen||!W)return;
  const dt=Math.min(.2,(ms-last)/1000);last=ms;if(!still)clock+=dt;
  if(fly){fly.u=Math.min(1,fly.u+dt/1.5);const k=smooth(0,1,fly.u),ang=fly.a.angleTo(fly.b);let v;
    if(ang>3.1)v=fly.b.clone();else if(ang<.001)v=fly.b.clone();else v=fly.a.clone().multiplyScalar(Math.sin((1-k)*ang)/Math.sin(ang)).add(fly.b.clone().multiplyScalar(Math.sin(k*ang)/Math.sin(ang)));
    cam.position.copy(v.normalize()).multiplyScalar(mix(fly.d0,fly.d1,k)+Math.sin(k*3.1416)*fly.lift);cam.lookAt(0,0,0);if(fly.u>=1){fly=null;ctl.enabled=true}}
  else ctl.update();
  side=still?sideTo:mix(side,sideTo,1-Math.exp(-dt*3));
  const dist=cam.position.length(),sh=clamp((3-dist)/1.1,0,1)*1.32*side;
  padX+=(padL-padX)*.15;cam.setViewOffset(W,H,-padX/2,-sh*H/2,W,H);
  ctl.rotateSpeed=clamp((dist-1)*.42,.12,.8);
  clouds.rotation.y=clock*.006;cloudMat.opacity=cloudOn?.85*smooth(1.45,2.5,dist):0;clouds.visible=cloudMat.opacity>.01;
  M.step(clock);
  cam.updateMatrixWorld();gl.render(scene,cam);P.place((an,p,on)=>{const see=p.n.dot(cam.position)>1+(on?-.06:.05);v3.copy(an||p.n).multiplyScalar(an?1:on?1.09:1.035).project(cam);return[(v3.x+1)*W/2,(1-v3.y)*H/2,see]},M.anchor,W,H);
}
const ro=new ResizeObserver(size);ro.observe(box);size();
select(D.find(d=>d.id===current()),true);P.refresh();requestAnimationFrame(frame);
return{pad:px=>{padL=px},refresh:P.refresh,select:d=>{select(d);P.refresh()},zoomIn:()=>zoomBy(.75),zoomOut:()=>zoomBy(1.33),reset:()=>flyTo(cam.position.clone().normalize(),far()),
  tools:[['구름',true,()=>cloudOn=!cloudOn],['회전',false,()=>ctl.autoRotate=!ctl.autoRotate]]};
}
