/* ===== room.js: الأوض، واللعب ضد بعض، والصوت ===== */
import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, signInAnonymously, setPersistence, browserSessionPersistence } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getDatabase, ref, set, update, get, push, remove, onValue, onChildAdded, onDisconnect, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js';

/* الألعاب المتاحة في الأوض: first = اللي يخلص الأول، score = النقط الأول وبعدين الوقت */
const ROOM_GAMES={spy:'party',who:'party',truth:'party',letters:'letters',quiz:'score',words:'first',memory:'first',sudoku:'first',guess:'first',minesweeper:'first'};
const EXTRA_GAMES={letters:['🔠','اسم حيوان جماد'],spy:['🕵️','الجاسوس'],who:['👉','مين فينا'],truth:['🎭','صراحة ولا جرأة']};
const MIN_P={spy:3,who:3};
const isParty=g=>ROOM_GAMES[g]==='party';

/* ===== الألعاب الجماعية: الجاسوس، ومين فينا، وصراحة ولا جرأة ===== */
function order(){ return Object.keys(players).sort((a,b)=>(num(players[a].joined)-num(players[b].joined))||(a<b?-1:1)); }
function draws(seed){ const r=seeded(num(seed)||1); return [r(),r(),r()]; }
function voteOf(id){ const v=players[id]&&players[id].vote; return v&&v.round===meta.round&&typeof v.v==='string'?v.v:null; }
const nameOf=id=>players[id]?esc(players[id].name):'؟';
function partyUI(on){ $('partyBox').style.display=on?'block':'none'; if(!on) $('partyBox').innerHTML=''; }
function spyInfo(){ const ids=order(), [a,b]=draws(meta.seed); return {spy:ids[Math.floor(a*ids.length)], word:PARTY.spy[Math.floor(b*PARTY.spy.length)]}; }
function voteButtons(exclude){
  const mine=voteOf(me);
  return '<div class="vbtns">'+order().filter(id=>id!==exclude).map(id=>
    `<button class="opt${mine===id?' sel':''}" onclick="castVote('${id}')" ${mine?'disabled':''}>${avatar(players[id].c)} ${nameOf(id)}</button>`).join('')+'</div>';
}
function votedLine(){ const ids=order(), n=ids.filter(voteOf).length; return `<p class="stats">صوّت ${n} من ${ids.length}</p>`; }
function renderParty(){
  if(!meta||meta.state!=='playing'||!isParty(meta.game)) return;
  const box=$('partyBox'); let h='';
  if(meta.game==='spy'){
    const {spy,word}=spyInfo();
    h+= spy===me ? `<div class="pcard spy">🕵️ <b>انت الجاسوس!</b><br><small>محدش يعرف غيرك. اسمع أسئلتهم واعرف المكان، وحاول متتكشفش 😏</small></div>`
                 : `<div class="pcard">المكان: <b>${esc(word)}</b><br><small>واحد فيكم ميعرفش المكان ده. اسألوا بعض أسئلة عنه من غير ما تقولوه، واكشفوا الجاسوس 🔎</small></div>`;
    if(meta.phase!=='vote'){
      h+='<p class="stats">اتكلموا في المايك أو مع بعض، وكل واحد يسأل اللي بعده سؤال عن المكان.</p>';
      if(isHost()) h+='<button class="btn" onclick="toVote()">🗳️ يلا نصوّت</button>';
      else h+='<p class="stats">صاحب الأوضة 👑 هيفتح التصويت لما تخلصوا كلام.</p>';
    } else {
      h+='<h3>مين الجاسوس؟ 🕵️</h3>'+voteButtons(me)+votedLine();
    }
  } else if(meta.game==='who'){
    const [a]=draws(meta.seed), q=PARTY.who[Math.floor(a*PARTY.who.length)];
    h+=`<div class="pcard"><b>${esc(q)}</b></div><p class="stats">صوّت لواحد من صحابك 👇</p>`+voteButtons(me)+votedLine();
  } else if(meta.game==='truth'){
    const ids=order(), turnId=ids[(num(meta.round)-1)%ids.length], pickv=voteOf(turnId), [a,b]=draws(meta.seed);
    h+=`<div class="pcard">الدور على: ${avatar(players[turnId]?players[turnId].c:'')} <b>${nameOf(turnId)}</b>${turnId===me?' (انت) 🎯':''}</div>`;
    if(!pickv){
      if(turnId===me) h+='<div class="vbtns"><button class="btn" onclick="castVote(\'t\')">🗣️ صراحة</button><button class="btn alt" onclick="castVote(\'d\')">🔥 جرأة</button></div>';
      else h+='<p class="stats">مستنيين يختار: صراحة ولا جرأة... ⏳</p>';
    } else {
      const t=pickv==='t', txt=t?PARTY.truth[Math.floor(a*PARTY.truth.length)]:PARTY.dare[Math.floor(b*PARTY.dare.length)];
      h+=`<div class="pcard ${t?'':'spy'}">${t?'🗣️ صراحة':'🔥 جرأة'}<br><b>${esc(txt)}</b></div>`;
      if(isHost()) h+='<button class="btn" onclick="startGame()">⏭️ الدور اللي بعده</button>';
    }
  }
  box.innerHTML=h;
}
window.castVote=v=>{
  if(!code||!meta||meta.state!=='playing'||voteOf(me)) return;
  if(v!=='t'&&v!=='d'&&!players[v]) return;
  update(ref(db,`rooms/${code}/players/${me}`),{vote:{round:meta.round,v}}); sfx('ok');
};
window.toVote=()=>{ if(isHost()&&meta.game==='spy') update(ref(db,`rooms/${code}/meta`),{phase:'vote'}); };
function tally(){ const t={}; order().forEach(id=>{ const v=voteOf(id); if(v&&players[v]) t[v]=(t[v]||0)+1; }); return t; }
async function finalizeParty(){
  const upd={'meta/state':'results','meta/rank':order()};
  if(meta.game==='spy'){
    const {spy}=spyInfo(), t=tally(), max=Math.max(0,...Object.values(t)), top=Object.keys(t).filter(k=>t[k]===max);
    const caught=max>0&&top.length===1&&top[0]===spy;
    order().forEach(id=>{ if(caught&&id!==spy) upd[`players/${id}/pts`]=num(players[id].pts)+1; });
    if(!caught&&players[spy]) upd[`players/${spy}/pts`]=num(players[spy].pts)+3;
  }
  await update(ref(db,'rooms/'+code),upd);
}
function partyResults(){
  const box=$('rankList'); let h='';
  if(meta.game==='truth'){ toLobby(); return true; }
  const t=tally(), ids=order().sort((a,b)=>(t[b]||0)-(t[a]||0));
  if(meta.game==='spy'){
    const {spy,word}=spyInfo(), max=Math.max(0,...Object.values(t)), top=Object.keys(t).filter(k=>t[k]===max);
    const caught=max>0&&top.length===1&&top[0]===spy;
    h+=`<div class="pcard ${caught?'':'spy'}">${caught?'🎉 مسكتوا الجاسوس!':'🕵️ الجاسوس هرب!'}<br>الجاسوس كان: <b>${nameOf(spy)}</b> | المكان: <b>${esc(word)}</b></div>`;
    if(shownRes!==meta.round){ shownRes=meta.round; const meSpy=spy===me; const good=(caught&&!meSpy)||(!caught&&meSpy);
      say(good?'برافو يا {n}! 🕵️ كده انت تستاهل النقط':'اتضحك عليك يا {n} 😂 الجولة الجاية ركز أكتر'); sfx(good?'win':'lose'); }
  } else {
    const [a]=draws(meta.seed); h+=`<div class="pcard"><b>${esc(PARTY.who[Math.floor(a*PARTY.who.length)])}</b></div>`;
    if(shownRes!==meta.round){ shownRes=meta.round; say((t[me]||0)?`صحابك اختاروك ${t[me]} مرة يا {n} 😂`:'محدش اختارك المرة دي يا {n} 😇'); sfx('ok'); }
  }
  h+=ids.map((id,i)=>`<div class="lp">${i===0&&t[id]?'👑':''} ${avatar(players[id].c)}<span>${nameOf(id)}${id===me?' (انت)':''}</span><b>${t[id]||0} صوت</b></div>`).join('');
  box.innerHTML=h;
  $('hostNext').style.display=isHost()?'block':'none'; $('waitNext').style.display=isHost()?'none':'block';
  return true;
}   /* ألعاب الأوض بس، مش في قايمة الألعاب العادية */

