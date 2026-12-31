# P.6 Maths website (T. Roy): rules for Claude

Live: https://lawrenceroy1-lab.github.io/p6-maths/ (GitHub Pages from main). Plain HTML, CSS and JavaScript, no build step. Content lives in content/*.json, built and checked by Python scripts in tools/. Thai lines come from tools/thai/*.tsv and tools/build_thai.py.

## Standing rules from Lawrence (all 7 sites, Dec 2026)

These come from Lawrence's own messages. Newer rules here win over older notes in this repo.

- **Who:** Lawrence Jose, called "T. Roy" on the class sites (never "Teacher Lawrence"). He is a beginner with code: give him simple steps, one at a time.
- **Writing:** no em dashes anywhere. English names only in examples and stories (Lily, James, Emma, Tom, Sophie).
- **Fractions (Maths and all maths content):** always stacked, number over a line over number, as on paper. Never ½ or 1/2, including formula boxes, picture text and Thai lines.
- **Worked problems (Maths):** the drawing matches the book's drawing; the solution is numbered steps; each step highlights the part of the picture being talked about or solved for. Every exercise has a Show answer step, and the final answer looks like the book's answer (for example the book's table). Book content goes in the normal lessons, not a Challenge tab.
- **Pictures:** no picture sits on its own. Every picture for a card (real photo, ChatGPT picture, original diagram, banner) goes into one gallery: the best-looking one is the big hero, every other version is a tile.
- **New pictures:** no Canva. Write detailed, numbered ChatGPT or Gemini image prompts in a PDF, 5 per page. Lawrence makes the images and sends them back by number.
- **One design:** all 7 sites share css/roy.css (study-hub has its own copy of the look). Back and "Back to all units" buttons on every page, a clean top bar with few buttons.
- **Cache:** after changing any CSS or JS, bump its ?v= number in every HTML file that loads it.
- **Scores:** logins and tests go to the Google Sheet "P6 Maths Scores" (tab Scores) through the Apps Script web app. The deployed script is version 7 (staff logins). Never ask Lawrence to paste an older Code.gs from this repo: it would drop staff logins. After any change near logging, test that a row still arrives.
- **Testing without fake students:** use unit-check.html (Maths) or a staff login, so no fake student rows land in the sheet.
- **Other Claude threads push here too:** run `git pull --rebase` with a clean tree just before every push.
- **Files for Lawrence** (PDFs, decks, prompt lists) go in his project folder "Claude Projects": School/{Maths, English, Art, PE and Health}, Tutoring/{Daisy, Lyra, Issie}. Log work in "Claude work log.txt".
- **Live checks:** check every change live on a laptop width (about 1366 px) and a phone width (about 400 px).
- **Shared Scores tab (Dec 16 2026):** Maths, Arts, English and Health all log to the Scores tab. English rows have a Section starting "English" and a Unit starting "Eng " (e.g. "Eng 5"); Health rows have a Section starting "Health". Each site's leaderboard and teacher page keep only their own rows. Keep this tagging when you touch logging.
- **Readable colours:** question, answer and teaching text colours were deepened to pass 4.5:1 contrast (Dec 16 2026). Don't lighten them again.

## Shared games (20 Dec 2026, Lawrence: "nobody should have more, nobody less")

- ALL game code for all 7 sites lives once in `games/` here (served at `/p6-maths/games/`): lang.js (Thai or Chinese line), answer-check.js, arcade.js (6 point games), menu.js (the Arcade's two groups: Play with your teacher / Play on your own), team.js (Buzzer Battle, Spin the Wheel, Memory Match, Drawing Contest), hero.js, thmap*.js, games.css.
- Every site has the same pages: arcade.html, team.html, hero.html, thailand.html. School sites: `python3 tools/build_game_pages.py <site folder>` (makes them from the site's arcade.html). Tutoring sites: study-hub `tools/build_game_pages.py`.
- Word Rain (31 Dec 2026): `wordrain.html` on all 7 sites, code in games/wordrain.js and wordrain.css. Words: games/words/<maths|english|health|arts>.json here, study-hub `site/data/<student>/words.json` for tutoring ([English, Thai or Chinese, optional group of close meanings]). Pages: `python3 tools/build_wordrain_pages.py <site>=<folder> ...`.
- To add a game: add it in games/ and to menu.js, then rebuild the pages on every site. Bump `V` in both build scripts after any change in games/.
- No camera features on any site (Lawrence, 20 Dec 2026): the X-ray Camera was removed. Never add a page that asks for camera access.

## Game points (20 Dec 2026, after Poom's 250,011)

- Every game pays about 100 points for a right answer (150 at most; a lucky chest 300). Bonuses 500 at most.
- Small points for repeats (Lawrence, 20 Dec 2026): full points the first time a pupil gets a question right, a tenth after that (remembered on the device as arcadeSeen_<pupil>). The game keeps going.
- Two leaderboards, never added together: Academic (Unit Tests only, leaderboard.html) and Games (Arcade points from all sites, leaderboard.html?board=games, teacher only). Race-win and Master-lap bonuses shrink to the share of first-time answers.
- Unit Test leaderboards: best try per unit only, same marks for everyone (score out of 20 x 10, up to 200 a unit). Retakes never add points or break ties.
- games/arcade.js caps every call (300 an answer, 500 a bonus) and every save (300 x answers + 500). hero.js and thmap.js cap saves the same way. Keep these caps when you add a game.
- Each save is only the points since the last save (never a running total).
- Game rows ("Game: ...") are never added to Unit Test scores. Leaderboards and "Best Unit Test" read only "Unit Test" rows; teacher tables show game rows as points.
- flushScores takes each row off the waiting list before sending it, so a score is never sent twice. Reports count an exact duplicate row once.

## Fair points (21 Dec 2026, Lawrence: "no unfair advantage for anyone")

- ALL point rules live once in `games/fair.js` (FairPoints), loaded by every game page, every leaderboard, unit pages (tests.js) and the tutoring My results page. Change the rules there only.
- 📚 Academic (learning points): every academic row counts once per item, best try only. 10 a right answer (Speed Quiz, Match, Listen and Spell...), Unit Test up to 200 (score out of 20 x 10), Practice = "Whole unit (mastery)" rows whose score is the best points on each bank question (typed 10, hint 7, choices 5, shown 0). "Did you understand?" self-checks and logins never count.
- 🎮 Games: about 100 a new right answer, about 10 a repeat (arcadeSeen_), and only 1,000 game points a day count in full, then 1 a right answer (FairPoints.gameAward on the device, countDay in the leaderboard, so old rows are recounted the same way). Games never stop.
- All three boards default to This month (1st at 00:00 Thai time), with Last month and All time. Nothing in the sheet is changed: totals are worked out from the raw rows.
- Leaderboards (Maths, English, Health): teacher login sees both boards with class and subject tabs (Arts and all sites in Games). Pupils see My points, How points work, and on English/Health the Unit Test board (best try each).
- Practice points no longer go into the Arcade total (typed.js addPoints does nothing).

## Winter night look (25 Dec 2026, Lawrence: "a good, nice themed look", not plain AI style)

- css/winter.css is loaded LAST on every page (just before </head>): starry night sky, dark glass top bar, gold main buttons; lessons, tests and game pages sit on light paper. Same file on all four class sites; copy it to each when you change it and bump its ?v=.
- During a Unit Test, links to other pages (Games, Leaderboard) ask our own kind question (tests.js linkGuard) instead of the browser's "Leave site?" box, which scared pupils.

## Unit Test and book steps (25 Dec 2026, Lawrence: "no need of test A and test B")

- One Unit Test per unit (tests.js). Its pool is bankXX + formbXX + every book question from content/guidedXX.json (about 100 a unit). Each try takes questions this login has not had yet (testUsed_<unit>_<name>_<class>), then shuffles questions and options.
- Practice starts with every book question step by step (BookSteps in tests.js): a book question is worth 10, shared across its steps; a step typed = full, after a hint 80%, from choices 50%, shown 0; each step is its own fair-points item (best only). Book-style answer at the end.
- An open Unit Test is kept per login (testRun_<unit>_<name>_<class>) and comes back after a refresh or Thai on/off.
- Three leaderboards, never added together (Lawrence, 25 Dec 2026): 📝 Unit Tests, ✏️ Practice (all other learning rows), 🎮 Games. FairPoints.academic(rows, {kind: "test" | "practice"}).
- After changing any unitXX.json or bankXX.json, run `python3 tools/build_guided.py all` (it checks labels, so stale files are skipped, not broken).
- Layout (25 Dec 2026, Lawrence): home pages show the unit buttons first, compact, fitting one screen; the big welcome is a slim band (.r-hero.r-band) near the bottom. Unit pages list the modules first; Practice, Unit Test, Games and Thai come after. No animation, fixed backgrounds or blur (weak school laptops). season.js has 31 daily quotes.

## Book path (Dec 25 2026)
Unit side panel #acts shows bookPath(): collapsible groups Learn / Exercises (grouped by page, chips per part) / Practise and play. #bookBar above #view: Step x of y, Back/Next across learn cards then questions, then next module. Helpers bpEn/qChip/qBase/bookSteps/markBook/renderBookBar in js/unit.js. Keep the right-side sidelist index.
