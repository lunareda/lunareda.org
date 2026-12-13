# ferroeda.org

The website for FerroEDA: the home of FerroSchem and FerroWave. Built with
[Astro](https://astro.build) as a fully static site.

## Work on it

You need Node.js 22.23.4 or newer.

```sh
npm ci            # install
npm run dev       # local preview with live reload
npm run check     # build into dist/ and check links, outside requests and page sizes
```

## How it is put together

- `src/pages/`: one file per page. `src/layouts/Base.astro` holds the head, navigation and footer.
- `src/drawings/`: the circuits as SVG. `canvas.svg` is the moving background on the home page;
  `hero-*.svg` is the app window in the hero. Every circuit is drawn to be electrically correct.
- `src/styles/site.css`: the Oxide theme. Colours come from FerroSchem's own dark theme and canvas
  palette.
- `src/scripts/`: small scripts, no frameworks. `lite.js` runs before the first paint and picks
  the full or the lite page; `home.js` moves the camera over the circuits as you scroll.
- `src/assets/fonts/`: Inter, Space Grotesk and JetBrains Mono, hosted with the site (SIL Open
  Font License 1.1, texts in `public/licenses/`).

## The lite page

The lite page has no web fonts, no animation and no moving camera. It turns on by itself when the
browser reports Data Saver, a slow connection, a low-memory or low-core device, or a request for
reduced motion or reduced data, and the "Lite page" button in the header overrides it. Connection
and memory signals exist only in Chromium browsers; core count and reduced motion work everywhere.

## Before the 29 December 2026 release

- [ ] Point the download buttons at the release's own files once the build names are known
      (`src/lib/links.ts`, `src/pages/download/`).
- [ ] Link "Open in browser" to the hosted web app.
- [ ] Add the YouTube links on the Learn page.
- [ ] Set up docs.ferroeda.org with Starlight.
- [ ] Register ferroeda.org, add `public/CNAME`, make the repository public, switch on GitHub
      Pages and run the deploy workflow.
- [ ] Replace the placeholder logo.
