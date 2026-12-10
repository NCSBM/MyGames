/* ===== sw.js: بيخلي الموقع يشتغل كتطبيق ومن غير نت =====
   كل ما تعدّل ملفات الموقع غيّر رقم VERSION عشان الأجهزة تاخد النسخة الجديدة */
const VERSION='gw-v11';
const FILES=[ "./",   "2048.html",   "404.html",   "about.html",   "blocks.html",   "common.js",   "config.js",   "connect4.html",   "contact.html",   "daily.html",   "dominoes.html",   "favicon.svg",   "fawazeer.html",   "firebase-config.js",   "guess.html",   "icon-192.png",   "icon-512.png",   "icon-maskable.png",   "index.html",   "manifest.webmanifest",   "math.html",   "memory.html",   "minesweeper.html",   "mole.html",   "party.js",   "privacy.html",   "questions.js",   "quiz.html",   "reaction.html",   "room.js",   "rooms.html",   "rps.html",   "snake.html",   "solitaire.html",   "sort.html",   "stats.html",   "stroop.html",   "style.css",   "sudoku.html",   "terms.html",   "words.html",   "words.js",   "xo.html",  ];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
/* الأول من النت (عشان أي تحديث يظهر على طول)، ولو مفيش نت من النسخة المحفوظة */
self.addEventListener('fetch',e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=='GET' || u.origin!==location.origin) return;   /* Firebase والإعلانات ملهمش دعوة */
  e.respondWith(
    fetch(r).then(res=>{
      if(res.ok){ const copy=res.clone(); caches.open(VERSION).then(c=>c.put(r,copy)); }
      return res;
    }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html')))
  );
});
