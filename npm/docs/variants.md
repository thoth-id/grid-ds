# Variants

One core, three variants. A variant changes density and type scale, never colours, radius or components. Set it once with `data-density` on `<html>`.

| Variant | For | `data-density` | Control height | UI text | Largest heading |
| --- | --- | --- | --- | --- | --- |
| Product | dashboards, admin, internal tools | `compact` | `control-sm` | 13px | `h1` |
| App | mobile and touch-first apps | `comfortable` | `control-lg` | 16px (`body-lg`) | `h1` |
| Site | marketing and landing pages | none | `control-md` | 14px, prose in `body-lg` | `display` |

## Product

- Tables and forms lead. Metrics go in a `CardGrid`, filters in a `Group`.
- Page padding `space-6`, gap between sections `space-6`.

## App

- 44px targets everywhere; never mix in `control-sm`. Inputs use 16px text so iOS does not zoom on focus.
- Lists are full-width rows split by `line`. The main action is a full-width primary button at the bottom.
- Page padding `space-4`.

## Site

- Wrap content in `g-container` (1120px), split it into `g-section`s, open with `g-hero`, `g-display` and `g-lead`, and show features in `g-feature-grid`. See `TemplateLanding`.
- `display` for the hero, `body-lg` paragraphs under 70 characters a line.
- Separate sections with a full-width `line` rule, not alternating backgrounds.
- Page padding `space-8` on desktop, `space-4` on phones.

## Per project

Change only the product name and logo. Buttons stay `primary`. If a project really needs a brand hue, add one `brand` token and use it on the logo and one hero element, never on controls or status.
