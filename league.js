/* ===== دوري الشلة: 3 ألعاب كل يوم نفسها لكل الناس + جدول خاص بكل شلة ===== */
/* كل لعبة: [الاسم, القيمة اللي بتجيب 100, إعدادات البداية]. في الألغاز القيمة ثواني، وفي الباقي نقط */
const LG_POOL=[
  [['jumpmaze',40,'jumpmazeLv:7'],['sumlines',45,'sumlinesLv:5'],['magicstar',60,'magicstarLv:5'],['minisudoku',60,''],['binary',60,''],['futoshiki',75,''],['suguru',60,''],['mosaic',45,''],['tents',50,''],['skyscrapers',60,'']],
  [['symmetry',60,''],['numline',180,''],['opposite',120,''],['cubecount',40,''],['oddcolor',25,''],['sumpair',15,''],['dicesum',20,'']],
  [['cansknock',450,''],['beework',500,''],['boomerang',500,''],['freekick',8,''],['wrecker',400,''],['cleaner',350,'']]
];
const LG_IC=['🧩','⚡','🕹️'], LG_KIND=[LG('لغز','Puzzle'),LG('سرعة','Speed'),LG('أكشن','Action')], LG_CAP=[300,180,180];
const LG_WD=EN?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']:['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'];
const LG_NOW=new Date(), LG_DN=Math.floor(Date.UTC(LG_NOW.getFullYear(),LG_NOW.getMonth(),LG_NOW.getDate())/864e5);
const LG_WS=LG_DN-((LG_DN-1)%7+7)%7;   /* أول الأسبوع يوم الجمعة */
const LG_GAMES=LG_POOL.map(p=>p[LG_DN%p.length]);
const LG_CODES='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let L3=store.get('lg3',{days:{},streak:0,best:0,last:0}), lgPlay=null, lgCode=null, lgUnsub=[], lgData=null, lgTab='week', lgFB=null;
if(!L3.days[LG_DN]) L3.days[LG_DN]={s:[null,null,null],o:[0,0,0]};
Object.keys(L3.days).forEach(k=>{ if(+k<LG_DN-40) delete L3.days[k]; });
const lgDay=()=>L3.days[LG_DN], lgTotal=()=>lgDay().s.reduce((a,v)=>a+(v||0),0), lgAll=()=>lgDay().s.every(v=>v!==null), lgSave=()=>store.set('lg3',L3);
const lgName=id=>EN?(EN_NAMES[id]||id):(GAMES_AR.find(g=>g[0]===id)||[0,0,id])[2], lgIcon=id=>(GAMES_AR.find(g=>g[0]===id)||[0,'🎮'])[1];
const lgSq=v=>{ const n=Math.round((v||0)/20); return (n>3?'🟩':n>1?'🟨':'🟧').repeat(n)+'⬜'.repeat(5-n); };
const lgStreak=()=>L3.last>=LG_DN-1?L3.streak:0;
function lgPoints(i,val,win){ const full=LG_GAMES[i][1]; if(i===0) return !win?0:val<=full?100:Math.max(20,Math.round(100-80*(val-full)/(LG_CAP[0]-full))); return Math.max(0,Math.min(100,Math.round(val/full*100))); }

