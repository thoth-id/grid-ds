# Variants

One core, three variants. A variant changes density and type scale, never colours, radius or components. Set it once with `data-gds-density` on `<html>`.

| Variant | For | `data-gds-density` | Control height | UI text | Largest heading |
| --- | --- | --- | --- | --- | --- |
| Product | dashboards, admin, internal tools | `compact` | `control-sm` | 13px | `h1` |
| App | mobile and touch-first apps | `comfortable` | `control-lg` | 16px (`body-lg`) | `h1` |
| Site | marketing and landing pages | none | `control-md` | 14px, prose in `body-lg` | `display` |

## Product

- Tables and forms lead. Metrics go in a `Group` with `layout="grid"`, filters in a horizontal `Group`.
- Page padding `space-6`, gap between sections `space-6`.

## App

- 44px targets everywhere; never mix in `control-sm`. Inputs use 16px text so iOS does not zoom on focus.
- Lists are full-width rows split by `line`. The main action is a full-width primary button at the bottom.
- Page padding `space-4`.

## Site

- Wrap content in `gds-container` (1120px), split it into `gds-section`s, open with `gds-hero`, `gds-display` and `gds-lead`, and show features in `gds-feature-grid`. See `TemplateLanding`.
- `display` for the hero, `body-lg` paragraphs under 70 characters a line.
- Separate sections with a full-width `line` rule, not alternating backgrounds.
- Page padding `space-8` on desktop, `space-4` on phones.

## Per project

Change only the product name and logo. Buttons stay `primary`. If a project really needs a brand hue, add one `brand` token and use it on the logo and one hero element, never on controls or status.
