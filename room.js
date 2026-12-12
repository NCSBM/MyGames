/* ===== room.js: الأوض، واللعب ضد بعض، والصوت ===== */
import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, signInAnonymously, setPersistence, browserSessionPersistence } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getDatabase, ref, set, update, get, push, remove, onValue, onChildAdded, onDisconnect, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js';

/* الألعاب المتاحة في الأوض: first = اللي يخلص الأول، score = النقط الأول وبعدين الوقت */
const ROOM_GAMES={ludo:'party',basra:'party',cards:'party',fast:'party',draw:'party',ladder:'party',spy:'party',who:'party',truth:'party',judge:'party',letters:'letters',quiz:'score',words:'first',memory:'first',sudoku:'first',guess:'first',minesweeper:'first'};
const EXTRA_GAMES={ludo:['🎲','ليدو'],basra:['🂡','باصرة'],cards:['🃏','آخر كارت'],fast:['⚡','أسرع إجابة'],draw:['🎨','ارسم وخمّن'],ladder:['🐍','سلم وتعبان'],letters:['🔠','اسم حيوان جماد'],spy:['🕵️','الجاسوس'],who:['👉','مين فينا'],truth:['🎭','صراحة ولا جرأة'],judge:['🎰','كازينو الألعاب']};
const MIN_P={spy:3,who:3,judge:3};
const G0=(g=>Object.prototype.hasOwnProperty.call(ROOM_GAMES,g)?g:'quiz')(new URLSearchParams(location.search).get('g'));
const isParty=g=>ROOM_GAMES[g]==='party';

/* ===== الألعاب الجماعية: الجاسوس، ومين فينا، وصراحة ولا جرأة ===== */
function order(){ return Object.keys(players).sort((a,b)=>(num(players[a].joined)-num(players[b].joined))||(a<b?-1:1)); }
function draws(seed){ const r=seeded(num(seed)||1); return [r(),r(),r()]; }
function voteOf(id){ const v=players[id]&&players[id].vote; return v&&v.round===meta.round&&typeof v.v==='string'?v.v:null; }
function voteTs(id){ const v=players[id]&&players[id].vote; return v&&v.round===meta.round?num(v.ts):0; }
const nameOf=id=>players[id]?esc(players[id].name):'؟';
function partyUI(on){ $('partyBox').style.display=on?'block':'none'; if(!on){ $('partyBox').innerHTML=''; $('partyBox').dataset.j=''; clearInterval(pTick); pTick=null; drawState=null; } else if(!pTick) pTick=setInterval(partyTick,500); }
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
  if(isTurnGame(meta.game)){ renderTurnGames(box); return; }
  if(meta.game==='judge'){ renderJudge(box); return; }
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
  if(isTurnGame(meta.game)) turnPoints(upd);
  if(meta.game==='judge') judgeFinal(upd);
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
  if(meta.game==='judge') return judgeResults(box);
  if(isTurnGame(meta.game)){ turnResults(box); return true; }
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

/* ===== كازينو الألعاب: صاحب الأوضة هو الحكم، والباقيين متسابقين ===== */
const J_NAME='كازينو الألعاب';
const J_BAD=['عشان ضحكت على الحكم 😤','عشان قعدتك مش عاجباني 🪑','عشان لون التيشرت مستفز 👕','عشان جاوبت بسرعة زيادة عن اللزوم ⚡','عشان الحكم صاحي مضايق النهارده 😒','من غير سبب... الحكم قال كده 😎','عشان بصيت في الساعة ⌚','عشان اتنفست بصوت عالي 😮‍💨','عشان شكلك واثق زيادة 😏','عشان اعترضت 🙊','ضريبة الجرس 🔔','عشان بصيت على إجابة اللي جنبك 👀','عشان اسمك طويل 📏','عشان الحكم جعان 🍕','قرار نهائي ومفيش اعتراض 🔨'];
const J_GOOD=['عشان ابتسامتك حلوة 😁','عشان الحكم بيحبك النهارده ❤️','تشجيع للروح الرياضية 🤝','عشان جبتلي شاي ☕ (في خيالي)','عشان صبرت على الظلم 😇','بونص الكاريزما ✨','عشان سلّمت على الحكم بأدب 🙏','عشان أول مرة تسكت 😂','تعويض عن الظلم اللي فات 💸','عشان الحكم مزاجه رايق 🎵','بونص الحظ 🍀'];
const J_SND={g:'sfx/right.mp3',b:'sfx/wrong.mp3'}, jAud={};
function jPlay(t){ if(!SOUND.on) return; try{ const a=jAud[t]=jAud[t]||new Audio(J_SND[t]); a.currentTime=0; a.volume=.85; const p=a.play(); if(p&&p.catch) p.catch(()=>sfx(t==='g'?'win':'lose')); }catch(e){ sfx(t==='g'?'win':'lose'); } }
window.jSnd=()=>{ SOUND.on=!SOUND.on; store.set('sound',SOUND.on); document.querySelectorAll('.snd,#jSndB').forEach(b=>b.textContent=SOUND.on?'🔊':'🔇'); if(SOUND.on) jPlay('g'); };
let jTurnSeen='', jAutoK='', jProgK='', jAT=5; try{ jAT=[5,10,15,20,30].includes(+localStorage.getItem('gw-jat'))?+localStorage.getItem('gw-jat'):5; }catch(e){}
function jBell(){ if(!SOUND.on) return; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const t=actx.currentTime+.01; [1568,2093,1568,2093].forEach((f,i)=>tone(f,.12,'triangle',.14,t+i*.09)); }catch(e){ sfx('click'); } }
let jBank=null, jAnnSeen='', jBuzzN=0, jQnSeen=-1, jCur=null;
/* مقارنة الإجابة بالإجابة الصح: من غير تشكيل، وأ/إ/آ=ا، ة=ه، ى=ي، ومن غير مسافات وعلامات */
const jNorm=s=>String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}]+/gu,'');
function jMatch(a,r){ const x=jNorm(a), y=jNorm(r); if(!x||!y) return false; return x===y||(x.length>=3&&(y.includes(x)||x.includes(y))); }
const jParse=(s,d)=>{ try{ const v=JSON.parse(s); return v&&typeof v==='object'?v:d; }catch(e){ return d; } };
const jKey=()=>num(meta.round)*1000+num(meta.qn);
const jContestants=()=>order().filter(id=>id!==meta.host);
function jScores(){ const s=jParse(meta.sc,{}), o={}; jContestants().forEach(id=>o[id]=num(s[id])); return o; }
function jQ(){ const q=jParse(meta.q,null); if(!q||typeof q.t!=='string') return null;
  return {t:q.t.slice(0,300), o:Array.isArray(q.o)?q.o.filter(x=>typeof x==='string').slice(0,4):[], v:1, n:num(q.n), d:q.d===1, s:typeof q.s==='string'?q.s.slice(0,30):'', g:J_RACE[q.g]?q.g:'', gs:num(q.gs), r:typeof q.r==='string'?q.r.slice(0,120):'', pk:typeof q.pk==='string'?q.pk.slice(0,60):'', x:Array.isArray(q.x)?q.x.filter(v=>typeof v==='string').slice(0,8):[]}; }
const jQs=(q,extra)=>JSON.stringify(Object.assign({t:q.t,o:q.o,v:q.v,n:q.n,s:q.s,g:q.g||undefined,gs:q.gs||undefined,r:q.r||undefined,pk:q.pk||undefined,x:q.x&&q.x.length?q.x:undefined},extra||{}));
/* الإجابة اللي هتتكشف للكل لما السؤال يخلص (الحكم بس اللي عنده) */
function jReveal(q){ const k=jCur&&jCur.n===q.n?jCur:null; return k&&k.rev?String(k.rev).slice(0,120):''; }
const jOut=()=>String(meta.out||'').split(',').filter(Boolean);
function jBuzzOf(id){ const v=players[id]&&players[id].vote; return v&&v.round===jKey()&&typeof v.v==='string'?v:null; }
function jBuzzers(){ return jContestants().filter(jBuzzOf).sort((a,b)=>num(jBuzzOf(a).ts)-num(jBuzzOf(b).ts)); }
function jTurn(){ const q=jQ(); if(!q||q.d||q.g) return null; const out=jOut(); return jBuzzers().find(id=>!out.includes(id))||null; }
function jAnswer(id){ const b=jBuzzOf(id); return b&&b.v.startsWith('a:')?b.v.slice(2):''; }
const J_RACE={schulte:'🔢 رتّب الأرقام',math:'➕ حساب سريع',odd:'🔍 لاقي المختلف',stroop:'🎨 لون الكلمة',memo:'🧠 ذاكرة سريعة',reflex:'⚡ أسرع إيد',type:'⌨️ اكتب بسرعة',guess:'🎯 خمّن الرقم',words:'🔤 كلمة السر'};
function jRaceProg(id){ const l=players[id]&&players[id].lad; return l&&l.round===jKey()?{n:num(l.rc),p:num(l.pos)}:null; }
function jRaceList(q,live){
  const fin=jRaceDone(), ids=jContestants().slice().sort((a,b)=>{ const fa=fin.indexOf(a), fb=fin.indexOf(b); if(fa>=0||fb>=0) return (fa<0?99:fa)-(fb<0?99:fb); return ((jRaceProg(b)||{}).p||0)-((jRaceProg(a)||{}).p||0); });
  if(!ids.length) return '';
  return '<div class="jrace">'+ids.map(id=>{ const fi=fin.indexOf(id), v=(jBuzzOf(id)||{}).v||'', pr=jRaceProg(id);
    const st=fi>=0?`${fi===0?'🥇 خلّص الأول':'🏁 خلّص رقم '+(fi+1)} ${esc(v.slice(2))}`:jRaceLost(id)?'💥 خسر':pr?`🎮 بيلعب <b dir="ltr">${pr.n}</b>`:'🎮 لسه بيلعب';
    return `<div class="jr${fi>=0?' fin':''}">${avatar(players[id].c)}<b>${esc(nameOf(id))}</b><span>${st}</span>${fi<0&&pr?`<i><em style="width:${pr.p}%"></em></i>`:''}${live?`<button class="opt" onclick="jRaceWin('${id}')">🏆 اديله النقطة</button>`:''}</div>`; }).join('')+'</div>';
}
window.jRaceWin=id=>{ const q=jQ(); if(!isHost()||!q||!q.g||q.d||!players[id]) return; jAwarded=jKey();
  jScore(id,q.v,'g',`🏁 الحكم ادّى نقطة السباق لـ ${players[id].name}! ${sign(q.v)}`,{q:JSON.stringify({t:q.t,o:[],v:q.v,n:q.n,s:q.s,g:q.g,gs:q.gs,d:1})}); };
