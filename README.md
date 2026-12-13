# updatealready.app

Website for UpdateAlready: home, feature pages with app screenshots, privacy, terms, support and account deletion.
Plain HTML and CSS, no dependencies, no scripts.

- `src/*.html`, `src/features/*.html`: page content. `node build.mjs` adds the shared header and footer and writes `public/`.
- `site.css`: one stylesheet for every page. `assets/shots/`: app screenshots.
- `vercel.json`: build settings, clean URLs and security headers.

Geist, Geist Mono and Inter are licensed under the SIL Open Font License (`assets/fonts/*-OFL.txt`).
Content and design © UpdateAlready. All rights reserved.
