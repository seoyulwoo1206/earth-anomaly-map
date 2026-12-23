// 실제 위성사진과 실제 지형으로 된 지구본(MapLibre). 확대하면 진짜 장소까지 들어간다.
// REAL: [경도, 위도, 확대 단계, 기울기, 사진에서 볼 것]
const REAL={
 'el-nino':[-157.4,1.87,9.6,35,'뜨거워지는 바다 한가운데 있는 키리바시의 크리스마스섬입니다. 엘니뇨 때는 이곳에 비가 크게 늘어납니다.'],
 iod:[45.204,4.738,12.8,35,'2019년에 강이 넘쳐 큰 홍수를 겪은 소말리아 벨레드웨이네입니다. 강이 도시를 휘감고 흐릅니다.'],
 'cold-blob':[-44.2,60.1,8.2,50,'그린란드 남쪽 끝입니다. 이 앞바다가 유독 차가워진 곳입니다.'],
 'milky-sea':[107.2,-7.7,8.2,35,'인도네시아 자바섬의 남쪽 해안입니다. 이 바깥 바다가 하얗게 빛났습니다.'],
 arctic:[16.5,78.4,7,50,'바렌츠해 옆 스발바르 제도입니다. 북극에서도 특히 빨리 더워지는 곳입니다.'],
 aurora:[78.96,32.78,10.4,40,'인도 북부 한레입니다. 높고 건조해 천문대가 있으며, 2024년 5월 이곳 하늘이 붉게 물들었습니다.'],
 catarina:[-49.6,-29.1,9.6,40,'2004년 폭풍이 상륙한 브라질 남부 해안입니다.'],
 sargassum:[-86.87,20.85,10.4,35,'모자반이 자주 밀려와 쌓이는 멕시코 카리브해 해안입니다.'],
 coral:[145.98,-16.62,9.8,30,'바다 위 옥색 무늬 하나하나가 산호초입니다.'],
 'tidal-bore':[121.0,30.4,8.3,20,'오른쪽 바다에서 왼쪽 강으로 갈수록 깔때기처럼 좁아집니다.'],
 'heat-dome':[-121.58,50.233,11.4,65,'리턴은 두 강이 만나는 깊은 골짜기에 있어 열이 모이기 쉽습니다.'],
 'sahara-snow':[-0.59,32.74,10.6,60,'산과 붉은 모래 언덕이 맞닿은 곳입니다.'],
 catatumbo:[-71.6,9.6,7.4,50,'넓은 호수를 산맥이 세 방향에서 둘러싸고 있습니다.'],
 'morning-glory':[139.55,-17.6,8.4,30,'구름은 위쪽 바다에서 버크타운 쪽으로 밀려옵니다.'],
 nyos:[10.297,6.438,13.2,55,'가운데 호수가 니오스호입니다. 가스는 골짜기를 따라 흘러내렸습니다.'],
 yamal:[68.371,69.971,11,30,'작은 호수가 흩어진 영구동토입니다. 첫 구덩이는 나중에 물이 차서 호수처럼 변했습니다.'],
 tonga:[-175.39,-20.545,12.4,30,'2020년에 찍은 사진이라 2022년 폭발로 대부분 사라지기 전의 섬이 보입니다.'],
 afar:[40.5,12.6,10,60,'검은 용암이 덮은 땅에 갈라진 금이 길게 나 있습니다.'],
 'dead-sea':[35.45,31.35,9.6,45,'아래쪽의 네모난 구역은 소금과 광물을 얻는 증발 연못입니다.'],
 pohang:[129.366,36.109,11.8,50,'지진이 일어난 흥해읍 일대입니다.'],
 darvaza:[58.4394,40.2526,14,30,'사막 가운데의 작고 어두운 점이 불타는 구덩이입니다.'],
 atacama:[-71.1,-28.1,9.2,50,'평소에는 이렇게 메마른 땅입니다. 꽃은 비가 온 해에만 핍니다.'],
 'sailing-stones':[-117.562,36.681,12.8,60,'산 사이의 납작하고 밝은 땅이 돌이 움직이는 마른 호수입니다.'],
 'fairy-circles':[15.95,-24.95,13.2,40,'원 하나가 몇 m뿐이라 이 사진에서는 잘 보이지 않습니다. 아래 구글 지도에서 확대해 보세요.'],
 'ice-valley':[128.985,35.57,12.8,65,'천황산 북쪽의 가파르고 그늘진 골짜기입니다.'],
 'jeju-vortex':[126.53,33.37,9.7,60,'가운데 솟은 한라산이 바람을 양쪽으로 가릅니다.'],
 yanggan:[128.45,38.12,9.8,65,'서풍이 이 산맥을 넘어 오른쪽 동해안으로 쏟아집니다.'],
 'jindo-sea':[126.349,34.408,12.8,35,'진도와 작은 섬 모도 사이에 바닷길이 드러납니다.'],
 meteotsunami:[126.5,36.3,10.4,35,'얕고 넓은 서해와 맞닿은 보령 해안입니다.'],
 'red-tide':[128.45,34.78,10,35,'섬이 많고 물이 잔잔한 양식장 바다입니다.'],
 'yellow-dust':[102.3,43.77,9.6,55,'고비사막의 산과 모래 언덕입니다. 흙을 붙잡아 줄 풀이 거의 없습니다.'],
 haboob:[32.52,15.61,10,35,'사막 속 두 갈래 나일강이 만나는 곳에 하르툼이 있습니다.'],
 lenticular:[-121.76,46.852,10.9,68,'홀로 높이 솟은 레이니어산입니다. 하얀 부분은 빙하입니다.'],
 'volcanic-lightning':[130.657,31.585,11.3,60,'바다 한가운데 솟은 사쿠라지마 화산입니다.'],
 'blue-fire':[114.242,-8.058,13.2,60,'분화구 안 옥색 물이 강한 산성 호수입니다.'],
 dickson:[-26.9,72.83,8.6,60,'가파른 벽 사이의 좁고 긴 피오르입니다. 물이 갇혀 출렁이기 쉽습니다.'],
 'slow-slip':[-123.8,48.6,7.4,50,'이 섬 아래로 바다 판이 파고들고 있습니다.'],
 'old-faithful':[-110.83,44.462,13.6,45,'희게 보이는 곳은 온천물이 남긴 광물이 덮인 땅입니다.'],
 penitentes:[-69.8,-30.2,9.8,55,'해발 4,000 m가 넘는 메마른 고산지대입니다.'],
 uyuni:[-67.5,-20.2,8.2,40,'하얗게 보이는 넓은 땅이 모두 소금입니다.'],
 hillier:[123.2028,-34.095,13.8,30,'짙푸른 바다 바로 옆에 분홍빛 호수가 붙어 있습니다. 이 사진에서는 주황색에 가깝게 찍혔습니다.'],
 'singing-sand':[94.67,40.08,12,60,'초록빛 둔황 오아시스 바로 아래에 모래 산이 솟아 있습니다.']
};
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
    sky:{'atmosphere-blend':['interpolate',['linear'],['zoom'],0,1,5,1,8,0],'sky-color':'#7db9e0','horizon-color':'#dcecf5','fog-color':'#dcecf5','sky-horizon-blend':.6,'fog-ground-blend':.85},
    sources:{
      nasa:{type:'raster',tiles:['https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'],tileSize:256,maxzoom:8,attribution:'NASA GIBS Blue Marble'},
      s2:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:15,attribution:'<a href="https://cloudless.eox.at" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2020)'},
      dem:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:13,attribution:'지형: Mapzen Terrain Tiles'},
      names:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
    layers:[{id:'nasa',type:'raster',source:'nasa'},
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
const mask=new T.Mesh(new T.SphereGeometry(.997,128,64),new T.MeshBasicMaterial({colorWrite:false}));mask.renderOrder=-10;scene.add(mask);
const M=makeModels(scene,{tilt:false,size:.08}),P=makePins({layer,shown,current,go}),v3=new T.Vector3(),turn=new T.Matrix4().makeRotationY(-Math.PI/2),full=new T.Matrix4();
let gl3,shim,clock=0,last=performance.now(),modelOn=true,spin=false,place=null,globeOK=false,touched=false;map.on('movestart',e=>{if(e.originalEvent)touched=true});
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
    const k=gl.canvas;if(shim.width!==k.width||shim.height!==k.height)gl3.setSize(k.width,k.height,false);
    gl3.resetState();gl3.setViewport(0,0,k.width,k.height);gl3.render(scene,cam);gl3.resetState();
    if(!still)map.triggerRepaint();
  }};

