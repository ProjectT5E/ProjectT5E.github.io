# Project T5E

Website for my Volvo S60L 3D scans and printed parts.

- **Change the name, email, socials or download links:** edit `config.js`.
- **Change the text:** edit `index.html`.
- **3D viewer:** the source is `src/viewer.js`. Rebuild `viewer.js` with
  `npm i three@0.170.0 esbuild` and then `npx esbuild src/viewer.js --bundle --minify --outfile=viewer.js`.

The 3D viewer uses [three.js](https://threejs.org) (MIT license).
