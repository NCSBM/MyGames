/* ===== egypt.js: محركات ليدو وباصرة للأوض (نفس النتيجة عند كل اللاعبين من نفس البذرة وسجل الحركات) ===== */
const LUDO={
  PATH:[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]],
  HOMEC:[[[7,1],[7,2],[7,3],[7,4],[7,5]],[[1,7],[2,7],[3,7],[4,7],[5,7]],[[7,13],[7,12],[7,11],[7,10],[7,9]],[[13,7],[12,7],[11,7],[10,7],[9,7]]],
  YARD:[[[1,1],[1,4],[4,1],[4,4]],[[1,10],[1,13],[4,10],[4,13]],[[10,10],[10,13],[13,10],[13,13]],[[10,1],[10,4],[13,1],[13,4]]],
  START:[0,13,26,39], SAFE:new Set([0,8,13,21,26,34,39,47]), DOT:['🔴','🟢','🟡','🔵'], DF:['⚀','⚁','⚂','⚃','⚄','⚅'],
  start(seed,n){ n=Math.max(2,Math.min(4,n|0)); const col=n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3];
    return {n,col,P:[0,1,2,3].map(()=>[-1,-1,-1,-1]),turn:0,die:0,rolled:false,sixes:0,winner:-1,rnd:seeded(seed|0||1),last:null}; },
  tIdx(c,k){ return (this.START[c]+k)%52; },
  can(s,p,i){ const k=s.P[s.col[p]][i]; if(k>=56) return false; if(k<0) return s.die===6; return k+s.die<=56; },
  moves(s,p){ return [0,1,2,3].filter(i=>this.can(s,p,i)); },
  pass(s){ s.turn=(s.turn+1)%s.n; s.rolled=false; s.sixes=0; },
  /* a: {t:'r'} ارمي | {t:'m',i} حرّك القطعة i | {t:'x'} تخطي لاعب خرج */
  act(s,p,a){
    if(s.winner>=0) return false;
    if(a.t==='x'){ s.last={p:s.turn,t:'x'}; this.pass(s); return true; }
    if(p!==s.turn) return false;
    if(a.t==='r'){ if(s.rolled) return false;
      s.die=1+Math.floor(s.rnd()*6); s.sixes=s.die===6?s.sixes+1:0; s.last={p,t:'r',d:s.die};
      if(s.sixes===3){ s.last.three=true; this.pass(s); return true; }
      const m=this.moves(s,p); if(!m.length){ s.last.none=true; this.pass(s); return true; }
      s.rolled=true; const c=s.col[p];
      if(new Set(m.map(i=>s.P[c][i])).size===1) this.move(s,p,m[0]);   /* حركة واحدة بس؟ تتعمل لوحدها */
      return true; }
    if(a.t==='m'){ const i=+a.i; if(!s.rolled||!(i>=0&&i<4)||!this.can(s,p,i)) return false; this.move(s,p,i); return true; }
    return false;
  },
  move(s,p,i){ const c=s.col[p], was=s.P[c][i], k=was<0?0:was+s.die; s.P[c][i]=k; let bonus=s.die===6, cap=-1;
    if(k<=50){ const t=this.tIdx(c,k); if(!this.SAFE.has(t)) s.col.forEach((q,qi)=>{ if(q===c) return; s.P[q].forEach((kq,j)=>{ if(kq>=0&&kq<=50&&this.tIdx(q,kq)===t){ s.P[q][j]=-1; bonus=true; cap=qi; } }); }); }
    if(k===56) bonus=true;
    s.last={p,t:'m',d:s.die,cap,home:k===56}; s.rolled=false;
    if(s.P[c].every(x=>x>=56)){ s.winner=p; return; }
    if(!bonus) this.pass(s);
  },
  home(s,p){ return s.P[s.col[p]].filter(k=>k>=56).length; },
  progress(s,p){ return s.P[s.col[p]].reduce((a,k)=>a+(k<0?0:k+1),0); },
  cell(c,i,k){ if(k<0) return this.YARD[c][i]; if(k<=50) return this.PATH[this.tIdx(c,k)]; if(k<56) return this.HOMEC[c][k-51]; return [7,7]; },
  /* رسم اللوحة: mine = رقم الكرسي بتاعي، fn = اسم الدالة اللي بتتنده لما أدوس على قطعة */
  html(s,mine,fn){
    const g=[]; for(let r=0;r<15;r++){ g.push([]); for(let c=0;c<15;c++){ let cls='c';
      if(r<6&&c<6) cls+=' b0'; else if(r<6&&c>8) cls+=' b1'; else if(r>8&&c>8) cls+=' b2'; else if(r>8&&c<6) cls+=' b3'; else if(r>=6&&r<=8&&c>=6&&c<=8) cls+=' ctr';
      g[r].push(cls); } }
    this.PATH.forEach(([r,c],i)=>{ g[r][c]='c t'+(this.SAFE.has(i)&&!this.START.includes(i)?' star':''); });
    this.START.forEach((t,p)=>{ const [r,c]=this.PATH[t]; g[r][c]='c s'+p; });
    this.HOMEC.forEach((l,p)=>l.forEach(([r,c])=>g[r][c]='c h'+p));
    const yard=new Set(); this.YARD.forEach(l=>l.forEach(([r,c])=>yard.add(r+','+c)));
    const myC=mine>=0?s.col[mine]:-1, mv=(mine>=0&&s.turn===mine&&s.rolled&&s.winner<0)?new Set(this.moves(s,mine)):new Set();
    const at={}; s.col.forEach(c=>s.P[c].forEach((k,i)=>{ if(k>=56) return; const [r,cc]=this.cell(c,i,k), key=r+','+cc; (at[key]=at[key]||[]).push([c,i]); }));
    let h=''; for(let r=0;r<15;r++) for(let c=0;c<15;c++){ const key=r+','+c, list=at[key]||[];
      h+=`<div class="${g[r][c]}">${yard.has(key)?'<span class="yard"></span>':''}`+list.map(([cc,i],n)=>{ const ok=cc===myC&&mv.has(i);
        return `<span class="tk p${cc}${ok?' mv':''}${n===1?' n2':n>=2?' n3':''}" ${ok?`onclick="${fn}(${i})"`:''}>${list.length>1&&n===list.length-1?list.length:''}</span>`; }).join('')+'</div>'; }
    return `<div class="ludo">${h}</div>`;
  }
};

