#!/bin/bash
# 为英语学习计划生成听读音频（macOS 自带 say + afconvert，无需联网）
#
# 用法:
#   ./scripts/generate_audio.sh          # 生成全部 6 期
#   ./scripts/generate_audio.sh 1        # 只生成第 1 期
#   VOICE=Daniel RATE=140 ./scripts/generate_audio.sh 1
#
# 输出:
#   audio/phase-N.m4a          整期 50 句（每句后停顿 3 秒供跟读）
#   audio/phase-N-day-M.m4a    每天 10 句，方便按天学习
#
# 查看可用发音人: say -v '?'

set -euo pipefail

VOICE="${VOICE:-Samantha}"
RATE="${RATE:-160}"
PAUSE_MS="${PAUSE_MS:-3000}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT/audio"
mkdir -p "$OUT_DIR"

declare -a FILES=(
  "phase-1-greetings-and-meetings.md"
  "phase-2-requirements.md"
  "phase-3-status-updates.md"
  "phase-4-tech-and-debugging.md"
  "phase-5-demo-and-delivery.md"
  "phase-6-tech-explanation-and-training.md"
)
NUM_PHASES=${#FILES[@]}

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

generate_phase() {
  local n="$1"
  local md="$ROOT/${FILES[$((n-1))]}"
  if [[ ! -f "$md" ]]; then
    echo "错误: 找不到 $md" >&2
    return 1
  fi
  echo "▶ 第 $n 期: ${FILES[$((n-1))]} (voice=$VOICE, rate=$RATE)"

  local tmpdir
  tmpdir="$(mktemp -d)"
  trap 'rm -rf "$tmpdir"' RETURN

  # 整期文本: 每句后加停顿
  extract_sentences "$md" | while IFS= read -r line; do
    printf '%s [[slnc %s]]\n' "$line" "$PAUSE_MS"
  done > "$tmpdir/full.txt"

  local count
  count="$(extract_sentences "$md" | wc -l | tr -d ' ')"
  if [[ "$count" -ne 50 ]]; then
    echo "  ⚠️ 警告: 提取到 $count 句（预期 50 句），请检查文件。"
  fi

  build_audio "$tmpdir/full.txt" "phase-$n"

  # 按天拆分: 每天 10 句
  local day
  for day in 1 2 3 4 5; do
    local start=$(( (day-1)*10 + 1 ))
    local end=$(( day*10 ))
    sed -n "${start},${end}p" "$tmpdir/full.txt" > "$tmpdir/day.txt"
    build_audio "$tmpdir/day.txt" "phase-$n-day-$day"
  done
}

if [[ $# -ge 1 ]]; then
  for n in "$@"; do
    if [[ "$n" -lt 1 || "$n" -gt "$NUM_PHASES" ]]; then
      echo "错误: 期数必须在 1–${NUM_PHASES} 之间: $n" >&2
      exit 1
    fi
    generate_phase "$n"
  done
else
  for ((n=1; n<=NUM_PHASES; n++)); do
    generate_phase "$n"
  done
fi

echo "🎧 全部完成！音频位于 $OUT_DIR"