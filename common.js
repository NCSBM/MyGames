/* ===== common.js: أدوات مشتركة لكل صفحات الموقع ===== */
const GAMES=[
  ['xo','❌⭕','إكس أو'],['snake','🐍','الثعبان'],['memory','🧠','لعبة الذاكرة'],
  ['2048','🔢','2048'],['minesweeper','💣','كاسحة الألغام'],['sudoku','🧩','سودوكو'],
  ['guess','🎯','تخمين الرقم'],['rps','✊','حجرة ورقة مقص'],['mole','🐹','ضرب الخلد'],
  ['reaction','⚡','سرعة رد الفعل'],['quiz','❓','سؤال وجواب'],['words','🔤','كلمة السر'],
  ['solitaire','🃏','كوتشينة سوليتير'],['dominoes','🁡','دومينو'],['blocks','🟦','بلوك بازل'],['sort','🧪','فرز الألوان'],
  ['connect4','🔴','أربعة في صف'],['math','🧮','حساب سريع'],['stroop','🎨','لون ولا كلمة']
];
const PAGE=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'')||'index';
const $=id=>document.getElementById(id);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const store={
  get(k,d){ try{ const v=localStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};
function fmt(sec){ const m=Math.floor(sec/60), s=sec%60; return m+':'+String(s).padStart(2,'0'); }
function seeded(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function shuffle(arr,rnd){ rnd=rnd||Math.random; for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
function today(d){ d=d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function dateSeed(k){ return +k.replace(/-/g,''); }
/* ===== وضع الأوضة: اللعبة شغالة جوه rooms.html ===== */
const RQ=new URLSearchParams(location.search);
const ROOM=RQ.has('room')?{seed:+RQ.get('seed')||1,cat:RQ.get('cat')||'all',diff:+RQ.get('d')||0,n:+RQ.get('n')||10,lvl:+RQ.get('lvl')||38}:null;
const RND=ROOM?seeded(ROOM.seed):Math.random;   /* نفس الأرقام العشوائية عند كل اللي في الأوضة */
function roomFinish(score,label){ if(ROOM && window.parent!==window) parent.postMessage({type:'gw-finish',score:score,label:label},'/'); }
if(ROOM) document.body.classList.add('in-room');

/* ===== زيكو: شخصية الموقع ===== */
const MASCOT='زيكو';
/* {n} بيتبدل باسم اللاعب */
const MSG={
  lose:['جرب تاني يا {n}، المرة الجاية حظك هيبقى أحسن 🍀','تقدر تجيب أحسن من كده يا {n}، أنا متأكد 😏','قربت! جولة كمان؟ 🔁','ولا يهمك يا {n}، الأبطال بيخسروا الأول 💪','دي كانت تسخينة بس... صح؟ 😉','هتسيبها كده يا {n}؟ ده أنا قرد وعندي كرامة أكتر من كده 🐒','حتى أنا بقع من على الشجرة ساعات... قوم تاني 🌳'],
  win:['شاطر يا {n}! بس المرة الجاية هتبقى أصعب 😈','برافو عليك يا {n}! تقدر تكررها؟ 🔥','مكسب نضيف! بس متفرحش أوي، جولة كمان 😎','الله عليك يا {n}! كده أنا هغير رأيي فيك 😂','حلو! بس دي شطارة ولا حظ؟ وريني تاني 😏'],
  record:['🏆 رقم قياسي جديد! برافو يا {n}... بس أراهنك متكسروش تاني 😎','🏆 كسرت رقمك يا {n}! أنا فخور بيك... شوية 😏','🏆 أسطورة! هعمللك تمثال من الموز 🍌','🏆 رقم جديد! كده رفعت المستوى على نفسك يا {n} 😅'],
  draw:['تعادل! محدش فيكم عايز يستسلم 😄','تعادل... جولة الحسم يا {n}؟ ⚔️','تعادل! أنا كنت مراهن عليك على فكرة 🐒']
};
const NUDGE=[
  'لو انت شاطر بجد يا {n}، وريني هتعمل إيه في سودوكو صعب 😏',
  'كده سهلة عليك؟ تحدي النهارده مستنيك 📅',
  'طب ما تجرب كلمة السر يا {n}؟ دي مش لأي حد 🔤',
  'عايز تبقى أسطورة؟ روح شوف الأوسمة اللي لسه مقفولة 🏅',
  'أراهنك متعرفش تكسب الكمبيوتر في إكس أو 5 مرات ورا بعض 😈',
  'سؤال وجواب الصعب مستنيك... لو قدّه 🤓'
];
const IDLE=['إيه يا {n}؟ نمت؟ 😴','أنا زهقت... يلا نلعب 🐒','يا {n}! اللعبة مش هتلعب نفسها 😂','لو مش هتلعب، اديني الموبايل وأنا ألعب 🙈'];
const JOKES=[
  'أنا قرد ذكي... بس لسه مش عارف أقشر الموزة من الناحية الصح 🍌',
  'متدوسش عليّا كتير، أنا مش زرار 🙈',
  'نصيحة: في 2048 خلي أكبر رقم في الركن... زي الكنبة في الصالة 🛋️',
  'سألوني إيه أحسن لعبة؟ قلتلهم اللي بكسب فيها 😎',
  'مرة واحد بخيل جاله برد، قعد يعطس في جيبه عشان ميضيعش حاجة 😂',
  'نصيحة: في كاسحة الألغام، الرقم 1 جنب الركن غالباً بيقولك اللغم فين 💣',
  'ليه الكمبيوتر بيبرد؟ عشان سايبين الويندوز مفتوح 🪟',
  'نصيحة: في كلمة السر ابدأ بكلمة فيها حروف كتير مختلفة 🔤',
  'مرة نملة اتجوزت فيل... الفرح كان كله مطبات 🐘😂'
];

/* ===== الشخصيات (رسومات SVG من تصميمنا) ===== */
const svgWrap=(bg,inner)=>`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${bg}"/>${inner}</svg>`;
const eyes=(y,dx,r)=>`<circle cx="${50-dx}" cy="${y}" r="${r}" fill="#1e1e1e"/><circle cx="${50+dx}" cy="${y}" r="${r}" fill="#1e1e1e"/><circle cx="${50-dx+1.5}" cy="${y-1.5}" r="${r/2.5}" fill="#fff"/><circle cx="${50+dx+1.5}" cy="${y-1.5}" r="${r/2.5}" fill="#fff"/>`;
const smile=(y,w)=>`<path d="M${50-w} ${y} Q50 ${y+9} ${50+w} ${y}" stroke="#1e1e1e" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const CHARS={
  lion:['زئير',svgWrap('#7c2d12',`<circle cx="50" cy="52" r="38" fill="#d97706"/><circle cx="50" cy="54" r="27" fill="#fcd34d"/>${eyes(50,10,4)}<path d="M45 58 L55 58 L50 64 Z" fill="#7c2d12"/>${smile(66,7)}`)],
  cat:['مشمشة',svgWrap('#9d174d',`<path d="M24 40 L30 14 L46 32 Z" fill="#fb923c"/><path d="M76 40 L70 14 L54 32 Z" fill="#fb923c"/><circle cx="50" cy="55" r="30" fill="#fb923c"/>${eyes(50,12,5)}<path d="M47 60 L53 60 L50 64 Z" fill="#9d174d"/>${smile(66,6)}<path d="M20 58 H36 M20 64 H36 M64 58 H80 M64 64 H80" stroke="#7c2d12" stroke-width="2"/>`)],
  fox:['مكّار',svgWrap('#14532d',`<path d="M22 30 L34 12 L44 34 Z" fill="#ea580c"/><path d="M78 30 L66 12 L56 34 Z" fill="#ea580c"/><path d="M20 38 Q50 20 80 38 L50 86 Z" fill="#ea580c"/><path d="M28 48 L50 86 L72 48 Q50 60 28 48 Z" fill="#fff7ed"/>${eyes(46,12,4)}<circle cx="50" cy="80" r="4" fill="#1e1e1e"/>`)],
  panda:['بامبو',svgWrap('#065f46',`<circle cx="28" cy="28" r="11" fill="#1e1e1e"/><circle cx="72" cy="28" r="11" fill="#1e1e1e"/><circle cx="50" cy="54" r="32" fill="#fafafa"/><ellipse cx="38" cy="50" rx="8" ry="10" fill="#1e1e1e"/><ellipse cx="62" cy="50" rx="8" ry="10" fill="#1e1e1e"/><circle cx="38" cy="50" r="3" fill="#fff"/><circle cx="62" cy="50" r="3" fill="#fff"/><ellipse cx="50" cy="63" rx="5" ry="3.5" fill="#1e1e1e"/>${smile(69,6)}`)],
  rabbit:['نطّوط',svgWrap('#1e3a8a',`<ellipse cx="38" cy="24" rx="7" ry="20" fill="#f5f5f4"/><ellipse cx="62" cy="24" rx="7" ry="20" fill="#f5f5f4"/><ellipse cx="38" cy="24" rx="3.5" ry="14" fill="#f9a8d4"/><ellipse cx="62" cy="24" rx="3.5" ry="14" fill="#f9a8d4"/><circle cx="50" cy="60" r="27" fill="#f5f5f4"/>${eyes(56,10,4)}<ellipse cx="50" cy="64" rx="4" ry="3" fill="#f472b6"/><rect x="46" y="70" width="8" height="7" rx="1" fill="#fff" stroke="#d4d4d4"/>`)],
  robot:['ترس',svgWrap('#312e81',`<line x1="50" y1="12" x2="50" y2="24" stroke="#94a3b8" stroke-width="3"/><circle cx="50" cy="11" r="4" fill="#f43f5e"/><rect x="22" y="24" width="56" height="50" rx="10" fill="#94a3b8"/><rect x="30" y="36" width="40" height="16" rx="6" fill="#0f172a"/><circle cx="41" cy="44" r="4" fill="#22d3ee"/><circle cx="59" cy="44" r="4" fill="#22d3ee"/><rect x="38" y="60" width="24" height="5" rx="2" fill="#0f172a"/><rect x="14" y="42" width="8" height="14" rx="2" fill="#64748b"/><rect x="78" y="42" width="8" height="14" rx="2" fill="#64748b"/>`)],
  alien:['كوكبي',svgWrap('#4c1d95',`<path d="M36 22 L30 8 M64 22 L70 8" stroke="#4ade80" stroke-width="3"/><circle cx="30" cy="8" r="3.5" fill="#4ade80"/><circle cx="70" cy="8" r="3.5" fill="#4ade80"/><ellipse cx="50" cy="52" rx="30" ry="34" fill="#4ade80"/><ellipse cx="38" cy="48" rx="9" ry="12" fill="#1e1e1e" transform="rotate(-20 38 48)"/><ellipse cx="62" cy="48" rx="9" ry="12" fill="#1e1e1e" transform="rotate(20 62 48)"/><circle cx="40" cy="44" r="2.5" fill="#fff"/><circle cx="64" cy="44" r="2.5" fill="#fff"/>${smile(70,6)}`)],
  ninja:['خفيف',svgWrap('#7f1d1d',`<circle cx="50" cy="52" r="32" fill="#1f2937"/><rect x="20" y="40" width="60" height="18" rx="8" fill="#fcd9b6"/>${eyes(49,11,4)}<path d="M18 34 H82" stroke="#dc2626" stroke-width="6"/><path d="M80 34 L94 26 M80 34 L92 42" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/>`)],
  frog:['نقنق',svgWrap('#0c4a6e',`<circle cx="32" cy="34" r="13" fill="#22c55e"/><circle cx="68" cy="34" r="13" fill="#22c55e"/><ellipse cx="50" cy="60" rx="36" ry="26" fill="#22c55e"/><circle cx="32" cy="33" r="7" fill="#fff"/><circle cx="68" cy="33" r="7" fill="#fff"/><circle cx="33" cy="34" r="4" fill="#1e1e1e"/><circle cx="69" cy="34" r="4" fill="#1e1e1e"/><path d="M30 64 Q50 78 70 64" stroke="#14532d" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="58" r="4" fill="#f9a8d4" opacity=".7"/><circle cx="70" cy="58" r="4" fill="#f9a8d4" opacity=".7"/>`)],
  dino:['دينو',svgWrap('#713f12',`<path d="M30 28 L36 14 L42 28 L48 12 L54 28 L60 14 L66 28 Z" fill="#f97316"/><ellipse cx="50" cy="56" rx="32" ry="30" fill="#14b8a6"/><ellipse cx="50" cy="68" rx="22" ry="12" fill="#99f6e4"/>${eyes(48,12,5)}<circle cx="44" cy="66" r="2" fill="#134e4a"/><circle cx="56" cy="66" r="2" fill="#134e4a"/>`)],
  owl:['سهران',svgWrap('#1e293b',`<path d="M24 30 L32 14 L42 28 Z" fill="#92400e"/><path d="M76 30 L68 14 L58 28 Z" fill="#92400e"/><ellipse cx="50" cy="56" rx="32" ry="32" fill="#b45309"/><circle cx="37" cy="48" r="12" fill="#fef3c7"/><circle cx="63" cy="48" r="12" fill="#fef3c7"/><circle cx="37" cy="48" r="6" fill="#1e1e1e"/><circle cx="63" cy="48" r="6" fill="#1e1e1e"/><circle cx="39" cy="46" r="2" fill="#fff"/><circle cx="65" cy="46" r="2" fill="#fff"/><path d="M45 60 L55 60 L50 70 Z" fill="#f59e0b"/>`)],
  penguin:['تلجي',svgWrap('#0891b2',`<ellipse cx="50" cy="54" rx="32" ry="34" fill="#1e293b"/><ellipse cx="50" cy="60" rx="22" ry="24" fill="#f8fafc"/>${eyes(50,9,4)}<path d="M44 60 L56 60 L50 68 Z" fill="#f59e0b"/><circle cx="34" cy="64" r="4" fill="#fda4af" opacity=".7"/><circle cx="66" cy="64" r="4" fill="#fda4af" opacity=".7"/>`)]
};
const MONKEY=`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<circle cx="15" cy="50" r="13" fill="#8b5a2b"/><circle cx="15" cy="50" r="7" fill="#f2c99a"/>
<circle cx="85" cy="50" r="13" fill="#8b5a2b"/><circle cx="85" cy="50" r="7" fill="#f2c99a"/>
<circle cx="50" cy="50" r="36" fill="#8b5a2b"/>
<path d="M50 30 C36 26 26 36 30 50 C24 62 32 82 50 82 C68 82 76 62 70 50 C74 36 64 26 50 30 Z" fill="#f2c99a"/>
<path d="M40 16 Q50 4 58 16" stroke="#8b5a2b" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="40" cy="47" r="4.5" fill="#1e1e1e"/><circle cx="60" cy="47" r="4.5" fill="#1e1e1e"/>
<circle cx="41.5" cy="45.5" r="1.6" fill="#fff"/><circle cx="61.5" cy="45.5" r="1.6" fill="#fff"/>
<circle cx="40" cy="47" r="9" fill="none" stroke="#1e293b" stroke-width="2.5"/><circle cx="60" cy="47" r="9" fill="none" stroke="#1e293b" stroke-width="2.5"/>
<path d="M49 47 H51" stroke="#1e293b" stroke-width="2.5"/>
<circle cx="46" cy="60" r="1.8" fill="#5b3a1a"/><circle cx="54" cy="60" r="1.8" fill="#5b3a1a"/>
<path d="M40 67 Q50 76 60 67" stroke="#5b3a1a" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;

/* ===== اللاعب: لمرة واحدة بس (بيتمسح لما الصفحة تتقفل) ===== */
let PLAYER=null;
try{ PLAYER=JSON.parse(sessionStorage.getItem('player')||'null'); }catch(e){}
if(PLAYER && (!Object.prototype.hasOwnProperty.call(CHARS,PLAYER.c) || typeof PLAYER.name!=='string')) PLAYER=null;
function savePlayer(p){ PLAYER=p; try{ sessionStorage.setItem('player',JSON.stringify(p)); }catch(e){} }
function avatar(id){ return Object.prototype.hasOwnProperty.call(CHARS,id)?CHARS[id][1]:''; }

/* ===== زيكو بيتكلم ===== */
function say(t,mood){
  const e=$('taunt'); if(!e) return;
  const txt=(t||'').replace(/\{n\}/g,PLAYER?PLAYER.name:'بطل');
  e.textContent=txt;
  const m=e.closest('.mascot');
  if(m && txt){
    mascotMove(m,mood);
    if(m.classList.contains('float')){ m.classList.add('show'); clearTimeout(m._h); m._h=setTimeout(()=>m.classList.remove('show'),8000); }
  }
}
function mascotMove(m,mood){
  m=m||document.querySelector('.mascot'); if(!m) return;
  m.classList.remove('bounce','sad'); void m.offsetWidth; m.classList.add(mood==='lose'?'sad':'bounce');
}
function welcome(best,txt,fallback){ say(best?`${txt}... النهارده هتكسره يا {n}؟ 😏`:fallback); }
function judge(val,best,higher,unit){
  if(higher && val<=0) return {rec:false,msg:'صفر؟! 😅 دي كانت تسخينة يا {n}... جرب تاني'};
  if(best==null || (higher?val>best:val<best))
    return {rec:true,msg:best==null?'🎯 أول رقم قياسي ليك يا {n}! يلا نشوف هتكسره امتى 😏':pick(MSG.record)};
  const gap=Math.abs(best-val);
  if(gap===0) return {rec:false,msg:'نفس رقمك القياسي بالظبط! 😱 كان ناقصك حاجة صغيرة يا {n}'};
  if(gap<=Math.max(2,Math.round(Math.abs(best)*0.15)))
    return {rec:false,msg:`فاضلك ${gap} ${unit} بس وتكسر رقمك يا {n}! 🔥 جولة كمان؟`};
  return {rec:false,msg:pick(MSG.lose)};
}

/* ===== الأصوات والاهتزاز ===== */
const SOUND={on:store.get('sound',true)};
let actx=null;
const SFX={
  click:[[700,.04,'square',.04]], win:[[523,.12],[659,.12],[784,.22]],
  lose:[[392,.16,'triangle'],[294,.3,'triangle']], draw:[[440,.1],[440,.14]],
  ok:[[660,.08],[880,.14]], bad:[[200,.2,'sawtooth',.06]]
};
function tone(f,d,type,vol,at){
  const o=actx.createOscillator(), g=actx.createGain();
  o.type=type||'sine'; o.frequency.value=f;
  g.gain.setValueAtTime(vol||.12,at); g.gain.exponentialRampToValueAtTime(.0001,at+d);
  o.connect(g); g.connect(actx.destination); o.start(at); o.stop(at+d+.05);
}
function sfx(k){
  if(!SOUND.on || !SFX[k]) return;
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended') actx.resume();
    let t=actx.currentTime+.01;
    SFX[k].forEach(([f,d,ty,v])=>{ tone(f,d,ty,v,t); t+=d; });
  }catch(e){}
}
function buzz(k){
  if(!SOUND.on || !navigator.vibrate) return;
  try{ navigator.vibrate({win:[60,40,60],lose:[180],draw:[40]}[k]||15); }catch(e){}
}
document.addEventListener('pointerdown',e=>{
  if(e.target.closest('.snd')) return;
  if(e.target.closest('button,.cell,.mcard,.mc,.hole,.choice,.qopt')) sfx('click');
});

/* ===== المشاركة ونهاية الجولة ===== */
function share(text,url){
  url=url||location.href.split(/[?#]/)[0];
  const full=(PLAYER?`🎮 ${PLAYER.name} بيتحداك!\n`:'')+text;
  let b=$('shareBtn');
  if(!b){
    b=document.createElement('button'); b.id='shareBtn'; b.type='button'; b.className='btn share';
    b.textContent='📤 شارك نتيجتك';
    const t=$('taunt'), anchor=t && t.closest('.mascot:not(.float)');
    if(anchor) anchor.insertAdjacentElement('afterend',b); else document.querySelector('main').appendChild(b);
  }
  b.style.display='inline-block';
  b.onclick=async()=>{
    if(navigator.share){
      try{ await navigator.share({text:full,url:url}); return; }
      catch(e){ if(e.name==='AbortError') return; }
    }
    window.open('https://wa.me/?text='+encodeURIComponent(full+'\n'+url),'_blank','noopener');
  };
}
function hideShare(){ const b=$('shareBtn'); if(b) b.style.display='none'; }
function gameOver(kind,text,url){
  sfx(kind); buzz(kind); share(text,url); mascotMove(null,kind);
  /* بعد المكسب بشوية، زيكو يتحداه في حاجة تانية */
  clearTimeout(gameOver._t);
  const b=$('taunt'), before=b?b.textContent:'';
  if(kind==='win') gameOver._t=setTimeout(()=>{ if(b && b.textContent===before) say(pick(NUDGE)); },6000);
}

/* ===== اختيار الشخصية ===== */
function renderMe(){
  const nav=document.querySelector('header nav'); if(!nav) return;
  let b=nav.querySelector('.me');
  if(!b){ b=document.createElement('button'); b.type='button'; b.className='me'; b.title='غيّر شخصيتك'; b.onclick=openPicker; nav.insertBefore(b,nav.querySelector('.snd')); }
  b.innerHTML=PLAYER?avatar(PLAYER.c)+'<span>'+esc(PLAYER.name)+'</span>':'👤 <span>اختار شخصيتك</span>';
}
function openPicker(){
  if($('pickOv')) return;
  let chosen=PLAYER?PLAYER.c:null;
  const ov=document.createElement('div'); ov.id='pickOv'; ov.className='pick-ov';
  ov.innerHTML=`<div class="pick-box" role="dialog" aria-modal="true" aria-labelledby="pickT">
    <div class="m-face" style="margin:0 auto">${MONKEY}</div>
    <h2 id="pickT">أهلاً! أنا ${MASCOT} 🐒</h2>
    <p class="stats">أنا القرد الذكي بتاع الموقع، وهفضل معاك في كل لعبة. اختار شخصيتك واكتب اسمك عشان أعرف أشجعك... أو أتريق عليك 😏</p>
    <div class="chars" id="chars"></div>
    <input id="pickName" class="num" style="width:100%;max-width:300px" maxlength="15" placeholder="اسمك (من 2 لـ 15 حرف)" autocomplete="off">
    <div class="pick-err" id="pickErr"></div>
    <button class="btn" id="pickGo" type="button">يلا بينا 🚀</button><br>
    <button class="linkbtn" id="pickGuest" type="button">العب من غير اسم</button>
    <p class="stats" style="font-size:.8rem">اسمك وشخصيتك لاستخدام مرة واحدة: بيتنسوا أول ما تقفل الصفحة، ومش بيتسجلوا في أي مكان.</p>
  </div>`;
  document.body.appendChild(ov);
  const box=$('chars');
  Object.entries(CHARS).forEach(([id,[name,s]])=>{
    const b=document.createElement('button'); b.type='button';
    b.className='char'+(id===chosen?' sel':''); b.innerHTML=s+name;
    b.onclick=()=>{ chosen=id; box.querySelectorAll('.char').forEach(x=>x.classList.remove('sel')); b.classList.add('sel'); sfx('ok'); };
    box.appendChild(b);
  });
  const inp=$('pickName'); if(PLAYER && PLAYER.name!=='بطل') inp.value=PLAYER.name;
  const done=p=>{
    savePlayer(p); ov.remove(); renderMe(); sfx('win');
    say(`أهلاً يا {n}! 🐒 أنا ${MASCOT}، وهفضل وراك في كل لعبة. وريني شطارتك!`);
  };
  $('pickGo').onclick=()=>{
    const n=inp.value.trim().replace(/\s+/g,' ');
    if(!chosen){ $('pickErr').textContent='اختار شخصية الأول 👆'; return; }
    if(!/^[ء-يa-zA-Z0-9_ ]{2,15}$/.test(n)){ $('pickErr').textContent='الاسم من 2 لـ 15 حرف، عربي أو إنجليزي أو أرقام'; return; }
    done({name:n,c:chosen});
  };
  inp.addEventListener('keydown',e=>{ if(e.key==='Enter') $('pickGo').click(); });
  $('pickGuest').onclick=()=>done({name:'بطل',c:chosen||pick(Object.keys(CHARS))});
}

/* ===== الهيدر والفوتر ===== */
const LINKS=[['index.html','كل الألعاب'],['rooms.html','👥 العب مع صحابك'],['daily.html','📅 تحدي النهارده'],['stats.html','🏅 إنجازاتي'],['about.html','من نحن'],['contact.html','تواصل معنا']];
(function(){
  const h=document.querySelector('header'), f=document.querySelector('footer');
  if(h && !h.children.length) h.innerHTML='<a href="index.html" class="logo">🎮 عالم الألعاب</a><nav></nav>';
  const nav=h && h.querySelector('nav');
  if(nav){
    LINKS.forEach(([href,t])=>{
      if(!nav.querySelector(`a[href="${href}"]`)){ const a=document.createElement('a'); a.href=href; a.textContent=t; nav.appendChild(a); }
    });
    renderMe();
    const b=document.createElement('button'); b.type='button'; b.className='snd'; b.title='الصوت';
    const icon=()=>b.textContent=SOUND.on?'🔊':'🔇';
    b.onclick=()=>{ SOUND.on=!SOUND.on; store.set('sound',SOUND.on); icon(); sfx('click'); };
    icon(); nav.appendChild(b);
  }
  if(f && !f.children.length)
    f.innerHTML=`<a href="about.html">من نحن</a><a href="contact.html">تواصل معنا</a><a href="privacy.html">سياسة الخصوصية</a><a href="terms.html">الشروط والأحكام</a><p>© ${new Date().getFullYear()} عالم الألعاب</p>`;
})();

/* ===== زيكو جنب كل لعبة ===== */
(function(){
  const t=$('taunt');
  if(!t){
    if(PAGE!=='index') return;
    /* في الرئيسية: زيكو في الركن */
    const f=document.createElement('div'); f.className='mascot float';
    f.innerHTML=`<div class="m-face" title="${MASCOT}: دوس عليّا">${MONKEY}</div><div class="taunt bubble" id="taunt"></div>`;
    document.body.appendChild(f);
    f.querySelector('.m-face').onclick=()=>say(pick(JOKES));
    const d=store.get('daily',{days:{}});
    setTimeout(()=>{
      if($('pickOv')) return;
      say(d.days && d.days[today()]
        ? 'أهلاً تاني يا {n}! 🐒 هتلعب إيه النهارده؟'
        : 'أهلاً يا {n}! تحدي النهارده لسه مستنيك 📅 لو انت شاطر بجد ادخله 😏');
    },800);
    return;
  }
  const w=document.createElement('div'); w.className='mascot';
  w.innerHTML=`<div class="m-face" title="${MASCOT}: دوس عليّا">${MONKEY}</div>`;
  t.parentNode.insertBefore(w,t); w.appendChild(t); t.classList.add('bubble');
  w.querySelector('.m-face').onclick=()=>say(pick(JOKES));
})();

/* ===== قايمة "ألعاب تانية" ===== */
(function(){
  const box=$('others'); if(!box) return;
  GAMES.filter(g=>g[0]!==PAGE).forEach(([f,ic,name])=>{
    const a=document.createElement('a'); a.href=f+'.html';
    a.innerHTML=`<span class="ic">${ic}</span><span>${name}</span>`;
    box.appendChild(a);
  });
})();

/* ===== أول زيارة: اختار شخصيتك ===== */
/* بتفتح لوحدها في الرئيسية وصفحة الأوض بس، وفي باقي الصفحات فيه زرار "اختار شخصيتك" في الهيدر */
if(!PLAYER && !ROOM && ['index','rooms'].includes(PAGE)) openPicker();

/* ===== لو اللاعب سكت 30 ثانية، زيكو يناديه ===== */
let idleT=null;
function resetIdle(){ clearTimeout(idleT); idleT=setTimeout(()=>{ if(!$('pickOv')) say(pick(IDLE)); },30000); }
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,resetIdle));
resetIdle();

/* ===== إعلانات الألعاب (Google H5 Games Ads) =====
   مقفولة لحد ما تحط adsClient في config.js. الإعلان بيظهر بس بين الجولات
   (لما اللاعب يخلص جولة ويدوس "لعبة جديدة")، عمره ما بيقطع اللعب. */
const ADS=(typeof SITE!=='undefined' && /^ca-pub-\d{10,20}$/.test(SITE.adsClient||'') && !ROOM);
window.adsbygoogle=window.adsbygoogle||[];
function adBreak(o){ if(ADS) window.adsbygoogle.push(o); else if(o && typeof o.adBreakDone==='function') o.adBreakDone({breakStatus:'notReady'}); }
function adConfig(o){ if(ADS) window.adsbygoogle.push(o); }
if(ADS){
  const s=document.createElement('script'); s.async=true;
  s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+SITE.adsClient;
  s.setAttribute('data-ad-client',SITE.adsClient);
  if(SITE.adsTest) s.setAttribute('data-adbreak-test','on');
  s.crossOrigin='anonymous'; document.head.appendChild(s);
  adConfig({preloadAdBreaks:'on', sound:SOUND.on?'on':'off'});
}
let roundDone=false;
const _gameOver=gameOver;
gameOver=function(kind,text,url){ roundDone=true; return _gameOver(kind,text,url); };
document.addEventListener('click',e=>{
  const b=e.target.closest('button[onclick^="new"],button[onclick^="reset"],#again');
  if(!b || !roundDone) return;
  roundDone=false;
  let was=SOUND.on;
  adBreak({type:'next', name:'new-round',
    beforeAd(){ was=SOUND.on; SOUND.on=false; },
    afterAd(){ SOUND.on=was; }});
},true);

/* ===== تطبيق الموبايل (PWA) ===== */
if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost') && !ROOM){
  window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault(); installEvt=e;
  const nav=document.querySelector('header nav'); if(!nav || nav.querySelector('.install')) return;
  const b=document.createElement('button'); b.type='button'; b.className='install'; b.textContent='📲 نزّل التطبيق';
  b.onclick=async()=>{ if(!installEvt) return; installEvt.prompt(); await installEvt.userChoice.catch(()=>{}); installEvt=null; b.remove(); };
  nav.insertBefore(b,nav.querySelector('.me'));
});
window.addEventListener('appinstalled',()=>{ const b=document.querySelector('.install'); if(b) b.remove(); say('نزّلت التطبيق يا {n}! 🎉 دلوقتي تقدر تلعب حتى من غير نت'); });