/* ===== لعب جولة ===== */
function lgOpen(i){
  const d=lgDay(); if(d.s[i]!==null||lgPlay) return;
  if(d.o[i]>=2) return lgResult(i,0);
  d.o[i]++; lgSave();
  const g=LG_GAMES[i], q=new URLSearchParams({d3:(LG_DN*7919+i*104729)%2147483647,cap:LG_CAP[i],k:i===0?'t':'s',p:g[2]});
  const o=document.createElement('div'); o.className='lg-ov'; o.id='lgOv';
  o.innerHTML=`<div class="lg-bar"><b>${LG_IC[i]} ${esc(lgName(g[0]))}</b><span id="lgT"></span><button type="button" class="btn sm" id="lgX">✕</button></div><iframe id="lgF" title="${esc(lgName(g[0]))}" src="${g[0]}.html?${q}"></iframe>`;
  document.body.appendChild(o); document.body.style.overflow='hidden';
  lgPlay={i,t0:0,done:false}; let sure=false;
  $('lgF').onload=()=>{ if(lgPlay) lgPlay.t0=performance.now(); };
  $('lgX').onclick=()=>{ if(lgPlay.done) return lgClose(); if(!sure){ sure=true; $('lgX').textContent=d.o[i]>=2?LG('تخرج؟ هتاخد صفر','Quit? You get 0'):LG('تخرج؟ فاضلك محاولة واحدة','Quit? One try left'); setTimeout(()=>{ sure=false; if($('lgX')&&!lgPlay?.done) $('lgX').textContent='✕'; },3000); return; } lgClose(); if(d.o[i]>=2) lgResult(i,0); };
  lgPlay.iv=setInterval(()=>{ if(!lgPlay||lgPlay.done||!lgPlay.t0) return; const l=Math.max(0,LG_CAP[i]-Math.floor((performance.now()-lgPlay.t0)/1000)); $('lgT').textContent='⏱️ '+fmt(l); },250);
}
function lgClose(){ if(!lgPlay) return; clearInterval(lgPlay.iv); lgPlay=null; const o=$('lgOv'); if(o) o.remove(); document.body.style.overflow=''; lgDraw(); }
addEventListener('message',e=>{
  if(e.origin!==location.origin||!lgPlay||lgPlay.done||!e.data||e.data.type!=='gw-d3'||e.source!==$('lgF').contentWindow) return;
  const v=+e.data.val; if(!Number.isFinite(v)) return;
  const i=lgPlay.i, p=lgPoints(i,Math.max(0,v),!!e.data.win); lgPlay.done=true;
  lgResult(i,p);
  const nx=lgDay().s.findIndex(x=>x===null), b=document.createElement('div'); b.className='lg-res';
  b.innerHTML=`<div class="lg-box"><div class="lg-big">${p}<small>/100</small></div><div class="lg-sq">${lgSq(p)}</div><p>${i===0?(e.data.win?LG(`خلصت في ${fmt(Math.round(v))}`,`Solved in ${fmt(Math.round(v))}`):LG('الوقت خلص','Time is up')):LG(`جبت ${v} نقطة`,`You scored ${v}`)}</p><button type="button" class="btn" id="lgN">${nx<0?LG('شوف النتيجة 🏁','See the result 🏁'):LG('اللعبة اللي بعدها ⬅️','Next game ➡️')}</button></div>`;
  $('lgOv').appendChild(b); sfx(p>=60?'win':'ok');
  $('lgN').onclick=()=>{ lgClose(); if(nx>=0) lgOpen(nx); else $('lgSum').scrollIntoView({behavior:'smooth',block:'center'}); };
});
function lgResult(i,p){
  const d=lgDay(); if(d.s[i]!==null) return; d.s[i]=p;
  if(lgAll()&&L3.last!==LG_DN){ L3.streak=L3.last===LG_DN-1?L3.streak+1:1; L3.last=LG_DN; L3.best=Math.max(L3.best,L3.streak); }
  lgSave(); lgDraw(); if(lgAll()) lgPush();
}
function lgShare(){
  const d=lgDay(), c=lgCode||(lgMine()[0]||{}).c;
  const t=LG('🏆 دوري الشلة','🏆 Friends League')+` | ${LG_WD[LG_NOW.getDay()]} ${LG_NOW.getDate()}/${LG_NOW.getMonth()+1}\n`+d.s.map((v,i)=>`${LG_IC[i]} ${lgSq(v)} ${v}`).join('\n')+`\n${LG('المجموع','Total')}: ${lgTotal()}/300`+(lgStreak()>1?` 🔥${lgStreak()}`:'');
  share(t,location.href.split(/[?#]/)[0]+(c?'?l='+c:'')); $('shareBtn').onclick(); hideShare();
}

/* ===== الشلة (Firebase) ===== */
const lgMine=()=>store.get('lgCodes',[]);
const lgErr=t=>{ $('lgErr').textContent=t||''; };
async function lgReady(){
  if(lgFB) return lgFB;
  const V='https://www.gstatic.com/firebasejs/13.4.0/';
  const [{firebaseConfig},A,U,D]=await Promise.all([import('./firebase-config.js'),import(V+'firebase-app.js'),import(V+'firebase-auth.js'),import(V+'firebase-database.js')]);
  const app=A.initializeApp(firebaseConfig), au=U.getAuth(app); await U.setPersistence(au,U.browserLocalPersistence);
  const me=(await U.signInAnonymously(au)).user.uid; return lgFB={db:D.getDatabase(app),me,D};
}
const lgFail=e=>{ console.warn(e); lgErr(/permission/i.test(String(e&&(e.code||e.message)))?LG('جدول الشلة لسه متفعّلش على السيرفر. نتيجتك محفوظة على جهازك','The league table is not switched on yet. Your result is saved on this device'):LG('مقدرتش أتصل بالسيرفر. جرّب تاني كمان شوية','Could not reach the server. Try again shortly')); };
async function lgCreate(){
  lgErr(''); if(!PLAYER){ openPicker(); return; }
  const n=$('lgNew').value.trim(); if(n.length<2){ lgErr(LG('اكتب اسم للشلة','Type a league name')); return; }
  try{ const {db,me,D}=await lgReady(); let c; for(let t=0;t<5;t++){ c=[...crypto.getRandomValues(new Uint8Array(6))].map(v=>LG_CODES[v%32]).join(''); if(!(await D.get(D.ref(db,`leagues/${c}/meta`))).exists()) break; }
    await D.set(D.ref(db,`leagues/${c}/meta`),{owner:me,name:n.slice(0,24),created:D.serverTimestamp()}); await lgJoin(c); }catch(e){ lgFail(e); }
}
async function lgJoin(cIn){
  lgErr(''); const c=String(cIn||$('lgIn').value).trim().toUpperCase();
  if(!/^[A-Z0-9]{6}$/.test(c)){ lgErr(LG('الكود 6 حروف وأرقام إنجليزي','The code is 6 letters and numbers')); return; }
  if(!PLAYER){ openPicker(); return; }
  try{ const {db,me,D}=await lgReady(), m=(await D.get(D.ref(db,`leagues/${c}/meta`))).val();
    if(!m){ lgErr(LG('مفيش شلة بالكود ده','No league has this code')); store.set('lgCodes',lgMine().filter(x=>x.c!==c)); lgDraw(); return; }
    const ms=(await D.get(D.ref(db,`leagues/${c}/members`))).val()||{};
    if(!ms[me]&&Object.keys(ms).length>=30){ lgErr(LG('الشلة كملت 30 واحد','This league is full (30)')); return; }
    await D.set(D.ref(db,`leagues/${c}/members/${me}`),{name:PLAYER.name,c:PLAYER.c});
    store.set('lgCodes',[{c,n:m.name},...lgMine().filter(x=>x.c!==c)].slice(0,5)); $('lgInv').innerHTML=''; $('lgForm').open=false;
    await lgPush(c); await lgShow(c); }catch(e){ lgFail(e); }
}
async function lgPush(only){
  if(!lgAll()) return; const L=only?[{c:only}]:lgMine(); if(!L.length) return;
  try{ const {db,me,D}=await lgReady(), [a,b,c]=lgDay().s;
    for(const l of L){ const r=D.ref(db,`leagues/${l.c}/sc/${LG_DN}/${me}`); if((await D.get(r)).exists()) continue; await D.set(r,{a,b,c,t:a+b+c,d:LG_DN}); } }catch(e){ lgFail(e); }
}
async function lgShow(c){
  lgUnsub.forEach(f=>f()); lgUnsub=[]; lgCode=c; lgData={meta:null,members:{},sc:{}}; lgDraw();
  try{ const {db,D}=await lgReady(); if(lgCode!==c) return; const on=(p,f)=>lgUnsub.push(D.onValue(D.ref(db,`leagues/${c}/${p}`),s=>{ f(s.val()); lgTable(); },lgFail));
    on('meta',v=>lgData.meta=v); on('members',v=>lgData.members=v||{}); for(let d=LG_WS-7;d<LG_WS+7&&d<=LG_DN;d++) on('sc/'+d,v=>lgData.sc[d]=v||{}); }catch(e){ lgFail(e); }
}
async function lgLeave(){
  const c=lgCode; if(!c) return; const b=$('lgLv'); if(!b.dataset.s){ b.dataset.s=1; b.textContent=LG('متأكد؟ دوس تاني','Sure? Tap again'); setTimeout(()=>{ if($('lgLv')){ delete $('lgLv').dataset.s; $('lgLv').textContent=LG('🚪 اخرج','🚪 Leave'); } },3000); return; }
  try{ const {db,me,D}=await lgReady(); await D.remove(D.ref(db,`leagues/${c}/members/${me}`)); }catch(e){ lgFail(e); }
  lgUnsub.forEach(f=>f()); lgUnsub=[]; lgCode=null; store.set('lgCodes',lgMine().filter(x=>x.c!==c)); lgDraw(); if(lgMine()[0]) lgShow(lgMine()[0].c);
}
function lgInvite(){ share(LG(`🏆 تعالى معانا في شلة "${(lgData.meta||{}).name||''}"! 3 ألعاب كل يوم والترتيب بيتجمّع لحد الجمعة. الكود: ${lgCode}`,`🏆 Join our league "${(lgData.meta||{}).name||''}"! 3 games a day and scores add up until Friday. Code: ${lgCode}`),location.href.split(/[?#]/)[0]+'?l='+lgCode); $('shareBtn').onclick(); hideShare(); }
function lgRank(from,to){ const m=lgData.members, r=Object.keys(m).map(u=>({u,t:0,n:0,td:null})); for(let d=from;d<to;d++) for(const x of r){ const s=(lgData.sc[d]||{})[x.u]; if(s){ x.t+=+s.t||0; x.n++; if(d===LG_DN) x.td=+s.t||0; } } return r; }
function lgTable(){
  const el=$('lgTb'); if(!lgCode||!lgData){ el.innerHTML=''; return; }
  const m=lgData.members, me=lgFB&&lgFB.me, wk=lgRank(LG_WS,LG_WS+7), pv=lgRank(LG_WS-7,LG_WS).filter(r=>r.n).sort((a,b)=>b.t-a.t);
  const champ=pv.length?pv.filter(r=>r.t===pv[0].t).map(r=>r.u):[], L=lgTab==='week'?wk.sort((a,b)=>b.t-a.t):wk.filter(r=>r.td!==null).sort((a,b)=>b.td-a.td);
  el.innerHTML=`<h3>🏆 ${esc((lgData.meta||{}).name||'...')} <small dir="ltr">${lgCode}</small></h3>`+(champ.length?`<p class="lg-ch">👑 ${LG('بطل الأسبوع اللي فات','Last week’s champion')}: <b>${champ.map(u=>esc((m[u]||{}).name||'')).join(LG(' و',' & '))}</b> (${pv[0].t})</p>`:'')+
  `<div class="lg-tabs"><button type="button" class="opt ${lgTab==='week'?'sel':''}" data-t="week">${LG('الأسبوع','This week')}</button><button type="button" class="opt ${lgTab==='day'?'sel':''}" data-t="day">${LG('النهارده','Today')}</button></div>`+
  (L.length?`<ol class="lg-ls">${L.map((r,i)=>{ const p=m[r.u]||{}, v=lgTab==='week'?r.t:r.td; return `<li class="${r.u===me?'lg-me':''}"><span class="lg-n">${['🥇','🥈','🥉'][i]&&v?['🥇','🥈','🥉'][i]:i+1}</span><span class="lg-av">${avatar(p.c)}</span><span class="lg-nm">${champ.includes(r.u)?'👑 ':''}${esc(p.name||'')}<small>${lgTab==='week'?LG(!r.n?'':r.n===1?'يوم واحد':r.n===2?'يومين':`${r.n} أيام`,!r.n?'':r.n===1?'1 day':`${r.n} days`)+(r.td===null?LG((r.n?' · ':'')+'لسه ملعبش النهارده',(r.n?' · ':'')+'not played today'):''):''}</small></span><b>${v}</b></li>`; }).join('')}</ol>`:`<p>${LG('لسه محدش لعب النهارده. ابدأ إنت!','Nobody has played today. Be the first!')}</p>`)+
  `<div class="lg-act"><button type="button" class="btn sm" onclick="lgInvite()">${LG('📤 اعزم صحابك','📤 Invite friends')}</button> <button type="button" class="btn alt sm" id="lgLv" onclick="lgLeave()">${LG('🚪 اخرج','🚪 Leave')}</button></div>`;
}
function lgDraw(){
  const d=lgDay();
  $('stats').innerHTML=`${LG('سلسلة الأيام','Day streak')}: <b>${lgStreak()}</b> 🔥 | ${LG('الأطول','Longest')}: <b>${L3.best}</b> | ${LG('النهارده','Today')}: <b>\u2066${lgTotal()}/300\u2069</b>`;
  $('lgG').innerHTML=LG_GAMES.map((g,i)=>{ const v=d.s[i], nx=d.s.findIndex(x=>x===null)===i; return `<div class="lg-c ${v!==null?'lg-dn':nx?'lg-nx':''}"><small>${LG_IC[i]} ${LG_KIND[i]}</small><div class="lg-ic">${lgIcon(g[0])}</div><b>${esc(lgName(g[0]))}</b>${v!==null?`<div class="lg-pt">${v}<small>/100</small></div><div class="lg-sq">${lgSq(v)}</div>`:`<button type="button" class="btn" onclick="lgOpen(${i})">${d.o[i]?LG('كمّل (آخر محاولة)','Retry (last try)'):LG('▶️ العب','▶️ Play')}</button>`}</div>`; }).join('');
  $('lgSum').innerHTML=lgAll()?`<div class="lg-big">${lgTotal()}<small>/300</small></div><button type="button" class="btn" onclick="lgShare()">${LG('📤 ابعت نتيجتك للشلة','📤 Send your result')}</button><p>${LG('التحدي الجاي بعد','Next challenge in')} <b id="lgCd"></b></p>`:'';
  const L=lgMine(); $('lgMy').innerHTML=L.map(x=>`<button type="button" class="opt ${x.c===lgCode?'sel':''}" data-c="${esc(x.c)}">${esc(x.n)}</button>`).join('');
  $('lgForm').open=$('lgForm').open||!L.length; lgTable(); lgTick();
}
function lgTick(){ const n=new Date(); if(n.getDate()!==LG_NOW.getDate()&&!lgPlay){ location.reload(); return; } const c=$('lgCd'); if(!c) return; const s=Math.max(0,Math.floor((new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n)/1000)); c.textContent=Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); }
$('lgMy').addEventListener('click',e=>{ const b=e.target.closest('[data-c]'); if(b) lgShow(b.dataset.c); });
$('lgTb').addEventListener('click',e=>{ const b=e.target.closest('[data-t]'); if(b){ lgTab=b.dataset.t; lgTable(); } });
setInterval(lgTick,1000); lgDraw();
(function(){ const c=(new URLSearchParams(location.search).get('l')||'').toUpperCase(), L=lgMine();
  if(/^[A-Z0-9]{6}$/.test(c)&&!L.some(x=>x.c===c)) $('lgInv').innerHTML=`<div class="lg-invb"><b>${LG('معزوم على شلة','You are invited to league')} <span dir="ltr">${c}</span></b><br><button type="button" class="btn" onclick="lgJoin('${c}')">${LG('✅ ادخل الشلة','✅ Join the league')}</button></div>`;
  if(L.length){ lgShow(L.some(x=>x.c===c)?c:L[0].c); lgPush(); } })();
