// Builds updatealready.app into public/: every page in src/ gets the shared header, footer and metadata.
// No dependencies.
import { readFile, writeFile, mkdir, cp, readdir, rm } from "node:fs/promises";
import { dirname } from "node:path";

const SITE = "https://www.updatealready.app"; // the domain Vercel serves (updatealready.app redirects here)
// Google Search Console: paste the content value of its "HTML tag" verification here, then rebuild and deploy.
const GOOGLE_SITE_VERIFICATION = "";
// Support address shown on Support, Delete account and in the footer (stores require a way to reach you). Empty = left out.
const SUPPORT_EMAIL = "";
const PAGES = {
  index: { path: "/", title: "UpdateAlready — your work, versioned", description: "UpdateAlready saves each update to a task as a version you can compare, branch, merge and finalize. For Windows and Mac, with iPad and Android tablets." },
  "features/versions": { path: "/features/versions", title: "Version history · UpdateAlready", description: "Every update becomes a version: branch, connect, merge and see the whole story as a map." },
  "features/canvas": { path: "/features/canvas", title: "Canvas & presentations · UpdateAlready", description: "An open canvas with notes, drawing, picture editing and export, and presentations straight from it." },
  "features/planning": { path: "/features/planning", title: "Tasks & planning · UpdateAlready", description: "Task views with a properties panel, timeline, milestones, cycles, time tracking, workflows and rules, schedules and focus sessions." },
  "features/pages": { path: "/features/pages", title: "Pages, tables & documents · UpdateAlready", description: "Pages with databases, a wiki, comments and page versions, live data tables, statistics and graphs, and documents you can annotate." },
  "features/teams": { path: "/features/teams", title: "Teams & integrations · UpdateAlready", description: "Optional team sync, guests and private sections, import from other tools, GitHub, Sentry and Slack, and Connect Claude." },
  "features/privacy": { path: "/features/privacy", title: "Privacy & personalisation · UpdateAlready", description: "An encrypted vault on your device, an optional password, and a workspace that looks the way you like." },
  subu: { path: "/subu", title: "Meet SUBU, your assistant · UpdateAlready", description: "SUBU, the assistant inside UpdateAlready: ask about your work, learn the app, plan your day and approve suggested changes." },
  widgets: { path: "/widgets", title: "Widgets · UpdateAlready", description: "Widgets sit beside your work in UpdateAlready. The Focus timer is the first, and more widgets are coming." },
  enterprise: { path: "/enterprise", title: "UpdateAlready for Enterprise", description: "Version history for every team in the company: your own server, single sign-on, guests and private sections, an audit log, an API, and the apps your teams already use." },
  help: { path: "/help", title: "Help centre · UpdateAlready", description: "Step-by-step help for UpdateAlready: tasks and versions, task views, planning, pages and wiki, canvas, teams, import, Connect Claude, SUBU and settings." },
  faq: { path: "/faq", title: "Questions and answers · UpdateAlready", description: "Answers about UpdateAlready: getting started, version history, where your data lives, SUBU and teams." },
  privacy: { path: "/privacy", title: "Privacy · UpdateAlready", description: "What stays on your device, what leaves it and when." },
  terms: { path: "/terms", title: "Terms · UpdateAlready", description: "The terms for using UpdateAlready." },
  support: { path: "/support", title: "Support · UpdateAlready", description: "Get help with UpdateAlready." },
  "delete-account": { path: "/delete-account", title: "Delete your account · UpdateAlready", description: "How to delete your UpdateAlready team account and its data." },
  404: { path: "/404", title: "Page not found · UpdateAlready", description: "This page does not exist." },
};
const NAV = [["/#how", "How it works"], ["/#tour", "The app"], ["/#features", "Features"], ["/subu", '<img src="/assets/subu.svg" alt="" width="20" height="20" class="nav-subu">SUBU'], ["/privacy", "Privacy"], ["/help", "Help"]];
const LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE}/#org`, name: "Scicatalyst Studios", url: SITE, logo: `${SITE}/assets/apple-touch-icon.png` },
    { "@type": "WebSite", "@id": `${SITE}/#site`, name: "UpdateAlready", url: SITE, publisher: { "@id": `${SITE}/#org` } },
    { "@type": "SoftwareApplication", name: "UpdateAlready", url: SITE, applicationCategory: "ProductivityApplication", operatingSystem: "Windows, macOS, iPadOS, Android",
      description: "A task app where every update becomes a version you can branch, compare, merge and finalize. Pages, canvas, tables and LaTeX on one history, stored on your device and encrypted.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@id": `${SITE}/#org` } },
  ],
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const brand = `<img src="/assets/mark.svg" alt="" width="36" height="36"><span><strong>Update</strong>Already</span>`;
const list = (links) => `<ul>${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")}</ul>`;

