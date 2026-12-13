// @ts-check
import { defineConfig } from "astro/config";

// The site is fully static. Pages build to folders (/ferroschem/index.html) so links end in a
// slash on every host.
export default defineConfig({
  site: "https://ferroeda.org",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  compressHTML: true,
});
