# ShieldBot website

The public site: React and TanStack Start, prerendered to static HTML, built from the standard kit.

```bash
npm run dev:web        # from the repo root: http://localhost:5176
npm run typecheck
```

- Pages: home (features, how it works, results, questions), about, 404. Words live in `src/constant/`.
- It makes no API calls. "Sign in" and "Open the app" go to `VITE_PORTAL_URL` (in development, the local portal).
- Describe only what works today. Keep the note under the results with the numbers.
- Before launch: set `VITE_PUBLIC_URL` and `VITE_PORTAL_URL`, add `public/share.png` (1200 x 630) and a `sitemap.xml`.
