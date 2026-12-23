#!/bin/sh
# 공개 폴더로 복사하면서 js 주소에 내용 해시를 붙인다(브라우저 캐시로 버전이 섞이는 것 방지). 사용: sh tools/deploy.sh <대상 폴더>
set -e
S=$(cd "$(dirname "$0")/.." && pwd); T=$1; mkdir -p "$T/tools"
cp "$S"/README.md "$S"/engine.js "$S"/puzzles.js "$S"/draw.js "$S"/game.js "$S"/hogs.webp "$S"/mom.webp "$T"/
cp "$S"/tools/gen.js "$S"/tools/easy.js "$S"/tools/pick.js "$S"/tools/pick50.js "$S"/tools/feat.js "$S"/tools/puzzles380.js "$S"/tools/test-play.js "$S"/tools/deploy.sh "$T"/tools/; mkdir -p "$T"/tools/hog3d; cp "$S"/tools/hog3d/* "$T"/tools/hog3d/
V=$(cat "$S"/engine.js "$S"/puzzles.js "$S"/draw.js "$S"/game.js "$S"/hogs.webp "$S"/mom.webp | sha256sum | cut -c1-8)
sed -E "s#(<script src=\"[a-z]+\.js)\"#\1?v=$V\"#g" "$S"/index.html > "$T"/index.html
