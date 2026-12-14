import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const WEB_DIR = path.dirname(new URL(import.meta.url).pathname);
const SRC_DIR = path.join(WEB_DIR, "src");
const DIST_DIR = path.join(WEB_DIR, "dist");

fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

// Compila e minifica JS e CSS via esbuild (sem source maps!)
const esbuildBin = fs.existsSync(path.join(WEB_DIR, "node_modules/.bin/esbuild"))
  ? path.join(WEB_DIR, "node_modules/.bin/esbuild")
  : "npx";

const baseArgsJs = [
  path.join(SRC_DIR, "app.js"),
  "--bundle",
  "--minify",
  "--legal-comments=none",
  "--charset=utf8",
  `--outfile=${path.join(DIST_DIR, "app.js")}`,
];
const baseArgsCss = [
  path.join(SRC_DIR, "styles.css"),
  "--bundle",
  "--minify",
  "--legal-comments=none",
  "--charset=utf8",
  `--outfile=${path.join(DIST_DIR, "styles.css")}`,
];

if (esbuildBin === "npx") {
  execFileSync("npx", ["--yes", "esbuild", ...baseArgsJs], { stdio: "inherit" });
  execFileSync("npx", ["--yes", "esbuild", ...baseArgsCss], { stdio: "inherit" });
} else {
  execFileSync(esbuildBin, baseArgsJs, { stdio: "inherit" });
  execFileSync(esbuildBin, baseArgsCss, { stdio: "inherit" });
}

// Minifica levemente HTML (remove comentários e espaços supérfluos entre tags)
const htmlRaw = fs.readFileSync(path.join(SRC_DIR, "index.html"), "utf8");
const htmlMin = htmlRaw
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/>\s+</g, "><")
  .trim();
fs.writeFileSync(path.join(DIST_DIR, "index.html"), htmlMin, "utf8");

fs.writeFileSync(path.join(DIST_DIR, "robots.txt"), "User-agent: *\nDisallow: /\n", "utf8");
fs.writeFileSync(
  path.join(DIST_DIR, "_headers"),
  "/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n",
  "utf8"
);

console.log("Frontend build concluído em", DIST_DIR, "→", fs.readdirSync(DIST_DIR));
