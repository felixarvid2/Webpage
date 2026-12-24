# Webpage

En sida som visar alla mina öppna projekt på GitHub, med senast uppdaterade först. Designen är samma som på
[Html-spels webbplats](https://felixarvid2.github.io/Html-spel/): ett bildspel med utvalda projekt överst, siffror
och språk i mitten, och ett kort per projekt med bilder, beskrivning, språk, datum och en knapp för att spela,
öppna webbsidan, ladda ner eller läsa koden.

**[felixarvid2.github.io/Webpage](https://felixarvid2.github.io/Webpage/)** (GitHub Pages från grenen `main`).

![Startsidan med bildspelet](docs/site.jpg)

![Projektkorten](docs/site-projects.jpg)

Engelska är standard; svenska väljs med **SV**, tangenten `L` eller `?lang=sv`. Html-spel öppnas på samma språk.
Filtrera på typ (spel, appar, webbläsare, verktyg) eller klicka på ett programspråk. Håll muspekaren över ett kort
så bläddrar det mellan projektets bilder.

## Vilka projekt som är med

Alla publika repon på [github.com/felixarvid2](https://github.com/felixarvid2) utom:

- privata repon,
- forkar (anoxrtx, QindieGL, python-koans, tailremote-linux-client),
- repon från nätverksteknikerutbildningen (nvt26-felix, Grupparbete-python-, python-exercises, lektionv3).
  Undantagen är Nätlabb (natlabb) och de två Krabba-spelen (Krabba-passet och krabba-spelet-rust), som är med,
- profil-README:n (felixarvid2) och den här sidan.

Repon som innehåller flera projekt visas som ett kort per projekt i stället för ett kort för hela repot:

| Repo | Kort |
|---|---|
| Html-spel | Apex Drift, Aether & Iron, Ashen Crown, Bastion Protocol, Cinder & Brass, FRACTURE, Lyktbäraren, Signal Lost |
| test | Rune, Dungeon Dice Deluxe, Fartvakt, xteink-epub (inte Nordviks nät och VLAN-verktyget, som hör till utbildningen, och inte kopian av Tiny Dungeon, som har ett eget repo) |
| LFS-programs | Skärmbild, Bildvisare, Urklippshistorik, Musik, Miniräknare |
| kinora-plugins | Open Streams |
| cli-games | CINDERSPIRE, CORIOLIS |

Ett sådant projekt får `dir` (mappen) eller `file` (filen) i `CONFIG.projects`, så att kortet visar sökvägen och
länkar till rätt mapp på GitHub.

## Lägga till eller ändra ett projekt

All data finns i `index.html`:

1. Lägg till projektet i `CONFIG.projects` (sorterat på `updated`, nyast först): `slug`, `repo`, `kind`
   (`game`, `app`, `browser` eller `tools`), `lang`, `accent`, `updated`, `shots` och vid behov `link`
   (`play`, `site` eller `download`), och `dir` eller `file` om projektet ligger i ett repo med flera projekt.
   Projekten i `CONFIG.pinned` (i dag Kladd, Kinora och Lodestone) visas alltid först, både bland korten och i
   bildspelet. Lägg det i `CONFIG.featured` om det ska vara med i bildspelet.
2. Skriv texterna i `TEXT.en.projects` och `TEXT.sv.projects`.
3. Lägg bilderna i `img/<slug>/<namn>.jpg` (1280×720). Skärmdumpar från repot beskärs till 16:9; projekt utan
   skärmdumpar får en omslagsbild från `tools/covers.js` (`node tools/covers.js <mapp med råbilder>`).
4. Kör testet.

## Test

```bash
node test/site.js          # skrivbord 1280×720 och mobil 390×844, felar vid konsolfel
DOCS=1 node test/site.js   # uppdaterar också docs/site*.jpg
```

**Slå på GitHub Pages en gång:** Settings → Pages → Build and deployment → Source: *Deploy from a branch*,
Branch: `main`, mapp `/ (root)`.
