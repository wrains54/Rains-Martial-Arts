'use strict';
/* ───────── Belts, looks, programs (same order as before: saved belts are stored by position) ───────── */
const BELTS=[
 {name:'White',main:'#efefef',stripe:'#f97316',months:3},{name:'Orange',main:'#f97316',stripe:'#fde047',months:3},
 {name:'Yellow',main:'#facc15',stripe:'#6d28d9',months:3},{name:'Yellow / Purple Tip',main:'#facc15',tip:'#6d28d9',months:3},
 {name:'Purple',main:'#6d28d9',stripe:'#22c55e',months:3},{name:'Green',main:'#16a34a',stripe:'#1d4ed8',months:3},
 {name:'Blue',main:'#2563eb',months:3},{name:'Blue / Brown Tip',main:'#2563eb',tip:'#5b3218',months:3},
 {name:'Brown',main:'#5b3218',stripe:'#ef2b2d',months:3},{name:'Red',main:'#dc2626',months:6},
 {name:'Red / Black Tip',main:'#dc2626',tip:'#0a0a0a',months:6},{name:'Black',main:'#0a0a0a',months:null}];
BELTS.forEach(b=>b.stripes=!!b.stripe);
const MAX_STRIPES=2;
const BASE_PROGRAMS=[['Young Warriors',1],['Kids Karate',1],['Adult Karate',1],['Kids Kickboxing',0],['Adult Kickboxing',0],["Women's Kickboxing",0]];
const EXTRA_CLASSES=['Karate (All Ages)','Fight Night','Private Lesson','Open Gym'];
const COLORS=['#b91c1c','#c2410c','#d97706','#ca8a04','#65a30d','#16a34a','#0d9488','#0891b2','#1d4ed8','#4f46e5','#7c3aed','#9333ea','#be185d','#db2777','#475569','#92400e','#141418','#7f1d1d','#14532d','#0f766e','#1e3a8a','#4c1d95','#831843','#57534e'];
/* Backgrounds: [id, name, plain color behind it, gradient colors or 1 if it moves]. Pictures live in bg1/. A look keeps its color and icon; bg is an optional extra. */
const BGS={"Gradients":[["g-rma","Red to black","#e3202c","#e3202c,#1a0507"],["g-heat","Heat","#ea580c","#ea580c,#9f1239"],["g-dusk","Dusk","#db2777","#db2777,#4c1d95"],["g-berry","Berry","#be185d","#be185d,#1e3a8a"],["g-ocean","Ocean","#0891b2","#0891b2,#1e3a8a"],["g-ice","Ice","#0284c7","#0284c7,#0f172a"],["g-mint","Jungle","#15803d","#15803d,#052e2b"],["g-slime","Slime","#4d7c0f","#4d7c0f,#0b1f0a"],["g-royal","Royal","#7c3aed","#7c3aed,#1e1b4b"],["g-gold","Bronze","#b45309","#b45309,#431407"],["g-smoke","Smoke","#64748b","#64748b,#0f172a"],["g-rainbow","Rainbow","#1d4ed8","#dc2626,#ca6a04,#15803d,#1d4ed8,#7e22ce"]],"Textures":[["carbon","Carbon fiber","#3c3d3f"],["redcarbon","Red carbon","#65070a"],["leather","Black leather","#211f21"],["brownleather","Brown leather","#623219"],["redleather","Red leather","#780d0f"],["pearl","White pearl","#36414f"],["blackpearl","Black pearl","#342c59"],["redpearl","Red pearl","#711428"],["bluepearl","Blue pearl","#1f2766"],["gold","Gold","#6d4b18"],["steel","Steel","#3e4147"],["diamond","Diamond plate","#404245"],["marble","Marble","#383128"],["wood","Wood","#683c1d"],["camo","Camo","#424629"],["tiger","Tiger","#7a380a"],["scales","Dragon scales","#79110c"]],"Scenes":[["nebula","Galaxy","#3b1f65"],["planet","Planet","#201722"],["forest","Forest","#3a4b45"],["deepsea","Deep sea","#0b4c6a"],["sunset","Sunset","#602536"],["redsun","Red sun","#4e3e37"],["city","City night","#261630"]],"Moving":[["ninja","Rooftop ninja","#3d2446",1],["fire","Fire","#6b2205",1],["bluefire","Blue fire","#0a2267",1],["explosion","Explosions","#613213",1],["lightning","Lightning","#292a5c",1],["lava","Lava","#723613",1],["warp","Warp speed","#0f0d25",1],["reef","Fish","#0e4f6c",1],["waves","Waves","#2a485b",1],["snow","Snowfall","#343d51",1],["aurora","Northern lights","#244961",1],["shimmer","Liquid pearl","#4d3838",1]]};
const BG=Object.fromEntries(Object.entries(BGS).flatMap(([g,a])=>a.map(([id,name,tone,x])=>[id,{id,name,tone,group:g,css:typeof x==='string'?`linear-gradient(135deg,${x})`:'',live:x===1}])));
const EMOJIS=['🥋','🥊','👊','💪','🏆','🎯','⚔️','🛡️','🔥','💥','⭐','🌟','🐉','🦁','🐯','🦅','🦊','🐺','🚀','⚡','🌈','🎮','🤖','🏅'];
const CLASS_COLORS={'Kids Karate':'#b5141f','Karate (All Ages)':'#a3411a','Adult Karate':'#8a3324','Young Warriors':'#7a5a10','Kids Kickboxing':'#1f5fa8',"Women's Kickboxing":'#8b2f74','Adult Kickboxing':'#34457a','Fight Night':'#4a4a55'};
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const PLAN_DAYS=[1,2,3,4,5,6],DAY_START=16*60+30,DAY_END=20*60+30,LAST_END=21*60+30,STEP=15,ROW=27;

/* ───────── Storage. Student keys are unchanged, so existing data is read in place ───────── */
const K={students:'rma2_students',log:'rma2_log',prefs:'rma2_prefs',pin:'rma2_pin',sync:'rma2_sync_report',auto:'rma2_auto_backup',last:'rma2_last_backup',sched:'rma3_schedule',vault:'rma3_vault',state:'rma3_state',ticker:'rma3_ticker',size:'rma3_size',motion:'rma3_motion'};
const WAIVER='https://docs.google.com/forms/d/e/1FAIpQLSeLdhzmApSAMucKtEJwxGw4sC4qHzzOjAY1eor9z64eTN3LDg/viewform';
let blocked=false;
function load(k,fb){const raw=localStorage.getItem(k);if(raw===null)return fb;try{const v=JSON.parse(raw);return v===null?fb:v}catch(e){
  // Never treat unreadable data as "empty": that would let the next save wipe it
  if([K.students,K.prefs,K.log].includes(k)){blocked=true;if(!localStorage.getItem(k+'_unreadable'))try{localStorage.setItem(k+'_unreadable',raw)}catch(_){}}return fb}}
function store(k,v){if(blocked){toast('Saved data could not be read, so nothing was changed.');return false}
  try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Could not save. This device is out of storage.');return false}}
const students=()=>load(K.students,[]),log=()=>load(K.log,[]),prefs=()=>load(K.prefs,{}),state=()=>load(K.state,{});
const setState=o=>store(K.state,Object.assign(state(),o));
const find=id=>students().find(s=>s.id===id);
function update(id,fn){const a=students(),s=a.find(x=>x.id===id);if(s){fn(s);return store(K.students,a)}}
const newId=()=>'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function makeVault(){ // one-time copy of everything from before this version. Nothing in the app edits or deletes it.
  if(localStorage.getItem(K.vault))return;
  const raw={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^rma2?_/.test(k)&&k!==K.auto)raw[k]=localStorage.getItem(k)}
  if(!raw[K.students])return;
  try{localStorage.setItem(K.vault,JSON.stringify({savedAt:new Date().toISOString(),raw}))}catch(e){try{localStorage.removeItem(K.auto);localStorage.setItem(K.vault,JSON.stringify({savedAt:new Date().toISOString(),raw}))}catch(_){}}}

/* ───────── Helpers ───────── */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const tm=m=>{const h=Math.floor(m/60)%24;return `${h%12||12}:${pad(m%60)} ${h>=12?'PM':'AM'}`};
const mins=d=>d.getHours()*60+d.getMinutes(),fTime=d=>tm(mins(d));
const fDate=d=>`${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`,ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const isoDate=i=>i&&!isNaN(new Date(i))?fDate(new Date(i)):'date unknown';
const noon=v=>{const[y,m,d]=v.split('-').map(Number);return new Date(y,m-1,d,12).toISOString()};
const norm=n=>String(n||'').trim().toLowerCase().replace(/\s+/g,' ');
const beltNo=n=>BELTS.findIndex(b=>norm(b.name)===norm(n));
const months=i=>i?(Date.now()-new Date(i))/(864e5*30.44):0;
// Calendar time since a date: "7 mo 23 d"
function since(iso){if(!iso)return null;const a=new Date(iso),b=new Date();a.setHours(0,0,0,0);b.setHours(0,0,0,0);if(isNaN(a)||a>b)return{m:0,d:0};
  let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();const step=n=>{const x=new Date(a.getFullYear(),a.getMonth()+n,1);x.setDate(Math.min(a.getDate(),new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));return x};
  if(step(m)>b)m--;return{m,d:Math.round((b-step(m))/864e5)}}
const timeIn=iso=>{const x=since(iso);if(!x)return 'No date';const y=Math.floor(x.m/12),m=x.m%12;return y?`${y} yr${m?` ${m} mo`:''}`:x.m?`${m} mo${x.d?` ${x.d} d`:''}`:x.d?`${x.d} day${x.d===1?'':'s'}`:'Today'};
const span=m=>m<1?(d=>d<1?'less than a day':d+(d===1?' day':' days'))(Math.floor(m*30.44)):(m<10?m.toFixed(1):Math.round(m))+' months';
const isIn=(id,cls,day,l)=>l.some(e=>e.id===id&&e.class===cls&&new Date(e.ts).toDateString()===day);
function belt(i,n){const b=BELTS[i]||BELTS[0],k=b.stripes?Math.min(n||0,MAX_STRIPES):0;
  return `<span class="belt" role="img" aria-label="${esc(b.name)} belt${k?`, ${k} stripe${k>1?'s':''}`:''}"><i style="background:${b.main}"></i>${b.tip?`<u style="background:${b.tip}"></u>`:''}${Array.from({length:k},(_,j)=>`<s style="right:${9+j*16}px;background:${b.stripe}"></s>`).join('')}</span>`}
let toastT;function toast(msg,undo){let t=$('#toast');if(t)t.remove();t=document.createElement('div');t.id='toast';t.setAttribute('role','status');t.textContent=msg;
  if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{t.remove();undo()};t.append(b)}document.body.append(t);clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),undo?6500:3600)}
