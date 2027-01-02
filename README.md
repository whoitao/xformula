English | [简体中文](README.zh-CN.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/v02/lockup-horizontal-dark.svg">
    <img src="docs/brand/v02/lockup-horizontal.svg" width="320" alt="XFormula">
  </picture>
</p>

<p align="center"><em>A fast, offline-friendly formula reference for teachers, students, and researchers.</em></p>

Search across mathematics, physics, chemistry, and biology, read clear explanations, and copy formulas in the format you need.

Website: [xformula.whoitao.top](https://xformula.whoitao.top)

## Highlights

- **1,171 curated formulas** across 4 subjects, 24 categories, and 3 stages (primary, secondary, university).
- **Multi-dimensional search**: Chinese/English names, aliases, pinyin and pinyin initials, LaTeX commands, tags, and descriptions, combined with subject, stage, and category filters.
- **KaTeX rendering** with `mhchem` support for chemical formulas and reactions.
- **9 copy formats**: raw LaTeX, `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, adaptive inline/block, MathML, SVG, and PNG.
- **Complete formula details**: description, variable table, conditions, pitfalls, examples, references, and related formulas.
- **Local-first**: favorites, recently used formulas, copy-format preference, theme, and language are stored in the browser. No account or backend is required.
- **Light and dark themes**, Chinese and English UI, and responsive layouts.
- **Three surfaces**: Web, Desktop (Tauri 2, offline capable), and Chrome extension (Manifest V3, bundled data).

## Screenshots

![XFormula Web app](docs/images/web.png)

<p align="left">
  <img src="docs/images/extension.png" alt="XFormula Chrome extension popup" width="320" />
</p>

## Project structure

| Path                | Description                                                                       |
| ------------------- | --------------------------------------------------------------------------------- |
| `apps/web`          | Next.js static-export website with Chinese/English routes, SEO, and download page |
| `apps/desktop`      | Tauri 2 desktop shell that reuses the static output from `apps/web`               |
| `apps/extension`    | Chrome MV3 extension with an offline popup                                        |
| `packages/formulas` | Formula JSON data, Zod schemas, validation scripts, and search-index generation   |
| `packages/core`     | Search, rendering, copy/export, analytics, storage, and preference logic          |
| `packages/i18n`     | Chinese/English dictionaries and i18n provider                                    |
| `packages/ui`       | Shared components, styles, themes, and brand mark                                 |

## Tech stack

- **Monorepo**: pnpm workspace
- **Web**: Next.js 16 (static export), React 19, Tailwind CSS 4
- **Desktop**: Tauri 2 (Rust)
- **Extension**: Chrome Manifest V3, Vite
- **Rendering & search**: KaTeX, MiniSearch, pinyin-pro
- **Validation & tooling**: Zod, TypeScript, ESLint, Prettier, Vitest

## Getting started

### Prerequisites

- Node.js 22+
- pnpm 12.21.0 (`corepack enable` is recommended)
- Rust toolchain and Tauri prerequisites are required only for the desktop app

### Install and run

```bash
pnpm install
pnpm dev
```

`pnpm dev` builds the search index and starts the Web dev server at `http://localhost:3500`.

To create the production static export:

```bash
pnpm build
pnpm --filter @xformula/web preview
```

The static output is written to `apps/web/out`.

### Desktop and extension

```bash
# Desktop (requires Rust and Tauri prerequisites)
pnpm desktop:dev
pnpm desktop:build

# Chrome extension (load apps/extension/dist as an unpacked extension)
pnpm build:extension
```

## Common scripts

| Command                        | Description                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------- |
| `pnpm dev`                     | Build the search index and start the Web dev server                          |
| `pnpm build`                   | Validate content, build the index, and export the Web static site            |
| `pnpm validate:content`        | Validate all formula files against the schema                                |
| `pnpm build:index`             | Regenerate formula data and search index under `packages/formulas/generated` |
| `pnpm check:i18n`              | Verify Chinese/English dictionary keys stay in sync                          |
| `pnpm lint`                    | Run ESLint                                                                   |
| `pnpm typecheck`               | Run TypeScript checks across workspaces                                      |
| `pnpm test`                    | Run Vitest unit tests                                                        |
| `pnpm format:check`            | Check formatting with Prettier                                               |
| `pnpm verify`                  | Run the full validation, build, test, and smoke-check pipeline               |
| `pnpm theme:smoke`             | Run the theme smoke check against the static export                          |
| `pnpm desktop:version:check`   | Validate desktop version files against a release tag                         |
| `pnpm extension:version:check` | Validate extension version files against a release tag                       |

## Formula content

Formula definitions live in `packages/formulas/data/{math,physics,chemistry,biology}` as JSON files. Each formula is validated with Zod and indexed at build time.

After editing or adding formulas, run:

```bash
pnpm validate:content
pnpm build:index
```

Generated files are written to `packages/formulas/generated/` and are not tracked by Git.

## Releases

- **Web**: deployed to Vercel from `main` as a static export.
- **Desktop**: push a `desktop-vX.Y.Z` tag to trigger the draft release workflow (macOS Apple Silicon/Intel and Windows x64). See [docs/desktop-release.md](docs/desktop-release.md).
- **Extension**: push an `extension-vX.Y.Z` tag to build, zip, and attach the extension bundle to a draft GitHub release.

## Documentation

- [Product requirements](docs/PRD.md)
- [Analytics](docs/analytics.md)
- [Web design reference](docs/design/index.html)
- [Brand sheet](docs/brand/brand-sheet.html)
- [Desktop release guide](docs/desktop-release.md)
