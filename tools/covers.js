// Ritar omslagsbilder (1280×720 JPG) för projekt som saknar skärmdumpar i 16:9.
// Kör: node tools/covers.js <mapp med råbilder>   Bilderna hamnar i img/<projekt>/.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const RAW = path.resolve(process.argv[2] || 'raw');
const OUT = path.resolve(__dirname, '..', 'img');
const img = (p) => 'file://' + path.join(RAW, p);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const read = (p) => fs.readFileSync(path.join(RAW, p), 'utf8');

const BASE = `
  *{box-sizing:border-box;margin:0}
  html,body{width:1280px;height:720px;overflow:hidden}
  body{font-family:Inter,ui-sans-serif,system-ui,"Segoe UI",Roboto,Arial,sans-serif;color:#eef1f7;position:relative;
    background:radial-gradient(900px 600px at 70% 40%, color-mix(in srgb,var(--a) 34%,transparent), transparent 70%),
               radial-gradient(700px 500px at 10% 100%, color-mix(in srgb,var(--b,var(--a)) 22%,transparent), transparent 70%), var(--bg,#07080d)}
  body::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:40px 40px;mask-image:radial-gradient(closest-side at 60% 50%,#000,transparent)}
  .mono{font-family:ui-monospace,"DejaVu Sans Mono","JetBrains Mono",Menlo,Consolas,monospace}
  .win{position:absolute;border-radius:14px;background:#0b0d14;border:1px solid rgba(255,255,255,.12);box-shadow:0 40px 90px -20px rgba(0,0,0,.8),0 0 0 1px rgba(0,0,0,.4);overflow:hidden}
  .bar{height:34px;display:flex;align-items:center;gap:8px;padding:0 14px;background:#141824;border-bottom:1px solid rgba(255,255,255,.07);font:500 12px ui-monospace,monospace;color:#7d8597}
  .bar i{width:11px;height:11px;border-radius:50%;background:#2c3242}.bar i:nth-child(1){background:#ff5f57}.bar i:nth-child(2){background:#febc2e}.bar i:nth-child(3){background:#28c840}
  .bar span{margin-left:10px}
  .phone{position:absolute;border-radius:34px;padding:9px;background:#0b0c10;border:1px solid rgba(255,255,255,.18);box-shadow:0 40px 80px -20px rgba(0,0,0,.85)}
  .phone img{display:block;border-radius:26px;width:100%}
  .card{position:absolute;border-radius:16px;overflow:hidden;box-shadow:0 30px 70px -20px rgba(0,0,0,.85);border:1px solid rgba(255,255,255,.14)}
  .card img{display:block;width:100%;height:100%;object-fit:cover}
  .card b{position:absolute;left:14px;bottom:12px;font:700 13px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#fff;text-shadow:0 1px 8px #000}
  .card::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.55),transparent 35%)}
  .card b{z-index:1}
  .ghost{position:absolute;font-weight:900;letter-spacing:-.04em;color:rgba(255,255,255,.06);white-space:nowrap}
`;

const cardRow = (items, { top, h, w, gap, left }) => items.map(([src, label, rot = 0], i) =>
  `<div class="card" style="left:${left + i * (w + gap)}px;top:${top}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg)"><img src="${img(src)}"><b>${label}</b></div>`).join('');

