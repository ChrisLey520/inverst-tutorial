#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""统计目录内 Markdown 文件汉字数量（粗略：Unicode 中日韩统一表意文字）。"""
from __future__ import annotations

import argparse
import re
from pathlib import Path


HANZI_RE = re.compile(r"[\u4e00-\u9fff]")


def count_hanzi_in_text(text: str) -> int:
    return len(HANZI_RE.findall(text))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dir", required=True, help="要统计的目录")
    args = parser.parse_args()
    root = Path(args.dir)
    if not root.is_dir():
        raise SystemExit(f"not a directory: {root}")

    total = 0
    files = sorted(root.rglob("*.md"))
    for p in files:
        text = p.read_text(encoding="utf-8")
        n = count_hanzi_in_text(text)
        total += n
        print(f"{n:6d}  {p.relative_to(root)}")
    print("------")
    print(f"{total:6d}  TOTAL")


if __name__ == "__main__":
    main()