function sheet(html,wide){const v=document.createElement('div');v.className='veil';v.innerHTML=`<div class="sheet${wide?' wide':''}" role="dialog" aria-modal="true">${html}</div>`;document.body.append(v);
  v.close=()=>v.remove();v.addEventListener('click',e=>{if(e.target===v||e.target.closest('[data-x]')){v.close();v.onclose&&v.onclose()}});return v}
function ask(title,body,ok,bad){return new Promise(r=>{const v=sheet(`<h2>${esc(title)}</h2><p>${esc(body)}</p><div class="row end"><button class="btn grow" data-x>Cancel</button><button class="btn grow ${bad?'bad':'go'}" data-ok>${esc(ok)}</button></div>`);v.onclose=()=>r(false);$('[data-ok]',v).onclick=()=>{v.close();r(true)}})}

/* ───────── Schedule ───────── */
function defaultSchedule(){const c=[],a=(days,name,s,e)=>days.forEach(day=>c.push({id:newId(),day,name,s,e,o:s-(s===990?30:15),c:e+15}));
  a([1,3],'Kids Karate',990,1050);a([1,3],'Young Warriors',1065,1095);a([1,3],"Women's Kickboxing",1110,1170);a([1,3],'Adult Kickboxing',1170,1230);
  a([2,4],'Karate (All Ages)',1050,1110);a([2,4],'Kids Kickboxing',1110,1170);a([2,4],'Adult Kickboxing',1170,1230);a([5],'Fight Night',1140,1260);
  return{v:1,classes:c,custom:{}}}
function sched(){let s=load(K.sched,null);if(!s||!Array.isArray(s.classes)){s=defaultSchedule();store(K.sched,s)}s.custom=s.custom||{};return s}
const dayClasses=d=>sched().classes.filter(c=>c.day===d).sort((a,b)=>a.s-b.s||a.e-b.e);
const openNow=(now=new Date())=>dayClasses(now.getDay()).filter(c=>mins(now)>=c.o&&mins(now)<=c.c);
function nextClass(now=new Date()){for(let i=0;i<8;i++){const d=new Date(now);d.setDate(d.getDate()+i);const c=dayClasses(d.getDay()).filter(x=>i||x.o>mins(now)).sort((a,b)=>a.o-b.o)[0];if(c)return{c,when:i===0?'today':i===1?'tomorrow':DAYS[d.getDay()]}}return null}
const classNames=()=>[...new Set([...sched().classes.map(c=>c.name),...BASE_PROGRAMS.map(p=>p[0]),...EXTRA_CLASSES])];
function programs(){const c=sched().custom;return[...BASE_PROGRAMS.map(([name,r])=>({name,ranks:!!r})),...Object.keys(c).map(name=>({name,ranks:!!c[name].ranks}))]}
const ranksUp=(s,p=programs())=>(s.programs||[]).some(n=>/karate/i.test(n)||p.some(x=>x.name===n&&x.ranks));
const classFor=n=>n==='Karate (All Ages)'?[n,'Kids Karate','Adult Karate']:[n];
const classColor=n=>CLASS_COLORS[n]||COLORS[[...n].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7)%COLORS.length];

/* ───────── Screens: home, check-in, waiver ───────── */
let screen='home',idleT,waiverT,waiverLoads=0;
function go(to){screen=to;$('#home').hidden=to!=='home';$('#kiosk').hidden=to!=='check';$('#waiver').hidden=to!=='waiver';
  $('.gear').hidden=to==='waiver';$('.gear').classList.toggle('light',to==='home');document.body.classList.toggle('white',to!=='check');
  clearTimeout(waiverT);const box=$('#wframe');box.innerHTML='';
  if(to==='waiver'){waiverLoads=0;$('#wdone').textContent='Back to home';$('#wdone').classList.remove('hot');
    const f=document.createElement('iframe');f.title='RMA waiver form';f.src=WAIVER+'?embedded=true';
    f.onload=()=>{waiverLoads++;if(waiverLoads<2)return;$('#wdone').textContent='Done, back to home';$('#wdone').classList.add('hot');clearTimeout(waiverT);waiverT=setTimeout(()=>go('home'),6e4)};
    box.append(f);waiverT=setTimeout(()=>go('home'),15*6e4)}
  scrollTo(0,0);ticker();if(to!=='waiver')tick(true);idle()}
function idle(){clearTimeout(idleT);if(screen==='check')idleT=setTimeout(()=>{if(!$('#admin').hidden||$('#done'))return idle();$$('.veil').forEach(v=>v.remove());go('home')},9e4)}

/* ───────── Scrolling text ───────── */
const SPEEDS={slow:45,normal:80,fast:130};
/* Gap above the bar: iPads can blur the strip along the very top of the screen. */
const GAP_MAX=160,dropOf=(c,scr)=>{const ok=n=>Number.isFinite(n)&&n>=0&&n<=GAP_MAX,h=ok(c.drop)?c.drop:60;return scr==='check'?(ok(c.gapCheck)?c.gapCheck:60):h};
const DEF_TICKER={drop:60,on:true,speed:'normal',home:true,check:true,lines:['Welcome to Rains Martial Arts','Tap Check In, then find your name','New here? Tap New Member to sign the waiver']};
const tickerSet=()=>{const x=load(K.ticker,null);return x&&Array.isArray(x.lines)?{...DEF_TICKER,...x}:DEF_TICKER};
function fillTicker(el,c){const lines=c.lines.map(x=>x.trim()).filter(Boolean);el.innerHTML='';if(!lines.length)return false;
  const run=document.createElement('div');run.className='run';const one=lines.map(x=>`<span>${esc(x)}</span><i></i>`).join('');
  run.innerHTML=`<div>${one}</div>`;el.append(run);const w=run.firstChild.offsetWidth||600,copies=Math.max(2,Math.ceil((el.offsetWidth||1200)/w)+1);
  run.innerHTML=`<div>${one}</div>`+`<div aria-hidden="true">${one}</div>`.repeat(copies-1);
  run.style.setProperty('--w',w+'px');run.style.animationDuration=(w/SPEEDS[c.speed]).toFixed(2)+'s';return true}
function ticker(){const c=tickerSet(),el=$('#ticker'),show=c.on&&c.lines.some(x=>x.trim())&&((screen==='home'&&c.home)||(screen==='check'&&c.check));
  document.body.style.setProperty('--drop',dropOf(c,screen)+'px');el.classList.toggle('onhome',screen==='home');el.hidden=!show;if(show)fillTicker(el,c);else el.innerHTML='';document.body.style.setProperty('--tick',show?el.offsetHeight+'px':'0px');document.body.classList.toggle('noticker',!show)}
const size=()=>['small','medium','large'].includes(load(K.size,'medium'))?load(K.size,'medium'):'medium';

/* ───────── Student looks ───────── */
const moving=()=>load(K.motion,true)!==false&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
const bgOf=k=>k&&typeof k.bg==='string'&&Object.hasOwn(BG,k.bg)?BG[k.bg]:null;
function skin(k,still){const b=bgOf(k);if(!b)return{cls:'',style:`--c:${esc(k?.color||'#25252c')}`,img:''};
  if(b.css)return{cls:' grad',style:`--c:${b.tone};background-image:${b.css}`,img:''};
  return{cls:' pic',style:`--c:${b.tone}`,img:`<img class="bgi" alt="" draggable="false" src="bg1/${b.id}.${b.live&&!still&&moving()?'webp':'jpg'}">`}}
const avatar=k=>{const b=bgOf(k);return k?` style="--c:${b?b.tone:esc(k.color)}${b?`;background-image:${b.css||`url(bg1/t/${b.id}.jpg)`}`:''}"`:''};
/* A picture that won't load falls back to its still version, then to the plain color. */
document.addEventListener('error',e=>{const i=e.target;if(i.classList?.contains('bgi')){if(/webp$/.test(i.src))i.src=i.src.replace(/webp$/,'jpg');else i.remove()}},true);

/* Black belts: the full name is embroidered on the belt instead of printed on the button. SVG so it stays sharp and shrinks to fit. */
const BLACK=BELTS.length-1,isBlack=s=>s.belt===BLACK&&ranksUp(s);
const THREADS={gold:['Gold','#ffd21f','#c98a00'],white:['White','#ffffff','#b9bdc6'],silver:['Silver','#c3c9d4','#7f8794'],red:['Red','#ff4545','#b01217'],orange:['Orange','#ff9430','#c25a00'],green:['Green','#4ade80','#15803d'],teal:['Teal','#2dd4bf','#0f766e'],blue:['Blue','#5aa2ff','#1d5fd0'],purple:['Purple','#b98aff','#7a3fe0'],pink:['Pink','#ff7ac0','#cf2f86']};
const threadOf=k=>typeof k?.thread==='string'&&Object.hasOwn(THREADS,k.thread)?k.thread:'gold';let sewn=0;
/* Degrees are only for black belts. They are saved as s.degree (0 to 10) and drawn as stripes on the right end, in the same thread as the name. */
const MAX_DEGREE=10,degOf=s=>s&&s.belt===BLACK?Math.max(0,Math.min(MAX_DEGREE,Math.floor(+s.degree||0))):0;
const nth=n=>n+(n===1?'st':n===2?'nd':n===3?'rd':'th'),degTxt=n=>n?`${nth(n)} degree`:'';
function degs(n,k){const[,c,d]=THREADS[threadOf(k)];return n?`<em class="degs${n>5?' many':''}" style="--t:${c};--t2:${d}">${'<s></s>'.repeat(n)}</em>`:''}
const sew=(s,inner,cls)=>belt(s.belt,0).replace('class="belt"',`class="belt ${cls}"`).replace(' belt"',` belt${degOf(s)?`, ${degTxt(degOf(s))}`:''}"`).replace(/<\/span>\s*$/,m=>`<b class="sw">${inner}</b>${m}`);
const beltFor=(s,k)=>degOf(s)?sew(s,degs(degOf(s),k),'deg'):belt(s.belt,s.stripes);
function stitched(s,k){const t=s.name.trim().toUpperCase(),w=Math.ceil(t.length*9.3+24),[,c,d]=THREADS[threadOf(k)],g='th'+(++sewn);
  return sew(s,`<svg viewBox="0 0 ${w} 26" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1.1" y2="1.1" spreadMethod="repeat"><stop offset="0" stop-color="${c}"/><stop offset=".62" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><text x="15" y="17.6" fill="url(#${g})" stroke="${d}">${esc(t)}</text></svg>${degs(degOf(s),k)}`,'sewn')}