const layout = (key, body) => {
  const page = PAGES[key];
  const url = `${SITE}${page.path}`;
  const nav = NAV.map(([href, label]) => `<li><a href="${href}"${href === page.path ? ' aria-current="page"' : ""}>${label}</a></li>`).join("");
  const email = SUPPORT_EMAIL ? `<p><a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></p>` : "";
  const note = key === "index" ? `<div class="site-note"><div class="w-wrap"><span>Coming soon to the Microsoft Store, Mac App Store, App Store and Google Play</span><span aria-hidden="true">·</span><a href="#download">Free during the beta →</a></div></div>\n` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="UpdateAlready">${key === "404" ? '\n<meta name="robots" content="noindex">' : ""}${GOOGLE_SITE_VERIFICATION && key === "index" ? `\n<meta name="google-site-verification" content="${esc(GOOGLE_SITE_VERIFICATION)}">` : ""}${key === "index" ? `\n<script type="application/ld+json">${JSON.stringify(LD)}</script>` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFFFFF">
<meta name="color-scheme" content="light">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${note}<header class="site-header"><nav aria-label="Main" class="w-wrap">
<a class="brand" href="/" aria-label="UpdateAlready home">${brand}</a>
<ul class="site-links">${nav}</ul>
<a href="/#download" class="w-pill w-pill-orange site-cta">Get the app</a>
</nav></header>
<main id="main">
${body.trim()}
</main>
<footer class="site-footer">
<div class="w-wrap cols">
<div class="about"><a class="brand" href="/">${brand}</a><p>Your work, versioned. On your own device, encrypted.</p>${email}</div>
<nav aria-label="Product"><p class="w-mono">01 Product</p>${list([["/#how", "How it works"], ["/#tour", "The app"], ["/#features", "All features"], ["/subu", "Meet SUBU"], ["/widgets", "Widgets"], ["/enterprise", "Enterprise"], ["/#download", "Get the app"]])}</nav>
<nav aria-label="Legal"><p class="w-mono">02 Legal</p>${list([["/privacy", "Privacy"], ["/terms", "Terms"], ["/delete-account", "Delete account"]])}</nav>
<nav aria-label="Help"><p class="w-mono">03 Help</p>${list([["/help", "Help centre"], ["/faq", "FAQ"], ["/support", "Support"]])}</nav>
</div>
<div class="w-wrap base"><span>© ${new Date().getFullYear()} Scicatalyst Studios</span><span>UpdateAlready is free during the beta.</span></div>
</footer>
</body>
</html>
`;
};

await rm("public", { recursive: true, force: true });
await mkdir("public", { recursive: true });
for (const key of Object.keys(PAGES)) {
  const email = SUPPORT_EMAIL ? `<a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>` : "";
  let body = (await readFile(`src/${key}.html`, "utf8")).replace(/<!--if-email-->([\s\S]*?)<!--end-email-->/g, (_, part) => (email ? part.replace(/\{email\}/g, email) : ""));
  if (key.startsWith("features/")) body = `<div class="f-page">\n<div class="f-wrap" style="padding-top: 32px"><a class="f-jump" href="/#features">← All features</a></div>\n${body}\n</div>`;
  await mkdir(dirname(`public/${key}.html`), { recursive: true });
  await writeFile(`public/${key}.html`, layout(key, body));
}
await cp("assets", "public/assets", { recursive: true });
// One stylesheet for every page: home.css is the light design from the design canvas (Dec 2026), pages.css carries the other pages onto it.
await writeFile("public/site.css", (await readFile("home.css", "utf8")) + "\n" + (await readFile("pages.css", "utf8")));
for (const file of await readdir("root")) await cp(`root/${file}`, `public/${file}`);
const urls = Object.entries(PAGES).filter(([k]) => k !== "404").map(([, p]) => `${SITE}${p.path === "/" ? "/" : p.path}`);
await writeFile("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join("\n")}\n</urlset>\n`);
await writeFile("public/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${Object.keys(PAGES).length} pages into public/`);