function jRaceDone(){ return jBuzzers().filter(id=>jBuzzOf(id).v.startsWith('f:')); }
function jRaceLost(id){ const b=jBuzzOf(id); return !!b&&b.v==='x'; }
let jFrameKey='', jAwarded='';
/* السباق بيفتح صفحة اللعبة الأصلية نفسها (مكتوبة مرة واحدة) بهدف قصير */
const RACE_PAGES={schulte:['schulte',1],math:['math',12],odd:['emojiodd',8],stroop:['stroop',15],memo:['memory',0],reflex:['reaction',5],type:['typing',12]};
function jRaceUrl(q){ const sd=q.gs||1; if(q.g==='guess'||q.g==='words') return `${q.g}.html?room=1&seed=${sd}`;
  const [pg,goal]=RACE_PAGES[q.g]||RACE_PAGES.schulte; return `${pg}.html?room=1&seed=${sd}`+(goal?`&race=${goal}`:''); }
let jPrev={}, jLastTurn='';
const jTarget=()=>[5,10,15,20,30].includes(meta.tg)?meta.tg:10;
function jCards(){ const c=jParse(meta.cd,{}), o={}; for(const id in c) if(Array.isArray(c[id])) o[id]=[num(c[id][0])%2,Math.min(9,num(c[id][1]))]; return o; }
function jTick(){ const el=$('jT'); if(!el||!meta) return; const end=num(meta.tm), left=Math.max(0,Math.ceil((end-now())/1000)), tot=Math.max(1,num(meta.tl)||5);
  el.textContent=left; $('jTimer').classList.toggle('low',left>0&&left<=3); $('jBar').style.width=(end>now()?Math.min(100,(end-now())/(tot*1000)*100):0)+'%';
  const over=!!end&&left===0&&now()-end<120000&&!!jTurn(), to=$('jTO'); if(to) to.style.display=over?'':'none';
  $('jTimer').classList.toggle('over',over);
  if(left>0&&left<=3&&jTickSeen!==left+'|'+end){ jTickSeen=left+'|'+end; sfx('click'); } if(left===0&&end&&jTickSeen!=='0|'+end&&now()-end<1500){ jTickSeen='0|'+end; sfx('bad'); } }
let jTickSeen='';
window.jSetTarget=v=>{ if(isHost()&&jOk()&&[5,10,15,20,30].includes(+v)) jSet({tg:+v, ann:jStamp('n','',`🎯 الهدف بقى ${+v} نقطة`)}); };
window.jTimer=n=>{ if(!isHost()||!jOk()) return; jSet(n?{tm:Math.round(now()+n*1000),tl:n}:{tm:0,tl:0}); };
window.jCard=(id,t)=>{ if(!isHost()||!jOk()||!players[id]) return;
  const c=jCards(), cd=c[id]||[0,0], nm=players[id].name; let red=t==='r', txt;
  if(t==='y'){ cd[0]++; if(cd[0]>=2){ cd[0]=0; red=true; txt=`🟨🟨 كارتين أصفر لـ ${nm} = 🟥 أحمر! -3`; } else txt=`🟨 إنذار لـ ${nm}! ${pick(J_BAD)}`; }
  if(red){ cd[1]++; if(!txt) txt=`🟥 كارت أحمر لـ ${nm}! -3 ${pick(J_BAD)}`; }
  c[id]=cd; const extra={cd:JSON.stringify(c).slice(0,800)};
  if(red) jScore(id,-3,'b',txt,extra); else jSet(Object.assign(extra,{ann:jStamp('b',id,txt)})); };