/* ───────── Check-in screen ───────── */
let lastKey='';
function tick(force){const now=new Date(),open=openNow(now);
  $('#date').textContent=`${DAYS[now.getDay()]}, ${MON[now.getMonth()]} ${now.getDate()}`;$('#time').textContent=fTime(now);
  const key=now.toDateString()+open.map(c=>c.id+c.name+c.c).join()+(open.length?'':mins(now));
  if(key===lastKey&&!force)return;lastKey=key;
  const nx=open.length?null:nextClass(now);$('#hsub').textContent=open.length?`Open now for ${open.map(c=>c.name).join(' and ')}`:nx?`Next: ${nx.c.name}, ${nx.when==='today'?'':nx.when+' '}${tm(nx.c.o)}`:'';
  const n=$('.now');n.classList.toggle('open',!!open.length);
  if(open.length){$('h1',n).textContent=open.map(c=>c.name).join(' / ');$('p',n).textContent='Check-in is open. Tap your name.'}
  else{const x=nextClass(now);$('h1',n).textContent='Check-in is closed';$('p',n).textContent=x?`Next: ${x.c.name}, opens ${x.when==='today'?'at':x.when+' at'} ${tm(x.c.o)}`:'No classes on the schedule'}
  grid(open)}
function grid(open=openNow()){const p=prefs(),pr=programs(),l=log(),day=new Date().toDateString();
  const all=students().filter(s=>s.active!==false).sort((a,b)=>a.name.localeCompare(b.name));
  if(!all.length){$('#grid').innerHTML=`<div class="empty"><h2>No students on this device</h2><p>Open settings to add students or restore a backup file.</p></div>`;return}
  const tile=s=>{const k=p[s.id],inn=open.length&&open.some(c=>isIn(s.id,c.name,day,l)),w=k&&skin(k),bb=s.belt===BLACK&&ranksUp(s,pr);
    return `<button class="tile${k?w.cls:' plain'}${inn?' in':''}${bb?' bb':''}" data-in="${esc(s.id)}"${bb?` aria-label="${esc(s.name)}${degOf(s)?`, ${degTxt(degOf(s))} black belt`:''}"`:''}${k?` style="${w.style}"`:''}>${k?w.img:''}<span class="em">${k?esc(k.emoji):'👤'}</span>${bb?stitched(s,k):`<span class="nm">${esc(s.name)}</span>${ranksUp(s,pr)?belt(s.belt,s.stripes):''}`}</button>`};
  const want=new Set(open.flatMap(c=>classFor(c.name))),mine=all.filter(s=>(s.programs||[]).some(x=>want.has(x))),rest=all.filter(s=>!mine.includes(s));
  const block=(t,a)=>a.length?`<section class="sec">${t?`<h2>${esc(t)}</h2>`:''}<div class="grid">${a.map(tile).join('')}</div></section>`:'';
  $('#grid').className=size();$('#grid').innerHTML=mine.length&&rest.length?block(open.map(c=>c.name).join(' / '),mine)+block('Everyone else',rest):block('',all)}
function tap(id){if(!prefs()[id])return picker(id,()=>choose(id));choose(id)}
function choose(id){const s=find(id),open=openNow();if(!s)return;
  if(!open.length){const x=nextClass();const v=sheet(`<h2>Check-in is closed</h2><p>${x?`${esc(x.c.name)} is next. Check-in opens ${x.when==='today'?'':esc(x.when)+' '}at ${tm(x.c.o)}.`:'There are no classes on the schedule.'}</p><div class="row end"><button class="btn go grow" data-x>OK</button></div>`);setTimeout(v.close,6000);return}
  if(open.length===1)return record(id,open[0]);
  const fit=c=>(s.programs||[]).some(p=>classFor(c.name).includes(p)),list=[...open].sort((a,b)=>fit(b)-fit(a)||a.s-b.s);
  const v=sheet(`<h2>Which class, ${esc(s.name.split(' ')[0])}?</h2>${list.map((c,i)=>`<button class="big${fit(c)?' pick':''}" data-i="${i}">${esc(c.name)}<small>${tm(c.s)} to ${tm(c.e)}</small></button>`).join('')}<div class="row end"><button class="btn grow" data-x>Cancel</button></div>`);
  $$('[data-i]',v).forEach(b=>b.onclick=()=>{v.close();record(id,list[+b.dataset.i])})}
let doneT;
function record(id,c){const s=find(id),l=log(),dup=isIn(id,c.name,new Date().toDateString(),l),p=prefs()[id]||{},r=ranksUp(s),ts=new Date().toISOString();
  if(!dup){l.push({id,name:s.name,class:c.name,ts,belt:r?BELTS[s.belt].name:'',stripes:r?(s.stripes||0):''});if(!store(K.log,l))return}
  $('#done')?.remove();const o=document.createElement('div');o.id='done';o.setAttribute('role','status');const w=skin(p),bb=bgOf(p);o.style.setProperty('--c',bb?bb.tone:p.color||'#b91c1c');if(bb?.css)o.style.backgroundImage=bb.css;
  o.innerHTML=`<div>${w.img?`<div class="frame">${w.img}<div class="em">${esc(p.emoji||'🥋')}</div></div>`:`<div class="em">${esc(p.emoji||'🥋')}</div>`}<h2>${esc(s.name)}</h2><p>${dup?'You already checked in for':'Checked in for'} ${esc(c.name)}</p>${r?beltFor(s,p):''}${dup?'':'<button>Not you? Undo</button>'}</div>`;
  const end=()=>{clearTimeout(doneT);o.remove();grid()};o.onclick=e=>{if(e.target.tagName==='BUTTON'){store(K.log,log().filter(e=>!(e.id===id&&e.ts===ts)));toast('Check-in removed')}end()};
  document.body.append(o);clearTimeout(doneT);doneT=setTimeout(end,dup?2200:3200)}
function picker(id,then){const s=find(id),cur=prefs()[id];let c=cur?.color||COLORS[0],e=cur?.emoji||EMOJIS[0],bb=isBlack(s),th=threadOf(cur),g=bgOf(cur)?.id||'',t=g?BG[g].group:'Colors';
  const v=sheet(`<div class="look"><h2>${then?'Pick your look, ':''}${esc(s.name)}</h2><div id="pvw"></div></div>
   ${bb?`<span class="lab">${degOf(s)?'Name and degree color':'Name color on the belt'}</span><div class="ths">${Object.entries(THREADS).map(([i,[n,x]])=>`<button data-h="${i}" aria-label="${n}" style="background:${x}"></button>`).join('')}</div>`:''}<span class="lab">Background</span><div class="chips bgt">${['Colors',...Object.keys(BGS)].map(k=>`<button class="chip" data-t="${k}">${k}</button>`).join('')}</div><div id="bgp"></div>
   <span class="lab">Icon</span><div class="sw">${EMOJIS.map((x,i)=>`<button data-e="${i}">${x}</button>`).join('')}</div><div class="row end stick"><button class="btn grow" data-x>Cancel</button><button class="btn go grow" data-ok>${then?'Save and check in':'Save'}</button></div>`,1);
  const panel=()=>{$('#bgp',v).innerHTML=t==='Colors'?`<div class="sw">${COLORS.map((x,i)=>`<button data-c="${i}" aria-label="Color ${i+1}" style="background:${x}"></button>`).join('')}</div>`
    :`<div class="bgs">${BGS[t].map(([i,n])=>`<button data-b="${i}"><span style="background-color:${BG[i].tone};background-image:${BG[i].css||`url(bg1/t/${i}.jpg)`}"></span>${n}</button>`).join('')}</div>`;$$('[data-t]',v).forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t))};
  const mark=()=>{$$('[data-c]',v).forEach(b=>b.setAttribute('aria-pressed',!g&&COLORS[b.dataset.c]===c));$$('[data-b]',v).forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===g));$$('[data-e]',v).forEach(b=>b.setAttribute('aria-pressed',EMOJIS[b.dataset.e]===e));$$('[data-h]',v).forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===th));
    const w=skin({color:c,bg:g});$('#pvw',v).innerHTML=`<div class="tile${w.cls}${bb?' bb':''}" id="pv" style="${w.style}">${w.img}<span class="em">${esc(e)}</span>${bb?stitched(s,{thread:th}):`<span class="nm">${esc(s.name)}</span>`}</div>`};
  panel();mark();
  v.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;if(d.t){t=d.t;panel();mark()}if(d.c){c=COLORS[d.c];g='';mark()}if(d.b){g=d.b;mark()}if(d.e){e=EMOJIS[d.e];mark()}if(d.h){th=d.h;mark()}
    if('ok'in d){const p=prefs(),n={...p[id],color:c,emoji:e};if(g)n.bg=g;else delete n.bg;if(bb){if(th==='gold')delete n.thread;else n.thread=th}p[id]=n;if(store(K.prefs,p)){v.close();grid();then?then():admin()}}})}

/* ───────── Admin ───────── */
let order='rank',tab='schedule',q='',view='active',lq='';
function pinGate(){const v=sheet(`<h2>Staff PIN</h2><label for="pin">4 digits</label><input id="pin" class="f pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><p class="err" role="alert"></p><div class="row"><button class="btn grow" data-x>Cancel</button></div>`);
  const i=$('#pin',v);i.focus();i.oninput=()=>{if(i.value.length<4)return;if(i.value===(localStorage.getItem(K.pin)||'1234')){v.close();$('#admin').hidden=false;admin()}else{i.value='';$('.err',v).textContent='Wrong PIN. Try again.'}}}
