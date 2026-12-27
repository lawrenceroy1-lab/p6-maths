// Leaderboards (21 Dec 2026, Lawrence: "no unfair advantage for anyone").
// All the rules live once in /p6-maths/games/fair.js, the same for all 7 sites:
//   📚 Academic: 10 points the first time each question is right, best try only for quizzes and Unit Tests.
//   🎮 Games: about 100 a new right answer, about 10 a repeat, 1,000 a day in full, then 1 a right answer.
//   All three boards start again at 0 on the 1st of each month (This month), with Last month and All time for the teacher.
// Teachers see named rankings; pupils see anonymous monthly school top scores and their own points.
const boardOptions = { subject: "all" };
function onTeacherLogin(r) { FairPoints.page(boardOptions, r); }
function onStudentLogin() { FairPoints.page(boardOptions); }
askName(false);
FairPoints.page(boardOptions);
