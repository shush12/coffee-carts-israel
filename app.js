{
const $=i=>document.getElementById(i),all=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const DAY=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'],RAD=[5,10,20,40,0];
const FL={K:['kids','מתאים לילדים',1],p:['play','גן שעשועים קרוב',1],g:['dogs','כלבים מותרים',1],e:['acc','חניית נכים',1],k:['kosher','כשר',2],w:['wc','שירותים',2],P:['park','חניה',2],s:['out','ישיבה בחוץ',2],v:['view','תצפית',2],b:['beach','ליד הים',2],A:['alc','אלכוהול',2],G:['gf','ללא גלוטן',2],M:['safe','מרחב מוגן קרוב',2]};
const base={src:'me',m:'all',w:0,day:6,time:'10:00',t:'',rad:1,sort:'d',fri:0,sat:0,early:0,eve:0,known:0,contact:0,fav:0};for(const k in FL)base[FL[k][0]]=0;
const DEF={n:'תל אביב-יפו',a:32.0745,o:34.7845,def:1};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let S={...base,...load('cc2-f',{})},me=load('cc2-me',null)||load('cc-me',null)||DEF,oth=load('cc2-oth',null),fav=new Set(load('cc-fav',[])),C=[],TW=[],LB=[],PH={t:{}},UPD='',sel=null,more=40,extra=false,picking=false,note='';
const id=c=>c.u||c.n+c.t,ctr=()=>S.src==='other'&&oth&&!oth.reg?oth:me,pickReg=()=>S.src==='other'&&!oth;
const now=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Jerusalem',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),m:p.hour*60+ +p.minute}};
const at=()=>{if(!S.w)return now();const[h,m]=S.time.split(':');return{d:+S.day,m:h*60+ +m}};
const hm=m=>{m%=1440;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
function status(c,{d,m}){
 if(c.f.includes('z'))return{s:'temp',x:'דווחה כסגורה זמנית'};
 const y=c.h[(d+6)%7],h=c.h[d];
 if(Array.isArray(y))for(const[,b]of y)if(b>1440&&m<b-1440)return{s:'open',x:'פתוח עד '+hm(b),e:b-1440};
 if(Array.isArray(h)){for(const[a,b]of h)if(m>=a&&m<b)return{s:'open',x:'פתוח עד '+(b===1440?'חצות':hm(b)),e:b};
  const n=h.find(r=>r[0]>m);if(n)return{s:'shut',x:'סגור, נפתח ב־'+hm(n[0])}}
 else if(h==='o')return{s:'unk',today:1,x:S.w?'פתוח ביום '+DAY[d]+', השעות לא ידועות':'פתוח היום, השעות לא ידועות'};
 else if(!h)return{s:'unk',x:c.h.some(Boolean)?'אין מידע ליום '+DAY[d]:'שעות לא ידועות'};
 let nx='';for(let i=1;i<7;i++){const k=c.h[(d+i)%7],nm=i===1?'מחר':'ביום '+DAY[(d+i)%7];if(Array.isArray(k)){nx=`, נפתח ${nm} ב־${hm(k[0][0])}`;break}if(k==='o'){nx=`, נפתח ${nm}`;break}if(!k)break}
 return{s:'shut',x:(h==='k'?'כשר, כנראה סגור בשבת':'סגור')+nx};
}

const isOpenDay=v=>v==='o'||Array.isArray(v),rng=(c,f)=>c.h.some(v=>Array.isArray(v)&&v.some(f));
const dist=(c,p)=>{const r=Math.PI/180,x=(c.o-p.o)*r*Math.cos((c.a+p.a)/2*r),y=(c.a-p.a)*r;return 6371*Math.hypot(x,y)};
const kmt=c=>(c.f.includes('a')?'כ־':'')+(c.k<1?Math.max(1,Math.round(c.k*100))*10+" מ'":(c.k<10?c.k.toFixed(1):Math.round(c.k))+' ק"מ');
const inArea=c=>S.src==='other'&&oth?.reg?c.r===oth.reg:!RAD[S.rad]||c.k<=RAD[S.rad];
function base1(c){for(const k in FL)if(S[FL[k][0]]&&!c.f.includes(k))return false;
 return inArea(c)&&(!S.fri||isOpenDay(c.h[5]))&&(!S.sat||isOpenDay(c.h[6]))&&(!S.early||rng(c,r=>r[0]<480))&&(!S.eve||rng(c,r=>r[1]>1080))&&(!S.known||rng(c,()=>1))&&(!S.contact||c.ph||c.ig)&&(!S.fav||fav.has(id(c)))&&(!S.t||(S.t==='t')===c.f.includes('t'))}
function compute(){const t=at(),p0=ctr();for(const c of C){c.k=dist(c,p0);c.s=status(c,t)}
 const p=C.filter(base1),op=p.filter(c=>c.s.s==='open'),td=p.filter(c=>c.s.today);
 let v=S.m==='open'?(extra?[...op,...td]:op):S.m==='shut'?p.filter(c=>c.s.s==='shut'||c.s.s==='temp'):p;
 v.sort(S.sort==='n'?(a,b)=>a.n.localeCompare(b.n,'he'):S.sort==='l'?(a,b)=>(b.s.e||0)-(a.s.e||0)||a.k-b.k:(a,b)=>a.k-b.k);
 return{v,op,td}}
/* map */
const css=n=>{const e=document.createElement('i');e.style.color=`var(${n})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};
let P={};const pal=()=>{for(const k of['land','town','wood','water','r0','r1','r2','case','lab','halo'])P[k]=css('--'+k)};
const files={},get=f=>files[f]??=fetch(`tiles/${f}.json`).then(r=>r.ok?r.json():{}).catch(()=>{delete files[f];return{}});
let IDX={10:{},13:{}},LAND=[];
const dec=s=>{const o=[];let i=0,x=0,y=0;const g=()=>{let b,r=0,h=0;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<h;h+=5}while(b>=32);return r&1?~(r>>1):r>>1};while(i<s.length){x+=g();y+=g();o.push(x,y)}return o};
async function dtile(z,x,y){let f;if(z===8)f='z8';else{const q=z===10?4:8,k=`${x/q|0}_${y/q|0}`;f=IDX[z][k];if(!f)return null}
 const t=(await get(f))[x+'/'+y];if(!t)return null;if(!t.$){for(const k in t)if(k!=='n')t[k]=t[k].map(dec);t.$=1}return t}
const Base=L.GridLayer.extend({createTile(c,done){const e=document.createElement('canvas'),r=Math.min(devicePixelRatio||1,2);e.width=e.height=256*r;this.paint(e,c,r).then(()=>done(null,e));return e},
 async paint(e,c,r){const z=c.z,dz=z>=12?13:z>=10?10:8,g=e.getContext('2d');g.scale(r,r);const n=2**Math.max(0,dz-z),q=2**Math.max(0,z-dz),js=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const X=z>=dz?Math.floor(c.x/q):c.x*n+i,Y=z>=dz?Math.floor(c.y/q):c.y*n+j;js.push(dtile(dz,X,Y).then(t=>({t,X,Y,i,j})))}
  const T=await Promise.all(js),w=256/n*q,k=w/2048;
  g.fillStyle=P.land;g.fillRect(0,0,256,256);
  const each=f=>{for(const{t,X,Y,i,j}of T){const ox=z>=dz?-(c.x-X*q)*256:i*w,oy=z>=dz?-(c.y-Y*q)*256:j*w;g.save();if(z<dz){g.beginPath();g.rect(ox,oy,w,w);g.clip()}f(t,ox,oy,X,Y);g.restore()}};
  const path=(a,ox,oy)=>{g.beginPath();for(const l of a){g.moveTo(ox+l[0]*k,oy+l[1]*k);for(let i=2;i<l.length;i+=2)g.lineTo(ox+l[i]*k,oy+l[i+1]*k)}};
  const K=2**dz;
  each((t,ox,oy,X,Y)=>{if(!t){g.save();g.beginPath();g.rect(ox,oy,w+1,w+1);g.clip();g.fillStyle=P.water;g.fillRect(ox,oy,w+1,w+1);const m=K*w;g.beginPath();for(const l of LAND)for(let i=0;i<l.length;i+=2)g[i?'lineTo':'moveTo']((l[i]-X/K)*m+ox,(l[i+1]-Y/K)*m+oy);g.fillStyle=P.land;g.fill('evenodd');g.restore();return}
   for(const[a,f]of[['g','wood'],['u','town'],['w','water']])if(t[a]){path(t[a],ox,oy);g.fillStyle=P[f];g.fill('evenodd')}});
  const W=z<9?[1.6,1.2,.7,0,0,0]:z<11?[2.4,2,1.3,.9,0,0]:z<13?[3.4,3,2.4,1.8,1.1,.5]:z<15?[6,5.5,4.5,3.8,3,1.8]:[11,10,9,8,7,5];
  g.lineJoin=g.lineCap='round';
  for(const cs of[1,0])for(let i=5;i>=0;i--){if(!W[i]||cs&&z<12)continue;g.strokeStyle=cs?P.case:i===0?P.r0:i<3?P.r1:z<12?P.case:P.r2;g.lineWidth=W[i]+(cs?1.4:0);each((t,ox,oy)=>{if(t&&t[i]){path(t[i],ox,oy);g.stroke()}})}
  if(z>=14){g.font=(z>15?13:12)+'px Rubik,Arial';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle=P.halo;g.fillStyle=P.lab;g.direction='rtl';const done=[];
   each((t,ox,oy)=>{for(const[x,y,a,l,s]of t?.n||[]){const X=ox+x*k,Y=oy+y*k,m=g.measureText(s).width/2;if(l*k<m*2||X<m+3||X>253-m||Y<8||Y>248||done.some(d=>Math.hypot(d[0]-X,d[1]-Y)<d[2]+m*.6||d[3]===s))continue;const v=Math.abs(Math.sin(a*Math.PI/180))*m;if(Y<v+4||Y>252-v)continue;done.push([X,Y,m*.6,s]);g.save();g.translate(X,Y);g.rotate(a*Math.PI/180);g.strokeText(s,0,0);g.fillText(s,0,0);g.restore()}})}
 }});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const map=L.map('map',{zoomControl:false,minZoom:7,maxZoom:17,maxBounds:[[29,33.2],[33.8,36.6]],maxBoundsViscosity:.8,zoomAnimation:!calm,fadeAnimation:!calm});
L.control.zoom({position:'bottomleft'}).addTo(map);map.attributionControl.setPrefix('Leaflet');
map.createPane('lab').style.cssText+='z-index:450;pointer-events:none';
const pins=L.layerGroup().addTo(map),labs=L.layerGroup().addTo(map),grid=new Base({attribution:'© OpenMapTiles © OpenStreetMap',keepBuffer:1});

const icon=(h,c,s,a)=>L.divIcon({html:h,className:c,iconSize:[s,s],iconAnchor:a});
const CUP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M13 3v3"/></svg>';

let cur=[];
function drawPins(){pins.clearLayers();const z=map.getZoom(),B=map.getBounds().pad(.3),R=z>=15?0:46,g=[];
 for(const c of cur){if(!B.contains([c.a,c.o]))continue;const p=map.project([c.a,c.o],z);const h=c!==sel&&R&&g.find(q=>q.c[0]!==sel&&Math.abs(q.p.x-p.x)<R&&Math.abs(q.p.y-p.y)<R);h?h.c.push(c):g.push({p,c:[c]})}
 if(sel&&!cur.includes(sel))g.push({c:[sel]});
 for(const{c}of g){if(c.length===1){const x=c[0];L.marker([x.a,x.o],{icon:icon(`<div class="pin ${x.s.s}${x===sel?' sel':''}">${CUP}</div>`,'',32,[16,38]),title:x.n,alt:x.n+', '+x.s.x,zIndexOffset:x===sel?1000:x.s.s==='open'?100:0}).on('click',()=>choose(x,1)).addTo(pins)}
  else{const la=c.reduce((s,x)=>s+x.a,0)/c.length,lo=c.reduce((s,x)=>s+x.o,0)/c.length;L.marker([la,lo],{icon:icon(`<div class="cl${c.some(x=>x.s.s==='open')?' has':''}">${c.length}</div>`,'',42,[21,21]),title:c.length+' עגלות',alt:c.length+' עגלות'}).on('click',()=>{map.fitBounds(L.latLngBounds(c.map(x=>[x.a,x.o])).pad(.3),{maxZoom:Math.min(17,z+4)});if(map.getZoom()===z)map.setZoom(z+2)}).addTo(pins)}}}
function drawLabs(){labs.clearLayers();const z=map.getZoom(),B=map.getBounds(),bx=[];let n=0;
 for(const[s,a,o,k,r]of LB){if(k>(z<9?1:z<11?2:z<13?2:4)||(z<8&&k>0&&r>10))continue;if(!B.contains([a,o]))continue;const p=map.latLngToContainerPoint([a,o]),w=s.length*(k<2?9:7.2)/2+8,h=k<2?14:11;if(bx.some(b=>Math.abs(b[0]-p.x)<b[2]+w&&Math.abs(b[1]-p.y)<b[3]+h))continue;bx.push([p.x,p.y,w,h]);L.marker([a,o],{pane:'lab',interactive:false,keyboard:false,icon:L.divIcon({html:`<div dir="auto" class="lb${k<2?' b':''}">${esc(s)}</div>`,className:'',iconSize:[0,0]})}).addTo(labs);if(++n>45)break}}
map.on('moveend',()=>{if(C.length){drawPins();drawLabs()}});

const meM=L.marker([me.a,me.o],{icon:icon('<div class="me"></div>','',22,[11,11]),zIndexOffset:900,interactive:false,keyboard:false}).addTo(map);
const ring=L.circle([me.a,me.o],{radius:1,color:'#e0245e',weight:2,fillOpacity:.04,dashArray:'6 6',interactive:false});
const near=p=>TW.length?TW.reduce((b,t)=>{const d=dist({a:t[1],o:t[2]},p);return d<b[1]?[t[0],d]:b},['',9e9])[0]:'';
map.on('click',e=>{if(!picking)return;setPick(false);const p={a:e.latlng.lat,o:e.latlng.lng};p.n=near(p)||'הנקודה שנבחרה';setPt(p)});
/* photos: atlas of tiles, one background per picture */
const hash=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;
const photo=c=>{const p=PH.t[c.t];return p?{f:p[0],i:p[1],n:p[4]||4,by:p[2],pg:p[3]}:{f:'coffee',i:hash(c.n)%8,n:3}};
const bg=p=>`background-image:url(img/${p.f}.webp);--z:${p.n*100}% ${p.n*100}%;background-size:var(--z);background-position:${(p.i%p.n)/(p.n-1)*100}% ${Math.floor(p.i/p.n)/(p.n-1)*100}%`;
/* list */
const tags=c=>[c.f.includes('t')&&'פודטראק',...Object.keys(FL).filter(k=>c.f.includes(k)).map(k=>k==='k'&&c.f.includes('m')?'כשר למהדרין':FL[k][1])].filter(Boolean);
const dayTxt=v=>Array.isArray(v)?v.map(r=>hm(r[0])+'–'+hm(r[1])).join(', '):v==='o'?'פתוח, שעות לא ידועות':v==='x'?'סגור':v==='k'?'כנראה סגור (כשר)':'לא ידוע';
const TEL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',IG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01" stroke-width="3" stroke-linecap="round"/></svg>';
const ok=u=>/^https?:\/\//.test(u||''),A=(h,t,p)=>`<a${p?' class="p"':''} href="${esc(h)}" target="_blank" rel="noopener">${t}</a>`;
const tel=p=>p.length===10?p.slice(0,3)+'-'+p.slice(3):p;
function card(c){const apx=c.f.includes('a'),q=encodeURIComponent([c.n,c.ad,c.t].filter(Boolean).join(' ')),t=at().d,kn=c.h.some(Boolean),p=photo(c);
 const g=apx?`https://www.google.com/maps/search/?api=1&query=${q}`:`https://www.google.com/maps/dir/?api=1&destination=${c.a},${c.o}`,w=apx?`https://www.waze.com/ul?q=${q}`:`https://www.waze.com/ul?ll=${c.a}%2C${c.o}&navigate=yes`;
 const d=c.d&&c.d.split('-').reverse().map(Number).join('.'),old=c.d&&(Date.now()-new Date(c.d))/864e5>300;
 return`<article class="card"><div class="ph${p.pg?'':' s'}" style="${bg(p)}"></div><p class="cap">${p.pg?`תמונה של ${esc(c.t)}, לא של העגלה. ${A(p.pg,esc(p.by))}`:'תמונת אווירה, לא של העגלה'}</p><div class="in"><div class="top"><h2>${esc(c.n)}</h2><div><button class="ic" id="fv" aria-pressed="${fav.has(id(c))}" aria-label="שמירה למועדפים">${fav.has(id(c))?'★':'☆'}</button><button class="ic" id="cx" aria-label="סגירה">×</button></div></div>
 <p>${esc(c.t)}${c.ad?', '+esc(c.ad):''} · ${kmt(c)}</p><div class="st ${c.s.s}">${c.s.x}</div>
 <div class="go">${A(w,'Waze',1)}${A(g,'Google Maps')}${c.ph?`<a href="tel:${esc(c.ph)}">${TEL}<bdi dir="ltr">${esc(tel(c.ph))}</bdi></a>`:''}${c.ig?A('https://www.instagram.com/'+encodeURIComponent(c.ig)+'/',IG+`<bdi dir="ltr">@${esc(c.ig)}</bdi>`):A('https://www.google.com/search?q='+encodeURIComponent(c.n+' '+c.t+' instagram'),IG+'חיפוש באינסטגרם')}${ok(c.w)?A(c.w,/facebook/.test(c.w)?'פייסבוק':'אתר העגלה'):''}</div>
 ${kn?`<div class="wk">${DAY.map((d,i)=>`<span class="${i===t?'t':''}">${d}</span><span class="${i===t?'t':''}">${dayTxt(c.h[i])}</span>`).join('')}</div>`:''}
 ${tags(c).length?`<p class="m">${tags(c).join(' · ')}</p>`:''}${c.pr?`<p class="m">${esc(c.pr)} לאדם</p>`:''}
 ${apx?'<p class="m">המיקום במפה משוער, לפי מרכז היישוב.</p>':''}${d&&kn?`<p class="m">המידע נבדק במקור ב־${d}.${old?' זה ישן, כדאי להתקשר לפני שיוצאים.':''}</p>`:''}
 <p class="m">מקור ופרטים נוספים: ${[c.u,c.u2].filter(ok).filter((x,i,a)=>a.indexOf(x)===i).map(u=>A(u,/happytlv/.test(u)?'HappyTLV':'Coffee Trail')).join(', ')||'כתבות ומדריכים'}</p></div></article>`}
const row=c=>`<button class="it" data-i="${C.indexOf(c)}"><span class="ph" style="${bg(photo(c))}"></span><span><b>${esc(c.n)}</b><span class="st ${c.s.s}">${c.s.x}</span><small>${kmt(c)} · ${esc(c.t)}${c.f.includes('k')?' · כשר':''}${c.f.includes('t')?' · פודטראק':''}</small></span></button>`;
const regGrid=()=>{const n={},o={};for(const c of C){n[c.r]=(n[c.r]||0)+1;if(c.s.s==='open')o[c.r]=(o[c.r]||0)+1}
 return`<p class="sum">בוחרים אזור, או כותבים למעלה שם של עיר או יישוב</p><div class="regs">${Object.keys(n).map(r=>{const p=PH.r?.[r];return`<button data-reg="${esc(r)}"><span class="ph" style="${bg(p?{f:p[0],i:p[1],n:p[4]||4}:{f:'coffee',i:hash(r)%8,n:3})};padding:0"></span><span>${esc(r)}<small>${n[r]} עגלות, ${o[r]||0} פתוחות</small></span></button>`}).join('')}</div>`};
const FOOT=()=>`<footer>המרחק בקו אווירי. השעות עשויות להשתנות, במיוחד בחגים ובגשם, אז כדאי להתקשר לפני שיוצאים. הנתונים רועננו ב־${UPD.split('-').reverse().map(Number).join('.')} מתוך ${A('https://coffeetrail.co.il','Coffee Trail')}, ${A('https://www.happytlv.com/coffee','HappyTLV')}, ${A('https://where-to-eat.co.il','איפה אוכלים')} ו${A('https://www.kipa.co.il','כיפה')}. תמונות: ויקישיתוף (קרדיט בכל כרטיס) ו־${A('https://wordpress.org/photos/','WordPress Photos')} (CC0). מפה: ${A('https://www.openstreetmap.org/copyright','OpenStreetMap')}.</footer>`;
function render(top){const{v,op,td}=compute(),pr=pickReg(),p0=ctr();cur=pr?C:v;
 const w=S.w?`ביום ${DAY[S.day]} ב־${S.time}`:'עכשיו',n=v.length,reg=S.src==='other'&&oth?.reg,R=RAD[S.rad];
 $('openb').textContent=S.w?`פתוח ${DAY[S.day]} ${S.time}`:'פתוח עכשיו';
 const where=reg?`באזור ${esc(reg)}`:(R?`ברדיוס ${R} ק"מ מ${esc(p0.n)}`:`בכל הארץ, לפי מרחק מ${esc(p0.n)}`);
 $('list').innerHTML=(note?`<p class="sum" role="status">${esc(note)}</p>`:'')+(sel?card(sel):'')+(pr?regGrid():`<p class="sum"><b>${n===1?'עגלה אחת':n+' עגלות'}</b> ${where}${S.m==='all'&&n?`, ${op.length===0?'אף אחת לא פתוחה בוודאות':op.length===1?'אחת פתוחה':op.length+' פתוחות'} ${w}`:''}</p>`+
 (S.src==='other'?'<button class="lnk" id="chg">החלפת אזור</button>':'')+
 (S.m==='open'&&td.length?`<button class="lnk" id="ex">${extra?'הסתרת עגלות בלי שעה מדויקת':`עוד ${td.length} פתוחות ${S.w?'באותו יום':'היום'}, בלי שעה ידועה. להציג?`}</button>`:'')+
 (n?v.filter(c=>c!==sel).slice(0,more).map(row).join(''):`<p>אין כאן עגלות שמתאימות לסינון.</p>${!reg&&S.rad<4?'<button class="lnk" id="wide">הגדלת הרדיוס</button><br>':''}<button class="lnk" id="clr">ניקוי הסינון</button>`)+
 (n>more?`<button class="lnk" id="mr">עוד עגלות (${n-more})</button>`:''))+FOOT();
 if(top)$('list').scrollTop=0;
 for(const[k,x]of[['src',S.src],['m',S.m],['t',S.t],['w',S.w],['r',S.rad]])for(const b of all(`[data-${k}]`))b.setAttribute('aria-pressed',b.dataset[k]===String(x));
 for(const b of all('[data-k]'))b.setAttribute('aria-pressed',!!S[b.dataset.k]);
 $('radbox').hidden=pr||!!reg;$('gps').hidden=S.src==='other';$('q').placeholder=S.src==='me'?(me.def?'איפה אתם? עיר או יישוב':'מיקום: '+me.n):'חיפוש עיר, יישוב או עגלה';
 $('when').hidden=!S.w;$('day').value=S.day;$('time').value=S.time;$('sort').value=S.sort;
 const k=['w','t','fri','sat','early','eve','known','contact',...Object.values(FL).map(f=>f[0])].filter(x=>S[x]).length;$('more').textContent='סינון'+(k?` (${k})`:'');
 $('done').textContent=n===1?'הצגת עגלה אחת':`הצגת ${n} עגלות`;save('cc2-f',S);
 meM.setLatLng([p0.a,p0.o]);if(R&&!reg&&!pr){ring.setLatLng([p0.a,p0.o]).setRadius(R*1000).addTo(map)}else ring.remove();drawPins()}
function choose(c,fromMap){sel=c;render(true);map.setView([c.a,c.o],Math.max(map.getZoom(),14),{animate:false})}
function fit(){const p0=ctr(),R=RAD[S.rad];if(pickReg()||(!oth?.reg||S.src==='me')&&!R)return map.fitBounds([[29.5,34.3],[33.3,35.85]],{animate:false});if(S.src==='other'&&oth.reg){const g=C.filter(c=>c.r===oth.reg);return map.fitBounds(L.latLngBounds(g.map(c=>[c.a,c.o])).pad(.08),{animate:false})}map.fitBounds(L.latLng(p0.a,p0.o).toBounds(R*2000),{paddingTopLeft:[4,56],paddingBottomRight:[4,30],animate:false})}
function setPt(p){if(S.src==='me'){me=p;save('cc2-me',p)}else{oth=p;save('cc2-oth',p)}sel=null;note='';more=40;$('q').value='';render(true);fit()}
function setPick(v){picking=v;$('tip').hidden=!v;$('tip').textContent=S.src==='me'?'נגיעה במפה תקבע איפה אתם':'נגיעה במפה תקבע את מרכז החיפוש';$('pick').textContent=v?'ביטול':'במפה';$('map').style.cursor=v?'crosshair':''}
function gps(quiet){const no=m=>{if(!quiet){note=m;render(true)}};
 if(!navigator.geolocation)return no('הדפדפן הזה לא תומך במיקום. אפשר לכתוב יישוב או לסמן במפה.');
 $('gps').textContent='מאתר…';const end=()=>$('gps').textContent='המיקום שלי';
 try{navigator.geolocation.getCurrentPosition(p=>{end();const q={a:p.coords.latitude,o:p.coords.longitude,gps:1};if(q.a<29.3||q.a>33.6||q.o<34||q.o>36.2)return no('נראה שאתם מחוץ לישראל. אפשר לכתוב יישוב או לסמן במפה.');q.n=near(q);if(S.src==='me')setPt(q);else{me=q;save('cc2-me',q)}},e=>{end();no(e.code===1?'אין הרשאה למיקום. אפשר לאשר בדפדפן, לכתוב יישוב או לסמן במפה.':'לא הצלחנו לאתר מיקום. אפשר לכתוב יישוב או לסמן במפה.')},{timeout:12000,maximumAge:120000,enableHighAccuracy:true})}catch{end();no('לא ניתן לאתר מיקום כאן. אפשר לכתוב יישוב או לסמן במפה.')}}
/* search */
let hits=[],hi=-1;const nrm=s=>s.replace(/[״"׳'’`\-–־]/g,'').toLowerCase();
function sug(){const q=nrm($('q').value.trim()),x=$('q').value.match(/^\s*(\d{2}\.\d+)[,\s]+(\d{2}\.\d+)\s*$/);hi=-1;
 if(x)hits=[{n:'נקודה לפי קואורדינטות',l:'מוצא',me:{n:'הנקודה שנבחרה',a:+x[1],o:+x[2]}}];
 else if(!q)hits=[];else{const r=(s)=>{const n=nrm(s);return n.startsWith(q)?0:n.includes(' '+q)?1:n.includes(q)?2:9};
  hits=[...TW.map(t=>({n:t[0],l:'יישוב',v:r(t[0]),me:{n:t[0],a:t[1],o:t[2]}})).filter(t=>t.v<9).sort((a,b)=>a.v-b.v).slice(0,5),...C.map(c=>({n:c.n,l:'עגלה ב'+c.t,v:r(c.n),c})).filter(t=>t.v<9).sort((a,b)=>a.v-b.v).slice(0,5)]}
 $('sug').innerHTML=hits.map((h,i)=>`<li><button type="button" data-h="${i}">${esc(h.n)}<span>${esc(h.l)}</span></button></li>`).join('')||(q?'<li style="padding:10px">לא נמצא יישוב או עגלה בשם הזה</li>':'');$('sug').hidden=!q&&!x}
const take=h=>{$('sug').hidden=true;$('q').blur();if(h.c){$('q').value='';choose(h.c)}else setPt(h.me)};
$('q').addEventListener('input',sug);$('q').addEventListener('focus',()=>{if($('q').value)sug()});
$('q').addEventListener('keydown',e=>{if(e.key==='Enter'&&hits.length)take(hits[Math.max(0,hi)]);else if(e.key==='Escape')$('sug').hidden=true;else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+hits.length)%(hits.length||1);all('#sug button').forEach((b,i)=>b.classList.toggle('on',i===hi))}});

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!e.target.closest('.find'))$('sug').hidden=true;if(!b)return;const d=b.dataset;
 if(d.h)take(hits[d.h]);else if(d.i)choose(C[d.i]);
 else if(d.src){if(S.src===d.src&&d.src==='other')oth=null;S.src=d.src;sel=null;note='';setPick(false);render(true);fit()}
 else if(d.reg){oth={n:d.reg,reg:d.reg};save('cc2-oth',oth);more=40;render(true);fit()}
 else if(d.r){S.rad=+d.r;sel=null;more=40;render(true);fit()}
 else if(d.m){S.m=d.m;extra=false;more=40;render(true)}else if(d.k){S[d.k]=S[d.k]?0:1;more=40;render(true)}
 else if('t'in d){S.t=d.t;render(true)}else if(d.w){S.w=+d.w;if(S.w)S.day=now().d;render(true)}
 else if(b.id==='pick')setPick(!picking);else if(b.id==='gps')gps();else if(b.id==='more')$('dlg').show();else if(b.id==='done')$('dlg').close();
 else if(b.id==='chg'){oth=null;save('cc2-oth',null);render(true);fit()}else if(b.id==='wide'){S.rad++;render(true);fit()}
 else if(b.id==='reset'||b.id==='clr'){S={...base,src:S.src,rad:S.rad,m:b.id==='clr'?'all':S.m};render(true)}
 else if(b.id==='ex'){extra=!extra;render()}else if(b.id==='mr'){more+=80;render()}
 else if(b.id==='cx'){sel=null;render()}else if(b.id==='fv'){const k=id(sel);fav.has(k)?fav.delete(k):fav.add(k);save('cc-fav',[...fav]);render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('dlg').close();setPick(false)}});