document.addEventListener('keydown',e=>{ if(!jOk()||!isHost()||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if(e.target.tagName==='BUTTON'&&(e.key==='Enter'||e.code==='Space')) e.preventDefault();
  const t=jTurn();
  if(e.code==='Space'){ e.preventDefault(); jReopen(); }
  else if(e.key.toLowerCase()==='y'&&t) jCard(t,'y');
  else if(e.key.toLowerCase()==='r'&&t) jCard(t,'r');
  else if(e.key==='Enter'&&t) jRight();
  else if(e.key==='Backspace'&&t){ e.preventDefault(); jWrong(); } });
function jAnnParse(){ const a=String(meta.ann||''), p=a.split('|'); return p.length>=4?{k:a,type:p[1],id:p[2],text:p.slice(3).join('|')}:null; }

function renderJudge(box){
  const judge=isHost(), key=num(meta.round)+(judge?'j':'c');
  if(box.dataset.j!==key){
    box.dataset.j=key; jBank=null;
    box.innerHTML=`<div class="jgrid${judge?' is-judge':''}"><div class="jmain"><div id="jBz"></div><div id="jAnn"></div><div id="jRole"></div><div class="jtop"><span class="jpill" id="jRound"></span><span class="jpill" id="jTarget"></span><span class="jpill jtimer" id="jTimer">⏱️ <b id="jT">0</b><i><em id="jBar"></em></i></span><span id="jTools"></span>${judge?'<button type="button" class="jpill jto" id="jTO" style="display:none" onclick="jWrong()">⏰ الوقت خلص! اعتبرها غلط</button>':'<span class="jpill jto" id="jTO" style="display:none">⏰ الوقت خلص!</span>'}<button type="button" class="jpill jsndb" id="jSndB" onclick="jSnd()" title="الصوت">${SOUND.on?'🔊':'🔇'}</button></div><div id="jQ"></div><div id="jMe"></div>`+
      (judge?`<div id="jCtl"></div><div id="jBoard" class="jboard"></div></div><aside class="jside"><div class="jcompose"><h3>📝 السؤال الجاي <small class="stats">(انت بس اللي شايفه)</small></h3>
        <div class="jsegs" id="jSegs"></div>
        <p class="stats" id="jHow"></p>
        <div class="vbtns"><button class="btn alt" onclick="jChange()">🎲 غيّر التحدي</button></div>
        <div class="vbtns"><button class="btn" onclick="jAsk()">📢 اسأل</button></div>
        <textarea id="jText" maxlength="250" rows="3" placeholder="اكتب سؤالك هنا أو هات واحد من البنك..."></textarea>
        <div id="jKeyAns" class="stats"></div>
        <label class="jline" id="jOptsL" style="display:none"><input type="checkbox" id="jOpts" checked> وريهم الاختيارات</label>
        <input type="hidden" id="jVal" value="1"></div></aside></div>`
      :`<iframe id="jFrame" class="jframe" title="السباق" style="display:none"></iframe><div id="jAnsBox" class="jline" style="display:none"><input id="jAns" maxlength="38" autocomplete="off" placeholder="اكتب إجابتك (أو قولها في المايك 🎤)"><button class="btn" onclick="jSend()">ارسل</button></div><div id="jBoard" class="jboard"></div></div></div>`)+'<div class="jmini" id="jMini"></div>';
    if(judge) jSegsUI();
    if(judge){ const t=$('jText'); t.addEventListener('input',()=>{ if(jBank&&t.value.trim()!==jBank.t){ jBank=null; $('jKeyAns').textContent=''; $('jOptsL').style.display='none'; } }); }
  }
  const q=jQ(), sc=jScores(), turn=jTurn(), out=jOut(), buzz=jBuzzers(), ann=jAnnParse();
  if(judge&&q&&(!jCur||jCur.n!==q.n)){ try{ const c=JSON.parse(localStorage.getItem('gw-jcur')||'null'); if(c&&c.c===code&&c.r===num(meta.round)&&c.n===q.n) jCur={n:c.n,right:String(c.right||''),chk:!!c.chk,rev:String(c.rev||'')}; }catch(e){} }
  /* الإعلانات والأصوات */
  if(ann && ann.k!==jAnnSeen){
    const first=!jAnnSeen; jAnnSeen=ann.k;
    if(!first){ if(ann.type==='g'||ann.type==='b') jPlay(ann.type); else sfx('ok');
      if(ann.id===me) say(ann.type==='b'?pick(['الحكم ظالمك يا {n} 😂 استحمل','ده ظلم بيّن يا {n}! بس الحكم ليه الكلمة 🔨']):ann.type==='g'?'الحكم بيحبك النهارده يا {n} 😁':'ركز يا {n}! 👀'); }
  }
  if(buzz.length>jBuzzN && jQnSeen===num(meta.qn)) sfx('click');
  if(turn&&q&&!q.d&&jTurnSeen!==turn+'|'+jKey()){ jTurnSeen=turn+'|'+jKey(); jBell(); say(turn===me?'انت ضربت الجرس يا {n}! 🔔 جاوب بسرعة':`🔔 ${players[turn]?players[turn].name:''} ضرب الجرس!`); }
  $('jBz').innerHTML=turn&&q&&!q.d?`<div class="jbz">🔔 <b>${turn===me?'انت':esc(nameOf(turn))}</b> ${turn===me?'ضربت':'ضرب'} الجرس!</div>`:'';
  jBuzzN=buzz.length; if(jQnSeen!==num(meta.qn)){ jQnSeen=num(meta.qn); if(q) sfx('ok'); }
  $('jAnn').innerHTML=ann?`<div class="jann ${ann.type==='g'?'good':ann.type==='b'?'bad':''}">${esc(ann.text)}</div>`:'';
  $('jRole').innerHTML=judge?`<div class="pcard">⚖️ <b>انت الحكم!</b><br><small>اسأل، واحكم، وادّي وخد نقط براحتك... وممكن تظلم بهزار 😈</small></div>`
    :`<p class="stats">⚖️ الحكم: ${avatar(players[meta.host]?players[meta.host].c:'')} <b>${nameOf(meta.host)}</b> | كلامه نهائي 🔨</p>`;
  const tg=jTarget(), cds=jCards();
  $('jRound').innerHTML=`السؤال <b>${q?q.n||1:0}</b>`;
  $('jTarget').innerHTML=judge?`الهدف <select onchange="jSetTarget(this.value)">${[5,10,15,20,30].map(n=>`<option${n===tg?' selected':''}>${n}</option>`).join('')}</select>`:`الهدف <b>${tg}</b> نقطة`;
  if(judge) $('jTools').innerHTML=`<div class="vbtns jtimebtns"><span class="stats">⏱️ المؤقت:</span>${[5,10,15,20,30].map(n=>`<button class="opt" onclick="jTimer(${n})">${n} ث</button>`).join('')}<button class="opt" onclick="jTimer(0)">⏹️</button><label class="stats">⏱️ وقت الإجابة بعد الجرس <select onchange="jSetAT(this.value)">${[5,10,15,20,30].map(n=>`<option value="${n}"${n===jAT?' selected':''}>${n} ث</option>`).join('')}</select></label></div>`;
  if(judge&&turn&&turn!==jLastTurn&&q&&!q.d){ jLastTurn=turn; jTimer(jAT); } else if(!turn) jLastTurn='';
  const rows=jContestants(), mx=rows.length?Math.max(...rows.map(id=>sc[id])):0, lead=rows.filter(id=>sc[id]===mx);
  $('jBoard').innerHTML=rows.length?rows.map(id=>{
    const bi=q&&!q.d?buzz.indexOf(id):-1, rd=q&&q.g?jRaceDone().indexOf(id):-1, st=q&&q.g&&!q.d?(rd>=0?'🏁 خلّص '+(rd+1):jRaceLost(id)?'💥 خسر':'🎮 بيلعب'):id===turn?'🎤 الدور عليه':q&&!q.d&&out.includes(id)?'❌':bi>=0?'🔔 '+(bi+1):'';
    const cd=cds[id]||[0,0], bump=jPrev[id]!==undefined&&jPrev[id]!==sc[id];
    return `<div class="jsc${id===turn?' jturn':''}${id===me?' jme':''}">${lead.length===1&&rows.length>1&&id===lead[0]?'<span class="jcrown">👑</span>':''}<div class="jsc-av">${avatar(players[id].c)}</div><div class="jsc-n${sc[id]<0?' neg':''}${bump?' bump':''}" dir="ltr">${sc[id]}</div><div class="jminis">${'<i class="y"></i>'.repeat(cd[0])}${'<i class="r"></i>'.repeat(Math.min(cd[1],5))}</div><div class="jsc-nm">${nameOf(id)}${id===me?' (انت)':''}</div><small class="jsc-st">${st||'&nbsp;'}</small>${judge?
      `<span class="jadj"><button onclick="jAdj('${id}',-1)" class="mn">-1</button><button onclick="jAdj('${id}',1)">+1</button><button onclick="jAdj('${id}',2)">+2</button><button title="إنذار" onclick="jCard('${id}','y')" class="cy">🟨</button><button title="طرد" onclick="jCard('${id}','r')" class="cr">🟥</button><button title="اظلمه" onclick="jUnfair('${id}')">😈</button><button title="اكرمه" onclick="jGift('${id}')">🎁</button></span>`:''}</div>`;
  }).join(''):'<p class="stats">مفيش متسابقين لسه... ابعت الكود لصحابك 📤</p>';
  /* لوحة النقط الصغيرة تحت على اليمين: ظاهرة للكل طول الوقت */
  $('jMini').innerHTML=rows.map(id=>{ const bi=q&&!q.d?buzz.indexOf(id):-1, b=id===turn?'🎤':bi>=0?'🔔':'';
    return `<div class="jm${id===turn?' t':''}${id===me?' me':''}">${b?`<i>${b}</i>`:''}<div class="jm-av">${avatar(players[id].c)}</div><b class="${sc[id]<0?'neg':''}" dir="ltr">${sc[id]}</b></div>`; }).join('');
  rows.forEach(id=>jPrev[id]=sc[id]); jTick(); renderPlayers();
  /* السؤال */
  if(!q) $('jQ').innerHTML=`<div class="pcard">⏳ ${judge?'اكتب أول سؤال تحت وادوس "اسأل" 👇':'الحكم بيجهّز السؤال...'}</div>`;
  else $('jQ').innerHTML=`<div class="pcard${q.d?' spy':''}"><small>${q.s?esc(q.s):'سؤال'}${q.d?' | خلص ✅':''}</small><br><b>${esc(q.t)}</b>${q.o.length?'<div class="jopts'+(jCanPick(q,turn)?' can':'')+'">'+q.o.map((o,i)=>jCanPick(q,turn)?`<button type="button" onclick="jPickOpt(${i})">${'أبجد'[i]}) ${esc(o)}</button>`:`<span class="${q.d&&(q.r===o||q.pk===o)?'ok':q.x.includes(o)?'bad':!judge&&jAnswer(me)===o?'sel':''}">${'أبجد'[i]}) ${esc(o)}</span>`).join('')+'</div>':''}${q.d&&q.r?`<div class="jrev">🔑 الإجابة: <b>${esc(q.r)}</b></div>`:''}</div>`;
  if(judge&&jOk()){ const ak=num(meta.round)+'|'+(q?q.n:0)+'|'+(q&&q.d?1:0); if((!q||q.d)&&jAutoK!==ak){ jAutoK=ak; const t=$('jText'); if(t&&!t.value.trim()){ const ks=Object.keys(CZ()).filter(k=>k!=='race'&&k!==jSeg); if(ks.length){ jSeg=ks[Math.floor(Math.random()*ks.length)]; jSegsUI(); jFromBank(); } } } }
  if(judge){
    let h='';
    if(q&&q.g&&!q.d){
      const fin=jRaceDone(), k=jKey();
      if(fin.length&&jAwarded!==k){ jAwarded=k; const w=fin[0]; jScore(w,q.v,'g',`🏁 ${players[w].name} خلّص ${J_RACE[q.g]} الأول! ${sign(q.v)}`,{q:JSON.stringify({t:q.t,o:[],v:q.v,n:q.n,s:q.s,g:q.g,gs:q.gs,d:1})}); }
      const lost=jContestants().filter(jRaceLost).length, all=jContestants().length;
      h+=`<p class="stats">🏁 المتسابقين بيلعبوا ${J_RACE[q.g]} دلوقتي... أول واحد يخلّص ياخد نقطة أوتوماتيك</p>`+jRaceList(q,true)+(all&&lost===all?'<p class="stats">💥 كلهم خسروا! اقفل السؤال أو ادّي نقط براحتك</p>':'');
      h+='<div class="vbtns"><button class="opt" onclick="jClose()">🙈 اقفل السباق</button></div>';
    } else if(q&&q.g&&q.d){ h+=`<p class="stats">🏁 نتيجة سباق ${J_RACE[q.g]||''}:</p>`+jRaceList(q,false);
    } else if(q&&!q.d){
      if(turn){ const a=jAnswer(turn), key=jCur&&jCur.n===q.n&&jCur.right?jCur:null, ok=a&&key&&key.chk?jMatch(a,key.right):null;
        h+=`<div class="pcard">🎤 الدور على <b>${nameOf(turn)}</b><br>${a?'كتب: <b>'+esc(a)+'</b>':'<small>مستني يجاوب (في المايك أو كتابة)...</small>'}`+
          (key?`<div class="jkey">🔑 الإجابة الصح: <b>${esc(key.right)}</b>${ok===true?' <span class="jv ok">✅ إجابته صح</span>':ok===false?' <span class="jv no">❌ إجابته غلط</span>':''}</div>`:'')+`</div>
        <div class="vbtns"><button class="btn${ok===true?' jsug':''}" onclick="jRight()">✅ صح (+${q.v})</button><button class="btn alt${ok===false?' jsug':''}" onclick="jWrong()">❌ غلط (-1)</button></div>`;
      } else h+=`<p class="stats">${buzz.length?'كله غلط 😅 افتح الجرس تاني أو اسأل سؤال جديد':'🔔 مستنيين حد يضرب الجرس...'}</p>`;
      h+='<div class="vbtns"><button class="opt" onclick="jReopen()">🔁 افتح الجرس من الأول</button><button class="opt" onclick="jClose()">🙈 اقفل السؤال</button></div>';
    }
    h+=`<div class="vbtns"><button class="opt" onclick="jChaos()">🌪️ لخبطة (بدّل الأول والأخير)</button><button class="btn" onclick="finalize()">🏁 خلّص وأعلن الفايز</button></div>`;
    $('jCtl').innerHTML=h;
  } else {
    let h='';
    const mine=jBuzzOf(me), isOut=out.includes(me), fr=$('jFrame'), race=q&&q.g&&!q.d;
    if(race){ const k=String(jKey()); if(jFrameKey!==k){ jFrameKey=k; fr.src=jRaceUrl(q); } fr.style.display=mine?'none':'block'; }
    else if(fr.style.display!=='none'){ fr.style.display='none'; fr.src='about:blank'; jFrameKey=''; }
    if(race){
      h=mine?(mine.v.startsWith('f:')?`<div class="pcard">🏁 خلّصت! انت رقم <b>${jRaceDone().indexOf(me)+1}</b></div>`:'<div class="pcard spy">💥 خسرت المرة دي... استنى السباق الجاي</div>')
        :`<div class="pcard">🏁 <b>سباق ${J_RACE[q.g]}</b><br><small>كلكم بتلعبوا نفس اللعبة بالظبط، وأول واحد يخلّص ياخد نقطة!</small></div>`;
    } else if(q&&!q.d){
      if(isOut) h='<p class="stats">جاوبت غلط المرة دي 😅 استنى السؤال الجاي</p>';
      else if(!mine&&turn) h=`<div class="pcard spy">🔒 <b>${nameOf(turn)}</b> ضرب الجرس... استنى الحكم يحكم ⚖️</div>`;
      else if(!mine) h='<div class="vbtns"><button class="bell" onclick="jBuzz()">🔔<br>جرس!</button></div>';
      else if(turn===me){
        h=`<div class="pcard">🎤 <b>الدور عليك!</b><br><small>${q.o.length&&!jAnswer(me)?'👆 دوس على إجابتك من الاختيارات اللي فوق':'قول الإجابة في المايك أو اكتبها'}</small></div>`;
        if(jAnswer(me)) h+=`<p class="stats">إجابتك: <b>${esc(jAnswer(me))}</b>... مستنيين حكم الحكم ⚖️</p>`;
      } else { const bd=Math.max(0,(num(mine.ts)-num((jBuzzOf(turn)||{}).ts))/1000); h=`<div class="pcard spy">🔒 <b>${nameOf(turn)}</b> سبقك على الجرس${bd>=0.01?` بـ <b dir="ltr">${bd<10?bd.toFixed(2):bd.toFixed(1)}</b> ثانية ⚡`:' بفرق شعرة 😅'}... استنى الحكم يحكم ⚖️</div>`; }
    }
    h+='<div class="vbtns"><button class="opt" onclick="jObject()">🙋 اعتراض!</button></div>';
    $('jMe').innerHTML=h;
    $('jAnsBox').style.display=(q&&!q.d&&turn===me&&!q.o.length&&!jAnswer(me))?'flex':'none';
  }
}
const jSet=o=>update(ref(db,`rooms/${code}/meta`),o);
const jStamp=(type,id,text)=>`${Date.now()}|${type}|${id||'-'}|${text}`.slice(0,190);
const jOk=()=>code&&meta&&meta.state==='playing'&&meta.game==='judge';
let jSeg='info', jRaceG=''; const jUsed=new Set();
window.jRaceTo=g=>{ if(!J_RACE[g]) return; jRaceG=g; jFromBank(); };
const CZ=()=>(typeof CASINO!=='undefined')?CASINO:{info:{ic:'🧠',n:'معلومات عامة',v:10,how:''}};
function jSegsUI(){ const C=CZ(); if(!C[jSeg]) jSeg='info';
  $('jSegs').innerHTML=Object.entries(C).map(([k,x])=>`<button class="opt${k===jSeg?' sel':''}" onclick="jPickSeg('${k}')">${x.ic} ${x.n}</button>`).join('');
  $('jHow').innerHTML='🎬 '+esc(C[jSeg].n+': '+C[jSeg].how)+(jSeg==='race'?'<div class="vbtns">'+Object.entries(J_RACE).map(([g,n])=>`<button class="opt" onclick="jRaceTo('${g}')">${n}</button>`).join('')+'</div>':''); }
