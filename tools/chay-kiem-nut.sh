#!/bin/sh
# 9.3 — chạy lại toàn bộ bài kiểm nút (cần Playwright + xlsx; chạy tuần tự, mất vài phút):
#   NODE_PATH=<noi-co-playwright-va-xlsx> sh tools/chay-kiem-nut.sh
# Kết quả: test-output/kiem-nut/*.out + smoke.json, rồi ghép thành docs/BANG-KIEM-CUOI.md
cd "$(dirname "$0")/.." || exit 1
O=test-output/kiem-nut; rm -rf "$O"; mkdir -p "$O"
REPORT="$O/smoke.json" timeout 280 node tools/smoke.js > "$O/smoke.out" 2>&1
for f in tools/check-*.js; do
  n=$(basename "$f" .js); case $n in check-electron|check-mac-menu) continue;; esac   # hai bài này cần Electron thật
  timeout 150 node "$f" > "$O/$n.out" 2>&1; echo $? > "$O/$n.rc"
done
node tools/bang-kiem.js "$O"