/* ===== باصرة: 2 لـ 4 لاعبين، كل واحد لوحده، دور واحد (كوتشينة كاملة) ===== */
const BASRA={
  SU:['♠','♥','♦','♣'], RK:['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],
  /* الورقة رقم من 0 لـ 51: النوع = floor(x/13)، الرقم = x%13+1 */
  r:x=>x%13+1, s:x=>Math.floor(x/13), sevenD:x=>x===13*2+6,
  start(seed,n){ n=Math.max(2,Math.min(4,n|0)); const rnd=seeded(seed|0||1), deck=shuffle([...Array(52).keys()],rnd), table=[];
    while(table.length<4){ const c=deck.pop(); if(this.r(c)===11||this.sevenD(c)){ deck.unshift(c); continue; } table.push(c); }
    const s={n,deck,table,hands:Array.from({length:n},()=>[]),got:Array(n).fill(0),bas:Array(n).fill(0),turn:0,lastCap:-1,winner:-1,done:false,last:null};
    this.deal(s); return s; },
  deal(s){ for(let k=0;k<4;k++) for(let p=0;p<s.n;p++) if(s.deck.length) s.hands[p].push(s.deck.pop()); },
  capture(c,tb){ const R=this.r; if(!tb.length) return [];
    if(R(c)===11||this.sevenD(c)) return tb.slice();
    if(R(c)>10) return tb.filter(x=>R(x)===R(c));
    const same=tb.filter(x=>R(x)===R(c)), rest=tb.filter(x=>R(x)<R(c)&&R(x)<=10); let best=[];
    (function rec(i,pool,taken){ if(taken.length>best.length) best=taken.slice(); if(i>=pool.length) return;
      const others=pool.slice(i+1).map((x,k)=>i+1+k), n=Math.min(others.length,10);
      for(let m=0;m<(1<<n);m++){ let sum=R(pool[i]), idx=[i];
        for(let b=0;b<n;b++) if(m&(1<<b)){ sum+=R(pool[others[b]]); idx.push(others[b]); if(sum>R(c)) break; }
        if(sum===R(c)) rec(0,pool.filter((_,k)=>!idx.includes(k)),taken.concat(idx.map(k=>pool[k]))); }
      rec(i+1,pool,taken); })(0,rest,[]);
    return same.concat(best); },
  /* a: {t:'p',c} ارمي الورقة c | {t:'x'} لاعب خرج: صاحب الأوضة يرمي أول ورقة بداله */
  act(s,p,a){
    if(s.done) return false;
    let c;
    if(a.t==='x'){ p=s.turn; c=s.hands[p][0]; if(c===undefined) return false; }
    else { if(a.t!=='p'||p!==s.turn) return false; c=+a.c; }
    const h=s.hands[p], i=h.indexOf(c); if(i<0) return false;
    h.splice(i,1); const tb=s.table.slice(), cap=this.capture(c,tb), bas=tb.length>0&&cap.length===tb.length&&this.r(c)!==11;
    if(cap.length){ s.table=tb.filter(x=>!cap.includes(x)); s.got[p]+=cap.length+1; s.lastCap=p; if(bas) s.bas[p]++; }
    else s.table.push(c);
    s.last={p,c,cap,bas};
    if(s.hands.every(x=>!x.length)){ if(s.deck.length) this.deal(s); else return this.end(s),true; }
    s.turn=(s.turn+1)%s.n; return true;
  },
  end(s){ if(s.table.length&&s.lastCap>=0){ s.got[s.lastCap]+=s.table.length; s.table=[]; }
    const mx=Math.max(...s.got), most=s.got.filter(x=>x===mx).length===1?s.got.indexOf(mx):-1;
    s.pts=s.got.map((g,p)=>s.bas[p]*10+(p===most?30:0)); const best=Math.max(...s.pts);
    s.winner=s.pts.filter(x=>x===best).length===1?s.pts.indexOf(best):-1; s.done=true; },
  html(c,cls,on){ return `<span class="ec${this.s(c)===1||this.s(c)===2?' red':''}${cls?' '+cls:''}" ${on||''}><span>${this.RK[this.r(c)]}</span><span class="cs">${this.SU[this.s(c)]}</span></span>`; }
};