window.jChange=()=>{ if(!isHost()) return; const ks=Object.keys(CZ()).filter(k=>k!=='race'&&k!==jSeg); if(ks.length) jSeg=ks[Math.floor(Math.random()*ks.length)]; jSegsUI(); jFromBank(); };
window.jSetAT=v=>{ jAT=[5,10,15,20,30].includes(+v)?+v:5; try{ localStorage.setItem('gw-jat',jAT); }catch(e){} };
window.jPickSeg=k=>{ if(!CZ()[k]) return; jSeg=k; jSegsUI(); jFromBank(); };
window.jFromBank=()=>{
  if(!isHost()) return;
  const C=CZ(), S=C[jSeg]||C.info, key=v=>jSeg+'|'+v;
  let t='', right='', o=[];
  if(jSeg==='race'){
    const ids=Object.keys(J_RACE), g=jRaceG&&J_RACE[jRaceG]?jRaceG:ids[Math.floor(Math.random()*ids.length)]; jRaceG='';
    jBank={t:'🏁 سباق '+J_RACE[g]+': أول واحد يخلّص ياخد النقط!', right:'كلهم هيلعبوا نفس الجولة، والنقط بتروح للأول أوتوماتيك', o:[], seg:S.ic+' '+S.n, g, gs:Math.floor(Math.random()*2147483646)+1};
    $('jText').value=jBank.t; $('jKeyAns').innerHTML='🔑 '+esc(jBank.right); $('jOptsL').style.display='none'; return;
  }
  if(!S.items){
    const all=(typeof QUESTIONS!=='undefined')?QUESTIONS:[], lv=[1,2,3].includes(meta.lvl)?meta.lvl:2;
    let pool=all.filter(x=>x[1]===lv&&!jUsed.has(key(x[2]))); if(!pool.length) pool=all; if(!pool.length) return;
    const x=pool[Math.floor(Math.random()*pool.length)]; jUsed.add(key(x[2]));
    t=x[2]; right=x[3]; o=shuffle([x[3],x[4],x[5],x[6]]);
  } else {
    let pool=S.items.filter(x=>!jUsed.has(key(x[0]))); if(!pool.length){ S.items.forEach(x=>jUsed.delete(key(x[0]))); pool=S.items; }
    const x=pool[Math.floor(Math.random()*pool.length)]; jUsed.add(key(x[0]));
    if(jSeg==='tf'){ t=x[0]+'... صح ولا غلط؟'; right=x[1]; o=['صح','غلط']; }
    else if(jSeg==='proverb'){ t='كمّل المثل: «'+x[0]+'...»'; right=x[0]+' '+x[1]; }
    else if(jSeg==='fast3'){ t='قول 3 '+x[0]+' في 5 ثواني! ⏱️'; right=x[1]?'أمثلة: '+x[1]:'الحكم يعدّ: 5، 4، 3، 2، 1'; }
    else if(jSeg==='song'){ t=x[1]==='t'?'غنّي أغنية '+x[0]+' 🎤':'غنّي أي أغنية فيها كلمة «'+x[0]+'» 🎤'; right='الحكم يحكم على الأغنية والصوت 😂'; }
    else if(jSeg==='describe'){ t='🎭 الحكم هيوصف حاجة من غير ما يقول اسمها... خمّنوها!'; right=x[0]+' | ممنوع تقول: '+x[1]; }
    else if(jSeg==='number'){ t=x[0]+' (أقرب رقم يكسب)'; right=x[1]; }
    else if(jSeg==='odd'){ const it=x[0].split('|'); t='مين الغريب؟ '+it.join('، '); right=x[1]; o=shuffle(it.slice()); }
    else if(jSeg==='dare'){ t='🎲 تحدي: '+x[0]; right='الحكم يقيّم براحته 😈'; }
    else { t=x[0]; right=x[1]||''; }
  }
  const rev=['song','dare','race'].includes(jSeg)?'':jSeg==='describe'?String(right).split(' | ')[0]:jSeg==='fast3'?(String(right).startsWith('أمثلة')?right:''):right;
  jBank={t, right, o, rev, seg:S.ic+' '+S.n, chk:!!right&&!['fast3','song','describe','number','dare','race'].includes(jSeg)};
  const hw=jSeg==='describe'&&window.CASINO_HINTS?(CASINO_HINTS[String(right).split(' | ')[0]]||[]):[];
  $('jText').value=t; $('jKeyAns').innerHTML='🔑 للحكم بس: <b>'+esc(right)+'</b>'+(hw.length?'<div class="jhint"><b>💡 قول كده:</b><ul>'+hw.map(h=>'<li>'+esc(h)+'</li>').join('')+'</ul></div>':''); $('jOptsL').style.display=o.length?'flex':'none';
};
window.jAsk=()=>{
  if(!isHost()||!jOk()) return;
  const t=$('jText').value.replace(/\s+/g,' ').trim().slice(0,250);
  if(t.length<3){ say('اكتب السؤال الأول يا حكم 😅'); return; }
  const v=1, o=(jBank&&jBank.t===t&&$('jOpts').checked)?jBank.o.map(s=>String(s).slice(0,60)):[];
  const sg=jBank&&jBank.t===t?jBank.seg.slice(0,30):'';
  const rg=jBank&&jBank.t===t&&jBank.g?{g:jBank.g,gs:jBank.gs}:{};
  const pq=jQ(), nn=(pq?pq.n:0)+1; jCur=jBank&&jBank.t===t?{n:nn,right:jBank.right,chk:!!jBank.chk,rev:jBank.rev||''}:{n:nn,right:'',chk:false,rev:''}; try{ localStorage.setItem('gw-jcur',JSON.stringify(Object.assign({c:code,r:num(meta.round)},jCur))); }catch(e){}
  jSet({q:JSON.stringify(Object.assign({t,o,v:1,n:nn,s:sg},rg)), qn:num(meta.qn)+1, out:'', ann:jStamp('n','',sg?`🎬 ${sg} | سؤال جديد! اضربوا الجرس 🔔`:'📢 سؤال جديد! اضربوا الجرس 🔔')});
  $('jText').value=''; $('jKeyAns').innerHTML=jBank?$('jKeyAns').innerHTML:''; $('jOptsL').style.display='none';
};
function jScore(id,delta,type,text,extra){
  if(!isHost()||!jOk()||!players[id]) return;
  const s=jScores(); s[id]=Math.max(-999,Math.min(9999,s[id]+delta));
  const won=s[id]>=jTarget()&&delta>0;
  jSet(Object.assign({sc:JSON.stringify(s), ann:jStamp(won?'g':type,id,won?`🏆 ${players[id].name} وصل للهدف (${jTarget()} نقطة) وكسب الحلقة!`:text)},extra||{}));
  if(won) setTimeout(()=>{ if(jOk()) finalize(); },2500);
}
const sign=n=>(n>0?'+':'')+n;
window.jRight=()=>{ const id=jTurn(), q=jQ(); if(!id||!q) return; const a=jAnswer(id);
  jScore(id,q.v,'g',`✅ ${players[id].name} ${a?`قال «${a}»... `:''}صح! ${sign(q.v)}`,{q:jQs(q,{d:1,r:jReveal(q)||undefined,pk:a||undefined}),tm:0,tl:0}); };
window.jWrong=()=>{ const id=jTurn(), q=jQ(); if(!id||!q) return; const a=jAnswer(id);
  /* الإجابة غلط: الجرس بيفتح تاني للكل (حتى اللي غلط يقدر يضرب تاني) والإجابة الصح لسه مستخبية */
  const ex={qn:num(meta.qn)+1,out:'',tm:0,tl:0}; if(a&&q.o.includes(a)&&!q.x.includes(a)) ex.q=jQs(q,{x:q.x.concat(a)});
  jScore(id,-1,'b',`❌ ${players[id].name} ${a?`قال «${a}»... `:''}غلط! -1 · 🔔 الجرس اتفتح تاني`,ex); };
window.jReopen=()=>{ if(isHost()&&jOk()&&jQ()) jSet({qn:num(meta.qn)+1, out:'', ann:jStamp('n','','🔁 الحكم فتح الجرس تاني!')}); };
window.jClose=()=>{ const q=jQ(); if(isHost()&&jOk()&&q) jSet({q:jQs(q,{d:1,r:jReveal(q)||undefined}), tm:0, tl:0, ann:jStamp('n','','🙈 الحكم قفل السؤال... محدش خد حاجة')}); };
window.jAdj=(id,d)=>{ if(players[id]) jScore(id,d,d>0?'g':'b',`${d>0?'🎁':'🔨'} الحكم ${d>0?'ادّى':'خصم من'} ${players[id].name} ${sign(d)} ${pick(d>0?J_GOOD:J_BAD)}`); };
window.jUnfair=id=>{ if(!players[id]) return; const d=-(1+Math.floor(Math.random()*2)); jScore(id,d,'b',`😈 ظلم رسمي! ${players[id].name} ${sign(d)} ${pick(J_BAD)}`); };
window.jGift=id=>{ if(!players[id]) return; const d=1+Math.floor(Math.random()*2); jScore(id,d,'g',`🎁 هدية من الحكم! ${players[id].name} ${sign(d)} ${pick(J_GOOD)}`); };
window.jChaos=()=>{
  if(!isHost()||!jOk()) return;
  const s=jScores(), ids=Object.keys(s).sort((a,b)=>s[b]-s[a]); if(ids.length<2) return;
  const a=ids[0], b=ids[ids.length-1]; [s[a],s[b]]=[s[b],s[a]];
  jSet({sc:JSON.stringify(s), ann:jStamp('n','',`🌪️ لخبطة! ${players[a].name} و${players[b].name} بدّلوا النقط... الحكم بيحب الدراما 😂`)});
};
window.jBuzz=()=>{
  const q=jQ(); if(!jOk()||isHost()||!q||q.d||jBuzzOf(me)||jOut().includes(me)||jTurn()) return;   /* الجرس لواحد بس لحد ما الحكم يحكم */
  set(ref(db,`rooms/${code}/players/${me}/vote`),{round:jKey(),v:'b',ts:serverTimestamp()}); sfx('click');
};
function jWrite(a){ if(!jOk()||jTurn()!==me||jAnswer(me)) return; a=String(a).replace(/\s+/g,' ').trim().slice(0,38); if(!a) return;
  update(ref(db,`rooms/${code}/players/${me}/vote`),{v:'a:'+a}); sfx('ok'); }
window.jSend=()=>{ const el=$('jAns'); jWrite(el.value); el.value=''; };
const jCanPick=(q,turn)=>!isHost()&&q&&!q.d&&turn===me&&!jAnswer(me);
window.jPickOpt=i=>{ const q=jQ(); if(q&&q.o[i]) jWrite(q.o[i]); };
window.jObject=()=>{ if(!code||Date.now()-lastReact<1500) return; lastReact=Date.now();
  push(ref(db,`rooms/${code}/react`),{from:me,e:'🙋 اعتراض يا حكم!',ts:serverTimestamp()}); };
