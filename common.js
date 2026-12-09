/* ===== أدوات مشتركة لكل الألعاب ===== */
const GAMES=[
  ['xo','❌⭕','إكس أو'],['snake','🐍','الثعبان'],['memory','🧠','لعبة الذاكرة'],
  ['2048','🔢','2048'],['minesweeper','💣','كاسحة الألغام'],['sudoku','🧩','سودوكو'],
  ['guess','🎯','تخمين الرقم'],['rps','✊','حجرة ورقة مقص'],['mole','🐹','ضرب الخلد'],
  ['reaction','⚡','سرعة رد الفعل'],['quiz','❓','سؤال وجواب']
];
const $=id=>document.getElementById(id);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const store={
  get(k,d){ try{ const v=localStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};
function say(t){ const e=$('taunt'); if(e) e.textContent=t; }
function fmt(sec){ const m=Math.floor(sec/60), s=sec%60; return m+':'+String(s).padStart(2,'0'); }

/* تعليقات تحمّس اللاعب */
const MSG={
  lose:[
    'جرب تاني، المرة الجاية حظك هيبقى أحسن 🍀',
    'تقدر تجيب أحسن من كده، أنا متأكد 😏',
    'قربت! جولة كمان؟ 🔁',
    'ولا يهمك، الأبطال بيخسروا الأول 💪',
    'دي كانت تسخينة بس... صح؟ 😉',
    'مش هتسيبها كده، صح؟ يلا تاني 😤'
  ],
  win:[
    'حلو! بس المرة الجاية هتبقى أصعب 😈',
    'برافو! تقدر تكررها؟ 🔥',
    'مكسب نضيف! بس متفرحش أوي، جولة كمان 😎',
    'أداء جامد! خلينا نشوف دي شطارة ولا حظ 😏'
  ],
  record:[
    '🏆 رقم قياسي جديد! بس أراهن إنك متقدرش تكسره تاني 😎',
    '🏆 كسرت رقمك! عايز تشوف هتوصل لحد فين؟',
    '🏆 أسطورة! بس الرقم ده لازم يتكسر برضه 😏',
    '🏆 رقم جديد! كده رفعت المستوى على نفسك 😅'
  ],
  draw:[
    'تعادل! محدش فيكم عايز يستسلم 😄',
    'تعادل... جولة الحسم؟ ⚔️',
    'تعادل! المرة الجاية لازم حد يكسب 😤'
  ]
};

/* رسالة أول ما يفتح اللعبة */
function welcome(best,txt,fallback){ say(best?`${txt}... النهارده هتكسره؟ 😏`:fallback); }

/* يقارن النتيجة بالرقم القياسي ويرجّع تعليق
   higher=true لو الرقم الأكبر أحسن (نقط)، false لو الأصغر أحسن (وقت/محاولات) */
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

/* قايمة "ألعاب تانية" */
(function(){
  const box=$('others'); if(!box) return;
  const here=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'');
  GAMES.filter(g=>g[0]!==here).forEach(([f,ic,name])=>{
    const a=document.createElement('a'); a.href=f+'.html';
    a.innerHTML=`<span class="ic">${ic}</span><span>${name}</span>`;
    box.appendChild(a);
  });
})();
