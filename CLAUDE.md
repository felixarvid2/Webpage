# Working in this repository

The website at https://felixarvid2.github.io/Webpage/ (GitHub Pages from `main`): one `index.html` that shows every
public project on github.com/felixarvid2, one card per project. Read `README.md` for which repos are left out
(private repos, forks, coursework from the network technician education, except Nätlabb and the two Krabba games) and how repos that hold several
projects are split into one card per project.

- **Language:** English is the default; Swedish is an option (the SV/EN button, the `L` key and `?lang=sv`, saved
  in localStorage). All UI text lives in the `TEXT` table with `en` and `sv` entries. Code comments and the README
  may stay Swedish.
- Project data lives in `CONFIG.projects`, its texts in `TEXT.en.projects` / `TEXT.sv.projects`, its pictures in
  `img/<slug>/` (1280×720 JPG). Covers for projects without screenshots come from `tools/covers.js`.
- Run `node test/site.js` after each change (desktop 1280×720 and mobile 390×844, fails on console errors).
  `DOCS=1` refreshes `docs/site*.jpg`.
- Standing approval from the user: merge every pull request you open here into `main` (merge commit) without
  asking first, once its tests pass.