const jHasWin=(ids,s)=>ids.length>0&&(ids.length===1?num(s[ids[0]])>0:!ids.every(id=>num(s[id])===num(s[ids[0]])));
function judgeFinal(upd){
  const s=jScores(), ids=Object.keys(s).sort((a,b)=>s[b]-s[a]); upd['meta/rank']=ids;
  if(jHasWin(ids,s)) ids.filter(id=>s[id]===s[ids[0]]).forEach(id=>{ upd[`players/${id}/pts`]=num(players[id].pts)+3; });
}
function judgeResults(box){
  const s=jParse(meta.sc,{}), ids=(Array.isArray(meta.rank)?meta.rank:[]).filter(id=>players[id]), top=ids.length?num(s[ids[0]]):0, hw=jHasWin(ids,s);
  let h=`<div class="pcard">⚖️ الحكم: <b>${nameOf(meta.host)}</b><br>${hw?'🏆 الفايز: <b>'+ids.filter(id=>num(s[id])===top).map(nameOf).join(' و ')+'</b> (+3 نقط في الأوضة)':'محدش كسب... الحكم ظلم الكل 😂'}</div>`;
  h+=ids.map((id,i)=>`<div class="lp">${hw&&num(s[id])===top?'👑':''} ${avatar(players[id].c)}<span>${nameOf(id)}${id===me?' (انت)':''}</span><b dir="ltr">${num(s[id])}</b></div>`).join('');
  box.innerHTML=h;
  if(shownRes!==meta.round){ shownRes=meta.round; const w=hw&&num(s[me])===top&&me!==meta.host;
    say(isHost()?'حكم عادل... أو مش أوي 😂 يا {n}':w?'كسبت رغم ظلم الحكم يا {n}! 🏆':'الحكم ظلمك يا {n}... الجولة الجاية 😤'); sfx(w?'win':'ok'); }
  $('hostNext').style.display=isHost()?'block':'none'; $('waitNext').style.display=isHost()?'none':'block';
  return true;
}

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
/* ===== أسرع إجابة، وارسم وخمّن، وسلم وتعبان (في الأوض) ===== */
const FAST_SEC=15, DRAW_SEC=80, PAWNS=['🔵','🔴','🟢','🟡','🟣','🟠','⚫','⚪'], INK=['#f8fafc','#ef4444','#22c55e','#3b82f6','#facc15','#a855f7'];
let pTick=null, drawState=null, strokeLog={r:0,list:[]}, finRound=0, rolling=false;
const secLeft=s=>Math.max(0,Math.ceil((num(meta.startAt)+s*1000-now())/1000));
const isTurnGame=g=>g==='fast'||g==='draw'||g==='ladder'||g==='cards'||isEg(g);
function fastQ(){
  const all=(typeof QUESTIONS!=='undefined')?QUESTIONS:[], lv=[1,2,3].includes(meta.lvl)?meta.lvl:2;
  let pool=all.filter(q=>q[1]===lv); if(!pool.length) pool=all;
  if(!pool.length) return {text:'؟',opts:['-','-','-','-'],right:'-'};
  const [a,b]=draws(meta.seed), q=pool[Math.floor(a*pool.length)];
  return {text:q[2], opts:shuffle([q[3],q[4],q[5],q[6]],seeded(Math.floor(b*1e9)+1)), right:q[3]};
}
const fastOk=id=>{ const v=voteOf(id); if(!v||!/^a[0-3]$/.test(v)) return false; const q=fastQ(); return q.opts[+v[1]]===q.right; };
const drawerOf=()=>{ const ids=order(); return ids.length?ids[(num(meta.round)-1)%ids.length]:null; };
const drawWord=()=>{ const [a]=draws(meta.seed); return PARTY.draw[Math.floor(a*PARTY.draw.length)]; };
function ladOf(id){ const l=players[id]&&players[id].lad; return l&&l.round===meta.round?{pos:num(l.pos),rc:num(l.rc),d:num(l.d)}:{pos:0,rc:0,d:0}; }
function ladTurn(){ const ids=order(), total=ids.reduce((t,id)=>t+ladOf(id).rc,0); return {ids,total,turn:ids.length?ids[total%ids.length]:null}; }
const ladDice=k=>1+Math.floor(seeded(num(meta.seed)+k*7919)()*6);
/* ترتيب الكسبانين: اللي جاوب صح الأول */
function correctIds(){
  const g=meta.game, ok=id=>g==='fast'?fastOk(id):voteOf(id)==='ok';
  return order().filter(ok).sort((a,b)=>voteTs(a)-voteTs(b));
}
function turnDone(){
  const ids=order(); if(!ids.length) return false;
  if(meta.game==='fast') return ids.every(id=>voteOf(id)) || secLeft(FAST_SEC)===0;
  if(meta.game==='draw'){ const d=drawerOf(), gs=ids.filter(id=>id!==d); return gs.every(id=>voteOf(id)==='ok') || secLeft(DRAW_SEC)===0; }
  if(meta.game==='ladder') return ids.some(id=>ladOf(id).pos===100);
  if(meta.game==='cards') return lcState().winner>=0;
  if(meta.game==='ludo') return egState().winner>=0;
  if(meta.game==='basra') return egState().done;
  return false;
}
function tryFinish(){
  if(!isHost()||!meta||meta.state!=='playing'||!isTurnGame(meta.game)||finRound===meta.round||!turnDone()) return;
  finRound=meta.round; finalize();
}
function partyTick(){
  if(!meta||meta.state!=='playing') return;
  const el=$('pTimer');
  if(el){ const s=secLeft(meta.game==='fast'?FAST_SEC:DRAW_SEC); el.textContent='⏱️ '+s; el.classList.toggle('hot',s<=5); }
  if(meta.game==='cards') lcCheckGone();
  if(isEg(meta.game)) egCheckGone();
  if(meta.game==='judge') jTick();
  tryFinish();
}
function turnPoints(upd){
  const g=meta.game, ids=order();
  if(isEg(g)){ egPoints(upd); return; }
  if(g==='cards'){ const s=lcState(), st=seats(), rank=st.map((id,i)=>[id,s.hands[i].length]).filter(([id])=>players[id]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]); upd['meta/rank']=rank;
    const w=st[s.winner]; if(w&&players[w]) upd[`players/${w}/pts`]=num(players[w].pts)+3; return; }
  if(g==='ladder'){
    const rank=ids.slice().sort((a,b)=>ladOf(b).pos-ladOf(a).pos); upd['meta/rank']=rank;
    if(ladOf(rank[0]).pos===100) upd[`players/${rank[0]}/pts`]=num(players[rank[0]].pts)+3;
    return;
  }
  const ok=correctIds(); upd['meta/rank']=ok.concat(ids.filter(id=>!ok.includes(id)));
  ok.forEach((id,i)=>{ upd[`players/${id}/pts`]=num(players[id].pts)+([3,2,1][i]||1); });
  if(g==='draw'&&ok.length){ const d=drawerOf(); if(d&&players[d]) upd[`players/${d}/pts`]=num(players[d].pts)+2; }
}
function turnResults(box){
  const g=meta.game, ids=order(); let h='', good=false;
  if(isEg(g)){ egResults(box); return; }
  if(g==='cards'){ const s=lcState(), st=seats(), w=st[s.winner];
    h+=`<div class="pcard">🏆 <b>${lcName(w)}</b> خلّص كروته الأول!</div>`+st.map((id,i)=>[id,s.hands[i]]).sort((a,b)=>a[1].length-b[1].length).map(([id,hd],i)=>`<div class="lp">${i===0?'🥇':'🃏'} ${players[id]?avatar(players[id].c):'👻'}<span>${lcName(id)}${id===me?' (انت)':''}</span><b>${hd.length?hd.length+' كروت':'خلّص ✅'}</b></div>`).join('');
    box.innerHTML=h; if(shownRes!==meta.round){ shownRes=meta.round; good=w===me; say(good?'برافو يا {n}! 🎉 خلّصت كروتك الأول':pick(['الجولة الجاية بتاعتك يا {n} 💪','قربت يا {n}! 😏'])); sfx(good?'win':'lose'); } return; }
  if(g==='ladder'){
    const rank=ids.slice().sort((a,b)=>ladOf(b).pos-ladOf(a).pos), w=rank[0];
    h+=`<div class="pcard">🏆 <b>${nameOf(w)}</b> وصل 100 الأول!</div>`;
    h+=rank.map((id,i)=>`<div class="lp">${i===0?'🥇':'🎲'} ${avatar(players[id].c)}<span>${nameOf(id)}${id===me?' (انت)':''}</span><b>عند ${ladOf(id).pos}</b></div>`).join('');
    good=w===me;
  } else {
    const ok=correctIds();
    if(g==='fast'){ const q=fastQ(); h+=`<div class="pcard">${esc(q.text)}<br>الإجابة: <b>${esc(q.right)}</b></div>`; }
    else { const d=drawerOf(); h+=`<div class="pcard">الكلمة كانت: <b>${esc(drawWord())}</b><br><small>الرسام: ${nameOf(d)} ${ok.length?'(+2 نقطة 🎨)':''}</small></div>`; }
    h+=ids.slice().sort((a,b)=>(ok.includes(a)?ok.indexOf(a):99)-(ok.includes(b)?ok.indexOf(b):99)).map(id=>{
      const i=ok.indexOf(id), secs=i>=0?Math.max(0,(voteTs(id)-num(meta.startAt))/1000).toFixed(1):'';
      const tag=g==='draw'&&id===drawerOf()?'🎨 رسم':i>=0?`✅ +${[3,2,1][i]||1} · ${secs} ث`:voteOf(id)?'❌ غلط':'⏳ مجاوبش';
      return `<div class="lp">${i>=0?(['🥇','🥈','🥉'][i]||'✅'):''} ${avatar(players[id].c)}<span>${nameOf(id)}${id===me?' (انت)':''}</span><b>${tag}</b></div>`;
    }).join('');
    good=ok[0]===me || (g==='draw'&&drawerOf()===me&&ok.length>0);
  }
  box.innerHTML=h;
  if(shownRes!==meta.round){ shownRes=meta.round; say(good?'برافو يا {n}! 🎉 الجولة دي بتاعتك':pick(['الجولة الجاية بتاعتك يا {n} 💪','قربت يا {n}! ركز المرة الجاية 😏'])); sfx(good?'win':'lose'); }
}
window.castAns=i=>{
  if(!code||!meta||meta.state!=='playing'||meta.game!=='fast'||voteOf(me)||secLeft(FAST_SEC)===0) return;
  update(ref(db,`rooms/${code}/players/${me}`),{vote:{round:meta.round,v:'a'+(i|0),ts:serverTimestamp()}}); sfx('click');
};
window.sendGuess=()=>{
  const inp=$('guessIn'); if(!inp||!meta||meta.game!=='draw'||voteOf(me)||drawerOf()===me) return;
  const g=norm(inp.value), w=norm(drawWord()), strip=x=>x.replace(/^ال(?=.{2})/,'');
  if(!g) return;
  if(strip(g)===strip(w)){ update(ref(db,`rooms/${code}/players/${me}`),{vote:{round:meta.round,v:'ok',ts:serverTimestamp()}}); sfx('win'); say('صح يا {n}! 🎉 عرفتها'); }
  else { $('guessMsg').textContent=`"${inp.value.trim().slice(0,20)}" مش هي 😅 جرب تاني`; sfx('bad'); }
  inp.value=''; inp.focus();
};
window.ladRoll=()=>{
  if(!meta||meta.game!=='ladder'||rolling) return;
  const t=ladTurn(); if(t.turn!==me||t.ids.some(id=>ladOf(id).pos===100)) return;
  const L=ladOf(me), d=ladDice(t.total), r=LADDER.move(L.pos,d);
  rolling=true;
  update(ref(db,`rooms/${code}/players/${me}`),{lad:{round:meta.round,pos:r.p,rc:L.rc+1,d}}).finally(()=>{ rolling=false; });
  sfx(r.note.includes('🐍')?'bad':r.note.includes('🪜')?'ok':'click');
};
function renderTurnGames(box){
  const g=meta.game, ids=order();
  if(g==='fast'){
    const q=fastQ(), mine=voteOf(me), n=ids.filter(voteOf).length;
    box.innerHTML=`<div class="ptimer" id="pTimer"></div><div class="pcard"><b>${esc(q.text)}</b></div><div class="vbtns fastopts">`+
      q.opts.map((o,i)=>`<button class="opt${mine==='a'+i?' sel':''}" onclick="castAns(${i})" ${mine?'disabled':''}>${esc(o)}</button>`).join('')+
      `</div><p class="stats">${mine?'استنى الباقيين... ⏳':'أول واحد يجاوب صح ياخد 3 نقط ⚡'} | جاوب ${n} من ${ids.length}</p>`;
    partyTick(); return;
  }
  if(g==='draw'){ renderDraw(box); return; }
  if(g==='cards'){ renderCards(box); return; }
  if(isEg(g)){ renderEg(box); return; }
  if(g==='ladder'){
    const t=ladTurn(), pcs=ids.map((id,i)=>({pos:ladOf(id).pos,html:`<b class="pc">${PAWNS[i%8]}</b>`}));
    const last=t.total?ids[(t.total-1)%ids.length]:null, lastL=last?ladOf(last):null;
    let h=`<div class="pcard">الدور على: ${PAWNS[ids.indexOf(t.turn)%8]} <b>${nameOf(t.turn)}</b>${t.turn===me?' (انت) 🎯':''}</div>`;
    if(lastL&&lastL.d){ const before=lastL.pos; h+=`<p class="stats">آخر رمية: ${nameOf(last)} جاب ${['⚀','⚁','⚂','⚃','⚄','⚅'][lastL.d-1]} ${lastL.d} وبقى عند ${before}</p>`; }
    h+=`<div class="lboard" id="lboardR"></div>`;
    h+=t.turn===me?'<button class="btn" id="ladBtn" onclick="ladRoll()">🎲 ارمي الزهر</button>':'<p class="stats">استنى دورك ⏳</p>';
    h+='<div class="plegend">'+ids.map((id,i)=>`<span>${PAWNS[i%8]} ${nameOf(id)}: ${ladOf(id).pos}</span>`).join('')+'</div>';
    box.innerHTML=h; LADDER.draw($('lboardR'),pcs);
  }
}
/* ===== الرسم ===== */
function renderDraw(box){
  const d=drawerOf(), amD=d===me;
  if(!drawState||drawState.round!==meta.round){
    const word=drawWord();
    box.innerHTML=`<div class="ptimer" id="pTimer"></div>`+
      (amD?`<div class="pcard">ارسم: <b>${esc(word)}</b><br><small>من غير حروف ولا أرقام 😉</small></div>`
          :`<div class="pcard">🎨 <b>${nameOf(d)}</b> بيرسم... خمّن الكلمة!</div>`)+
      `<canvas id="dcv" class="dcv" width="500" height="400"></canvas>`+
      (amD?`<div class="inks">${INK.map((c,i)=>`<button class="ink${i===0?' sel':''}" style="background:${c}" onclick="pickInk(${i})" aria-label="لون"></button>`).join('')}<button class="btn alt sm" onclick="clearDraw()">🧽 امسح</button></div>`
          :`<div class="guessrow"><input id="guessIn" maxlength="20" autocomplete="off" placeholder="اكتب تخمينك"><button class="btn" onclick="sendGuess()">خمّن</button></div><div class="stats" id="guessMsg"></div>`)+
      `<div class="stats" id="drawStat"></div>`;
    const cv=$('dcv'), ctx=cv.getContext('2d');
    drawState={round:meta.round, cv, ctx, ink:0, pts:null, last:0};
    ctx.lineCap='round'; ctx.lineJoin='round'; ctx.lineWidth=5;
    if(strokeLog.r===meta.round) strokeLog.list.forEach(paintStroke);
    if(amD) bindDraw(cv);
    else { const gi=$('guessIn'); gi.addEventListener('keydown',e=>{ if(e.key==='Enter') sendGuess(); }); }
  }
  const ok=correctIds(), gs=order().filter(id=>id!==d);
  $('drawStat').innerHTML=`عرفها ${ok.length} من ${gs.length}`+(ok.length?': '+ok.map(nameOf).join('، '):'');
  if(!amD&&voteOf(me)==='ok'){ const gi=$('guessIn'); if(gi){ gi.disabled=true; $('guessMsg').textContent='✅ عرفتها! استنى الباقيين'; } }
  partyTick();
}
function paintStroke(s){
  if(!drawState) return; const ctx=drawState.ctx;
  if(s.clear){ ctx.clearRect(0,0,500,400); return; }
  const pts=String(s.p||'').split(' ').map(x=>x.split(',').map(Number)).filter(a=>a.length===2&&a.every(isFinite));
  if(!pts.length) return;
  ctx.strokeStyle=INK[num(s.c)]||INK[0]; ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
  if(pts.length===1) ctx.lineTo(pts[0][0]+0.1,pts[0][1]); else pts.slice(1).forEach(p=>ctx.lineTo(p[0],p[1]));
  ctx.stroke();
}
function onStroke(s){
  const v=s.val(); if(!v||typeof v.r!=='number') return;
  if(strokeLog.r!==v.r) strokeLog={r:v.r,list:[]};
  if(v.clear) strokeLog.list=[]; 
  strokeLog.list.push(v);
  if(v.from!==me && drawState && drawState.round===v.r) paintStroke(v);
}
function flushStroke(){
  const st=drawState; if(!st||!st.pts||st.pts.length<2) return;
  const p=st.pts.map(a=>a.join(',')).join(' ');
  push(ref(db,`rooms/${code}/draw`),{from:me,r:meta.round,c:st.ink,p});
  st.pts=[st.pts[st.pts.length-1]];
}
function bindDraw(cv){
  const at=e=>{ const b=cv.getBoundingClientRect(); return [Math.round((e.clientX-b.left)*500/b.width),Math.round((e.clientY-b.top)*400/b.height)]; };
  cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{ if(!drawState||secLeft(DRAW_SEC)===0) return; cv.setPointerCapture(e.pointerId); const p=at(e); drawState.pts=[p]; paintStroke({c:drawState.ink,p:p.join(',')}); });
  cv.addEventListener('pointermove',e=>{
    const st=drawState; if(!st||!st.pts) return; const p=at(e), q=st.pts[st.pts.length-1];
    if(Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])<3) return;
    paintStroke({c:st.ink,p:q.join(',')+' '+p.join(',')}); st.pts.push(p);
    if(st.pts.length>=40||Date.now()-st.last>150){ st.last=Date.now(); flushStroke(); }
  });
  const up=()=>{ const st=drawState; if(!st||!st.pts) return; if(st.pts.length===1) st.pts.push(st.pts[0]); flushStroke(); st.pts=null; };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
}
window.pickInk=i=>{ if(!drawState) return; drawState.ink=i; document.querySelectorAll('.ink').forEach((b,k)=>b.classList.toggle('sel',k===i)); };
window.clearDraw=()=>{ if(!drawState||drawerOf()!==me) return; drawState.ctx.clearRect(0,0,500,400); push(ref(db,`rooms/${code}/draw`),{from:me,r:meta.round,clear:true}); };

