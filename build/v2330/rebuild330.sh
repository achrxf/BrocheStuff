#!/bin/bash
set -e
cd /home/claude/w
cp web.2290 web.html; cp demo.2290 demo.html; cp neu_index.2290 neu_x/resources/index.html
python3 v230/patch2300.py web.html demo.html neu_x/resources/index.html >/dev/null
python3 v231/patch2310.py web.html demo.html neu_x/resources/index.html >/dev/null
python3 v232/patch2320.py web.html demo.html neu_x/resources/index.html >/dev/null
python3 v233/patch2330.py web.html demo.html neu_x/resources/index.html >/dev/null
sed -i 's/BrocheStuff-Setup-2\.29\.0\.exe/BrocheStuff-Setup-2.33.0.exe/' web.html demo.html neu_x/resources/index.html
node -e '
const fs=require("fs");for(const f of ["web.html","demo.html","neu_x/resources/index.html"]){const s=fs.readFileSync(f,"utf8");let bad=0;for(const m of s.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)){try{new Function(m[1])}catch(e){bad++;console.log(f,e.message)}}if(bad)process.exit(1)}console.log("syntax ok")'
cp demo.html /home/claude/qa/Demo.html; cp web.html /home/claude/qa/ToolManager.html
