// Links to other sites open in a new tab, and say so to screen readers. Done here, over the
// finished page, so that no page has to remember it.
import { defineMiddleware } from "astro:middleware";

const OUTSIDE = /<a\b((?:[^>"]|"[^"]*")*\shref="https?:\/\/(?!ferromicro\.org)[^"]*"(?:[^>"]|"[^"]*")*)>([\s\S]*?)<\/a>/g;

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.includes("text/html")) return response;
  const html = (await response.text()).replace(
    OUTSIDE,
    '<a$1 target="_blank" rel="noopener">$2<span class="sr-only"> (opens in a new tab)</span></a>',
  );
  return new Response(html, response);
});
