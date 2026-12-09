/* ===== common.js: أدوات مشتركة لكل صفحات الموقع ===== */
const GAMES=[
  ['xo','❌⭕','إكس أو'],['snake','🐍','الثعبان'],['memory','🧠','لعبة الذاكرة'],
  ['2048','🔢','2048'],['minesweeper','💣','كاسحة الألغام'],['sudoku','🧩','سودوكو'],
  ['guess','🎯','تخمين الرقم'],['rps','✊','حجرة ورقة مقص'],['mole','🐹','ضرب الخلد'],
  ['reaction','⚡','سرعة رد الفعل'],['quiz','❓','سؤال وجواب'],['words','🔤','كلمة السر']
];
const $=id=>document.getElementById(id);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const store={
  get(k,d){ try{ const v=localStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};
function say(t){ const e=$('taunt'); if(e) e.textContent=t; }
function fmt(sec){ const m=Math.floor(sec/60), s=sec%60; return m+':'+String(s).padStart(2,'0'); }

/* ===== أرقام عشوائية ثابتة (نفس الـ seed = نفس النتيجة) ===== */
function seeded(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function shuffle(arr,rnd){ rnd=rnd||Math.random; for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
function today(d){ d=d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function dateSeed(k){ return +k.replace(/-/g,''); }

/* ===== تعليقات تحمّس اللاعب ===== */
const MSG={
  lose:['جرب تاني، المرة الجاية حظك هيبقى أحسن 🍀','تقدر تجيب أحسن من كده، أنا متأكد 😏','قربت! جولة كمان؟ 🔁','ولا يهمك، الأبطال بيخسروا الأول 💪','دي كانت تسخينة بس... صح؟ 😉','مش هتسيبها كده، صح؟ يلا تاني 😤'],
  win:['حلو! بس المرة الجاية هتبقى أصعب 😈','برافو! تقدر تكررها؟ 🔥','مكسب نضيف! بس متفرحش أوي، جولة كمان 😎','أداء جامد! خلينا نشوف دي شطارة ولا حظ 😏'],
  record:['🏆 رقم قياسي جديد! بس أراهن إنك متقدرش تكسره تاني 😎','🏆 كسرت رقمك! عايز تشوف هتوصل لحد فين؟','🏆 أسطورة! بس الرقم ده لازم يتكسر برضه 😏','🏆 رقم جديد! كده رفعت المستوى على نفسك 😅'],
  draw:['تعادل! محدش فيكم عايز يستسلم 😄','تعادل... جولة الحسم؟ ⚔️','تعادل! المرة الجاية لازم حد يكسب 😤']
};
function welcome(best,txt,fallback){ say(best?`${txt}... النهارده هتكسره؟ 😏`:fallback); }
function judge(val,best,higher,unit){
  if(higher && val<=0) return {rec:false,msg:'صفر؟! 😅 دي كانت تسخينة... جرب تاني'};
  if(best==null || (higher?val>best:val<best))
    return {rec:true,msg:best==null?'🎯 أول رقم قياسي ليك! يلا نشوف هتكسره امتى 😏':pick(MSG.record)};
  const gap=Math.abs(best-val);
  if(gap===0) return {rec:false,msg:'نفس رقمك القياسي بالظبط! 😱 كان ناقصك حاجة صغيرة'};
  if(gap<=Math.max(2,Math.round(Math.abs(best)*0.15)))
    return {rec:false,msg:`فاضلك ${gap} ${unit} بس وتكسر رقمك! 🔥 جولة كمان؟`};
  return {rec:false,msg:pick(MSG.lose)};
}

/* ===== الأصوات والاهتزاز (من غير ملفات صوت) ===== */
const SOUND={on:store.get('sound',true)};
let actx=null;
const SFX={
  click:[[700,.04,'square',.04]],
  win:[[523,.12],[659,.12],[784,.22]],
  lose:[[392,.16,'triangle'],[294,.3,'triangle']],
  draw:[[440,.1],[440,.14]],
  ok:[[660,.08],[880,.14]],
  bad:[[200,.2,'sawtooth',.06]]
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

/* ===== زرار "شارك نتيجتك" ===== */
function share(text,url){
  url=url||location.href.split(/[?#]/)[0];
  let b=$('shareBtn');
  if(!b){
    b=document.createElement('button'); b.id='shareBtn'; b.type='button'; b.className='btn share';
    b.textContent='📤 شارك نتيجتك';
    const t=$('taunt');
    if(t) t.insertAdjacentElement('afterend',b); else document.querySelector('main').appendChild(b);
  }
  b.style.display='inline-block';
  b.onclick=async()=>{
    if(navigator.share){
      try{ await navigator.share({text:text,url:url}); return; }
      catch(e){ if(e.name==='AbortError') return; }
    }
    window.open('https://wa.me/?text='+encodeURIComponent(text+'\n'+url),'_blank','noopener');
  };
}
function hideShare(){ const b=$('shareBtn'); if(b) b.style.display='none'; }
/* نهاية أي جولة: صوت + اهتزاز + زرار مشاركة */
function gameOver(kind,text,url){ sfx(kind); buzz(kind); share(text,url); }

/* ===== الهيدر والفوتر ===== */
const LINKS=[['index.html','كل الألعاب'],['daily.html','📅 تحدي النهارده'],['stats.html','🏅 إنجازاتي'],['about.html','من نحن'],['contact.html','تواصل معنا']];
(function(){
  const h=document.querySelector('header'), f=document.querySelector('footer');
  if(h && !h.children.length) h.innerHTML='<a href="index.html" class="logo">🎮 عالم الألعاب</a><nav></nav>';
  const nav=h && h.querySelector('nav');
  if(nav){
    LINKS.forEach(([href,t])=>{
      if(!nav.querySelector(`a[href="${href}"]`)){ const a=document.createElement('a'); a.href=href; a.textContent=t; nav.appendChild(a); }
    });
    const b=document.createElement('button'); b.type='button'; b.className='snd'; b.title='الصوت';
    const icon=()=>b.textContent=SOUND.on?'🔊':'🔇';
    b.onclick=()=>{ SOUND.on=!SOUND.on; store.set('sound',SOUND.on); icon(); sfx('click'); };
    icon(); nav.appendChild(b);
  }
  if(f && !f.children.length)
    f.innerHTML=`<a href="about.html">من نحن</a><a href="contact.html">تواصل معنا</a><a href="privacy.html">سياسة الخصوصية</a><a href="terms.html">الشروط والأحكام</a><p>© ${new Date().getFullYear()} عالم الألعاب</p>`;
})();

/* ===== قايمة "ألعاب تانية" ===== */
(function(){
  const box=$('others'); if(!box) return;
  const here=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'');
  GAMES.filter(g=>g[0]!==here).forEach(([f,ic,name])=>{
    const a=document.createElement('a'); a.href=f+'.html';
    a.innerHTML=`<span class="ic">${ic}</span><span>${name}</span>`;
    box.appendChild(a);
  });
})();
