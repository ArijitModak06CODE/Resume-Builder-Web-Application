# Resume Builder — deploy-ready (build lagbe na)

Root-er file gulo (index.html, assets/, fonts/, images/ ...) sob ready. Kono npm/build command lage na.

## Netlify
- Drag & drop: app.netlify.com/drop-e `resume-builder` folder-ta drop korun.
- Ba GitHub: Build command = faka, Publish directory = `.`

## Vercel
- GitHub-e push -> vercel.com -> Add New Project -> Framework: **Other** (baki sob faka; vercel.json-e already set).
- Ba terminal: `npx vercel --prod`

## Local-e chalano
index.html double-click kore khulleo kaj kore. Better: `npx serve .` ba VS Code Live Server.

## Code edit korte chaile
`source/` folder-e HTML/CSS/JS (source/src/...). Edit-er por:
```
cd source
npm install
npm run build
```
Ete root-er index.html + assets/app.min.js abar toiri hoy. (Root-e kokhono package.json rakhben na.)

## Rong
Upor (header + hero): red -> orange gradient. Baki sob: green -> gold gradient. Duto-i source/src/css/builder.css-er `--btn-from/--btn-to` (root + `.site-header, .hero` block).

## Template numbering
1 Modern Creative, 2 Executive, 3 Gradient, 4 Dark, 5 Elegant Light, 6 Minimal.
