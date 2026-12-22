# Pupocalypse Web (Angular 21)

The Angular 21 frontend for [pupocalypse.org](https://pupocalypse.org), a Florida nonprofit dog rescue and adoption site. This app provides:

- **Home** — mission statement and navigation
- **Search** — find adoptable dogs by ZIP code, breed, age, size, and sex
- **Dog details** — individual dog profiles
- **About, Store, Contact** — informational pages
- **Privacy & Terms** — legal pages

## Prerequisites

- Node.js 22+
- npm 11+

## Local Development

### 1. Start the API (optional for search)

The search feature requires the [Pupocalypse API](https://github.com/jeffreylongo/pupocalypse-api). Clone it and run in mock mode (no RescueGroups API key needed):

```bash
cd ../pupocalypse-api
dotnet run --project Pupocalypse.Api
```

The API listens on `http://127.0.0.1:5190` by default.

### 2. Start the dev server

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200). The search page requires a ZIP code (`33701` works with mock data).

### Environment configuration

| File | API Base URL |
|------|--------------|
| `src/environments/environment.ts` | `http://127.0.0.1:5190` (dev) |
| `src/environments/environment.prod.ts` | `https://pupocalypse-api.onrender.com` (prod) |

## Build

```bash
npm run build
```

Production output goes to `dist/web/browser/`. The build includes:

- `robots.txt` and `sitemap.xml` for search engine crawlers
- Hashed asset filenames for cache busting
- Optimized bundles

## Test

```bash
npm test                    # watch mode
npm test -- --watch=false   # single run (CI)
```

Tests use Vitest with jsdom.

## Deployment

The GitHub Actions workflow `.github/workflows/pages.yml` runs on pushes to `main` that touch `web/**`:

1. Installs dependencies (`npm ci`)
2. Runs tests (`ng test --watch=false`)
3. Builds for production (`ng build --configuration=production`)
4. Adds `CNAME` (for custom domain) and `404.html` (for SPA routing)
5. Deploys to GitHub Pages

The site is served at [https://pupocalypse.org](https://pupocalypse.org).

## Project Structure

```
web/
├── public/              # Static assets copied to build output
│   ├── assets/          # Images (logo, etc.)
│   ├── favicon.ico
│   ├── robots.txt       # Crawler directives
│   └── sitemap.xml      # Public route URLs
├── src/
│   ├── app/
│   │   ├── core/        # Services and models (DogService, Dog)
│   │   ├── pages/       # Route components (home, search, etc.)
│   │   ├── app.routes.ts
│   │   └── app.config.ts
│   ├── environments/    # Environment-specific config
│   └── index.html       # App shell with SEO meta tags
├── angular.json         # Angular CLI config
└── package.json
```
