/* Display-only fraction formatting for the class-game and map-game question surfaces.
   Source answers, choices, scores, URLs and interactive control nodes stay unchanged. */
(() => {
  "use strict";
  const glyphs = {"½":[1,2],"⅓":[1,3],"⅔":[2,3],"¼":[1,4],"¾":[3,4],"⅕":[1,5],"⅖":[2,5],"⅗":[3,5],"⅘":[4,5],"⅙":[1,6],"⅚":[5,6],"⅐":[1,7],"⅛":[1,8],"⅜":[3,8],"⅝":[5,8],"⅞":[7,8],"⅑":[1,9],"⅒":[1,10]};
  const pattern = /(?:(\d+)\s+)?(\d+)\s*\/\s*([1-9]\d*)|(?:(\d+)\s*)?([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒])/g;
  const scope = ".ar-qtext, .ar-opts .ar-opt > span, .ar-why, .ar-right, .tg-card > span, .tm-fact p, .tm-clue, .ar-hint";
  const skip = "a, input, textarea, select, script, style, svg, [contenteditable], [data-no-fractions], .game-fraction, .game-mixed, .math-fraction, .math-mixed";
  function eligible(m,s) {
    const start=m.index,end=start+m[0].length,before=s.slice(0,start),after=s.slice(end);
    // Avoid partial date, path, decimal, URL or ID tokens; preserve bare URLs as well as links.
    if (/[\w./:]/.test(s[start-1]||"") || /[\w/]/.test(s[end]||"") || /^\.\d/.test(after)) return false;
    if (/\/\s*$/.test(before) || /^\s*\//.test(after)) return false;
    if (/(?:https?:\/\/|www\.)\S*$/i.test(before) || /\b\S+@\S*$/i.test(before)) return false;
    // Dates with two components, class numbers and score/sequence labels are not fractions.
    if (/(?:\b(?:date|dated|birthday|class|grade|room|score|page|question|unit|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*[:#]?\s*|(?:วันที่|วันเกิด|คะแนน|ข้อที่|ชั้น|ห้อง|หน้า|ป\.\s*))$/i.test(before)) return false;
    return true;
  }
  function piece(n,d) {
    const f=document.createElement("span");f.className="game-fraction";
    const spoken=document.createElement("span");spoken.className="game-frac-sr";spoken.textContent=n+" over "+d;f.append(spoken);
    for(const [cls,val] of [["game-frac-num",n],["game-frac-den",d]]){const el=document.createElement("span");el.className=cls;el.textContent=val;el.setAttribute("aria-hidden","true");f.append(el);}
    return f;
  }
  function format(text) {
    const el=text.parentElement;
    if(!el||el.closest(skip)||!el.closest(scope))return;
    const s=text.data;const matches=[...s.matchAll(pattern)].filter(m=>eligible(m,s));
    if(!matches.length)return;
    const out=document.createDocumentFragment();let end=0;
    for(const m of matches) {
      const whole=m[1]||m[4],nums=m[5]?glyphs[m[5]]:[m[2],m[3]];
      const enclosed=!whole&&s[m.index-1]==="("&&s[m.index+m[0].length]===")"&&m.index>0&&m.index-1>=end;
      out.append(s.slice(end,m.index-(enclosed?1:0)));
      const f=piece(nums[0],nums[1]);
      if(whole||enclosed){const wrap=document.createElement("span");wrap.className="game-mixed";if(whole)wrap.append(whole+" ",f);else wrap.append("(",f,")");out.append(wrap);}else out.append(f);
      end=m.index+m[0].length+(enclosed?1:0);
    }
    out.append(s.slice(end));text.replaceWith(out);
  }
  function scan(node) {
    if(node.nodeType===Node.TEXT_NODE){format(node);return;}
    if(node.nodeType!==Node.ELEMENT_NODE||node.closest(skip))return;
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),texts=[];
    for(let n=walker.nextNode();n;n=walker.nextNode())texts.push(n);
    texts.forEach(format);
  }
  function init() {
    for(const id of ["tgView","tmPanel"]) {
      const root=document.getElementById(id);if(!root)continue;
      scan(root);
      // Only the dynamic question/feedback area is observed, not the HUD or login.
      new MutationObserver(records=>{for(const r of records){if(r.type==="characterData")scan(r.target);else for(const n of r.addedNodes)scan(n);}}).observe(root,{childList:true,characterData:true,subtree:true});
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
