// Build: bundles + minifies JS/CSS from src/ into the deployable root.
//   npm install && npm run build
import { build, transform } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";

await build({
  entryPoints: ["src/js/main.js"], bundle: true, minify: true, format: "iife",
  target: "es2020", outfile: "../assets/app.min.js", external: ["https://*"], legalComments: "none",
});

const css = ["variables", "builder", "templates", "print"].map(n => readFileSync(`src/css/${n}.css`, "utf8")).join("\n");
const { code } = await transform(css, { loader: "css", minify: true });
const html = readFileSync("src/index.html", "utf8").replace("<!--INLINE_CSS-->", `<style>${code}</style>`);
writeFileSync("../index.html", html);
console.log("Built ../index.html + ../assets/app.min.js");
