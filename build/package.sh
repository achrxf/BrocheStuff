#!/usr/bin/env bash
# Everything that ships:  build/package.sh 3.0.0 path/to/BrocheStuff.exe   (needs python3, node, makensis)
set -e; V=$1; EXE=$2; H=$(cd "$(dirname "$0")/.." && pwd); W=$H/build/work; rm -rf "$W"; mkdir -p "$W/neu/resources/js" "$W/neu/resources/icons" "$W/pkg/BrocheStuff"
python3 "$H/build/build.py" "$V"
sed "s/\"version\": \"[0-9.]*\"/\"version\": \"$V\"/" "$H/build/neutralino.config.json" > "$W/neu/neutralino.config.json"
cp "$H/build/dist/neu.html" "$W/neu/resources/index.html"; cp "$H/build/neutralino.js" "$W/neu/resources/js/"; cp "$H/src/assets/icon-big.png" "$W/neu/resources/icons/appIcon.png"
P=$W/pkg/BrocheStuff; npx -y @electron/asar pack "$W/neu" "$P/resources.neu"
cp "$EXE" "$P/BrocheStuff.exe"; cp "$H/App/README.txt" "$H/App/FOR_IT.txt" "$P/"
(cd "$P" && sha256sum BrocheStuff.exe resources.neu README.txt FOR_IT.txt > SHA256SUMS.txt)
cp "$H/build/BrocheStuff.nsi" "$H/build/app.ico" "$W/"; (cd "$W" && makensis -V2 -DVER="$V" BrocheStuff.nsi)
rm -f "$H"/App/BrocheStuff-Setup-*.exe "$H"/App/BrocheStuff-Update-*.neu "$H/App/BrocheStuff-Windows.zip"
cp "$W/BrocheStuff-Setup-$V.exe" "$H/App/"; cp "$P/resources.neu" "$H/App/BrocheStuff-Update-$V.neu"; (cd "$W/pkg" && zip -qr "$H/App/BrocheStuff-Windows.zip" BrocheStuff)
cp "$P/SHA256SUMS.txt" "$H/App/"; (cd "$H/App" && sha256sum BrocheStuff-Setup-$V.exe BrocheStuff-Update-$V.neu BrocheStuff-Windows.zip > SHA256SUMS-downloads.txt)
mkdir -p "$H/Web" "$H/Demo"; cp "$H/build/dist/web.html" "$H/Web/index.html"; cp "$H/build/dist/demo.html" "$H/Demo/index.html"; ls -la "$H/App"
