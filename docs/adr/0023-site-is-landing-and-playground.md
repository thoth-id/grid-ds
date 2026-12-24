# 0023. The site is a landing page and the playground

- Status: Accepted
- Date: 2026-12-24

## Context

The site on GitHub Pages had a page per component (README and live preview), the design rules, the templates and every ADR, all turned into HTML by `scripts/site.py`. Since ADR 0022 the React playground has a better page per component, but it only ran locally.

## Decision

- The site is a landing page (`site/`) that links to the React playground, which is published as it is in the repo.
- READMEs, rules, templates and ADRs are not on the site. They are read on GitHub.
- `scripts/site.py` copies the playground and the files it loads with the paths they have in the repo, so the app needs no second configuration. The playground is at `/playgrounds/react/`.

## Consequences

- One place shows the components, and a change to a page is on the site after a push to `main`.
- Links to the old pages, such as `/components/Button.html`, stop working.
- The site no longer needs its own Markdown converter.
- Rejected: the playground next to the old pages, which would show every component twice.