const view={'milky-sea':4.7,ozone:[1.9,25],saa:[2.2,25],'el-nino':[2.3,30],iod:[2.5,30],arctic:[2.6,30],sargassum:[2.6,35],'cold-blob':3.1,'yellow-dust':3.1,'heat-dome':3.3};
function select(d){
  touched=true;  setPlace(null);M.build(d);P.refresh();
  let v=view[d.id]||3.75;v=Array.isArray(v)?v:[v,48];const lat=clamp(d.p[1],-78,80);
  map.flyTo({center:[d.p[0],lat],zoom:v[0]+lift(lat)+narrow(),pitch:v[1],bearing:0,duration:2400,padding:{top:0,bottom:0}});
}
function setPlace(id){if(place===id)return;place=id;onPlace(id);map.triggerRepaint()}
function goPlace(id){
  if(place){select(D.find(d=>d.id===id));return}
  const p=REAL[id];setPlace(id);map.flyTo({center:[p[0],p[1]],zoom:p[2]+Math.min(0,narrow()*.6),pitch:p[3],bearing:0,duration:4200,curve:1.5});
}
// 솟은 지형은 가까이 갔을 때만 켠다
let ter=false,ready=false;
const terrain=()=>{const on=map.getZoom()>7;if(!ready||on===ter)return;ter=on;map.setTerrain(on?{source:'dem',exaggeration:1.35}:null)};
map.on('zoom',terrain);map.on('moveend',terrain);

