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

    # v2.17.32: 외부 앱(티맵 등) 실행 + 안드로이드 뒤로 가기
    queries = manifest.findall("queries")
    check(len(queries) == 1, "Manifest <queries> (Android 11+ 패키지 가시성) 없음")
    q_pkgs = {p.get(f"{{{ns['android']}}}name") for q in queries for p in q.findall("package")}
    q_schemes = {d.get(f"{{{ns['android']}}}scheme") for q in queries for d in q.iter("data")}
    check({"com.skt.tmap.ku", "com.nhn.android.nmap", "net.daum.android.map"} <= q_pkgs,
          f"<queries> 패키지 누락: {sorted({'com.skt.tmap.ku', 'com.nhn.android.nmap', 'net.daum.android.map'} - q_pkgs)}")
    need_schemes = {"tmap", "nmap", "kakaomap", "tel", "sms", "mailto", "geo", "intent", "market", "https"}
    check(need_schemes <= q_schemes, f"<queries> scheme 누락: {sorted(need_schemes - q_schemes)}")
    notes.append(f"Manifest <queries>: 패키지 {len(q_pkgs)}개 · scheme {len(q_schemes)}개")
    for needle, msg in [
        ("new RiderWebViewClient(bridge)", "커스텀 WebViewClient 등록 없음"),
        ("extends BridgeWebViewClient", "BridgeWebViewClient 확장 없음"),
        ("super.shouldOverrideUrlLoading(view, request)", "기본 http/https 처리(super) 위임 없음"),
        ("Intent.parseUri(url, Intent.URI_INTENT_SCHEME)", "intent:// 해석 없음"),
        ("browser_fallback_url", "intent 브라우저 폴백 없음"),
        ("market://details?id=", "Play 스토어 폴백 없음"),
        ("\"tmap\"", "tmap 스킴 처리 없음"), ("\"nmap\"", "nmap 스킴 처리 없음"),
        ("\"kakaomap\"", "kakaomap 스킴 처리 없음"), ("\"tel\"", "tel: 처리 없음"),
        ("\"sms\"", "sms: 처리 없음"), ("\"mailto\"", "mailto: 처리 없음"),
        ("\"geo\"", "geo: 처리 없음"), ("\"market\"", "market: 처리 없음"),
        ("OnBackPressedCallback", "OnBackPressedCallback 없음"),
        ("getOnBackPressedDispatcher().addCallback", "뒤로가기 콜백 등록 없음"),
        ("window.__rvHandleBack", "JS 뒤로가기 훅 호출 없음"),
        ("moveTaskToBack(true)", "moveTaskToBack(백그라운드) 없음"),
        ("evaluateJavascript(BACK_JS", "JS 훅 evaluateJavascript 없음"),
    ]:
        check(needle in java, f"MainActivity.java: {msg}")
    # www/app.js 쪽 뒤로가기 훅이 있어야 MainActivity 와 짝이 맞는다
    app_js_www = (ROOT / "www" / "app.js").read_text(encoding="utf-8")
    check("window.__rvHandleBack = rvHandleBack;" in app_js_www, "www/app.js 에 뒤로가기 훅(__rvHandleBack) 없음")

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

    # 3. workflow (미니 워크플로 — 실제 파일 .github/workflows/build-apk.yml 은 내용이 ci/workflow-snippet.yml 과 같다)
    #    Pickle GitHub 연결 토큰에는 workflows 권한이 없어 워크플로 파일은 GitHub 웹에서 사장님이 만든다.
    wf_path = ROOT / ".github" / "workflows" / "build-apk.yml"
    snippet_path = ROOT / "ci" / "workflow-snippet.yml"
    wf_src = wf_path if wf_path.is_file() else snippet_path
    wf = yaml.safe_load(wf_src.read_text(encoding="utf-8"))
    on_cfg = wf.get("on", wf.get(True))
    check("workflow_dispatch" in on_cfg, "workflow_dispatch 트리거 없음")
    check("push" in on_cfg, "push 트리거 없음")
    check(wf.get("permissions", {}).get("contents") == "write", "permissions contents: write")
    steps = wf["jobs"]["build"]["steps"]
    uses = [s.get("uses", "") for s in steps]
    for need in ["actions/checkout@v7", "actions/setup-java@v6", "android-actions/setup-android@v4",
                 "actions/setup-node@v7"]:
        check(need in uses, f"워크플로 스텝 누락: {need}")
    check(any(s.get("with", {}).get("java-version") == "21" for s in steps), "JDK 21")
    check(any(s.get("with", {}).get("node-version") == "22" for s in steps), "Node 22")
    check(any("ci/build-apk.sh" in (s.get("run") or "") for s in steps), "ci/build-apk.sh 실행 스텝 없음")
    env = wf["jobs"]["build"].get("env", {})
    check("GH_TOKEN" in env, "워크플로 env GH_TOKEN 없음")
    for s in steps:
        if "run" in s:
            r = subprocess.run(["bash", "-n"], input=s["run"], text=True, capture_output=True)
            check(r.returncode == 0, f"bash -n 실패(워크플로): {r.stderr.strip()[:200]}")

    # 3b. ci/build-apk.sh — 실제 빌드·서명·Release 로직
    build_sh = ROOT / "ci" / "build-apk.sh"
    check(build_sh.is_file(), "ci/build-apk.sh 없음")
    if build_sh.is_file():
        bs = build_sh.read_text(encoding="utf-8")
        r = subprocess.run(["bash", "-n"], input=bs, text=True, capture_output=True)
        check(r.returncode == 0, f"bash -n 실패(ci/build-apk.sh): {r.stderr.strip()[:200]}")
        for needle, msg in [
            ("gradlew", "gradlew 호출 없음"), ("assembleDebug", "assembleDebug 없음"),
            ("gradle-wrapper.jar", "wrapper.jar 복원 없음"), ("sha256sum -c", "wrapper.jar 체크섬 확인 없음"),
            ("apksigner", "apksigner 지문 확인 없음"), ("/releases", "Release 게시 없음"),
            ("rider-voice-debug.apk", "고정 파일명 APK 없음"), ("ANDROID_KEYSTORE_BASE64", "고정 서명키 처리 없음"),
            ("base64 -d", "keystore 복원 없음"), ("make_latest", "Release latest 지정 없음"),
            ("GITHUB_STEP_SUMMARY", "Job Summary 없음"),
        ]:
            check(needle in bs, f"ci/build-apk.sh: {msg}")
        notes.append(f"ci/build-apk.sh bash -n 통과 · 워크플로 스텝 {len(steps)}개")
    if wf_path.is_file() and snippet_path.is_file():
        check(wf_path.read_text(encoding="utf-8").strip() == snippet_path.read_text(encoding="utf-8").strip(),
              ".github/workflows/build-apk.yml 내용이 ci/workflow-snippet.yml 과 다름")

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