function admin(){const a=$('#admin');if(a.hidden)return;const y=a.scrollTop;
  a.innerHTML=`<div class="abar"><div class="row"><h2>RMA staff</h2><button class="btn sm" data-act="exit">Back to check-in</button></div><div class="tabs" role="tablist">${[['schedule','Class schedule'],['students','Students and ranks'],['attendance','Attendance'],['ticker','Scrolling text'],['data','Backup and settings']].map(([k,t])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${t}</button>`).join('')}</div></div><div class="body">${({schedule:vSchedule,students:vStudents,attendance:vAttendance,ticker:vTicker,data:vData})[tab]()}</div>`;
  a.scrollTop=y;if(tab==='schedule')wirePlan();if(tab==='ticker')wireTicker();
  const so=$('#sort',a);if(so)so.onchange=()=>{order=so.value;$('#slist').innerHTML=studentRows()};
  const f=$('#q',a);if(f)f.oninput=()=>{q=f.value;$('#slist').innerHTML=studentRows()};const g=$('#lq',a);if(g)g.oninput=()=>{lq=g.value;$('#ltab').innerHTML=logTable()};
  const vw=$('#view',a);if(vw)vw.onchange=()=>{view=vw.value;$('#slist').innerHTML=studentRows()};const rf=$('#restore',a);if(rf)rf.onchange=()=>readFile(rf,restore);const mf=$('#merge',a);if(mf)mf.onchange=()=>readFile(mf,mergeRanks)}

/* Schedule planner */
function vSchedule(){const cs=sched().classes,end=Math.max(DAY_END,...cs.map(c=>c.e)),rows=(end-DAY_START)/STEP,h=rows*ROW,today=new Date().getDay();
  return `<h3>Class schedule</h3><p class="hint">Tap a class to edit it. Drag it to move it. Tap an empty spot to add one. Changes show on the check-in screen right away.</p><div class="row" style="margin-top:14px"><button class="btn go" data-act="addclass">Add a class</button></div>
  <div class="plan"><div class="hd d"></div>${PLAN_DAYS.map(d=>`<div class="hd d${d===today?' today':''}">${DAYS[d].slice(0,3)}</div>`).join('')}
  <div class="tcol" style="height:${h+14}px">${Array.from({length:Math.floor(rows/2)+1},(_,i)=>i?`<span style="top:${i*2*ROW}px">${tm(DAY_START+i*30).replace(' PM','')}</span>`:'').join('')}</div>
  ${PLAN_DAYS.map(d=>`<div class="dcol" data-day="${d}" style="height:${h+14}px;background-size:100% ${ROW*2}px">${lanes(dayClasses(d)).map(({c,i,n})=>`<button class="blk${c.e-c.s<=30?" short":""}" data-id="${c.id}" style="--c:${classColor(c.name)};top:${(c.s-DAY_START)/STEP*ROW+1}px;height:${(c.e-c.s)/STEP*ROW-2}px;left:calc(${i/n*100}% + 3px);width:calc(${100/n}% - 6px)"><b>${esc(c.name)}</b><span>${tm(c.s).replace(' PM','')} to ${tm(c.e).replace(' PM','')}</span></button>`).join('')}</div>`).join('')}</div>
  <h3>Check-in windows</h3><p class="hint">Students can only check in while a window is open. If two are open at once, the student picks the class.</p>
  <table><tr><th>Day</th><th>Class</th><th>Class time</th><th>Check-in open</th><th></th></tr>${PLAN_DAYS.flatMap(dayClasses).map(c=>`<tr><td>${DAYS[c.day].slice(0,3)}</td><td>${esc(c.name)}</td><td>${tm(c.s)} to ${tm(c.e)}</td><td>${tm(c.o)} to ${tm(c.c)}</td><td><button class="btn sm" data-act="editclass" data-id="${c.id}">Edit</button></td></tr>`).join('')||'<tr><td colspan="5">No classes yet.</td></tr>'}</table>`}
function lanes(cs){const out=[];let g=[],ge=-1;const flush=()=>{const L=[];g.forEach(c=>{let i=L.findIndex(e=>e<=c.s);if(i<0){i=L.length;L.push(0)}L[i]=c.e;out.push({c,i})});out.slice(-g.length||out.length).forEach(o=>o.n=L.length);g=[]};
  cs.forEach(c=>{if(g.length&&c.s>=ge)flush();g.push(c);ge=g.length===1?c.e:Math.max(ge,c.e)});if(g.length)flush();return out}
function saveSched(s,msg){const before=localStorage.getItem(K.sched);if(!store(K.sched,s))return;admin();tick(true);toast(msg,()=>{localStorage.setItem(K.sched,before);admin();tick(true)})}
function wirePlan(){let drag=null;
  $$('.blk').forEach(b=>{b.onpointerdown=e=>{if(e.button)return;drag={b,x:e.clientX,y:e.clientY,top:b.offsetTop,moved:false};b.setPointerCapture(e.pointerId)};
    b.onpointermove=e=>{if(!drag||drag.b!==b)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<8)return;drag.moved=true;b.classList.add('drag');
      const cols=$$('.dcol'),t=cols.find(c=>{const r=c.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right})||b.parentElement;
      const c=sched().classes.find(x=>x.id===b.dataset.id),s=Math.max(DAY_START,Math.min(DAY_END,LAST_END-(c.e-c.s),DAY_START+Math.round((drag.top+dy)/ROW)*STEP));
      drag.day=+t.dataset.day;drag.s=s;const pr=b.parentElement.getBoundingClientRect(),tr=t.getBoundingClientRect();
      b.style.transform=`translate(${tr.left-pr.left}px,${(s-DAY_START)/STEP*ROW+1-drag.top}px)`;$('span',b).textContent=`${tm(s)} to ${tm(s+c.e-c.s)}`};
    b.onpointerup=()=>{const d=drag;drag=null;if(!d)return;if(!d.moved)return classSheet(b.dataset.id);
      const s=sched(),c=s.classes.find(x=>x.id===b.dataset.id),df=d.s-c.s;if(!df&&d.day===c.day)return admin();c.day=d.day;c.s+=df;c.e+=df;c.o+=df;c.c+=df;saveSched(s,`${c.name} moved to ${DAYS[c.day]} at ${tm(c.s)}`)};
    b.onpointercancel=()=>{drag=null;admin()};b.onclick=e=>{e.stopPropagation();if(e.detail===0)classSheet(b.dataset.id)}});
  $$('.dcol').forEach(c=>c.onclick=e=>{if(e.target!==c)return;const m=DAY_START+Math.floor((e.clientY-c.getBoundingClientRect().top)/ROW)*STEP;classSheet(null,+c.dataset.day,Math.min(m,DAY_END))})}
function classSheet(id,day=1,at=DAY_START){const S=sched(),c=id?S.classes.find(x=>x.id===id):{name:'',day,s:at,e:Math.min(at+60,LAST_END),o:at-15,c:Math.min(at+60,LAST_END)+15};if(!c)return;
  const sib=id?S.classes.filter(x=>x.id!==id&&x.name===c.name&&x.s===c.s&&x.e===c.e&&x.day!==c.day):[],on=new Set([c.day,...sib.map(x=>x.day)]);
  const names=classNames(),opt=(a,b,sel,note)=>{let o='';for(let m=a;m<=b;m+=STEP)o+=`<option value="${m}"${m===sel?' selected':''}>${tm(m)}${note?note(m):''}</option>`;return o};
  const v=sheet(`<h2>${id?'Edit class':'Add a class'}</h2><label for="cn">Class</label><select class="f" id="cn">${id?'':'<option value="">Choose a class</option>'}${names.map(n=>`<option${n===c.name?' selected':''}>${esc(n)}</option>`).join('')}<option value="+">New class name…</option></select>
   <div id="cx" hidden><label for="cnew">New class name</label><input class="f" id="cnew" maxlength="40"><label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" id="crank" style="width:22px;height:22px"> Students earn belts in this class</label></div>
   <span class="lab">${id?`Days. ${DAYS[c.day]} always changes; pick any others to match it`:'Days'}</span><div class="chips">${PLAN_DAYS.map(d=>`<button class="chip" data-d="${d}" aria-pressed="${on.has(d)}"${id&&d===c.day?' disabled':''}>${DAYS[d].slice(0,3)}</button>`).join('')}</div>
   <div class="two"><div><label for="cs">Starts</label><select class="f" id="cs">${opt(DAY_START,DAY_END,c.s)}</select></div><div><label for="ce">Ends</label><select class="f" id="ce"></select></div><div><label for="co">Check-in opens</label><select class="f" id="co"></select></div><div><label for="cc">Check-in closes</label><select class="f" id="cc"></select></div></div>
   <p class="err" role="alert"></p><div class="row">${id?'<button class="btn bad" data-del>Delete</button>':''}<button class="btn grow" data-x>Cancel</button><button class="btn go grow" data-ok>${id?'Save':'Add class'}</button></div>`);
  let s=c.s,e=c.e,o=c.o,z=c.c;const E=$('#ce',v),O=$('#co',v),C=$('#cc',v);
  const draw=()=>{E.innerHTML=opt(s+STEP,LAST_END,e);O.innerHTML=opt(Math.min(o,s-60),s,o,m=>m===s?' (class start)':` (${s-m} min early)`);C.innerHTML=opt(s,Math.max(e+60,z),z,m=>m===e?' (class end)':'')};draw();
  $('#cs',v).onchange=ev=>{const n=+ev.target.value,d=n-s;s=n;o+=d;e=Math.min(e+d,LAST_END);if(e<=s)e=s+STEP;z=Math.max(z+d,s);draw()};
  E.onchange=()=>{const d=+E.value-e;e=+E.value;z=Math.max(z+d,s);draw()};O.onchange=()=>o=+O.value;C.onchange=()=>z=+C.value;
  $('#cn',v).onchange=ev=>{$('#cx',v).hidden=ev.target.value!=='+';if(ev.target.value==='+')$('#cnew',v).focus()};
  $$('[data-d]',v).forEach(b=>b.onclick=()=>{const d=+b.dataset.d;on.has(d)?on.delete(d):on.add(d);b.setAttribute('aria-pressed',on.has(d))});
  $('[data-ok]',v).onclick=()=>{let name=$('#cn',v).value;const er=$('.err',v);if(name==='+'){name=$('#cnew',v).value.trim().replace(/\s+/g,' ');const same=names.find(n=>norm(n)===norm(name));if(same)name=same;else if(name)S.custom[name]={ranks:$('#crank',v).checked}}
    if(!name)return er.textContent='Choose or type a class name.';if(!on.size)return er.textContent='Pick at least one day.';
    const twin=S.classes.find(x=>x.id!==id&&!sib.includes(x)&&x.name===name&&x.s===s&&on.has(x.day));if(twin)return er.textContent=`${name} is already on ${DAYS[twin.day]} at ${tm(s)}.`;
    const vals={name,s,e,o,c:z};for(const d of on){const t=d===c.day&&id?c:sib.find(x=>x.day===d);if(t)Object.assign(t,vals);else S.classes.push({id:newId(),day:d,...vals})}
    v.close();saveSched(S,id?`${name} saved`:`${name} added`)};
  const del=$('[data-del]',v);if(del)del.onclick=()=>{v.close();const go=ids=>{S.classes=S.classes.filter(x=>!ids.includes(x.id));w.close();saveSched(S,`${c.name} deleted`)};
    const w=sheet(`<h2>Delete ${esc(c.name)}?</h2><p>It comes off the schedule and the check-in screen. Past attendance is kept.</p><button class="big" data-one>Delete ${DAYS[c.day]} only</button>${sib.length?`<button class="big" data-all>Delete all ${sib.length+1} days<small>${[c.day,...sib.map(x=>x.day)].sort().map(d=>DAYS[d]).join(', ')}</small></button>`:''}<div class="row end"><button class="btn grow" data-x>Cancel</button></div>`);
    $('[data-one]',w).onclick=()=>go([c.id]);if(sib.length)$('[data-all]',w).onclick=()=>go([c.id,...sib.map(x=>x.id)])}}

/* Students and ranks */
const resetTs=()=>{const r=load(K.sync,null);return r&&r.rebuilt?new Date(r.when).getTime():0};
const wasReset=(s,t=resetTs())=>!!t&&!!s.beltDate&&Math.abs(new Date(s.beltDate)-t)<10000;
function vStudents(){const pr=programs(),lost=students().filter(s=>s.active!==false&&ranksUp(s,pr)&&wasReset(s));
  return `${lost.length?`<div class="card alert"><h3>Check ${lost.length} rank date${lost.length>1?'s':''}</h3><p class="hint">When the app moved to this address on ${isoDate(load(K.sync,{}).when)}, belts and icons came across but the dates belts were earned started over. Import a file from the older app to fill them in, or open a student and set the date.</p><div class="row" style="margin-top:14px"><button class="btn" data-act="merge">Import rank dates</button></div></div>`:''}
  <h3>Students and ranks</h3><div class="row"><input class="f grow" id="q" placeholder="Search students" aria-label="Search students" value="${esc(q)}" style="flex-basis:200px"><select class="f" id="view" aria-label="Show" style="width:210px">${[['active','On check-in screen'],['rank','Belt students'],['hold','On hold'],['off','Hidden'],['all','Everyone']].map(([k,t])=>`<option value="${k}"${view===k?' selected':''}>${t}</option>`).join('')}</select><select class="f" id="sort" aria-label="Sort by" style="width:210px">${[['rank','Sort by belt'],['time','Longest at belt first'],['name','Sort by name']].map(([k,t])=>`<option value="${k}"${order===k?' selected':''}>${t}</option>`).join('')}</select><button class="btn go" data-act="addstudent">Add a student</button></div><p class="hint" style="margin-top:12px">The time is how long each student has been at their belt. <span class="gr">Green</span> means they've passed the usual time for it.</p><div id="slist" style="margin-top:12px">${studentRows()}</div>`}
