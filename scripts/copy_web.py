#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
라이더 보이스 웹앱(rider_voice_app)의 "배포 산출물"을 안드로이드 앱의 www/ 로 복사한다.

- 원본(rider_voice_app)은 절대 수정하지 않는다. 읽기만 한다.
- 웹앱은 순수 정적 파일(PWA)이라 런타임에 실제로 쓰는 파일만 골라 담는다.
  (README/테스트/Netlify Functions/Supabase SQL·Edge Function/프록시 소스는 APK에 넣지 않는다.)
- www/ 는 통째로 새로 만든다(옛 파일이 남아 APK에 섞이지 않게).
- GitHub Actions(ubuntu-latest)에도 python3가 기본 설치되어 있어 이 스크립트 그대로 쓴다.

사용법:
    python3 scripts/copy_web.py
    RIDER_WEB_SRC=/경로/rider_voice_app python3 scripts/copy_web.py
"""
from __future__ import annotations

import hashlib
import os
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROJECT_ROOT = HERE.parent                      # rider_voice_android/
DEFAULT_SRC = PROJECT_ROOT.parent / "rider_voice_app"
SRC = Path(os.environ.get("RIDER_WEB_SRC", str(DEFAULT_SRC))).resolve()
DST = PROJECT_ROOT / "www"

# APK에 넣을 웹 자산 (상대경로, rider_voice_app 기준)
WEB_ASSETS = [
    "index.html",
    "privacy.html",
    "styles.css",
    "config.js",
    "parser.js",
    "extras.js",
    "ads.js",
    "photos.js",
    "cloud.js",
    "app.js",
    "manifest.webmanifest",
    "sw.js",
    "rear_cameras.json",
    "icon-192.png",
    "icon-512.png",
    "assets/rider-hero.jpg",
]

# index.html 이 직접 참조하는 로컬 파일 패턴 (src="./..." · href="./...")
_REF_RE = re.compile(r'''(?:src|href)=["']\./([^"'?#]+)["']''')


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def fail(msg: str) -> None:
    print(f"[copy_web] ERROR: {msg}", file=sys.stderr)
    sys.exit(1)


def main() -> int:
    if not SRC.is_dir():
        fail(f"원본 웹앱 폴더를 찾을 수 없습니다: {SRC}")

    missing = [rel for rel in WEB_ASSETS if not (SRC / rel).is_file()]
    if missing:
        fail("원본에 없는 파일: " + ", ".join(missing))

    # 1) www/ 새로 만들기
    if DST.exists():
        shutil.rmtree(DST)
    (DST / "assets").mkdir(parents=True, exist_ok=True)

    # 2) 복사 + 해시 비교
    total = 0
    for rel in WEB_ASSETS:
        src = SRC / rel
        dst = DST / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        if sha256(src) != sha256(dst):
            fail(f"복사 후 해시가 다릅니다: {rel}")
        total += dst.stat().st_size
        print(f"  + {rel:<26} {dst.stat().st_size:>9,} bytes")

    # 3) index.html 이 참조하는 로컬 자산이 www/ 에 있는지 확인
    index_html = (DST / "index.html").read_text(encoding="utf-8", errors="replace")
    refs = sorted(set(_REF_RE.findall(index_html)))
    absent = [r for r in refs if not (DST / r).is_file()]
    if absent:
        fail("index.html 이 참조하지만 www/ 에 없는 파일: " + ", ".join(absent))
    print(f"  · index.html 로컬 참조 {len(refs)}개 모두 확인: {', '.join(refs)}")

    # 4) sw.js STATIC_ASSETS 목록이 www/ 에 모두 있는지 확인
    sw_js = (DST / "sw.js").read_text(encoding="utf-8", errors="replace")
    m = re.search(r"var\s+STATIC_ASSETS\s*=\s*\[(.*?)\];", sw_js, re.S)
    if m:
        sw_assets = [a for a in re.findall(r"""['"]\./([^'"]*)['"]""", m.group(1)) if a]
        sw_absent = [a for a in sw_assets if not (DST / a).is_file()]
        if sw_absent:
            fail("sw.js STATIC_ASSETS 에 있지만 www/ 에 없는 파일: " + ", ".join(sw_absent))
        print(f"  · sw.js STATIC_ASSETS {len(sw_assets)}개 모두 확인")

    # 5) 버전 표시
    app_js = (DST / "app.js").read_text(encoding="utf-8", errors="replace")
    vm = re.search(r"var\s+APP_VERSION\s*=\s*['\"]([^'\"]+)['\"]", app_js)
    version = vm.group(1) if vm else "?"
    print(f"[copy_web] OK · 웹앱 {version} · {len(WEB_ASSETS)}개 파일 · {total:,} bytes → {DST}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
