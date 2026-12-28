# Math Project practice site

Practice pages for the three speakers of the circle project. Live at https://lawrenceroy1-lab.github.io/p6-maths/math-project/

This folder stands alone. Nothing in the Maths site links to it, and it does not touch the Maths login, scores, games or leaderboard. Please keep it that way.

- `words.js`: the word cards. To add a word, copy one line (the steps are at the top of the file).
- `data.js`: the talk, the Do actions, the spots on the slides and poster, the goal times and the judge questions.
- `app.js`: the pages. `style.css` and `polish.css`: the look on laptops. `phone.css`: the whole look on phones and small tablets (900 px and under, or a phone turned sideways). Phones have their own one-screen layout, in the part of `app.js` called "the phone screens". Test phone changes at 360x640 and 412x780.
- `log.js`: practice notes that stay in the pupil's own browser. Nothing is sent or read, so keep any sheet or form address out of this folder.
- `slides/`, `poster.webp`, `scripts/`: public copies with nicknames only, no first names, surnames, faces or school name. Do not swap in the originals.
- After a change, raise the `?v=` numbers in `index.html` (and in `app.js` for pictures).
- No camera or microphone features. No em dashes.