function studentRows(){const pr=programs(),p=prefs(),F={active:s=>s.active!==false,off:s=>s.active===false,rank:s=>s.active!==false&&ranksUp(s,pr),hold:s=>s.hold,all:()=>true}[view];
  const a=students().filter(s=>F(s)&&s.name.toLowerCase().includes(q.toLowerCase())).map(s=>[s,ranksUp(s,pr)]).sort(([a,x],[b,y])=>order==='name'?a.name.localeCompare(b.name):y-x||(x&&order==='time'?String(a.beltDate||'9').localeCompare(String(b.beltDate||'9')):0)||(x?b.belt-a.belt||(b.stripes||0)-(a.stripes||0):0)||a.name.localeCompare(b.name));
  return a.map(([s,r])=>`<button class="st" data-act="student" data-id="${esc(s.id)}"><span class="av"${avatar(p[s.id])}>${esc(p[s.id]?.emoji||'👤')}</span><span><b>${esc(s.name)}</b>${s.hold?'<span class="tag">On hold</span>':''}${s.active===false?'<span class="tag">Hidden</span>':''}<small>${r?`${BELTS[s.belt].name}${BELTS[s.belt].stripes&&s.stripes?`, ${s.stripes} stripe${s.stripes>1?'s':''}`:''}${degOf(s)?`, ${degTxt(degOf(s))}`:''}`:esc((s.programs||[]).join(', '))}</small></span>${r?`<span class="tir${BELTS[s.belt].months&&!wasReset(s)&&(since(s.beltDate)?.m||0)>=BELTS[s.belt].months?' ready':''}"><b>${wasReset(s)?'Check date':timeIn(s.beltDate)}</b><small>since ${isoDate(s.beltDate)}</small></span>${beltFor(s,p[s.id])}`:'<span></span><span></span>'}</button>`).join('')||'<p class="hint">No students match.</p>'}
function sightings(id,l=log()){const out=[];l.filter(e=>e.id===id&&e.belt).sort((a,b)=>a.ts<b.ts?-1:1).forEach(e=>{const x=out.at(-1),n=+e.stripes||0;if(x&&x.belt===e.belt&&x.stripes===n)x.last=e.ts;else out.push({belt:e.belt,stripes:n,first:e.ts,last:e.ts})});return out}
function seenAll(s){const out=[];[...(s.seen||[]),...sightings(s.id)].forEach(e=>{const x=out.at(-1);if(x&&x.belt===e.belt&&x.stripes===e.stripes){if(e.last>x.last)x.last=e.last}else out.push({...e})});return out}
function timeline(s){const li=(b,n,t,sub,x='')=>`<li>${belt(b,n)}<span>${t}<small>${sub}</small></span>${x}</li>`,rows=[];
  rows.push([s.beltDate,li(s.belt,0,`${BELTS[s.belt].name} belt (now)`,wasReset(s)?'Date needs checking':`Earned ${isoDate(s.beltDate)}`)]);
  (s.history||[]).forEach((h,i)=>{const b=beltNo(h.belt);rows.push([h.from,li(Math.max(b,0),0,`${esc(h.belt)} belt`,`${isoDate(h.from)}${h.to?` to ${isoDate(h.to)}`:''}`,`<button class="x" data-hx="${i}" aria-label="Remove ${esc(h.belt)} from timeline">✕</button>`)])});
  (s.events||[]).forEach(e=>rows.push(e.type==='degree'?[e.ts,`<li>${beltFor({belt:BLACK,degree:e.degree},prefs()[s.id])}<span>${e.degree?degTxt(e.degree):'Degrees removed'}<small>Black, ${isoDate(e.ts)}</small></span></li>`]:[e.ts,li(e.belt,e.stripes,`${e.type==='stripe'?'Stripe '+e.stripes:'Stripe removed'}`,`${BELTS[e.belt].name}, ${isoDate(e.ts)}`)]));
  if(s.stripeDate&&s.stripes&&!(s.events||[]).some(e=>e.ts===s.stripeDate))rows.push([s.stripeDate,li(s.belt,s.stripes,`Stripe ${s.stripes}`,`${BELTS[s.belt].name}, ${isoDate(s.stripeDate)}`)]);
  return `<ul class="tl">${rows.sort((a,b)=>String(b[0]||'').localeCompare(String(a[0]||''))).map(r=>r[1]).join('')}</ul>`}
// Adding then removing a degree by mistake leaves no trace in the timeline
function setDegree(x,n,ts){const was=degOf(x);n=Math.max(0,Math.min(MAX_DEGREE,n));if(n===was)return;const ev=x.events=x.events||[],last=ev.at(-1);x.degree=n;
  if(n<was&&last?.type==='degree'&&last.degree===was)ev.pop();else ev.push({type:'degree',belt:BLACK,degree:n,stripes:0,ts})}
function studentSheet(id){const s=find(id);if(!s)return;const r=ranksUp(s),b=BELTS[s.belt]||BELTS[0],p=prefs()[id],see=r?seenAll(s):[];
  const v=sheet(`<div class="row"><span class="av"${avatar(p)}>${esc(p?.emoji||'👤')}</span><h2 class="grow">${esc(s.name)}</h2><button class="btn sm" data-do="look">Change look</button></div>
   ${r?`<div style="margin-top:20px">${beltFor(s,p).replace('<span class="','<span style="height:26px" class="')}</div><p>${b.name}${s.belt===BLACK?`, ${degTxt(degOf(s))||'no degree set'}`:''}${b.stripes?`, ${s.stripes||0} of ${MAX_STRIPES} stripes`:''}. ${wasReset(s)||!s.beltDate?'The date earned needs checking.':`${timeIn(s.beltDate)} at this belt${b.months?`, usually ${b.months} months`:''}.`}${s.hold?` On hold${s.holdNote?`: ${esc(s.holdNote)}`:''}.`:''}</p>
   <div class="row" style="margin-top:14px">${BELTS[s.belt+1]?'<button class="btn go sm" data-do="promote">Promote</button>':''}${s.belt===BLACK?`<button class="btn go sm" data-do="degup"${degOf(s)<MAX_DEGREE?'':' disabled'}>Add degree</button><button class="btn sm" data-do="degdown"${degOf(s)?'':' disabled'}>Remove degree</button>`:`<button class="btn sm" data-do="stripe"${b.stripes&&(s.stripes||0)<MAX_STRIPES?'':' disabled'}>Add stripe</button><button class="btn sm" data-do="unstripe"${s.stripes&&b.stripes?'':' disabled'}>Remove stripe</button>`}<button class="btn sm" data-do="demote"${s.belt?'':' disabled'}>Back one belt</button><button class="btn sm" data-do="hold">${s.hold?'Release hold':'Hold'}</button></div>
   <h3 style="font-size:26px;margin-top:26px">Rank timeline</h3>${timeline(s)}<div class="row" style="margin-top:12px"><button class="btn sm" data-do="past">Add a past belt</button></div>
   ${see.length?`<h3 style="font-size:26px;margin-top:26px">Rank at check-in</h3><p class="hint">What the check-in log showed. Handy for working out a missing date.</p><ul class="tl">${see.slice().reverse().map(x=>`<li>${belt(Math.max(beltNo(x.belt),0),x.stripes)}<span>${esc(x.belt)}${x.stripes?`, ${x.stripes} stripe${x.stripes>1?'s':''}`:''}<small>${isoDate(x.first)}${x.last!==x.first?` to ${isoDate(x.last)}`:''}</small></span></li>`).join('')}</ul>`:''}`:`<p>${esc((s.programs||[]).join(', '))}. No belts in ${(s.programs||[]).length>1?'these programs':'this program'}.</p>`}
   <div class="row end"><button class="btn bad" data-do="remove">Remove</button><button class="btn grow" data-do="edit">Edit details</button><button class="btn go grow" data-x>Done</button></div>`,true);
  const again=()=>{v.close();admin();grid();studentSheet(id)},now=()=>new Date().toISOString();
  $$('[data-hx]',v).forEach(x=>x.onclick=async()=>{const h=s.history[+x.dataset.hx];if(await ask(`Remove ${h.belt}?`,`This takes the ${h.belt} belt (${isoDate(h.from)}) off ${s.name}'s timeline.`,'Remove',1)){update(id,t=>t.history.splice(+x.dataset.hx,1));again()}});
  v.addEventListener('click',async ev=>{const d=ev.target.closest('[data-do]')?.dataset.do;if(!d)return;
    if(d==='look'){v.close();return picker(id)}
    if(d==='edit'){v.close();return editSheet(id)}
    if(d==='stripe'){const t=now();update(id,x=>{x.stripes=Math.min((x.stripes||0)+1,MAX_STRIPES);x.stripeDate=t;(x.events=x.events||[]).push({type:'stripe',belt:x.belt,stripes:x.stripes,ts:t})});return again()}
    if(d==='unstripe'){update(id,x=>{x.stripes=Math.max((x.stripes||0)-1,0);(x.events=x.events||[]).push({type:'unstripe',belt:x.belt,stripes:x.stripes,ts:now()})});return again()}
    if(d==='degup'||d==='degdown'){update(id,x=>setDegree(x,degOf(x)+(d==='degup'?1:-1),now()));return again()}
    if(d==='promote'){const n=BELTS[s.belt+1].name;if(!await ask(`Promote to ${n}?`,`${s.name} moves from ${b.name} to ${n}. Today is saved as the date earned.`,'Promote'))return;const t=now();
      update(id,x=>{(x.history=x.history||[]).push({belt:BELTS[x.belt].name,from:x.beltDate,to:t,stripes:x.stripes||0,stripeDate:x.stripeDate||null});x.belt++;x.stripes=0;x.degree=x.belt===BLACK?1:0;x.beltDate=t;x.stripeDate=null;x.hold=false;x.holdNote=''});return again()}
    if(d==='demote'){const n=BELTS[s.belt-1].name;if(!await ask(`Move back to ${n}?`,`${s.name} goes from ${b.name} back to ${n}. If you promoted by mistake, the old ${n} date comes back.`,`Move to ${n}`,1))return;
      update(id,x=>{const i=(x.history||[]).findLastIndex(h=>beltNo(h.belt)===x.belt-1),h=i>=0?x.history.splice(i,1)[0]:null;x.belt--;x.degree=0;x.stripes=h?.stripes||0;x.beltDate=h?.from||now();x.stripeDate=h?.stripeDate||null});return again()}
    if(d==='hold'){if(s.hold){update(id,x=>{x.hold=false;x.holdNote=''});return again()}
      const w=sheet(`<h2>Hold at ${esc(b.name)}</h2><label for="hn">Reason (optional)</label><input class="f" id="hn" maxlength="120"><div class="row end"><button class="btn grow" data-x>Cancel</button><button class="btn go grow" data-ok>Hold</button></div>`);$('[data-ok]',w).onclick=()=>{update(id,x=>{x.hold=true;x.holdNote=$('#hn',w).value.trim()});w.close();again()};return}
    if(d==='past'){const w=sheet(`<h2>Add a past belt</h2><label for="pb">Belt</label><select class="f" id="pb">${BELTS.map((x,i)=>`<option value="${i}">${x.name}</option>`).join('')}</select><label for="pf">Date earned</label><input class="f" id="pf" type="date" max="${ymd(new Date())}"><p class="err" role="alert"></p><div class="row"><button class="btn grow" data-x>Cancel</button><button class="btn go grow" data-ok>Add</button></div>`);
      $('[data-ok]',w).onclick=()=>{const f=$('#pf',w).value;if(!f)return $('.err',w).textContent='Pick the date it was earned.';update(id,x=>(x.history=x.history||[]).push({belt:BELTS[$('#pb',w).value].name,from:noon(f),to:null}));w.close();again()};return}
    if(d==='remove'){if(!await ask(`Remove ${s.name}?`,'This deletes their rank, timeline and icon from this iPad. To keep all of that and just take them off the check-in screen, use Edit details instead.','Remove for good',1))return;snapshot(`before removing ${s.name}`);
      store(K.students,students().filter(x=>x.id!==id));const pp=prefs();delete pp[id];store(K.prefs,pp);v.close();admin();grid();toast(`${s.name} removed`,()=>{const a=students();a.push(s);store(K.students,a);if(p){const y=prefs();y[id]=p;store(K.prefs,y)}admin();grid()})}})}
