// Every internal link goes through here, so the site still works if it is ever served from a
// sub-path (Astro's base setting).
const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export function url(path: string): string {
  return base + path.replace(/^\//, "");
}

export const DOCS = "https://docs.ferroeda.org/";
export const GITHUB = "https://github.com/ferro-eda";
export const REPO = "https://github.com/ferro-eda/ferroschem";
export const RELEASES = REPO + "/releases/latest";
export const ISSUES = REPO + "/issues";
export const WEBAPP = "https://schem.ferroeda.org/";
export const FERROWAVE_REPO = "https://github.com/ferro-eda/ferrowave";
export const FERROLAYOUT_REPO = "https://github.com/ferro-eda/ferrolayout";

export const NAV: { label: string; href: string; section?: string }[] = [
  { label: "FerroSchem", href: url("ferroschem/"), section: "ferroschem" },
  { label: "FerroWave", href: url("ferrowave/"), section: "ferrowave" },
  { label: "FerroLayout", href: url("ferrolayout/"), section: "ferrolayout" },
  { label: "Learn", href: url("learn/"), section: "learn" },
  { label: "Docs", href: DOCS },
  { label: "GitHub", href: GITHUB },
];
