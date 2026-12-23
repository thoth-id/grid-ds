# 0022. One playground per package in playgrounds/, with a page per component

- Status: Accepted, supersedes the gallery interface of 0015 and the `examples/` folder of 0012
- Date: 2026-12-23

## Context

The galleries show what a component looks like, but not the code that makes it, its props, or what a prop does. That was only in the READMEs, away from the running component. ADR 0015 put every component on one long page, which is good for browsing and leaves no room for code and an API table.

## Decision

- `examples/` is now `playgrounds/`, with one app per package: `playgrounds/react/` and `playgrounds/gpui/` (crate `grid-playground-gpui`). Both have the same interface: a sidebar of every component by group, a search, theme and density, and one page per component.
- A full page has, in this order: a summary with the components to consider instead, a playground (the component with a control per prop and the code for the current values), examples, API, keyboard, mouse (only gestures that a person would not guess, such as a drag or a double click), and do and don't. A part with nothing to say is left out.
- An example is a pair of real files in `playgrounds/examples/<name>/`, one `.tsx` and one `.rs`. The React app compiles and runs the first, the GPUI app the second, and both show the text of the two with a React and GPUI switch, their own package first. The code under the playground controls is written by a function, not read from a file, and stays in the language of the app.
- The playground preview of the React app shows light and dark, one above the other. A large component or one that covers the window follows the theme of the page. In GPUI the theme is global to the app, so its preview always follows the page.
- API rows and controls are written by hand and checked by the compiler where the language allows it. A parser finds no props for components with union types, and says nothing about when to use a prop.
- The API and the anatomy have the same React and GPUI switch as the examples. Each app keeps the tables of its own package, and `scripts/gallery.py` writes a copy for the other app (`gpuiApi.ts` and `react_api.rs`), which `--check` compares.
- A component with no full page yet shows its Overview (the preview or the GPUI page) and its specimen tabs from ADR 0015 as labelled sections. Previews stay as they are: they feed the design export, the tests and `parity.py`.
- `scripts/gallery.py` keeps failing when the two apps list different components or specimen labels, and also when the examples of a full page have different titles.

## Consequences

- A change to a public prop also changes the page, and the compiler reports most of what was missed.
- The React app needs a build step for its `.tsx` files (tsdown, already in the repo). Its output goes to `harness/`, which is not committed.
- Opening layers such as Dialog are shown in a frame in the React app, so they do not cover the page. GPUI has no frames: the layer opens over the window.
- Rejected: a playground next to the galleries (two apps per package with the same component list), code written as text next to the example (it goes out of date).
