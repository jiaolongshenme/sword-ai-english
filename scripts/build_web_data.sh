#!/bin/bash
# 从 6 个 phase markdown 文件中提取句子，生成网页数据 web/data.js
# 用法: ./scripts/build_web_data.sh

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$ROOT/web"
OUT="$ROOT/web/data.js"

files=(
  "phase-1-greetings-and-meetings.md"
  "phase-2-requirements.md"
  "phase-3-status-updates.md"
  "phase-4-tech-and-debugging.md"
  "phase-5-demo-and-delivery.md"
  "phase-6-tech-explanation-and-training.md"
)
titles=(
  "日常寒暄与会议开场"
  "需求沟通与确认"
  "进度汇报与站会"
  "技术讲解与问题排查"
  "演示验收与交付"
  "技术讲解与培训"
)

{
  echo "// 本文件由 scripts/build_web_data.sh 自动生成，请勿手工编辑"
  echo "window.PHASES = ["
  last_idx=$(( ${#files[@]} - 1 ))
  for i in "${!files[@]}"; do
    awk -v phase=$((i+1)) -v ptitle="${titles[$i]}" -v last=$((i==last_idx)) '
      function esc(s) { gsub(/"/, "\\\"", s); return s }
      /^## / {
        sec = $0
        sub(/^## /, "", sec)
        sub(/^[^、]*、/, "", sec)
        sub(/（[^）]*）$/, "", sec)
        nsec++
        secs[nsec] = sec
        next
      }
      /^[0-9]+\. / {
        en = $0
        sub(/^[0-9]+\. /, "", en)
        if ((getline zh) > 0) { gsub(/^[ \t]+|[ \t]+$/, "", zh) } else { zh = "" }
        n[nsec]++
        s_en[nsec, n[nsec]] = en
        s_zh[nsec, n[nsec]] = zh
      }
      END {
        printf "  { id: %d, title: \"%s\", levels: [\n", phase, esc(ptitle)
        for (i = 1; i <= nsec; i++) {
          printf "    { id: %d, title: \"%s\", sentences: [\n", i, esc(secs[i])
          for (j = 1; j <= n[i]; j++) {
            printf "      { en: \"%s\", zh: \"%s\" }%s\n", esc(s_en[i, j]), esc(s_zh[i, j]), (j < n[i] ? "," : "")
          }
          printf "    ] }%s\n", (i < nsec ? "," : "")
        }
        printf "  ] }%s\n", (last ? "" : ",")
      }
    ' "$ROOT/${files[$i]}"
  done
  echo "];"
} > "$OUT"

count=$(grep -c '{ en:' "$OUT")
expected=$(( ${#files[@]} * 50 ))
echo "✅ 已生成 ${OUT} (共 ${count} 句，预期 ${expected} 句)"
if [[ "$count" -ne "$expected" ]]; then
  echo "⚠️ 句子数量不符，请检查 markdown 源文件" >&2
  exit 1
fi