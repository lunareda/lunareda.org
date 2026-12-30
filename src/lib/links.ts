// Every internal link goes through here, so the site still works if it is ever served from a
// sub-path (Astro's base setting).
const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export function url(path: string): string {
  return base + path.replace(/^\//, "");
}

export const DOCS = "https://docs.lunareda.org/";
export const GITHUB = "https://github.com/lunareda";
export const REPO = "https://github.com/lunareda/lunarschem";
export const ROADMAP = GITHUB + "/.github/blob/main/ROADMAP.md";
export const VISION = GITHUB + "/.github/blob/main/VISION.md";
export const RESEARCH = GITHUB + "/.github/blob/main/RESEARCH.md";
export const EXAMPLES = GITHUB + "/lunarschem-examples/tree/main/";
export const RELEASES = REPO + "/releases/latest";
export const ISSUES = REPO + "/issues";
export const WEBAPP = "https://schem.lunareda.org/";

// Until the first release is out, links to the downloads and the web app show "coming soon"
// (src/components/ReleaseLink.astro). Set this to true when release build 1 is published.
export const RELEASED = true;
export const LUNARWAVE_REPO = "https://github.com/lunareda/lunarwave";
export const LUNARLAYOUT_REPO = "https://github.com/lunareda/lunarlayout";

export const NAV: { label: string; href: string; section?: string }[] = [
  { label: "LunarSchem", href: url("lunarschem/"), section: "lunarschem" },
  { label: "LunarWave", href: url("lunarwave/"), section: "lunarwave" },
  { label: "LunarLayout", href: url("lunarlayout/"), section: "lunarlayout" },
  { label: "Learn", href: url("learn/"), section: "learn" },
  { label: "Docs", href: DOCS },
  { label: "GitHub", href: GITHUB },
];
