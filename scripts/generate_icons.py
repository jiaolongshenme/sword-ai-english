#!/usr/bin/env python3
"""生成 PWA 图标（纯标准库，无第三方依赖）：深色底 + 渐变圆角方块 + 白色剑形/星形。
运行：python3 scripts/generate_icons.py
输出：web/icon-192.png web/icon-512.png
"""
import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def png_chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path, size, pixels):
    raw = b"".join(b"\x00" + bytes(row) for row in pixels)
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    data = b"\x89PNG\r\n\x1a\n" + png_chunk(b"IHDR", ihdr) + png_chunk(b"IDAT", zlib.compress(raw, 9)) + png_chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(data)


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def render(size):
    # 背景渐变 #5b8cff -> #7c5bff，圆角矩形，中央画一把白色"剑"（呼应 🗡️ 英语闯关）
    c1, c2 = (91, 140, 255), (124, 91, 255)
    bg = (15, 20, 32)
    r = size * 0.22  # 圆角半径
    cx = cy = size / 2
    rows = []
    # 剑的几何参数（相对坐标）
    blade_w = 0.085   # 剑刃半宽
    blade_top = 0.16  # 剑尖
    blade_bot = 0.62  # 剑刃底
    guard_y = 0.66    # 护手
    guard_w = 0.24    # 护手半宽
    guard_h = 0.045
    grip_w = 0.045    # 剑柄半宽
    grip_bot = 0.84
    pommel_r = 0.055  # 柄尾圆
    for y in range(size):
        row = bytearray()
        fy = y / size
        for x in range(size):
            fx = x / size
            # 圆角矩形内部判断
            dx = max(abs(x - cx) - (size / 2 - r), 0)
            dy = max(abs(y - cy) - (size / 2 - r), 0)
            inside = dx * dx + dy * dy <= r * r
            if not inside:
                row += bytes(bg) + b"\xff"
                continue
            base = lerp(c1, c2, (fx + fy) / 2)
            # 剑形状（白色）
            white = False
            ax = abs(fx - 0.5)
            if blade_top <= fy <= blade_bot:
                # 剑尖三角 + 直刃
                tip_t = min((fy - blade_top) / 0.08, 1.0)
                if ax <= blade_w * tip_t:
                    white = True
            if guard_y - guard_h <= fy <= guard_y + guard_h and ax <= guard_w:
                white = True
            if guard_y + guard_h < fy <= grip_bot and ax <= grip_w:
                white = True
            if math.hypot(fx - 0.5, fy - (grip_bot + pommel_r * 0.6)) <= pommel_r:
                white = True
            px = (255, 255, 255) if white else base
            row += bytes(px) + b"\xff"
        rows.append(row)
    return rows


if __name__ == "__main__":
    for s in (192, 512):
        out = os.path.join(ROOT, "web", f"icon-{s}.png")
        write_png(out, s, render(s))
        print("generated", out)