function editSheet(id){const s=id?find(id):{name:'',programs:[],belt:0,stripes:0,active:true};const pr=programs(),names=[...new Set([...pr.map(p=>p.name),...(s.programs||[])])],on=new Set(s.programs);
  const v=sheet(`<h2>${id?'Edit '+esc(s.name):'Add a student'}</h2><label for="en">Name</label><input class="f" id="en" maxlength="60" autocomplete="off" value="${esc(s.name)}"><span class="lab">Programs</span><div class="chips">${names.map(n=>`<button class="chip" data-p="${esc(n)}" aria-pressed="${on.has(n)}">${esc(n)}</button>`).join('')}</div>
   <div id="er"><div class="two"><div><label for="eb">Belt</label><select class="f" id="eb">${BELTS.map((b,i)=>`<option value="${i}"${i===s.belt?' selected':''}>${b.name}</option>`).join('')}</select></div><div><label for="es" id="esl">Stripes</label><select class="f" id="es"></select></div></div><label for="ed">Date this belt was earned</label><input class="f" id="ed" type="date" max="${ymd(new Date())}" value="${s.beltDate?ymd(new Date(s.beltDate)):ymd(new Date())}"></div>
   <label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" id="ea" style="width:22px;height:22px"${s.active!==false?' checked':''}> Show on the check-in screen</label><p class="err" role="alert"></p><div class="row"><button class="btn grow" data-x>Cancel</button><button class="btn go grow" data-ok>Save</button></div>`);
  const E=$('#es',v),B=$('#eb',v),rk=()=>ranksUp({programs:[...on]}),str=n=>{const k=BELTS[B.value].stripes;const bk=+B.value===BLACK;$('#esl',v).textContent=bk?'Degree':'Stripes';E.disabled=!k&&!bk;E.innerHTML=bk?Array.from({length:MAX_DEGREE+1},(_,i)=>`<option value="${i}"${i===n?' selected':''}>${degTxt(i)||'Not set'}</option>`).join(''):k?[0,1,2].map(i=>`<option${i===n?' selected':''}>${i}</option>`).join(''):'<option value="0">None on this belt</option>'},vis=()=>$('#er',v).hidden=!rk();str(s.belt===BLACK?degOf(s):s.stripes||0);vis();B.onchange=()=>str(+B.value===BLACK?(degOf(s)||1):0);
  $$('[data-p]',v).forEach(b=>b.onclick=()=>{const n=b.dataset.p;on.has(n)?on.delete(n):on.add(n);b.setAttribute('aria-pressed',on.has(n));vis()});
  $('[data-ok]',v).onclick=()=>{const name=$('#en',v).value.trim().replace(/\s+/g,' '),er=$('.err',v),clash=students().find(x=>x.id!==id&&norm(x.name)===norm(name));
    if(!name)return er.textContent='Type a name.';if(clash)return er.textContent=clash.active===false?`${clash.name} is already saved but hidden. Find them under Hidden.`:`${clash.name} is already on the list.`;if(!on.size)return er.textContent='Pick at least one program.';
    const bi=+B.value,bk=bi===BLACK,dg=bk?+E.value||0:0,st=bk?0:+E.value||0,dv=$('#ed',v).value,act=$('#ea',v).checked,now=new Date().toISOString();
    const put=x=>{x.name=name;x.programs=[...on];x.active=act;if(rk()){if(st!==(x.stripes||0)&&bi===x.belt)(x.events=x.events||[]).push({type:st>(x.stripes||0)?'stripe':'unstripe',belt:bi,stripes:st,ts:now});if(st>(x.stripes||0)&&bi===x.belt)x.stripeDate=now;const was=x.belt;x.belt=bi;x.stripes=st;if(bk&&was===BLACK)setDegree(x,dg,now);else x.degree=dg;if(dv&&(!x.beltDate||ymd(new Date(x.beltDate))!==dv||wasReset(x)))x.beltDate=noon(dv)}};
    if(id)update(id,put);else{const x={id:newId(),name,programs:[],belt:0,stripes:0,beltDate:now,stripeDate:null,hold:false,holdNote:'',joined:now,active:true,history:[]};put(x);x.events=[];const a=students();a.push(x);store(K.students,a)}
    v.close();admin();grid();toast(id?'Saved':`${name} added`)}}

/* Scrolling text tab */
function vTicker(){const c=tickerSet(),sw=(k,t)=>`<label class="sw1"><input type="checkbox" data-k="${k}"${c[k]?' checked':''}> ${t}</label>`;
  return `<h3>Scrolling text</h3><p class="hint">These messages scroll across the top of the iPad, one after another. Changes save as you type.</p>
  <div class="ticker prev" id="tprev"></div>
  <div class="tlines">${c.lines.map((x,i)=>`<div class="row"><input class="f grow" data-line="${i}" maxlength="160" aria-label="Message ${i+1}" value="${esc(x)}" placeholder="Type a message"><button class="x" data-up="${i}" aria-label="Move message ${i+1} up"${i?'':' disabled'}>↑</button><button class="x" data-rm="${i}" aria-label="Delete message ${i+1}">✕</button></div>`).join('')}</div>
  <div class="row" style="margin-top:14px"><button class="btn go" data-add>Add a message</button></div>
  <h3>Speed</h3><div class="chips">${Object.keys(SPEEDS).map(s=>`<button class="chip" data-speed="${s}" aria-pressed="${c.speed===s}">${s[0].toUpperCase()+s.slice(1)}</button>`).join('')}</div>
  <h3>Move the screens up or down</h3>${[['home','Home page'],['check','Check-in screen']].map(([k,t])=>{const n=dropOf(c,k);return `<div class="gapr"><span>${t}<small>${n?n+' down from the top':'At the very top'}</small></span><button class="btn" data-gap="-10" data-on="${k}"${n<=0?' disabled':''}>Up</button><button class="btn" data-gap="10" data-on="${k}"${n>=GAP_MAX?' disabled':''}>Down</button></div>`}).join('')}<p class="hint" style="margin-top:10px">Each tap moves it a little. If the top looks blurry on the iPad, move it down.</p>
  <h3>Where it shows</h3>${sw('on','Scrolling text is on')}${sw('home','Show on the home page')}${sw('check','Show on the check-in screen')}`}
