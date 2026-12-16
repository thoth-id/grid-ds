# 0007. One code style for the TypeScript sources

- Status: Accepted
- Date: 2026-12-15

## Context

The TypeScript conversion (ADR 0006) kept the dense style of the old ES5 closure: semicolons, one-line `if` blocks and functions, nested ternaries, props read as `p.x`, single-letter names and lines past 120 characters. The repo has no formatter or linter config, so the style lived only in the code.

## Decision

The sources in `core/lib/`, `react/` and `tsdown.config.ts` follow the owner's code style: no semicolons, single quotes, braces on every `if`, blank lines around blocks, lines of at most 120 characters, one property per line, props destructured in the body, no nested ternaries, descriptive names, unions of more than two members as named exported types, and no `!` or casts that only silence errors. `core/lib/utils.ts`, `react/components/Button/Button.ts` and `react/components/Table/Table.ts` are the reference files.

The project's own rules still win over the style where they meet: `<Name>/<Name>.ts` folders, `h(...)` without JSX, the trailing `export { ... }` list, and imports left in the order the IDE sorts them. Prop fallbacks keep their exact runtime semantics (`||`, `??`, `!== false`), because plain-JS callers of `window.Grid` pass `null` and `''`.

## Consequences

- Sources are about twice as long, and easier to read and diff.
- Scripts that read the sources must not rely on semicolons (`scripts/assemble.py` was fixed for this).
- Without a formatter, the style is kept by review and by copying the reference files.
- Rejected: adding Prettier or Biome, a new dev dependency that still cannot express every rule (one property per line, named comparisons).
