#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
라이더 보이스 앱 아이콘·시작 화면 생성기.

원본 아이콘: rider_voice_app/icon-512.png (오토바이 헤드라이트, 짙은 남색 둥근 사각형)
필요할 때만 다시 실행한다(결과 PNG는 android/app/src/main/res/ 에 커밋한다).
    python3 scripts/make_android_icons.py
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
PROJECT_ROOT = HERE.parent
SRC_ICON = PROJECT_ROOT / "www" / "icon-512.png"
RES = PROJECT_ROOT / "android" / "app" / "src" / "main" / "res"

DENSITIES = {
    "mdpi": (48, 108, 1.0),
    "hdpi": (72, 162, 1.5),
    "xhdpi": (96, 216, 2.0),
    "xxhdpi": (144, 324, 3.0),
    "xxxhdpi": (192, 432, 4.0),
}

# Capacitor 7 공식 템플릿과 같은 시작 화면 크기
SPLASH_SIZES = {
    "drawable/splash.png": (480, 320),
    "drawable-port-mdpi/splash.png": (320, 480),
    "drawable-port-hdpi/splash.png": (480, 800),
    "drawable-port-xhdpi/splash.png": (720, 1280),
    "drawable-port-xxhdpi/splash.png": (960, 1600),
    "drawable-port-xxxhdpi/splash.png": (1280, 1920),
    "drawable-land-mdpi/splash.png": (480, 320),
    "drawable-land-hdpi/splash.png": (800, 480),
    "drawable-land-xhdpi/splash.png": (1280, 720),
    "drawable-land-xxhdpi/splash.png": (1600, 960),
    "drawable-land-xxxhdpi/splash.png": (1920, 1280),
}
SPLASH_BG = (244, 246, 250, 255)   # #f4f6fa (웹앱 theme_color)
ADAPTIVE_BG = (20, 40, 71)         # #142847 (원본 아이콘 가장자리 색)


def circle_masked(im: Image.Image) -> Image.Image:
    w, h = im.size
    mask = Image.new("L", (w * 4, h * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, w * 4 - 1, h * 4 - 1), fill=255)
    mask = mask.resize((w, h), Image.LANCZOS)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)
    return out


def main() -> int:
    if not SRC_ICON.is_file():
        raise SystemExit(f"원본 아이콘이 없습니다: {SRC_ICON} (먼저 scripts/copy_web.py 실행)")
    icon = Image.open(SRC_ICON).convert("RGBA")

    for name, (legacy_px, fg_px, _scale) in DENSITIES.items():
        d = RES / f"mipmap-{name}"
        d.mkdir(parents=True, exist_ok=True)

        legacy = icon.resize((legacy_px, legacy_px), Image.LANCZOS)
        legacy.save(d / "ic_launcher.png", optimize=True)
        circle_masked(legacy).save(d / "ic_launcher_round.png", optimize=True)

        # 적응형 아이콘 전경(108dp): 투명 캔버스 가운데에 원본의 2/3 크기로 올린다.
        fg = Image.new("RGBA", (fg_px, fg_px), (0, 0, 0, 0))
        inner = round(fg_px * 72 / 108)
        art = icon.resize((inner, inner), Image.LANCZOS)
        off = (fg_px - inner) // 2
        fg.paste(art, (off, off), art)
        fg.save(d / "ic_launcher_foreground.png", optimize=True)
        print(f"  mipmap-{name}: launcher {legacy_px}px · foreground {fg_px}px")

    for rel, (w, h) in SPLASH_SIZES.items():
        p = RES / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        canvas = Image.new("RGBA", (w, h), SPLASH_BG)
        size = round(min(w, h) * 0.30)
        art = icon.resize((size, size), Image.LANCZOS)
        canvas.alpha_composite(art, ((w - size) // 2, (h - size) // 2))
        canvas.convert("RGB").save(p, optimize=True)
        print(f"  {rel}: {w}x{h}")

    print("[make_android_icons] OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
