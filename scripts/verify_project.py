#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
라이더 보이스 안드로이드 프로젝트 정합성 검사 (node/java 없이 이 환경에서 돌리는 자체 점검).

    python3 scripts/verify_project.py

검사 항목:
  1. JSON·XML·YAML 문법
  2. 패키지 이름(appId = namespace = applicationId = MainActivity package) 일치
  3. AndroidManifest 권한 목록 · 인텐트 필터(MAIN/LAUNCHER) · exported
  4. workflow 문법 + 각 run 스텝 bash -n
  5. www/ 가 rider_voice_app 최신 산출물과 바이트 단위 일치 (원본이 있을 때)
  6. gradle wrapper: properties 배포판 버전, wrapper.jar 미커밋, gradlew 실행권한
  7. 서명키 파일이 저장소 안에 없는지
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
ANDROID = ROOT / "android"
RES = ANDROID / "app" / "src" / "main" / "res"
APP_ID = "kr.ridervoice.app"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from copy_web import WEB_ASSETS, DEFAULT_SRC  # noqa: E402

errors: list[str] = []
notes: list[str] = []


def check(cond: bool, msg: str) -> None:
    if not cond:
        errors.append(msg)


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main() -> int:
    # 1. JSON
    pkg = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    cap = json.loads((ROOT / "capacitor.config.json").read_text(encoding="utf-8"))
    json.loads((ROOT / "www" / "manifest.webmanifest").read_text(encoding="utf-8"))
    check(cap["appId"] == APP_ID, f"capacitor.config.json appId != {APP_ID}")
    check(cap["webDir"] == "www", "webDir must be www")
    check(pkg["dependencies"]["@capacitor/core"] == pkg["dependencies"]["@capacitor/android"] == "7.6.11", "Capacitor 버전 고정 확인")
    check(pkg["dependencies"]["@capacitor/core"] == pkg["devDependencies"]["@capacitor/cli"], "CLI/Core 버전 불일치")
    notes.append(f"package.json {pkg['name']} {pkg['version']} · Capacitor {pkg['dependencies']['@capacitor/core']}")

    # 2. Android XML 문법 + 패키지
    for xml in sorted(ANDROID.rglob("*.xml")):
        try:
            ET.parse(xml)
        except Exception as e:  # noqa: BLE001
            errors.append(f"XML 문법 오류 {xml.relative_to(ROOT)}: {e}")

    manifest_path = ANDROID / "app" / "src" / "main" / "AndroidManifest.xml"
    ns = {"android": "http://schemas.android.com/apk/res/android"}
    manifest = ET.parse(manifest_path).getroot()
    perms = {p.get(f"{{{ns['android']}}}name") for p in manifest.findall("uses-permission")}
    required = {
        "android.permission.INTERNET",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.RECORD_AUDIO",
        "android.permission.MODIFY_AUDIO_SETTINGS",
        "android.permission.POST_NOTIFICATIONS",
        "android.permission.FOREGROUND_SERVICE",
        "android.permission.FOREGROUND_SERVICE_LOCATION",
        "android.permission.ACCESS_BACKGROUND_LOCATION",
    }
    check(required <= perms, f"Manifest 권한 누락: {sorted(required - perms)}")
    notes.append("Manifest 권한: " + ", ".join(sorted(p.rsplit('.', 1)[-1] for p in perms)))

    app_el = manifest.find("application")
    activity = app_el.find("activity")
    check(activity.get(f"{{{ns['android']}}}name") == ".MainActivity", "activity name")
    check(activity.get(f"{{{ns['android']}}}exported") == "true", "activity exported")
    actions = [(i.find("action").get(f"{{{ns['android']}}}name"), i.find("category").get(f"{{{ns['android']}}}name")) for i in activity.findall("intent-filter")]
    check(("android.intent.action.MAIN", "android.intent.category.LAUNCHER") in actions, "MAIN/LAUNCHER 인텐트 필터 없음")
    check(app_el.get(f"{{{ns['android']}}}usesCleartextTraffic") == "false", "usesCleartextTraffic=false 권장")
    notes.append(f"activity intent-filter: {actions}")

    gradle_app = (ANDROID / "app" / "build.gradle").read_text(encoding="utf-8")
    check(f'namespace "{APP_ID}"' in gradle_app, "namespace 불일치")
    check(f'applicationId "{APP_ID}"' in gradle_app, "applicationId 불일치")
    check("signingConfigs" in gradle_app and "keystore.properties" in gradle_app, "서명 설정 블록 확인")
    java = (ANDROID / "app" / "src" / "main" / "java" / "kr" / "ridervoice" / "app" / "MainActivity.java").read_text(encoding="utf-8")
    check(java.lstrip().startswith(f"package {APP_ID};"), "MainActivity package 불일치")
    check("extends BridgeActivity" in java, "BridgeActivity 상속 확인")

    strings = ET.parse(RES / "values" / "strings.xml").getroot()
    smap = {e.get("name"): e.text for e in strings.findall("string")}
    check(smap.get("app_name") == "라이더 보이스", "app_name")
    check(smap.get("package_name") == APP_ID, "strings package_name")
    notes.append(f"app_name={smap.get('app_name')} · package={smap.get('package_name')}")

    # 아이콘·리소스 참조 확인
    for d in ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]:
        for n in ["ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"]:
            check((RES / f"mipmap-{d}" / n).is_file(), f"mipmap-{d}/{n} 없음")
    for p in ["drawable/splash.png", "drawable-port-xxxhdpi/splash.png", "drawable-land-xxxhdpi/splash.png"]:
        check((RES / p).is_file(), f"{p} 없음")
    adm = ET.parse(RES / "mipmap-anydpi-v26" / "ic_launcher.xml").getroot()
    check(any("ic_launcher_foreground" in (e.get(f"{{{ns['android']}}}drawable") or "") for e in adm), "adaptive foreground 참조")

    # 3. workflow
    wf_path = ROOT / ".github" / "workflows" / "build-apk.yml"
    wf = yaml.safe_load(wf_path.read_text(encoding="utf-8"))
    on_cfg = wf.get("on", wf.get(True))
    check("workflow_dispatch" in on_cfg, "workflow_dispatch 트리거 없음")
    check("push" in on_cfg, "push 트리거 없음")
    check(wf.get("permissions", {}).get("contents") == "write", "permissions contents: write")
    steps = wf["jobs"]["build"]["steps"]
    uses = [s.get("uses", "") for s in steps]
    for need in ["actions/checkout@v7", "actions/setup-java@v6", "android-actions/setup-android@v4",
                 "actions/setup-node@v7", "actions/upload-artifact@v7"]:
        check(need in uses, f"워크플로 스텝 누락: {need}")
    join_uses = " ".join(uses)
    check("java-version" in join_uses or any(s.get("with", {}).get("java-version") == "21" for s in steps), "JDK 21")
    check(any("gradlew" in (s.get("run") or "") and "assembleDebug" in (s.get("run") or "") for s in steps), "./gradlew assembleDebug 없음")
    check(all("android/gradle/wrapper/gradle-wrapper.jar" in (s.get("run") or "") or "gradle-wrapper.jar" not in (s.get("run") or "") for s in steps), "")
    check(any("gradle-wrapper.jar" in (s.get("run") or "") and "sha256sum -c" in (s.get("run") or "") for s in steps), "wrapper.jar 체크섬 확인 없음")
    check(any("gh release create" in (s.get("run") or "") for s in steps), "Release 생성 스텝 없음")
    for s in steps:
        if "run" in s:
            r = subprocess.run(["bash", "-n"], input=s["run"], text=True, capture_output=True)
            check(r.returncode == 0, f"bash -n 실패 {s.get('name')}: {r.stderr.strip()[:200]}")
    notes.append(f"workflow steps {len(steps)}개 · bash -n 통과")

    # 4. www 정합성
    src = Path(os.environ.get("RIDER_WEB_SRC", str(DEFAULT_SRC)))
    www_files = sorted(str(p.relative_to(ROOT / "www")) for p in (ROOT / "www").rglob("*") if p.is_file())
    check(www_files == sorted(WEB_ASSETS), f"www 파일 목록이 화이트리스트와 다름: {set(www_files) ^ set(WEB_ASSETS)}")
    if src.is_dir():
        for rel in WEB_ASSETS:
            check((ROOT / "www" / rel).is_file() and sha256(src / rel) == sha256(ROOT / "www" / rel), f"www/{rel} 이 원본과 다름 (copy_web.py 다시 실행 필요)")
        notes.append(f"www {len(www_files)}개 파일 = rider_voice_app 최신본과 SHA-256 일치")
    else:
        notes.append("원본 rider_voice_app 없음 — www 해시 비교 생략 (CI 와 같은 조건)")

    # 5. gradle wrapper
    props = (ANDROID / "gradle" / "wrapper" / "gradle-wrapper.properties").read_text(encoding="utf-8")
    check("gradle-8.11.1-all.zip" in props, "Gradle 배포판 8.11.1 확인")
    check(not (ANDROID / "gradle" / "wrapper" / "gradle-wrapper.jar").exists(), "gradle-wrapper.jar 가 커밋되어 있음(넣지 않기로 함)")
    check(os.access(ANDROID / "gradlew", os.X_OK), "gradlew 실행 권한 없음")
    top_gradle = (ANDROID / "build.gradle").read_text(encoding="utf-8")
    check("com.android.tools.build:gradle:8.7.2" in top_gradle, "AGP 8.7.2 확인")
    vars_gradle = (ANDROID / "variables.gradle").read_text(encoding="utf-8")
    check("compileSdkVersion = 35" in vars_gradle and "targetSdkVersion = 35" in vars_gradle, "compileSdk/targetSdk 35")
    notes.append("Gradle 8.11.1 · AGP 8.7.2 · compileSdk/target 35 · minSdk 23 · wrapper.jar 미포함")

    # 6. 비밀값 파일 부재
    for pat in ["*.jks", "*.keystore", "*.p12", "keystore.properties"]:
        found = [str(p.relative_to(ROOT)) for p in ROOT.rglob(pat) if "node_modules" not in p.parts]
        check(not found, f"저장소 안에 서명키/비밀 파일: {found}")
    gi = (ROOT / ".gitignore").read_text(encoding="utf-8")
    for need in ["android/keystore.properties", "android/*.jks", "android/gradle/wrapper/gradle-wrapper.jar", "node_modules/"]:
        check(need in gi, f".gitignore 에 {need} 없음")

    print("── verify_project ─────────────────────────────")
    for n in notes:
        print(" ·", n)
    if errors:
        print("\n❌ 실패:")
        for e in errors:
            print("  -", e)
        return 1
    print("\n✅ 모든 검사 통과")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
