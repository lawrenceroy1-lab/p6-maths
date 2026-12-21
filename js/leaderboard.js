// Leaderboards (21 Dec 2026, Lawrence: "no unfair advantage for anyone").
// All the rules live once in /p6-maths/games/fair.js, the same for all 7 sites:
//   📚 Academic: 10 points the first time each question is right, best try only for quizzes and Unit Tests.
//   🎮 Games: about 100 a new right answer, about 10 a repeat, 1,000 a day in full, then 1 a right answer.
//   Both boards start again at 0 every Monday (This week), with Last week and All time for the teacher.
// Teacher (or staff) login: both boards, every subject and class. Pupils: their own points and the rules
// (Maths keeps the board itself for teachers only, as before).
askName(false);
FairPoints.page({ subject: "all" });
function onTeacherLogin() { location.reload(); }