function drawPins(){
  if(!W)return;
  // 가까이 들어갔을 때는 화면 근처의 핀만 남긴다
  const z=map.getZoom(),mid=map.getCenter(),c=LIB.pos(mid.lng,mid.lat),near=z>5?Math.cos(Math.min(90,1500/2**z)*R):-1;
  P.place((an,p,on)=>{
    const see=on&&place||(!globeOK||p.n.dot(cam.position)>1+(on?-.02:.03))&&p.n.dot(c)>=near;
    if(an){v3.copy(an).project(cam);return[(v3.x+1)*W/2,(1-v3.y)*H/2,see]}
    const q=map.project(on&&place?[REAL[place][0],REAL[place][1]]:p.d.p);return[q.x,q.y,see];
  },()=>visible()?M.anchor():null,W,H);
}
map.on('render',drawPins);
box.addEventListener('wheel',e=>{if(e.deltaY>0&&map.getZoom()<=fit()+lift(map.getCenter().lat)-.25)e.stopImmediatePropagation()},{capture:true,passive:true});
let t0=0;(function turnLoop(t){requestAnimationFrame(turnLoop);const dt=Math.min(.1,(t-t0)/1000||0);t0=t;if(spin&&!map.isMoving()&&map.getZoom()<5.6){const c=map.getCenter();map.jumpTo({center:[c.lng+dt*5,c.lat]})}})(0);
const ro=new ResizeObserver(()=>{W=box.clientWidth;H=box.clientHeight;map.resize();if(!touched)map.jumpTo({zoom:fit()+lift(map.getCenter().lat)})});ro.observe(box);
const fold=()=>el.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
map.once('load',()=>{layer.style.visibility='';onReady(true);fold();map.once('idle',fold)});layer.style.visibility='hidden';
map.once('style.load',()=>{ready=true;map.addLayer(layer3);M.build(first);P.refresh();if(!place&&current()!=='el-nino')select(D.find(d=>d.id===current()))});
const names=v=>['n-sea','n-country','n-city','n-town','n-peak'].forEach(l=>map.setLayoutProperty(l,'visibility',v?'visible':'none'));let nameOn=true;
return{refresh:()=>{P.refresh();map.triggerRepaint()},select,goPlace,hasPlace:id=>!!REAL[id],hint:id=>REAL[id][4],
  zoomIn:()=>{touched=true;map.zoomIn()},zoomOut:()=>{touched=true;map.zoomOut()},
  reset(){setPlace(null);const c=map.getCenter();map.flyTo({center:c,zoom:fit()+lift(c.lat),pitch:0,bearing:0,duration:1800})},
  tools:[['지명',true,()=>{names(nameOn=!nameOn);return nameOn}],['모형',true,()=>{modelOn=!modelOn;map.triggerRepaint();return modelOn}],['회전',false,()=>spin=!spin]]};
}