/* ===== آخر كارت في الأوض: كل حركة بتتسجل، وكل جهاز بيعيد اللعب من الأول بنفس الترتيب ===== */
let lcLog={r:0,list:[]}, lcSaid=false, lcWild=null, lcCache=null, lcSkipSent='';
function seats(){ return String(meta.seats||'').split(',').filter(Boolean); }
function lcParse(a){ const [t,c,col,u]=String(a||'').split('|'); return {t,c,col,u:u==='1'}; }
function lcState(){
  const st=seats(), key=meta.round+'|'+(lcLog.r===meta.round?lcLog.list.length:0)+'|'+st.length;
  if(lcCache&&lcCache.key===key) return lcCache.s;
  const s=LC.start(num(meta.seed),Math.max(2,st.length));
  if(lcLog.r===meta.round) for(const e of lcLog.list){ const a=lcParse(e.a), p=st.indexOf(e.from);
    if(a.t==='x'){ if(e.from===meta.host) LC.act(s,s.turn,a); continue; } if(p>=0) LC.act(s,p,a); }
  lcCache={key,s}; return s;
}
function onLog(snap){ const v=snap.val(); if(!v||typeof v.r!=='number'||typeof v.a!=='string') return;
  if(lcLog.r!==v.r) lcLog={r:v.r,list:[]}; lcLog.list.push(v);
  if(meta&&meta.state==='playing'&&isEg(meta.game)&&v.r===meta.round){ egPending=false; egSound(); renderParty(); maybeFinalize(); return; }
  if(meta&&meta.state==='playing'&&meta.game==='cards'&&v.r===meta.round){ const s=lcState(); if(s.last&&s.last.t==='p'&&LC.val(s.last.c).match(/^(D|W4)$/)) sfx('bad'); else sfx('click'); renderParty(); maybeFinalize(); } }
function lcSend(a){ if(!code||!meta||meta.game!=='cards'||meta.state!=='playing') return;
  const s=lcState(), me_=seats().indexOf(me); if(s.turn!==me_||s.winner>=0) return;
  const test=JSON.parse(JSON.stringify({...s,rnd:null})); test.rnd=seeded(1); if(!LC.act(test,me_,lcParse(a))){ sfx('bad'); return; }
  push(ref(db,`rooms/${code}/log`),{from:me,r:meta.round,a}); }