function wireTicker(){const cur=()=>JSON.parse(JSON.stringify(tickerSet())),a=$('#admin');
  const prev=()=>{const c=tickerSet();if(!c.on||!fillTicker($('#tprev'),c))$('#tprev').innerHTML=`<p>${c.on?'Add a message to see it here':'Scrolling text is off'}</p>`};prev();
  const save=(c,redraw)=>{if(!store(K.ticker,c))return;ticker();redraw?admin():prev()};
  $$('[data-line]',a).forEach(i=>i.oninput=()=>{const c=cur();c.lines[+i.dataset.line]=i.value;save(c)});
  $$('[data-up]',a).forEach(b=>b.onclick=()=>{const c=cur(),i=+b.dataset.up;[c.lines[i-1],c.lines[i]]=[c.lines[i],c.lines[i-1]];save(c,1)});
  $$('[data-rm]',a).forEach(b=>b.onclick=()=>{const c=cur(),old=cur();c.lines.splice(+b.dataset.rm,1);save(c,1);toast('Message deleted',()=>{store(K.ticker,old);ticker();admin()})});
  $('[data-add]',a).onclick=()=>{const c=cur();c.lines.push('');save(c,1);$$('[data-line]',a).at(-1).focus()};
  $$('[data-speed]',a).forEach(b=>b.onclick=()=>{const c=cur();c.speed=b.dataset.speed;save(c,1)});
  $$('[data-gap]',a).forEach(b=>b.onclick=()=>{const c=cur(),k=b.dataset.on,y=a.scrollTop;c[k==='check'?'gapCheck':'drop']=Math.min(GAP_MAX,Math.max(0,dropOf(c,k)+ +b.dataset.gap));save(c,1);a.scrollTop=y});
  $$('[data-k]',a).forEach(b=>b.onchange=()=>{const c=cur();c[b.dataset.k]=b.checked;save(c)})}

/* Attendance */
function vAttendance(){const l=log(),day=new Date().toDateString(),t=l.filter(e=>new Date(e.ts).toDateString()===day),cls=[...new Set(t.map(e=>e.class))];
  return `<h3>Today</h3><div class="nums"><div><b class="d">${t.length}</b><span>check-ins today</span></div><div><b class="d">${new Set(t.map(e=>e.id||e.name)).size}</b><span>students today</span></div><div><b class="d">${l.length}</b><span>check-ins saved</span></div></div>${cls.length?`<p class="hint">${cls.map(c=>`${esc(c)}: ${t.filter(e=>e.class===c).length}`).join(' &nbsp; ')}</p>`:''}
  <div class="row" style="margin-top:14px"><button class="btn go" data-act="addentry">Add a missed check-in</button><button class="btn" data-act="csv">Export attendance</button></div>${freshCard()}
  <h3>All check-ins</h3><input class="f" id="lq" placeholder="Search by student or class" aria-label="Search check-ins" value="${esc(lq)}" style="max-width:360px"><div id="ltab">${logTable()}</div>`}
function logTable(){const x=lq.toLowerCase(),a=log().filter(e=>(e.name+' '+e.class).toLowerCase().includes(x)).sort((a,b)=>a.ts<b.ts?1:-1);
  return a.length?`<table><tr><th>Date</th><th>Time</th><th>Student</th><th>Class</th><th></th></tr>${a.slice(0,200).map(e=>{const d=new Date(e.ts);return`<tr><td>${fDate(d)}</td><td>${fTime(d)}${e.manual?' (added)':''}</td><td>${esc(e.name)}</td><td>${esc(e.class)}</td><td><button class="x" data-act="delentry" data-ts="${esc(e.ts)}" data-id="${esc(e.id||'')}" aria-label="Remove ${esc(e.name)}">✕</button></td></tr>`}).join('')}</table>${a.length>200?`<p class="hint" style="margin-top:10px">Showing the latest 200 of ${a.length}. Search or export to see the rest.</p>`:''}`:'<p class="hint" style="margin-top:14px">No check-ins to show.</p>'}
function entrySheet(){const v=sheet(`<h2>Add a missed check-in</h2><label for="ms">Student</label><select class="f" id="ms"><option value="">Choose a student</option>${students().sort((a,b)=>a.name.localeCompare(b.name)).map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select><label for="mc">Class</label><select class="f" id="mc">${classNames().map(n=>`<option>${esc(n)}</option>`).join('')}</select><div class="two"><div><label for="md">Date</label><input class="f" id="md" type="date" value="${ymd(new Date())}" max="${ymd(new Date())}"></div><div><label for="mt">Time (blank uses class start)</label><input class="f" id="mt" type="time"></div></div><p class="err" role="alert"></p><div class="row"><button class="btn grow" data-x>Cancel</button><button class="btn go grow" data-ok>Add</button></div>`);
  $('[data-ok]',v).onclick=()=>{const s=find($('#ms',v).value),n=$('#mc',v).value,d=$('#md',v).value,t=$('#mt',v).value,er=$('.err',v);if(!s)return er.textContent='Choose a student.';if(!d)return er.textContent='Pick a date.';
    const[y,m,dd]=d.split('-').map(Number),wd=new Date(y,m-1,dd).getDay(),hit=dayClasses(wd).find(c=>c.name===n)||sched().classes.find(c=>c.name===n),mm=t?+t.slice(0,2)*60+ +t.slice(3,5):hit?hit.s:1080,w=new Date(y,m-1,dd,0,mm);
    if(w>Date.now()+6e4)return er.textContent='That time has not happened yet.';const l=log();if(isIn(s.id,n,w.toDateString(),l))return er.textContent=`${s.name} is already checked in for ${n} that day.`;const r=ranksUp(s);
    l.push({id:s.id,name:s.name,class:n,ts:w.toISOString(),belt:r?BELTS[s.belt].name:'',stripes:r?(s.stripes||0):'',manual:true});if(store(K.log,l)){v.close();admin();grid();toast(`${s.name} added to ${n}`)}}}

/* Fresh start: clears check-ins only, and only after both files are saved */
function freshCard(){const st=state(),n=log().length;if(st.freshDone||!n)return '';
  const cur=k=>st[k]&&st[k].n===n;
  return `<div class="card"><h3 style="margin-top:0">Start with a clean attendance log</h3><p class="hint">This clears the ${n} saved check-ins. Students, icons, colors, belts and rank timelines all stay.</p>
  <div class="stepr"><span>1. Save a full backup<small>Everything on this iPad, in one file</small></span>${cur('bk')?'<em>Saved</em>':''}<button class="btn sm" data-act="backup">${cur('bk')?'Save again':'Save backup'}</button></div>
  <div class="stepr"><span>2. Export attendance<small>Spreadsheet of every check-in</small></span>${cur('cv')?'<em>Saved</em>':''}<button class="btn sm" data-act="csv">${cur('cv')?'Export again':'Export'}</button></div>
  <div class="stepr"><span>3. Clear the check-ins<small>${cur('bk')&&cur('cv')?'Ready':'Finish steps 1 and 2 first'}</small></span><button class="btn sm bad" data-act="fresh"${cur('bk')&&cur('cv')?'':' disabled'}>Clear ${n} check-ins</button></div></div>`}
async function fresh(){const l=log();if(!await ask('Clear all check-ins?',`${l.length} check-ins come off this iPad. Open the two files you saved and make sure they look right first. Students, icons, colors, belts and timelines are not touched.`,'Clear check-ins',1))return;
  snapshot('before clearing attendance');const a=students(),count=a.length;a.forEach(s=>{const x=seenAll(s);if(x.length)s.seen=x}); // keep the rank evidence that lived in the log
  if(!store(K.students,a)||students().length!==count)return;if(!store(K.log,[]))return;setState({freshDone:new Date().toISOString()});admin();grid();toast('Attendance cleared. Students and ranks are all still here.')}

/* Backup and settings */
function vData(){const last=localStorage.getItem(K.last),old=!last||Date.now()-new Date(last)>14*864e5,au=load(K.auto,null),va=load(K.vault,null);
  return `<h3>Backup</h3><p class="hint">Everything lives in this iPad's browser. Save a backup every couple of weeks so a lost iPad or cleared browser can't take your ranks with it.</p><p class="hint" style="margin-top:8px;color:${old?'var(--warn)':'var(--ok)'}">${last?`Last backup: ${isoDate(last)}.`:'No backup saved from this iPad yet.'}</p>
  <div class="row" style="margin-top:14px"><button class="btn go" data-act="backup">Save backup</button><button class="btn" data-act="restore">Restore from a file</button>${au?.students?`<button class="btn" data-act="undoauto">Undo to ${isoDate(au.savedAt)}</button>`:''}</div>
  ${va?`<p class="hint" style="margin-top:16px">A copy of everything from before this update was locked away on ${isoDate(va.savedAt)}.</p><div class="row" style="margin-top:10px"><button class="btn sm" data-act="vault">Save that copy as a file</button></div>`:''}
  ${freshCard()}
  <h3>Export for Excel</h3><div class="row"><button class="btn" data-act="csv">Attendance</button><button class="btn" data-act="rcsv">Students and ranks</button></div>
  <h3>Import rank dates</h3><p class="hint">Fills in belt dates, past belts and missing icons from an older app's backup or roster file. It never lowers a belt or removes anything.</p><div class="row" style="margin-top:12px"><button class="btn" data-act="merge">Choose a file</button></div>
  <h3>Check-in button size</h3><div class="chips">${['small','medium','large'].map(s=>`<button class="chip" data-act="size" data-s="${s}" aria-pressed="${size()===s}">${s[0].toUpperCase()+s.slice(1)}</button>`).join('')}</div>
  <h3>Moving backgrounds</h3><div class="chips">${[[1,'On'],[0,'Off']].map(([n,l])=>`<button class="chip" data-act="motion" data-m="${n}" aria-pressed="${(load(K.motion,true)!==false)===!!n}">${l}</button>`).join('')}</div><p class="hint" style="margin-top:10px">Off shows a still picture instead. Use it if the iPad ever feels slow.</p>
  <h3>Staff PIN</h3><div class="row"><button class="btn" data-act="pin">Change PIN</button></div>
  <input type="file" id="restore" accept=".json,application/json" hidden>`}
