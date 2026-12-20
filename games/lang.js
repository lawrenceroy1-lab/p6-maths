// Shared games: the second language (T. Roy, Dec 2026).
// Every site loads the same game files from /p6-maths/games/. The page says which second language it uses:
//   school sites: Thai (the default), the 🇹🇭 ไทย switch, saved as "thai" in store
//   tutoring sites (Daisy, Lyra, Issie): window.GAME_LANG = "zh", the 中文 switch, saved as tut_<id>_zh like the rest of their page
// Game files write T("English", "Thai"). For Chinese the line comes from ZH below, looked up by the English words.
const GameLang = (() => {
  const code = window.GAME_LANG === "zh" ? "zh" : "th";
  const zhKey = () => "tut_" + (window.STUDENT_ID || "guest") + "_zh";
  const ls = { get: (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const st = () => (typeof store !== "undefined") ? store : ls;
  function on() {
    if (code === "zh") { try { return localStorage.getItem(zhKey()) !== "en"; } catch (e) { return true; } }
    return (typeof thaiOn === "function") ? thaiOn() : st().get("thai", true);
  }
  function toggle() {
    if (code === "zh") { try { localStorage.setItem(zhKey(), on() ? "en" : "both"); } catch (e) { } }
    else st().set("thai", !on());
    paint();
    document.dispatchEvent(new Event("gamelang"));
  }

  const ZH = {
    // points and buttons
    "this game": "本局", "total": "总分", "Check ✔": "检查", "Hint": "提示", "Show choices": "显示选项", "Show answer": "显示答案",
    "Not yet. Check your spelling and try once more.": "还不对。检查一下拼写，再试一次。", "It starts with": "开头是", "Correct!": "答对了！",
    "Time's up!": "时间到！", "Here is the answer:": "答案是：", "The answer is:": "正确答案是：", "Round": "第几轮", "in a row": "连续答对",
    "Next ➡": "下一个", "Your best round ever!": "你最好的一轮！", "Best round:": "最好的一轮：", "The next round starts by itself…": "下一轮会自动开始…",
    "Next question ➡": "下一题", "Pick a chest!": "选一个宝箱！", "This unit has no typing questions for this game. Try another game!": "这个单元没有可以打字回答的题。换个游戏吧！",
    "Level": "关卡", "It landed! The answer is": "掉到地上了！答案是", "Type it to send the next meteor.": "打出答案，下一颗陨石就来。",
    "Shields recharged! Keep going!": "护盾充好了！继续！", "Not enough pairs in this unit. Try another game!": "这个单元的配对不够。换个游戏吧！",
    "Boards": "关数", "A wrong pair costs 50 points": "配错一对扣 50 分", "Board cleared in": "完成用时", "Next board ▶": "下一关",
    "You mastered every question in this unit!": "这个单元的每道题你都会了！", "Next lap: type them all again for more points.": "下一圈：再全部打一遍，拿更多分。",
    "Next lap ▶": "下一圈", "Pick the answer": "选出答案", "Now type it from memory": "现在凭记忆打出来", "wins": "赢了", "You": "你",
    "You won the race! +500 bonus": "你赢了比赛！奖励 +500", "A robot won this time. Next race!": "这次机器人赢了。再比一场！", "Next race ▶": "下一场比赛",
    "points": "分", "more points to": "分就能升到", "questions": "道题", "to type": "道可以打字", "pairs": "对",
    "Type your answers to earn full points. Capitals and small spelling slips don't matter. Units are optional.": "打字回答可以拿满分。大小写和小拼写错误没关系，单位可写可不写。",
    "All games": "所有游戏", "Loading the games…": "游戏加载中…", "Could not load this unit. Please check the internet and refresh 🙂": "这个单元加载不了。请检查网络后刷新 🙂",
    "Type your answer": "输入答案", "Type the answer": "输入答案", "Copy the answer": "照着打一遍",
    // ranks
    "Rookie": "新手", "Explorer": "探险家", "Star": "明星", "Champion": "冠军", "Legend": "传奇", "Diamond": "钻石", "Grand Master": "大师",
    // treasure chests
    "🎰 JACKPOT!": "大奖！", "✨ Double gold!": "金币翻倍！", "🚀 +25% boost!": "加 25%！", "🕸️ Trap! Lose 10%": "陷阱！扣 10%", "💨 Empty…": "空的…",
    // the six point games
    "Lightning Round": "闪电轮", "Treasure Chests": "宝箱", "Meteor Typing": "陨石打字", "Pair Rush": "快速配对", "Master It": "练到会", "Rocket Race": "火箭赛跑",
    "Beat the clock! Type fast for up to 1,000 points. Get them right in a row for a streak bonus. Rounds of 10 keep coming.": "和时间赛跑！打得快最多 1,000 分。连续答对有奖励。每轮 10 题，一轮接一轮。",
    "Answer right, then open a chest! Gold, double gold, jackpots… and the odd trap. Typing opens 3 chests to pick from.": "答对就开宝箱！有金币、双倍金币、大奖…偶尔有陷阱。打字回答可以从 3 个宝箱里挑。",
    "Questions fall from space. Type the answer before they hit the ground! Every 5 hits the meteors get faster and worth more. Shields recharge, so you never lose.": "题目从太空掉下来，落地前打出答案！每打中 5 个，陨石更快、分更多。护盾会充满，所以不会输。",
    "Tap two cards that go together. Fast boards score more. A new board drops in as soon as you clear one.": "点两张能配成一对的卡。越快分越高。完成一关，马上来新的一关。",
    "Learn every question in the unit. First pick the answer, then type it from memory. Mastered questions leave the list. Clear the unit for a big bonus.": "学会单元里的每道题。先选答案，再凭记忆打出来。学会的题会离开列表。全部学会有大奖励。",
    "Race 3 robot rockets to the finish line! Every right answer moves your rocket. Typed answers move it further. Win the race for a bonus, then the next race starts.": "和 3 个机器人火箭比赛到终点！每答对一题火箭就前进，打字回答走得更远。赢了有奖励，然后下一场开始。",
    // Draw Your Hero
    "Draw Your Hero": "画出你的英雄", "Rubber": "橡皮", "Clear": "清除", "🦸 My hero": "我的英雄", "👾 My villain": "我的坏蛋",
    "Draw your hero, then draw a villain. Your hero will fly, catch stars and beat the villains!": "先画你的英雄，再画一个坏蛋。你的英雄会飞、接星星、打败坏蛋！",
    "Play with my drawings": "用我的画来玩", "Draw your hero first 🙂": "先画你的英雄 🙂", "Redraw": "重新画", "Shield": "护盾",
    "Move your finger or mouse up and down (or press ↑ ↓). Catch ⭐, dodge villains, fly into ❓ boxes to answer and blast the villains!": "手指或鼠标上下移动（或按 ↑ ↓）。接住 ⭐，躲开坏蛋，飞进 ❓ 盒子答题，把坏蛋全打飞！",
    "Your hero needs help! Answer to get back up.": "你的英雄需要帮助！答对就能站起来。", "Power box! Answer right to blast the villains.": "能量盒！答对就能打飞坏蛋。",
    "Keep flying": "继续飞",
    // Thailand Map Game
    "Thailand Map Game": "泰国地图游戏", "All Thailand": "全泰国", "North": "北部", "Northeast": "东北部", "Central": "中部", "East": "东部", "West": "西部", "South": "南部",
    "seen": "已看过", "Here it is:": "在这里：", "Next ▶": "下一个", "Find this province on the map:": "在地图上找到这个府：",
    "Tap it. First try +50, second try +25.": "点它。第一次对 +50，第二次对 +25。", "Which province is this?": "这是哪个府？",
    "Which province is lit up in orange on the map?": "地图上橙色的是哪个府？", "Tap any province to learn about it. +5 points for each new one!": "点任意一个府来了解它。每个新的府 +5 分！",
    "Pick a region above to zoom in and see the names.": "选上面的地区，放大看名字。", "Explore": "探索", "Find it": "找一找", "Name it": "说出名字",
    // X-ray Camera
    "X-ray Camera": "X 光相机",
    "Getting the X-ray ready…": "X 光机准备中…", "Please allow the camera.": "请允许使用相机。", "Move your arms and wave your hands!": "动动手臂，挥挥手！",
    "The camera is blocked. Allow it in the browser settings, or watch the demo.": "相机被关了。在浏览器设置里允许，或者看示范。",
    "The X-ray could not start on this device. Try again, or watch the demo.": "这台设备开不了 X 光。再试一次，或者看示范。",
    "I can't see you yet. Step back into the picture.": "还看不到你。往后退一点，进到画面里。",
    "Demo skeleton. Press Start the X-ray to see your own bones.": "示范骨架。按“开始 X 光”看你自己的骨头。",
    "Stand back so the camera sees your head, arms and hands.": "站远一点，让相机看到你的头、手臂和手。", "Start the X-ray": "开始 X 光", "No camera? Watch a demo": "没有相机？看示范",
    "Bone names": "骨头名称", "Switch camera": "换相机", "Stop": "停止", "Bones you can see": "你能看到的骨头",
    "Safe and private: the camera picture stays on this device. Nothing is uploaded, recorded or saved.": "安全私密：相机画面只在这台设备上，不会上传、录下或保存。",
    "Skull": "头骨", "Protects your brain. It is made of 22 bones joined together.": "保护你的大脑，由 22 块骨头连在一起组成。",
    "Jaw (mandible)": "下颌骨", "The skull bone that moves when you talk and chew. Open your mouth!": "说话和咀嚼时会动的头骨。张开嘴试试！",
    "Collarbone (clavicle)": "锁骨", "Joins your arm to your body.": "把手臂连到身体上。",
    "Spine": "脊柱", "33 small bones called vertebrae. It protects your spinal cord.": "由 33 块叫椎骨的小骨头组成，保护你的脊髓。",
    "Ribs": "肋骨", "12 pairs of ribs make a cage that protects your heart and lungs.": "12 对肋骨像笼子一样，保护你的心脏和肺。",
    "Upper arm bone (humerus)": "上臂骨（肱骨）", "Goes from your shoulder to your elbow.": "从肩膀到手肘。",
    "Radius and ulna": "桡骨和尺骨", "Two bones in your forearm. They let you twist your wrist.": "前臂里的两块骨头，让你能转动手腕。",
    "Hand bones": "手骨", "Each hand has 27 bones. The finger bones are called phalanges.": "每只手有 27 块骨头，手指骨叫指骨。",
    "Hip bone (pelvis)": "髋骨（骨盆）", "Holds up your body and joins your legs to your spine.": "撑起身体，把腿连到脊柱上。",
    "Thigh bone (femur)": "大腿骨（股骨）", "The longest and strongest bone in your body.": "你身体里最长、最结实的骨头。",
    "Tibia and fibula": "胫骨和腓骨", "Two bones in your lower leg.": "小腿里的两块骨头。",
    // arcade menu and class games
    "Game Arcade": "游戏厅", "Play with your teacher": "和老师一起玩", "Play on your own": "自己玩",
    "Class games on one screen. Your teacher runs them, teams take turns.": "全班看一个屏幕玩。老师来带，各队轮流。",
    "Points games you play by yourself. Type answers for full points.": "自己玩的得分游戏。打字回答拿满分。",
    "The six point games are below. Pick a unit, then a game.": "下面是六个得分游戏。先选单元，再选游戏。",
    "Buzzer Battle": "抢答大战", "Spin the Wheel": "转转盘", "Memory Match": "记忆配对", "Drawing Contest": "画画比赛",
    "Two teams race to buzz first, then answer a question from the unit.": "两队抢先按铃，然后回答单元里的题。",
    "Spin for a challenge. Some slices are questions, some are fun tasks.": "转出一个挑战。有的是题目，有的是好玩的任务。",
    "Teams take turns to flip two cards. Find a pair to score and go again.": "各队轮流翻两张牌。配对成功得分，再翻一次。",
    "Get a picture idea and a twist, draw against the clock, then the class votes.": "抽一个画画主题和一条特别规则，限时画，然后全班投票。",
    "Look at your bones move on the big screen.": "在大屏幕上看你的骨头动起来。",
    "Draw a hero and a villain, then fly with them.": "画一个英雄和一个坏蛋，然后带着它们飞。",
    "Find all 77 provinces and learn a fact about each.": "找出全部 77 个府，了解每个府的小知识。",
    "Back to the Arcade": "回到游戏厅", "Back to all units": "回到所有单元", "Back": "返回",
    "Teams": "队伍", "Team": "队", "Red": "红队", "Blue": "蓝队", "Green": "绿队", "Yellow": "黄队",
    "How many teams?": "几个队？", "Whose turn:": "轮到：", "Score": "分数", "Reset scores": "分数清零",
    "Buzz!": "按铃！", "Get ready…": "准备…", "Next question": "下一题", "Nobody got it. Here is the answer:": "没有人答对。答案是：",
    "The other team can try!": "另一队可以试试！", "Spin!": "转！", "Spinning…": "转动中…", "Answer this question:": "回答这道题：",
    "Done it! +100": "完成了！+100", "Not this time": "这次没做到", "Next team": "下一队", "Show the answer": "显示答案",
    "Got it right! +100": "答对了！+100", "Got it wrong": "答错了",
    "Tap two cards.": "点两张牌。", "A pair! Go again.": "配对成功！再来一次。", "Not a pair. Next team.": "不是一对。下一队。",
    "All pairs found!": "全部配对完成！", "New board": "新的一局",
    "Picture idea": "画画主题", "Twist": "特别规则", "New idea": "换一个主题", "Start the timer": "开始计时", "Time to vote!": "投票时间！",
    "Draw on paper, on the board, or on the pads below.": "画在纸上、白板上，或者下面的画板上。",
    "Which team wins this prize? Tap the team.": "这个奖给哪一队？点一下队伍。", "minutes": "分钟", "Clear pad": "清空画板",
    "Winner": "赢家", "It's a tie!": "平局！", "Play again": "再玩一次",
    "Unit": "单元", "All units": "全部单元",
    "Name 5 animals in 20 seconds.": "20 秒内说出 5 种动物。", "Spell a word from this unit out loud.": "大声拼出这个单元里的一个单词。",
    "Say a sentence about yesterday. Use a past tense verb.": "说一句关于昨天的话，要用过去式。", "Act out an animal. The class guesses it.": "表演一种动物，让全班猜。",
    "Count backwards from 20 to 0, fast!": "从 20 倒数到 0，要快！", "Say 3 words that rhyme with 'cat'.": "说出 3 个和 'cat' 押韵的词。",
    "Teach the class one thing you learned this week.": "教全班一样你这周学到的东西。", "Do 10 star jumps!": "做 10 个开合跳！",
    "Name 5 things that are round.": "说出 5 样圆形的东西。", "Free points! +50": "免费得分！+50", "Pick a team to give 50 points to.": "选一个队送 50 分。",
    "Draw something in 20 seconds. The class guesses it.": "20 秒画一样东西，让全班猜。",
    "A superhero for our school": "我们学校的超级英雄", "Your dream house": "你梦想中的房子", "A monster made of food": "一个用食物做成的怪兽",
    "An animal from the future": "一种来自未来的动物", "A robot that helps at home": "一个在家帮忙的机器人", "The best day ever at the beach": "在海滩最棒的一天",
    "A school on the Moon": "月亮上的学校", "A new fruit nobody has seen": "一种没人见过的新水果", "Your teacher as a superhero": "把老师画成超级英雄",
    "A car that can fly": "一辆会飞的车",
    "No twist. Just draw!": "没有特别规则，尽情画！", "Use only 3 colours.": "只能用 3 种颜色。", "Draw with the hand you don't write with.": "用不写字的那只手画。",
    "Hide a tiny cat somewhere in your picture.": "在画里藏一只小猫。", "Everything must be smiling.": "所有东西都要笑。", "Add something gold.": "加一样金色的东西。",
    "Most creative": "最有创意", "Funniest": "最好笑", "Best colours": "颜色最好看", "Best details": "细节最好"
  };
  const ZHRX = [
    [/^Question (\d+) of (\d+)$/, m => `第 ${m[1]} 题，共 ${m[2]} 题`],
    [/^See round (\d+) 🏁$/, m => `看第 ${m[1]} 轮结果`],
    [/^Round (\d+) points$/, m => `第 ${m[1]} 轮得分`],
    [/^Round (\d+) ▶$/, m => `第 ${m[1]} 轮`],
    [/^New rank: (.+)!$/, m => `新等级：${ZH[m[1]] || m[1]}！`],
    [/^Level (\d+)!$/, m => `第 ${m[1]} 关！`],
    [/^That is (.+)\. Try once more!$/, m => `那是 ${m[1]}。再试一次！`],
    [/^It is in the (.+)\.$/, m => `它在${ZH[m[1]] || m[1]}。`],
    [/^🪙 \+(\d+) gold$/, m => `金币 +${m[1]}`],
    [/^(.+) Team$/, m => (ZH[m[1]] || m[1])],
    [/^(.+)'s turn$/, m => `轮到${ZH[m[1]] || m[1]}`],
    [/^(.+) wins!$/, m => `${ZH[m[1]] || m[1]}赢了！`]
  ];
  function zh(en) {
    en = String(en == null ? "" : en);
    if (ZH[en] != null) return ZH[en];
    for (const [rx, f] of ZHRX) { const m = en.match(rx); if (m) return f(m); }
    return "";
  }
  // the second-language line for this site
  const two = (en, th) => code === "zh" ? zh(en) : (th || "");
  const T = (en, th) => { const s = on() ? two(en, th) : ""; return s ? `${en}<span class="th" lang="${code}">${s}</span>` : en; };
  const flag = () => code === "zh" ? `中文 ${on() ? "ON" : "OFF"}` : `🇹🇭 ไทย ${on() ? "✓" : "✗"}`;
  // the language button (#arTh on every game page) and the body class that hides the lines
  function paint() {
    document.querySelectorAll("#arTh,#thSw").forEach(b => { b.textContent = flag(); b.classList.toggle("on", on()); b.setAttribute("aria-pressed", on() ? "true" : "false"); });
    if (document.body) document.body.classList.toggle("no-thai", !on());
    // fixed page text: <span class="th" data-en="English words">Thai</span> becomes Chinese on the tutoring sites
    if (code === "zh") document.querySelectorAll(".th[data-en]").forEach(s => { s.textContent = zh(s.dataset.en); s.setAttribute("lang", "zh"); });
  }
  document.addEventListener("DOMContentLoaded", paint);
  return { code, on, toggle, two, T, zh, flag, paint };
})();
