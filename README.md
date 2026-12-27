<!-- SPDX-License-Identifier: GPL-3.0-or-later -->
<div align="center">

<img src="public/brand/lunareda.svg" width="96" alt="">

# lunareda.org

**The website of LunarEDA, the home of LunarSchem, LunarWave and LunarLayout.**

[![Checks](https://github.com/lunareda/lunareda.org/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/lunareda/lunareda.org/actions/workflows/check.yml)
[![Published](https://github.com/lunareda/lunareda.org/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/lunareda/lunareda.org/actions/workflows/deploy.yml)
[![Text: CC BY 4.0](https://img.shields.io/badge/text-CC%20BY%204.0-fabd2f)](LICENSE-CONTENT)
[![Code: GPL-3.0-or-later](https://img.shields.io/badge/code-GPL--3.0--or--later-fabd2f)](LICENSE)

**Visit [lunareda.org](https://lunareda.org)**

<img src="public/img/home/hero-1280.webp" width="800" alt="The LunarSchem window from the home page: an amplifier's schematic beside its chip layout, with the simulated step response below">

</div>

Looking for the program? It is in [lunarschem](https://github.com/lunareda/lunarschem), and its user guide in
[docs.lunareda.org](https://github.com/lunareda/docs.lunareda.org).

## Work on it

The site is fully static and built with [Astro](https://astro.build). You need Node 22.23.4 or newer.

```sh
npm ci
npm run dev      # local preview with live reload
npm run check    # build into dist/ and check links, outside requests and page sizes
npm run waves    # redraw the waveforms from ngspice (only after a change in sim/; needs ngspice)
```

Run `npm run check` before you send a change. [`AGENTS.md`](AGENTS.md) has the rules, for people and agents alike: claim
only what the released apps do, load nothing from other hosts, and keep the lite page light.

<details>
<summary><b>How it is put together</b></summary>

- `src/pages/`: one file per page. `src/layouts/Base.astro` holds the head, navigation and footer.
- `public/brand/`: the logos, each with a simpler version for small sizes.
- `public/img/home/`: real LunarSchem desktop screenshots on the home page, each at 640, 1280 and 2048 px. They are taken
  from a 1280 x 832 window on a 2x display with the interface zoomed out two steps, and converted with
  `cwebp -q 80 -m 6 -resize <width> 0`. The designs come from the LunarSchem examples repository; `src/pages/index.astro`
  says which one each picture links to.
- `src/drawings/`: the amplifier drawn as SVG (`hero-*.svg`) for the LunarSchem and LunarWave pages, drawn to be
  electrically correct.
- `sim/`: the ngspice netlist of that amplifier. `scripts/plot-waves.mjs` runs it and writes `hero-waveform.svg`; do not
  edit that file by hand. When the circuit changes, change its netlist too.
- `src/styles/site.css`: the colours, as variables, for the dark and the light mode. `src/scripts/theme.js` follows the
  device's setting until the visitor uses the button in the header.
- `src/middleware.ts`: makes links to other sites open in a new tab.
- `src/scripts/`: small scripts, no frameworks. `lite.js` runs before the first paint and picks the full or the lite page;
  `home.js` moves the camera over the circuits as you scroll and swaps in the sharp screenshots.
- `src/assets/fonts/`: Inter for text and headings, JetBrains Mono for code and labels, hosted with the site. Space
  Grotesk is kept there but not used.

</details>

<details>
<summary><b>The lite page</b></summary>

The lite page has no web fonts, no animation and no moving camera. It turns on by itself when the browser reports Data
Saver, a slow connection, a low-memory or low-core device, or a request for reduced motion or reduced data, and the "Lite
page" button in the header overrides it. Connection and memory signals exist only in some browsers; core count and reduced
motion work everywhere.

</details>

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages at lunareda.org (`.github/workflows/deploy.yml`; the
domain is in `public/CNAME` and the repository's Pages settings). The Download buttons open the latest LunarSchem release
page (`src/lib/links.ts`).

## Licence

- **Words and drawings** (the pages' text and `src/drawings/`): [CC BY 4.0](LICENSE-CONTENT). Credit "LunarEDA" and link to
  lunareda.org when you reuse them.
- **Code** (components, layouts, scripts, styles, build and check scripts): [GPL-3.0-or-later](LICENSE).
- **Fonts** in `src/assets/fonts/`: SIL Open Font License 1.1, in `public/licenses/`.
- **The LunarEDA names and logos** are covered by neither; they follow the
  [trademark policy](https://github.com/lunareda/.github/blob/main/TRADEMARK.md).
