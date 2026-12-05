#!/bin/sh
# 크롬 웹 스토어에 올릴 zip을 만든다. 확장 프로그램이 실제로 쓰는 파일만 넣는다.
set -e
cd "$(dirname "$0")"
V=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' manifest.json)
OUT="dist/hanmail-agent-$V.zip"
mkdir -p dist
rm -f "$OUT"
zip -q -r "$OUT" manifest.json src assets icons -x '*.DS_Store'
echo "$OUT"
unzip -l "$OUT"
