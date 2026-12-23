// 실제 위성사진과 실제 지형으로 된 지구본(MapLibre). 확대하면 진짜 장소까지 들어간다.
function startMapGlobe({box,layer,shown,current,go,onReady,onPlace}){
const{T,R,still,rnd,clamp,smooth,makeModels,makePins}=LIB;
const el=document.createElement('div');el.className='real';box.prepend(el);
// 별 배경
{const c=document.createElement('canvas');c.className='stars';c.width=1600;c.height=1100;const x=c.getContext('2d');for(let i=0;i<420;i++){x.globalAlpha=.25+rnd(i)*.7;x.fillStyle='#dcecf0';x.beginPath();x.arc(rnd(i+500)*1600,rnd(i+900)*1100,.5+rnd(i+77)*.9,0,7);x.fill()}box.prepend(c)}
let W=box.clientWidth,H=box.clientHeight;
const lift=lat=>Math.log2(Math.max(.15,Math.cos(lat*R))),fit=()=>Math.log2(Math.min(W,H)*.46/81.5),narrow=()=>Math.min(0,Math.log2(Math.min(W,H)/640));
const ko=['case',['==',['get','name:ko'],'조선민주주의인민공화국'],'북한',['coalesce',['get','name:ko'],['get','name:latin'],['get','name']]];
const txt=(id,src,filter,size,o={})=>({id,type:'symbol',source:'names','source-layer':src,filter,...(o.z||{}),
  layout:{'text-field':ko,'text-font':['Noto Sans Regular'],'text-size':size,'text-max-width':7,'text-padding':6,...(o.l||{})},paint:{'text-color':o.c||'#ffffff','text-halo-color':'rgba(0,20,28,.85)','text-halo-width':1.3}});
const first=D.find(d=>d.id===current()),start=current()==='el-nino'?[178,14]:[first.p[0],clamp(first.p[1],-60,60)];
const map=new maplibregl.Map({container:el,center:start,zoom:fit()+lift(start[1]),minZoom:-1,maxZoom:15.4,maxPitch:75,
  localIdeographFontFamily:'"IBM Plex Sans KR","Malgun Gothic",sans-serif',attributionControl:false,canvasContextAttributes:{antialias:true},
  style:{version:8,projection:{type:'globe'},glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sky:{'atmosphere-blend':['interpolate',['linear'],['zoom'],0,.9,2.4,.75,3.6,.32,6,.3,8,0],'sky-color':'#7db9e0','horizon-color':'#dcecf5','fog-color':'#dcecf5','sky-horizon-blend':.6,'fog-ground-blend':.85},
    sources:{
      // 저장소에 넣어 둔 작은 지구 그림. NASA 사진이 늦어도 지구가 먼저 보인다
      base:{type:'raster',tiles:[new URL('earth.jpg',location.href).href],tileSize:512,maxzoom:0},
      nasa:{type:'raster',tiles:['https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'],tileSize:256,maxzoom:8,attribution:'NASA GIBS Blue Marble'},
      s2:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:15,attribution:'<a href="https://cloudless.eox.at" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2020)'},
      dem:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:13,attribution:'지형: Mapzen Terrain Tiles'},
      names:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
    layers:[{id:'base',type:'raster',source:'base',paint:{'raster-fade-duration':0}},{id:'nasa',type:'raster',source:'nasa'},
      {id:'s2',type:'raster',source:'s2',minzoom:4,paint:{'raster-opacity':['interpolate',['linear'],['zoom'],4.4,0,6,1],'raster-brightness-max':1,'raster-saturation':.12,'raster-contrast':.06}},
      txt('n-sea','water_name',['in',['get','class'],['literal',['ocean','sea']]],['interpolate',['linear'],['zoom'],1,12,6,15],{c:'#a9dcf0'}),
      txt('n-country','place',['==',['get','class'],'country'],['interpolate',['linear'],['zoom'],1,11,6,16],{z:{maxzoom:8}}),
      txt('n-city','place',['==',['get','class'],'city'],['interpolate',['linear'],['zoom'],5,12,12,16],{z:{minzoom:5}}),
      txt('n-town','place',['in',['get','class'],['literal',['town','village','island']]],13,{z:{minzoom:9}}),
      txt('n-peak','mountain_peak',['has','name'],13,{z:{minzoom:10},c:'#ffe9a8'})]}});
