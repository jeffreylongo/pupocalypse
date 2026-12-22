# Pupocalypse

[pupocalypse.org](https://pupocalypse.org) — a Florida nonprofit dog rescue and adoption site.

## Repository Structure

| Directory | Description |
|-----------|-------------|
| `web/`    | Angular 21 frontend — deployed to GitHub Pages via the `pages.yml` workflow |
| `pupocalypse/` | Legacy static site (retained for reference; not actively developed) |
| Root HTML/JS | Build artifacts from the legacy site (retained; will be removed at cutover) |

## Quick Start

See [`web/README.md`](web/README.md) for local development, build, and test instructions.

## API

The frontend talks to the [Pupocalypse API](https://github.com/jeffreylongo/pupocalypse-api) (.NET) hosted at:

- **Production:** https://pupocalypse-api.onrender.com
- **Local dev:** http://127.0.0.1:5190

## Deployment

Pushes to `main` that touch `web/**` trigger the GitHub Actions `pages.yml` workflow, which builds the Angular app, runs tests, and deploys to GitHub Pages with the custom domain `pupocalypse.org`.
