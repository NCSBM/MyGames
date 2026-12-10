/* ===== sw.js: بيخلي الموقع يشتغل كتطبيق ومن غير نت =====
   كل ما تعدّل ملفات الموقع غيّر رقم VERSION عشان الأجهزة تاخد النسخة الجديدة */
const VERSION='gw-v38';
const FILES=[ "./", "2048.html", "404.html", "about.html", "backgammon.html", "blocks.html", "breakout.html", "bubble.html", "chess.html", "common.js", "config.js", "connect4.html", "contact.html", "daily.html", "dama.html", "dominoes.html", "dots.html", "favicon.svg", "fawazeer.html", "firebase-config.js", "fly.html", "gems.html", "guess.html", "hangout.html", "hangout.js", "hockey.html", "icon-192.png", "icon-512.png", "icon-maskable.png", "index.html", "koomi.html", "ladder.html", "lastcard.html", "mancala.html", "manifest.webmanifest", "math.html", "maze.html", "memory.html", "minesweeper.html", "mole.html", "parking.html", "party.js", "en/foxgeese.html", "foxgeese.html", "en/halma.html", "halma.html", "en/pigdice.html", "pigdice.html", "en/gofish.html", "gofish.html", "en/hilo.html", "hilo.html", "en/war.html", "war.html", "en/ultimatexo.html", "ultimatexo.html", "en/gomoku.html", "gomoku.html", "en/clock.html", "clock.html", "en/oddcolor.html", "oddcolor.html", "en/countdots.html", "countdots.html", "en/aim.html", "aim.html", "en/seqmem.html", "seqmem.html", "en/gridmem.html", "gridmem.html", "en/nummem.html", "nummem.html", "en/chimp.html", "chimp.html", "en/boxes.html", "boxes.html", "en/skyscrapers.html", "skyscrapers.html", "en/futoshiki.html", "futoshiki.html", "en/flood.html", "flood.html", "en/pegs.html", "pegs.html", "en/queens.html", "queens.html", "en/hanoi.html", "hanoi.html", "en/nonogram.html", "nonogram.html", "en/racer.html", "racer.html", "en/fruit.html", "fruit.html", "en/space.html", "space.html", "en/cross.html", "cross.html", "en/darts.html", "darts.html", "en/pong.html", "pong.html", "en/balloons.html", "balloons.html", "en/hoops.html", "hoops.html", "ships.html", "slide.html", "pipes.html", "lights.html", "code.html", "penalty.html", "egypt.js", "ludo.html", "basra.html", "shayeb.html", "seega.html", "casino.js", "casino2.js", "casino-local.html", "race.html", "privacy.html", "questions.js", "quiz.html", "reaction.html", "reversi.html", "room.js", "rooms.html", "rps.html", "simon.html", "snake.html", "solitaire.html", "sort.html", "stack.html", "stats.html", "stroop.html", "style.css", "sudoku.html", "terms.html", "tiles.html", "typing.html", "wordlink.html", "words.html", "words.js", "wordsearch.html", "xo.html", "en/2048.html", "en/404.html", "en/about.html", "en/ludo.html", "en/basra.html", "en/shayeb.html", "en/seega.html", "en/ships.html", "en/slide.html", "en/pipes.html", "en/lights.html", "en/code.html", "en/penalty.html", "en/backgammon.html", "en/blocks.html", "en/breakout.html", "en/bubble.html", "en/chess.html", "en/connect4.html", "en/contact.html", "en/dama.html", "en/dominoes.html", "en/dots.html", "en/fly.html", "en/gems.html", "en/guess.html", "en/hockey.html", "en/index.html", "en/koomi.html", "en/ladder.html", "en/lastcard.html", "en/mancala.html", "en/math.html", "en/maze.html", "en/memory.html", "en/minesweeper.html", "en/mole.html", "en/parking.html", "en/privacy.html", "en/reaction.html", "en/reversi.html", "en/rps.html", "en/simon.html", "en/snake.html", "en/solitaire.html", "en/sort.html", "en/stack.html", "en/stats.html", "en/stroop.html", "en/sudoku.html", "en/terms.html", "en/tiles.html", "en/xo.html" ];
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
