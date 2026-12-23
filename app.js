// 필터, 목록, 설명 패널, 엘니뇨 모형
{
const $=s=>document.querySelector(s), by=Object.fromEntries(D.map(d=>[d.id,d]));
const on={cat:new Set(Object.keys(CATS)),kind:new Set(['a','s'])};
let cur='el-nino', q='', globe=null, inPlace=null;
const redraw=()=>globe&&globe.refresh(), focusPin=d=>globe&&globe.select(d);
const icon=c=>`<svg viewBox="-5 -5 26 26" aria-hidden="true"><path d="${CATS[c].g}" fill="none" stroke="#0c262d" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const shown=()=>D.filter(d=>on.cat.has(d.c)&&on.kind.has(d.k)&&(!q||(d.n+d.place+d.w+X[d.id].l+CATS[d.c].n).replace(/\s/g,'').toLowerCase().includes(q)));

function filters(){
  $('#filters').innerHTML=Object.entries(CATS).map(([k,c])=>`<button data-cat="${k}" aria-pressed="${on.cat.has(k)}" style="--c:var(--${k})">${icon(k)}${c.n}</button>`).join('')
   +'<i></i>'+Object.entries(KIND).map(([k,n])=>`<button class="kind" style="--c:#fff" data-kind="${k}" aria-pressed="${on.kind.has(k)}">${n}</button>`).join('');
}
function list(){
  const s=shown();
  $('#count').textContent=s.length;
  $('#list').innerHTML=Object.entries(CATS).map(([k,c])=>{
    const r=s.filter(d=>d.c===k);
    return r.length?`<div class="grp" style="--c:var(--${k})"><h3>${c.n}</h3>${r.map(d=>`<button data-go="${d.id}"><b>${d.n}</b><span>${d.place}</span></button>`).join('')}</div>`:'';
  }).join('');
  $('#none').hidden=s.length>0;
}
const gm=d=>{const r=REAL[d.id];return r?`center=${r[1]},${r[0]}&zoom=${Math.min(18,Math.round(r[2])+3)}`:`center=${d.p[1]},${d.p[0]}&zoom=5`};
/* 설명 칸 속 작은 위성지도: 지도 타일 그림을 이어 붙인다 */
const GIBS='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/';
const merc=(lo,la)=>{const s=Math.sin(la*Math.PI/180);return[(lo+180)/360,.5-Math.log((1+s)/(1-s))/(4*Math.PI)]};
function tiles([cx,cy],z,w,h,src,max){
  const Z=Math.max(0,Math.min(max,Math.round(z))),n=2**Z,S=256*2**(z-Z),x=cx*n,y=cy*n;let out='';
  for(let i=Math.floor(x-w/2/S);i<=Math.floor(x+w/2/S);i++)for(let j=Math.floor(y-h/2/S);j<=Math.floor(y+h/2/S);j++)
    if(j>=0&&j<n)out+=`<img alt="" src="${src(Z,((i%n)+n)%n,j)}" style="left:calc(50% + ${((i-x)*S).toFixed(1)}px);top:calc(50% + ${((j-y)*S).toFixed(1)}px);width:${(S+.6).toFixed(1)}px;height:${(S+.6).toFixed(1)}px">`;
  return out;
}
function mini(d){
  const o=OBS[d.id],p=REAL[d.id];if(!o&&!p)return'';
  const land=(z,x,y)=>`https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/${z}/${y}/${x}.jpg`,
    blue=(z,x,y)=>`${GIBS}BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/${z}/${y}/${x}.jpeg`,
    obs=t=>(z,x,y)=>`${GIBS}${o.l}/default/${t}/GoogleMapsCompatible_Level${o.z}/${z}/${y}/${x}.${o.l===COLOR?'jpg':'png'}`;
  const box=(c,z,w,h,layers,marks,label,names)=>{
    const k=256*2**z,m0=merc(...c),cx=m0[0],cy=Math.max(h/2/k,Math.min(1-h/2/k,m0[1])),used=[],half=w>300?184:w/2;
    const dots=marks.map(([a,b,t])=>{const m=merc(a,b),x=(m[0]-cx)*k,y=(m[1]-cy)*k,len=names?t.length*12+20:0,left=x+18+len>half;
      // 옆에 자리가 없으면 동그라미 위에 놓는다
      const up=left&&x-18-len<-half,q=up?[x-len/2,x+len/2,y-40,y+12]:left?[x-18-len,x+12,y-13,y+13]:[x-12,x+18+len,y-13,y+13];
      if(Math.abs(x)>half-10||Math.abs(y)>h/2-12||q[0]<-half||q[1]>half||q[2]<-h/2||used.some(u=>q[0]<u[1]&&q[1]>u[0]&&q[2]<u[3]&&q[3]>u[2]))return'';
      used.push(q);
      return`<i class="${up?'u':left?'l':''}" style="left:calc(50% + ${x.toFixed(1)}px);top:calc(50% + ${y.toFixed(1)}px)">${names?`<b>${t}</b>`:''}</i>`}).join('');
    return`<span class="mini" style="height:${h}px">${layers.map(([f,m])=>tiles([cx,cy],z,w,h,f,m)).join('')}${dots}${label?`<em>${label}</em>`:''}</span>`};
  let maps,note;
  if(o){
    const c=[o.v[0],o.v[1]],z=o.v[2]+Math.log2(Math.cos(o.v[1]*Math.PI/180))-(o.c?.75:0),L=t=>o.l===COLOR?[[obs(t),o.z]]:[[blue,8],[obs(t),o.z]];
    maps=o.c?box(c,z,230,190,L(o.d),o.m.slice(0,1),dayText(o.d))+box(c,z,230,190,L(o.c),o.cm.slice(0,1),dayText(o.c)):box(c,z,460,230,L(o.d),o.m,dayText(o.d),true);
    note=(o.c?`동그라미는 ‘${o.m[0][2]}’ 자리입니다. `:'')+'자료: NASA';
  }else{
    // 짚어 줄 첫 번째 곳이 보일 때까지 넓힌다
    let z=p[2];const m=merc(...MARK[d.id][0]),q=merc(p[0],p[1]);while(z>2&&(Math.abs(m[1]-q[1])*256*2**z>70||Math.abs(m[0]-q[0])*256*2**z>150))z-=.25;
    maps=box(p,z,460,230,[[land,15]],MARK[d.id],'',true);note='2020년 위성사진: Sentinel-2 cloudless, EOX'}
  return`<figure class="sat"><button data-sat aria-label="${d.n} 위성지도 크게 보기">${maps}</button><figcaption>${note} · 눌러서 크게 보기</figcaption></figure>`;
}
function caption(){const x=X[cur];$('#capt').innerHTML=x.v+(x.fx==='none'?'':' <small>알아보기 쉽게 실제보다 훨씬 크게 만든 모형입니다.</small>')}
function panel(){
  const d=by[cur], s=shown().includes(d)?shown():D, i=s.indexOf(d), a=s[(i-1+s.length)%s.length], b=s[(i+1)%s.length];
  const el=$('#panel'); el.style.setProperty('--c',`var(--${d.c})`);
  const x=X[d.id], row=([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`;
  caption();
  el.innerHTML=`<div class="head"><p class="place">${d.place}</p><h2>${d.n}</h2><div class="tags"><span>${KIND[d.k]}</span><span>${SURE[d.s]}</span></div></div>
  <div class="body"><p class="big">${d.w}</p>
  <p class="fig"><b>${d.f[0]}</b><span>${d.f[1]}</span></p>
  ${mini(d)}
  <div><h3>왜 일어날까</h3><ol>${d.y.map(x=>`<li>${x}</li>`).join('')}</ol></div>
  <div><h3>한 걸음 더</h3><p>${d.e}</p></div>
  <div><h3>자세한 수치</h3><dl>${x.t.map(row).join('')}</dl></div>
  <div><h3>기록과 사건</h3><dl class="time">${x.h.map(row).join('')}</dl></div>
  <div class="myth"><h3>흔한 오해</h3><p class="no">“${x.m[0]}”</p><p>${x.m[1]}</p></div>
  <div><h3>우리 생활과 이어 보기</h3><p>${x.l}</p></div>
  <div class="ask"><h3>탐구해 볼 질문</h3><p>${x.q}</p></div>
  ${d.r.length?`<div><h3>함께 볼 현상</h3><div class="rel">${d.r.map(([k,t])=>`<button data-go="${k}">${by[k].n}<small>${t}</small></button>`).join('')}</div></div>`:''}
  ${REAL[d.id]?`<p class="src"><a href="https://www.google.com/maps/@?api=1&map_action=map&basemap=satellite&${gm(d)}" target="_blank" rel="noopener">구글 지도에서 같은 곳 더 크게 보기</a></p>`:''}
  <p class="src">출처<br>${d.src.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(' ')}</p></div>
  <div class="nav"><button data-go="${a.id}">← ${a.n}</button><button data-go="${b.id}">${b.n} →</button></div>`;
  el.scrollTop=0;
  // 위성사진을 받을 수 없는 곳(claude.ai 링크 등)에서는 빈 상자를 남기지 않는다
  const f=el.querySelector('.sat');
  if(f){let ok=0,left=f.querySelectorAll('img').length;const end=()=>{if(!--left&&!ok)f.remove()};f.querySelectorAll('img').forEach(i=>{i.onload=()=>{ok++;end()};i.onerror=()=>{i.remove();end()}})}
}
function go(id,fromList){
  if(!by[id])return;
  const d=by[id]; cur=id;
  if(!shown().includes(d)){on.cat.add(d.c);on.kind.add(d.k);q='';$('#q').value='';filters();list();}
  panel(); redraw(); focusPin(d); bar();
  try{history.replaceState(null,'','#'+id)}catch{}
  if(fromList)$('#stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-sat]')&&globe&&globe.goPlace){if(!inPlace)globe.goPlace(cur);$('#stage').scrollIntoView({behavior:'smooth'})}
  const g=e.target.closest('[data-go]'), f=e.target.closest('#filters button');
  if(g)go(g.dataset.go,!!g.closest('#list'));
  if(f){
    const [set,k,all]=f.dataset.cat?[on.cat,f.dataset.cat,Object.keys(CATS)]:[on.kind,f.dataset.kind,['a','s']];
    // 모두 켜진 상태에서 누르면 그것만 보기, 마지막 하나를 끄면 다시 전체
    if(set.size===all.length){set.clear();set.add(k)}
    else if(set.has(k)){set.delete(k);if(!set.size)all.forEach(x=>set.add(x))}
    else set.add(k);
    filters();list();panel();redraw();
    const again=document.querySelector(f.dataset.cat?`[data-cat="${k}"]`:`[data-kind="${k}"]`);if(again)again.focus();
  }
});
$('#q').addEventListener('input',e=>{q=e.target.value.replace(/\s/g,'').toLowerCase();list();redraw()});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){const s=shown();if(s.length)go(s[0].id)}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(by[h]&&h!==cur)go(h)});

