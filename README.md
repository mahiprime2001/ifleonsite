# ifleon.com

The IFLEON website: Next.js, in [`site/`](site). Text such as blog posts, testimonials and projects comes from the dashboard's public API.

```
cd site
npm install
npm run dev      # http://localhost:3001
```

Every push to `main` that changes `site/` is checked, then deployed to ifleon.com by GitHub Actions. If the new version isn't healthy, the server goes back to the previous one.

The old WordPress theme and Vite site were removed in December 2026; they are in the git history.
