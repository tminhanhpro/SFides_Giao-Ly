#!/bin/sh
# 8.6 — chạy bộ kiểm nút THEO LÔ (mỗi lệnh bash chỉ sống ≤ 300 giây): bỏ qua bài đã có .rc, dừng sau ~215 giây, gọi lặp lại tới khi in "xong N / N".
# Trước đó: node tools/smoke.js (ghi smoke.json/.out vào test-output/kiem-nut) — xem docs/ux/TIEP-THEO.md. Cần NODE_PATH có playwright, xlsx, acorn.
cd "$(dirname "$0")/.." || exit 1
O=test-output/kiem-nut; mkdir -p "$O"; S=$(date +%s); TOTAL=0
for f in tools/check-*.js; do
  n=$(basename "$f" .js); case $n in check-electron|check-mac-menu) continue;; esac
  TOTAL=$((TOTAL+1))
done
for f in tools/check-*.js; do
  n=$(basename "$f" .js); case $n in check-electron|check-mac-menu) continue;; esac
  [ -f "$O/$n.rc" ] && continue
  [ $(( $(date +%s) - S )) -gt 215 ] && break
  timeout 150 node "$f" > "$O/$n.out" 2>&1; echo $? > "$O/$n.rc"
done
echo "xong $(ls "$O"/*.rc 2>/dev/null | wc -l) / $TOTAL"
