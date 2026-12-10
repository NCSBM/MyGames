/* ===== سيرفر الصحاب: قنوات صوت زي ديسكورد (Firebase للإشارات والقوايم، والصوت من جهاز لجهاز) ===== */
import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, signInAnonymously, setPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getDatabase, ref, set, update, get, push, remove, onValue, onChildAdded, onDisconnect, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js';

const CH_PRIV=[{id:'hall',ic:'🔊',n:'الصالة',cap:8},{id:'g1',ic:'🎮',n:'ألعاب 1',cap:5},{id:'g2',ic:'🎮',n:'ألعاب 2',cap:5},{id:'chat',ic:'☕',n:'رغي',cap:5}];
const CH_PUB=[{id:'hall',ic:'🔊',n:'الصالة العامة',cap:8},{id:'g1',ic:'🔊',n:'روم 1',cap:5},{id:'g2',ic:'🔊',n:'روم 2',cap:5},{id:'g3',ic:'🔊',n:'روم 3',cap:5},{id:'chat',ic:'☕',n:'رغي',cap:5},{id:'study',ic:'📚',n:'مذاكرة',cap:5}];
const PUB='PUBLIC';
let CH=CH_PRIV;
/* فلتر بسيط للشتايم في القنوات العامة */
const BAD=new Set(['كس','كسم','كسمك','زب','زبي','شرموط','شرموطة','شرموطه','متناك','متناكة','منيوك','منيوكة','خول','عرص','معرص','قحبة','قحبه','طيز','نيك','نيكة','سكس','يلعن','وسخة','fuck','fucking','shit','bitch','dick','pussy','sex','porn','nude','nudes','ass','asshole','slut','whore']);
const norm=w=>w.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'').replace(/^(ال|يا)/,'').replace(/[أإآ]/g,'ا');
const clean=t=>code===PUB?String(t).split(/(\s+)/).map(w=>{ const n=norm(w); return n&&(BAD.has(n)||BAD.has(w.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')))?'*'.repeat(w.length):w; }).join(''):String(t);
const SIDE=new URLSearchParams(location.search).has('side')&&window.parent!==window;   /* الرومات على جنب في الصفحة الرئيسية */
if(SIDE) document.body.classList.add('hg-sidemode');
const tellParent=()=>{ if(SIDE) try{ parent.postMessage({type:'gw-voice',on:!!myCh},location.origin); }catch(e){} };
const MAXM=30, MAXPUB=80, CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let db, me, code=null, meta=null, members={}, subs=[], wasIn=false, loaded=false, chatKeys=[];
let myCh='', stream=null, micOn=true, deaf=false, actx=null;
const pcs={}, auds={}, pend={}, meters={}, localMute=new Set(store.get('hgMuted',[]));

const err=t=>{ $('err').textContent=t||''; };
function toast(t){ const el=$('toast'); el.textContent=t; el.classList.add('show'); clearTimeout(toast._h); toast._h=setTimeout(()=>el.classList.remove('show'),2600); }
const nameOf=id=>members[id]?clean(members[id].name):'حد';

const ready=(async()=>{
  try{
    const app=initializeApp(firebaseConfig); db=getDatabase(app); const auth=getAuth(app);
    await setPersistence(auth,browserLocalPersistence);   /* عشان صاحب السيرفر يفضل صاحبه لو قفل وفتح */
    me=(await signInAnonymously(auth)).user.uid; return true;
  }catch(e){ console.error(e); err('مقدرتش أتصل بالسيرفر 😕 اتأكد إن الموقع مفتوح من رابط https'); return false; }
})();

/* ===== السيرفرات بتاعتي (محفوظة على الجهاز) ===== */
function mineList(){ return store.get('myServers',[]); }
function remember(c,n){ if(c===PUB) return; const l=mineList().filter(x=>x.c!==c); l.unshift({c,n}); store.set('myServers',l.slice(0,6)); }
function forget(c){ store.set('myServers',mineList().filter(x=>x.c!==c)); }
function renderMine(){ const l=mineList(); $('mine').innerHTML=l.length?'<div class="or">سيرفراتك</div>'+l.map(x=>`<button class="btn alt sm" style="margin:3px" onclick="joinServer('${x.c}')">🎧 ${esc(x.n)}</button>`).join(''):''; }

/* ===== عمل سيرفر / دخول ===== */
function newCode(){ let s=''; for(let i=0;i<6;i++) s+=CODE_CH[Math.floor(Math.random()*CODE_CH.length)]; return s; }
window.createServer=async()=>{
  err(''); if(!PLAYER){ openPicker(); return; }
  const n=$('srvName').value.trim()||`سيرفر ${PLAYER.name}`;
  if(n.length<2){ err('اكتب اسم للسيرفر'); return; }
  if(!await ready) return;
  for(let t=0;t<5;t++){ const c=newCode(); const s=await get(ref(db,'servers/'+c)).catch(()=>null); if(s&&s.exists()) continue;
    try{ await set(ref(db,`servers/${c}/meta`),{owner:me,name:n.slice(0,24),created:serverTimestamp()}); await joinServer(c); return; }catch(e){ console.error(e); } }
  err('حصلت مشكلة... جرب تاني 🙏');
};
window.joinServer=async(cIn,peek)=>{
  err(''); const c=String(cIn||$('codeIn').value).trim().toUpperCase();
  if(!/^[A-Z0-9]{6}$/.test(c)){ err('الكود 6 حروف وأرقام بالإنجليزي'); return; }
  if(peek===true){ if(!await ready) return; enter(c,c===PUB?'🌍 الرومات العامة':'سيرفر'); return; }
  if(!PLAYER){ openPicker(); return; }
  if(c===PUB&&!store.get('hgPubOk',false)){
    if(!confirm('القنوات العامة فيها ناس متعرفهمش:\n• لازم يكون سنك 13 سنة أو أكتر.\n• ممنوع الشتيمة والكلام القليل الأدب.\n• متديش لحد اسمك الحقيقي أو رقمك أو عنوانك أو صورك.\n• لو حد ضايقك دوس على اسمه واكتمه عندي، أو اخرج على طول.\n\nموافق على القواعد دي؟')) return;
    store.set('hgPubOk',true); }
  if(!await ready) return;
  try{
    const s=await get(ref(db,'servers/'+c));
    if(c!==PUB&&(!s.exists()||!s.val().meta)){ forget(c); renderMine(); err('مفيش سيرفر بالكود ده 🤔'); return; }
    const v=s.val()||{};
    if(c===PUB&&Object.keys(v.members||{}).length>=MAXPUB&&!(v.members||{})[me]){ err('القنوات العامة مليانة دلوقتي 😅 جرب كمان شوية'); return; }
    if(v.ban&&v.ban[me]){ err('صاحب السيرفر ده حظرك 🚫'); return; }
    if(Object.keys(v.members||{}).length>=MAXM&&!(v.members||{})[me]){ err('السيرفر مليان 😅'); return; }
    const mr=ref(db,`servers/${c}/members/${me}`);
    await set(mr,{name:PLAYER.name,c:PLAYER.c,ch:'',mic:true,deaf:false,g:curGame||'',at:serverTimestamp()});
    onDisconnect(mr).remove();
    enter(c,c===PUB?'🌍 القنوات العامة':v.meta.name);
  }catch(e){ console.error(e); err('مقدرتش أدخل السيرفر... جرب تاني'); }
};
function enter(c,n){
  code=c; wasIn=false; loaded=false; chatKeys=[]; remember(c,n); CH=c===PUB?CH_PUB:CH_PRIV; lastSend=0;
  try{ history.replaceState(null,'','?s='+c); }catch(e){}
  $('home').style.display='none'; $('srv').style.display='block'; $('msgs').innerHTML=''; $('codeShow').textContent=c;
  if(PLAYER){ $('meAv').innerHTML=avatar(PLAYER.c); $('meName').textContent=PLAYER.name; }
  if(PLAY0){ const g=PLAY0; PLAY0=''; $('playHint').style.display='none'; setTimeout(()=>{ tab('play'); playGame(g); },0); }
  if(c===PUB){ meta={name:n,owner:''}; $('srvTitle').textContent=n; $('ownerBox').style.display='none'; }
  else subs.push(onValue(ref(db,`servers/${c}/meta`),s=>{ const v=s.val(); if(!v){ if(code) bye('صاحب السيرفر مسحه 🗑️',true); return; } meta=v; $('srvTitle').textContent=v.name; $('ownerBox').style.display=isOwner()?'block':'none'; render(); }));
  subs.push(onValue(ref(db,`servers/${c}/members`),s=>{
    const old=members; members=s.val()||{};
    if(members[me]) wasIn=true; else if(wasIn&&SIDE){ wasIn=false; } else if(wasIn){ const c=code; get(ref(db,`servers/${c}/ban/${me}`)).then(b=>{ if(b.exists()){ forget(c); renderMine(); err('صاحب السيرفر حظرك 🚫'); } }).catch(()=>{}); bye('صاحب السيرفر طلّعك 🚪'); return; }
    if(loaded){ for(const id in members) if(!old[id]&&id!==me) sysMsg(`👋 ${clean(members[id].name)} دخل`);
      for(const id in old) if(!members[id]&&id!==me) sysMsg(`🚶 ${clean(old[id].name)} خرج`);
      for(const id in members){ const a=old[id], b=members[id]; if(id!==me&&a&&b&&b.ch&&a.ch!==b.ch&&b.ch===myCh) sfx('ok'); } }
    loaded=true; render(); syncVoice();
  }));
  subs.push(onChildAdded(ref(db,`servers/${c}/sig/${me}`),onSig));
  subs.push(onChildAdded(ref(db,`servers/${c}/chat`),onChat));
  render();
  if(!SIDE){ sfx('win'); say(c===PUB?'أهلاً يا {n} في القنوات العامة 🌍 خليك محترم، ولو حد ضايقك اكتمه من على اسمه':'أهلاً يا {n} في السيرفر! 🎧 دوس على أي قناة صوت عشان تدخلها'); }
}
const isOwner=()=>meta&&meta.owner===me;
function cleanup(){
  subs.forEach(u=>{ try{ u(); }catch(e){} }); subs=[]; stopVoice(); curGame=''; $('gframe').src='about:blank'; $('gframe').style.display='none'; document.querySelector('.hg').classList.remove('playing','showch'); tab('chat'); code=null; meta=null; members={}; myCh='';
  $('srv').style.display='none'; $('home').style.display='block'; renderMine();
  try{ history.replaceState(null,'',location.pathname); }catch(e){}
}
function bye(t,del){ const c=code; cleanup(); if(del&&c){ forget(c); renderMine(); } err(t); say(t); }
window.leaveServer=async()=>{ if(!code) return; const c=code; cleanup(); try{ await remove(ref(db,`servers/${c}/members/${me}`)); }catch(e){} say('خرجت من السيرفر... ارجع في أي وقت يا {n} 👋'); };
window.deleteServer=async()=>{ if(!isOwner()) return; if(!confirm('متأكد إنك عايز تمسح السيرفر؟ كل اللي فيه هيخرجوا.')) return; const c=code; cleanup(); forget(c); renderMine(); try{ await remove(ref(db,'servers/'+c)); }catch(e){ console.error(e); } say('السيرفر اتمسح 🗑️'); };
window.shareServer=()=>{ const url=location.origin+location.pathname+'?s='+code, t=code===PUB?'تعالى نتكلم ونلعب في القنوات العامة على عالم الألعاب 🌍':`تعالى ندردش ونلعب في سيرفر "${meta?meta.name:''}" على عالم الألعاب 🎧`;
  if(navigator.share) navigator.share({title:'سيرفر الصحاب',text:t,url}).catch(()=>{}); else { navigator.clipboard&&navigator.clipboard.writeText(t+' '+url); toast('اتنسخ اللينك 📋 ابعته لصحابك'); } };

/* ===== رسم القنوات ===== */
function render(){
  if(!code) return;
  const by={}; CH.forEach(c=>by[c.id]=[]);
  for(const [id,m] of Object.entries(members)) if(m.ch&&by[m.ch]) by[m.ch].push([id,m]);
  let h='';
  for(const c of CH){ const l=by[c.id].sort((a,b)=>(a[1].at||0)-(b[1].at||0));
    h+=`<div class="hg-ch${myCh===c.id?' on':''}" onclick="joinChannel('${c.id}')"><span class="ic">${c.ic}</span><span class="nm">${c.n}</span><span class="hg-cap${l.length>=c.cap?' full':''}">${String(l.length).padStart(2,'0')}/${String(c.cap).padStart(2,'0')}</span></div>`;
    for(const [id,m] of l) h+=`<div class="hg-mem" onclick="memMenu(event,'${id}')"><span class="hg-av" data-av="${id}">${avatar(m.c)}</span><span class="nm">${esc(clean(m.name))}${meta&&meta.owner===id?' <span class="own">👑</span>':''}${m.g?`<span class="pl">🎮 بيلعب ${gameName(m.g)}</span>`:''}</span><span class="st">${localMute.has(id)?'🔕':''}${m.deaf?'🙉':''}${!m.mic||m.deaf?'🔇':''}</span></div>`;
  }
  const idle=Object.entries(members).filter(([,m])=>!m.ch);
  if(idle.length) h+=`<div class="hg-ch" style="cursor:default;color:#94a3b8;font-size:.85rem">👀 في السيرفر بس (${idle.length})</div>`+idle.map(([id,m])=>`<div class="hg-mem" onclick="memMenu(event,'${id}')" style="opacity:.7"><span class="hg-av">${avatar(m.c)}</span><span class="nm">${esc(clean(m.name))}${meta&&meta.owner===id?' 👑':''}${m.g?`<span class="pl">🎮 بيلعب ${gameName(m.g)}</span>`:''}</span></div>`).join('');
  $('chs').innerHTML=h; barUI();
}
function barUI(){
  const c=CH.find(x=>x.id===myCh);
  $('meSt').textContent=c?`🔊 متصل: ${c.n}`:''; $('hangB').style.display=c?'':'none';
  $('micB').textContent=micOn&&!deaf?'🎤':'🔇'; $('micB').classList.toggle('off',!micOn||deaf);
  $('deafB').classList.toggle('off',deaf);
}

/* ===== قايمة على اسم العضو ===== */
window.memMenu=(e,id)=>{
  e.stopPropagation(); closeMenu(); if(id===me) return;
  const d=document.createElement('div'); d.className='hg-menu'; d.id='hgMenu';
  const muted=localMute.has(id);
  d.innerHTML=`<div style="padding:4px 10px;color:#94a3b8">${esc(nameOf(id))}</div>
    <button onclick="muteLocal('${id}')">${muted?'🔈 رجّع صوته عندي':'🔕 اكتمه عندي'}</button>
    ${auds[id]?`<div style="padding:4px 10px">🔉 <input type="range" min="0" max="100" value="${Math.round((auds[id].volume??1)*100)}" oninput="setVol('${id}',this.value)"></div>`:''}
    ${isOwner()?`<button onclick="kick('${id}',false)">🚪 اطرده من السيرفر</button><button onclick="kick('${id}',true)" style="color:#f87171">🚫 احظره</button>`:''}`;
  document.body.appendChild(d);
  const x=Math.min(e.clientX,innerWidth-190), y=Math.min(e.clientY,innerHeight-d.offsetHeight-10); d.style.left=x+'px'; d.style.top=y+'px';
};
function closeMenu(){ const m=$('hgMenu'); if(m) m.remove(); }
document.addEventListener('click',e=>{ if(!e.target.closest('#hgMenu')) closeMenu(); });
window.muteLocal=id=>{ if(localMute.has(id)) localMute.delete(id); else localMute.add(id); store.set('hgMuted',[...localMute].slice(-50)); applyAudio(); closeMenu(); render(); };
window.setVol=(id,v)=>{ if(auds[id]) auds[id].volume=Math.max(0,Math.min(1,v/100)); };
window.kick=async(id,ban)=>{ if(!isOwner()) return; closeMenu(); const n=nameOf(id);
  try{ if(ban) await set(ref(db,`servers/${code}/ban/${id}`),true); await remove(ref(db,`servers/${code}/members/${id}`)); toast(ban?`🚫 ${n} اتحظر`:`🚪 ${n} اتطرد`); }catch(e){ console.error(e); } };

/* ===== تبويب العب: اللعبة جوه السيرفر والصوت شغال ===== */
let curTab='chat', curGame='', unread=0;
window.tab=t=>{ curTab=t; $('tabChat').classList.toggle('on',t==='chat'); $('tabPlay').classList.toggle('on',t==='play');
  $('paneChat').classList.toggle('on',t==='chat'); $('panePlay').classList.toggle('on',t==='play');
  $('gameTools').style.display=t==='play'&&curGame?'flex':'none';
  if(t==='chat'){ unread=0; $('unread').style.display='none'; const b=$('msgs'); b.scrollTop=b.scrollHeight; }
  if(t==='play'&&!curGame) renderGames(); };
function renderGames(){
  const names={action:'⚡ أكشن وسرعة',puzzle:'🧩 ألغاز وتفكير',brain:'🧠 ذاكرة وتركيز',words:'🔤 كلمات ومعلومات',board:'🎲 ألعاب الترابيزة'};
  let h=''; for(const [k,n] of Object.entries(names)){ const l=GAMES.filter(g=>GAME_CAT[g[0]]===k); if(!l.length) continue;
    h+=`<h4>${n}</h4><div class="hg-gl">`+l.map(([id,ic,nm])=>`<button onclick="playGame('${id}')"><span>${ic}</span>${nm}</button>`).join('')+'</div>'; }
  $('gameList').innerHTML=h; $('gameList').style.display='block'; $('gframe').style.display='none'; }
window.playGame=id=>{ const g=GAMES.find(x=>x[0]===id); if(!g) return; curGame=id;
  $('gframe').src=id+'.html?embed=1'; $('gframe').style.display='block'; $('gameList').style.display='none';
  $('gameName').textContent=g[1]+' '+g[2]; $('gameTools').style.display='flex'; document.querySelector('.hg').classList.add('playing'); sfx('click');
  if(code&&members[me]) update(ref(db,`servers/${code}/members/${me}`),{g:id}).catch(()=>{}); };
window.pickAnother=()=>{ curGame=''; $('gframe').src='about:blank'; $('gameTools').style.display='none'; document.querySelector('.hg').classList.remove('playing','showch'); renderGames();
  if(code&&members[me]) update(ref(db,`servers/${code}/members/${me}`),{g:''}).catch(()=>{}); };
window.fullGame=()=>{ const f=$('gframe'); (f.requestFullscreen||f.webkitRequestFullscreen||(()=>{})).call(f); };
const gameName=id=>{ const g=GAMES.find(x=>x[0]===id); return g?g[1]+' '+g[2]:''; };

/* ===== الدردشة ===== */
function sysMsg(t){ const d=document.createElement('div'); d.className='hg-msg sys'; d.textContent=t; addMsg(d); }
function addMsg(d){ const box=$('msgs'); const near=box.scrollHeight-box.scrollTop-box.clientHeight<80; box.appendChild(d); while(box.children.length>120) box.firstChild.remove(); if(near) box.scrollTop=box.scrollHeight; }
function onChat(s){
  const m=s.val(); if(!m) return; chatKeys.push(s.ref);
  const d=document.createElement('div'); d.className='hg-msg'+(m.from===me?' mine':'');
  d.innerHTML=`<span class="hg-av">${avatar(m.c)}</span><div class="bd"><b>${esc(clean(m.n||''))}</b>${esc(clean(m.t||''))}</div>`;
  if(!localMute.has(m.from)){ addMsg(d); if(loaded&&curTab!=='chat'&&m.from!==me){ unread++; $('unread').textContent=unread; $('unread').style.display=''; } }
  if(code===PUB&&m.ts&&Date.now()-m.ts>7200000){ remove(s.ref).catch(()=>{}); d.remove(); }
  if(isOwner()&&chatKeys.length>150){ const old=chatKeys.splice(0,chatKeys.length-100); old.forEach(r=>remove(r).catch(()=>{})); }
  if(loaded&&m.from!==me&&document.hidden) sfx('click');
}
let lastSend=0;
window.sendMsg=()=>{ const t=$('msgIn').value.trim().slice(0,200); if(!t||!code) return;
  if(Date.now()-lastSend<1500){ toast('براحة شوية 😅'); return; } lastSend=Date.now(); $('msgIn').value='';
  push(ref(db,`servers/${code}/chat`),{from:me,n:PLAYER.name,c:PLAYER.c,t,ts:serverTimestamp()}).catch(e=>{ console.error(e); toast('الرسالة متبعتتش 😕'); }); };

/* ===== القنوات والصوت ===== */
window.joinChannel=async id=>{
  if(!code||myCh===id) return; const c=CH.find(x=>x.id===id); if(!c) return;
  if(!members[me]){
    if(!PLAYER){ try{ PLAYER=JSON.parse(sessionStorage.getItem('player')||'null'); }catch(e){} }
    if(!PLAYER){ try{ (SIDE?parent.openPicker:openPicker)(); }catch(e){ openPicker(); } toast('اختار شخصيتك الأول 🐒'); return; }
    if(code===PUB&&!store.get('hgPubOk',false)){
      if(!confirm('الرومات العامة فيها ناس متعرفهمش:\n• لازم يكون سنك 13 سنة أو أكتر.\n• ممنوع الشتيمة والكلام القليل الأدب.\n• متديش لحد اسمك الحقيقي أو رقمك أو عنوانك أو صورك.\n• لو حد ضايقك دوس على اسمه واكتمه عندي، أو اخرج على طول.\n\nموافق على القواعد دي؟')) return;
      store.set('hgPubOk',true); }
    if(code===PUB&&Object.keys(members).length>=MAXPUB){ toast('الرومات مليانة دلوقتي 😅'); return; }
    const mr=ref(db,`servers/${code}/members/${me}`);
    try{ await set(mr,{name:PLAYER.name,c:PLAYER.c,ch:'',mic:true,deaf:false,g:'',at:serverTimestamp()}); onDisconnect(mr).remove(); }catch(e){ console.error(e); toast('مقدرتش أدخل 🙏'); return; }
    $('meAv').innerHTML=avatar(PLAYER.c); $('meName').textContent=PLAYER.name;
  }
  const n=Object.entries(members).filter(([k,m])=>m.ch===id&&k!==me).length;
  if(n>=c.cap){ toast('القناة دي مليانة 😅 جرب قناة تانية'); return; }
  if(!actx){ try{ actx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(actx&&actx.state==='suspended') actx.resume().catch(()=>{});
  if(!stream){ try{ stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); stream.getAudioTracks().forEach(t=>t.enabled=micOn&&!deaf); meter(me,stream); }
    catch(e){ stream=null; micOn=false; toast('المايك مش شغال 🎤 هتسمع بس، ولو عايز تتكلم اسمح للمتصفح بالمايك'); } }
  Object.keys(pcs).forEach(hang); await remove(ref(db,`servers/${code}/sig/${me}`)).catch(()=>{});
  myCh=id; sfx('ok'); tellParent();
  await update(ref(db,`servers/${code}/members/${me}`),{ch:id,mic:!!stream&&micOn,deaf,at:serverTimestamp()}).catch(e=>console.error(e));
  render(); syncVoice();
};
window.leaveChannel=async()=>{ if(!myCh) return; stopVoice(); sfx('click'); if(code){ if(SIDE) await remove(ref(db,`servers/${code}/members/${me}`)).catch(()=>{}); else await update(ref(db,`servers/${code}/members/${me}`),{ch:''}).catch(()=>{}); } render(); };
function stopVoice(){ Object.keys(pcs).forEach(hang); if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; } delete meters[me]; myCh=''; if(!micOn&&!deaf) micOn=true; tellParent(); }
window.toggleMic=()=>{ if(deaf){ toggleDeaf(); return; } if(myCh&&!stream){ toast('المتصفح مش سامح بالمايك 🎤'); return; }
  micOn=!micOn; if(stream) stream.getAudioTracks().forEach(t=>t.enabled=micOn); sfx('click'); pushState(); };
window.toggleDeaf=()=>{ deaf=!deaf; if(stream) stream.getAudioTracks().forEach(t=>t.enabled=micOn&&!deaf); applyAudio(); sfx('click'); pushState(); };
function pushState(){ barUI(); if(code&&members[me]) update(ref(db,`servers/${code}/members/${me}`),{mic:!!stream&&micOn&&!deaf,deaf}).catch(()=>{}); }
function applyAudio(){ for(const [id,a] of Object.entries(auds)) a.muted=deaf||localMute.has(id); }
function syncVoice(){
  if(!myCh){ Object.keys(pcs).forEach(hang); return; }
  for(const [id,m] of Object.entries(members)) if(id!==me&&m.ch===myCh&&!pcs[id]&&me<id) call(id);   /* الأصغر في الـ id هو اللي بيبدأ */
  for(const id of Object.keys(pcs)) if(!members[id]||members[id].ch!==myCh) hang(id);
}
const sig=(to,t,d)=>push(ref(db,`servers/${code}/sig/${to}`),{from:me,t,d:JSON.stringify(d)}).catch(()=>{});
function mk(id){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]});
  pcs[id]=pc; pend[id]=[];
  pc.ontrack=e=>{ let a=auds[id]; if(!a){ a=document.createElement('audio'); a.autoplay=true; a.playsInline=true; document.body.appendChild(a); auds[id]=a; }
    const st=e.streams[0]||new MediaStream([e.track]); a.srcObject=st; applyAudio(); a.play().catch(()=>{}); meter(id,st); };
  pc.onicecandidate=e=>{ if(e.candidate) sig(id,'c',e.candidate.toJSON()); };
  pc.onconnectionstatechange=()=>{ if(['failed','closed'].includes(pc.connectionState)) hang(id); };
  return pc;
}
async function call(id){
  const pc=mk(id);
  if(stream) stream.getTracks().forEach(t=>pc.addTrack(t,stream)); else pc.addTransceiver('audio',{direction:'recvonly'});
  try{ const o=await pc.createOffer(); await pc.setLocalDescription(o); sig(id,'o',pc.localDescription); }catch(e){ console.error(e); }
}
function flush(id){ const pc=pcs[id]; (pend[id]||[]).forEach(c=>pc.addIceCandidate(c).catch(()=>{})); pend[id]=[]; }
function hang(id){ if(pcs[id]){ try{ pcs[id].close(); }catch(e){} delete pcs[id]; } if(auds[id]){ auds[id].remove(); delete auds[id]; } delete meters[id]; }
async function onSig(s){
  const m=s.val(); remove(s.ref).catch(()=>{});
  if(!m||!myCh||!members[m.from]||members[m.from].ch!==myCh) return;
  let d; try{ d=JSON.parse(m.d); }catch(e){ return; }
  let pc=pcs[m.from];
  try{
    if(m.t==='o'){ if(pc) hang(m.from); pc=mk(m.from); await pc.setRemoteDescription(d);
      if(stream) stream.getTracks().forEach(t=>pc.addTrack(t,stream));
      const a=await pc.createAnswer(); await pc.setLocalDescription(a); sig(m.from,'a',pc.localDescription); flush(m.from); }
    else if(m.t==='a'&&pc){ await pc.setRemoteDescription(d); flush(m.from); }
    else if(m.t==='c'&&pc){ if(pc.remoteDescription) await pc.addIceCandidate(d); else pend[m.from].push(d); }
  }catch(e){ console.error(e); }
}

/* ===== مين بيتكلم دلوقتي (حلقة خضرا) ===== */
function meter(id,st){ if(!actx) return; try{ const src=actx.createMediaStreamSource(st), an=actx.createAnalyser(); an.fftSize=512; src.connect(an); meters[id]={an,buf:new Uint8Array(an.fftSize)}; }catch(e){} }
setInterval(()=>{
  if(!code) return;
  for(const el of document.querySelectorAll('[data-av]')){ const id=el.dataset.av, m=meters[id]; let talk=false;
    if(m&&!(id===me&&(!micOn||deaf))&&!(id!==me&&localMute.has(id))){ m.an.getByteTimeDomainData(m.buf); let s=0; for(const v of m.buf){ const x=(v-128)/128; s+=x*x; } talk=Math.sqrt(s/m.buf.length)>0.04; }
    el.classList.toggle('talk',talk); }
  $('meAv').classList.toggle('talk',!!(meters[me]&&micOn&&!deaf&&document.querySelector(`[data-av="${me}"].talk`)));
},150);

/* ===== لو داخل من لينك ===== */
const S0=new URLSearchParams(location.search).get('s');
if(SIDE){ (async()=>{ if(await ready) joinServer(PUB,true); })(); }
let PLAY0=new URLSearchParams(location.search).get('play')||''; if(!GAMES.some(g=>g[0]===PLAY0)) PLAY0='';
renderMine();
if(PLAY0){ const b=$('playHint'); if(b){ b.innerHTML=`🎮 هتلعب <b>${gameName(PLAY0)}</b> هنا والصوت شغال جنبك. ادخل سيرفر شلتك أو القنوات العامة 👇`; b.style.display='block'; } }
if(S0){ $('codeIn').value=S0.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6); say('صاحبك عازمك على السيرفر بتاعه! 🎧 اختار شخصيتك ودوس "ادخل السيرفر"'); }
else say('اعمل سيرفر لشلتك، وادخلوا قنوات الصوت واتكلموا وانتو بتلعبوا 🎧');
