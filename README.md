# ferroeda.org

The website for FerroEDA: the home of FerroSchem, FerroWave and FerroLayout. Built with
[Astro](https://astro.build) as a fully static site.

## Work on it

You need Node.js 22.23.4 or newer.

```sh
npm ci            # install
npm run dev       # local preview with live reload
npm run check     # build into dist/ and check links, outside requests and page sizes
npm run waves     # redraw the waveforms from ngspice (only after changing sim/; needs ngspice)
```

## How it is put together

- `src/pages/`: one file per page. `src/layouts/Base.astro` holds the head, navigation and footer.
- `src/drawings/`: the circuits as SVG. `canvas.svg` is the moving background on the home page;
  `hero-*.svg` is the app window in the hero. Every circuit is drawn to be electrically correct.
- `sim/`: one ngspice netlist per circuit. `scripts/plot-waves.mjs` runs them and writes
  `waves.svg` and `hero-waveform.svg`; do not edit those two by hand. When a circuit changes,
  change its netlist too.
- `src/styles/site.css`: the Oxide theme. Colours come from FerroSchem's own dark theme and canvas
  palette.
- `src/scripts/`: small scripts, no frameworks. `lite.js` runs before the first paint and picks
  the full or the lite page; `home.js` moves the camera over the circuits as you scroll.
- `src/assets/fonts/`: Inter for text and headings, JetBrains Mono for code and labels, hosted with
  the site (SIL Open Font License 1.1, texts in `public/licenses/`). Space Grotesk is kept there but
  not used.

## The lite page

The lite page has no web fonts, no animation and no moving camera. It turns on by itself when the
browser reports Data Saver, a slow connection, a low-memory or low-core device, or a request for
reduced motion or reduced data, and the "Lite page" button in the header overrides it. Connection
and memory signals exist only in some browsers; core count and reduced motion work everywhere.

## Publishing

Every push to `main` builds the site (`npm run check`) and publishes it to GitHub Pages at
ferroeda.org (`.github/workflows/deploy.yml`; the domain is in `public/CNAME` and the
repository's Pages settings). The Download buttons open the latest FerroSchem release page
(`src/lib/links.ts`). Video tutorials go on the Learn page when they are published.

## Licence

- **Code** (Astro components, layouts, scripts, styles, build and check scripts): GPL-3.0-or-later,
  in [`LICENSE`](LICENSE).
- **Content** (the words on the pages and the drawings in `src/drawings/`): Creative Commons
  Attribution 4.0 International (CC BY 4.0), in [`LICENSE-CONTENT`](LICENSE-CONTENT). Credit
  "FerroEDA" and link to ferroeda.org when you reuse it.
- **Fonts** in `src/assets/fonts/` keep their own SIL Open Font License, in `public/licenses/`.
- The FerroEDA, FerroSchem, FerroWave and FerroLayout names and the logos are covered by neither licence; they
  follow the FerroEDA brand and trademark policy.