for(const[i,k]of[['day','day'],['time','time'],['sort','sort']])$(i).addEventListener('change',e=>{if(e.target.value==='')return;S[k]=k==='day'?+e.target.value:e.target.value;render(true)});
$('day').innerHTML=DAY.map((d,i)=>`<option value="${i}">${d}</option>`).join('');
$('rads').innerHTML=RAD.map((r,i)=>`<button data-r="${i}">${r?r+(i?'':' ק"מ'):'כל הארץ'}</button>`).join('');
for(const g of[1,2])$('fl'+g).innerHTML=Object.values(FL).filter(f=>f[2]===g).map(f=>`<button class="chip" data-k="${f[0]}">${f[1]}</button>`).join('');
pal();const th=()=>{pal();grid.redraw()};new MutationObserver(th).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',th);
map.setView([me.a,me.o],11);
const J=f=>fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()});
Promise.all([J('data/carts.json'),J('data/towns.json'),J('data/labels.json'),J('tiles/index.json'),J('data/land.json'),J('data/photos.json').catch(()=>({t:{}}))]).then(([c,t,l,x,ld,ph])=>{LAND=ld;C=c.carts;UPD=c.updated;TW=t;LB=l;IDX=x;PH=ph;
 grid.addTo(map);render(true);fit();drawLabs();setInterval(()=>{if(!S.w&&!$('dlg').open&&!document.hidden){const y=$('list').scrollTop;render();$('list').scrollTop=y}},60000);
 const top=window.top===window;if(top&&(me.def||me.gps))gps(!me.def)
}).catch(()=>{$('list').innerHTML='<p class="sum">הנתונים לא נטענו. כדאי לרענן את הדף.</p>'});
new ResizeObserver(()=>map.invalidateSize()).observe($('map'));
}