/* ===== اسم، حيوان، جماد، نبات، بلد ===== */
const L_CATS=['اسم','حيوان','جماد','نبات','بلد'];
const L_LETTERS='ابتجحخدرزسشصعفقكلمنهوي';   /* من غير الحروف الصعبة زي ث وذ وظ */
const letterOf=seed=>L_LETTERS[Math.abs(seed|0)%L_LETTERS.length];
const norm=w=>String(w||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
function validFor(w,letter){
  const n=norm(w); if(n.length<2) return false;
  return n[0]===letter || (n.startsWith('ال') && n.length>3 && n[2]===letter);
}
/* النقط: الإجابة الصح اللي محدش كتبها غيرك = 10، ولو حد كتبها زيك = 5 */
function lettersScores(ps,rnd,letter){
  const out={}, count=L_CATS.map(()=>({}));
  const ans={};
  for(const [id,p] of Object.entries(ps)){
    const r=p && p.res && p.res.round===rnd ? p.res : null;
    ans[id]=L_CATS.map((_,i)=>{ const a=r && r.ans ? r.ans[i] : ''; return validFor(a,letter)?norm(a).replace(/^ال(?=.{2})/,''):null; });
    ans[id].forEach((a,i)=>{ if(a) count[i][a]=(count[i][a]||0)+1; });
  }
  for(const id of Object.keys(ans)) out[id]=ans[id].reduce((t,a,i)=>t+(a?(count[i][a]>1?5:10):0),0);
  return out;
}
let lettersOn=false, autoStop=null;
function lettersUI(on){
  lettersOn=on; $('lettersBox').style.display=on?'block':'none';
  if(!on){ clearInterval(autoStop); autoStop=null; }
}
function buildLetters(letter){
  $('letterShow').textContent=letter;
  $('lettersHint').textContent='اكتب كلمة بتبدأ بالحرف ده في كل خانة، وأول ما تخلص دوس ستوب ✋';
  $('lfields').innerHTML=L_CATS.map((c,i)=>`<label><span>${c}</span><input id="lf${i}" maxlength="20" autocomplete="off"></label>`).join('');
  $('stopBtn').disabled=false;
  const f=$('lf0'); if(f) f.focus();
}
function sendLetters(first){
  if(myRes || !code || !meta || meta.state!=='playing') return;
  const ans=L_CATS.map((_,i)=>{ const el=$('lf'+i); return el?el.value.trim().slice(0,20):''; });
  L_CATS.forEach((_,i)=>{ const el=$('lf'+i); if(el) el.disabled=true; });
  $('stopBtn').disabled=true; clearInterval(autoStop); autoStop=null;
  myRes={round:meta.round, ok:true, label:first?'قال ستوب ✋':'خلّص', ans, ms:Math.max(0,Math.round(now()-meta.startAt))};
  update(ref(db,`rooms/${code}/players/${me}`),{res:myRes});
  say(first?'ستوب! ✋ يلا نشوف مين كتب إيه يا {n}...':'الوقت خلص! ✋ استنى النتيجة يا {n}');
}
window.stopLetters=()=>{
  const filled=L_CATS.filter((_,i)=>{ const el=$('lf'+i); return el && el.value.trim(); }).length;
  if(filled<3){ say('لازم تملا 3 خانات على الأقل قبل ما تقول ستوب يا {n} 😏'); sfx('bad'); return; }
  sendLetters(true);
};
function someoneStopped(name){
  if(!lettersOn || myRes || autoStop) return;
  let left=5;
  $('lettersHint').textContent=`✋ ${name} قال ستوب! فاضلك ${left} ثواني`;
  autoStop=setInterval(()=>{
    left--;
    if(left<=0){ sendLetters(false); return; }
    $('lettersHint').textContent=`✋ ${name} قال ستوب! فاضلك ${left} ثواني`; sfx('click');
  },1000);
}
const LEVELS={1:'🟢 سهل',2:'🟡 متوسط',3:'🔴 صعب'};
const REACTS=['👏','😂','😱','🔥','😏','🍀','حظ سعيد 🍀','استنى عليا 😏','جامد! 👏','قربت 😱'];
const MAX=8, CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

let db=null, me=null, code=null, meta=null, players={}, offset=0, subs=[], joinedAt=0;
let round=0, myRes=null, cdTimer=null, shownRes=0, lastReact=0;
const announced=new Set();
const now=()=>Date.now()+offset;
const isHost=()=>!!meta && meta.host===me;
const show=id=>['home','lobby','stage','results'].forEach(s=>$(s).style.display=s===id?'block':'none');
const err=t=>{ $('err').textContent=t; if(t) sfx('bad'); };
const num=v=>(typeof v==='number' && isFinite(v))?v:0;   /* أي رقم جاي من السيرفر يتعرض كرقم بس */
function toast(t){ const el=$('toast'); el.textContent=t; el.classList.add('show'); clearTimeout(toast._h); toast._h=setTimeout(()=>el.classList.remove('show'),2500); }

/* ===== الاتصال بـ Firebase (دخول مؤقت بيتمسح لما الصفحة تتقفل) ===== */
const ready=(async()=>{
  try{
    const app=initializeApp(firebaseConfig);
    db=getDatabase(app);
    const auth=getAuth(app);
    await setPersistence(auth,browserSessionPersistence);
    me=(await signInAnonymously(auth)).user.uid;
    onValue(ref(db,'.info/serverTimeOffset'),s=>{ offset=s.val()||0; });
    return true;
  }catch(e){
    console.error(e);
    err('مقدرتش أتصل بالسيرفر 😕 اتأكد من ملف firebase-config.js وإن الموقع مفتوح من رابط https');
    return false;
  }
})();

const playerData=()=>({name:PLAYER.name, c:PLAYER.c, pts:0, voice:false, joined:serverTimestamp()});
function newCode(){ let s=''; for(let i=0;i<5;i++) s+=CODE_CH[Math.floor(Math.random()*CODE_CH.length)]; return s; }

/* ===== عمل أوضة / الدخول لأوضة ===== */
window.createRoom=async()=>{
  err(''); if(!PLAYER){ openPicker(); return; }
  if(!await ready) return;
  for(let tries=0;tries<5;tries++){
    const c=newCode(), r=ref(db,'rooms/'+c);
    const snap=await get(r).catch(()=>null);
    if(snap && snap.exists()) continue;
    try{
      await set(r,{meta:{host:me,state:'lobby',game:'quiz',lvl:2,round:0,created:serverTimestamp()},players:{[me]:playerData()}});
      onDisconnect(r).remove();   /* صاحب الأوضة يخرج = الأوضة تتمسح */
      enter(c); return;
    }catch(e){ console.error(e); }
  }
  err('حصلت مشكلة وأنا بعمل الأوضة... جرب تاني 🙏');
};
window.joinRoom=async(cIn)=>{
  err(''); const c=String(cIn||$('codeIn').value).trim().toUpperCase();
  if(!/^[A-Z0-9]{5}$/.test(c)){ err('الكود 5 حروف وأرقام بالإنجليزي'); return; }
  if(!PLAYER){ openPicker(); return; }
  if(!await ready) return;
  try{
    const s=await get(ref(db,'rooms/'+c));
    if(!s.exists()){ err('مفيش أوضة بالكود ده 🤔 اتأكد منه'); return; }
    const ps=s.val().players||{};
    if(Object.keys(ps).length>=MAX && !ps[me]){ err('الأوضة مليانة (8 لاعبين) 😅'); return; }
    const pr=ref(db,`rooms/${c}/players/${me}`);
    await set(pr,playerData());
    onDisconnect(pr).remove();
    enter(c);
  }catch(e){ console.error(e); err('مقدرتش أدخل الأوضة... جرب تاني'); }
};
function enter(c){
  code=c; joinedAt=now(); round=0; myRes=null; shownRes=0;
  try{ history.replaceState(null,'','?join='+c); }catch(e){}
  $('codeShow').textContent=c; $('roomBar').style.display='block'; show('lobby');
  subs.push(onValue(ref(db,`rooms/${c}/meta`),s=>{ const v=s.val(); if(!v){ closed(); return; } meta=v; onMeta(); }));
  subs.push(onValue(ref(db,`rooms/${c}/players`),s=>{
    players=s.val()||{}; renderPlayers(); announce(); renderLive(); syncVoice(); renderParty(); maybeFinalize();
  }));
  subs.push(onChildAdded(ref(db,`rooms/${c}/sig/${me}`),onSig));
  subs.push(onChildAdded(ref(db,`rooms/${c}/react`),onReact));
  sfx('win');
  say('أهلاً يا {n} في الأوضة! 🐒 ابعت الكود لصحابك واستنوا بعض');
}
function cleanup(){
  subs.forEach(u=>{ try{ u(); }catch(e){} }); subs=[];
  stopVoiceInner(true); clearInterval(cdTimer);
  code=null; meta=null; players={};
  $('roomBar').style.display='none'; $('frame').src='about:blank'; $('frame').style.display='none'; lettersUI(false); partyUI(false);
  try{ history.replaceState(null,'',location.pathname); }catch(e){}
}
function closed(){ if(!code) return; cleanup(); show('home'); err('الأوضة اتقفلت 🚪 صاحبها خرج'); say('الأوضة اتقفلت يا {n}... اعمل واحدة جديدة وبقى انت الريّس 👑'); }
window.leaveRoom=async()=>{
  if(!code) return;
  const c=code, host=isHost();
  cleanup(); show('home');
  try{ await remove(ref(db, host?`rooms/${c}`:`rooms/${c}/players/${me}`)); }catch(e){}
  say('خرجت من الأوضة... مستنيك ترجع يا {n} 👋');
};

/* ===== حالة الأوضة ===== */
function onMeta(){
  renderHost(); renderPlayers();
  if(meta.state==='playing' && meta.round!==round) startRound();
  else if(meta.state==='playing' && isParty(meta.game)) renderParty();
  else if(meta.state==='results') showResults();
  else if(meta.state==='lobby'){ clearInterval(cdTimer); $('frame').src='about:blank'; lettersUI(false); partyUI(false); show('lobby'); }
}
function renderHost(){
  if(!meta) return;
  const h=isHost(), lv=meta.lvl||2;
  $('gameGrid').innerHTML=Object.keys(ROOM_GAMES).map(g=>{
    const G=EXTRA_GAMES[g]?[g,...EXTRA_GAMES[g]]:GAMES.find(x=>x[0]===g);
    return `<button class="opt${meta.game===g?' sel':''}" ${h?`onclick="pickGame('${g}')"`:'disabled'}>${G[1]} ${G[2]}</button>`;
  }).join('');
  $('lvlGrid').innerHTML=Object.entries(LEVELS).map(([k,v])=>
    `<button class="opt${lv==k?' sel':''}" ${h?`onclick="pickLvl(${k})"`:'disabled'}>${v}</button>`).join('');
  $('startBtn').style.display=h?'inline-block':'none';
  $('waitHost').style.display=h?'none':'block';
}
function renderPlayers(){
  const arr=Object.entries(players).sort((a,b)=>num(b[1].pts)-num(a[1].pts));
  $('plist').innerHTML=arr.map(([id,p])=>
    `<div class="pchip${id===me?' me-chip':''}">${avatar(p.c)}<span>${esc(p.name)}${meta&&meta.host===id?' 👑':''}${p.voice===true?' 🎤':''}</span><b>${num(p.pts)} نقطة</b></div>`
  ).join('')+`<div class="stats" style="width:100%">${arr.length} من ${MAX} لاعبين</div>`;
}
window.pickGame=g=>{ if(isHost() && ROOM_GAMES[g]) update(ref(db,`rooms/${code}/meta`),{game:g}); };
window.pickLvl=l=>{ if(isHost() && LEVELS[l]) update(ref(db,`rooms/${code}/meta`),{lvl:+l}); };
window.toLobby=()=>{ if(isHost()) update(ref(db,`rooms/${code}/meta`),{state:'lobby'}); };
window.startGame=async()=>{
  if(!isHost()) return;
  if(Object.keys(players).length<2){ say('محتاجين لاعب تاني على الأقل يا {n}... ابعت الكود لصحابك 📤'); return; }
  const need=MIN_P[meta.game]||2;
  if(Object.keys(players).length<need){ say(`اللعبة دي محتاجة ${need} لاعبين على الأقل يا {n} 👥`); return; }
  await update(ref(db,`rooms/${code}/meta`),{
    state:'playing', seed:Math.floor(Math.random()*2147483646)+1,
    round:(meta.round||0)+1, startAt:Math.round(now()+(isParty(meta.game)?1000:4000)), rank:null, phase:'talk'
  });
};

/* ===== الجولة ===== */
function startRound(){
  round=meta.round; myRes=null; show('stage');
  $('frame').src='about:blank'; $('frame').style.display='none'; lettersUI(false); partyUI(false);
  $('endBtn').style.display=isHost()?'inline-block':'none';
  const g=Object.prototype.hasOwnProperty.call(ROOM_GAMES,meta.game)?meta.game:'quiz';
  const lv=[1,2,3].includes(meta.lvl)?meta.lvl:2;
  const extra = g==='quiz' ? `&cat=all&d=${lv}&n=10` : g==='sudoku' ? `&lvl=${[0,38,46,52][lv]}` : '';
  const url=`${g}.html?room=1&seed=${num(meta.seed)||1}${extra}`;
  clearInterval(cdTimer);
  const tick=()=>{
    const left=Math.ceil((meta.startAt-now())/1000);
    if(left>0){ $('cdBig').textContent=left; sfx('click'); }
    else {
      clearInterval(cdTimer); $('cdBig').textContent='يلا! 🚀'; sfx('ok');
      if(isParty(g)){ $('cdBig').textContent=''; partyUI(true); renderParty(); }
      else if(g==='letters'){ lettersUI(true); buildLetters(letterOf(meta.seed)); }
      else { $('frame').src=url; $('frame').style.display='block'; }
    }
  };
  tick(); cdTimer=setInterval(tick,1000);
  renderLive();
  say(pick(['ركز يا {n}! اللي يخلص الأول يكسب 🏁','يلا يا {n}! وريهم مين الشاطر 😏','3... 2... 1... متتلخبطش يا {n} 😂']));
}
function resOf(p){ return p && p.res && p.res.round===round ? p.res : null; }
function renderLive(){
  if(!meta || meta.state!=='playing') return;
  if(isParty(meta.game)){ $('live').innerHTML=''; return; }
  const arr=Object.entries(players).map(([id,p])=>[id,p,resOf(p)]);
  arr.sort((a,b)=>(a[2]?num(a[2].ms):1e12)-(b[2]?num(b[2].ms):1e12));
  $('live').innerHTML=arr.map(([id,p,r])=>
    `<div class="lp">${avatar(p.c)}<span>${esc(p.name)}${id===me?' (انت)':''}</span><b>${
      r ? (r.ok===true?'✅ '+esc(r.label)+' · '+fmt(Math.round(num(r.ms)/1000)):'❌ '+esc(r.label)) : '⏳ بيلعب...'
    }</b></div>`).join('');
}
function announce(){
  if(!meta || meta.state!=='playing') return;
  for(const [id,p] of Object.entries(players)){
    const r=resOf(p), k=id+'|'+round;
    if(r && !announced.has(k)){
      announced.add(k);
      if(id!==me){ toast(r.ok?`🏁 ${p.name} خلص!`:`💥 ${p.name} خسر الجولة`); sfx(r.ok?'ok':'bad'); }
      if(id!==me && meta.game==='letters') someoneStopped(p.name);
    }
  }
}
/* اللعبة اللي جوه الـ iframe بتبلّغ إنها خلصت */
window.addEventListener('message',e=>{
  if(e.source!==$('frame').contentWindow || e.origin!==location.origin) return;
  const m=e.data;
  if(!m || m.type!=='gw-finish' || myRes || !code || !meta || meta.state!=='playing') return;
  myRes={ round:meta.round, ok:m.score!=null, score:(typeof m.score==='number')?m.score:null,
          label:String(m.label||'').slice(0,40), ms:Math.max(0,Math.round(now()-meta.startAt)) };
  update(ref(db,`rooms/${code}/players/${me}`),{res:myRes});
  say(myRes.ok?'خلصت يا {n}! 🎉 استنى نشوف الباقيين...':'الجولة دي راحت عليك يا {n}... استنى الباقيين 😅');
});
function rankNow(){
  const type=ROOM_GAMES[meta.game]||'first';
  const ls=type==='letters'?lettersScores(players,round,letterOf(meta.seed)):null;
  const arr=Object.keys(players).map(id=>({id,r:resOf(players[id])}));
  arr.sort((a,b)=>{
    const ra=a.r, rb=b.r;
    if(!ra && !rb) return 0; if(!ra) return 1; if(!rb) return -1;
    if(ra.ok!==rb.ok) return ra.ok?-1:1;
    if(type==='score' && ra.score!==rb.score) return num(rb.score)-num(ra.score);
    if(ls && ls[a.id]!==ls[b.id]) return ls[b.id]-ls[a.id];
    return num(ra.ms)-num(rb.ms);
  });
  return arr.map(x=>x.id);
}
function maybeFinalize(){
  if(!isHost() || !meta || meta.state!=='playing') return;
  const ids=Object.keys(players);
  if(isParty(meta.game)){
    if(meta.game==='truth' || (meta.game==='spy'&&meta.phase!=='vote')) return;
    if(ids.length && ids.every(id=>voteOf(id))) finalize();
    return;
  }
  if(ids.length && ids.every(id=>resOf(players[id]))) finalize();
}
async function finalize(){
  if(!isHost() || !meta || meta.state!=='playing') return;
  if(isParty(meta.game)){ if(meta.game==='truth'){ toLobby(); return; } return finalizeParty(); }
  const rank=rankNow(), upd={'meta/state':'results','meta/rank':rank};
  const ls=meta.game==='letters'?lettersScores(players,round,letterOf(meta.seed)):null;
  rank.forEach((id,i)=>{ const r=resOf(players[id]); if(r && r.ok && (!ls||ls[id]>0)) upd[`players/${id}/pts`]=num(players[id].pts)+([3,2,1][i]||0); });
  await update(ref(db,'rooms/'+code),upd);
}
window.finalize=finalize;
function showResults(){
  show('results'); clearInterval(cdTimer); $('frame').src='about:blank'; $('frame').style.display='none'; lettersUI(false); partyUI(false);
  if(isParty(meta.game)){ partyResults(); return; }
  const rank=Array.isArray(meta.rank)?meta.rank:[];
  const isL=meta.game==='letters', letter=isL?letterOf(meta.seed):'';
  const ls=isL?lettersScores(players,meta.round,letter):null;
  const ansLine=r=>!isL||!r||!r.ans?'':'<span class="ans-line">'+L_CATS.map((c,i)=>{
      const a=String(r.ans[i]||'').slice(0,20); if(!a) return c+': -';
      return c+': '+(validFor(a,letter)?'<i>'+esc(a)+'</i>':'<s>'+esc(a)+'</s>');
    }).join(' · ')+'</span>';
  $('rankList').innerHTML=rank.map((id,i)=>{
    const p=players[id]; if(!p) return '';
    const r=(p.res && p.res.round===meta.round)?p.res:null;
    const medal=r&&r.ok&&(!isL||ls[id]>0)?(['🥇','🥈','🥉'][i]||'🎖️'):'😴';
    return `<div class="lp">${medal} ${avatar(p.c)}<span>${esc(p.name)}${id===me?' (انت)':''}${ansLine(r)}</span><b>${
      r?(isL?ls[id]+' نقطة':r.ok?esc(r.label)+' · '+fmt(Math.round(num(r.ms)/1000)):esc(r.label)):'مخلّصش'}</b></div>`;
  }).join('');
  $('hostNext').style.display=isHost()?'block':'none';
  $('waitNext').style.display=isHost()?'none':'block';
  if(shownRes!==meta.round){
    shownRes=meta.round;
    const pos=rank.indexOf(me), r=resOf(players[me]);
    if(pos===0 && r && r.ok){ say('🏆 كسبت الجولة يا {n}! برافو عليك... بس هما أكيد عايزين تار 😏'); sfx('win'); buzz('win'); mascotMove(null,'win'); }
    else if(pos>0 && pos<3 && r && r.ok){ say(`المركز ${pos+1} يا {n}! قربت... الجولة الجاية بتاعتك 💪`); sfx('draw'); }
    else { say(pick(MSG.lose)); sfx('lose'); mascotMove(null,'lose'); }
  }
}

/* ===== المشاركة والإيموجي ===== */
window.shareRoom=()=>{
  if(!code) return;
  const url=location.href.split(/[?#]/)[0]+'?join='+code;
  const text=`🎮 ${PLAYER?PLAYER.name:'صاحبك'} عازمك تلعب معاه في عالم الألعاب!\nكود الأوضة: ${code}`;
  if(navigator.share) navigator.share({text,url}).catch(()=>{});
  else window.open('https://wa.me/?text='+encodeURIComponent(text+'\n'+url),'_blank','noopener');
};
$('reacts').innerHTML=REACTS.map((r,i)=>`<button class="opt" onclick="react(${i})">${r}</button>`).join('');
window.react=i=>{
  if(!code || Date.now()-lastReact<1000) return;
  lastReact=Date.now();
  push(ref(db,`rooms/${code}/react`),{from:me,e:REACTS[i],ts:serverTimestamp()});
};
function onReact(s){
  const r=s.val();
  if(!r || typeof r.ts!=='number' || r.ts<joinedAt-2000 || !REACTS.includes(r.e)) return;
  const p=players[r.from];
  toast(`${p?p.name:'حد'}: ${r.e}`);
  if(r.from!==me) sfx('ok');
}

/* ===== الصوت (من جهاز لجهاز على طول) ===== */
const pcs={}, auds={}, pend={};
let stream=null, micOn=false, spkOn=true;
function voiceUI(){
  $('micBtn').textContent=!stream?'🎤 شغّل المايك':micOn?'🎙️ المايك شغال (دوس تكتمه)':'🔇 المايك مكتوم';
  $('stopV').style.display=stream?'inline-block':'none';
  $('spkBtn').textContent=spkOn?'🔈 صوت صحابك شغال':'🔇 صوت صحابك مكتوم';
}
window.toggleVoice=async()=>{
  if(!code) return;
  if(!stream){
    try{ stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); }
    catch(e){ say('مقدرتش أفتح المايك 🎤 اسمح للمتصفح يستخدمه وجرب تاني'); return; }
    micOn=true;
    await remove(ref(db,`rooms/${code}/sig/${me}`)).catch(()=>{});
    await update(ref(db,`rooms/${code}/players/${me}`),{voice:true});
    syncVoice();
  } else {
    micOn=!micOn; stream.getAudioTracks().forEach(t=>t.enabled=micOn);
  }
  voiceUI();
};
window.toggleSpk=()=>{ spkOn=!spkOn; Object.values(auds).forEach(a=>a.muted=!spkOn); voiceUI(); };
function stopVoiceInner(silent){
  Object.keys(pcs).forEach(hang);
  if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; }
  micOn=false;
  if(!silent && code) update(ref(db,`rooms/${code}/players/${me}`),{voice:false}).catch(()=>{});
  voiceUI();
}
window.stopVoice=()=>stopVoiceInner(false);
function syncVoice(){
  if(!stream) return;
  for(const [id,p] of Object.entries(players)){
    if(id!==me && p.voice && !pcs[id] && me<id) call(id);   /* الأصغر في الـ id هو اللي بيبدأ الاتصال */
  }
  for(const id of Object.keys(pcs)){ if(!players[id] || !players[id].voice) hang(id); }
}
function sig(to,t,d){ return push(ref(db,`rooms/${code}/sig/${to}`),{from:me,t,d:JSON.stringify(d)}); }
function mk(id){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  pcs[id]=pc; pend[id]=[];
  stream.getTracks().forEach(t=>pc.addTrack(t,stream));
  pc.ontrack=e=>{
    let a=auds[id];
    if(!a){ a=document.createElement('audio'); a.autoplay=true; a.playsInline=true; document.body.appendChild(a); auds[id]=a; }
    a.srcObject=e.streams[0]; a.muted=!spkOn; a.play().catch(()=>{});
  };
  pc.onicecandidate=e=>{ if(e.candidate) sig(id,'c',e.candidate.toJSON()); };
  pc.onconnectionstatechange=()=>{ if(['failed','closed'].includes(pc.connectionState)) hang(id); };
  return pc;
}
async function call(id){
  const pc=mk(id);
  const o=await pc.createOffer(); await pc.setLocalDescription(o);
  sig(id,'o',pc.localDescription);
}
function flush(id){ const pc=pcs[id]; (pend[id]||[]).forEach(c=>pc.addIceCandidate(c).catch(()=>{})); pend[id]=[]; }
function hang(id){
  if(pcs[id]){ try{ pcs[id].close(); }catch(e){} delete pcs[id]; }
  if(auds[id]){ auds[id].remove(); delete auds[id]; }
}
async function onSig(s){
  const m=s.val(); remove(s.ref).catch(()=>{});
  if(!m || !stream || !players[m.from]) return;
  let d; try{ d=JSON.parse(m.d); }catch(e){ return; }
  let pc=pcs[m.from];
  try{
    if(m.t==='o'){
      if(pc) hang(m.from);
      pc=mk(m.from);
      await pc.setRemoteDescription(d);
      const a=await pc.createAnswer(); await pc.setLocalDescription(a);
      sig(m.from,'a',pc.localDescription); flush(m.from);
    } else if(m.t==='a' && pc){
      await pc.setRemoteDescription(d); flush(m.from);
    } else if(m.t==='c' && pc){
      if(pc.remoteDescription) await pc.addIceCandidate(d); else pend[m.from].push(d);
    }
  }catch(e){ console.error(e); }
}

/* ===== لو داخل من لينك عزومة ===== */
const J=new URLSearchParams(location.search).get('join');
if(J){ $('codeIn').value=J.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5); say('صاحبك عازمك! 🎉 اختار شخصيتك ودوس "ادخل الأوضة"'); }
else say('اعمل أوضة وابعت الكود لصحابك... وأنا هبقى الحكم 🐒😏');
voiceUI();

document.addEventListener('keydown',e=>{
  if(!lettersOn || e.key!=='Enter' || !e.target.id || !e.target.id.startsWith('lf')) return;
  const i=+e.target.id.slice(2); const nx=$('lf'+(i+1)); if(nx) nx.focus(); else stopLetters();
});
