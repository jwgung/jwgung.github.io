#!/bin/sh
# 공개 폴더로 복사하면서 js·글꼴 주소와 서비스 워커(sw.js)에 내용 해시를 넣는다(브라우저 캐시로 버전이 섞이는 것 방지). 사용: sh tools/deploy.sh <대상 폴더>
set -e
S=$(cd "$(dirname "$0")/.." && pwd); T=$1; mkdir -p "$T/tools/hog3d" "$T/fonts" "$T/icons"
F="engine.js puzzles.js draw.js game.js hogs.webp mom.webp manifest.webmanifest"
for f in README.md $F; do cp "$S/$f" "$T/$f"; done; cp "$S"/fonts/* "$T"/fonts/; cp "$S"/icons/* "$T"/icons/
for f in gen.js easy.js pick.js pick50.js feat.js puzzles380.js test-play.js test-sw.js fonts.py deploy.sh; do cp "$S/tools/$f" "$T/tools/$f"; done; cp "$S"/tools/hog3d/* "$T"/tools/hog3d/
V=$(cd "$S" && cat index.html sw.js $F fonts/*.woff2 icons/*.png | sha256sum | cut -c1-8)
sed -E "s#(<script src=\"[a-z]+\.js)\"#\1?v=$V\"#g; s#(url\(fonts/[a-z-]+\.woff2)\)#\1?v=$V)#g" "$S"/index.html > "$T"/index.html
sed "s/const V = \"dev\"/const V = \"$V\"/" "$S"/sw.js > "$T"/sw.js
