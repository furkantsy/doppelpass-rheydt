#!/bin/sh
set -eu
cd "$(dirname "$0")"
# npm install --no-save three@0.180.0 esbuild@0.25.10
node actor.mjs ../public/deniz.glb
node megane.mjs ../public/megane.glb duo
cat engine.js city.js gamecore.js foot.js drive.js combat.js extra.js control.js duo.js rheydt.js patrol.js stadt.js markt.js viertel.js leben.js cabrio.js atmo.js worte.js nachbarn.js innen.js strassenbild.js saison.js wache.js verkehr.js quartier.js handy.js nacht.js sportpark.js platz.js spieltag.js funk.js welt.js update11.js ui.js | ./node_modules/.bin/esbuild --bundle --target=chrome95 --minify --outfile=../public/spiel.js
