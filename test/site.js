// Testar sidan (index.html i repots rot), den som visas på GitHub Pages.
// Kör: node test/site.js        Skärmdumpar hamnar i test/out/. Med DOCS=1 sparas även docs/site*.jpg.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.js': 'application/javascript' };
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

// En liten statisk server, så att sökvägarna fungerar som på GitHub Pages (/Webpage/...)
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/Webpage/, '');
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('404'); }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, () => resolve(srv));
  });
}

let failures = 0;
const check = (ok, msg, extra) => {
  if (ok) console.log('ok   ' + msg);
  else { failures++; console.error('FEL  ' + msg + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); }
};

(async () => {
  const srv = await serve();
  const base = `http://localhost:${srv.address().port}/Webpage/`;
  const browser = await chromium.launch();
  const errors = [];
  const watch = (page) => {
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
    page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  };

  // ---------- Skrivbord 1280×720 ----------
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  watch(page);
  await page.goto(base, { waitUntil: 'networkidle' });

  const cfg = await page.evaluate(() => window.__site.CONFIG);
  const slugs = cfg.projects.map((p) => p.slug);

  // Varje projekt har text på båda språken och minst en bild som finns
  const texts = await page.evaluate(() => window.__site.TEXT);
  for (const lang of ['en', 'sv']) {
    const miss = slugs.filter((s) => !texts[lang].projects[s] || !texts[lang].projects[s].name || !texts[lang].projects[s].pitch);
    check(miss.length === 0, `alla projekt har text på ${lang}`, miss);
    check(Object.keys(texts[lang].projects).length === slugs.length, `inga överblivna projekttexter på ${lang}`);
    const keys = (o) => Object.keys(o).sort().join();
    if (lang === 'sv') check(keys(texts.en) === keys(texts.sv), 'samma textnycklar på en och sv');
  }
  const shotFiles = cfg.projects.flatMap((p) => p.shots.map((s) => `img/${p.slug}/${s}.jpg`));
  const missingShots = shotFiles.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  check(missingShots.length === 0, `alla ${shotFiles.length} bilder finns`, missingShots);
  check(slugs.length === new Set(slugs).size, 'inga dubbletter');
  check([...cfg.pinned, ...cfg.featured].every((s) => slugs.includes(s)), 'bildspelets projekt finns', cfg.featured);

  // Kladd, Kinora och Lodestone visas först, sedan resten med senast uppdaterade först
  check(slugs.slice(0, 3).join() === 'kladd-text-editor,kinora,lodestone', 'Kladd, Kinora och Lodestone först', slugs.slice(0, 3));
  const dates = cfg.projects.slice(cfg.pinned.length).map((p) => p.updated);
  check(dates.every((d, i) => i === 0 || dates[i - 1] >= d), 'resten med senast uppdaterade först');
  const cardOrder = await page.$$eval('.card', (c) => c.slice(0, 3).map((x) => x.dataset.slug));
  check(cardOrder.join() === 'kladd-text-editor,kinora,lodestone', 'de tre första korten', cardOrder);
  const picks = await page.$$eval('.pick span', (s) => s.slice(0, 3).map((x) => x.textContent));
  check(picks.join() === 'Kladd,Kinora,Lodestone', 'bildspelet börjar med Kladd, Kinora och Lodestone', picks);

  // Projekt som ska vara borta: privata repon, forkar och utbildningens repon
  const repos = cfg.projects.map((p) => p.repo.toLowerCase());
  const banned = ['nvt26-felix', 'grupparbete-python-', 'python-exercises', 'lektionv3',
    'assets', 'apis', 'freespace-html', 'eget-repo', 'swahn-chat', 'rea', 'gsrecomp', 'anoxrtx', 'qindiegl', 'python-koans', 'tailremote-linux-client'];
  check(!repos.some((r) => banned.includes(r)), 'inga privata repon, forkar eller kursrepon', repos.filter((r) => banned.includes(r)));
  // Undantagen från utbildningen: Nätlabb och de två Krabba-spelen
  check(['natlabb', 'krabba-passet', 'krabba-spelet-rust'].every((r) => repos.includes(r)), 'Nätlabb och Krabba-spelen är med');
  // Kursprojekt inne i test-repot (Nordviks nät, VLAN-verktyget) och dubbletten av Tiny Dungeon är inte med
  const dirs = cfg.projects.filter((p) => p.repo === 'test').map((p) => p.dir || p.file);
  check(!dirs.some((d) => ['nordvik', 'vlan-tool-rs', 'tiny-dungeon', 'assets', 'Claude'].includes(d)), 'inga kursprojekt eller dubbletter ur test', dirs);

  // Text och språk: engelska som standard
  const en = await page.evaluate(() => ({
    lang: document.documentElement.lang, title: document.title, cards: document.querySelectorAll('.card').length,
    h1: document.querySelector('#feat h1').textContent, nav: document.querySelector('[data-t="navProjects"]').textContent,
    repoLinks: [...document.querySelectorAll('.card')].map((c) => c.querySelector('.alt').textContent),
    main: [...document.querySelectorAll('.card .card-foot a.btn-main')].map((a) => a.getAttribute('href')),
    empty: [...document.querySelectorAll('[data-t]')].filter((e) => !e.textContent.trim()).map((e) => e.dataset.t),
    stats: [...document.querySelectorAll('.stat b')].map((b) => b.textContent),
    langs: [...document.querySelectorAll('.lang')].length
  }));
  check(en.lang === 'en' && en.title.includes('Games, apps and browsers') && en.nav === 'Projects', 'engelska som standard', en.title);
  check(en.cards === slugs.length, `${en.cards} projektkort`);
  check(en.h1 === 'Kladd', 'första utvalda projektet visas', en.h1);
  check(en.empty.length === 0, 'ingen tom text', en.empty);
  check(en.stats[0] === String(slugs.length), 'siffran för antal projekt stämmer', en.stats);
  check(en.langs >= 5, `${en.langs} språk i språkraden`);
  check(en.main.every((h, i) => {
    const p = cfg.projects[i];
    const code = 'https://github.com/felixarvid2/' + p.repo + (p.dir ? '/tree/main/' + p.dir : p.file ? '/blob/main/' + p.file : '');
    return p.link ? h.startsWith(p.link.url) : h === code;
  }), 'huvudknapparna pekar rätt', en.main);
  check(en.main.includes('https://felixarvid2.github.io/Html-spel/apex-drift/?lang=en'), 'Html-spelen öppnas på samma språk');

  // Repon med flera projekt visas som ett kort per projekt, inte som hela repot
  for (const [repo, n] of [['Html-spel', 8], ['LFS-programs', 5], ['test', 4], ['cli-games', 2], ['kinora-plugins', 1]]) {
    const parts = cfg.projects.filter((p) => p.repo === repo);
    check(parts.length === n && parts.every((p) => p.dir || p.file), `${repo}: ${n} kort, ett per projekt`, parts.map((p) => p.slug));
  }
  const paths = await page.$$eval('.card .alt', (a) => a.map((x) => x.textContent));
  check(paths.includes('felixarvid2/Html-spel/lyktbararen') && paths.includes('felixarvid2/test/Dungeondice.html'), 'korten visar sökvägen i repot');
  const gh = await page.$eval('#project-coriolis .card-foot a.btn-main', (a) => a.href);
  check(gh === 'https://github.com/felixarvid2/cli-games/tree/main/coriolis', 'koden länkar till projektets mapp', gh);

  // Bildspelet: väljaren byter utvalt projekt
  await page.click('.pick[data-i="2"]');
  const h2 = await page.textContent('#feat h1');
  check(h2 === (await page.evaluate(() => window.__site.TEXT.en.projects[window.__site.HERO_SLUGS[2]].name)), 'väljaren byter utvalt projekt', h2);

  // Filter: typ och språk
  await page.click('.filter[data-f="browser"]');
  let vis = await page.$$eval('.card:not(.hidden)', (c) => c.map((x) => x.dataset.slug));
  check([...vis].sort().join() === 'ferrite,javascript-lodestone,lodestone', 'filtret Browsers visar webbläsarna och JavaScript-motorn', vis);
  await page.click('.filter[data-f="all"]');
  await page.click('.lang[data-l="Rust"]');
  vis = await page.$$eval('.card:not(.hidden)', (c) => c.map((x) => x.dataset.slug));
  check(vis.length === cfg.projects.filter((p) => p.lang === 'Rust').length, 'språkfiltret visar Rust-projekten', vis);
  await page.click('.filter[data-f="tools"]');
  vis = await page.$$eval('.card:not(.hidden)', (c) => c.length);
  check(vis === 0 && await page.isVisible('#empty'), 'verktyg i Rust: tom lista med meddelande');
  await page.click('.lang[data-l="Rust"]');
  await page.click('.filter[data-f="all"]');
  check((await page.$$('.card.hidden')).length === 0, 'filtren går att nollställa');

  // Detaljer-knappen scrollar till kortet
  await page.click('#feat [data-goto]');
  await page.waitForTimeout(900);
  const inView = await page.evaluate(() => { const r = document.querySelector('.card.flash').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 2; });
  check(inView, 'Details scrollar till kortet');

  // Hover bläddrar bland bilderna
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'desktop.png') });
  await page.evaluate(() => { document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')); document.getElementById('project-enchanted-wilds').scrollIntoView({ block: 'center' }); });
  await page.hover('#project-enchanted-wilds', { position: { x: 100, y: 80 }, force: true });
  await page.waitForTimeout(1700);
  const onIdx = await page.$$eval('#project-enchanted-wilds .shot img', (im) => im.findIndex((i) => i.classList.contains('on')));
  check(onIdx > 0, 'hover bläddrar bland bilderna', onIdx);
  await page.evaluate(() => document.getElementById('projects').scrollIntoView());
  await page.mouse.move(5, 5);
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, 'desktop-projects.png') });

  // Inga kort eller knappar sticker ut åt sidan
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  check(!overflow, 'ingen horisontell scroll på skrivbord');

  // Språkbyte med L
  await page.keyboard.press('KeyL');
  const sv = await page.evaluate(() => ({
    lang: document.documentElement.lang, title: document.title, nav: document.querySelector('[data-t="navProjects"]').textContent,
    filter: document.querySelector('.filter[data-f="game"]').textContent, stored: localStorage.getItem('webpage.lang'),
    html: [...document.querySelectorAll('.card a.btn-main')].map((a) => a.getAttribute('href')).find((h) => h.includes('Html-spel/apex-drift'))
  }));
  check(sv.lang === 'sv' && sv.title.includes('Spel, appar') && sv.nav === 'Projekt' && sv.filter.startsWith('Spel'), 'L byter till svenska', sv);
  check(sv.stored === 'sv', 'språket sparas i localStorage');
  check(sv.html === 'https://felixarvid2.github.io/Html-spel/apex-drift/?lang=sv', 'Html-spelen öppnas på svenska', sv.html);
  await page.reload({ waitUntil: 'networkidle' });
  check(await page.evaluate(() => document.documentElement.lang) === 'sv', 'svenska finns kvar efter omladdning');
  await page.evaluate(() => window.__site.setLanguage('en'));

  // ?lang=sv
  const p2 = await ctx.newPage();
  watch(p2);
  await p2.goto(base + '?lang=sv', { waitUntil: 'networkidle' });
  check(await p2.evaluate(() => document.querySelector('#btn-lang').textContent) === 'EN', '?lang=sv ger svenska');
  if (process.env.DOCS) {
    await p2.screenshot({ path: path.join(OUT, 'desktop-sv.png') });
  }
  await p2.close();

  // ---------- Mobil 390×844 ----------
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const m = await mctx.newPage();
  watch(m);
  await m.goto(base, { waitUntil: 'networkidle' });
  const mob = await m.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    cols: getComputedStyle(document.getElementById('grid')).gridTemplateColumns.split(' ').length,
    small: [...document.querySelectorAll('.card-foot a, .filter, .lang, .nav button, .pick')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 36).length,
    playVisible: (() => { const r = document.querySelector('#feat .btn-main').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; })()
  }));
  check(!mob.overflow, 'ingen horisontell scroll på mobil');
  check(mob.cols === 1, 'en kolumn på mobil', mob.cols);
  check(mob.small === 0, 'knapparna är stora nog att trycka på', mob.small);
  check(mob.playVisible, 'huvudknappen syns direkt på mobil');
  await m.screenshot({ path: path.join(OUT, 'mobile.png') });
  await m.evaluate(() => { document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')); document.getElementById('projects').scrollIntoView(); });
  await m.waitForTimeout(500);
  await m.screenshot({ path: path.join(OUT, 'mobile-projects.png') });

  // ---------- Dokumentationsbilder ----------
  if (process.env.DOCS) {
    fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
    const d = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const dp = await d.newPage();
    await dp.goto(base, { waitUntil: 'networkidle' });
    await dp.waitForTimeout(1200);
    await dp.screenshot({ path: path.join(ROOT, 'docs/site.jpg'), type: 'jpeg', quality: 80 });
    await dp.evaluate(() => { document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')); document.getElementById('projects').scrollIntoView(); scrollBy(0, -10); });
    await dp.waitForTimeout(800);
    await dp.screenshot({ path: path.join(ROOT, 'docs/site-projects.jpg'), type: 'jpeg', quality: 80 });
    await d.close();
  }

  check(errors.length === 0, 'inga konsolfel eller trasiga förfrågningar', errors);
  await browser.close();
  srv.close();
  console.log(failures ? `\n${failures} fel` : '\nAllt gick igenom');
  process.exit(failures ? 1 : 0);
})();
