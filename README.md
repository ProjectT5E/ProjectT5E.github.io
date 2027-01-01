# Project T5E

Website for my Volvo S60L 3D scans and printed parts.

- **Change the name, email, socials or download links:** edit `config.js`.
- **Change the text:** edit `index.html`.
- **3D viewer:** the source is `src/viewer.js`. Rebuild `viewer.js` with
  `npm i three@0.170.0 esbuild` and then `npx esbuild src/viewer.js --bundle --minify --outfile=viewer.js`.

The 3D viewer uses [three.js](https://threejs.org) (MIT license).

## Headlight intake: design G against the previous parts

![Airflow through the previous parts and design G](img/airflow-compare.jpg)
![Shape of the previous parts and design G](img/shape-compare.jpg)

| | Previous parts | Design G |
|---|---|---|
| Suction at the engine (lower is better) | 760 Pa | 875 Pa |
| Outside air reaching the filter | over 99.9% | about 99.5% |
| Tightest spot in the pipe | 76 cm² | 90 cm² |
| Opening at the filter | 89 cm² | 157 cm² |
| Air speed at the tightest spot | 44 mph | 37 mph |
| Extra drag at 100 mph | 0.6 hp | 0.4 hp |
| Ram pressure kept at 100 mph | 99% | 93% |

Simulated at 50 mph and full throttle with a sealed air box, unless the row says 100 mph. Overall there is no real difference in power: G comes out 0.1 to 0.3 hp behind, and gaps under about 0.3 hp are too small to trust.

These are computer estimates. Nothing has been measured on the car, and design G has not been printed or test fitted. The intake is a prototype for shows and off-road use.
