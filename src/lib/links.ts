// Every internal link goes through here, so the site still works if it is ever served from a
// sub-path (Astro's base setting).
const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export function url(path: string): string {
  return base + path.replace(/^\//, "");
}

export const DOCS = "https://docs.ferromicro.org/";
export const GITHUB = "https://github.com/ferromicro";
export const REPO = "https://github.com/ferromicro/ferroschem";
export const EXAMPLES = GITHUB + "/ferroschem-examples/tree/main/";
export const RELEASES = REPO + "/releases/latest";
export const ISSUES = REPO + "/issues";
export const WEBAPP = "https://schem.ferromicro.org/";
export const FERROSIGNAL_REPO = "https://github.com/ferromicro/ferrosignal";
export const FERROLAYOUT_REPO = "https://github.com/ferromicro/ferrolayout";

export const NAV: { label: string; href: string; section?: string }[] = [
  { label: "FerroSchem", href: url("ferroschem/"), section: "ferroschem" },
  { label: "FerroSignal", href: url("ferrosignal/"), section: "ferrosignal" },
  { label: "FerroLayout", href: url("ferrolayout/"), section: "ferrolayout" },
  { label: "Learn", href: url("learn/"), section: "learn" },
  { label: "Docs", href: DOCS },
  { label: "GitHub", href: GITHUB },
];
