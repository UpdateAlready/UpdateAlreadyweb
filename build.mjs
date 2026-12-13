// Builds updatealready.app into public/: every page in src/ gets the shared header, footer and metadata.
// No dependencies.
import { readFile, writeFile, mkdir, cp, readdir, rm } from "node:fs/promises";

const SITE = "https://updatealready.app";
// Support address shown on Support and Delete account (stores require a way to reach you). Empty = those lines are left out.
const SUPPORT_EMAIL = "";
const PAGES = {
  index: { path: "/", title: "UpdateAlready — every update to your work, kept as a version", description: "UpdateAlready saves each update to a task as a version you can compare, branch, merge and finish. For Windows and Mac, with iPad and Android tablets." },
  privacy: { path: "/privacy", title: "Privacy · UpdateAlready", description: "What stays on your device, what leaves it and when." },
  terms: { path: "/terms", title: "Terms · UpdateAlready", description: "The terms for using UpdateAlready." },
  support: { path: "/support", title: "Support · UpdateAlready", description: "Get help with UpdateAlready." },
  "delete-account": { path: "/delete-account", title: "Delete your account · UpdateAlready", description: "How to delete your UpdateAlready team account and its data." },
  404: { path: "/404", title: "Page not found · UpdateAlready", description: "This page does not exist." },
};
const NAV = [["/#how", "How it works", "optional"], ["/privacy", "Privacy"], ["/support", "Support"]];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const layout = (key, body) => {
  const page = PAGES[key];
  const nav = NAV.map(([href, label, cls]) => `<a href="${href}"${cls ? ` class="${cls}"` : ""}${href === page.path ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${SITE}${page.path === "/" ? "" : page.path}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${SITE}${page.path === "/" ? "" : page.path}">
<meta property="og:image" content="${SITE}/assets/og.png">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f6f7f3">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap">
<a class="brand" href="/" aria-label="UpdateAlready home"><img src="/assets/mark.svg" alt="" width="30" height="30"><span class="word"><strong>Update</strong><span>Already</span></span></a>
<nav class="site-nav" aria-label="Main">${nav}</nav>
</div></header>
<main id="main">
${body.trim()}
</main>
<footer class="site-footer"><div class="wrap">
<span>© ${new Date().getFullYear()} UpdateAlready</span>
<nav aria-label="Footer"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/support">Support</a><a href="/delete-account">Delete account</a></nav>
</div></footer>
</body>
</html>
`;
};

await rm("public", { recursive: true, force: true });
await mkdir("public", { recursive: true });
for (const key of Object.keys(PAGES)) {
  const email = SUPPORT_EMAIL ? `<a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>` : "";
  const body = (await readFile(`src/${key}.html`, "utf8")).replace(/<!--if-email-->([\s\S]*?)<!--end-email-->/g, (_, part) => (email ? part.replace(/\{email\}/g, email) : ""));
  await writeFile(`public/${key}.html`, layout(key, body));
}
await cp("assets", "public/assets", { recursive: true });
await cp("site.css", "public/site.css");
for (const file of await readdir("root")) await cp(`root/${file}`, `public/${file}`);
console.log(`Built ${Object.keys(PAGES).length} pages into public/`);