const capture=()=>({app:'rma-checkin',version:'3',savedAt:new Date().toISOString(),students:students(),log:log(),prefs:prefs(),pin:localStorage.getItem(K.pin),schedule:sched(),ticker:tickerSet(),size:size(),motion:load(K.motion,true)!==false});
function snapshot(reason){const s=capture();if(!s.students.length&&!s.log.length)return;s.reason=reason;try{localStorage.setItem(K.auto,JSON.stringify(s))}catch(e){}}
async function saveFile(text,name,type){const f=new File([text],name,{type});
  if(navigator.maxTouchPoints>1&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return true}
async function backup(){const n=log().length;if(await saveFile(JSON.stringify(capture()),`rma_kiosk_backup_${ymd(new Date())}.json`,'application/json')){localStorage.setItem(K.last,new Date().toISOString());setState({bk:{n}});admin();toast('Backup saved')}}
const csv=r=>r.map(x=>x.map(c=>`"${String(c??'').replace(/"/g,'""')}"`).join(',')).join('\r\n');
async function exportLog(){const l=log();if(!l.length)return toast('No check-ins to export yet.');const n=l.length,r=[['Date','Time','Name','Class','Belt','Stripes','Entered']];
  l.sort((a,b)=>a.ts<b.ts?-1:1).forEach(e=>{const t=new Date(e.ts);r.push([ymd(t),fTime(t),e.name,e.class,e.belt||'',e.stripes??'',e.manual?'Manual':'Kiosk'])});
  if(await saveFile(csv(r),`rma_attendance_${ymd(new Date())}.csv`,'text/csv')){setState({cv:{n}});admin();toast(`${n} check-ins exported`)}}
async function exportRoster(){const p=prefs(),l=log(),r=[['Name','Programs','Ranks Up','Belt','Stripes','Belt Earned','Months In Rank','On Hold','Hold Note','Check-ins','Joined','On Kiosk','Color','Emoji','Background','Past Belts','Degree']];
  students().sort((a,b)=>a.name.localeCompare(b.name)).forEach(s=>{const k=ranksUp(s),b=BELTS[s.belt],q=p[s.id]||{};r.push([s.name,(s.programs||[]).join(' + '),k?'Yes':'No',k?b.name:'',k&&b.stripes?(s.stripes||0):'',k&&s.beltDate?ymd(new Date(s.beltDate)):'',k?months(s.beltDate).toFixed(1):'',s.hold?'Yes':'No',s.holdNote||'',l.filter(e=>e.id===s.id).length,s.joined?ymd(new Date(s.joined)):'',s.active===false?'No':'Yes',q.color||'',q.emoji||'',bgOf(q)?.name||'',(s.history||[]).map(h=>`${h.belt}: ${h.from?ymd(new Date(h.from)):'?'}${h.to?' to '+ymd(new Date(h.to)):''}`).join('; '),k&&degOf(s)?degOf(s):''])});
  if(await saveFile('\ufeff'+csv(r),`rma_roster_${ymd(new Date())}.csv`,'text/csv'))toast('Students and ranks exported')}
function readFile(inp,fn){const f=inp.files[0];inp.value='';if(!f)return;const r=new FileReader();r.onload=()=>fn(String(r.result));r.readAsText(f)}
const parse=t=>{try{const b=JSON.parse(t);return b&&Array.isArray(b.students)&&b.students.every(s=>s&&s.id&&s.name)?b:null}catch(e){return null}};
function apply(b){const ok=store(K.students,b.students)&&store(K.log,b.log||[])&&store(K.prefs,b.prefs||{});if(ok){if(b.pin)localStorage.setItem(K.pin,b.pin);if(b.schedule?.classes)store(K.sched,b.schedule);if(b.ticker?.lines)store(K.ticker,b.ticker);if(typeof b.motion==='boolean')store(K.motion,b.motion);if(b.size)store(K.size,b.size)}ticker();admin();tick(true);return ok}
async function restore(t){const b=parse(t);if(!b)return toast("That file isn't a check-in backup.");if(!await ask('Restore this backup?',`From ${isoDate(b.savedAt)}: ${b.students.length} students, ${(b.log||[]).length} check-ins, ${Object.keys(b.prefs||{}).length} icons.\n\nIt replaces what's on this iPad now. You can undo it.`,'Restore'))return;blocked=false;snapshot('before restoring a backup');if(apply(b))toast('Backup restored')}
function parseCSV(t){const R=[];let r=[],c='',Q=false;t=t.replace(/^\ufeff/,'');for(let i=0;i<t.length;i++){const x=t[i];if(Q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else Q=false}else c+=x}else if(x==='"')Q=true;else if(x===','){r.push(c);c=''}else if(x==='\n'){r.push(c.replace(/\r$/,''));R.push(r);r=[];c=''}else c+=x}if(c||r.length){r.push(c);R.push(r)}return R}
// Match names between files: exact, a one- or two-letter typo, or a first name only one student has
function editDist(a,b){let r=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(n[j-1]+1,r[j]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));r=n}return r[b.length]}
function matchName(name,list){const k=norm(name),x=list.find(s=>norm(s.name)===k);if(x)return x;
  const c=list.filter(s=>k.includes(' ')?editDist(k,norm(s.name))<=2:norm(s.name).split(' ')[0]===k);return c.length===1?c[0]:null}
async function mergeRanks(t){let src=[],b=parse(t);
  if(b)src=b.students.map(s=>({...s,look:(b.prefs||{})[s.id]}));
  else{const[h,...rows]=parseCSV(t),i=n=>(h||[]).indexOf(n);if(i('Name')<0||i('Belt Earned')<0)return toast("That file doesn't have rank dates in it.");
    src=rows.filter(r=>r[i('Name')]).map(r=>({name:r[i('Name')],belt:beltNo(r[i('Belt')]),stripes:+r[i('Stripes')]||0,degree:i('Degree')>=0?+r[i('Degree')]||0:0,beltDate:/^\d{4}-\d\d-\d\d$/.test(r[i('Belt Earned')])?noon(r[i('Belt Earned')]):null,joined:/^\d{4}-\d\d-\d\d$/.test(r[i('Joined')]||'')?noon(r[i('Joined')]):null,history:[],look:i('Color')>=0&&r[i('Color')]?{color:r[i('Color')],emoji:r[i('Emoji')],bg:Object.values(BG).find(b=>b.name===r[i('Background')])?.id}:null}))}
  const a=students(),p=prefs(),pr=programs();let dates=0,past=0,looks=0,dgs=0;const diff=[];
  for(const f of src){const s=matchName(f.name,a);if(!s)continue;
    if(f.look?.color&&!p[s.id]){p[s.id]={color:f.look.color,emoji:f.look.emoji||'🥋',...(bgOf(f.look)?{bg:f.look.bg}:{}),...(threadOf(f.look)!=='gold'?{thread:f.look.thread}:{})};looks++}
    if(f.joined&&(!s.joined||f.joined<s.joined))s.joined=f.joined;
    if(!ranksUp(s,pr))continue;
    (f.history||[]).forEach(h=>{if(!(s.history||[]).some(x=>x.belt===h.belt&&String(x.from).slice(0,10)===String(h.from).slice(0,10))){(s.history=s.history||[]).push(h);past++}});
    (f.events||[]).forEach(e=>{if(!(s.events||[]).some(x=>x.ts===e.ts))(s.events=s.events||[]).push(e)});
    if(f.belt===s.belt){if(f.beltDate&&(!s.beltDate||f.beltDate<s.beltDate)){s.beltDate=f.beltDate;dates++}if(f.stripeDate&&!s.stripeDate&&f.stripes===s.stripes)s.stripeDate=f.stripeDate;if(degOf(f)&&!degOf(s)){s.degree=degOf(f);dgs++}}
    else if(f.belt>=0)diff.push(`${s.name}: ${BELTS[s.belt].name} here, ${BELTS[f.belt].name} in the file`)}
  if(!dates&&!past&&!looks&&!dgs)return toast('Nothing new in that file. No changes made.');
  if(!await ask('Fill in from this file?',`${dates} belt date${dates===1?'':'s'}, ${past} past belt${past===1?'':'s'}, ${looks} icon${looks===1?'':'s'}${dgs?`, ${dgs} degree${dgs===1?'':'s'}`:''}.${diff.length?`\n\nBelts that don't match are left as they are here:\n${diff.join('\n')}`:''}`,'Fill them in'))return;
  snapshot('before importing rank dates');if(store(K.students,a)&&store(K.prefs,p)){admin();grid();toast('Rank dates filled in')}}
const pickFile=(id,fn)=>{const i=document.createElement('input');i.type='file';i.accept='.json,.csv,application/json,text/csv';i.style.display='none';document.body.append(i);i.onchange=()=>{readFile(i,fn);i.remove()};i.click()};
function changePin(){const v=sheet(`<h2>Change staff PIN</h2><label for="np">New 4-digit PIN</label><input class="f pin" id="np" inputmode="numeric" maxlength="4" autocomplete="off"><p class="err" role="alert"></p><div class="row"><button class="btn grow" data-x>Cancel</button><button class="btn go grow" data-ok>Save</button></div>`);$('[data-ok]',v).onclick=()=>{const n=$('#np',v).value;if(!/^\d{4}$/.test(n))return $('.err',v).textContent='Use exactly 4 digits.';localStorage.setItem(K.pin,n);v.close();toast('PIN changed')}}

/* ───────── Wiring ───────── */
const ACT={motion(b){store(K.motion,b.dataset.m==='1');admin();grid()},exit(){$('#admin').hidden=true;go('check')},addclass(){classSheet(null)},editclass:b=>classSheet(b.dataset.id),addstudent(){editSheet(null)},student:b=>studentSheet(b.dataset.id),addentry:entrySheet,csv:exportLog,rcsv:exportRoster,backup,fresh,pin:changePin,size(b){store(K.size,b.dataset.s);admin();tick(true)},
  restore(){pickFile('restore',restore)},merge(){pickFile('merge',mergeRanks)},
  async vault(){const v=load(K.vault,null);if(!v)return;const g=k=>{try{return JSON.parse(v.raw[k])}catch(e){return null}};if(await saveFile(JSON.stringify({app:'rma-checkin',version:'2',savedAt:v.savedAt,students:g(K.students)||[],log:g(K.log)||[],prefs:g(K.prefs)||{},pin:v.raw[K.pin]||null}),`rma_kiosk_before_update_${ymd(new Date(v.savedAt))}.json`,'application/json'))toast('Copy saved')},
  async undoauto(){const b=load(K.auto,null);if(!b?.students)return;if(await ask(`Go back to ${isoDate(b.savedAt)}?`,`Saved ${b.reason||'automatically'}: ${b.students.length} students, ${(b.log||[]).length} check-ins.`,'Go back')){snapshot('before undo');if(apply(b))toast('Restored')}},
  async delentry(b){const l=log(),i=l.findIndex(e=>e.ts===b.dataset.ts&&(e.id||'')===b.dataset.id);if(i<0)return;const e=l[i];l.splice(i,1);if(store(K.log,l)){admin();toast(`${e.name} removed`,()=>{const x=log();x.push(e);store(K.log,x);admin()})}}};
$('#admin').addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;$('#admin').scrollTop=0;return admin()}const b=e.target.closest('[data-act]');if(b&&ACT[b.dataset.act])ACT[b.dataset.act](b)});
$('#grid').addEventListener('click',e=>{const b=e.target.closest('[data-in]');if(b)tap(b.dataset.in)});
$('.gear').onclick=pinGate;$('#bcheck').onclick=()=>go('check');$('#bnew').onclick=()=>go('waiver');$('#bhome').onclick=()=>go('home');$('#wdone').onclick=()=>go('home');
['pointerdown','scroll','keydown'].forEach(e=>addEventListener(e,idle,{passive:true,capture:true}));let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(ticker,150)});
makeVault();students();prefs();log();
if(blocked)toast('Some saved data could not be read. Nothing has been changed.');
if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
go('home');setInterval(tick,1000);document.fonts?.ready.then(ticker);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick(true)});
