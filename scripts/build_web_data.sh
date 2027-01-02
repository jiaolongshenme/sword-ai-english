#!/bin/bash
# 从两大类 markdown 课件中提取句子，生成网页数据 web/data.js
#   客户沟通：phase-*.md（5 期，全部关卡开放）
#   技术培训：training-*.md（4 期，全部关卡开放）
# 用法: ./scripts/build_web_data.sh

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$ROOT/web"
OUT="$ROOT/web/data.js"

comm_files=(
  "phase-1-greetings-and-meetings.md"
  "phase-2-requirements.md"
  "phase-3-status-updates.md"
  "phase-4-tech-and-debugging.md"
  "phase-5-demo-and-delivery.md"
)
comm_titles=(
  "日常寒暄与会议开场"
  "需求沟通与确认"
  "进度汇报与站会"
  "技术讲解与问题排查"
  "演示验收与交付"
)
train_files=(
  "training-1-frontend-basics.md"
  "training-2-frontend-engineering.md"
  "training-3-backend-basics.md"
  "training-4-backend-architecture-ops.md"
)
train_titles=(
  "前端基础"
  "前端工程化与框架"
  "后端基础"
  "后端架构与部署运维"
)

# 生成单个大类的 phases JSON 片段: $1=文件数组名 $2=标题数组名（兼容 bash 3.2）
emit_phases() {
  local fname="$1" tname="$2"
  local count i last_idx
  eval "count=\${#${fname}[@]}"
  last_idx=$((count - 1))
  for ((i=0; i<count; i++)); do
    local file title
    eval "file=\${${fname}[$i]}"
    eval "title=\${${tname}[$i]}"
    awk -v phase=$((i+1)) -v ptitle="$title" -v last=$((i==last_idx)) '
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
        printf "    { id: %d, title: \"%s\", levels: [\n", phase, esc(ptitle)
        for (i = 1; i <= nsec; i++) {
          printf "      { id: %d, title: \"%s\", sentences: [\n", i, esc(secs[i])
          for (j = 1; j <= n[i]; j++) {
            printf "        { en: \"%s\", zh: \"%s\" }%s\n", esc(s_en[i, j]), esc(s_zh[i, j]), (j < n[i] ? "," : "")
          }
          printf "      ] }%s\n", (i < nsec ? "," : "")
        }
        printf "    ] }%s\n", (last ? "" : ",")
      }
    ' "$ROOT/$file"
  done
}

{
  echo "// 本文件由 scripts/build_web_data.sh 自动生成，请勿手工编辑"
  echo "window.CATEGORIES = ["
  echo "  { id: \"comm\", title: \"客户沟通英语\", icon: \"🗡️\", desc: \"会议、需求、进度、技术讨论、演示交付\", locked: false, phases: ["
  emit_phases comm_files comm_titles
  echo "  ] },"
  echo "  { id: \"training\", title: \"技术培训\", icon: \"🎓\", desc: \"软件前后端知识常见语句 · 全部关卡开放\", locked: false, phases: ["
  emit_phases train_files train_titles
  echo "  ] }"
  echo "];"
  echo "// 兼容旧引用：默认大类（客户沟通）"
  echo "window.PHASES = window.CATEGORIES[0].phases;"
} > "$OUT"

count=$(grep -c '{ en:' "$OUT")
expected=$(( (${#comm_files[@]} + ${#train_files[@]}) * 50 ))
echo "✅ 已生成 ${OUT} (共 ${count} 句，预期 ${expected} 句)"
if [[ "$count" -ne "$expected" ]]; then
  echo "⚠️ 句子数量不符，请检查 markdown 源文件" >&2
  exit 1
fi