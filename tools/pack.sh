#!/bin/sh
# Đóng gói mã nguồn thành zip:  sh tools/pack.sh b2_1
cd "$(dirname "$0")/.." && mkdir -p /mnt/user-data/outputs && rm -f "/mnt/user-data/outputs/SFides_$1.zip" \
 && zip -qr "/mnt/user-data/outputs/SFides_$1.zip" . -x '*node_modules/*' 'dist/*' 'test-output/*'