window.lcPlay=i=>{ const s=lcState(), c=s.hands[seats().indexOf(me)][i]; if(!c) return; if(LC.isWild(c)){ lcWild=c; renderParty(); return; } lcSend(`p|${c}||${lcSaid?1:0}`); lcSaid=false; };
window.lcPick=col=>{ if(!lcWild) return; const c=lcWild; lcWild=null; lcSend(`p|${c}|${col}|${lcSaid?1:0}`); lcSaid=false; };
window.lcDraw=()=>lcSend('d'); window.lcPass=()=>lcSend('s');
window.lcSay=()=>{ lcSaid=!lcSaid; if(lcSaid){ sfx('ok'); say('📢 آخر كارت! يلا نزّل يا {n}'); } renderParty(); };
function lcName(id){ return players[id]?nameOf(id):'(خرج)'; }
function lcCheckGone(){ /* صاحب الأوضة بيعدّي دور اللاعب اللي خرج */
  if(!isHost()||meta.game!=='cards') return; const s=lcState(), id=seats()[s.turn], k=meta.round+'|'+lcLog.list.length;
  if(s.winner<0&&id&&!players[id]&&lcSkipSent!==k){ lcSkipSent=k; push(ref(db,`rooms/${code}/log`),{from:me,r:meta.round,a:'x'}); } }
function renderCards(box){
  const s=lcState(), st=seats(), mi=st.indexOf(me), my=mi>=0&&s.turn===mi&&s.winner<0, h=mi>=0?s.hands[mi]:[];
  let o='<div class="lc-table"><div class="lc-opps">'+st.map((id,i)=>i===mi?'':`<div class="lc-opp${s.turn===i?' turn':''}"><span class="av">${players[id]?avatar(players[id].c):'👻'}</span><b>${lcName(id)}</b><span class="cnt">🃏 ${s.hands[i].length}${s.hands[i].length===1?' 📢':''}</span></div>`).join('')+`<div class="lc-dir">${s.dir===1?'⬅️':'➡️'}</div></div>`;
  o+=`<div class="lc-mid"><button class="lcard back" onclick="lcDraw()" ${my&&!s.drawn?'':'disabled'} aria-label="اسحب كارت"><i>🃏</i><small>${s.pile.length}</small></button>${LC.html(LC.top(s),'big')}<span class="lc-col lc-${s.color}"></span></div>`;
  const L=s.last, who=L?lcName(st[L.p]):'';
  let m=my?(s.drawn?'الكارت ده ينفع! نزّله أو عدّي':'دورك! 🎯'):`الدور على: <b>${lcName(st[s.turn])}</b>`;
  if(L&&L.t==='p') m=`${who} نزّل ${LC.isWild(L.c)?'🌈 واللون بقى '+LC.NAMES[L.col]:'كارت'}${L.pen?' • نسي يقول آخر كارت! +2 😂':''} • `+m;
  else if(L&&L.t==='d') m=`${who} سحب كارت • `+m;
  o+=`<div class="status">${m}</div>`;
  if(lcWild&&my) o+=`<div class="lc-pick" style="display:flex"><span>اختار اللون:</span>${LC.COLORS.map(c=>`<button class="lc-dot lc-${c}" onclick="lcPick('${c}')"></button>`).join('')}</div>`;
  o+='<div class="lc-hand">'+h.map((c,i)=>{ const ok=my&&LC.can(s,c)&&(!s.drawn||c===s.drawn); return `<button class="lh${ok?' ok':''}" ${ok?'':'disabled'} onclick="lcPlay(${i})">${LC.html(c)}</button>`; }).join('')+'</div>';
  if(my&&h.length===2) o+=`<button class="btn alt${lcSaid?' on':''}" id="sayBtn" onclick="lcSay()">📢 آخر كارت!</button>`;
  if(my&&s.drawn) o+='<button class="btn alt" onclick="lcPass()">⏭️ عدّي</button>';
  if(mi<0) o+='<p class="stats">دخلت بعد ما الجولة بدأت، هتلعب الجولة الجاية 👀</p>';
  box.innerHTML=o+'</div>';
}

/* ===== ليدو وباصرة أونلاين: نفس فكرة آخر كارت (البذرة + سجل الحركات بيتعاد عند كل واحد) ===== */
const isEg=g=>g==='ludo'||g==='basra';
const EGN={ludo:4,basra:4};
let egCache=null, egPending=false, egSkipSent='', egHeard='';
const egEng=()=>meta.game==='ludo'?LUDO:BASRA;
const egSeats=()=>seats().slice(0,EGN[meta.game]||4);
function egParse(a){ const [t,v]=String(a||'').split('|'); return meta.game==='ludo'?{t,i:+v}:{t,c:+v}; }
function egState(){
  const st=egSeats(), n=lcLog.r===meta.round?lcLog.list.length:0, key=meta.game+'|'+meta.round+'|'+n+'|'+st.length;
  if(egCache&&egCache.key===key) return egCache.s;
  const E=egEng(), s=E.start(num(meta.seed),Math.max(2,st.length));
  if(n) for(const e of lcLog.list){ const a=egParse(e.a);
    if(a.t==='x'){ if(e.from===meta.host) E.act(s,s.turn,a); continue; }
    const p=st.indexOf(e.from); if(p>=0) E.act(s,p,a); }
  egCache={key,s}; return s;
}
function egSend(a){ if(!code||!meta||!isEg(meta.game)||meta.state!=='playing'||egPending) return;
  const s=egState(), p=egSeats().indexOf(me), x=egParse(a); if(p<0||s.turn!==p||s.winner>=0||s.done) return;
  if(meta.game==='ludo'&&(x.t==='r'?s.rolled:!(s.rolled&&LUDO.can(s,p,x.i)))) return;
  if(meta.game==='basra'&&!s.hands[p].includes(x.c)) return;
  egPending=true; setTimeout(()=>{ egPending=false; },2500);
  push(ref(db,`rooms/${code}/log`),{from:me,r:meta.round,a}); }
window.egRoll=()=>egSend('r'); window.egMove=i=>egSend('m|'+(i|0)); window.egPlay=c=>egSend('p|'+(c|0));
function egCheckGone(){ if(!isHost()||!isEg(meta.game)) return; const s=egState(), id=egSeats()[s.turn], k=meta.round+'|'+lcLog.list.length;
  if(s.winner<0&&!s.done&&id&&!players[id]&&egSkipSent!==k){ egSkipSent=k; push(ref(db,`rooms/${code}/log`),{from:me,r:meta.round,a:'x'}); } }
function egSound(){ const s=egState(), L=s.last; if(!L) return; const k=meta.round+'|'+lcLog.list.length; if(egHeard===k) return; egHeard=k;
  const mine=egSeats().indexOf(me);
  if(meta.game==='ludo'){ if(L.t==='m'&&L.cap>=0){ sfx(L.cap===mine?'bad':L.p===mine?'win':'ok'); if(L.cap===mine) say(pick(['أكلوك يا {n}! 😱 ردّها','اتاكلت يا {n} 😂 ارجع البيت'])); } else sfx('click'); }
  else { if(L.bas){ sfx(L.p===mine?'win':'bad'); if(L.p===mine) say('باصرة يا {n}! 🔥'); } else sfx(L.cap.length?'ok':'click'); } }
const egName=id=>players[id]?nameOf(id):'(خرج)';
function egRank(){ const s=egState(), st=egSeats();
  if(meta.game==='ludo') return st.map((id,p)=>[id,p]).sort((a,b)=>(b[1]===s.winner)-(a[1]===s.winner)||LUDO.home(s,b[1])-LUDO.home(s,a[1])||LUDO.progress(s,b[1])-LUDO.progress(s,a[1]));
  return st.map((id,p)=>[id,p]).sort((a,b)=>(s.pts?s.pts[b[1]]-s.pts[a[1]]:0)||s.got[b[1]]-s.got[a[1]]); }
function egPoints(upd){ const s=egState(), st=egSeats(), rank=egRank().map(x=>x[0]).filter(id=>players[id]);
  upd['meta/rank']=rank.concat(order().filter(id=>!rank.includes(id)));
  const w=s.winner>=0?st[s.winner]:null; if(w&&players[w]) upd[`players/${w}/pts`]=num(players[w].pts)+3; }
function egResults(box){ const s=egState(), st=egSeats(), w=s.winner>=0?st[s.winner]:null; let h='';
  if(meta.game==='ludo'){ h+=`<div class="pcard">🏆 <b>${egName(w)}</b> دخّل قطعه الأربعة الأول!</div>`;
    h+=egRank().map(([id,p],i)=>`<div class="lp">${i===0?'🥇':LUDO.DOT[s.col[p]]} ${players[id]?avatar(players[id].c):'👻'}<span>${egName(id)}${id===me?' (انت)':''}</span><b>🏠 ${LUDO.home(s,p)}/4</b></div>`).join(''); }
  else { h+=w?`<div class="pcard">🏆 <b>${egName(w)}</b> كسب الباصرة!</div>`:'<div class="pcard">🤝 تعادل! محدش كسب</div>';
    h+=egRank().map(([id,p],i)=>`<div class="lp">${i===0&&w?'🥇':'🂡'} ${players[id]?avatar(players[id].c):'👻'}<span>${egName(id)}${id===me?' (انت)':''}</span><b>${s.pts[p]} نقطة · ${s.got[p]} ورقة · ${s.bas[p]} باصرة</b></div>`).join('')+'<p class="stats">الباصرة = 10 نقط، وأكتر واحد معاه ورق = 30</p>'; }
  box.innerHTML=h; if(shownRes!==meta.round){ shownRes=meta.round; const good=w===me; say(good?'برافو يا {n}! 🎉 الجولة بتاعتك':pick(['الجولة الجاية بتاعتك يا {n} 💪','قربت يا {n}! 😏'])); sfx(good?'win':'lose'); } }
function egPlayers(s,cur){ const st=egSeats();
  return '<div class="lc-opps">'+st.map((id,p)=>`<div class="lc-opp${s.turn===p&&s.winner<0&&!s.done?' turn':''}"><span class="av">${players[id]?avatar(players[id].c):'👻'}</span><b>${egName(id)}${id===me?' (انت)':''}</b><span class="cnt">${cur(p)}</span></div>`).join('')+'</div>'; }
