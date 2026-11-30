# Pupocalypse web (Angular 21)

New source for [pupocalypse.org](https://pupocalypse.org). It ports the existing Home, About, Store, and Contact pages and adds a dog search that talks to [pupocalypse-api](https://github.com/jeffreylongo/pupocalypse-api).

This folder is not live. The compiled bundles and `CNAME` at the repository root still serve the current site. Do not replace them until a cutover is approved.

## Local development

Start the API in mock mode (no RescueGroups key needed):

```bash
dotnet run --project ../path-to/pupocalypse-api/Pupocalypse.Api
```

The API listens on `http://localhost:5190` by default. Then:

```bash
npm start
```

The search page requires a ZIP code (`33701` works against the mock data). The API base URL is set in `src/environments/environment.ts` (development) and `environment.prod.ts` (production).

## Build and test

```bash
npm test -- --watch=false
npm run build
```
