#!/bin/bash
# 为英语学习计划生成听读音频（macOS 自带 say + afconvert，无需联网）
#
# 用法:
#   ./scripts/generate_audio.sh              # 生成全部（客户沟通 5 期 + 技术培训 4 期）
#   ./scripts/generate_audio.sh 1            # 只生成客户沟通第 1 期
#   ./scripts/generate_audio.sh training     # 生成技术培训全部 4 期
#   ./scripts/generate_audio.sh training 2   # 只生成技术培训第 2 期
#   VOICE=Daniel RATE=140 ./scripts/generate_audio.sh 1
#
# 输出:
#   audio/phase-N.m4a             客户沟通整期 50 句（每句后停顿 3 秒供跟读）
#   audio/phase-N-day-M.m4a       每天 10 句，方便按天学习
#   audio/training-N.m4a          技术培训整期
#   audio/training-N-day-M.m4a    技术培训按天
#
# 查看可用发音人: say -v '?'

set -euo pipefail

VOICE="${VOICE:-Samantha}"
RATE="${RATE:-160}"
PAUSE_MS="${PAUSE_MS:-3000}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT/audio"
mkdir -p "$OUT_DIR"

declare -a COMM_FILES=(
  "phase-1-greetings-and-meetings.md"
  "phase-2-requirements.md"
  "phase-3-status-updates.md"
  "phase-4-tech-and-debugging.md"
  "phase-5-demo-and-delivery.md"
)
declare -a TRAIN_FILES=(
  "training-1-frontend-basics.md"
  "training-2-frontend-engineering.md"
  "training-3-backend-basics.md"
  "training-4-backend-architecture-ops.md"
)

if ! command -v say >/dev/null 2>&1; then
  echo "错误: 未找到 say 命令，此脚本仅支持 macOS。" >&2
  exit 1
fi

# 从 markdown 中提取英文句子（形如 "12. Sentence..." 的行，去掉编号）
extract_sentences() {
  sed -nE 's/^[0-9]+\. (.*)$/\1/p' "$1"
}

# 生成一个音频: $1=句子文本文件 $2=输出文件基名(不含扩展名)
build_audio() {
  local txt="$1" base="$2"
  local aiff="$OUT_DIR/.tmp_${base}.aiff"
  say -v "$VOICE" -r "$RATE" -f "$txt" -o "$aiff"
  afconvert -f m4af -d aac "$aiff" "$OUT_DIR/${base}.m4a"
  rm -f "$aiff"
  echo "  ✅ $OUT_DIR/${base}.m4a"
}

# $1=markdown 路径 $2=输出前缀(phase-N / training-N) $3=展示标签
generate_one() {
  local md="$1" prefix="$2" label="$3"
  if [[ ! -f "$md" ]]; then
    echo "错误: 找不到 $md" >&2
    return 1
  fi
  echo "▶ $label: $(basename "$md") (voice=$VOICE, rate=$RATE)"

  local tmpdir
  tmpdir="$(mktemp -d)"

  # 整期文本: 每句后加停顿
  extract_sentences "$md" | while IFS= read -r line; do
    printf '%s [[slnc %s]]\n' "$line" "$PAUSE_MS"
  done > "$tmpdir/full.txt"

  local count
  count="$(extract_sentences "$md" | wc -l | tr -d ' ')"
  if [[ "$count" -ne 50 ]]; then
    echo "  ⚠️ 警告: 提取到 $count 句（预期 50 句），请检查文件。"
  fi

  build_audio "$tmpdir/full.txt" "$prefix"

  # 按天拆分: 每天 10 句
  local day
  for day in 1 2 3 4 5; do
    local start=$(( (day-1)*10 + 1 ))
    local end=$(( day*10 ))
    sed -n "${start},${end}p" "$tmpdir/full.txt" > "$tmpdir/day.txt"
    build_audio "$tmpdir/day.txt" "$prefix-day-$day"
  done
  rm -rf "$tmpdir"
}

generate_comm() {
  local n="$1"
  generate_one "$ROOT/${COMM_FILES[$((n-1))]}" "phase-$n" "客户沟通 第 $n 期"
}
generate_train() {
  local n="$1"
  generate_one "$ROOT/${TRAIN_FILES[$((n-1))]}" "training-$n" "技术培训 第 $n 期"
}

run_range() {
  local kind="$1" count="$2"
  shift 2
  if [[ $# -ge 1 ]]; then
    for n in "$@"; do
      if [[ "$n" -lt 1 || "$n" -gt "$count" ]]; then
        echo "错误: 期数必须在 1–${count} 之间: $n" >&2
        exit 1
      fi
      if [[ "$kind" == comm ]]; then generate_comm "$n"; else generate_train "$n"; fi
    done
  else
    for ((n=1; n<=count; n++)); do
      if [[ "$kind" == comm ]]; then generate_comm "$n"; else generate_train "$n"; fi
    done
  fi
}

if [[ $# -ge 1 && "$1" == "training" ]]; then
  shift
  run_range training "${#TRAIN_FILES[@]}" "$@"
elif [[ $# -ge 1 && "$1" == "comm" ]]; then
  shift
  run_range comm "${#COMM_FILES[@]}" "$@"
elif [[ $# -ge 1 ]]; then
  run_range comm "${#COMM_FILES[@]}" "$@"
else
  run_range comm "${#COMM_FILES[@]}"
  run_range training "${#TRAIN_FILES[@]}"
fi

echo "🎧 全部完成！音频位于 $OUT_DIR"