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
- forkar (anoxrtx, QindieGL, python-koans),
- repon från nätverksteknikerutbildningen (nvt26-felix, Krabba-passet, krabba-spelet-rust, Grupparbete-python-,
  python-exercises, lektionv3),
- profil-README:n (felixarvid2), den här sidan, och Ferrite-gecko, som i dag har samma innehåll som Lodestone.

## Lägga till eller ändra ett projekt

All data finns i `index.html`:

1. Lägg till projektet i `CONFIG.projects` (sorterat på `updated`, nyast först): `slug`, `repo`, `kind`
   (`game`, `app`, `browser` eller `tools`), `lang`, `accent`, `updated`, `shots` och vid behov `link`
   (`play`, `site` eller `download`). Lägg det i `CONFIG.featured` om det ska vara med i bildspelet.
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