const COVERS = {
  'tiny-dungeon/hero': { a: '#a855f7', b: '#f59e0b', bg: '#0e0a1a', html: `
    <div class="card" style="left:50px;top:93px;width:1180px;height:534px;border-radius:20px"><img src="${img('tiny-dungeon/hero.png')}"></div>` },
  'tiny-dungeon/fights': { a: '#ef4444', b: '#a855f7', bg: '#0e0a1a', html: `
    <div class="phone" style="left:250px;top:70px;width:270px;transform:rotate(-6deg)"><img src="${img('tiny-dungeon/crowd-t3.png')}"></div>
    <div class="phone" style="left:760px;top:70px;width:270px;transform:rotate(6deg)"><img src="${img('tiny-dungeon/fight-spider-fight.png')}"></div>
    <div class="phone" style="left:500px;top:40px;width:285px"><img src="${img('tiny-dungeon/tele-dragon-dragonBreath.png')}"></div>` },
  'tiny-dungeon/menu': { a: '#22c55e', b: '#a855f7', bg: '#0e0a1a', html: `
    <div class="phone" style="left:270px;top:80px;width:260px;transform:rotate(-5deg)"><img src="${img('tiny-dungeon/61-upgrade-3cards.png')}"></div>
    <div class="phone" style="left:750px;top:80px;width:260px;transform:rotate(5deg)"><img src="${img('tiny-dungeon/20-shop.png')}"></div>
    <div class="phone" style="left:505px;top:40px;width:275px"><img src="${img('tiny-dungeon/01-menu.png')}"></div>` },
  'swahn-chatt/phones': { a: '#14b8a6', b: '#6366f1', bg: '#061012', html: `
    <div class="phone" style="left:255px;top:90px;width:255px;transform:rotate(-5deg)"><img src="${img('swahn-chatt/2_conversation_group_light.png')}"></div>
    <div class="phone" style="left:770px;top:90px;width:255px;transform:rotate(5deg)"><img src="${img('swahn-chatt/30_reactions_dark.png')}"></div>
    <div class="phone" style="left:505px;top:50px;width:270px"><img src="${img('swahn-chatt/1_conversations_dark.png')}"></div>` },
  'swahn-chatt/tablet': { a: '#14b8a6', b: '#0ea5e9', bg: '#061012', html: `
    <div class="phone" style="left:250px;top:62px;width:780px;border-radius:30px;padding:14px"><img style="border-radius:18px" src="${img('swahn-chatt/74_tablet_two_pane_dark.png')}"></div>` },
  'swahn-chatt/media': { a: '#0ea5e9', b: '#14b8a6', bg: '#061012', html: `
    <div class="phone" style="left:360px;top:60px;width:270px;transform:rotate(-4deg)"><img src="${img('swahn-chatt/31_media_grid_light.png')}"></div>
    <div class="phone" style="left:660px;top:60px;width:270px;transform:rotate(4deg)"><img src="${img('swahn-chatt/40c_call_connected_video_dark.png')}"></div>` },
  'ashfall/classes': { a: '#f97316', b: '#22d3ee', bg: '#0b0907', html: `
    <div class="ghost" style="left:40px;top:-40px;font-size:230px">ASHFALL</div>
    ${cardRow([['Ashfall/bastion.png', 'Bastion'], ['Ashfall/spectre.png', 'Spectre'], ['Ashfall/xenomant.png', 'Xenomant'], ['Ashfall/lightbearer.png', 'Lightbearer']], { top: 150, h: 480, w: 280, gap: 20, left: 70 })}` },
  'ashfall/bosses': { a: '#ef4444', b: '#f59e0b', bg: '#0b0907', html: `
    <div class="ghost" style="left:40px;top:-40px;font-size:230px">ASHFALL</div>
    ${cardRow([['Ashfall/boss-ashen_colossus.png', 'Ashen Colossus'], ['Ashfall/boss-brood_mother.png', 'Brood Mother'], ['Ashfall/boss-choir_mother.png', 'Choir Mother']], { top: 170, h: 380, w: 380, gap: 25, left: 52 })}` },
  'ashfall-fps/arsenal': { a: '#f97316', b: '#84cc16', bg: '#0a0a08', html: `
    <div class="ghost" style="left:30px;top:-40px;font-size:200px">SLAGWIRE</div>
    ${cardRow([['ashfall-fps/coil_carbine.webp', 'Coil Carbine'], ['ashfall-fps/arc_scattergun.webp', 'Arc Scattergun'], ['ashfall-fps/dropship.webp', 'Dropship']], { top: 170, h: 380, w: 380, gap: 25, left: 52 })}` },
  'ashfall-fps/refinery': { a: '#84cc16', b: '#f97316', bg: '#0a0a08', html: `
    <div class="ghost" style="left:30px;top:-40px;font-size:200px">SLAGWIRE</div>
    ${cardRow([['ashfall-fps/cooling_tower.webp', 'Cooling tower'], ['ashfall-fps/dead_lumen.webp', 'Dead Lumen'], ['ashfall-fps/coil_carbine.webp', 'Coil Carbine']], { top: 170, h: 380, w: 380, gap: 25, left: 52 })}` },
  'lodestone/pipeline': { a: '#3b82f6', b: '#22d3ee', bg: '#060a14', html: `
    <style>.st{position:absolute;top:150px;display:flex;gap:16px;left:70px;align-items:center}
    .st div{width:170px;height:96px;border-radius:14px;border:1px solid rgba(147,197,253,.35);background:rgba(15,23,42,.85);display:grid;place-items:center;font:700 22px ui-monospace,monospace;color:#bfdbfe;box-shadow:0 0 40px -10px #3b82f6}
    .st div small{display:block;font:500 12px ui-monospace,monospace;color:#64748b;text-align:center;margin-top:4px}
    .st span{color:#3b82f6;font:700 26px ui-monospace,monospace}
    .fr{position:absolute;top:340px;width:300px;height:225px;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.15);box-shadow:0 30px 60px -20px #000}
    .fr img{width:100%;height:100%;object-fit:cover}</style>
    <div class="st"><div><p>HTML<small>tokenizer</small></p></div><span>→</span><div><p>DOM<small>arena</small></p></div><span>→</span><div><p>Style<small>cascade</small></p></div><span>→</span><div><p>Layout<small>flex · grid</small></p></div><span>→</span><div><p>Paint<small>tiny-skia</small></p></div></div>
    <div class="fr" style="left:150px;transform:rotate(-3deg)"><img src="${img('Lodestone/blocks.png')}"></div>
    <div class="fr" style="left:490px;top:360px"><img src="${img('Lodestone/text-wrap.png')}"></div>
    <div class="fr" style="left:830px;transform:rotate(3deg)"><img src="${img('Lodestone/cascade.png')}"></div>
    <div class="mono" style="position:absolute;left:70px;top:70px;font-size:15px;color:#60a5fa;letter-spacing:.2em">LODESTONE · A BROWSER ENGINE IN RUST</div>` },
  'ferrite/window': { a: '#4f5bff', b: '#8c9bff', bg: '#05060f', html: `
    <style>.tabs{display:flex;gap:6px;padding:8px 10px 0;background:#10122a}
    .tab{height:34px;width:200px;border-radius:10px 10px 0 0;background:#181b3a;display:flex;align-items:center;gap:8px;padding:0 12px;font-size:13px;color:#8d93c9}
    .tab.on{background:#1f2350;color:#e5e7ff}.tab i{width:14px;height:14px;border-radius:4px;background:#4350dc}
    .addr{display:flex;align-items:center;gap:12px;height:48px;padding:0 14px;background:#1f2350;border-bottom:1px solid rgba(255,255,255,.08)}
    .addr span{flex:1;height:32px;border-radius:16px;background:#0d0f24;display:flex;align-items:center;padding:0 16px;font:13px ui-monospace,monospace;color:#9aa3ff}
    .dot{width:12px;height:12px;border-radius:50%;background:#2a2f63}</style>
    <div class="win" style="left:140px;top:70px;width:1000px;height:600px;background:#0b0c1f">
      <div class="tabs"><div class="tab on"><i></i>New tab</div><div class="tab"><i style="background:#2a2f63"></i>Bookmarks</div><div class="tab"><i style="background:#2a2f63"></i>Downloads</div></div>
      <div class="addr"><b class="dot"></b><b class="dot"></b><b class="dot"></b><span>ferrite://newtab</span></div>
      <div style="display:grid;place-items:center;height:460px;background:radial-gradient(500px 300px at 50% 40%,rgba(79,91,255,.25),transparent)">
        <div style="text-align:center"><img src="${img('ferrite/icon.svg')}" style="width:150px;height:150px;filter:drop-shadow(0 0 40px #4f5bff)">
        <div style="font-size:54px;font-weight:800;letter-spacing:-.03em;margin-top:10px">Ferrite</div>
        <div style="margin:22px auto 0;width:520px;height:48px;border-radius:24px;background:#14163a;border:1px solid rgba(140,155,255,.3)"></div></div>
      </div>
    </div>` },
  'claude-skills/skills': { a: '#d97757', b: '#f59e0b', bg: '#0c0806', html: `
    <div class="win" style="left:90px;top:60px;width:1100px;height:600px"><div class="bar"><i></i><i></i><i></i><span>~/.claude/skills</span></div>
      <pre class="mono" style="padding:20px 24px;font-size:15px;line-height:1.6;color:#e7d3c8"><span style="color:#d97757">$</span> ls skills/ | wc -l
<span style="color:#fbbf24">${read('claude-skills/list.txt').trim().split('\n').length}</span>
<span style="color:#d97757">$</span> ls skills/
${(() => { const n = read('claude-skills/list.txt').trim().split('\n'); const col = 3, rows = Math.ceil(n.length / col); let s = ''; for (let r = 0; r < Math.min(rows, 14); r++) { for (let c = 0; c < col; c++) { const v = n[c * rows + r] || ''; s += v.padEnd(36).slice(0, 36); } s += '\n'; } return esc(s); })()}</pre></div>` },
  'cinderspire/combat': { a: '#f59e0b', b: '#ef4444', bg: '#0a0806', html: `
    <div class="win" style="left:150px;top:55px;width:980px;height:610px"><div class="bar"><i></i><i></i><i></i><span>python3 play_cinderspire.py</span></div>
      <pre class="mono" style="padding:16px 22px;font-size:14.6px;line-height:1.38;color:#fbbf24">${esc(read('cli-games/cinder.txt'))}</pre></div>` },
  'coriolis/flight': { a: '#22c55e', b: '#0ea5e9', bg: '#05080a', html: `
    <div class="win" style="left:150px;top:55px;width:980px;height:610px"><div class="bar"><i></i><i></i><i></i><span>python3 play_coriolis.py</span></div>
      <pre class="mono" style="padding:16px 22px;font-size:14.6px;line-height:1.38;color:#4ade80">${esc(read('cli-games/coriolis.txt'))}</pre></div>` },
  'xteink-epub/convert': { a: '#94a3b8', b: '#22d3ee', bg: '#07090c', html: `
    <style>.reader{position:absolute;left:150px;top:70px;width:340px;height:580px;border-radius:28px;background:#1d1f24;border:1px solid rgba(255,255,255,.16);padding:26px 22px 60px;box-shadow:0 40px 80px -20px #000}
    .ink{width:100%;height:100%;background:#d9d9d2;border-radius:4px;padding:34px 26px;font-family:Georgia,"DejaVu Serif",serif;color:#2b2b2b}
    .ink h4{font-size:22px;margin-bottom:18px}.ink i{display:block;height:9px;background:#6b6b66;border-radius:2px;margin:11px 0;opacity:.75}</style>
    <div class="reader"><div class="ink"><h4>Chapter 1</h4>${'<i></i>'.repeat(16).replace(/<i><\/i>/g, (m, o) => `<i style="width:${88 + ((o * 7) % 12)}%"></i>`)}</div></div>
    <div class="win" style="left:560px;top:150px;width:620px;height:340px"><div class="bar"><i></i><i></i><i></i><span>xteink-epub</span></div>
      <pre class="mono" style="padding:22px 24px;font-size:17px;line-height:1.75;color:#cbd5e1"><span style="color:#22d3ee">$</span> xteink-epub book.epub
<span style="color:#64748b">  images → baseline JPEG, 480×800, grey</span>
<span style="color:#64748b">  fonts, CSS and table of contents checked</span>
<span style="color:#a3e635">✓</span> book.xteink.epub</pre></div>` },
  // Nätlabb: skärmbilderna från repot är 1400×900, så de läggs i ett fönster
  'natlabb/build': { a: '#3fe0b0', b: '#a855f7', bg: '#05100d', html: `
    <div class="win" style="left:170px;top:40px;width:940px;height:638px"><div class="bar"><i></i><i></i><i></i><span>Nätlabb — 02a.json</span></div>
      <img src="${img('natlabb/skarmbild.png')}" style="display:block;width:940px"></div>` },
  'natlabb/welcome': { a: '#3fe0b0', b: '#0ea5e9', bg: '#05100d', html: `
    <div class="win" style="left:170px;top:40px;width:940px;height:638px"><div class="bar"><i></i><i></i><i></i><span>Nätlabb</span></div>
      <img src="${img('natlabb/valkommen.png')}" style="display:block;width:940px"></div>` },
  // LFS: arkitekturen ur README:n och agentens panel i COSMIC (docs/bilder/cosmic-applet-ai.png)
  'lfs/agent': { a: '#22d3ee', b: '#a3e635', bg: '#05090c', html: `
    <div class="win" style="left:60px;top:200px;width:720px;height:350px"><div class="bar"><i></i><i></i><i></i><span>docs/arkitektur.md</span></div>
      <pre class="mono" style="padding:24px 26px;font-size:15.5px;line-height:1.7;color:#cbd5e1"><span style="color:#22d3ee">COSMIC (Wayland)</span>: launcher, panel-applet, polkit
        <span style="color:#64748b">│ ACP</span>
<span style="color:#a3e635">goose serve</span>  ──►  Anthropic / OpenAI-compatible /
                local llama.cpp (RTX 5060)
        <span style="color:#64748b">│ MCP</span>
MCP servers: systemd · packages · network
             hardware · snapshot · actions
        <span style="color:#64748b">│ polkit + risk classes + btrfs snapshots</span>
<span style="color:#fbbf24">LFS 13.1 + BLFS</span> · Linux 7.3 + NVIDIA open modules</pre></div>
    <div class="card" style="left:840px;top:40px;width:400px;height:640px;background:#1b1b1b"><img src="${img('lfs/cosmic-applet-ai.png')}" style="object-fit:contain"></div>
    <div class="mono" style="position:absolute;left:62px;top:155px;font-size:15px;color:#22d3ee;letter-spacing:.2em">AI-NATIVE LINUX FROM SCRATCH</div>` },
  // Piller-appen: ritad efter kortet i MainActivity.kt (mörkt tema, samma färger och texter)
  'piller-appen/phone': { a: '#80d4d6', b: '#ffb74d', bg: '#061010', html: `
    <style>.scr{background:#191c1c;border-radius:26px;height:600px;padding:20px 14px;font-family:Roboto,Inter,system-ui,sans-serif;color:#e0e3e2}
    .top{font-size:22px;padding:6px 6px 16px}.med{background:#282b2b;border-radius:12px;padding:16px;margin-bottom:12px}
    .med h5{font-size:20px;font-weight:500}.med small{display:block;font-size:12px;color:#bec8c8;margin-top:2px}
    .big{font-size:23px;font-weight:600;margin-top:12px}.prog{height:4px;border-radius:2px;background:#4a3a24;margin:8px 0 2px}.prog i{display:block;height:4px;width:46%;border-radius:2px;background:#ffb74d}
    .meta{font-size:13.5px;color:#bec8c8;margin-top:6px}.btns{display:flex;gap:8px;margin-top:12px}
    .btns b{flex:1;height:40px;border-radius:20px;background:#80d4d6;color:#003738;font-size:14px;font-weight:500;display:grid;place-items:center}
    .btns u{text-decoration:none;height:40px;padding:0 16px;border-radius:20px;border:1px solid #899392;color:#80d4d6;font-size:14px;display:grid;place-items:center}
    .note{position:absolute;left:750px;top:180px;width:420px;border-radius:22px;background:#2b2f2f;border:1px solid rgba(255,255,255,.12);padding:18px 20px;box-shadow:0 30px 60px -20px #000;font-family:Roboto,Inter,system-ui,sans-serif}
    .note small{color:#9aa5a5;font-size:13px}.note p{font-size:18px;margin-top:6px;color:#eef3f3}</style>
    <div class="phone" style="left:380px;top:50px;width:340px"><div class="scr">
      <div class="top">Piller-appen</div>
      <div class="med"><h5>Paracetamol</h5><small>Minst 4 h mellan doser · högst 4 per dygn</small>
        <div class="big" style="color:#ffb74d">Vänta 2 h 14 min</div><div style="font-size:15px">Kan tas igen kl 15:42</div>
        <div class="prog"><i></i></div><div class="meta">Senast kl 11:42 · 2 av 4 doser senaste dygnet</div>
        <div class="btns"><b>Jag tog en nu</b><u>Annan tid</u></div></div>
      <div class="med"><h5>Ipren</h5><small>Minst 4 h mellan doser · högst 3 per dygn</small>
        <div class="big" style="color:#81c784">Kan tas nu</div>
        <div class="btns"><b>Jag tog en nu</b><u>Annan tid</u></div></div>
    </div></div>
    <div class="note"><small>Piller-appen · nu</small><p>Nu kan du ta Paracetamol igen</p></div>` }
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const only = process.argv[3];
  for (const [name, c] of Object.entries(COVERS)) {
    if (only && !name.startsWith(only)) continue;
    // Sidan läses från en fil bredvid råbilderna, så att file://-bilderna får laddas
    const tmp = path.join(RAW, '.cover.html');
    fs.writeFileSync(tmp, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE}</style></head>
      <body style="--a:${c.a};--b:${c.b};--bg:${c.bg}">${c.html}</body></html>`);
    await page.goto('file://' + tmp, { waitUntil: 'load' });
    await page.waitForTimeout(150);
    const file = path.join(OUT, name + '.jpg');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
    console.log('ok', name);
  }
  await browser.close();
})();