/* 엘니뇨 모형 */
const lab=$('#lab'), sl=$('#anom');
function drawLab(){
  const W=lab.clientWidth,H=lab.clientHeight,a=+sl.value,sm=W<560;
  if(!W)return;
  const sea=H*.5, sL=sea-6+a*2.5, sR=sea+4-a*2.5;
  const tW=sea+H*(.31-.035*a), tE=sea+H*(.07+.055*a);
  const cx=W*(.24+Math.max(-.05,Math.min(.4,a*.13))), wind=Math.max(.12,1-.33*a), up=Math.max(0,1-.36*a);
  const L=W*.09,R=W*.91;
  const surf=`${L},${sL} C${W*.4},${sL} ${W*.6},${sR} ${R},${sR}`;
  const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 18a17 17 0 0 1 2-34 26 26 0 0 1 49-10 21 21 0 0 1 32 14 15 15 0 0 1 5 30z" fill="#fff"/><path d="M-46 18a17 17 0 0 1-12-8q50 9 111-6a15 15 0 0 1-11 14z" fill="#c4d8dd"/><path d="M-32 28l-5 15M-10 28l-5 15M12 28l-5 15M34 28l-5 15" stroke="#0b4f5e" stroke-width="3" stroke-linecap="round"/></g>`;
  const ar=(x1,y1,x2,y2,c,w)=>{const t=Math.atan2(y2-y1,x2-x1),h=w*2.4,p=o=>`${x2-h*Math.cos(t+o)},${y2-h*Math.sin(t+o)}`;return `<path d="M${x1} ${y1}L${x2} ${y2}M${p(.6)}L${x2} ${y2}L${p(-.6)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`};
  const wl=W*.13*wind, wy=sea-24;
  lab.innerHTML=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdcec"/><stop offset="1" stop-color="#dff5f3"/></linearGradient>
  <linearGradient id="dp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#137a90"/><stop offset="1" stop-color="#083b47"/></linearGradient>
  <linearGradient id="wm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a59"/><stop offset="1" stop-color="#ffb26b"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sk)"/>
  <path d="M${surf}V${H}H${L}Z" fill="url(#dp)"/>
  <path d="M${surf}V${tE} C${W*.62},${tE} ${W*.42},${tW} ${L},${tW}Z" fill="url(#wm)"/>
  <path d="M0 ${sea-30}Q${W*.05} ${sea-52} ${L*1.02} ${sea-8}L${W*.15} ${H}H0Z" fill="#7a5a4a"/><path d="M0 ${sea-30}Q${W*.05} ${sea-52} ${L*1.02} ${sea-8}L${L*.8} ${sea+4}Q${W*.04} ${sea-30} 0 ${sea-12}Z" fill="#a37c66"/>
  <path d="M${W} ${sea-96}L${W*.965} ${sea-74}L${W*.945} ${sea-40}L${R} ${sea-6}L${W*.87} ${H}H${W}Z" fill="#7a5a4a"/><path d="M${W} ${sea-96}L${W*.965} ${sea-74}L${W*.945} ${sea-40}L${R} ${sea-6}L${W*.955} ${sea-22}L${W} ${sea-60}Z" fill="#a37c66"/>
  ${cloud(cx,H*.2,sm?.8:1.15)}
  ${[.84,.66,.48].map(x=>ar(W*x,wy,W*x-wl,wy,'#0b4f5e',sm?4:6)).join('')}
  ${up>.05?`<g opacity="${Math.min(1,up)}">${ar(W*.84,H*.93,W*.84,H*.93-H*.23*Math.min(1.2,up),'#dff5f3',sm?4:6)}</g>`:''}
  <g fill="#0c262d"><text x="${W*.78}" y="${wy-20}" text-anchor="middle">무역풍</text><text x="10" y="22">인도네시아</text><text x="${W-10}" y="22" text-anchor="end">페루</text>
  <text x="${W*.3}" y="${sea+H*.1}" text-anchor="middle" font-weight="700">따뜻한 물</text></g>
  <text x="${W*.45}" y="${H*.93}" text-anchor="middle" fill="#fff">차가운 깊은 물</text>
  ${up>.3?`<text x="${W*.84-14}" y="${H*.9}" text-anchor="end" fill="#fff">용승</text>`:''}`;
  const st=a>=2?'매우 강한 엘니뇨':a>=1.5?'강한 엘니뇨':a>=.5?'엘니뇨':a<=-1.5?'강한 라니냐':a<=-.5?'라니냐':'평상시', z=a>=.5?2:a<=-.5?0:1;
  const T=[['비가 늘고 홍수가 나기 쉬움','비가 줄고 가뭄이 들기 쉬움','겨울이 대체로 춥고 건조한 경향'],['비가 많이 내림','찬 바다 덕에 건조함','뚜렷한 영향 없음'],['비가 줄고 가뭄과 산불이 늘기 쉬움','폭우와 홍수가 나기 쉬움','겨울이 대체로 덜 춥고 비가 잦은 경향']][z];
  $('#out').innerHTML=`<p><b class="big">${st}</b>편차 ${a>0?'+':a<0?'−':''}${Math.abs(a).toFixed(1)} °C</p><p><b>인도네시아·호주</b>${T[0]}</p><p><b>페루·에콰도르</b>${T[1]}</p><p><b>한반도</b>${T[2]}</p>`;
}
sl.addEventListener('input',drawLab);
document.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{sl.value=b.dataset.a;drawLab()}));
const labRO=new ResizeObserver(drawLab);labRO.observe(lab);

const h0=location.hash.slice(1);if(by[h0])cur=h0;
filters();list();panel();

/* 지구본: 실제 지도 서버에 닿으면 실제 지도로, 아니면 예비용 지구본으로 시작 */
// 한 곳이라도 응답하면 실제 지도를 쓴다. 느린 것과 막힌 것을 구별하려고 넉넉히 기다린다
const reach=(...urls)=>new Promise(ok=>{let left=urls.length;setTimeout(()=>ok(false),20000);urls.forEach(u=>{const i=new Image;i.onload=()=>ok(true);i.onerror=()=>--left||ok(false);i.src=u})});
function bar(){
  const has=globe&&globe.hasPlace&&globe.hasPlace(cur),i=inPlace&&globe.info();
  $('#real').hidden=!has;$('#real').textContent=inPlace?'지구본으로 돌아가기':has&&globe.hasObs(cur)?'그날의 관측 사진 보기':'실제 장소로 들어가기';
  $('#modes').innerHTML=i?i.modes.map(([k,t])=>`<button data-mode="${k}" aria-pressed="${k===i.mode}">${t}</button>`).join(''):'';
  if(i)$('#capt').innerHTML=`${i.text} <small>${i.note}</small>`;
}
$('#real').onclick=()=>globe.goPlace(cur);
$('#modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){globe.setMode(b.dataset.mode);const n=$(`[data-mode="${b.dataset.mode}"]`);if(n)n.focus()}};
window.startMap=async()=>{
  const n=$('#nomap'), done=ok=>{if(ok)n.remove();else n.textContent='지구본을 불러오지 못했습니다. 인터넷 연결을 확인하고 새로 고쳐 주세요. 설명과 목록은 그대로 볼 수 있습니다.'};
  const o={box:$('#globe'),layer:$('#pins'),shown,current:()=>cur,go,onReady:done,onPlace:id=>{inPlace=id;if(!id)caption();bar()}};
  try{
    const real=window.maplibregl&&await reach('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/0/0/0.jpg','https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/0/0/0.jpeg');
    if(!real)$('#intro').textContent='지구본을 끌어 돌리고 핀을 눌러 보세요. 그곳에서 일어나는 일이 입체 모형으로 나타납니다.';
    globe=(real?startMapGlobe:startGlobe)(o);
    $('#zi').onclick=globe.zoomIn;$('#zo').onclick=globe.zoomOut;$('#zr').onclick=globe.reset;
    globe.tools.forEach(([t,on,f])=>{const b=document.createElement('button');b.textContent=t;b.className='t';b.setAttribute('aria-pressed',on);b.onclick=()=>b.setAttribute('aria-pressed',f());$('.zoom').append(b)});
    bar();
  }catch(e){console.error(e);done(false)}
};
}
