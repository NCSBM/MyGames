/* ===== common.js: أدوات مشتركة لكل صفحات الموقع ===== */
const EN=document.documentElement.lang==='en';
const LG=(ar,en)=>EN?en:ar;   /* نص بالعربي ونفس النص بالإنجليزي */
/* الألعاب اللي ليها نسخة إنجليزي (الباقي معتمد على اللغة العربية) */
const EN_NAMES={xo:'Tic Tac Toe',snake:'Snake',memory:'Memory Match','2048':'2048',minesweeper:'Minesweeper',sudoku:'Sudoku',guess:'Guess the Number',rps:'Rock Paper Scissors',mole:'Whack-a-Mole',reaction:'Reaction Time',solitaire:'Solitaire',dominoes:'Dominoes',blocks:'Block Puzzle',sort:'Color Sort',connect4:'Four in a Row',math:'Quick Math',stroop:'Color or Word',ladder:'Snakes & Ladders',breakout:'Brick Breaker',bubble:'Bubble Shooter',tiles:'Tile Connect',parking:'Car Escape',backgammon:'Backgammon',maze:'Maze',simon:'Color Memory',lastcard:'Last Card',chess:'Chess',dama:'Dama',fly:'Flying Zico',dots:'Dots & Boxes',koomi:'Koomi Rummy',mancala:'Mancala',reversi:'Reversi',hockey:'Air Hockey',stack:'Stack Tower',gems:'Gems',ludo:'Ludo',basra:'Basra',shayeb:'Old King',seega:'Seega',ships:'Sea Battle',slide:'Sliding Numbers',pipes:'Connect the Pipes',lights:'Lights Off',code:'Code Breaker',penalty:'Penalty Shootout',racer:'Lane Racer',hoops:'Hoop Shot',balloons:'Balloon Pop',pong:'Table Tennis',darts:'Darts',cross:'Road Crossing',space:'Space Defender',fruit:'Fruit Chop',nonogram:'Picture Logic',hanoi:'Tower of Hanoi',queens:'Queens Puzzle',pegs:'Peg Jump',flood:'Color Flood',futoshiki:'Greater Than',skyscrapers:'Skyscrapers',boxes:'Box Pusher',chimp:'Chimp Test',nummem:'Number Memory',gridmem:'Grid Memory',seqmem:'Sequence Memory',aim:'Aim Trainer',countdots:'Dot Count',oddcolor:'Odd Color',clock:'Read the Clock',gomoku:'Five in a Row',ultimatexo:'Ultimate Tic Tac Toe',war:'Card War',hilo:'Higher or Lower',gofish:'Go Fish',pigdice:'Greedy Dice',halma:'Jump Race',foxgeese:'Fox and Geese',runner:'Zico Run',catch:'Fruit Catch',dodge:'Block Dodge',skyhop:'Sky Hop',archery:'Archery',minigolf:'Mini Golf',rocks:'Rock Blaster',wheel:'Wheel Throw',binary:'Binary Puzzle',magic:'Magic Square',mathgrid:'Math Grid',hitori:'Shade Numbers',picswap:'Picture Swap',lines:'Ball Lines',merge:'Drop Merge',laser:'Laser Mirrors',truefalse:'True or False',bigger:'Which Is Bigger?',nextnum:'Next Number',stopwatch:'Stop the Clock',emojiodd:'Odd Emoji Out',seennew:'Seen It Before?',pathmem:'Path Memory',rotation:'Mental Rotation',nim:'Last Stick',isolation:'Isolation',hex:'Hex',fivedice:'Five Dice',mill:'Mill',draughts:'Checkers',pyramid:'Pyramid Solitaire',golfsol:'Golf Solitaire',keepy:'Keepy Uppy',copter:'Cave Copter',zigzag:'Zig Zag',colorgate:'Color Gate',artillery:'Artillery',lightbikes:'Light Bikes',bowling:'Bowling',fishing:'Sea Fishing',hashi:'Bridges',tents:'Tents and Trees',lightup:'Light Up',minisudoku:'Mini Sudoku',rotatepic:'Rotate Picture',make10:'Make 10',flowlink:'Color Link',samegame:'Same Colour',capitals:'Capitals Quiz',timestables:'Times Tables Challenge',emojieq:'Emoji Equations',schulte:'Number Grid',arrows:'Arrow Focus',chainmath:'Chain Math',quicktap:'Quick Tap',mathpyr:'Number Pyramid',pool:'Pool',falldown:'Fall Down',gallery:'Shooting Gallery',lander:'Moon Lander',parachute:'Parachute',sumo:'Sumo Push',jumprope:'Jump Rope',frogleap:'Frog Leap',klotski:'Free the King',waterjugs:'Water Jugs',kakuro:'Cross Sums',treasure:'Treasure Hunt',spotdiff:'Spot the Difference',shadows:'Whose Shadow?',copypattern:'Copy the Pattern',colormix:'Colour Mix',tetro:'Falling Blocks',cheese:'Mouse and Cheese',push:'Warehouse Push',defend:'City Defense',rhythm:'Beat Tap',wordguess:'Guess the Word',anagram:'Unscramble',wordrain:'Word Rain',onepath:'One Thread',sumpair:'Sum Pairs',orbit:'Planet Orbit',lockpick:'Lock Picker',sequence:'Sequence Race',knightmoves:'Knight Jumps',sprint:'Sprint Race',balance:'Pole Balance',duel:'Speed Duel',gravflip:'Gravity Flip',minepath:'Mine Path',cps:'Tap Speed Test',oddword:'Odd Word Out',change:'Make Change',fogmaze:'Fog Maze',cups:'Cup Shuffle',bombpass:'Bomb Pass',redlight:'Red Light Green Light',missingletter:'Missing Letter',reverse:'Word Reverse',dicesum:'Dice Sum',angleguess:'Guess the Angle',colorpick:'Colour Match',linetrap:'Ball Trap',chainpop:'Chain Burst',critmass:'Atoms',gravshot:'Space Shot',sandwich:'Sandwich Shop',castle:'Castle Defense',curling:'Ice Stones',trains:'Train Switch',freecell:'FreeCell',spider:'Spider Solitaire',bigfish:'Hungry Fish',mahjong:'Mahjong',conquest:'Land Conquest',volley:'Net Ball',tanks:'Tank Arena',platform:'Kangaroo Quest',tarneeb:'Tarneeb',tripeaks:'Tri Peaks',hearts:'Hearts',ski:'Ski Slalom',pinball:'Pinball',factory:'Sweet Factory',crowns:'Colour Crowns',marbles:'Marble Chain',circuit:'Circuit Racing',bridge:'Stick Bridge',worms:'Worm Arena',paint:'Paint the Maze',rects:'Rectangles',boxing:'Ring King',headball:'Header Football',jetpack:'Jet Zico',swing:'Jungle Swing',loop:'Fence Loop',tablut:'King\'s Escape',yukon:'Yukon',carrom:'Carrom',bombmaze:'Bomb Maze',airport:'Control Tower',twocars:'Two Cars',speedcards:'Speed Cards',hidato:'Number Trail',mosaic:'Mosaic',aquarium:'Aquarium',dominosa:'Domino Puzzle',woodcut:'Log Chopper',hillcar:'Hill Car',elevator:'Elevator',slimes:'Jelly Takeover',common4:'Shared Trait',suguru:'Different Neighbours',kropki:'Dots and Numbers',pinwheel:'Pin Wheel',breakthru:'Breakthrough',wallclimb:'Wall Climber',climber:'Rich and Poor',tiltball:'Tilt Ball',digger:'Gem Mine',homerun:'Big Hit',traffic:'Traffic Light',jigsaw:'Jigsaw Sudoku',magnets:'Magnets',twistfive:'Twist Five',doubt:'Doubt',lasso:'Farm Cowboy',tennis:'Tennis',dunk:'Flying Dunk',colorwar:'Colour War',fortythieves:'Forty Thieves',thermo:'Thermometer',ballbricks:'Number Bricks',konane:'Stone Jump',ninetynine:'Ninety Nine',fleet:'Hidden Fleet',rollblock:'Rolling Block',firerescue:'Cat Rescue',missiles:'Plane Escape',tilestep:'Dark Tiles',gather:'Gather Together',fortress:'Card Fortress',fruitdrop:'Fruit Merge Drop',hook:'Gold Hook',burger:'Burger Shop',frogtongue:'Frog Tongue',untangle:'Untangle Lines',twinzones:'Twin Zones',slant:'Slant Lines',fourtraits:'Four Traits',wallrace:'Wall Race',cardrow:'Row of Ten',keeper:'Goalkeeper',tunnel:'Tunnel Spin',fitshape:'Fit the Shape',ballblast:'Ball Cannon',farm:'Zico Farm',paperplane:'Paper Plane',mirrorwalk:'Mirror Walk',tenmatch:'Ten or Twin',trix:'Trix',xo3d:'Tic Tac Toe 3D',trackball:'Track the Balls',halfcut:'Cut It Right',weights:'Cell Weights',sliderow:'Row Shift',neighbours:'Neighbours Solitaire',pincer:'Pincer',sheep:'Sheep Dog',juggler:'Juggler',delivery:'Delivery Rider',firehose:'Fire Hose',crossout:'Cross Out',cagesudoku:'Cage Sudoku',waiter:'Waiter Memory',snap:'Snap',firstcapture:'First Capture',bumper:'Bumper Cars',trampoline:'Trampoline',pipeflow:'Pipe Rush',hidpairs:'Hidden Pairs',cubecount:'Cube Count',president:'President',loa:'Gather Together',hungryhole:'Hungry Hole',snowball:'Snowball Fight',submarine:'Submarine Hunt',gemmaze:'Gem Maze',snaketrail:'Hidden Snake',scorpion:'Scorpion Solitaire',bigeats:'Big Eats Small',cipher:'Secret Saying',piano:'Zico’s Piano',heli:'Rescue Helicopter',bottleflip:'Bottle Flip',tugwar:'Tug of War',islands:'Islands and Sea',acesup:'Aces Up',surakarta:'Capture Loops',strings:'Tangled Strings',wordgroups:'Word Groups',iceslide:'Penguin Slide',candles:'Birthday Candles',penguinhill:'Penguin Hills',jumpmaze:'Jump Maze',symmetry:'Mirror Half',kingscorner:'Kings’ Corner',kayles:'Last Pin',emojiword:'Emoji Words',opposite:'Do the Opposite',cansknock:'Knock the Cans',freekick:'Free Kick',sumlines:'Weighted Sums',calcsol:'Calculation Solitaire',carexit:'Car Exit',wordladder:'Word Ladder',numline:'Number Line',cleaner:'Window Cleaner',boomerang:'Boomerang',wrecker:'Wrecking Ball',magicstar:'Magic Star',gapsol:'Gaps Solitaire',orderchaos:'Order and Chaos',beework:'Busy Bee',rowing:'Rowing Race',alphasort:'Alphabet Sort'};
const GAMES_AR=[
  ['xo','❌⭕','إكس أو'],['snake','🐍','الثعبان'],['memory','🧠','لعبة الذاكرة'],
  ['2048','🔢','2048'],['minesweeper','💣','كاسحة الألغام'],['sudoku','🧩','سودوكو'],
  ['guess','🎯','تخمين الرقم'],['rps','✊','حجرة ورقة مقص'],['mole','🐹','ضرب الخلد'],
  ['reaction','⚡','سرعة رد الفعل'],['quiz','❓','سؤال وجواب'],['words','🔤','كلمة السر'],
  ['solitaire','🃏','كوتشينة سوليتير'],['dominoes','🁡','دومينو'],['blocks','🟦','بلوك بازل'],['sort','🧪','فرز الألوان'],
  ['connect4','🔴','أربعة في صف'],['math','🧮','حساب سريع'],['stroop','🎨','لون ولا كلمة'],
  ['ladder','🐍','سلم وتعبان'],['wordlink','🧩','كلمات من حروف'],['typing','⌨️','سرعة الكتابة'],
  ['breakout','🧱','كسر الطوب'],['bubble','🫧','الفقاعات'],['tiles','🀄','توصيل البلاطات'],['parking','🚗','طلّع العربية'],['backgammon','🎲','الطاولة'],['maze','🌀','المتاهة'],['simon','🟢','افتكر الألوان'],['lastcard','🃏','آخر كارت'],
  ['chess','♟️','شطرنج'],['dama','⚪','الضامة'],['fly','🐵','زيكو الطاير'],['dots','🔴','المربعات'],['koomi','🃏','كومي'],
  ['mancala','🫘','المنقلة'],['reversi','⚫','ريفيرسي'],['hockey','🏒','هوكي الطاولة'],['stack','🏗️','البرج'],['gems','💎','الجواهر'],['wordsearch','🔎','دوّر على الكلمة'],
  ['ludo','🎲','ليدو'],['basra','🂡','باصرة'],['shayeb','👴','الشايب'],['seega','🪨','السيجة'],
  ['ships','🚢','حرب السفن'],['slide','🔢','الأرقام المنزلقة'],['pipes','💧','توصيل المواسير'],['lights','💡','طفّي النور'],['code','🔐','اكسر الشفرة'],['penalty','⚽','ضربات جزاء'],
  ['racer','🏎️','سباق العربيات'],
  ['hoops','🏀','رمي السلة'],
  ['balloons','🎈','فرقع البلالين'],
  ['pong','🏓','تنس الطاولة'],
  ['darts','🎯','السهام'],
  ['cross','🐔','عدّي الشارع'],
  ['space','🚀','حرب الفضاء'],
  ['fruit','🍉','قطّع الفاكهة'],
  ['nonogram','🖼️','لغز الصور'],
  ['hanoi','🗼','برج هانوي'],
  ['queens','👑','الملكات'],
  ['pegs','🔵','قفز الأحجار'],
  ['flood','🌈','لوّن اللوحة'],
  ['futoshiki','⚖️','أكبر وأصغر'],
  ['skyscrapers','🏙️','ناطحات السحاب'],
  ['boxes','📦','ادفع الصناديق'],
  ['chimp','🐒','اختبار الشمبانزي'],
  ['nummem','🔢','ذاكرة الأرقام'],
  ['gridmem','🟦','ذاكرة المربعات'],
  ['seqmem','💡','ذاكرة الترتيب'],
  ['aim','🎯','تدريب التصويب'],
  ['countdots','🔵','عدّ النقط'],
  ['oddcolor','🎨','اللون المختلف'],
  ['clock','🕰️','اقرا الساعة'],
  ['gomoku','⚫','خمسة في صف'],
  ['ultimatexo','#️⃣','XO الكبيرة'],
  ['war','⚔️','حرب الكوتشينة'],
  ['hilo','🔼','أعلى ولا أوطى'],
  ['gofish','🎣','صيد السمك'],
  ['pigdice','🎲','النرد الطماع'],
  ['halma','🟢','القفز'],
  ['foxgeese','🦊','الثعلب والوز'],
  ['runner','🏃','زيكو الجري'],
  ['catch','🧺','اصطاد الفاكهة'],
  ['dodge','🟥','اهرب من المكعبات'],
  ['skyhop','🦘','النطّاط'],
  ['archery','🏹','الرماية'],
  ['minigolf','⛳','الجولف الصغير'],
  ['rocks','☄️','صخور الفضاء'],
  ['wheel','🎯','سهام الدولاب'],
  ['binary','🔵','اللغز الثنائي'],
  ['magic','✨','المربع السحري'],
  ['mathgrid','➗','حساب الشبكة'],
  ['hitori','⬛','ظلّل الأرقام'],
  ['picswap','🖼️','الصورة المتقطعة'],
  ['lines','🟣','رص الكور'],
  ['merge','🔢','دمج الأرقام'],
  ['laser','🔦','مرايات الليزر'],
  ['truefalse','✔️','صح ولا غلط'],
  ['bigger','⚖️','مين أكبر؟'],
  ['nextnum','🔢','كمّل السلسلة'],
  ['stopwatch','⏱️','وقّف الساعة'],
  ['emojiodd','🔍','اطلع الغريب'],
  ['seennew','👁️','شفته قبل كده؟'],
  ['pathmem','🧭','افتكر الطريق'],
  ['rotation','🔄','الدوران الذهني'],
  ['nim','🪵','آخر عود'],
  ['isolation','♛','اعزل خصمك'],
  ['hex','⬡','السداسي'],
  ['fivedice','🎲','الخمس زهرات'],
  ['mill','⚪','الطاحونة'],
  ['draughts','🔴','الداما الإنجليزي'],
  ['pyramid','🔺','سوليتير الهرم'],
  ['golfsol','⛳','سوليتير الجولف'],
  ['keepy','⚽','تنطيط الكورة'],
  ['copter','🚁','الهليكوبتر'],
  ['zigzag','〰️','الطريق المتعرج'],
  ['colorgate','🌈','بوابة الألوان'],
  ['artillery','💣','المدفعية'],
  ['lightbikes','🏍️','دراجات النور'],
  ['bowling','🎳','البولينج'],
  ['fishing','🎣','صيد البحر'],
  ['hashi','🌉','الكباري'],
  ['tents','⛺','الخيام والشجر'],
  ['lightup','💡','نوّر الأوضة'],
  ['minisudoku','6️⃣','سودوكو صغير'],
  ['rotatepic','🔃','لف الصورة'],
  ['make10','🔟','جمع 10'],
  ['flowlink','🔗','وصّل الألوان'],
  ['samegame','🟪','كسّر المجموعات'],
  ['capitals','🏛️','العواصم'],
  ['timestables','✖️','تحدي جدول الضرب'],
  ['emojieq','🍎','معادلات الإيموجي'],
  ['schulte','🔢','جدول الأرقام'],
  ['arrows','⬅️','السهم اللي في النص'],
  ['chainmath','➕','الحساب المتسلسل'],
  ['quicktap','👆','اضغط بسرعة'],
  ['mathpyr','🔺','هرم الأرقام'],
  ['pool','🎱','البلياردو'],
  ['falldown','⚪','انزل لتحت'],
  ['gallery','🎯','ميدان الرماية'],
  ['lander','🚀','الهبوط على القمر'],
  ['parachute','🪂','الباراشوت'],
  ['sumo','🤼','السومو'],
  ['jumprope','🪢','نط الحبل'],
  ['frogleap','🐸','قفزة الضفدع'],
  ['klotski','👑','طلّع الملك'],
  ['waterjugs','🪣','الجرادل'],
  ['kakuro','➕','الكاكورو'],
  ['treasure','💰','دوّر على الكنز'],
  ['spotdiff','🔍','اكتشف الفرق'],
  ['shadows','👤','ظل مين؟'],
  ['copypattern','🎨','انسخ الرسمة'],
  ['colormix','🧪','امزج الألوان'],
  ['tetro','🧱','الكتل الساقطة'],
  ['cheese','🐭','الفار والجبنة'],
  ['push','📦','عامل المخزن'],
  ['defend','☄️','حماية المدينة'],
  ['rhythm','🎵','ضربة الإيقاع'],
  ['wordguess','🔤','خمّن الكلمة'],
  ['anagram','🔀','فكّ الحروف'],
  ['wordrain','🌧️','مطر الكلمات'],
  ['onepath','🧵','خيط واحد'],
  ['sumpair','➕','ثنائي المجموع'],
  ['orbit','🪐','مدار الكوكب'],
  ['lockpick','🔐','فتح القفل'],
  ['sequence','🔢','سباق المتتاليات'],
  ['knightmoves','♞','قفزات الحصان'],
  ['sprint','🏃','سباق الجري'],
  ['balance','🤹','اتزان العصاية'],
  ['duel','⚡','مبارزة السرعة'],
  ['gravflip','🔄','قلب الجاذبية'],
  ['minepath','💣','ممر الألغام'],
  ['cps','👆','اختبار سرعة الدوس'],
  ['oddword','🕵️','الكلمة الغريبة'],
  ['change','💰','الباقي'],
  ['fogmaze','🌫️','متاهة الضباب'],
  ['cups','🥤','الكوب الضايع'],
  ['bombpass','💣','القنبلة المتنقلة'],
  ['redlight','🚦','نور أحمر نور أخضر'],
  ['missingletter','🔠','الحرف الناقص'],
  ['reverse','🪞','الكلمة المقلوبة'],
  ['dicesum','🎲','مجموع النرد'],
  ['angleguess','📐','قدّر الزاوية'],
  ['colorpick','🎨','نفس اللون'],
  ['linetrap','🧱','احبس الكور'],
  ['chainpop','🎆','الانفجار المتسلسل'],
  ['critmass','⚛️','الذرّات'],
  ['gravshot','🛰️','رمية الفضا'],
  ['sandwich','🥪','محل الساندوتشات'],
  ['castle','🏰','دفاع القلعة'],
  ['curling','🥌','حجارة الجليد'],
  ['trains','🚂','محوّل القطارات'],
  ['freecell','🃏','فري سيل'],
  ['spider','🕷️','سوليتير العنكبوت'],
  ['bigfish','🐠','السمكة الجعانة'],
  ['mahjong','🀄','ماهجونج'],
  ['conquest','🗺️','فتح الأراضي'],
  ['volley','🏐','كورة الشبكة'],
  ['tanks','💥','ساحة الدبابات'],
  ['platform','🦘','كنغر المغامرات'],
  ['tarneeb','♠️','طرنيب'],
  ['tripeaks','⛰️','القمم الثلاثة'],
  ['hearts','♥️','ورق القلوب'],
  ['ski','⛷️','التزلج على الجليد'],
  ['pinball','🎱','بينبول'],
  ['factory','🍰','مصنع الحلويات'],
  ['crowns','👑','التيجان الملونة'],
  ['marbles','🔮','سلسلة البلي'],
  ['circuit','🏎️','سباق الحلبة'],
  ['bridge','🌉','جسر العصاية'],
  ['worms','🪱','ساحة الديدان'],
  ['paint','🖌️','دهان المتاهة'],
  ['rects','🔲','قسّم المستطيلات'],
  ['boxing','🥊','ملك الحلبة'],
  ['headball','⚽','كورة الراس'],
  ['jetpack','🚀','زيكو النفّاث'],
  ['swing','🐒','قرد الغابة'],
  ['loop','➰','السور المتصل'],
  ['tablut','🤴','هروب الملك'],
  ['yukon','🏔️','سوليتير يوكن'],
  ['carrom','🔘','كيرم'],
  ['bombmaze','💣','متاهة القنابل'],
  ['airport','✈️','برج المراقبة'],
  ['twocars','🚗','عربيتين'],
  ['speedcards','⚡','سباق الورق'],
  ['hidato','🐾','طريق الأرقام'],
  ['mosaic','🧩','فسيفساء'],
  ['aquarium','🐠','حوض السمك'],
  ['dominosa','🔢','لغز الدومينو'],
  ['woodcut','🪓','الحطّاب'],
  ['hillcar','🚙','عربية التلال'],
  ['elevator','🛗','الأسانسير'],
  ['slimes','🟢','غزو الهلام'],
  ['common4','🔷','الصفة المشتركة'],
  ['suguru','🏘️','الجيران المختلفين'],
  ['kropki','⚪','النقط والأرقام'],
  ['pinwheel','🎡','الدوّارة'],
  ['breakthru','🏁','الاختراق'],
  ['wallclimb','🧗','متسلق الحيطان'],
  ['climber','👑','الوزير والفقير'],
  ['tiltball','🪩','الكورة المايلة'],
  ['digger','⛏️','منجم الجواهر'],
  ['homerun','⚾','ضربة المضرب'],
  ['traffic','🚦','إشارة المرور'],
  ['jigsaw','🗺️','سودوكو القطع'],
  ['magnets','🧲','المغناطيسات'],
  ['twistfive','🌀','الخمسة اللفّافة'],
  ['doubt','🤥','الشك'],
  ['lasso','🤠','كاوبوي المزرعة'],
  ['tennis','🎾','تنس'],
  ['dunk','🏀','سلة على الطاير'],
  ['colorwar','🎨','حرب الألوان'],
  ['fortythieves','🏺','سوليتير الأربعين'],
  ['thermo','🌡️','الترمومتر'],
  ['ballbricks','🔴','كسّر الأرقام'],
  ['konane','🪨','نطة الحجارة'],
  ['ninetynine','💯','تسعة وتسعين'],
  ['fleet','⚓','الأسطول المستخبي'],
  ['rollblock','🧱','المكعب المتشقلب'],
  ['firerescue','🚒','إنقاذ القطط'],
  ['missiles','🛩️','هروب الطيارة'],
  ['tilestep','🎹','البلاط الغامق'],
  ['gather','🤝','لمّ الشمل'],
  ['fortress','🏯','قلعة الورق'],
  ['fruitdrop','🍉','دمج الفواكه'],
  ['hook','🪝','خطاف الدهب'],
  ['burger','🍔','محل البرجر'],
  ['frogtongue','🐸','لسان الضفدع'],
  ['untangle','🕸️','فك العقدة'],
  ['twinzones','👯','توأم المناطق'],
  ['slant','📐','الخطوط المايلة'],
  ['fourtraits','🎭','أربع صفات'],
  ['wallrace','🚧','حيطان وطريق'],
  ['cardrow','🔟','رص العشرة'],
  ['keeper','🧤','حارس المرمى'],
  ['tunnel','🌀','النفق'],
  ['fitshape','🔲','ركّب الشكل'],
  ['ballblast','🧨','مدفع الكور'],
  ['farm','🌽','مزرعة زيكو'],
  ['paperplane','🪁','طيارة الورق'],
  ['mirrorwalk','🪞','مشي المراية'],
  ['tenmatch','🔗','عشرة أو زيه'],
  ['trix','🃏','تركس'],
  ['xo3d','🧊','XO أربع أدوار'],
  ['trackball','👀','تابع الكور'],
  ['halfcut','🔪','اقسمها صح'],
  ['weights','🏋️','أوزان الخانات'],
  ['sliderow','↔️','لف الصفوف'],
  ['neighbours','🏘️','سوليتير الجيران'],
  ['pincer','🦀','الكماشة'],
  ['sheep','🐑','الراعي والخرفان'],
  ['juggler','🤹','البهلوان'],
  ['delivery','🛵','الدليفري'],
  ['firehose','🧯','خرطوم المطافي'],
  ['crossout','✂️','اشطب الأرقام'],
  ['cagesudoku','🪤','سودوكو الأقفاص'],
  ['waiter','🤵','الجرسون'],
  ['snap','🖐️','خطف الورق'],
  ['firstcapture','⚫','أول أسر'],
  ['bumper','🚙','عربيات التصادم'],
  ['trampoline','🤸','الترامبولين'],
  ['pipeflow','🚰','المية جاية'],
  ['hidpairs','👯','الأزواج المستخبية'],
  ['cubecount','🧊','عد المكعبات'],
  ['president','🎩','الريس'],
  ['loa','🫂','لمّ الشمل'],
  ['hungryhole','🕳️','الحفرة الجعانة'],
  ['snowball','☃️','حرب كور التلج'],
  ['submarine','⚓','صيد الغواصات'],
  ['gemmaze','💎','متاهة الجواهر'],
  ['snaketrail','🐍','الثعبان المستخبي'],
  ['scorpion','🦂','سوليتير العقرب'],
  ['bigeats','🐡','الكبير يبلع الصغير'],
  ['cipher','🔐','المثل المشفّر'],
  ['piano','🎹','بيانو زيكو'],
  ['heli','🚁','هليكوبتر الإنقاذ'],
  ['bottleflip','🍾','قلبة الإزازة'],
  ['tugwar','🪢','شد الحبل'],
  ['islands','🏝️','الجزر والبحر'],
  ['acesup','🅰️','سوليتير الآسات'],
  ['surakarta','➰','حلقات الأسر'],
  ['strings','🧵','الخيوط المتشابكة'],
  ['wordgroups','🧩','كوّن المجموعات'],
  ['iceslide','⛸️','تزحلق البطريق'],
  ['candles','🎂','شموع التورتة'],
  ['penguinhill','🐧','بطريق التلال'],
  ['jumpmaze','🦘','متاهة النط'],
  ['symmetry','🦋','النص التاني'],
  ['kingscorner','♚','ركن الملوك'],
  ['kayles','🎳','آخر قطعة بولينج'],
  ['emojiword','😺','خمّن من الإيموجي'],
  ['opposite','🔃','اعمل العكس'],
  ['cansknock','🥫','وقّع العلب'],
  ['freekick','🥅','ضربة حرة'],
  ['sumlines','➕','مجاميع الصفوف'],
  ['calcsol','🧮','سوليتير الحساب'],
  ['carexit','🚙','خرّج عربياتك'],
  ['wordladder','🔡','سلم الكلمات'],
  ['numline','📍','حط الرقم مكانه'],
  ['cleaner','🧽','منضّف الشبابيك'],
  ['boomerang','🍎','البوميرانج'],
  ['wrecker','🏗️','كورة الهدم'],
  ['magicstar','🌟','النجمة السحرية'],
  ['gapsol','🃏','سوليتير الفراغات'],
  ['orderchaos','🌪️','النظام والفوضى'],
  ['beework','🐝','النحلة الشغّالة'],
  ['rowing','🚣','سباق التجديف'],
  ['alphasort','🔤','رتّب أبجدي']
];
const GAMES=EN?GAMES_AR.filter(g=>EN_NAMES[g[0]]).map(g=>[g[0],g[1],EN_NAMES[g[0]]]):GAMES_AR;
const PAGE=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'')||'index';
const $=id=>document.getElementById(id);
/* وضع الدوري: اللعبة مفتوحة جوه league.html ببداية ثابتة لليوم، ومن غير ما تلمس أرقام اللاعب المحفوظة */
const D3=(()=>{ const q=new URLSearchParams(location.search); if(!q.has('d3')||window.parent===window) return null; return {seed:+q.get('d3')||1,cap:Math.max(10,+q.get('cap')||180),puz:q.get('k')==='t',mem:Object.fromEntries((q.get('p')||'').split(',').filter(Boolean).map(s=>{ const [k,v]=s.split(':'); return [k,+v]; })),best:null,t0:performance.now(),done:false}; })();
const MRND=Math.random;
if(D3){ let a=D3.seed; Math.random=()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const pick=a=>a[Math.floor(Math.random()*a.length)], mpick=a=>a[Math.floor(MRND()*a.length)];   /* mpick لكلام زيكو بس، عشان ميغيّرش عشوائية اللعبة */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const store={
  get(k,d){ if(D3&&!['theme','sound'].includes(k)) return k in D3.mem?JSON.parse(JSON.stringify(D3.mem[k])):d; try{ const v=localStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ if(D3&&!['theme','sound'].includes(k)){ D3.mem[k]=v; if(/Best$/.test(k)&&typeof v==='number') D3.best=v; return; } try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};
/* الثيمات: الكرتوني هو الافتراضي، والتغيير بيتحفظ على الجهاز */
const GW_THEMES=[['cartoon','🎨 كرتوني','🎨 Cartoon'],['classic','🌙 داكن','🌙 Dark'],['light','☀️ فاتح','☀️ Light'],['egypt','🏺 مصري','🏺 Egyptian']];
let GW_THEME=store.get('theme','classic'); if(!GW_THEMES.some(t=>t[0]===GW_THEME)) GW_THEME='classic';
document.documentElement.dataset.theme=GW_THEME;
function setTheme(k){ if(!GW_THEMES.some(t=>t[0]===k)) return; GW_THEME=k; store.set('theme',k); document.documentElement.dataset.theme=k; const b=document.getElementById('themeB'); if(b) b.textContent=GW_THEMES.find(t=>t[0]===k)[EN?2:1]; }
/* إيقاف مؤقت للألعاب اللي بتتحرك لوحدها (زرار أو حرف P)، وبيقف تلقائي لو خرجت من التابة */
const GWP={paused:false,_i:false,
  init(){ if(this._i||ROOM) return; this._i=true;
    const b=document.createElement('button'); b.type='button'; b.id='pauseB'; b.onclick=()=>GWP.toggle(); document.body.appendChild(b); this.set(false);
    document.addEventListener('keydown',e=>{ if((e.key==='p'||e.key==='P')&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')) GWP.toggle(); });
    document.addEventListener('visibilitychange',()=>{ if(document.hidden) GWP.set(true); }); },
  set(v){ this.paused=v; const b=document.getElementById('pauseB'); if(b) b.textContent=v?LG('▶️ كمّل (P)','▶️ Resume (P)'):LG('⏸️ وقفة (P)','⏸️ Pause (P)'); document.body.classList.toggle('gw-paused',v); },
  toggle(){ this.set(!this.paused); } };
window.GWP=GWP;

/* ملء الشاشة: زرار على صفحات الألعاب (بيستخدم Fullscreen API ولو مش مدعوم بيخفي الهيدر والفوتر بس) */
(function(){
  function go(){
    if(!GAMES.some(g=>g[0]===PAGE)||ROOM||EMBED||D3||document.getElementById('fsB')) return;
    const b=document.createElement('button'); b.type='button'; b.id='fsB';
    const de=document.documentElement;
    const isFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
    const paint=()=>{ const on=document.body.classList.contains('gw-fs'); b.textContent=on?LG('✖ خروج','✖ Exit'):LG('⛶ ملء الشاشة','⛶ Full screen'); };
    function enter(){ document.body.classList.add('gw-fs'); const r=de.requestFullscreen||de.webkitRequestFullscreen; if(r){ try{ const p=r.call(de); if(p&&p.catch) p.catch(()=>{}); }catch(e){} } paint(); }
    function leave(){ document.body.classList.remove('gw-fs'); if(isFs()){ const x=document.exitFullscreen||document.webkitExitFullscreen; try{ const p=x.call(document); if(p&&p.catch) p.catch(()=>{}); }catch(e){} } paint(); }
    b.onclick=()=>document.body.classList.contains('gw-fs')?leave():enter();
    const sync=()=>{ if(!isFs()&&document.body.classList.contains('gw-fs')&&b.dataset.native==='1'){ document.body.classList.remove('gw-fs'); } b.dataset.native=isFs()?'1':''; paint(); };
    document.addEventListener('fullscreenchange',sync); document.addEventListener('webkitfullscreenchange',sync);
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.body.classList.contains('gw-fs')&&!isFs()) leave(); });
    document.body.appendChild(b); paint();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();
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
/* وضع السباق (كازينو الألعاب): نفس صفحة اللعبة الأصلية بهدف قصير، وأول ما يوصل للهدف بيبعت الوقت للأوضة */
const RACE=ROOM&&RQ.has('race')?Math.max(1,+RQ.get('race')||1):0, RACE_T0=performance.now();
/* شريط السباق: يوضح للمتسابق المطلوب منه وهو وصل لفين، ويبلّغ الأوضة بالتقدم */
const RACE_HINT={reaction:'دوس أول ما اللون يقلب أخضر 🟢 (الدوس بدري مش بيتحسب)',math:'جاوب المسائل صح',emojiodd:'لاقي الإيموجي المختلف',stroop:'دوس على لون الحبر مش الكلمة',typing:'اكتب الكلمات صح',schulte:'دوس الأرقام بالترتيب من 1'};
function racePage(){ return (location.pathname.split('/').pop()||'').replace('.html',''); }
function raceStep(n,goal){
  if(!RACE) return; goal=Math.max(1,goal||RACE); n=Math.max(0,Math.min(+n||0,goal));
  const b=document.getElementById('raceBar'); if(b){ b.querySelector('.rb-n').textContent=n+' من '+goal; b.querySelector('em').style.width=(n*100/goal)+'%'; }
  if(window.parent!==window) parent.postMessage({type:'gw-progress',n:n,goal:goal},'/');
}
if(RACE) document.addEventListener('DOMContentLoaded',()=>{
  const p=racePage(), h=RACE_HINT[p]; if(!h) return;
  const b=document.createElement('div'); b.id='raceBar'; b.className='race-bar';
  b.innerHTML='<b>🏁 سباق!</b> <span>'+h+'</span> <b class="rb-n">'+(p==='schulte'?'':'0 من '+RACE)+'</b><i><em></em></i>';
  const m=document.querySelector('main')||document.body; m.insertBefore(b,m.firstChild);
});
function raceDone(){ if(!RACE||raceDone.d) return; raceDone.d=1; const bb=document.getElementById('raceBar'); if(bb) bb.classList.add('done'); const s=(performance.now()-RACE_T0)/1000; roomFinish(Math.round(s*10),'⏱️ '+s.toFixed(1)+' ث'); }
const EMBED=!ROOM&&RQ.has('embed')&&window.parent!==window;   /* اللعبة مفتوحة جوه سيرفر الصحاب */
if(EMBED||D3) document.body.classList.add('in-embed');
if(D3) document.body.classList.add('in-d3');
function d3End(kind){ if(!D3||D3.done||(D3.puz&&kind!=='win'&&kind!=='cap')) return; D3.done=true; const s=(performance.now()-D3.t0)/1000; let v=D3.best; if(!D3.puz&&kind==='cap') try{ v=typeof sc==='number'?sc:typeof score==='number'?score:v; }catch(e){} parent.postMessage({type:'gw-d3',val:D3.puz?Math.round(s*10)/10:(v||0),win:kind==='win'},'/'); }
if(D3) setTimeout(()=>d3End('cap'),D3.cap*1000);

/* ===== زيكو: شخصية الموقع ===== */
const MASCOT=LG('زيكو','Zico');
/* {n} بيتبدل باسم اللاعب */
const MSG=EN?{
  lose:['Try again, {n}. Better luck next time 🍀','You can do better than that, {n}. I know it 😏','So close! One more round? 🔁','No worries, {n}. Champions lose first 💪','That was just a warm-up... right? 😉'],
  win:['Nice one, {n}! Next time will be harder 😈','Bravo, {n}! Can you do it again? 🔥','Clean win! Don\'t celebrate yet, one more round 😎','Wow, {n}! I might change my mind about you 😂','Nice! Skill or luck? Show me again 😏'],
  record:['🏆 New record! Bravo, {n}... bet you can\'t beat it again 😎','🏆 You broke your record, {n}! I\'m proud of you... a little 😏','🏆 Legend! I\'ll build you a statue made of bananas 🍌','🏆 New record! You just raised the bar on yourself, {n} 😅'],
  draw:['A draw! Nobody wants to give up 😄','A draw... decider round, {n}? ⚔️','A draw! I was betting on you, by the way 🐒']
}:{
  lose:['جرب تاني يا {n}، المرة الجاية حظك هيبقى أحسن 🍀','تقدر تجيب أحسن من كده يا {n}، أنا متأكد 😏','قربت! جولة كمان؟ 🔁','ولا يهمك يا {n}، الأبطال بيخسروا الأول 💪','دي كانت تسخينة بس... صح؟ 😉','هتسيبها كده يا {n}؟ ده أنا قرد وعندي كرامة أكتر من كده 🐒','حتى أنا بقع من على الشجرة ساعات... قوم تاني 🌳'],
  win:['شاطر يا {n}! بس المرة الجاية هتبقى أصعب 😈','برافو عليك يا {n}! تقدر تكررها؟ 🔥','مكسب نضيف! بس متفرحش أوي، جولة كمان 😎','الله عليك يا {n}! كده أنا هغير رأيي فيك 😂','حلو! بس دي شطارة ولا حظ؟ وريني تاني 😏'],
  record:['🏆 رقم قياسي جديد! برافو يا {n}... بس أراهنك متكسروش تاني 😎','🏆 كسرت رقمك يا {n}! أنا فخور بيك... شوية 😏','🏆 أسطورة! هعمللك تمثال من الموز 🍌','🏆 رقم جديد! كده رفعت المستوى على نفسك يا {n} 😅'],
  draw:['تعادل! محدش فيكم عايز يستسلم 😄','تعادل... جولة الحسم يا {n}؟ ⚔️','تعادل! أنا كنت مراهن عليك على فكرة 🐒']
};
const NUDGE=EN?['If you\'re really good, {n}, try a hard Sudoku 😏','Too easy? Try Car Escape level 20 🚗','Want to be a legend? Go unlock the remaining badges 🏅','Bet you can\'t beat the computer at Tic Tac Toe 5 times in a row 😈','Backgammon against the computer is waiting... if you dare 🎲']:[
  'لو انت شاطر بجد يا {n}، وريني هتعمل إيه في سودوكو صعب 😏',
  'كده سهلة عليك؟ تحدي النهارده مستنيك 📅',
  'طب ما تجرب كلمة السر يا {n}؟ دي مش لأي حد 🔤',
  'عايز تبقى أسطورة؟ روح شوف الأوسمة اللي لسه مقفولة 🏅',
  'أراهنك متعرفش تكسب الكمبيوتر في إكس أو 5 مرات ورا بعض 😈',
  'سؤال وجواب الصعب مستنيك... لو قدّه 🤓'
];
const IDLE=EN?['Hey {n}, did you fall asleep? 😴','I\'m bored... let\'s play 🐒','{n}! The game won\'t play itself 😂','If you\'re not playing, give me the phone and I\'ll play 🙈']:['إيه يا {n}؟ نمت؟ 😴','أنا زهقت... يلا نلعب 🐒','يا {n}! اللعبة مش هتلعب نفسها 😂','لو مش هتلعب، اديني الموبايل وأنا ألعب 🙈'];
const JOKES=EN?['I\'m a smart monkey... but I still peel bananas from the wrong end 🍌','Stop poking me, I\'m not a button 🙈','Tip: in 2048 keep your biggest tile in a corner 🛋️','They asked me the best game. I said: the one I win 😎','Tip: in Minesweeper, a 1 next to a corner usually tells you where the mine is 💣','Why was the computer cold? It left its Windows open 🪟','Why did the banana go to the doctor? It wasn\'t peeling well 🍌😂']:[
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
const CHAR_EN={lion:'Roary',cat:'Apricot',fox:'Slick',panda:'Bamboo',rabbit:'Hoppy',robot:'Gear',alien:'Cosmo',ninja:'Swift',frog:'Croaky',dino:'Dino',owl:'Night Owl',penguin:'Frosty'};
function avatar(id){ return Object.prototype.hasOwnProperty.call(CHARS,id)?CHARS[id][1]:''; }

/* ===== زيكو بيتكلم ===== */
function say(t,mood){
  const e=$('taunt'); if(!e) return;
  const txt=(t||'').replace(/\{n\}/g,PLAYER?PLAYER.name:LG('بطل','Champ'));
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
function welcome(best,txt,fallback){ say(best?LG(`${txt}... النهارده هتكسره يا {n}؟ 😏`,`${txt}... will you beat it today, {n}? 😏`):fallback); }
function judge(val,best,higher,unit){
  if(higher && val<=0) return {rec:false,msg:LG('صفر؟! 😅 دي كانت تسخينة يا {n}... جرب تاني','Zero?! 😅 That was a warm-up, {n}... try again')};
  if(best==null || (higher?val>best:val<best))
    return {rec:true,msg:best==null?LG('🎯 أول رقم قياسي ليك يا {n}! يلا نشوف هتكسره امتى 😏','🎯 Your first record, {n}! Let\'s see when you beat it 😏'):mpick(MSG.record)};
  const gap=Math.abs(best-val);
  if(gap===0) return {rec:false,msg:LG('نفس رقمك القياسي بالظبط! 😱 كان ناقصك حاجة صغيرة يا {n}','Exactly your record! 😱 So close, {n}')};
  if(gap<=Math.max(2,Math.round(Math.abs(best)*0.15)))
    return {rec:false,msg:LG(`فاضلك ${gap} ${unit} بس وتكسر رقمك يا {n}! 🔥 جولة كمان؟`,`Just ${gap} ${unit} away from your record, {n}! 🔥 One more?`)};
  return {rec:false,msg:mpick(MSG.lose)};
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
  const full=(PLAYER?LG(`🎮 ${PLAYER.name} بيتحداك!\n`,`🎮 ${PLAYER.name} challenges you!\n`):'')+text;
  let b=$('shareBtn');
  if(!b){
    b=document.createElement('button'); b.id='shareBtn'; b.type='button'; b.className='btn share';
    b.textContent=LG('📤 شارك نتيجتك','📤 Share your score');
    /* الزرار بييجي في آخر منطقة اللعب (بعد "لعبة جديدة")، قبل الإعلان وطريقة اللعب */
    const m=document.querySelector('main'), wrap=document.createElement('div'); wrap.className='share-wrap'; wrap.appendChild(b);
    const before=m&&m.querySelector(':scope > .ad-slot, :scope > section.howto, :scope > .howto');
    if(before) before.insertAdjacentElement('beforebegin',wrap); else if(m) m.appendChild(wrap);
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
  if(D3){ d3End(kind); return; }
  sfx(kind); buzz(kind); share(text,url); mascotMove(null,kind);
  /* بعد المكسب بشوية، زيكو يتحداه في حاجة تانية */
  clearTimeout(gameOver._t);
  const b=$('taunt'), before=b?b.textContent:'';
  if(kind==='win') gameOver._t=setTimeout(()=>{ if(b && b.textContent===before) say(mpick(NUDGE)); },6000);
}

/* ===== اختيار الشخصية ===== */
function renderMe(){
  const nav=document.querySelector('header nav'); if(!nav) return;
  let b=nav.querySelector('.me');
  if(!b){ b=document.createElement('button'); b.type='button'; b.className='me'; b.title=LG('غيّر شخصيتك','Change your character'); b.onclick=openPicker; nav.insertBefore(b,nav.querySelector('.snd')); }
  b.innerHTML=PLAYER?avatar(PLAYER.c)+'<span>'+esc(PLAYER.name)+'</span>':LG('👤 <span>اختار شخصيتك</span>','👤 <span>Pick a character</span>');
}
function openPicker(){
  if($('pickOv')) return;
  let chosen=PLAYER?PLAYER.c:null;
  const ov=document.createElement('div'); ov.id='pickOv'; ov.className='pick-ov';
  ov.innerHTML=`<div class="pick-box" role="dialog" aria-modal="true" aria-labelledby="pickT">
    <div class="m-face" style="margin:0 auto">${MONKEY}</div>
    <h2 id="pickT">${LG('أهلاً! أنا','Hi! I\'m')} ${MASCOT} 🐒</h2>
    <p class="stats">${LG('أنا القرد الذكي بتاع الموقع، وهفضل معاك في كل لعبة. اختار شخصيتك واكتب اسمك عشان أعرف أشجعك... أو أتريق عليك 😏','I\'m the site\'s smart monkey, and I\'ll be with you in every game. Pick a character and type your name so I can cheer you on... or tease you 😏')}</p>
    <div class="chars" id="chars"></div>
    <input id="pickName" class="num" style="width:100%;max-width:300px" maxlength="15" placeholder="${LG('اسمك (من 2 لـ 15 حرف)','Your name (2 to 15 letters)')}" autocomplete="off">
    <div class="pick-err" id="pickErr"></div>
    <button class="btn" id="pickGo" type="button">${LG('يلا بينا 🚀','Let\'s go 🚀')}</button><br>
    <button class="linkbtn" id="pickGuest" type="button">${LG('العب من غير اسم','Play without a name')}</button>
    <p class="stats" style="font-size:.8rem">${LG('اسمك وشخصيتك لاستخدام مرة واحدة: بيتنسوا أول ما تقفل الصفحة، ومش بيتسجلوا في أي مكان.','Your name and character are for this visit only: they\'re forgotten when you close the page and never saved anywhere.')}</p>
  </div>`;
  document.body.appendChild(ov);
  const box=$('chars');
  Object.entries(CHARS).forEach(([id,[name,s]])=>{
    const b=document.createElement('button'); b.type='button';
    b.className='char'+(id===chosen?' sel':''); b.innerHTML=s+(EN?CHAR_EN[id]:name);
    b.onclick=()=>{ chosen=id; box.querySelectorAll('.char').forEach(x=>x.classList.remove('sel')); b.classList.add('sel'); sfx('ok'); };
    box.appendChild(b);
  });
  const inp=$('pickName'); if(PLAYER && PLAYER.name!=='بطل'&&PLAYER.name!=='Champ') inp.value=PLAYER.name;
  const done=p=>{
    savePlayer(p); ov.remove(); renderMe(); sfx('win');
    say(LG(`أهلاً يا {n}! 🐒 أنا ${MASCOT}، وهفضل وراك في كل لعبة. وريني شطارتك!`,`Hi {n}! 🐒 I\'m ${MASCOT}, and I\'ll be right behind you in every game. Show me what you\'ve got!`));
  };
  $('pickGo').onclick=()=>{
    const n=inp.value.trim().replace(/\s+/g,' ');
    if(!chosen){ $('pickErr').textContent=LG('اختار شخصية الأول 👆','Pick a character first 👆'); return; }
    if(!/^[ء-يa-zA-Z0-9_ ]{2,15}$/.test(n)){ $('pickErr').textContent=LG('الاسم من 2 لـ 15 حرف، عربي أو إنجليزي أو أرقام','Name must be 2 to 15 letters or numbers'); return; }
    done({name:n,c:chosen});
  };
  inp.addEventListener('keydown',e=>{ if(e.key==='Enter') $('pickGo').click(); });
  $('pickGuest').onclick=()=>done({name:LG('بطل','Champ'),c:chosen||mpick(Object.keys(CHARS))});
}

/* ===== الهيدر والفوتر ===== */
const LINKS=EN?[['index.html','All games'],['league.html','🏆 Friends league'],['stats.html','🏅 My badges'],['about.html','About'],['contact.html','Contact']]:[['index.html','كل الألعاب'],['league.html','🏆 دوري الشلة'],['rooms.html','👥 العب مع صحابك'],['daily.html','📅 تحدي النهارده'],['stats.html','🏅 إنجازاتي'],['about.html','من نحن'],['contact.html','تواصل معنا']];
/* لينك اللغة التانية: لو الصفحة ليها نسخة إنجليزي يروح لها، وإلا يروح للرئيسية */
const EN_PAGES=['index','league','about','contact','privacy','terms','stats','404'].concat(Object.keys(EN_NAMES));
const LANG_HREF=EN?'../'+(PAGE==='index'?'index':PAGE)+'.html':'en/'+(EN_PAGES.includes(PAGE)?PAGE:'index')+'.html';
(function(){
  const h=document.querySelector('header'), f=document.querySelector('footer');
  if(h && !h.children.length) h.innerHTML=`<a href="index.html" class="logo">🎮 ${LG('عالم الألعاب','Games World')}</a><nav></nav>`;
  const nav=h && h.querySelector('nav');
  if(nav){
    LINKS.forEach(([href,t])=>{
      if(!nav.querySelector(`a[href="${href}"]`)){ const a=document.createElement('a'); a.href=href; a.textContent=t; nav.appendChild(a); }
    });
    if(!ROOM){ const lg=document.createElement('a'); lg.href=LANG_HREF; lg.className='lang'; lg.textContent=LG('🌐 English','🌐 العربية'); lg.hreflang=LG('en','ar'); nav.appendChild(lg); }
    renderMe();
    const b=document.createElement('button'); b.type='button'; b.className='snd'; b.title=LG('الصوت','Sound');
    const icon=()=>b.textContent=SOUND.on?'🔊':'🔇';
    b.onclick=()=>{ SOUND.on=!SOUND.on; store.set('sound',SOUND.on); icon(); sfx('click'); };
    icon(); nav.appendChild(b);
    const tb=document.createElement('button'); tb.type='button'; tb.id='themeB'; tb.title=LG('غيّر الثيم','Change theme');
    const menu=document.createElement('div'); menu.id='themeMenu'; menu.hidden=true;
    menu.innerHTML=GW_THEMES.map(t=>`<button type="button" data-t="${t[0]}">${t[EN?2:1]}</button>`).join('');
    menu.onclick=e=>{ const k=e.target.dataset&&e.target.dataset.t; if(!k) return; setTheme(k); menu.hidden=true; sfx('click'); };
    tb.onclick=e=>{ e.stopPropagation(); menu.hidden=!menu.hidden; };
    document.addEventListener('click',e=>{ if(!menu.contains(e.target)&&e.target!==tb) menu.hidden=true; });
    nav.appendChild(tb); nav.appendChild(menu); setTheme(GW_THEME);
  }
  if(f && !f.children.length)
    f.innerHTML=EN?`<a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms</a><p>© ${new Date().getFullYear()} Games World</p>`:`<a href="about.html">من نحن</a><a href="contact.html">تواصل معنا</a><a href="privacy.html">سياسة الخصوصية</a><a href="terms.html">الشروط والأحكام</a><p>© ${new Date().getFullYear()} عالم الألعاب</p>`;
})();

/* ===== زيكو جنب كل لعبة ===== */
(function(){
  const t=$('taunt');
  if(!t){
    if(PAGE!=='index') return;
    /* في الرئيسية: زيكو في الركن */
    const f=document.createElement('div'); f.className='mascot float';
    f.innerHTML=`<div class="m-face" title="${MASCOT}: ${LG('دوس عليّا','tap me')}">${MONKEY}</div><div class="taunt bubble" id="taunt"></div>`;
    document.body.appendChild(f);
    f.querySelector('.m-face').onclick=()=>say(mpick(JOKES));
    const d=store.get('daily',{days:{}});
    setTimeout(()=>{
      if($('pickOv')) return;
      say(EN?'Welcome, {n}! 🐒 What are we playing today?':d.days && d.days[today()]
        ? 'أهلاً تاني يا {n}! 🐒 هتلعب إيه النهارده؟'
        : 'أهلاً يا {n}! تحدي النهارده لسه مستنيك 📅 لو انت شاطر بجد ادخله 😏');
    },800);
    return;
  }
  const w=document.createElement('div'); w.className='mascot';
  w.innerHTML=`<div class="m-face" title="${MASCOT}: ${LG('دوس عليّا','tap me')}">${MONKEY}</div>`;
  t.parentNode.insertBefore(w,t); w.appendChild(t); t.classList.add('bubble');
  w.querySelector('.m-face').onclick=()=>say(mpick(JOKES));
})();

/* ===== الشرح تحت اللعبة: 3 سطور بس و"عرض المزيد" ===== */
document.querySelectorAll('.howto').forEach(sec=>{
  const h=sec.querySelector('h2'), body=document.createElement('div'); body.className='howto-body clamp';
  [...sec.childNodes].forEach(n=>{ if(n!==h) body.appendChild(n); }); sec.appendChild(body);
  const b=document.createElement('button'); b.className='more-btn'; b.type='button'; b.textContent=LG('عرض المزيد ⌄','Show more ⌄');
  b.onclick=()=>{ const o=body.classList.toggle('clamp'); b.textContent=o?LG('عرض المزيد ⌄','Show more ⌄'):LG('عرض أقل ⌃','Show less ⌃'); };
  sec.appendChild(b);
  requestAnimationFrame(()=>{ if(body.scrollHeight<=body.clientHeight+4){ body.classList.remove('clamp'); b.remove(); } });
});

/* ===== الرومات الجانبية في الرئيسية: صوت بس، والألعاب مقفولة طول ما انت في روم ===== */
(function(){
  const vs=$('vside'); if(!vs||EN||EMBED) return;
  document.body.classList.add('has-vside');
  const fr=$('vframe'), load=()=>{ if(!fr.getAttribute('src')) fr.src='hangout.html?embed=1&side=1'; };
  const DESK=window.matchMedia('(min-width:1000px)');
  window.openVside=()=>{ load(); if(DESK.matches&&document.body.classList.contains('vhide')) return toggleVpin(); document.body.classList.toggle('vopen'); };
  /* زرار التثبيت: يخفي/يظهر عمود الرومات على الكمبيوتر، والاختيار بيتحفظ */
  window.toggleVpin=()=>{ const h=document.body.classList.toggle('vhide'); try{ localStorage.setItem('gw-vhide',h?'1':''); }catch(e){} if(!h) load(); };
  try{ if(localStorage.getItem('gw-vhide')==='1') document.body.classList.add('vhide'); }catch(e){}
  if(DESK.matches) load();
  window.addEventListener('message',e=>{ if(e.origin!==location.origin||e.source!==fr.contentWindow||!e.data||e.data.type!=='gw-voice') return;
    document.body.classList.toggle('voice-lock',!!e.data.on); });
  /* طول ما انت في روم: العب مع صحابك وسيرفر الصحاب والكازينو مقفولين، وباقي الألعاب بتفتح جوه الصفحة عشان الصوت ميقطعش */
  const ov=document.createElement('div'); ov.className='vplay'; ov.innerHTML='<div class="vplay-bar"><b id="vpName"></b><button type="button" id="vpClose">✕ اقفل اللعبة</button></div><iframe id="vpFrame" title="اللعبة" allow="fullscreen"></iframe>';
  document.body.appendChild(ov);
  $('vpClose').onclick=()=>{ ov.classList.remove('on'); $('vpFrame').src='about:blank'; };
  document.addEventListener('click',e=>{
    if(!document.body.classList.contains('voice-lock')) return;
    const a=e.target.closest('a[href]'); if(!a||a.target==='_blank') return;
    const href=a.getAttribute('href')||''; if(href.startsWith('#')) return;
    const page=href.split(/[?#]/)[0].replace(/\.html$/,'');
    e.preventDefault(); e.stopPropagation();
    if(['rooms','hangout','casino-local'].includes(page)||!/^[a-z0-9-]+$/.test(page)){ sfx('bad'); say('انت في روم صوت يا {n} 🎧 اخرج من الروم الأول عشان تفتح دي'); return; }
    const g=GAMES.find(x=>x[0]===page); $('vpName').textContent=g?g[1]+' '+g[2]:(a.textContent||'').trim().slice(0,30);
    $('vpFrame').src=page+'.html?embed=1'; ov.classList.add('on'); sfx('click');
  },true);
})();

/* ===== الأقسام، وقايمة "ألعاب تانية"، وآخر ألعاب لعبتها ===== */
const GAME_CATS=EN?{action:'⚡ Action',puzzle:'🧩 Puzzles',brain:'🧠 Brain & Memory',words:'🔤 Words & Trivia',board:'🎲 Board & Cards'}:{action:'⚡ أكشن وسرعة',puzzle:'🧩 ألغاز وتفكير',brain:'🧠 ذاكرة وتركيز',words:'🔤 كلمات ومعلومات',board:'🎲 ألعاب الترابيزة'};
const GAME_CAT={'snake':'action','breakout':'action','bubble':'action','mole':'action','reaction':'action','2048':'puzzle','sudoku':'puzzle','minesweeper':'puzzle','sort':'puzzle','blocks':'puzzle','parking':'puzzle','tiles':'puzzle','maze':'puzzle','guess':'puzzle','memory':'brain','simon':'brain','math':'brain','stroop':'brain','quiz':'words','words':'words','wordlink':'words','typing':'words','daily':'words','fawazeer':'words','backgammon':'board','lastcard':'board','dominoes':'board','solitaire':'board','ladder':'board','connect4':'board','xo':'board','rps':'board','chess':'board','dama':'board','koomi':'board','dots':'board','fly':'action','mancala':'board','reversi':'board','hockey':'action','stack':'action','gems':'puzzle','wordsearch':'words','ludo':'board','basra':'board','shayeb':'board','seega':'board','ships':'board','slide':'puzzle','pipes':'puzzle','lights':'puzzle','code':'brain','penalty':'action','racer':'action','hoops':'action','balloons':'action','pong':'action','darts':'action','cross':'action','space':'action','fruit':'action','nonogram':'puzzle','hanoi':'puzzle','queens':'puzzle','pegs':'puzzle','flood':'puzzle','futoshiki':'puzzle','skyscrapers':'puzzle','boxes':'puzzle','chimp':'brain','nummem':'brain','gridmem':'brain','seqmem':'brain','aim':'brain','countdots':'brain','oddcolor':'brain','clock':'brain','gomoku':'board','ultimatexo':'board','war':'board','hilo':'board','gofish':'board','pigdice':'board','halma':'board','foxgeese':'board','runner':'action','catch':'action','dodge':'action','skyhop':'action','archery':'action','minigolf':'action','rocks':'action','wheel':'action','binary':'puzzle','magic':'puzzle','mathgrid':'puzzle','hitori':'puzzle','picswap':'puzzle','lines':'puzzle','merge':'puzzle','laser':'puzzle','truefalse':'brain','bigger':'brain','nextnum':'brain','stopwatch':'brain','emojiodd':'brain','seennew':'brain','pathmem':'brain','rotation':'brain','nim':'board','isolation':'board','hex':'board','fivedice':'board','mill':'board','draughts':'board','pyramid':'board','golfsol':'board','keepy':'action','copter':'action','zigzag':'action','colorgate':'action','artillery':'action','lightbikes':'action','bowling':'action','fishing':'action','hashi':'puzzle','tents':'puzzle','lightup':'puzzle','minisudoku':'puzzle','rotatepic':'puzzle','make10':'puzzle','flowlink':'puzzle','samegame':'puzzle','capitals':'brain','timestables':'brain','emojieq':'brain','schulte':'brain','arrows':'brain','chainmath':'brain','quicktap':'brain','mathpyr':'brain','pool':'action','falldown':'action','gallery':'action','lander':'action','parachute':'action','sumo':'action','jumprope':'action','frogleap':'action','klotski':'puzzle','waterjugs':'puzzle','kakuro':'puzzle','treasure':'brain','spotdiff':'brain','shadows':'brain','copypattern':'brain','colormix':'brain','tetro':'puzzle','cheese':'action','push':'puzzle','defend':'action','rhythm':'action','wordguess':'words','anagram':'words','wordrain':'words','onepath':'puzzle','sumpair':'brain','orbit':'action','lockpick':'action','sequence':'brain','knightmoves':'puzzle','sprint':'action','balance':'action','duel':'action','gravflip':'action','minepath':'brain','cps':'action','oddword':'words','change':'brain','fogmaze':'puzzle','cups':'brain','bombpass':'action','redlight':'action','missingletter':'words','reverse':'words','dicesum':'brain','angleguess':'brain','colorpick':'brain','linetrap':'action','chainpop':'action','critmass':'board','gravshot':'puzzle','sandwich':'brain','castle':'action','curling':'board','trains':'action','freecell':'board','spider':'board','bigfish':'action','mahjong':'puzzle','conquest':'board','volley':'action','tanks':'action','platform':'action','tarneeb':'board','tripeaks':'board','hearts':'board','ski':'action','pinball':'action','factory':'action','crowns':'puzzle','marbles':'action','circuit':'action','bridge':'action','worms':'action','paint':'puzzle','rects':'puzzle','boxing':'action','headball':'action','jetpack':'action','swing':'action','loop':'puzzle','tablut':'board','yukon':'board','carrom':'board','bombmaze':'action','airport':'action','twocars':'action','speedcards':'board','hidato':'puzzle','mosaic':'puzzle','aquarium':'puzzle','dominosa':'puzzle','woodcut':'action','hillcar':'action','elevator':'action','slimes':'board','common4':'board','suguru':'puzzle','kropki':'puzzle','pinwheel':'action','breakthru':'board','wallclimb':'action','climber':'board','tiltball':'action','digger':'action','homerun':'action','traffic':'action','jigsaw':'puzzle','magnets':'puzzle','twistfive':'board','doubt':'board','lasso':'action','tennis':'action','dunk':'action','colorwar':'board','fortythieves':'board','thermo':'puzzle','ballbricks':'action','konane':'board','ninetynine':'board','fleet':'puzzle','rollblock':'puzzle','firerescue':'action','missiles':'action','tilestep':'action','gather':'board','fortress':'board','fruitdrop':'puzzle','hook':'action','burger':'action','frogtongue':'action','untangle':'puzzle','twinzones':'puzzle','slant':'puzzle','fourtraits':'board','wallrace':'board','cardrow':'board','keeper':'action','tunnel':'action','fitshape':'puzzle','ballblast':'action','farm':'action','paperplane':'action','mirrorwalk':'puzzle','tenmatch':'puzzle','trix':'board','xo3d':'board','trackball':'brain','halfcut':'brain','weights':'puzzle','sliderow':'puzzle','neighbours':'board','pincer':'board','sheep':'action','juggler':'action','delivery':'action','firehose':'action','crossout':'puzzle','cagesudoku':'puzzle','waiter':'brain','snap':'board','firstcapture':'board','bumper':'action','trampoline':'action','pipeflow':'puzzle','hidpairs':'puzzle','cubecount':'brain','president':'board','loa':'board','hungryhole':'action','snowball':'action','submarine':'action','gemmaze':'action','snaketrail':'puzzle','scorpion':'board','bigeats':'board','cipher':'words','piano':'brain','heli':'action','bottleflip':'action','tugwar':'action','islands':'puzzle','acesup':'board','surakarta':'board','strings':'brain','wordgroups':'words','iceslide':'puzzle','candles':'action','penguinhill':'action','jumpmaze':'puzzle','symmetry':'brain','kingscorner':'board','kayles':'board','emojiword':'words','opposite':'brain','cansknock':'action','freekick':'action','sumlines':'puzzle','calcsol':'board','carexit':'board','wordladder':'words','numline':'brain','cleaner':'action','boomerang':'action','wrecker':'action','magicstar':'puzzle','gapsol':'board','orderchaos':'board','beework':'action','rowing':'action','alphasort':'words'};
(function(){
  if(GAMES.some(g=>g[0]===PAGE) && !ROOM && !EMBED && !EN){   /* زرار ثابت: كمّل اللعبة دي جوه سيرفر الصحاب والصوت جنبك */
    const f=document.createElement('a'); f.className='voice-fab'; f.href='hangout.html?play='+PAGE; f.title='العب وانت بتكلم صحابك في الصوت';
    f.innerHTML='🎧 <span>العب مع صحابك بالصوت</span>'; document.body.appendChild(f); }
  if(GAMES.some(g=>g[0]===PAGE) && !ROOM){ const r=store.get('recent',[]).filter(k=>k!==PAGE); r.unshift(PAGE); store.set('recent',r.slice(0,8)); const pc=store.get('plays',{}); pc[PAGE]=(pc[PAGE]||0)+1; store.set('plays',pc); }
  const box=$('others'); if(!box) return;
  const mine=GAME_CAT[PAGE], link=([f,ic,name])=>`<a href="${f}.html"><span class="ic">${ic}</span><span>${name}</span></a>`;
  /* 8 ألعاب بس: 4 من نفس النوع و4 من الباقي، بتتغير عشوائي كل زيارة */
  const sameAll=GAMES.filter(g=>g[0]!==PAGE&&mine&&GAME_CAT[g[0]]===mine), same=shuffle(sameAll.slice()).slice(0,4);
  const rest=shuffle(GAMES.filter(g=>g[0]!==PAGE&&!sameAll.includes(g))).slice(0,8-same.length);
  box.innerHTML=(same.length?`<div class="oh">${LG('من نفس النوع','Similar games')}: ${GAME_CATS[mine]}</div>`+same.map(link).join('')+`<div class="oh">${LG('ألعاب تانية','More games')}</div>`:'')+rest.map(link).join('')
    +`<a class="oall" href="index.html">${LG('كل الألعاب ⬅️','All games ➡️')}</a>`;
})();

/* ===== أول زيارة: اختار شخصيتك ===== */
/* بتفتح لوحدها في الرئيسية وصفحة الأوض بس، وفي باقي الصفحات فيه زرار "اختار شخصيتك" في الهيدر */
if(!PLAYER && !ROOM && ['index','rooms','hangout'].includes(PAGE)) openPicker();

/* ===== لو اللاعب سكت 30 ثانية، زيكو يناديه ===== */
let idleT=null;
function resetIdle(){ clearTimeout(idleT); idleT=setTimeout(()=>{ if(!$('pickOv')) say(mpick(IDLE)); },30000); }
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,resetIdle));

/* ===== جوه صفحة لعبة: Space والأسهم للعبة بس، مش لتحريك الصفحة ===== */
if(GAMES.some(g=>g[0]===PAGE)||ROOM||EMBED) window.addEventListener('keydown',e=>{
  if(!['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.code)&&e.key!==' ') return;
  const t=e.target, tag=t&&t.tagName; if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable)) return;
  if(e.key===' '&&(tag==='BUTTON'||tag==='A')) return;   /* Space على زرار = دوسة عليه */
  e.preventDefault();
},{passive:false});
resetIdle();

/* ===== إعلانات الألعاب (Google H5 Games Ads) =====
   مقفولة لحد ما تحط adsClient في config.js. الإعلان بيظهر بس بين الجولات
   (لما اللاعب يخلص جولة ويدوس "لعبة جديدة")، عمره ما بيقطع اللعب. */
const ADS=(typeof SITE!=='undefined' && /^ca-pub-\d{10,20}$/.test(SITE.adsClient||'') && !ROOM && !EMBED);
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
if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost') && !ROOM && !EMBED){
  window.addEventListener('load',()=>navigator.serviceWorker.register(EN?'../sw.js':'sw.js').catch(()=>{}));
}
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault(); installEvt=e;
  const nav=document.querySelector('header nav'); if(!nav || nav.querySelector('.install')) return;
  const b=document.createElement('button'); b.type='button'; b.className='install'; b.textContent=LG('📲 نزّل التطبيق','📲 Install app');
  b.onclick=async()=>{ if(!installEvt) return; installEvt.prompt(); await installEvt.userChoice.catch(()=>{}); installEvt=null; b.remove(); };
  nav.insertBefore(b,nav.querySelector('.me'));
});
window.addEventListener('appinstalled',()=>{ const b=document.querySelector('.install'); if(b) b.remove(); say(LG('نزّلت التطبيق يا {n}! 🎉 دلوقتي تقدر تلعب حتى من غير نت','App installed, {n}! 🎉 Now you can play even offline')); });