map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-right');
map.touchZoomRotate.enableRotation();
map.on('error',e=>console.warn(e.error&&e.error.message||e));

/* three.js 모형을 지도와 같은 시점으로 겹쳐 그린다 */
const scene=new T.Scene(),cam=new T.PerspectiveCamera();
scene.add(cam,new T.AmbientLight(0xffffff,.62));
const sun=new T.DirectionalLight(0xfff4e0,.95);sun.position.set(-1.6,1.5,1.2);cam.add(sun);
// 지구 뒤쪽의 모형이 비치지 않게 막는 투명한 공
// 구덩이가 있는 모형 자리는 뚫어 두어 땅속이 보이게 한다
const hole={d:{value:new T.Vector3()},c:{value:2}};
const mask=new T.Mesh(new T.SphereGeometry(.997,160,80),new T.ShaderMaterial({colorWrite:false,uniforms:hole,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 d;uniform float c;varying vec3 p;void main(){if(dot(normalize(p),d)>c)discard;gl_FragColor=vec4(0.);}'}));mask.renderOrder=-10;scene.add(mask);
const M=makeModels(scene,{tilt:false,size:.1}),P=makePins({layer,shown,current,go}),v3=new T.Vector3(),turn=new T.Matrix4().makeRotationY(-Math.PI/2),full=new T.Matrix4();
let gl3,shim,clock=0,last=performance.now(),modelOn=true,spin=false,place=null,nameOn=true,ready=false,globeOK=false,touched=false;map.on('movestart',e=>{if(e.originalEvent)touched=true});
const visible=()=>modelOn&&!place&&map.getZoom()<5.6;
const layer3={id:'models',type:'custom',renderingMode:'3d',
  onAdd(m,gl){const c=gl.canvas;shim={width:c.width,height:c.height,style:{},addEventListener(){},removeEventListener(){}};gl3=new T.WebGLRenderer({canvas:shim,context:gl,antialias:true});gl3.autoClear=false;gl3.outputEncoding=T.sRGBEncoding},
  render(gl,a){
    const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;if(!still)clock+=dt;
    globeOK=map.getZoom()<9;if(!globeOK)return;
    full.fromArray(a.defaultProjectionData.mainMatrix).multiply(turn);
    // 투영 행렬에서 카메라 위치를 되찾는다
    const e=full.clone().invert().elements,eye=new T.Vector3(e[8]/e[11],e[9]/e[11],e[10]/e[11]);
    const c=map.getCenter();cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(LIB.pos(c.lng,c.lat));cam.updateMatrixWorld(true);
    cam.projectionMatrix.multiplyMatrices(full,cam.matrixWorld);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const v=visible();M.show(v);if(!v)return;
    M.step(clock);
    const pit=M.pit();hole.c.value=pit?pit.cos:2;if(pit)hole.d.value.copy(pit.dir);
    const k=gl.canvas;if(shim.width!==k.width||shim.height!==k.height)gl3.setSize(k.width,k.height,false);
    gl3.resetState();gl3.setViewport(0,0,k.width,k.height);gl3.clearDepth();gl3.render(scene,cam);gl3.resetState();
    if(!still)map.triggerRepaint();
  }};

const view={'milky-sea':4.7,ozone:[1.9,25],saa:[2.2,25],'el-nino':[2.3,30],iod:[2.5,30],arctic:[2.6,30],sargassum:[2.6,35],'cold-blob':3.1,'yellow-dust':3.1,'heat-dome':3.45};
function select(d){
  touched=true;  setPlace(null);M.build(d);P.refresh();
  let v=view[d.id]||4;v=Array.isArray(v)?v:[v,44];const lat=clamp(d.p[1],-78,80);
  map.flyTo({center:[d.p[0],lat],zoom:v[0]+lift(lat)+narrow(),pitch:v[1],bearing:0,duration:2400,padding:{top:0,bottom:0,left:padL}});
}
// 실제 장소 화면. mode: obs 그날의 관측, cmp 비교할 날, land 땅의 모습
let mode='land';
function setPlace(id,m){
  place=id;mode=m||'land';
  ['n-town','n-peak'].forEach(l=>ready&&map.setLayoutProperty(l,'visibility',nameOn&&!id?'visible':'none'));
  drawObs();drawMarks();onPlace(id);map.triggerRepaint();
}
let obsId=null;
function drawObs(){
  if(!ready)return;
  const o=place&&mode!=='land'&&OBS[place],d=o&&(mode==='cmp'?o.c:o.d),id=o?'obs-'+o.l+d:null;
  if(id===obsId)return;
  if(obsId){map.removeLayer(obsId);map.removeSource(obsId)}
  obsId=id;if(!o)return;
  const png=o.l!==COLOR;
  map.addSource(id,{type:'raster',tiles:[`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${o.l}/default/${d}/GoogleMapsCompatible_Level${o.z}/{z}/{y}/{x}.${png?'png':'jpg'}`],tileSize:256,maxzoom:o.z,attribution:'NASA GIBS'});
  map.addLayer({id,type:'raster',source:id,paint:{'raster-opacity':png?.92:1,'raster-fade-duration':200}},'n-sea');
}
let marks=[];
function drawMarks(){
  marks.forEach(m=>m.b.remove());
  const l=!place?[]:mode==='land'?MARK[place]||[]:mode==='cmp'?OBS[place].cm:OBS[place].m;
  marks=l.map(([x,y,t])=>{const b=document.createElement('div');b.className='mark';b.innerHTML=`<i></i><span>${t}</span>`;layer.append(b);return{b,p:[x,y],w:b.lastChild.offsetWidth||t.length*14}});
}
function placeMarks(){
  const used=[],hit=b=>used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]);
  marks.forEach(m=>{
    const q=map.project(m.p),r=[q.x+18,q.y-15,q.x+22+m.w,q.y+15],l=[q.x-22-m.w,q.y-15,q.x-18,q.y+15],u=[q.x-m.w/2,q.y-50,q.x+m.w/2,q.y-18],d=[q.x-m.w/2,q.y+18,q.x+m.w/2,q.y+50];
    const ok=b=>!hit(b)&&b[0]>4&&b[2]<W-4&&b[1]>4,c=ok(r)?['',r]:ok(l)?['left',l]:ok(u)?['up',u]:ok(d)?['down',d]:q.x>W/2?['left',l]:['',r];
    used.push(c[1],[q.x-14,q.y-14,q.x+14,q.y+14]);
    m.b.className='mark '+c[0];m.b.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`;m.b.hidden=q.x<-20||q.x>W+20||q.y<-20||q.y>H+20;
  });
}
// 지도 엔진이 앞 장소의 해발 높이를 그대로 쓰는 일이 있어, 도착하면 그곳의 높이로 바로잡는다
let settle=0;
function fixView(to){
  const n=++settle,fix=()=>{
    if(n!==settle||!place||mode!=='land')return;
    const g=map.queryTerrainElevation(to.center);
    if(g!=null&&Math.abs(map.getCenterElevation()-g)>30)map.jumpTo({...to,elevation:g});
  };
  map.once('moveend',()=>{fix();map.once('idle',fix)});
}
function flyMode(ms){
  const o=OBS[place],p=mode==='land'?REAL[place]:o.v,g=mode==='land';
  const to={center:[p[0],p[1]],zoom:p[2]+(g?Math.min(0,narrow()*.6):lift(p[1])+narrow()),pitch:g?p[3]:0,bearing:0,padding:{top:0,left:padL,bottom:Math.min(H*.36,document.querySelector('#cap').offsetHeight+10)}};
  map.flyTo({...to,duration:ms,curve:1.5});if(g)fixView(to);
}
function goPlace(id){
  if(place){select(D.find(d=>d.id===id));return}
  touched=true;setPlace(id,OBS[id]?'obs':'land');flyMode(3800);
}
function setMode(m){const jump=(m==='land')!==(mode==='land');setPlace(place,m);if(jump)flyMode(2600)}
function info(){
  const o=OBS[place];
  return{text:mode==='land'?REAL[place][4]:mode==='cmp'?o.ct:o.t,
    note:mode==='land'?'2020년에 찍은 위성사진과 실제 지형입니다. 산의 높이는 1.35배로 강조했습니다.':`${dayText(mode==='cmp'?o.c:o.d)} NASA 위성 관측 자료`,
    modes:!o?[]:[['obs',dayText(o.d)],...(o.c?[['cmp','비교: '+dayText(o.c)]]:[]),...(REAL[place]?[['land','땅의 모습']]:[])],mode};
}
// 솟은 지형은 가까이 갔을 때만 켠다
let ter=false,padL=0;
const terrain=()=>{const on=map.getZoom()>7;if(!ready||on===ter)return;ter=on;map.setTerrain(on?{source:'dem',exaggeration:1.35}:null)};
map.on('zoom',terrain);map.on('moveend',terrain);

function drawPins(){
  if(!W)return;
  // 가까이 들어갔을 때는 화면 근처의 핀만 남긴다
  const z=map.getZoom(),mid=map.getCenter(),c=LIB.pos(mid.lng,mid.lat),near=z>5?Math.cos(Math.min(90,1500/2**z)*R):-1;
  placeMarks();
  // 모형 위에 겹치는 다른 핀은 숨긴다
  const sel=D.find(d=>d.id===current()),mn=visible()&&M.radius()?LIB.pos(...sel.p):null,mc=mn&&Math.cos(M.radius()*1.05);
  P.place((an,p,on)=>{
    const see=!(mn&&!on&&p.n.dot(mn)>mc)&&(!place&&(!globeOK||p.n.dot(cam.position)>1+(on?-.02:.03))&&p.n.dot(c)>=near);
    if(an){v3.copy(an).project(cam);return[(v3.x+1)*W/2,(1-v3.y)*H/2,see]}
    const q=map.project(p.d.p);return[q.x,q.y,see];
  },()=>visible()?M.anchor():null,W,H);
}
map.on('render',drawPins);
box.addEventListener('wheel',e=>{if(e.deltaY>0&&map.getZoom()<=fit()+lift(map.getCenter().lat)-.25)e.stopImmediatePropagation()},{capture:true,passive:true});
let t0=0;(function turnLoop(t){requestAnimationFrame(turnLoop);const dt=Math.min(.1,(t-t0)/1000||0);t0=t;if(spin&&!map.isMoving()&&map.getZoom()<5.6){const c=map.getCenter();map.jumpTo({center:[c.lng+dt*5,c.lat]})}})(0);
const ro=new ResizeObserver(()=>{W=box.clientWidth;H=box.clientHeight;map.resize();if(!touched)map.jumpTo({zoom:fit()+lift(map.getCenter().lat)})});ro.observe(box);
const fold=()=>el.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
// 지구 그림이 한 장이라도 뜨면 바로 보여 준다. 그전에는 이름표만 떠서 안내 글과 겹치지 않게 숨긴다
el.style.opacity=0;layer.style.visibility='hidden'; // 출처 글씨는 visibility로 숨겨지지 않아 투명하게 한다
let open=false;const reveal=()=>{if(open)return;open=true;map.off('sourcedata',seen);fold();el.style.opacity='';layer.style.visibility='';onReady(true)};
const seen=e=>{if(e.tile&&e.tile.state==='loaded'&&(e.sourceId==='base'||e.sourceId==='nasa'))map.once('render',reveal)};
map.on('sourcedata',seen);
map.once('load',()=>{reveal();fold();map.once('idle',fold)});
map.once('style.load',()=>{ready=true;map.addLayer(layer3);if(place)setPlace(place,mode);M.build(first);P.refresh();if(!place&&current()!=='el-nino')select(D.find(d=>d.id===current()))});
const names=v=>['n-sea','n-country','n-city','n-town','n-peak'].forEach(l=>map.setLayoutProperty(l,'visibility',v&&!(place&&/town|peak/.test(l))?'visible':'none'));
return{refresh:()=>{P.refresh();map.triggerRepaint()},select,goPlace,hasPlace:id=>!!(REAL[id]||OBS[id]),hasObs:id=>!!OBS[id],setMode,info,
  zoomIn:()=>{touched=true;map.zoomIn()},zoomOut:()=>{touched=true;map.zoomOut()},
  reset(){setPlace(null);const c=map.getCenter();map.flyTo({center:c,zoom:fit()+lift(c.lat),pitch:0,bearing:0,duration:1800,padding:{top:0,bottom:0,left:padL}})},
  pad(px){padL=px;map.easeTo({padding:{...map.getPadding(),left:px},duration:350})},
  tools:[['지명',true,()=>{names(nameOn=!nameOn);return nameOn}],['모형',true,()=>{modelOn=!modelOn;map.triggerRepaint();return modelOn}],['회전',false,()=>spin=!spin]]};
}