function renderEg(box){
  const s=egState(), st=egSeats(), mi=st.indexOf(me), my=mi>=0&&s.turn===mi&&s.winner<0&&!s.done, L=s.last, who=L?egName(st[L.p]):'';
  let o='', m=my?'دورك! 🎯':`الدور على: <b>${egName(st[s.turn])}</b>`;
  if(meta.game==='ludo'){
    o+=egPlayers(s,p=>`${LUDO.DOT[s.col[p]]} 🏠 ${LUDO.home(s,p)}/4`);
    if(L&&L.t==='r'&&L.three) m=`${who}: تلات 6 ورا بعض، الدور راح 😅 • `+m;
    else if(L&&L.t==='r'&&L.none) m=`${who} جاب ${L.d} ومفيش حركة • `+m;
    else if(L&&L.t==='m') m=`${who} جاب ${L.d}${L.cap>=0?` وأكل ${egName(st[L.cap])} 💥`:''}${L.home?' ودخّل قطعة 🏠':''} • `+m;
    else if(L&&L.t==='x') m=`${who} خرج، الدور عدّى • `+m;
    if(my&&s.rolled) m=`جبت ${s.die}! دوس على القطعة اللي عايز تحركها 👇`;
    o+=`<div class="ldbar"><span class="turnp">${mi>=0?'لونك: '+LUDO.DOT[s.col[mi]]:'👀 بتتفرج'}</span><button class="dice" onclick="egRoll()" ${my&&!s.rolled?'':'disabled'} aria-label="ارمي الزهر">${s.die?LUDO.DF[s.die-1]:'🎲'}</button></div>`;
    o+=`<div class="status">${m}</div>`+LUDO.html(s,mi,'egMove');
  } else {
    o+=egPlayers(s,p=>`🃏 ${s.hands[p].length} · 📦 ${s.got[p]}${s.bas[p]?' · 🔥'+s.bas[p]:''}`);
    if(L) m=`${who} رمى ${BASRA.html(L.c,'small')} ${L.bas?'وعمل باصرة! 🔥':L.cap.length?`وأكل ${L.cap.length} ورقة 😋`:''} • `+m;
    o+=`<div class="status">${m}</div><div class="etable"><div class="elbl" style="color:#bbf7d0">الأرض · فاضل ${s.deck.length} في الكوتشينة</div><div class="erow">${s.table.length?s.table.map(c=>BASRA.html(c)).join(''):'<span class="elbl" style="color:#bbf7d0">الأرض فاضية</span>'}</div></div>`;
    if(mi>=0) o+=`<div class="elbl">🫵 ورقك</div><div class="erow">${s.hands[mi].map(c=>BASRA.html(c,my?'play':'',my?`onclick="egPlay(${c})"`:'')).join('')}</div>`;
  }
  if(mi<0) o+=`<p class="stats">${seats().includes(me)?'اللعبة دي لـ 4 لاعبين بس، انت بتتفرج المرة دي 👀':'دخلت بعد ما الجولة بدأت، هتلعب الجولة الجاية 👀'}</p>`;
  box.innerHTML=o;
}

const LEVELS={1:'🟢 سهل',2:'🟡 متوسط',3:'🔴 صعب'};
const REACTS=['👏','😂','😱','🔥','😏','🍀','حظ سعيد 🍀','استنى عليا 😏','جامد! 👏','قربت 😱','ظلم! 😭'];
const REACT_OK=[...REACTS,'🙋 اعتراض يا حكم!'];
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
      await set(r,{meta:{host:me,state:'lobby',game:G0,lvl:2,round:0,created:serverTimestamp()},players:{[me]:playerData()}});
      enter(c); return;   /* لو صاحب الأوضة فصل الأوضة مبتتمسحش: بيتعلّم "فصل" ويرجع */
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
    if(ps[me]) await update(pr,{name:PLAYER.name,c:PLAYER.c,off:null});   /* راجع: بنفس النقط */
    else await set(pr,playerData());
    enter(c);
  }catch(e){ console.error(e); err('مقدرتش أدخل الأوضة... جرب تاني'); }
};
function enter(c){
  code=c; joinedAt=now(); round=0; myRes=null; shownRes=0;
  try{ history.replaceState(null,'','?join='+c); }catch(e){}
  $('codeShow').textContent=c; $('roomBar').style.display='flex'; document.body.classList.add('rb-on'); show('lobby');
  subs.push(onValue(ref(db,`rooms/${c}/meta`),s=>{ const v=s.val(); if(!v){ closed(); return; } meta=v; onMeta(); }));
  subs.push(onValue(ref(db,`rooms/${c}/players`),s=>{
    players=s.val()||{}; renderPlayers(); announce(); renderLive(); syncVoice(); renderParty(); maybeFinalize();
  }));
  subs.push(onChildAdded(ref(db,`rooms/${c}/sig/${me}`),onSig));
  /* الحضور: لو النت فصل أو الشاشة اتقفلت بنعلّم "فصل" بدل ما نشيلك، ولما ترجع بنرجّعك */
  try{ sessionStorage.setItem('gw-lastroom',c); }catch(e){}
  subs.push(onValue(ref(db,'.info/connected'),async s=>{
    if(s.val()!==true || code!==c) return;
    const pr=ref(db,`rooms/${c}/players/${me}`);
    try{
      await onDisconnect(pr).update({off:serverTimestamp()});
      const ms=await get(ref(db,`rooms/${c}/meta`)); if(!ms.exists()){ closed(); return; }
      const ps=await get(pr);
      if(ps.exists()) await update(pr,{off:null});
      else { await set(pr,playerData()); toast('رجعناك الأوضة تاني 👋'); }
    }catch(e){ console.error(e); }
  }));
  clearInterval(presTimer); presTimer=setInterval(presenceSweep,20000);
  subs.push(onChildAdded(ref(db,`rooms/${c}/react`),onReact));
  subs.push(onChildAdded(ref(db,`rooms/${c}/draw`),onStroke));
  subs.push(onChildAdded(ref(db,`rooms/${c}/log`),onLog));
  sfx('win');
  say('أهلاً يا {n} في الأوضة! 🐒 ابعت الكود لصحابك واستنوا بعض');
}
let presTimer=null;
const HOST_GRACE=10*60000, PLAYER_GRACE=3*60000;
const isOff=id=>!!(players[id]&&players[id].off);
/* صاحب الأوضة بيشيل اللي فاصل من أكتر من 3 دقايق، ولو صاحب الأوضة نفسه فاصل أكتر من 10 دقايق أي حد يقفلها */
function presenceSweep(){
  if(!code||!meta) return; const t=now();
  if(isHost()){ for(const id in players){ const o=num(players[id].off); if(id!==me&&o&&t-o>PLAYER_GRACE) remove(ref(db,`rooms/${code}/players/${id}`)).catch(()=>{}); } }
  else { const h=players[meta.host]; if(!h||(num(h.off)&&t-num(h.off)>HOST_GRACE)) remove(ref(db,`rooms/${code}`)).catch(()=>{}); }
}
function cleanup(){
  clearInterval(presTimer); try{ sessionStorage.removeItem('gw-lastroom'); }catch(e){}
  if(code&&me) try{ onDisconnect(ref(db,`rooms/${code}/players/${me}`)).cancel(); }catch(e){}
  subs.forEach(u=>{ try{ u(); }catch(e){} }); subs=[];
  stopVoiceInner(true); clearInterval(cdTimer);
  code=null; meta=null; players={};
  $('roomBar').style.display='none'; document.body.classList.remove('rb-on'); $('frame').src='about:blank'; $('frame').style.display='none'; lettersUI(false); partyUI(false);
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
  /* وقت الكازينو: نقط الجولة لحظة بلحظة بدل نقط الأوضة */
  const live=meta&&meta.game==='judge'&&meta.state==='playing'?jScores():null;
  const arr=Object.entries(players).sort((a,b)=>live?num(live[b[0]])-num(live[a[0]]):num(b[1].pts)-num(a[1].pts));
  $('plist').innerHTML=arr.map(([id,p])=>
    `<div class="pchip${id===me?' me-chip':''}${live&&meta.state==='playing'&&id===jTurn()?' buzz-chip':''}">${avatar(p.c)}<span>${esc(p.name)}${meta&&meta.host===id?' 👑':''}${p.voice===true?' 🎤':''}${p.off?' <small class="poff">📴 فصل</small>':''}</span><b>${live?(id===meta.host?'⚖️ الحكم':`<span class="${num(live[id])<0?'neg':''}" dir="ltr">${num(live[id])}</span> في الجولة`):num(p.pts)+' نقطة'}</b></div>`
  ).join('')+`<div class="stats rb-count">${arr.length} من ${MAX} لاعبين</div>`;
  const hb=$('hostAway'); if(hb){ const h=meta&&players[meta.host]; hb.style.display=h&&h.off&&meta.host!==me?'block':'none'; }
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
    seats:order().join(','), round:(meta.round||0)+1, startAt:Math.round(now()+(isParty(meta.game)?1000:4000)), rank:null, phase:'talk', q:null, qn:0, out:null, ann:null, sc:null, cd:null, tm:0, tl:0
  });
  remove(ref(db,`rooms/${code}/draw`)).catch(()=>{}); remove(ref(db,`rooms/${code}/log`)).catch(()=>{});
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
  if(e.origin!==location.origin) return;
  const m=e.data;
  const jf=$('jFrame'); if(jf && e.source===jf.contentWindow){
    const q=jOk()?jQ():null;
    if(m&&m.type==='gw-progress'&&q&&q.g&&!q.d&&!isHost()&&!jBuzzOf(me)){ const g=Math.max(1,Math.min(100,+m.goal||1)), n=Math.max(0,Math.min(g,Math.floor(+m.n||0))), k=jKey()+'|'+n;
      if(jProgK!==k){ jProgK=k; set(ref(db,`rooms/${code}/players/${me}/lad`),{round:jKey(),pos:Math.round(n*100/g),rc:n}); } return; }
    if(!m||m.type!=='gw-finish'||!q||!q.g||q.d||isHost()||jBuzzOf(me)) return;
    const ok=m.score!=null;
    set(ref(db,`rooms/${code}/players/${me}/vote`),{round:jKey(),v:ok?('f:'+String(m.label||'').slice(0,30)):'x',ts:serverTimestamp()});
    say(ok?'خلّصت يا {n}! 🏁 نشوف كنت الأول ولا لأ...':'خسرت السباق ده يا {n} 😅'); sfx(ok?'win':'lose'); return; }
  if(e.source!==$('frame').contentWindow) return;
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
    if(meta.game==='truth' || meta.game==='judge' || (meta.game==='spy'&&meta.phase!=='vote')) return;
    if(isTurnGame(meta.game)){ tryFinish(); return; }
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
  if(!r || typeof r.ts!=='number' || r.ts<joinedAt-2000 || !REACT_OK.includes(r.e)) return;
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
let lastRoom=''; try{ lastRoom=sessionStorage.getItem('gw-lastroom')||''; }catch(e){}
if(J&&lastRoom&&lastRoom===J.toUpperCase()&&PLAYER){ $('codeIn').value=lastRoom; joinRoom(lastRoom); }
else if(J){ $('codeIn').value=J.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5); say('صاحبك عازمك! 🎉 اختار شخصيتك ودوس "ادخل الأوضة"'); }
else if(G0==='judge') say('اعمل أوضة وانت الحكم ⚖️ وابعت الكود لـ 3 متسابقين 🎰');
else say('اعمل أوضة وابعت الكود لصحابك... وأنا هبقى الحكم 🐒😏');
voiceUI();

document.addEventListener('keydown',e=>{
  if(!lettersOn || e.key!=='Enter' || !e.target.id || !e.target.id.startsWith('lf')) return;
  const i=+e.target.id.slice(2); const nx=$('lf'+(i+1)); if(nx) nx.focus(); else stopLetters();
});
