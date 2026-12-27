/* Regression tests: no pupil login or real submission. Run from the repository root. */
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const src = fs.readFileSync("js/answer-check.js", "utf8");
assert.strictEqual(src, fs.readFileSync("games/answer-check.js", "utf8"), "School and shared game grading differ");
const c = {}; vm.createContext(c); vm.runInContext(src + "\nthis.check=AnswerCheck;", c);
const M = c.check.match;
const cases = [
 ["3 × 4","3 + 4",{},false],["3 x 4","3 × 4",{},true],["3*4","3 × 4",{},true],
 ["3 - 4","3-4",{},true],["3+4","3-4",{},false],["2 × 3","2 + 3",{},false],
 ["radius × radius","radius + radius",{},false],["3","3 girls",{},false],["3 GIRLS","3 girls",{},true],
 ["0.5","1/2",{},true],["50%","0.5",{},true],["1 1/2","1.5",{},true],["2/0","1",{},false],
 ["-5","5",{},false],["-2 1/2","-2.5",{},true],["+5","5",{},true],["1,200","1200",{},true],
 ["42","42 cm²",{},true],["42 cm2","42 cm²",{},true],["42 cm","42 cm²",{},false],["42 m²","42 cm²",{},false],
 ["16 pi","16π",{},true],["50.24","16π",{},true],["3:8","3 : 8",{},true],["8:3","3:8",{},false],
 ["ACUTE","acute triangle",{},true],["respiratry system","respiratory system",{},true],
 ["was she","she was",{strict:true},false],["She WAS","she was",{strict:true},true],
 ["he was","she was",{strict:true},false],["went to school","went to school",{strict:true},true],
 ["school went to","went to school",{strict:true},false],["was riding","were riding",{strict:true},false],
 ["WALKING","walking",{strict:true},true],["walking","walked",{strict:true},false]
];
for (const [typed,answer,opts,want] of cases) assert.strictEqual(M(typed,answer,opts),want, `${typed} vs ${answer}`);
console.log(`PASS ${cases.length} answer equivalence and rejection cases`);
