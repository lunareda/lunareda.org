# Working on this repository

Rules for anyone, person or agent, who changes this site.

## Commits
- Group related changes into one meaningful commit; no minor commits.
- Every commit carries both co-author lines:
  `Co-authored-by: lokesh31415 <47353267+lokesh31415@users.noreply.github.com>` and the line of the
  agent that wrote it.
- Run `npm run check` before every commit and never commit anything that fails it.

## Content
- Never name a commercial or closed-source product. Describe the feature instead. Open-source
  tools FerroSchem works with (xschem, ngspice, OpenVAF, Magic, KLayout) are fine.
- Claim only what the released FerroSchem and FerroSignal actually do.
- Circuits on the site must be electrically correct: real topologies, correct pin order and
  feedback polarity. Do not label circuits by name on the page.

## Speed and access
- Nothing loads from another host: fonts, scripts and styles ship with the site.
- Keep the lite page light: no web fonts, no animation, no autoplaying media, no embeds until the
  visitor asks for them. `npm run check` enforces the page budgets.
- Every page keeps the skip link, landmarks, visible focus and `prefers-reduced-motion` support.
  Decorative drawings are `aria-hidden`; meaningful ones have `role="img"` and a label.
