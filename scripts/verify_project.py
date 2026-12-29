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
    # v2.18.1: Android 한글 IME 조합 입력 수리 — captureInput 은 false 여야 한다
    #  (true 면 WebView 가 입력을 가로채 삼성/갤럭시 한글 키보드 조합 입력이 깨질 수 있음)
    check(cap.get("android", {}).get("captureInput") is False,
          "capacitor.config.json android.captureInput 은 false 여야 함 (한글 IME 조합 입력)")
    notes.append(f"captureInput={cap.get('android', {}).get('captureInput')} (한글 IME 조합 입력)")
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
    }
    check(required <= perms, f"Manifest 권한 누락: {sorted(required - perms)}")
    # v2.20.0: 백그라운드 위치 권한 선언 제거 — 앱 화면에서 켠 전경 서비스(FOREGROUND_SERVICE_LOCATION)만 쓴다
    check("android.permission.ACCESS_BACKGROUND_LOCATION" not in perms,
          "Manifest 에 ACCESS_BACKGROUND_LOCATION 이 남아 있음 (v2.20.0 에서 제거)")
    check(manifest_path.read_text(encoding="utf-8").count("ACCESS_BACKGROUND_LOCATION") == 0,
          "AndroidManifest.xml 어딘가(주석 포함)에 ACCESS_BACKGROUND_LOCATION 문자열이 남아 있음")
    notes.append("Manifest 권한: " + ", ".join(sorted(p.rsplit('.', 1)[-1] for p in perms)))

    app_el_pre = manifest.find("application")
    app_el = manifest.find("application")
    # v2.20.0: 릴리스 보안 — allowBackup=false (localStorage 전화번호·메모 백업 유출 차단)
    check(app_el_pre.get(f"{{{ns['android']}}}allowBackup") == "false", "Manifest application allowBackup=false 여야 함")
    check(str(cap.get("android", {}).get("webContentsDebuggingEnabled")).lower() == "false",
          "capacitor.config.json webContentsDebuggingEnabled 는 false 여야 함 (릴리스 WebView 디버깅 차단)")
    activity = app_el.find("activity")
    check(activity.get(f"{{{ns['android']}}}name") == ".MainActivity", "activity name")
    check(activity.get(f"{{{ns['android']}}}exported") == "true", "activity exported")
    actions = [(i.find("action").get(f"{{{ns['android']}}}name"), i.find("category").get(f"{{{ns['android']}}}name")) for i in activity.findall("intent-filter")]
    check(("android.intent.action.MAIN", "android.intent.category.LAUNCHER") in actions, "MAIN/LAUNCHER 인텐트 필터 없음")
    check(app_el.get(f"{{{ns['android']}}}usesCleartextTraffic") == "false", "usesCleartextTraffic=false 권장")
    notes.append(f"activity intent-filter: {actions}")

    # v2.18.0: 2단계 네이티브 — RiderNativePlugin + RiderMonitorService(전경 서비스)
    check("android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" in perms, "Manifest 에 배터리 최적화 제외 권한 없음")
    services = app_el.findall("service")
    svc = [s for s in services if s.get(f"{{{ns['android']}}}name") == ".RiderMonitorService"]
    check(len(svc) == 1, "Manifest 에 .RiderMonitorService 서비스 선언 없음")
    if svc:
        check(svc[0].get(f"{{{ns['android']}}}exported") == "false", "RiderMonitorService exported=false 여야 함")
        check(svc[0].get(f"{{{ns['android']}}}foregroundServiceType") == "location", "RiderMonitorService foregroundServiceType=location")
    notes.append("service: .RiderMonitorService (foregroundServiceType=location · exported=false)")

    java_dir = ANDROID / "app" / "src" / "main" / "java" / "kr" / "ridervoice" / "app"
    plugin_path = java_dir / "RiderNativePlugin.java"
    service_path = java_dir / "RiderMonitorService.java"
    rear_path = java_dir / "RearCameraMonitor.java"
    focus_path = java_dir / "RiderAudioFocus.java"
    for p in (plugin_path, service_path, rear_path, focus_path):
        check(p.is_file(), f"{p.name} 없음")
    if plugin_path.is_file() and service_path.is_file() and rear_path.is_file() and focus_path.is_file():
        plugin_src = plugin_path.read_text(encoding="utf-8")
        service_src = service_path.read_text(encoding="utf-8")
        rear_src = rear_path.read_text(encoding="utf-8")
        focus_src = focus_path.read_text(encoding="utf-8")
        check(plugin_src.lstrip().startswith("package kr.ridervoice.app;"), "RiderNativePlugin package")
        check(service_src.lstrip().startswith("package kr.ridervoice.app;"), "RiderMonitorService package")
        check('@CapacitorPlugin(' in plugin_src and 'name = "RiderNative"' in plugin_src, "@CapacitorPlugin(name = RiderNative) 없음")
        for needle, msg in [
            ("public void checkSpeechSupport(", "checkSpeechSupport 없음"),
            ("public void startSpeech(", "startSpeech 없음"),
            ("public void stopSpeech(", "stopSpeech 없음"),
            ('notifyListeners("speechPartial", d)', "speechPartial 이벤트 없음"),
            ('notifyListeners("speechFinal", d)', "speechFinal 이벤트 없음"),
            ('notifyListeners("speechRms", d)', "speechRms 이벤트 없음"),
            ('notifyListeners("speechError", d)', "speechError 이벤트 없음"),
            ('emitSpeechState("ready")', "speechState ready 없음"),
            ('emitSpeechState("speech")', "speechState speech 없음"),
            ('emitSpeechState("end")', "speechState end 없음"),
            ('notifyListeners("speakStart", d)', "speakStart 이벤트 없음"),
            ('notifyListeners("speakDone", d)', "speakDone 이벤트 없음"),
            ("public void speak(final PluginCall call)", "speak 없음"),
            ("public void stopSpeak(final PluginCall call)", "stopSpeak 없음"),
            ("AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK", "TTS 오디오 포커스 덕킹 없음"),
            ("AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE", "음성 인식 오디오 포커스 exclusive 없음"),
            ("RiderAudioFocus.request(", "AudioFocus 요청 없음"),
            ("Locale.KOREAN", "한국어 보이스 설정 없음"),
            ("TextToSpeech.QUEUE_FLUSH", "QUEUE_FLUSH 없음"),
            ("public void startMonitor(", "startMonitor 없음"),
            ("public void stopMonitor(", "stopMonitor 없음"),
            ("public void getMonitorStatus(", "getMonitorStatus 없음"),
            ("public void updateMonitorConfig(", "updateMonitorConfig 없음"),
            ("public void requestIgnoreBatteryOptimizations(", "requestIgnoreBatteryOptimizations 없음"),
            ("public void notifyRearFromWeb(", "notifyRearFromWeb 없음"),
            ("public void markUrgentSeen(", "markUrgentSeen 없음"),
            ("requestPermissionForAlias(\"microphone\"", "마이크 런타임 권한 요청 없음"),
            ("requestPermissionForAlias(\"location\"", "위치 런타임 권한 요청 없음"),
            ("requestPermissionForAlias(\"notifications\"", "알림 런타임 권한 요청 없음"),
            ("@PermissionCallback", "@PermissionCallback 없음"),
            ("EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS", "작은 목소리 silence EXTRA 없음"),
            ("EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS", "complete silence EXTRA 없음"),
            ("EXTRA_PARTIAL_RESULTS", "EXTRA_PARTIAL_RESULTS 없음"),
            ("EXTRA_MAX_RESULTS", "EXTRA_MAX_RESULTS 없음"),
            ("SpeechRecognizer.isRecognitionAvailable(", "SpeechRecognizer.isRecognitionAvailable 확인 없음"),
            ("ContextCompat.startForegroundService(", "전경 서비스 시작 없음"),
            ("public void drainTrackPoints(PluginCall call)", "drainTrackPoints 없음 (v2.20.0 오늘 동선)"),
            ("RiderMonitorService.drainTrackPointsJson(", "RiderMonitorService.drainTrackPointsJson 호출 없음"),
        ]:
            check(needle in plugin_src, f"RiderNativePlugin.java: {msg}")
        for needle, msg in [
            ('CHANNEL_URGENT = "rider_urgent"', "rider_urgent 채널 상수 없음"),
            ('CHANNEL_REAR = "rider_rear"', "rider_rear 채널 상수 없음"),
            ('CHANNEL_MONITOR = "rider_monitor"', "rider_monitor 채널 상수 없음"),
            ("NotificationManager.IMPORTANCE_HIGH", "IMPORTANCE_HIGH 없음"),
            ("FOREGROUND_SERVICE_TYPE_LOCATION", "FOREGROUND_SERVICE_TYPE_LOCATION 없음"),
            ("HttpURLConnection", "HttpURLConnection 폴링 없음"),
            ("/rest/v1/community_posts?select=id,region,body,urgent,created_at&urgent=eq.true", "urgent_alerts 성격의 community_posts 조회 쿼리 없음"),
            ("URGENT_POLL_INTERVAL_MS = 10000L", "10초 간격 폴링 상수 없음"),
            ("URGENT_TTL_MS = 30L * 60L * 1000L", "30분 만료 기준 없음"),
            ("KEY_SEEN_URGENT_IDS", "중복 방지 seen id 저장 없음"),
            ('"라이더 보이스 감시 중"', "상시 알림 제목 없음"),
            ('"중지"', "중지 액션 버튼 없음"),
            ('"후면 카메라 단속 중입니다. 안전 운전하세요."', "후면 카메라 안내 멘트 없음"),
            ('"양방향 카메라 단속 중입니다. 안전 운전하세요."', "양방향 카메라 안내 멘트 없음"),
            ("LocationManager", "LocationManager 위치 감시 없음"),
            ("LocationListener", "LocationListener 없음"),
            ("appForeground", "isAppForeground 이중 울림 방지 없음"),
            ("mergeAlertedFromJson(", "웹앱 쿨다운 동기화 없음"),
            ("public static final String PREFS = \"rider_monitor_prefs\"", "prefs 이름 없음"),
            ('KEY_TRACK_POINTS = "track_points_json"', "백그라운드 동선 저장 키 없음 (v2.20.0)"),
            ("TRACK_MIN_MOVE_M = 15.0", "동선 최소 이동 15m 없음"),
            ("TRACK_INTERVAL_MS = 30000L", "동선 30초 간격 없음"),
            ("TRACK_MAX_POINTS = 1500", "동선 당일 상한 1500점 없음"),
            ("private void recordTrackPoint(", "recordTrackPoint 없음"),
            ("recordTrackPoint(rearMonitor.lastAcceptedFix());", "GPS 필터 통과 좌표 → 동선 기록 연결 없음"),
            ("public static String drainTrackPointsJson(SharedPreferences p)", "drainTrackPointsJson 없음"),
        ]:
            check(needle in service_src, f"RiderMonitorService.java: {msg}")
        for needle, msg in [
            ("GEOMETRY_MAX_DIFF_DEG = 60.0", "기하 게이트 60° 없음"),
            ("LATERAL_MAX_M = 25.0", "측방 게이트 25m 없음"),
            ("HEADING_MAX_DIFF_DEG = 45.0", "heading 허용각 45° 없음"),
            ("TRAVEL_MAX_DIFF_DEG = 60.0", "40m 이동방위 veto 60° 없음"),
            ("TRAVEL_MIN_M = 40.0", "40m 이동 방위 기준 없음"),
            ("RESET_HOLD_DIST_M = 12.0", "리셋 후 12m 보류 없음"),
            ("HEADING_MAX_ACCURACY_M = 25.0", "정확도 25m 기준 없음"),
            ("COOLDOWN_MS = 180000L", "쿨다운 180초 없음"),
            ("isAhead(", "rearCamIsAhead 포팅 없음"),
            ("isBidirectional()", "양방향 카메라 처리 없음"),
            ("haversineM(", "haversine 없음"),
            ("computeBearing(", "방위각 계산 없음"),
            ("trackHeading(", "heading 추적 없음"),
            ("acceptFix(", "GPS 튐 필터 없음"),
            ("Fix lastAcceptedFix()", "lastAcceptedFix 접근자 없음 (v2.20.0)"),
            ("lastAcceptedFix = accepted;", "acceptFix 통과 좌표 보관 없음 (v2.20.0)"),
        ]:
            check(needle in rear_src, f"RearCameraMonitor.java: {msg}")
        check("AudioFocusRequest" in focus_src and "requestAudioFocus(" in focus_src, "RiderAudioFocus AudioFocusRequest 없음")
        check("requestAudioFocus(" in focus_src, "RiderAudioFocus requestAudioFocus 없음")
        # MainActivity: registerPlugin 은 super.onCreate 보다 먼저, foreground 플래그 토글
        main_activity_src = (java_dir / "MainActivity.java").read_text(encoding="utf-8")
        mi_register = main_activity_src.find("registerPlugin(RiderNativePlugin.class);")
        mi_super = main_activity_src.find("super.onCreate(savedInstanceState);")
        check(mi_register >= 0, "MainActivity 에 registerPlugin(RiderNativePlugin.class) 없음")
        check(mi_register >= 0 and mi_super >= 0 and mi_register < mi_super, "registerPlugin 은 super.onCreate(savedInstanceState) 전에 호출해야 함")
        check("RiderMonitorService.setAppForeground(true)" in main_activity_src and "RiderMonitorService.setAppForeground(false)" in main_activity_src, "MainActivity foreground 플래그 없음")
        check((RES / "drawable" / "ic_stat_rider.xml").is_file(), "res/drawable/ic_stat_rider.xml 없음")
        notes.append(f"native: RiderNativePlugin + RiderMonitorService + RearCameraMonitor + RiderAudioFocus · registerPlugin before super.onCreate")

    # www/rear_cameras.json 은 APK assets(public/) 로 동봉된다 — cap sync 후 있으면 해시도 확인
    check((ROOT / "www" / "rear_cameras.json").is_file(), "www/rear_cameras.json 없음")
    synced_rear = ANDROID / "app" / "src" / "main" / "assets" / "public" / "rear_cameras.json"
    if synced_rear.is_file():
        check(sha256(synced_rear) == sha256(ROOT / "www" / "rear_cameras.json"), "assets/public/rear_cameras.json 이 www/rear_cameras.json 과 다름")
        notes.append("assets/public/rear_cameras.json 동봉 확인")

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
    # v2.18.1: 설정 기본 지역 원탭 버튼(전국·춘천시·…·📍 내 위치로 자동 맞추기) + 앱 버전 v2.18.1 (v2.19.0 으로 갱신)
    app_html_www = (ROOT / "www" / "index.html").read_text(encoding="utf-8")
    for needle, msg in [
        ("id=\"cityChips\"", "www/index.html 에 원탭 지역 버튼(#cityChips) 없음"),
        ("id=\"detectCityBtn\"", "www/index.html 에 📍 내 위치로 자동 맞추기 버튼 없음"),
        ("CITY_GEOCODE_TIMEOUT_MS", "www/app.js 에 역지오코딩 타임아웃 상수 없음"),
        ("var APP_VERSION = 'v2.25.14';", "www/app.js APP_VERSION 이 v2.25.14 이 아님"),
    ]:
        check(needle in app_js_www or needle in app_html_www, msg)
    sw_js_www = (ROOT / "www" / "sw.js").read_text(encoding="utf-8")
    check("var SW_APP_VERSION = 'v2.25.14';" in sw_js_www and "rider-voice-app-v91" in sw_js_www,
          "www/sw.js 가 v89 / SW_APP_VERSION v2.25.14 이 아님")
    check("'./privacy.html'" in sw_js_www, "www/sw.js STATIC_ASSETS 에 ./privacy.html 없음")
    # v2.19.2: 🔔 상단 알림 배너 10초 통일 + 🙋 동네 심부름 상단 배너 승격 + 이동수단 칩 3열 grid
    for needle, msg in [
        ("var TOP_NOTIFY_MS = 10000;", "www/app.js TOP_NOTIFY_MS = 10000 없음"),
        ("kind: 'errand', errandCar: car, errandBody: String(top.body || ''), speechText: msg", "www/app.js 동네 심부름 상단 배너(speechText) 없음"),
        ("if (kind === 'errand') { openErrandSheet('list'); return; }", "www/app.js 동네 심부름 배너 탭 → errandSheet 연결 없음"),
    ]:
        check(needle in app_js_www, msg)
    css_www = (ROOT / "www" / "styles.css").read_text(encoding="utf-8")
    check("grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr) minmax(0, 1.55fr);" in css_www
          and ".top-notify.is-errand {" in css_www,
          "www/styles.css 에 v2.19.2 이동수단 칩 3열 grid / 심부름 배너 스타일 없음")

    # v2.19.0: 🙋 동네 심부름 요청·알림 — 웹앱(www) + 네이티브(RiderMonitorService·RiderNativePlugin)
    for needle, msg in [
        ("id=\"homeErrandBtn\"", "www/index.html 에 홈 동네 심부름 카드(#homeErrandBtn) 없음"),
        ("id=\"errandSheet\"", "www/index.html 에 #errandSheet 시트 없음"),
        ("id=\"errandTabList\"", "www/index.html 에 🙋 심부름 보기 서브탭 없음"),
        ("id=\"errandTabPost\"", "www/index.html 에 ✍️ 요청 올리기 서브탭 없음"),
        ("id=\"errandPickupDetail\"", "www/index.html 에 출발 상세 주소(🔒 비공개) 칸 없음"),
        ("id=\"errandDropoffDetail\"", "www/index.html 에 도착 상세 주소(🔒 비공개) 칸 없음"),
        ("id=\"errandVehicleSeg\"", "www/index.html 에 희망 이동수단 칩(상관없음/오토바이/차량) 없음"),
        ("data-vehicle=\"car\"", "www/index.html 에 🚗 차량(큰 짐·많음) 칩 없음"),
        ("id=\"errandFeeRecommendBtn\"", "www/index.html 에 📏 실거리로 수고비 추천 버튼 없음"),
        ("🔒 수락한 라이더에게만 보여요", "www/index.html 에 🔒 비공개 안내 배지 없음"),
    ]:
        check(needle in app_html_www, msg)
    for needle, msg in [
        ("function loadErrands(", "www/app.js 에 loadErrands 없음"),
        ("function maybeAlertNewErrands(", "www/app.js 에 새 심부름 알림(maybeAlertNewErrands) 없음"),
        ("function acceptErrand(", "www/app.js 에 acceptErrand 없음"),
        ("function completeErrand(", "www/app.js 에 completeErrand 없음"),
        ("function cancelErrand(", "www/app.js 에 cancelErrand 없음"),
        ("function recommendErrandFee(", "www/app.js 에 OSRM 수고비 추천(recommendErrandFee) 없음"),
        ("function errandTmapHref(", "www/app.js 에 티맵 연결(errandTmapHref) 없음"),
        ("function errandAlertSpeech(", "www/app.js 에 심부름 알림 음성(errandAlertSpeech) 없음"),
        ("차량 필요한 심부름이 왔어요!", "www/app.js 에 차량 필요 알림 문구 없음"),
        ("riderNativeCall('markErrandSeen'", "www/app.js 에 markErrandSeen 네이티브 공유 없음"),
        ("['errandSheet', closeErrandSheet]", "www/app.js 뒤로 가기(__rvHandleBack)에 errandSheet 없음"),
        ("'rider_voice_errand_mine_v1'", "www/app.js 에 수락한 연락처 저장 키 없음"),
        ("C.listErrandRequestsRequest(", "www/app.js list_errand_requests 호출 없음"),
    ]:
        check(needle in app_js_www, msg)
    cloud_js_www = (ROOT / "www" / "cloud.js").read_text(encoding="utf-8")
    for needle, msg in [
        ("/rest/v1/rpc/list_errand_requests", "www/cloud.js list_errand_requests RPC 없음"),
        ("/rest/v1/rpc/create_errand_request", "www/cloud.js create_errand_request RPC 없음"),
        ("/rest/v1/rpc/accept_errand_request", "www/cloud.js accept_errand_request RPC 없음"),
        ("/rest/v1/rpc/complete_errand_request", "www/cloud.js complete_errand_request RPC 없음"),
        ("/rest/v1/rpc/cancel_errand_request", "www/cloud.js cancel_errand_request RPC 없음"),
        ("/rest/v1/rpc/get_my_errand_contact", "www/cloud.js get_my_errand_contact RPC 없음"),
        ("router.project-osrm.org", "www/cloud.js OSRM 실거리 URL 없음"),
        ("function estimateErrandFee(", "www/cloud.js OSRM 수고비 계산(estimateErrandFee) 없음"),
        ("p_vehicle_type", "www/cloud.js vehicle_type 전달 없음"),
        ("p_pickup_detail", "www/cloud.js pickup_detail 전달 없음"),
    ]:
        check(needle in cloud_js_www, msg)
    for needle, msg in [
        ("CHANNEL_ERRAND = \"rider_errand\"", "RiderMonitorService 에 rider_errand 채널 없음"),
        ("NOTIF_ID_ERRAND", "RiderMonitorService 에 심부름 알림 id 없음"),
        ("KEY_SEEN_ERRAND_IDS", "RiderMonitorService 에 seen_errand_ids 없음"),
        ("private void pollErrandOnce()", "RiderMonitorService 에 pollErrandOnce 없음"),
        ("private void fireErrandAlert(JSONObject", "RiderMonitorService 에 fireErrandAlert 없음"),
        ("/rest/v1/rpc/list_errand_requests", "RiderMonitorService 에 list_errand_requests 폴링 없음"),
        ("\\\"p_limit\\\":5", "RiderMonitorService 에 p_limit 5 요청 없음"),
        ("httpPostJson(", "RiderMonitorService 에 POST JSON 헬퍼 없음"),
        ("static String errandSpeechText(", "RiderMonitorService 에 errandSpeechText 없음"),
        ("차량 필요한 심부름이 왔어요!", "RiderMonitorService 에 차량 필요 알림 문구 없음"),
        ("새 심부름 요청이 왔어요!", "RiderMonitorService 에 심부름 알림 문구 없음"),
        ("pollErrandOnce();", "RiderMonitorService 10초 루프에서 pollErrandOnce 호출 없음"),
    ]:
        check(needle in service_src, msg)
    for needle, msg in [
        ("public void markErrandSeen(PluginCall call)", "RiderNativePlugin 에 markErrandSeen 없음"),
        ("KEY_SEEN_ERRAND_IDS", "RiderNativePlugin 에 seen_errand_ids 저장 없음"),
        ("lastErrandAlertId", "RiderNativePlugin 상태에 lastErrandAlertId 없음"),
    ]:
        check(needle in plugin_src, msg)

    # ── v2.19.1: 🔇 후면 카메라 안내 단일 화자 + 🔓 측방 오탐 차단 + 🔔 알림 받기/끄기 전원 스위치 ──
    extras_js_www = (ROOT / "www" / "extras.js").read_text(encoding="utf-8")
    for needle, msg in [
        ("function nativeRearAlertSpeaker()", "www/app.js 에 nativeRearAlertSpeaker 없음"),
        ("if (nativeSpeaker) return;   // v2.19.1", "www/app.js fireRearAlert 네이티브 화자 분기 없음"),
        ("function toggleAlertsMaster()", "www/app.js 에 알림 전원 스위치(toggleAlertsMaster) 없음"),
        ("function notifySwAlertsSetting()", "www/app.js 에 SW 알림 설정 전달(notifySwAlertsSetting) 없음"),
        ("alertsEnabled: alertsOn(),", "www/app.js 네이티브 alertsEnabled 전달 없음"),
    ]:
        check(needle in app_js_www, msg)
    check("var REAR_LATERAL_MAX_M = 25;" in extras_js_www and "var REAR_GEOMETRY_MAX_DIFF_DEG = 60;" in extras_js_www
          and "if (lateral > REAR_LATERAL_MAX_M) return false;" in extras_js_www,
          "www/extras.js 측방 게이트(REAR_LATERAL_MAX_M 25 · GEOMETRY 60) 없음")
    for needle, msg in [
        ('id="inboxBtn" class="inbox-btn is-on" type="button" role="switch"', "www/index.html 헤더 알림 스위치 없음"),
        ('id="settingsInboxBtn"', "www/index.html 설정 알림함 버튼 없음"),
        ('id="alertsMasterNote"', "www/index.html 알림 스위치 안내 없음"),
    ]:
        check(needle in app_html_www, msg)
    rear_mon_src = (ANDROID / "app" / "src" / "main" / "java" / "kr" / "ridervoice" / "app" / "RearCameraMonitor.java").read_text(encoding="utf-8")
    for needle, msg in [
        ("static final double GEOMETRY_MAX_DIFF_DEG = 60.0;", "RearCameraMonitor 기하 게이트 60° 아님"),
        ("static final double LATERAL_MAX_M = 25.0;", "RearCameraMonitor 측방 게이트 25m 아님"),
        ("double lateral = distanceM * Math.sin(Math.toRadians(geomDiff));", "RearCameraMonitor 측방 거리 계산 없음"),
    ]:
        check(needle in rear_mon_src, msg)
    check("private void fireRearAlert(" in service_src and "if (rearMonitor.alertedFromWebSince(alert.cam.id, now - 1500L)) return;" in service_src
          and "if (appForeground) return;   // 앱이 보일 때는 WebView JS 가 알린다" not in service_src,
          "RiderMonitorService 후면 알림 appForeground 게이트 제거 안 됨")
    for needle, msg in [
        ("KEY_ALERTS_ENABLED", "RiderMonitorService 에 alerts_enabled 키 없음"),
        ("if (!prefs.getBoolean(KEY_ALERTS_ENABLED, true))", "RiderMonitorService 알림 끄기 게이트 없음"),
        ("o.put(\"alertsEnabled\"", "RiderNativePlugin 상태에 alertsEnabled 없음"),
    ]:
        check(needle in service_src or needle in plugin_src, msg)

    # ── v2.21.0: 🔧 온의사거리(gw-133) 우회전 합류 오알림 수리 (좌표 교정 + 합류 차단 게이트) ──
    for needle, msg in [
        ("var REAR_MERGE_BLOCK_DIST_M = 0;", "www/extras.js REAR_MERGE_BLOCK_DIST_M = 0 없음"),
        ("function rearAlongAxisM(lat, lng, cam)", "www/extras.js rearAlongAxisM 없음"),
        ("if (alongAxis !== null && alongAxis >= REAR_MERGE_BLOCK_DIST_M) return false;", "www/extras.js 합류 차단 게이트 없음"),
    ]:
        check(needle in extras_js_www, msg)
    for needle, msg in [
        ("static final double MERGE_BLOCK_DIST_M = 0.0;", "RearCameraMonitor 합류 차단 상수 없음"),
        ("static Double alongAxisM(double lat, double lng, Cam cam)", "RearCameraMonitor alongAxisM 없음"),
        ("if (alongAxis != null && alongAxis >= MERGE_BLOCK_DIST_M) return false;", "RearCameraMonitor 합류 차단 게이트 없음"),
    ]:
        check(needle in rear_mon_src, msg)
    _rear_cams_www = json.loads((ROOT / "www" / "rear_cameras.json").read_text(encoding="utf-8"))
    _gw133 = next((c for c in _rear_cams_www.get("cameras", []) if c.get("id") == "gw-133"), {})
    check(abs(float(_gw133.get("lat", 0)) - 37.8648951) < 1e-7 and abs(float(_gw133.get("lng", 0)) - 127.7207306) < 1e-7
          and abs(float(_gw133.get("bearingDeg", 0)) - 31.4) <= 0.05,
          "www/rear_cameras.json gw-133 좌표(v2.23.0 기둥 실측 37.8648951,127.7207306 · bearingDeg 31.4) 아님")
    check(any("v2.21.0" in n and "온의동 169-10" in n for n in _rear_cams_www.get("meta", {}).get("notes", [])),
          "www/rear_cameras.json meta.notes 에 v2.21.0 좌표 교정 근거 없음")
    _vg = (ANDROID / "variables.gradle").read_text(encoding="utf-8")
    check("appVersionName = '2.25.14'" in _vg, "android/variables.gradle appVersionName 이 2.25.14 아님")

    # ── v2.23.0: 📍 양방향 카메라 도로 위 판정(axisDeg · 횡거리 25m · 진행방향 60°) + gw-133 기둥 실측 재교정 ──
    _gw133n = next((c for c in _rear_cams_www.get("cameras", []) if c.get("id") == "gw-133"), {})
    check(abs(float(_gw133n.get("lat", 0)) - 37.8648951) < 1e-7 and abs(float(_gw133n.get("lng", 0)) - 127.7207306) < 1e-7
          and _gw133n.get("ref") == "J4168" and _gw133n.get("refAddress") == "강원특별자치도 춘천시 퇴계동 1194-1"
          and any("v2.23.0" in n and "37.8648951" in n and "25.6m" in n for n in _rear_cams_www.get("meta", {}).get("notes", [])),
          "www/rear_cameras.json gw-133 v2.23.0 기둥 실측 좌표(37.8648951,127.7207306) / 근거 주석 아님")
    _bidir = {c.get("id"): c for c in _rear_cams_www.get("cameras", []) if c.get("kind") == "양방향"}
    _bidir_axis = {"gw-147": 26.8, "gw-148": 73.4, "gw-436": 139.8, "gw-623": 14.0, "gw-1117": 170.2, "gw-1042": 31.0, "gw-853": 77.9}
    check(len(_bidir) == 7 and all(_bidir.get(cid, {}).get("bearingDeg", "missing") is None
                                  and abs(float(_bidir.get(cid, {}).get("axisDeg", -1)) - v) <= 0.05 for cid, v in _bidir_axis.items()),
          "www/rear_cameras.json 양방향 7곳 axisDeg/bearingDeg(null) 아님: %s" % {cid: (_bidir.get(cid, {}).get("axisDeg"), _bidir.get(cid, {}).get("bearingDeg")) for cid in _bidir_axis})
    check(any("v2.23.0" in n and "axisDeg" in n and "26.8" in n and "73.4" in n and "77.9" in n for n in _rear_cams_www.get("meta", {}).get("notes", [])),
          "www/rear_cameras.json meta.notes 에 v2.23.0 axisDeg 측정 근거 없음")
    for needle, msg in [
        ("var REAR_BIDIR_HEADING_MAX_DIFF_DEG = 60;", "www/extras.js REAR_BIDIR_HEADING_MAX_DIFF_DEG = 60 없음"),
        ("function rearCamBidirOnRoad(lat, lng, cam, headingDeg, travelDeg)", "www/extras.js rearCamBidirOnRoad 없음"),
        ("if (hasRadius && d <= r && c.kind === '양방향' && !rearCamBidirOnRoad(lat, lng, c, headingDeg, travelDeg)) continue;", "www/extras.js 양방향 후보 게이트 호출 없음"),
        ("if (axd !== null) out.axisDeg = axd;", "www/extras.js normalizeRearCamera axisDeg 보존 없음"),
    ]:
        check(needle in extras_js_www, msg)
    for needle, msg in [
        ("static final double BIDIR_HEADING_MAX_DIFF_DEG = 60.0;", "RearCameraMonitor 양방향 진행방향 60° 상수 없음"),
        ("static boolean bidirOnRoad(double lat, double lng, Cam cam, Double headingDeg, Double travelDeg)", "RearCameraMonitor bidirOnRoad 없음"),
        ("if (!bidirOnRoad(lat, lng, c, headingDeg, travel)) continue;", "RearCameraMonitor 양방향 후보 게이트 호출 없음"),
        ("final Double axisDeg;", "RearCameraMonitor Cam.axisDeg 필드 없음"),
        ("ax = normalizeHeading(a);", "RearCameraMonitor axisDeg 읽기 없음"),
    ]:
        check(needle in rear_mon_src, msg)

    # ── v2.22.0: 📍 행촌삼거리(gw-137) 후면 단속카메라 좌표 교정 (사장님 현장 실측 37.8614256,127.7280139) ──
    _gw137 = next((c for c in _rear_cams_www.get("cameras", []) if c.get("id") == "gw-137"), {})
    check(abs(float(_gw137.get("lat", 0)) - 37.8614256) < 1e-7 and abs(float(_gw137.get("lng", 0)) - 127.7280139) < 1e-7
          and abs(float(_gw137.get("bearingDeg", 0)) - 305.3) <= 0.05 and _gw137.get("ref") == "J5202",
          "www/rear_cameras.json gw-137 좌표(37.8614256,127.7280139 · bearingDeg 305.3) 아님")
    check(any("v2.22.0" in n and "37.8614256" in n and "132.1m" in n for n in _rear_cams_www.get("meta", {}).get("notes", [])),
          "www/rear_cameras.json meta.notes 에 v2.22.0 gw-137 좌표 교정 근거 없음")

    # ── v2.20.0: 🚀 구글 플레이 정식 준비 + 🗺️ 오늘 동선 업그레이드 ──
    privacy_path = ROOT / "www" / "privacy.html"
    check(privacy_path.is_file(), "www/privacy.html 없음 (v2.20.0 개인정보처리방침·이용약관)")
    if privacy_path.is_file():
        pv = privacy_path.read_text(encoding="utf-8")
        for needle, msg in [
            ("개인정보처리방침", "privacy.html 제목 없음"),
            ("이용약관", "privacy.html 이용약관 없음"),
            ("데이터 삭제", "privacy.html 데이터 삭제 안내 없음"),
            ("제3자", "privacy.html 제3자 전송 고지 없음"),
            ("OpenStreetMap", "privacy.html OpenStreetMap 고지 없음"),
            ("OSRM", "privacy.html OSRM 고지 없음"),
            ("Nominatim", "privacy.html Nominatim 고지 없음"),
            ("Supabase", "privacy.html Supabase 고지 없음"),
            ("행정안전부", "privacy.html 행안부 고지 없음"),
            ("24시간", "privacy.html 심부름 24시간 자동 파기 없음"),
            ("데이터 삭제</strong>", "privacy.html 기기 데이터 삭제 방법 없음"),
            ("운영자 / 사업자: 박명구", "privacy.html 운영자 정보 없음"),
            ('<a href="mailto:psy851400@gmail.com">psy851400@gmail.com</a>', "privacy.html 운영자 이메일 없음"),
            ("전화: 비공개 (이메일로 접수", "privacy.html 전화 비공개 안내 없음"),
            ("개인정보 보호책임자: 박명구", "privacy.html 개인정보 보호책임자 없음"),
        ]:
            check(needle in pv, f"privacy.html: {msg}")
        for bad, msg in [
            ("입력 필요", "privacy.html 에 운영자 자리표시자('입력 필요')가 남아 있음"),
            ('class="fill"', "privacy.html 에 자리표시자 class=\"fill\" 이 남아 있음"),
            ("010-8957", "privacy.html 에 개인 휴대폰 번호가 들어감"),
            ("8957-5431", "privacy.html 에 개인 휴대폰 번호가 들어감"),
        ]:
            check(bad not in pv, msg)
    extras_www = (ROOT / "www" / "extras.js").read_text(encoding="utf-8")
    for needle, msg in [
        ("var TRACK_TILE_MAX_ZOOM = 19;", "www/extras.js TRACK_TILE_MAX_ZOOM 19 아님"),
        ("function trackTileFallbackRect(", "www/extras.js trackTileFallbackRect 없음"),
        ("function mergeTrackPoints(", "www/extras.js mergeTrackPoints 없음"),
        ("function trackPlaybackInfo(", "www/extras.js trackPlaybackInfo 없음"),
        ("var TRACK_PLAY_SPEEDS = [1, 2, 5];", "www/extras.js TRACK_PLAY_SPEEDS 없음"),
        ("var TRACK_BG_MAX_POINTS_PER_DAY = 1500;", "www/extras.js TRACK_BG_MAX_POINTS_PER_DAY 1500 없음"),
    ]:
        check(needle in extras_www, msg)
    for needle, msg in [
        ("id=\"trackFullBtn\"", "www/index.html 크게 보기 버튼 없음"),
        ("id=\"trackScrub\"", "www/index.html 재생 스크럽 막대 없음"),
        ("id=\"trackSpeedSeg\"", "www/index.html 재생 배속 버튼 없음"),
        ("id=\"trackPlayInfo\"", "www/index.html 재생 정보 표시 없음"),
        ("id=\"trackPlayHint\"", "www/index.html 재생 불가 안내 없음"),
        ("id=\"trackBgNote\"", "www/index.html 백그라운드 동선 안내 없음"),
        ("id=\"privacyBtn\"", "www/index.html 설정 개인정보처리방침 버튼 없음"),
        ("id=\"errandConsent\"", "www/index.html 심부름 개인정보 동의 체크박스 없음"),
        ("id=\"errandConsentView\"", "www/index.html 심부름 개인정보 보기 링크 없음"),
        ("id=\"updateCardTitle\"", "www/index.html 업데이트 카드 제목 id 없음"),
        ("id=\"updateCardDesc\"", "www/index.html 업데이트 카드 설명 id 없음"),
        ("현재 버전: v2.25.14", "www/index.html 현재 버전 v2.25.14 아님"),
    ]:
        check(needle in app_html_www, msg)
    for needle, msg in [
        ("function bindTrackGestures()", "www/app.js 핀치/드래그/휠 제스처 없음"),
        ("function applyTrackZoomAt(", "www/app.js 앵커 줌 함수 없음"),
        ("function toggleTrackFullscreen()", "www/app.js 크게 보기 토글 없음"),
        ("function setTrackSpeed(", "www/app.js 배속 설정 없음"),
        ("function onTrackScrubInput()", "www/app.js 스크럽 처리 없음"),
        ("function drainNativeTrackPoints()", "www/app.js drainNativeTrackPoints 없음"),
        ('riderNativeCall(\'drainTrackPoints\'', "www/app.js drainTrackPoints 호출 없음"),
        ("function setupUpdateCardForApk()", "www/app.js APK 업데이트 버튼 분기 없음"),
        ("function openPrivacyPage(", "www/app.js 개인정보처리방침 열기 없음"),
        ("2개 이상 기록되면 재생할 수 있어요 — 배달 출발하시면 자동으로 쌓여요", "www/app.js 재생 불가 안내 문구 없음"),
        ("화면이 꺼져 있어도 오늘 동선이 자동으로 기록돼요", "www/app.js APK 백그라운드 동선 안내 없음"),
        ("$('errandConsent')", "www/app.js errandConsent 검사 없음"),
        ("개인정보 수집·이용 및 수락 라이더 제공에 동의해 주세요", "www/app.js 동의 미체크 차단 문구 없음"),
        ("OCR_LIB_INTEGRITY", "www/app.js OCR SRI 상수 없음"),
        ("tesseract.js@5.1.1", "www/app.js OCR 버전 고정 5.1.1 아님"),
    ]:
        check(needle in app_js_www, msg)
    check("touch-action: none" in css_www and ".sheet.track-sheet.is-track-full" in css_www
          and ".errand-consent-box" in css_www,
          "www/styles.css 에 v2.20.0 동선 터치/전체화면/동의 체크박스 스타일 없음")

    # ── v2.24.0: 🗺️ 오늘 동선 「⛶ 크게 보기」 지도가 화면 가득 ──
    #   · 원인: is-track-full 을 카드(.sheet.track-sheet)가 아니라 백드롭에 붙임 + 캔버스 높이를 자기 비율에서 읽음
    #   · 수정: 카드에 클래스 · flex 레이아웃(100dvh) · 지도 flex:1 · 재생·통계 접기(#trackLowerToggle/#trackLower) · devicePixelRatio 픽셀
    for needle, msg in [
        ("id=\"trackLowerToggle\"", "www/index.html 크게 보기 재생·통계 접기 버튼(#trackLowerToggle) 없음"),
        ("id=\"trackLower\"", "www/index.html #trackLower 없음"),
        ("<div class=\"track-top\">", "www/index.html .track-top 한 줄 컨트롤 없음"),
    ]:
        check(needle in app_html_www, msg)
    for needle, msg in [
        ("function trackSheetCardEl()", "www/app.js trackSheetCardEl 없음 (카드 클래스)"),
        ("card.classList.toggle('is-track-full', want);", "www/app.js 크게 보기가 시트 카드에 is-track-full 을 붙이지 않음"),
        ("function sizeTrackCanvas(force)", "www/app.js sizeTrackCanvas 없음"),
        ("function trackDevicePixelRatio()", "www/app.js trackDevicePixelRatio 없음"),
        ("ctx.setTransform(sz.dpr, 0, 0, sz.dpr, 0, 0)", "www/app.js 캔버스 devicePixelRatio 변환(setTransform) 없음"),
        ("function setTrackLowerOpen(open)", "www/app.js setTrackLowerOpen 없음"),
        ("function toggleTrackLower()", "www/app.js toggleTrackLower 없음"),
        ("function onTrackViewportResize()", "www/app.js onTrackViewportResize 없음"),
        ("window.addEventListener('resize', onTrackViewportResize);", "www/app.js resize 재그리기 연결 없음"),
        ("window.addEventListener('orientationchange', onTrackViewportResize);", "www/app.js orientationchange 재그리기 연결 없음"),
        ("if ($('trackLowerToggle')) $('trackLowerToggle').addEventListener('click', toggleTrackLower);", "www/app.js trackLowerToggle 클릭 연결 없음"),
    ]:
        check(needle in app_js_www, msg)
    for needle, msg in [
        (".sheet.track-sheet.is-track-full {", "www/styles.css 크게 보기 카드 규칙 없음"),
        ("height: 100dvh;", "www/styles.css 크게 보기 100dvh 없음"),
        (".track-sheet.is-track-full .track-canvas-wrap { flex: 1 1 0;", "www/styles.css 크게 보기 지도 flex:1 없음"),
        (".track-sheet.is-track-full .track-canvas { width: 100%; height: 100%; aspect-ratio: auto; }", "www/styles.css 크게 보기 캔버스 100% 채우기 없음"),
        (".track-sheet.is-track-full.is-track-lower-open .track-lower {", "www/styles.css 재생·통계 펼침 규칙 없음"),
        ("@media (max-height: 480px)", "www/styles.css 가로 회전(짧은 높이) 규칙 없음"),
        (".track-lower-toggle { display: none; }", "www/styles.css 일반 화면에서 접기 버튼 숨김 없음"),
    ]:
        check(needle in css_www, msg)
    check("white-space: nowrap" in css_www and ".track-sheet.is-track-full #trackFullBtn { flex: 0 0 auto;" in css_www,
          "www/styles.css 크게 보기 한 줄(원래대로 버튼) 규칙 없음")

    # ── v2.25.0: 🚨 긴급 알림창 미표시 전수 수리 ──
    #   ① #adBar·#urgentPushBanner 가 <div id="app"> 바깥(<body> 직계) — PIN 잠금 화면(#app inert)에 막히지 않게
    #   ② onUrgentPushSpeechDone 이 OS 상단 알림창을 0ms 삭제하지 않음 (keepOsNotification)
    #   ③ maybeAlertUrgentPost 의 splashVisible 조기 반환 제거 — 잠금 화면 위에서도 빨간 긴급 바 표시
    #   ④ Android RiderMonitorService: 새 채널 rider_urgent_v2 · VISIBILITY_PUBLIC · isInteractive/isKeyguardLocked · setSplashVisible
    _nav_end = app_html_www.find("</nav>")
    _app_close = app_html_www.find("</div>", _nav_end)
    _adbar_pos = app_html_www.find('id="adBar"')
    _pushbanner_pos = app_html_www.find('id="urgentPushBanner"')
    check(_app_close > 0 and _adbar_pos > _app_close and _pushbanner_pos > _app_close,
          "www/index.html #adBar·#urgentPushBanner 가 #app 바깥(body 직계)이 아님")
    check("ad-bar" in app_html_www and 'id="adBar" class="ad-bar"' in app_html_www,
          "www/index.html #adBar 마크업 변경됨")
    for needle, msg in [
        ("function dismissUrgentAlert(opts)", "www/app.js dismissUrgentAlert(opts) 없음"),
        ("keepOsNotification", "www/app.js keepOsNotification 없음"),
        ("dismissUrgentAlert({ auto: true, keepOsNotification: true })", "www/app.js 자동 닫힘 keepOsNotification 호출 없음"),
        ("function resumeUrgentBarOnVisible()", "www/app.js resumeUrgentBarOnVisible 없음"),
        ("setSplashVisible", "www/app.js setSplashVisible 알림 없음"),
        ("function startUrgentSpeech(post, onStart)", "www/app.js startUrgentSpeech onStart 훅 없음"),
    ]:
        check(needle in app_js_www, msg)
    _done_start = app_js_www.find("function onUrgentPushSpeechDone()")
    _done_end = app_js_www.find("function showUrgentPushBanner(post)", _done_start)
    _done_body = app_js_www[_done_start:_done_end] if _done_start >= 0 and _done_end > _done_start else ""
    check(bool(_done_body) and "closeUrgentNotifications();" not in _done_body,
          "www/app.js onUrgentPushSpeechDone 이 아직 OS 알림창을 닫는다")
    check("if (splashVisible()) { urgent.pendingAfterSplash = true; return; }" not in app_js_www,
          "www/app.js maybeAlertUrgentPost 이 잠금 화면에서 조기 반환함")
    check("var URGENT_BAR_SHOW_MS = 10000;" in app_js_www and "var PUSH_BAR_LINGER_MS = 10000;" in app_js_www,
          "www/app.js 긴급 바 10초 상수 아님")
    check("p.postId || String(Date.now())" in sw_js_www, "www/sw.js push tag postId 빈 값 보강 없음")
    _java = (ANDROID / "app" / "src" / "main" / "java" / "kr" / "ridervoice" / "app" / "RiderMonitorService.java").read_text(encoding="utf-8")
    _plugin = (ANDROID / "app" / "src" / "main" / "java" / "kr" / "ridervoice" / "app" / "RiderNativePlugin.java").read_text(encoding="utf-8")
    _manifest = (ANDROID / "app" / "src" / "main" / "AndroidManifest.xml").read_text(encoding="utf-8")
    for needle, msg in [
        ('CHANNEL_URGENT_V2 = "rider_urgent_v2"', "RiderMonitorService 새 긴급 채널 rider_urgent_v2 없음"),
        (".setVisibility(NotificationCompat.VISIBILITY_PUBLIC)", "postHighNotification VISIBILITY_PUBLIC 없음"),
        (".setOnlyAlertOnce(false)", "postHighNotification setOnlyAlertOnce(false) 없음"),
        (".setTicker((text == null || text.trim().isEmpty()) ? title : text.trim())", "postHighNotification setTicker(멘트만) 없음"),
        (".setPriority(NotificationCompat.PRIORITY_MAX)", "postHighNotification PRIORITY_MAX 없음"),
        ("pm.isInteractive()", "RiderMonitorService isInteractive 확인 없음"),
        ("km.isKeyguardLocked()", "RiderMonitorService isKeyguardLocked 확인 없음"),
        ("KEY_SPLASH_VISIBLE", "RiderMonitorService KEY_SPLASH_VISIBLE 없음"),
        ("postHighNotification(NOTIF_ID_URGENT, CHANNEL_URGENT_V2,", "fireUrgentAlert 가 새 채널로 보내지 않음"),
    ]:
        check(needle in _java, msg)
    check("public void setSplashVisible(PluginCall call)" in _plugin, "RiderNativePlugin.setSplashVisible 없음")
    check("USE_FULL_SCREEN_INTENT" not in _manifest, "AndroidManifest 에 USE_FULL_SCREEN_INTENT 권한 추가됨(금지)")
    # ── v2.25.1: 💌 초대·보내기 + 📲 새 버전 확인 → Cloudflare /get ZIP 설치 페이지 연결 ──
    #   · INVITE_URL = APK_UPDATE_URL = https://steep-disk-8d9a.psy851400.workers.dev/get (GitHub 링크 제거)
    #   · INVITE_TEXT 안내 3줄(ZIP 받기 → 압축 풀기 → 설치) · 기능 100% 무변경(버전 표기만)
    _get_url = "https://steep-disk-8d9a.psy851400.workers.dev/get"
    for needle, msg in [
        ("var INVITE_URL = 'https://steep-disk-8d9a.psy851400.workers.dev/get?v=22514';", "www/app.js INVITE_URL 이 Cloudflare /get?v=22514 가 아님"),
        ("var APK_UPDATE_URL = 'https://steep-disk-8d9a.psy851400.workers.dev/get?v=22514';", "www/app.js APK_UPDATE_URL 이 Cloudflare /get?v=22514 가 아님"),
        ("1. 아래 주소 열기 → 초록 [압축 파일(ZIP)로 받기]", "www/app.js INVITE_TEXT 안내 1번(ZIP 받기) 없음"),
        ("2. 내 파일 → 다운로드 → ZIP 압축 풀기 → .apk 설치 (차단 창 뜨면 보안 위험 자동 차단 잠깐 끄고 설치 → 끝나면 다시 켜기)", "www/app.js INVITE_TEXT 안내 2번(압축 풀기·설치) 없음"),
        ("return INVITE_TEXT + '\\n' + INVITE_URL;", "www/app.js inviteFullText() 가 INVITE_TEXT + 줄바꿈 + INVITE_URL 이 아님"),
        ("var data = { title: INVITE_TITLE, text: inviteFullText() };", "www/app.js shareInvite() data.text 가 inviteFullText() 가 아님"),
        ("window.open(APK_UPDATE_URL, '_blank')", "www/app.js openApkUpdatePage 가 APK_UPDATE_URL 을 열지 않음"),
    ]:
        check(needle in app_js_www, msg)
    check("github.com/psy851400-sketch/rider-voice-android" not in app_js_www,
          "www/app.js 에 옛 GitHub Release 링크가 남아 있음")
    check("url:" not in app_js_www[app_js_www.find("function shareInvite()"):app_js_www.find("function isStandaloneApp", app_js_www.find("function shareInvite()"))],
          "www/app.js shareInvite() 에 url 필드가 생김(text 중복 방지 규칙)")
    check("var APP_VERSION = 'v2.25.14';" in app_js_www and "var SW_APP_VERSION = 'v2.25.14';" in sw_js_www
          and "var CACHE_NAME = 'rider-voice-app-v91';" in sw_js_www and "현재 버전: v2.25.14" in app_html_www,
          "www 버전 표기 v2.25.14 / sw v89 / 현재 버전 v2.25.14 아님")
    _assets_www = sw_js_www.split("var STATIC_ASSETS = [", 1)[1].split("];", 1)[0] if "var STATIC_ASSETS = [" in sw_js_www else ""
    check(bool(_assets_www) and ".apk" not in _assets_www and ".zip" not in _assets_www and "/get" not in _assets_www,
          "www/sw.js 정적 캐시 목록에 zip/apk 가 들어감(금지)")
    _pkg_v = json.loads((ROOT / "package.json").read_text(encoding="utf-8")).get("version")
    check(_pkg_v == "2.25.14", f"package.json version 이 2.25.14 이 아님({_pkg_v})")

    # ── v2.25.2: 🚨 맨 위 상단 10초 오버레이 팝업 (SYSTEM_ALERT_WINDOW · 앱 안 긴급 바 상단 이동 · 겹침 수정 · 권한 버튼) ──
    check("android.permission.SYSTEM_ALERT_WINDOW" in perms, "Manifest 에 SYSTEM_ALERT_WINDOW 없음")
    check("android.permission.WAKE_LOCK" in perms, "Manifest 에 WAKE_LOCK 없음(화면 깨우기)")
    check("android.permission.USE_FULL_SCREEN_INTENT" not in perms and "USE_FULL_SCREEN_INTENT" not in _manifest,
          "AndroidManifest 에 USE_FULL_SCREEN_INTENT 추가됨(금지)")
    for needle, msg in [
        ("private static final long OVERLAY_SHOW_MS = 10_000L;", "RiderMonitorService OVERLAY_SHOW_MS = 10_000L 없음"),
        ("private boolean showUrgentOverlay(", "RiderMonitorService showUrgentOverlay 없음"),
        ("private void hideUrgentOverlay()", "RiderMonitorService hideUrgentOverlay 없음"),
        ("Settings.canDrawOverlays(this)", "RiderMonitorService Settings.canDrawOverlays 없음"),
        ("WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY", "TYPE_APPLICATION_OVERLAY 없음"),
        ("lp.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;", "오버레이 Gravity.TOP 없음"),
        ("WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE", "FLAG_NOT_FOCUSABLE 없음"),
        ("WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED", "FLAG_SHOW_WHEN_LOCKED 없음"),
        ("PixelFormat.TRANSLUCENT", "PixelFormat.TRANSLUCENT 없음"),
        ("mainHandler.postDelayed(urgentOverlayDismiss, OVERLAY_SHOW_MS);", "오버레이 10초 자동 제거 예약 없음"),
        ("private PendingIntent openAppIntent(String postId)", "오버레이 본문 탭 openAppIntent(postId) 없음"),
        ("PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP", "화면 깨우기 WakeLock 없음"),
        ("boolean webShowsSplashTopBar", "PIN 잠금 화면 WebView 상단 바 중복 방지 게이트 없음"),
        ("showUrgentOverlay(region, body, id)", "fireUrgentAlert 가 showUrgentOverlay 를 부르지 않음"),
        ("postHighNotification(NOTIF_ID_URGENT, CHANNEL_URGENT_V2,", "이중 보장 알림(rider_urgent_v2) 유지 안 됨"),
    ]:
        check(needle in _java, msg)
    _dest_i = _java.find("public void onDestroy()")
    _dest_j = _java.find("public IBinder onBind", _dest_i)
    check(_dest_i >= 0 and _dest_j > _dest_i and "hideUrgentOverlay();" in _java[_dest_i:_dest_j],
          "RiderMonitorService.onDestroy 에서 hideUrgentOverlay 호출 없음")
    for needle, msg in [
        ("public void canDrawOverlays(PluginCall call)", "RiderNativePlugin.canDrawOverlays 없음"),
        ("public void openOverlaySettings(PluginCall call)", "RiderNativePlugin.openOverlaySettings 없음"),
        ("Settings.ACTION_MANAGE_OVERLAY_PERMISSION", "openOverlaySettings ACTION_MANAGE_OVERLAY_PERMISSION 없음"),
        ('o.put("overlayGranted", canDrawOverlaysNow());', "getMonitorStatus overlayGranted 없음"),
    ]:
        check(needle in _plugin, msg)
    for needle, msg in [
        (".ad-bar.is-urgent,\nbody.ad-visible .ad-bar.is-urgent {", "www/styles.css .ad-bar.is-urgent 상단 고정 규칙 없음"),
        ("top: calc(env(safe-area-inset-top, 0px) + 10px);", "www/styles.css 긴급 바 top safe-area+10px 없음"),
        (".ad-bar.is-urgent.is-show {", "www/styles.css .ad-bar.is-urgent.is-show 없음"),
        ("body.ad-bar-visible.urgent-bar-visible .urgent-fab {\n  bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom, 0px) + 12px);\n}", "www/styles.css 긴급 바 표시 중 🚨 버튼 상향 이동 제거 규칙 없음"),
        ("id=\"overlayPermCard\"", "www/index.html #overlayPermCard 없음"),
        ("id=\"overlayPermBtn\"", "www/index.html #overlayPermBtn 없음"),
        ("상단 팝업 권한 켜기", "www/index.html 상단 팝업 권한 켜기 버튼 없음"),
        ("function updateOverlayPermUI()", "www/app.js updateOverlayPermUI 없음"),
        ("function refreshOverlayPermission()", "www/app.js refreshOverlayPermission 없음"),
        ("riderNativeCall('openOverlaySettings', {})", "www/app.js openOverlaySettings 호출 없음"),
        ("riderNativeCall('canDrawOverlays', {})", "www/app.js canDrawOverlays 호출 없음"),
        ("다른 앱 위 팝업: 켜짐 ✅", "www/app.js 팝업 권한 켜짐 문구 없음"),
        ("다른 앱 위 팝업: 꺼짐 (캐시워크·티맵 위 10초 표시용)", "www/app.js 팝업 권한 꺼짐 문구 없음"),
        ("refreshOverlayPermission();", "www/app.js 복귀 시 refreshOverlayPermission 호출 없음"),
        ("var URGENT_BAR_SHOW_MS = 10000;", "www/app.js 긴급 바 10초 상수 아님"),
    ]:
        check(needle in app_js_www or needle in app_html_www or needle in css_www, msg)
    check("bottom: calc(var(--tabbar-h) + var(--urgentbar-h) + 14px" not in css_www
          and "bottom: calc(var(--tabbar-h) + var(--ad-h) + 12px + var(--urgentbar-h) + 12px" not in css_www,
          "www/styles.css 🚨 버튼이 아직 긴급 바 높이만큼 위로 올라감")
    check(".ad-bar {\n  position: fixed;\n  left: 50%;\n  bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom, 0px));" in css_www,
          "www/styles.css 일반 하단 광고 바(.ad-bar) 하단 고정이 바뀜")

    # ── v2.25.7: 🔧 안드로이드 3버튼 내비게이션 바 겹침 해결 (targetSdk 36 Edge-to-Edge · MainActivity WindowInsets 패딩) ──
    for needle, msg in [
        ("findViewById(android.R.id.content)", "MainActivity 루트 콘텐츠 뷰(android.R.id.content) 조회 없음"),
        ("ViewCompat.setOnApplyWindowInsetsListener(root,", "MainActivity setOnApplyWindowInsetsListener 없음"),
        ("WindowInsetsCompat.Type.systemBars()", "WindowInsetsCompat.Type.systemBars() 없음"),
        ("WindowInsetsCompat.Type.displayCutout()", "WindowInsetsCompat.Type.displayCutout() 없음"),
        ("WindowInsetsCompat.Type.ime()", "WindowInsetsCompat.Type.ime() 없음"),
        ("v.setPadding(bars.left, bars.top, bars.right, bars.bottom);", "시스템 바 인셋 setPadding 없음"),
        ("return WindowInsetsCompat.CONSUMED;", "WindowInsetsCompat.CONSUMED 반환 없음 (이중 여백 방지)"),
        ("ViewCompat.requestApplyInsets(root);", "requestApplyInsets(root) 없음"),
        ("ctrl.setAppearanceLightStatusBars(true);", "상태바 어두운 아이콘(setAppearanceLightStatusBars) 없음"),
        ("ctrl.setAppearanceLightNavigationBars(true);", "내비게이션 바 어두운 아이콘(setAppearanceLightNavigationBars) 없음"),
        ('root.setBackgroundColor(Color.parseColor("#FFFFFF"));', "루트 배경 #FFFFFF 없음"),
        ("import android.graphics.Color;", "android.graphics.Color import 없음"),
        ("import androidx.core.graphics.Insets;", "androidx.core.graphics.Insets import 없음"),
        ("import androidx.core.view.ViewCompat;", "ViewCompat import 없음"),
        ("import androidx.core.view.WindowInsetsCompat;", "WindowInsetsCompat import 없음"),
        ("import androidx.core.view.WindowInsetsControllerCompat;", "WindowInsetsControllerCompat import 없음"),
    ]:
        check(needle in java, f"MainActivity.java(v2.25.7): {msg}")
    # 인셋 리스너는 super.onCreate(savedInstanceState) 뒤에 등록해야 한다
    _mi_super_i = java.find("super.onCreate(savedInstanceState);")
    _mi_insets_i = java.find("ViewCompat.setOnApplyWindowInsetsListener(root,")
    check(_mi_super_i >= 0 and _mi_insets_i > _mi_super_i, "MainActivity WindowInsets 리스너가 super.onCreate 뒤가 아님")
    # styles.xml · Manifest 에 fitsSystemWindows 중복 없음 (인셋 패딩 이중 적용 방지)
    _styles_xml = (RES / "values" / "styles.xml").read_text(encoding="utf-8")
    check("fitsSystemWindows" not in _styles_xml and "fitsSystemWindows" not in _manifest,
          "styles.xml/Manifest 에 fitsSystemWindows 가 들어감(인셋 패딩 이중 적용 위험)")
    # v2.25.7: .splash-panel 하단 여백 16px (14px → 16px)
    check("padding: 18px 20px calc(16px + env(safe-area-inset-bottom, 0px));" in css_www,
          "www/styles.css .splash-panel 하단 여백 16px 확인 실패")
    notes.append("v2.25.7: MainActivity WindowInsets 패딩(systemBars|displayCutout|ime) · CONSUMED · 밝은 배경 위 어두운 시스템 바 아이콘")
    # v2.25.7 추가: 비밀번호 잠금 화면(#splash) 상하좌우 흔들림·스크롤 완전 고정 (2026-12-26 10:39 사장님 제보)
    for needle, msg in [
        ("webView.setOverScrollMode(View.OVER_SCROLL_NEVER);", "MainActivity setOverScrollMode(OVER_SCROLL_NEVER) 없음"),
        ("webView.setHorizontalScrollBarEnabled(false);", "MainActivity setHorizontalScrollBarEnabled(false) 없음"),
    ]:
        check(needle in java, f"MainActivity.java(v2.25.7): {msg}")
    check(".setSupportZoom(" not in java, "MainActivity 에 setSupportZoom(...) 호출이 들어감(지도 핀치 확대 영향 위험)")
    _sp_i = css_www.find(".splash {\n  position: fixed;")
    _sp_block = css_www[_sp_i:css_www.find("}", _sp_i) + 1] if _sp_i >= 0 else ""
    check(_sp_i >= 0 and all(k in _sp_block for k in ("position: fixed;", "inset: 0;", "width: 100%;", "height: 100%;",
                                                      "overflow: hidden;", "overscroll-behavior: none;", "touch-action: none;")),
          "www/styles.css .splash 고정 규칙(width/height/overflow:hidden/overscroll-behavior:none/touch-action:none) 누락")
    for needle, msg in [
        (".splash-panel, .splash-keypad, .splash-key, .splash-hero { touch-action: manipulation; }", "www/styles.css 잠금 화면 자식 touch-action: manipulation 없음"),
        ("body.is-splash-open { overflow: hidden; overscroll-behavior: none; touch-action: none; }", "www/styles.css body.is-splash-open 없음"),
        ("overflow-x: clip;", "www/styles.css html,body overflow-x: clip 없음"),
        ("overscroll-behavior-x: none;", "www/styles.css html,body overscroll-behavior-x: none 없음"),
        (".splash { overflow: hidden; }", "www/styles.css 큰 글씨 섹션 .splash overflow: hidden 없음"),
    ]:
        check(needle in css_www, msg)
    check(".splash { overflow-y: auto; }" not in css_www, "www/styles.css 에 .splash { overflow-y: auto; } 가 남아 있음(잠금 화면 스크롤)")
    check("document.body.classList.toggle('is-splash-open', !!covered);" in app_js_www,
          "www/app.js setAppCovered → body.is-splash-open 토글 없음")
    notes.append("v2.25.7: 비밀번호 화면 고정 — .splash overflow:hidden·overscroll-behavior:none·touch-action:none · body.is-splash-open · WebView OVER_SCROLL_NEVER")

    # ── v2.25.7: 🚨 긴급음성 5초 · 🗺️ 오늘 동선 0m 누락 방지 · 💌 초대 카톡공유(ACTION_SEND) ──
    for needle, msg in [
        ("var URGENT_SILENCE_MS = 5000;", "www/app.js URGENT_SILENCE_MS = 5000 아님"),
        ("var URGENT_SILENCE_SHORT_MS = 5500;", "www/app.js URGENT_SILENCE_SHORT_MS = 5500 아님"),
        ("var URGENT_MAX_LISTEN_MS = 25000;", "www/app.js URGENT_MAX_LISTEN_MS = 25000 아님"),
        ("var URGENT_MAX_LISTEN_EXTENDED_MS = 35000;", "www/app.js URGENT_MAX_LISTEN_EXTENDED_MS = 35000 아님"),
        ("var URGENT_LISTEN_TOTAL_MAX_MS = 45000;", "www/app.js URGENT_LISTEN_TOTAL_MAX_MS = 45000 아님"),
        ("var URGENT_CONFIRM_LISTEN_MS = 6500;", "www/app.js URGENT_CONFIRM_LISTEN_MS = 6500 유지 안 됨"),
        ("this.silenceMs = 2200;", "www/app.js RiderNativeSpeechRecognition 기본 silenceMs 2200 없음"),
        ("rec.silenceMs = URGENT_SILENCE_MS;", "www/app.js 긴급 말하기 rec.silenceMs = URGENT_SILENCE_MS 없음"),
        ("rec.silenceMs = 2200;", "www/app.js 확인 듣기 rec.silenceMs = 2200 없음"),
        ("'듣는 중… (5초 조용하면 자동 완료)'", "www/app.js 5초 침묵 안내 문구 없음"),
        ("function trackNativeStatusText(st)", "www/app.js trackNativeStatusText 없음"),
        ("'⚠️ 정확한 위치가 꺼져 있어 동선이 안 쌓여요 — 설정에서 정확한 위치를 켜 주세요'", "coarse_only 안내 문구 없음"),
        ("riderNativeCall('drainTrackPoints', { clear: false })", "www/app.js drainTrackPoints clear:false 없음"),
        ("riderNativeCall('ackTrackPoints', { maxT: maxT })", "www/app.js ackTrackPoints 호출 없음"),
        ("push.nativeReviveTried", "www/app.js 포그라운드 1회 자동 재기동 가드 없음"),
        ("15m 이상 움직이거나 30초마다 자동 기록해요.", "www/app.js #trackBgNote 조건 한 줄 없음"),
        ("function shareInviteWeb(data)", "www/app.js shareInviteWeb 없음"),
        ("riderNativeCall('shareText', { title: INVITE_TITLE, text: data.text })", "www/app.js shareText 호출 없음"),
    ]:
        check(needle in app_js_www, msg)
    for needle, msg in [
        ("int silenceMs = Math.max(800, Math.min(8000, silence == null ? 2200 : silence));", "RiderNativePlugin silenceMs 상한 8000 아님"),
        ("silenceMs >= 4000 ? 3000L : 1000L", "RiderNativePlugin EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS 분기 없음"),
        ("(long) Math.max(3000, silenceMs + 1200)", "RiderNativePlugin COMPLETE_SILENCE +1200 없음"),
        ("public void shareText(final PluginCall call)", "RiderNativePlugin shareText 없음"),
        ("Intent.ACTION_SEND", "RiderNativePlugin ACTION_SEND 없음"),
        ("Intent.createChooser(send,", "RiderNativePlugin createChooser 없음"),
        ('o.put("prefRunning"', "RiderNativePlugin prefRunning 없음"),
        ('o.put("hasFineLocationPermission"', "RiderNativePlugin hasFineLocationPermission 없음"),
        ('o.put("locationRegistered"', "RiderNativePlugin locationRegistered 없음"),
        ('o.put("locationIssue"', "RiderNativePlugin locationIssue 없음"),
        ('o.put("pendingTrackCount"', "RiderNativePlugin pendingTrackCount 없음"),
        ('o.put("lastLocationAt"', "RiderNativePlugin lastLocationAt 없음"),
        ('o.put("lastLocationAcc"', "RiderNativePlugin lastLocationAcc 없음"),
        ('o.put("lastTrackSavedAt"', "RiderNativePlugin lastTrackSavedAt 없음"),
        ("RiderMonitorService.peekTrackPointsJson(prefs())", "RiderNativePlugin peekTrackPointsJson 호출 없음"),
        ("public void ackTrackPoints(PluginCall call)", "RiderNativePlugin ackTrackPoints 없음"),
        ("RiderMonitorService.ackTrackPointsUpTo(prefs(), maxT)", "RiderNativePlugin ackTrackPointsUpTo 호출 없음"),
    ]:
        check(needle in _plugin, msg)
    for needle, msg in [
        ("public static boolean isServiceRunning() { return serviceRunning; }", "RiderMonitorService isServiceRunning 없음"),
        ("public static boolean isLocationRegistered() { return locationRegistered; }", "RiderMonitorService isLocationRegistered 없음"),
        ("private boolean hasFineLocationPermission()", "RiderMonitorService hasFineLocationPermission 없음"),
        ('KEY_LAST_LOCATION_AT = "last_location_at"', "RiderMonitorService KEY_LAST_LOCATION_AT 없음"),
        ('KEY_LAST_LOCATION_ACC = "last_location_acc"', "RiderMonitorService KEY_LAST_LOCATION_ACC 없음"),
        ('KEY_LAST_TRACK_SAVED_AT = "last_track_saved_at"', "RiderMonitorService KEY_LAST_TRACK_SAVED_AT 없음"),
        ("public static String peekTrackPointsJson(SharedPreferences p)", "RiderMonitorService peekTrackPointsJson 없음"),
        ("public static int ackTrackPointsUpTo(SharedPreferences p, long maxTimestamp)", "RiderMonitorService ackTrackPointsUpTo 없음"),
        ("public static int pendingTrackPointCount(SharedPreferences p)", "RiderMonitorService pendingTrackPointCount 없음"),
        ('putString(KEY_START_FAILED_REASON, "coarse_only")', "RiderMonitorService coarse_only 기록 없음"),
    ]:
        check(needle in _java, msg)
    check("serviceRunning = true;" in _java and "serviceRunning = false;" in _java,
          "RiderMonitorService serviceRunning 생명주기 설정 없음")
    check("if (rear) startLocationUpdates();" not in _java and "if (!prefs.getBoolean(KEY_REAR_ENABLED, true)) return;" not in _java,
          "RiderMonitorService 가 rearEnabled 로 위치 추적을 막고 있음(동선 0m 원인)")
    _ts_i = app_js_www.find("function updateTrackRecordingUI()")
    _ts_j = app_js_www.find("function trackTodayPoints()", _ts_i)
    _ts_block = app_js_www[_ts_i:_ts_j] if 0 <= _ts_i < _ts_j else ""
    check("trackNativeStatusText(push.nativeStatus)" in _ts_block and "15m 이상 움직이거나 30초마다 자동 기록해요." in _ts_block,
          "www/app.js #trackStatusLine / #trackBgNote 분리 안 됨")
    check("화면이 꺼져 있어도 오늘 동선이 자동으로 기록돼요 — 배달 중 감시" not in _ts_block,
          "www/app.js 중복 문구가 아직 남아 있음")
    check(".track-sheet .track-date { margin: 2px 0 8px; font-weight: 700; }" in css_www
          and ".sheet.track-sheet { padding-left: 12px; padding-right: 12px; padding-top: 20px; }" in css_www,
          "www/styles.css 오늘 동선 시트 위쪽 여백 재조정 없음")
    notes.append("v2.25.7: 긴급음성 5초(URGENT_SILENCE_MS 5000 · rec.silenceMs 5000 · 확인 2200) · 동선 0m 누락 방지(isServiceRunning·clear:false+ackTrackPoints·상태 한 줄) · shareText(ACTION_SEND) · /get?v=2257")

    # ── v2.25.7: 🎧 헬멧 블루투스 마이크(SCO) 자동 라우팅 · 거리·잡음 보강 ──
    for needle, msg in [
        ("AudioManager.GET_DEVICES_INPUTS", "RiderNativePlugin GET_DEVICES_INPUTS 없음"),
        ("AudioDeviceInfo.TYPE_BLUETOOTH_SCO", "RiderNativePlugin TYPE_BLUETOOTH_SCO 감지 없음"),
        ("am.isBluetoothScoAvailableOffCall()", "RiderNativePlugin isBluetoothScoAvailableOffCall 확인 없음"),
        ("am.setMode(AudioManager.MODE_IN_COMMUNICATION)", "RiderNativePlugin MODE_IN_COMMUNICATION 없음"),
        ("am.startBluetoothSco();", "RiderNativePlugin startBluetoothSco 없음"),
        ("am.setBluetoothScoOn(true);", "RiderNativePlugin setBluetoothScoOn(true) 없음"),
        ("am.stopBluetoothSco();", "RiderNativePlugin stopBluetoothSco 없음"),
        ("am.setBluetoothScoOn(false);", "RiderNativePlugin setBluetoothScoOn(false) 없음"),
        ("am.setMode(prevMode);", "RiderNativePlugin 원래 오디오 모드 복원 없음"),
        ("AudioManager.ACTION_SCO_AUDIO_STATE_UPDATED", "RiderNativePlugin SCO 상태 브로드캐스트 없음"),
        ("AudioManager.SCO_AUDIO_STATE_CONNECTED", "RiderNativePlugin SCO_AUDIO_STATE_CONNECTED 없음"),
        ("SCO_CONNECT_TIMEOUT_MS = 1400L", "SCO 연결 대기 상한 1400ms 아님"),
        ("SCO_KEEP_WARM_MS = 900L", "SCO warm 유지 900ms 아님"),
        ("scheduleBluetoothScoRelease();", "cleanupSpeech SCO warm 해제 예약 없음"),
        ("if (btScoRequested && btScoConnected)", "이어 듣기 재시작 SCO 재사용 없음"),
        ("protected void handleOnDestroy()", "handleOnDestroy SCO 정리 없음"),
        ("am.setParameters(k + \"=\" + v);", "플랫폼 잡음 제거 힌트 setParameters 없음"),
        ("\"noise_suppression\", \"call_noise_suppression\", \"speech_processing\"", "noise_suppression 힌트 키 없음"),
        ("silenceMs >= 4000 ? 3000L : 1000L", "긴급 최소 발화 길이 3000ms 아님"),
        ('d.put("bluetooth", btRouteActive);', "speechState bluetooth 플래그 없음"),
        ('r.put("bluetooth", bluetooth);', "startSpeech 응답 bluetooth 플래그 없음"),
    ]:
        check(needle in _plugin, msg)
    check("setBluetoothMic" not in _plugin and "setBluetoothMic" not in app_js_www,
          "설정 스위치(setBluetoothMic)가 생김(사장님 지시 위반 — 스위치 없이 자동)")
    check("toggleBluetoothMic" not in app_html_www and "bluetoothMicToggle" not in app_html_www,
          "설정 화면 블루투스 마이크 스위치 UI 가 생김(금지)")
    check("import android.bluetooth" not in _plugin and ".setCommunicationDevice(" not in _plugin
          and ".startVoiceRecognition(" not in _plugin,
          "RiderNativePlugin 이 BLUETOOTH_CONNECT/setCommunicationDevice/BluetoothHeadset 를 씀(금지)")
    check("android.permission.BLUETOOTH" not in _manifest and "android.permission.MODIFY_AUDIO_SETTINGS" in _manifest,
          "AndroidManifest BLUETOOTH 권한 추가됨 / MODIFY_AUDIO_SETTINGS 없음")
    for needle, msg in [
        ("this.bluetooth = false;", "RiderNativeSpeechRecognition.bluetooth 초기화 없음"),
        ("if (res && res.bluetooth) self.bluetooth = true;", "startSpeech 응답 bluetooth 반영 없음"),
        ("this.bluetooth = !!(d && d.bluetooth);", "speechState ready bluetooth 반영 없음"),
        ("var URGENT_LISTEN_BT_STATUS = '🎧 헬멧 마이크로 듣는 중… 바로 말씀하세요';", "URGENT_LISTEN_BT_STATUS 없음"),
        ("var URGENT_LISTEN_BT_CAPTURE_STATUS = '🎧 헬멧 마이크로 듣는 중… (5초 조용하면 자동 완료)';", "URGENT_LISTEN_BT_CAPTURE_STATUS 없음"),
        ("var URGENT_LISTEN_BT_CONTINUE_STATUS = '🎧 헬멧 마이크로 이어서 듣는 중… 계속 말씀하시면 더 받아요 (5초 조용하면 자동 완료)';", "URGENT_LISTEN_BT_CONTINUE_STATUS 없음"),
        ("function urgentBtHintSet(on)", "urgentBtHintSet 없음"),
        ("urgentBtHintSet(urgent.bluetoothMic);", "urgentBtHintSet 호출 없음"),
        ("setListenHint((rec.bluetooth ? '🎧 헬멧 마이크로 ' : '') + '듣는 중… 말을 마치면 자동으로 찾아드려요');", "주소 찾기 헬멧 마이크 문구 없음"),
    ]:
        check(needle in app_js_www, msg)
    check('id="urgentBtHint"' in app_html_www and '🎧 헬멧 마이크로 듣고 있어요. 안 들리면 블루투스 연결을 확인해 주세요.' in app_html_www
          and app_html_www.index('id="urgentListenStage"') < app_html_www.index('id="urgentBtHint"'),
          "index.html #urgentBtHint 힌트 없음/순서")
    check(".urgent-bt-hint {" in css_www, "styles.css .urgent-bt-hint 없음")
    check("if (isFinite(conf) && conf > 0) score += Math.min(1, conf) * 8;" in extras_js_www
          and "if (hasCue && hasWord) score += 2;" in extras_js_www
          and "if (hanUrg >= 4) score += 1;" in extras_js_www,
          "extras.js v2.25.7 후보 선택 가산 없음")
    notes.append("v2.25.7: 🎧 헬멧 블루투스 마이크 SCO 자동 라우팅(설정 스위치 없음 · TYPE_BLUETOOTH_SCO · MODE_IN_COMMUNICATION · 1400ms 대기 · 900ms warm · stopBluetoothSco·모드 복원) · 거리·잡음 보강(noise_suppression 힌트 · 긴급 최소 3000ms · confidence 가중 8) · 🎧 상태 문구/#urgentBtHint")

    # ── v2.25.7: 🗺️ 오늘 동선 지도 드래그 패닝 방향 수정 (2026-12-26 22:45 사장님 통화 제보) ──
    check("var nx = view.cx - (Number(dx) || 0), ny = view.cy - (Number(dy) || 0);" in app_js_www,
          "www/app.js panTrackBy 중심 이동이 손가락 민 방향(빼기)으로 바뀌지 않음")
    check("var nx = view.cx + (Number(dx) || 0)" not in app_js_www,
          "www/app.js panTrackBy 에 예전 반대 방향(+) 계산이 남아 있음")
    check("panTrackBy(midX - pinch.mx, midY - pinch.my);" in app_js_www and "panTrackBy(dx, dy);" in app_js_www,
          "www/app.js 한 손가락/핀치 중점 패닝 호출 유지 확인 실패")
    check("var wx = curView.cx + (ax - W / 2);" in app_js_www and "var wy = curView.cy + (ay - H / 2);" in app_js_www,
          "www/app.js applyTrackZoomAt 앵커 계산이 바뀜(줌 앵커는 그대로여야 함)")
    check('id="aiCallBtn"' in app_html_www and '🤖 AI 전화 하기' in app_html_www,
          "index.html 🤖 AI 전화 하기 버튼이 사라짐(사장님 '그냥 이대로 둬' 지시)")
    notes.append("v2.25.7: 🗺️ 오늘 동선 지도 드래그 패닝 방향 수정 — panTrackBy view.cx - dx / view.cy - dy(손가락 민 방향으로 지도가 따라옴) · 한 손가락·핀치 중점·PC 드래그 공통 · 앵커 줌·경계 클램프 유지")


    # ── v2.25.8: 🙋 동네 심부름 상단 팝업(긴급보다 조금 크게 · 한 상자에 전부) + 심부름 상세 보기 + 딥링크 ──
    _svc258 = (ROOT / "android/app/src/main/java/kr/ridervoice/app/RiderMonitorService.java").read_text(encoding="utf-8")
    _main258 = (ROOT / "android/app/src/main/java/kr/ridervoice/app/MainActivity.java").read_text(encoding="utf-8")
    _plg258 = (ROOT / "android/app/src/main/java/kr/ridervoice/app/RiderNativePlugin.java").read_text(encoding="utf-8")
    for needle, msg in [
        ("private static final long ERRAND_OVERLAY_SHOW_MS = 12_000L;", "RiderMonitorService ERRAND_OVERLAY_SHOW_MS 없음"),
        ('public static final String EXTRA_OPEN_ERRAND = "rv_open_errand";', "RiderMonitorService EXTRA_OPEN_ERRAND 없음"),
        ("private boolean showErrandOverlay(final JSONObject errand)", "RiderMonitorService showErrandOverlay 없음"),
        ("static String errandOverlayBadge(String vehicle)", "errandOverlayBadge 없음"),
        ("static String errandOverlayRoute(String pickup, String dropoff, String region)", "errandOverlayRoute 없음"),
        ("static String errandOverlayFee(int fee)", "errandOverlayFee 없음"),
        ("static String errandOverlayBody(String body)", "errandOverlayBody 없음"),
        ("static float errandOverlayRouteSp(int len)", "errandOverlayRouteSp 없음"),
        ("static float errandOverlayBodySp(int len)", "errandOverlayBodySp 없음"),
        ("private PendingIntent openErrandIntent(String errandId)", "openErrandIntent 없음"),
        ("mainHandler.post(() -> showErrandOverlay(overlayPayload));", "fireErrandAlert → showErrandOverlay 호출 없음"),
        ("#1D4ED8", "심부름 팝업 파랑(#1D4ED8) 없음"),
        ("#C2410C", "차량 심부름 팝업 주황(#C2410C) 없음"),
        ("tvRoute.setMaxLines(2);", "경로 최대 2줄 없음"),
        ("tvBody.setMaxLines(2);", "할 일 최대 2줄 없음"),
    ]:
        check(needle in _svc258, f"RiderMonitorService(v2.25.8): {msg}")
    _eo_i = _svc258.find("private boolean showErrandOverlay(")
    _eo_j = _svc258.find("private PendingIntent openErrandIntent(", _eo_i)
    _eo_src = _svc258[_eo_i:_eo_j] if 0 <= _eo_i < _eo_j else ""
    check(bool(_eo_src) and "hideUrgentOverlay();" in _eo_src and "ScrollView" not in _eo_src and "setHorizontallyScrolling(true)" not in _eo_src
          and "MARQUEE" not in _eo_src and "openErrandIntent(id).send()" in _eo_src
          and "mainHandler.postDelayed(urgentOverlayDismiss, ERRAND_OVERLAY_SHOW_MS);" in _eo_src,
          "showErrandOverlay: 공용 슬롯 교체·스크롤/마퀴 없음·탭 openErrandIntent·12초 자동 제거 확인 실패")
    check("private static volatile String pendingOpenErrand = null;" in _plg258
          and "public static void setPendingOpenErrand(String id)" in _plg258
          and "public void consumePendingOpen(PluginCall call)" in _plg258
          and 'r.put("errandId", id == null ? "" : id);' in _plg258,
          "RiderNativePlugin consumePendingOpen(심부름 딥링크 대기값) 없음")
    check("protected void onNewIntent(Intent intent)" in _main258 and "handleOpenErrandIntent(intent);" in _main258
          and "RiderNativePlugin.setPendingOpenErrand(id);" in _main258 and "window.__rvOpenErrand" in _main258
          and "getStringExtra(RiderMonitorService.EXTRA_OPEN_ERRAND)" in _main258,
          "MainActivity EXTRA_OPEN_ERRAND → 상세 직행 처리 없음")
    for needle, msg in [
        ('<section id="errandDetailPanel"', "index.html #errandDetailPanel 없음"),
        ('id="errandDetailBackBtn"', "index.html #errandDetailBackBtn 없음"),
        ('id="errandDetailBody"', "index.html #errandDetailBody 없음"),
        ('id="topNotifySub"', "index.html #topNotifySub 없음"),
    ]:
        check(needle in app_html_www, f"index.html(v2.25.8): {msg}")
    for needle, msg in [
        ("function errandStatusNodes(e)", "app.js errandStatusNodes 없음(카드·상세 공용 동작)"),
        ("function openErrandDetail(id)", "app.js openErrandDetail 없음"),
        ("function closeErrandDetail()", "app.js closeErrandDetail 없음"),
        ("function renderErrandDetail()", "app.js renderErrandDetail 없음"),
        ("function maybeOpenErrandDeepLink(rawId)", "app.js maybeOpenErrandDeepLink 없음"),
        ("function consumeNativeErrandOpen()", "app.js consumeNativeErrandOpen 없음"),
        ("window.__rvOpenErrand = function (id)", "app.js window.__rvOpenErrand 없음"),
        ("card.setAttribute('data-errand-card', e.id);", "app.js 카드 탭용 data-errand-card 없음"),
        ("el = findErrandAttrTarget(t, 'data-errand-card');", "app.js 카드 탭 → 상세 없음"),
        ("if (sheets[i][0] === 'errandSheet' && state.errandDetailId) { closeErrandDetail(); return 'closed'; }", "app.js 뒤로 가기 상세→목록 없음"),
        ("errandBody: String(top.body || '')", "app.js 웹 배너 할 일 한 줄 전달 없음"),
        ("sub.textContent = '📝 ' + String(opts.errandBody);", "app.js #topNotifySub 할 일 표시 없음"),
        ("settlePendingErrandDetail();   // v2.25.8: 딥링크로 기다리던 심부름이 들어왔으면 상세 화면으로", "app.js 조회 뒤 상세 전환 없음"),
        ("toast('심부름을 찾지 못했어요 — 목록을 보여드려요');", "app.js 딥링크 폴백 안내 없음"),
        ("flushPendingErrandOpen();", "app.js PIN 잠금 해제 뒤 딥링크 열기 없음"),
    ]:
        check(needle in app_js_www, f"www/app.js(v2.25.8): {msg}")
    check(".top-notify.is-errand .top-notify-sub:not([hidden]) { display: block; }" in css_www
          and ".top-notify.is-errand .top-notify-badge { font-size: 14px; min-height: 30px; }" in css_www
          and ".errand-detail-head {" in css_www,
          "styles.css(v2.25.8): 심부름 배너 확대·상세 화면 스타일 없음")
    notes.append("v2.25.8: 🙋 심부름 상단 팝업(공용 슬롯 · 12초 · 긴급보다 조금 크게 · 스크롤/마퀴 없음 · 파랑/주황) · 탭 → EXTRA_OPEN_ERRAND → 상세 직행 · #errandDetailPanel 상세 보기(카드와 같은 동작) · #topNotifySub 할 일 한 줄")


    # ── v2.25.9: 🚨 긴급 알림은 사장님 멘트만 + 다른 폰 화면 꺼짐·PIN 잠금 화면 TTS 수리 ──
    _svc259 = (ROOT / "android/app/src/main/java/kr/ridervoice/app/RiderMonitorService.java").read_text(encoding="utf-8")
    _sw259 = sw_js_www
    _rub_i = app_js_www.find("function renderUrgentBar(post)")
    _rub_j = app_js_www.find("function showUrgentBar(post)", _rub_i)
    _rub_259 = app_js_www[_rub_i:_rub_j] if 0 <= _rub_i < _rub_j else ""
    _pp259_i = app_js_www.find("function pushPostFromPayload(payload)")
    _pp259_j = app_js_www.find("function handleUrgentPushPayload", _pp259_i)
    _pp259 = app_js_www[_pp259_i:_pp259_j] if 0 <= _pp259_i < _pp259_j else ""
    _uas259_i = app_js_www.find("function urgentAlertSpeech(post)")
    _uas259_j = app_js_www.find("function markUrgentRead", _uas259_i)
    _uas259 = app_js_www[_uas259_i:_uas259_j] if 0 <= _uas259_i < _uas259_j else ""
    for needle, msg in [
        ("function urgentAlertSpeech(post) {\n    return cleanRepeatedPhrase(communitySpeechBody(post));\n  }", "app.js urgentAlertSpeech 가 본문만 반환하지 않음"),
        ("if (nativeServiceSpeaksUrgent()) return;", "app.js 이중 낭독 방지(nativeServiceSpeaksUrgent) 없음"),
        ("return !!(riderNativePlugin() && push.nativeOn && splashVisible());", "app.js nativeServiceSpeaksUrgent 조건 없음"),
        ("if (it.region && it.kind !== 'urgent') {", "app.js 알림함 긴급 항목 지역 줄 제외 없음"),
        ("function swSameUrgentRegion(postScope, viewerScope) {", "sw.js 지역 필터 함수가 바뀜"),
    ]:
        check(needle in app_js_www or needle in _sw259, f"v2.25.9: {msg}")
    check(bool(_uas259) and "긴급 알림!" not in _uas259 and "긴급 단속 알림!" not in _uas259
          and "에서 단속 중입니다." not in _uas259 and "지금 확인하세요." not in _uas259,
          "v2.25.9: app.js urgentAlertSpeech 에 자동 앞/뒤 문구가 남아 있음")
    check(bool(_rub_259) and "urgent-bar-place" not in _rub_259
          and "main.setAttribute('aria-label', mainBody + '. 눌러서 정보방에서 보기');" in _rub_259
          and "badge.textContent = '긴급 알림';" in _rub_259 and "body.textContent = mainBody;" in _rub_259,
          "v2.25.9: renderUrgentBar 가 장소 줄 없이 본문만 표시하지 않음")
    check(bool(_pp259) and "A.cleanLine(cleanUrgentAutoBody(payload.body || ''), COMMUNITY_MAX_BODY)" in _pp259
          and "payload.title" not in _pp259 and "긴급 알림이에요" not in _pp259 and "긴급 알림이 도착했어요" not in _pp259,
          "v2.25.9: pushPostFromPayload 자동 문구/예전 제목 사용이 남아 있음")
    check("var PUSH_TITLE = '긴급 알림';" in _sw259 and "p.title = PUSH_TITLE;" in _sw259
          and "var body = swCleanUrgentBody(p.body || '');" in _sw259
          and "if (!swSameUrgentRegion(pushScope, clientRegionScope)) return;" in _sw259,
          "v2.25.9: sw.js 푸시 제목/본문 통일 또는 지역 필터 확인 실패")
    _edge259 = (ROOT / ".." / "rider_voice_app" / "supabase" / "functions" / "send-urgent-push" / "index.ts")
    if _edge259.is_file():
        _et259 = _edge259.read_text(encoding="utf-8")
        check("title: '긴급 알림'," in _et259 and "body: text," in _et259
              and "scope: postScope," in _et259 and "region: place," in _et259
              and "rows = allRows.filter((row) => sameUrgentRegion(postScope, regionScopeOf(row && row.region)));" in _et259,
              "v2.25.9: send-urgent-push 로컬 소스(제목·본문·scope/region·지역 필터) 확인 실패")
    for needle, msg in [
        ('static String urgentNotificationTitle(String body) {\n        return "긴급 알림";\n    }', "urgentNotificationTitle 이 긴급 알림 고정이 아님"),
        ('static String urgentSpeechText(String region, String body) {\n        return urgentBodyText(body);\n    }', "urgentSpeechText 가 본문만 반환하지 않음"),
        ('String text = urgentBodyText(body);', "fireUrgentAlert 본문이 body 만 아님"),
        ("boolean withTts = !(appForeground && screenOnUnlocked && !splashOn);", "pollUrgentOnce withTts(PIN 잠금 화면 포함) 아님"),
        ('if (webFrontFresh && appForeground && screenOnUnlocked && !splashOn) { setUrgentResult("defer_web"); return; }', "pollUrgentOnce 조기 반환 조건이 바뀜"),
        ("tvPlace", "showUrgentOverlay 에 노란 [지역] tvPlace 가 남아 있음"),
    ]:
        if msg.startswith("showUrgentOverlay"):
            _ov259_i = _svc259.find("private boolean showUrgentOverlay(")
            _ov259_j = _svc259.find("private void hideUrgentOverlay()", _ov259_i)
            _ov259 = _svc259[_ov259_i:_ov259_j] if 0 <= _ov259_i < _ov259_j else ""
            check(bool(_ov259) and "tvPlace" not in _ov259 and "tvBody.addView" not in _ov259
                  and "mid.addView(tvBody);" in _ov259 and "tvBody.setMaxLines(3);" in _ov259,
                  f"v2.25.9: {msg}")
        else:
            check(needle in _svc259, f"v2.25.9: {msg}")
    for needle, msg in [
        ("private static final long URGENT_TTS_WAKE_MS = 20_000L;", "긴급 TTS PARTIAL_WAKE_LOCK 최대 20초 상수 없음"),
        ('private static final String URGENT_TTS_WAKE_TAG = "rider_voice:urgent_tts";', "긴급 TTS 잠금 태그 없음"),
        ("PowerManager.PARTIAL_WAKE_LOCK, URGENT_TTS_WAKE_TAG", "PARTIAL_WAKE_LOCK 생성 없음"),
        ("ttsWakeLock.acquire(URGENT_TTS_WAKE_MS);", "긴급 TTS 잠금 획득 없음"),
        ("if (urgent) acquireTtsWakeLock();", "speakNow 긴급일 때 잠금 획득 연결 없음"),
        ("releaseTtsWakeLock();   // v2.25.9: 완료/오류/중지 → 긴급 TTS 잠금 해제", "finishTts 잠금 해제 없음"),
        ("if (ttsWakeLock != null && ttsWakeLock.isHeld()) ttsWakeLock.release();", "잠금 해제 헬퍼 없음"),
        ("tts.setAudioAttributes(new AudioAttributes.Builder()", "tts.setAudioAttributes 없음"),
        (".setUsage(AudioAttributes.USAGE_ALARM)", "USAGE_ALARM 없음"),
        (".setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)", "CONTENT_TYPE_SPEECH 없음"),
        ("params.putInt(TextToSpeech.Engine.KEY_PARAM_STREAM, AudioManager.STREAM_ALARM);", "KEY_PARAM_STREAM STREAM_ALARM 없음"),
        ("private static final long TTS_REINIT_COOLDOWN_MS = 30_000L;", "TTS 재초기화 쿨다운 없음"),
        ("private static final int TTS_REINIT_MAX_STREAK = 3;", "TTS 재초기화 연속 상한 없음"),
        ("private boolean reinitTtsIfAllowed(String state)", "reinitTtsIfAllowed 없음"),
        ("if (!ttsReady || ttsFailed || tts == null) {", "ttsReady=false/ttsFailed/tts=null 대기열 분기 없음"),
        ("int res = tts.speak(text, queueMode, params, utterId);", "tts.speak 반환값 확인 없음"),
        ("if (res == TextToSpeech.ERROR) {", "tts.speak ERROR 복구 없음"),
        ('if (urgent) setUrgentTtsState("ok");', "긴급 TTS 상태 ok 기록 없음"),
        ('public static final String KEY_LAST_URGENT_TTS_STATE = "last_urgent_tts_state";', "KEY_LAST_URGENT_TTS_STATE 없음"),
        ("if (gen != ttsGen) return;   // v2.25.9: 옛 엔진 콜백 무시", "TTS 세대 번호 가드 없음"),
        (".setTicker((text == null || text.trim().isEmpty()) ? title : text.trim())", "ticker 멘트만 표시 아님"),
        ("if (!sameUrgentRegion(scope, viewerScope)) continue;", "서비스 지역 필터가 바뀜"),
    ]:
        check(needle in _svc259, f"RiderMonitorService(v2.25.9): {msg}")
    check('긴급 단속 알림! ○○에서 단속 중입니다. 지금 확인하세요.' not in app_html_www
          and '긴급 알림! [본문]. 지금 확인하세요.' not in app_html_www
          and '말씀하신 내용만 그대로 큰 소리로 읽어 주고' in app_html_www
          and '화면 맨 위 상단에 빨간 긴급 바에 말씀하신 내용만 큼직하게 떠요.' in app_html_www,
          "v2.25.9: index.html 설명서 옛 긴급 문구가 남아 있음")
    check('id="aiCallBtn"' in app_html_www and '🤖 AI 전화 하기' in app_html_www
          and "CALL_PHONE" not in (ROOT / "android/app/src/main/AndroidManifest.xml").read_text(encoding="utf-8")
          and 'id="toggleUrgentSound"' in app_html_www and 'id="urgentTtsSwitch"' not in app_html_www,
          "v2.25.9: 금지 사항(AI 전화 버튼·CALL_PHONE·새 스위치 없음) 위반")
    notes.append("v2.25.9: 🚨 긴급 알림은 사장님 멘트만(앱·sw·서버·서비스 전부 자동 문구 제거 · 제목 '🚨 라이더 보이스') · sameUrgentRegion 유지 · 긴급 TTS PARTIAL_WAKE_LOCK(rider_voice:urgent_tts · 20초) · USAGE_ALARM+CONTENT_TYPE_SPEECH · KEY_PARAM_STREAM STREAM_ALARM · 끊긴 TTS 1회 재초기화(30초 쿨다운) · PIN 잠금 화면 withTts · 이중 낭독 방지(nativeServiceSpeaksUrgent)")

    # ── v2.25.14: 🔄 APK 새 버전 배지 헛뜸 수정 (isApkUpdateMode 가드 + controllerchange 정리) ──
    _sub_i = app_js_www.find("function showUpdateBadge(show)")
    _sub_j = app_js_www.find("async function applyAppUpdate()", _sub_i)
    _upd210 = app_js_www[_sub_i:_sub_j] if 0 <= _sub_i < _sub_j else ""
    _sw210_i = app_js_www.find("function queueUpdateVoice(version)")
    _sw210_j = app_js_www.find("function updateAppStatus(msg)", _sw210_i)
    _voice210 = app_js_www[_sw210_i:_sw210_j] if 0 <= _sw210_i < _sw210_j else ""
    _reg210_i = app_js_www.find("var registerSW = function () {")
    _reg210_j = app_js_www.find("// v2.17.32: 하단 탭 바·긴급 바 높이 동기화", _reg210_i)
    _reg210 = app_js_www[_reg210_i:_reg210_j] if 0 <= _reg210_i < _reg210_j else ""
    for needle, msg in [
        ("if (isApkUpdateMode()) { if (el) el.hidden = true; return; }", "showUpdateBadge APK 가드 없음"),
        ("updateAppStatus(APK_UPDATE_NOTE);   // 설정 상태 문구는 APK 안내 그대로 유지", "markUpdateReady APK 상태 문구 유지 없음"),
        ("try { worker.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}", "markUpdateReady APK 조용한 SKIP_WAITING 없음"),
        ("if (isApkUpdateMode()) {\n                // v2.25.10: APK 는 배지·음성 안내 없이 새 워커만 조용히 활성화", "watchServiceWorkerUpdates APK 분기 없음"),
        ("try { if (typeof nw.postMessage === 'function') nw.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}", "watchServiceWorkerUpdates APK 조용한 SKIP_WAITING 없음"),
        ("// v2.25.10: APK 에서는 서비스워커 새 버전 음성 안내('새 버전이 있어요…')를 절대 재생하지 않는다\n    if (isApkUpdateMode()) { updateVoice.pending = false; clearUpdateVoiceRetry(); updateVoice.tries = 0; return false; }", "queueUpdateVoice APK 가드 없음"),
        ("// v2.25.10: APK 는 SW 새 버전 음성 안내 대상이 아니다 — 대기·재시도만 정리하고 끝\n    if (isApkUpdateMode()) { updateVoice.pending = false; clearUpdateVoiceRetry(); updateVoice.tries = 0; return false; }", "flushUpdateVoicePending APK 가드 없음"),
        ("if (isApkUpdateMode()) { updateVoice.pending = false; clearUpdateVoiceRetry(); updateVoice.tries = 0; return; }   // v2.25.10: APK 에서는 버전 묻기·음성 안내 없음", "noteUpdateReadyVersion APK 가드 없음"),
    ]:
        check(needle in _upd210 or needle in _voice210, f"v2.25.14: {msg}")
    _mr210_i = _upd210.find("function markUpdateReady(worker)")
    _mr210_j = _upd210.find("function watchServiceWorkerUpdates(reg)", _mr210_i)
    _mr210 = _upd210[_mr210_i:_mr210_j] if 0 <= _mr210_i < _mr210_j else ""
    check("if (isApkUpdateMode()) {\n      updateState.waiting = false;\n      showUpdateBadge(false);" in _mr210
          and "noteUpdateReadyVersion(worker);" in _mr210[_mr210.find("updateState.waiting = true;"):],
          "v2.25.14: markUpdateReady APK 분기/웹 분기 확인 실패")
    check("var swControllerChangeBound = false;" in app_js_www
          and "if (!swControllerChangeBound && typeof navigator.serviceWorker.addEventListener === 'function') {" in _reg210
          and "navigator.serviceWorker.addEventListener('controllerchange', function () {\n                updateState.waiting = false;\n                showUpdateBadge(false);\n              });" in _reg210,
          "v2.25.14: controllerchange 리스너(중복 방지 · waiting=false · showUpdateBadge(false)) 없음")
    check("function applyAppUpdate()" in app_js_www and "var UPDATE_VOICE_MSG = '새 버전이 있어요. 화면 위 업데이트 버튼을 누르면 바로 새 버전으로 바뀌어요.';" in app_js_www
          and "if (isApkUpdateMode()) { openApkUpdatePage(); return; }\n    applyAppUpdate();" in app_js_www
          and "updateAppStatus('새 버전이 준비됐어요 — 업데이트 버튼을 누르면 바로 새 버전으로 바뀌어요.');" in _mr210,
          "v2.25.14: 웹/PWA 업데이트 동작(applyAppUpdate·onAppUpdateClick·UPDATE_VOICE_MSG)이 바뀜")
    check('id="aiCallBtn"' in app_html_www and '🤖 AI 전화 하기' in app_html_www
          and "CALL_PHONE" not in (ROOT / "android/app/src/main/AndroidManifest.xml").read_text(encoding="utf-8")
          and 'id="toggleUrgentSound"' in app_html_www and 'id="urgentTtsSwitch"' not in app_html_www,
          "v2.25.14: 금지 사항(AI 전화 버튼·CALL_PHONE·새 스위치 없음) 위반")
    notes.append("v2.25.10: 🔄 APK 새 버전 배지 헛뜸 수정 — showUpdateBadge/markUpdateReady/watchServiceWorkerUpdates/queueUpdateVoice/flushUpdateVoicePending/noteUpdateReadyVersion 에 isApkUpdateMode 가드 · APK 는 #updateBadge 절대 안 띄우고 SKIP_WAITING 만 조용히 전송 · #appUpdateStatus=APK_UPDATE_NOTE 유지 · registerSW controllerchange(중복 방지 swControllerChangeBound) → waiting=false · showUpdateBadge(false) · 웹/PWA 업데이트 그대로")

    # ── v2.25.14: 🎨 큰 글씨 버튼 줄바꿈·배지 정리 (styles.css 만 수정 · 사장님 사진 제보 2026-12-27 14:16~14:23) ──
    _u211_i = css_www.find("\n.urgent-toggle {\n")
    _u211_j = css_www.find("\n.urgent-toggle.is-on {", _u211_i)
    _ut211 = css_www[_u211_i:_u211_j] if 0 <= _u211_i < _u211_j else ""
    _s211_i = css_www.find("\n.urgent-toggle-state {\n")
    _s211_j = css_www.find("\n.urgent-toggle.is-on .urgent-toggle-state {", _s211_i)
    _us211 = css_www[_s211_i:_s211_j] if 0 <= _s211_i < _s211_j else ""
    _tb211_i = css_www.find("\n.topbar {\n")
    _tb211_j = css_www.find("\n.brand { display: flex;", _tb211_i)
    _tb211 = css_www[_tb211_i:_tb211_j] if 0 <= _tb211_i < _tb211_j else ""
    _ib211_i = css_www.find("\n.inbox-badge {\n")
    _ib211_j = css_www.find("\n.inbox-badge[hidden]", _ib211_i)
    _ib211 = css_www[_ib211_i:_ib211_j] if 0 <= _ib211_i < _ib211_j else ""
    check(".urgent-toggle {" in _ut211 and all(k in _ut211 for k in (
              "max-width: 100%;", "box-sizing: border-box;", "flex-wrap: wrap;", "row-gap: 6px;", "overflow-wrap: break-word;")),
          "v2.25.14: www/styles.css .urgent-toggle 큰 글씨 줄바꿈(max-width 100% · flex-wrap · row-gap 6px) 없음")
    check(".urgent-toggle-state {" in _us211 and all(k in _us211 for k in (
              "flex: 0 1 auto;", "max-width: 100%;", "min-width: 46px;", "box-sizing: border-box;", "margin-left: auto;",
              "white-space: normal;", "word-break: keep-all;", "overflow-wrap: break-word;", "line-height: 1.25;",
              "border-radius: 16px;", "padding: 4px 10px;")),
          "v2.25.14: www/styles.css .urgent-toggle-state 큰 글씨 줄바꿈(max-width 100% · flex 0 1 auto · keep-all · box-sizing) 없음")
    check("padding-top: calc(14px + env(safe-area-inset-top, 0px));" in _tb211 and "overflow: visible;" in _tb211
          and "padding-top: calc(12px + env(safe-area-inset-top, 0px));" not in _tb211
          and ".topbar-actions { display: flex; align-items: center; gap: 8px; flex: 0 0 auto; padding-right: 2px; }" in css_www
          and all(k in _ib211 for k in ("top: -4px;", "right: -4px;", "z-index: 2;"))
          and "top: -7px;" not in css_www and "right: -6px;" not in css_www,
          "v2.25.14: www/styles.css .topbar padding-top 14px · overflow visible · .topbar-actions padding-right 2px · .inbox-badge top/right -4px · z-index 2 없음")
    check(".urgent-toggle { flex-wrap: wrap; row-gap: 6px; }" in css_www
          and ".push-toggle.is-on .urgent-toggle-state { background: rgba(0, 0, 0, 0.25); color: #ffffff; }" in css_www
          and ".inbox-badge[hidden] { display: none; }" in css_www,
          "v2.25.14: www/styles.css 큰 글씨 블록/푸시 토글/배지 숨김 유지 실패")
    check('id="pushToggleBtn" class="urgent-toggle push-toggle"' in app_html_www
          and 'id="communityUrgentToggle" class="urgent-toggle"' in app_html_www
          and "state: '켜짐 · 화면 꺼져도 긴급·후면 알림'" in app_js_www,
          "v2.25.14: www/index.html 토글 구조 또는 app.js 상태 문구가 바뀜")
    check('id="aiCallBtn"' in app_html_www and '🤖 AI 전화 하기' in app_html_www
          and "CALL_PHONE" not in (ROOT / "android/app/src/main/AndroidManifest.xml").read_text(encoding="utf-8")
          and 'id="toggleUrgentSound"' in app_html_www and 'id="urgentTtsSwitch"' not in app_html_www,
          "v2.25.14: 금지 사항(AI 전화 버튼·CALL_PHONE·새 스위치 없음) 위반")
    notes.append("v2.25.14: 🎨 큰 글씨 버튼 줄바꿈·배지 정리(styles.css 만 수정) — .urgent-toggle max-width 100%·box-sizing·flex-wrap·row-gap 6px·overflow-wrap break-word · .urgent-toggle-state flex 0 1 auto·max-width 100%·min-width 46px·box-sizing·margin-left auto·padding 4px 10px·border-radius 16px·line-height 1.25·white-space normal·word-break keep-all·overflow-wrap break-word · .topbar padding-top calc(14px + safe-area)·overflow visible · .topbar-actions padding-right 2px · .inbox-badge top -4px·right -4px·z-index 2")

    # ── v2.25.14: 🚨 앱을 안 열어도(뒤로 가기·홈·화면 꺼짐) 긴급 팝업 완전 수리 + 겉문구 '긴급 알림' 하나 ──
    _svc212 = (ANDROID / "app/src/main/java/kr/ridervoice/app/RiderMonitorService.java").read_text(encoding="utf-8")
    _act212 = (ANDROID / "app/src/main/java/kr/ridervoice/app/MainActivity.java").read_text(encoding="utf-8")
    _plg212 = (ANDROID / "app/src/main/java/kr/ridervoice/app/RiderNativePlugin.java").read_text(encoding="utf-8")
    _rcv212p = ANDROID / "app/src/main/java/kr/ridervoice/app/MonitorRestartReceiver.java"
    _rcv212 = _rcv212p.read_text(encoding="utf-8") if _rcv212p.is_file() else ""
    _man212 = manifest_path.read_text(encoding="utf-8")
    check(_rcv212p.is_file() and all(k in _rcv212 for k in (
              "ACTION_POLL_TICK", "ACTION_RESTART_MONITOR", "pokeUrgentPoll(context)", "KEY_MONITOR_USER_STOPPED",
              "isServiceRunning()", "ContextCompat.startForegroundService(context, svc)")),
          "v2.25.14: MonitorRestartReceiver.java(부팅·업데이트·재시작·알람 깨우기) 없음/누락")
    check('android:name="android.permission.RECEIVE_BOOT_COMPLETED"' in _man212
          and 'android:name=".MonitorRestartReceiver"' in _man212
          and 'android.intent.action.BOOT_COMPLETED' in _man212 and 'android.intent.action.MY_PACKAGE_REPLACED' in _man212
          and 'android:stopWithTask="false"' in _man212 and "CALL_PHONE" not in _man212,
          "v2.25.14: Manifest RECEIVE_BOOT_COMPLETED/MonitorRestartReceiver/stopWithTask=false 없음")
    check(all(k in _svc212 for k in (
              "public void onTaskRemoved(Intent rootIntent)", "scheduleRestartAlarm(1500L);",
              'POLL_WAKE_TAG = "rider_voice:monitor_poll";', "PowerManager.PARTIAL_WAKE_LOCK",
              "POLL_WAKE_MAX_MS = 12L * 60L * 60L * 1000L;",
              "am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);",
              "public static void pokeUrgentPoll(Context ctx)", "schedulePollAlarm(URGENT_POLL_INTERVAL_MS);",
              "Intent.ACTION_SCREEN_OFF.equals(a)", "Intent.ACTION_SCREEN_ON.equals(a)", "releasePollWakeLock();", "cancelPollAlarm();")),
          "v2.25.14: RiderMonitorService onTaskRemoved/화면 꺼짐 PARTIAL_WAKE_LOCK/알람 백업 깨우기 없음")
    check("static final long WEB_FRONT_FRESH_MS = 15000L;" in _svc212
          and "boolean webFrontFresh = (now - prefs.getLong(KEY_WEB_FRONT_AT, 0L)) < WEB_FRONT_FRESH_MS;" in _svc212
          and 'if (webFrontFresh && appForeground && screenOnUnlocked && !splashOn) { setUrgentResult("defer_web"); return; }' in _svc212
          and "public static void markWebForeground(Context ctx, boolean foreground)" in _svc212
          and "public static boolean isWebForegroundFresh(Context ctx)" in _svc212
          and "public static void touchWebForeground(Context ctx)" in _svc212,
          "v2.25.14: RiderMonitorService WebView 하트비트(web_front_at) 경합 차단 없음")
    check(all(k in _svc212 for k in ('setUrgentResult("not_running")', 'setUrgentResult("urgent_off")', 'setUrgentResult("no_config")',
                                     'setUrgentResult("http_fail")', 'setUrgentResult("parse_fail")', 'setUrgentResult("no_new")',
                                     'setUrgentResult("alerts_off")', 'setUrgentResult("fired")',
                                     'KEY_LAST_URGENT_RESULT = "last_urgent_result"', 'KEY_URGENT_POLL_COUNT = "urgent_poll_count"',
                                     'KEY_SERVICE_STARTED_AT = "service_started_at"', 'KEY_MONITOR_USER_STOPPED = "monitor_user_stopped"')),
          "v2.25.14: RiderMonitorService 폴링 결과 진단 코드(prefs) 없음")
    check('static String urgentNotificationTitle(String body) {\n        return "긴급 알림";\n    }' in _svc212
          and 'new NotificationChannel(CHANNEL_URGENT, "긴급 알림", NotificationManager.IMPORTANCE_HIGH)' in _svc212
          and 'new NotificationChannel(CHANNEL_URGENT_V2, "긴급 알림", NotificationManager.IMPORTANCE_HIGH)' in _svc212
          and 'badge.setText("긴급 알림");' in _svc212 and 'return "🚨 라이더 보이스";' not in _svc212,
          "v2.25.14: 긴급 알림 제목/채널/오버레이 배지가 '긴급 알림' 하나로 고정되지 않음")
    check("static String urgentBodyText(String body)" in _svc212 and 'String text = urgentBodyText(body);' in _svc212
          and 'static String urgentSpeechText(String region, String body) {\n        return urgentBodyText(body);\n    }' in _svc212,
          "v2.25.14: 긴급 본문 정리(urgentBodyText) 없음")
    check("RiderMonitorService.markWebForeground(this, true);" in _act212
          and _act212.count("RiderMonitorService.markWebForeground(this, false);") >= 2
          and _act212.count("notifyWebAppState(false);") >= 2 and "public void onStop()" in _act212
          and "window.__rvNativeAppState" in _act212,
          "v2.25.14: MainActivity onPause/onStop → appForeground=false · web_front_at=0 · __rvNativeAppState 알림 없음")
    check("!RiderMonitorService.isAppForeground() || !RiderMonitorService.isWebForegroundFresh(getContext())" in _plg212
          and "public void webFrontPing(PluginCall call)" in _plg212
          and 'o.put("monitorUserStopped"' in _plg212 and 'o.put("lastUrgentResult"' in _plg212
          and 'o.put("pollWakeLockHeld"' in _plg212 and 'o.put("webFrontAt"' in _plg212,
          "v2.25.14: RiderNativePlugin markUrgentSeen 가드/webFrontPing/진단 필드 없음")
    check("if (riderNativePlugin() && push.nativeForeground === false) return;" in app_js_www
          and "function rvNativeAppState(fg) {" in app_js_www and "window.__rvNativeAppState = rvNativeAppState;" in app_js_www
          and "riderNativeCall('webFrontPing', {}).catch(function () {});" in app_js_www
          and "var autoWanted = (st.prefRunning !== true && st.monitorUserStopped !== true && alertsOn()" in app_js_www
          and "if (!st.running && (reviveWanted || autoWanted) && !push.nativeReviveTried) {" in app_js_www
          and "var laid = String(st.lastUrgentAlertId || '');" in app_js_www
          and "badge.textContent = '긴급 알림';" in app_js_www and "badge.textContent = '🚨 긴급';" not in app_js_www
          and "function cleanUrgentAutoBody(text) {" in app_js_www
          and "A.cleanLine(cleanUrgentAutoBody(payload.body || ''), COMMUNITY_MAX_BODY)" in app_js_www,
          "v2.25.14: app.js 뒤로 가기 경합 차단/자동 감시/긴급 알림 배지/자동 문구 정리 없음")
    check("var PUSH_TITLE = '긴급 알림';" in sw_js_www and "function swCleanUrgentBody(text) {" in sw_js_www
          and "var body = swCleanUrgentBody(p.body || '');" in sw_js_www
          and "body: swCleanUrgentBody(String(data.body || '')).slice(0, 120)," in sw_js_www
          and "title: PUSH_TITLE," in sw_js_www and "var PUSH_TITLE = '🚨 라이더 보이스';" not in sw_js_www,
          "v2.25.14: sw.js PUSH_TITLE '긴급 알림'·swCleanUrgentBody 없음")
    _edge212p = ROOT / ".." / "rider_voice_app" / "supabase" / "functions" / "send-urgent-push" / "index.ts"
    if _edge212p.is_file():
        _et212 = _edge212p.read_text(encoding="utf-8")
        check("title: '긴급 알림'," in _et212 and "body: text," in _et212 and "🚨 라이더 보이스" not in _et212
              and "hasEnforcement" not in _et212,
              "v2.25.14: send-urgent-push 로컬 소스 제목 '긴급 알림' 아님")
    check('id="aiCallBtn"' in app_html_www and '🤖 AI 전화 하기' in app_html_www
          and 'id="toggleUrgentSound"' in app_html_www and 'id="urgentTtsSwitch"' not in app_html_www
          and ".urgent-toggle { flex-wrap: wrap; row-gap: 6px; }" in css_www,
          "v2.25.14: 금지 사항(금지된 스위치·AI 전화 버튼·큰글씨 CSS) 위반")
    notes.append("v2.25.14: 🚨 앱을 안 열어도 긴급 팝업 — behind WebView markUrgentSeen 가드 · webFrontPing 하트비트 · 자동 감시 시작 · 화면 꺼짐 PARTIAL_WAKE_LOCK(rider_voice:monitor_poll) · AlarmManager.setAndAllowWhileIdle 10초 백업 · onTaskRemoved/BOOT_COMPLETED/MY_PACKAGE_REPLACED 재시작 · last_urgent_result 진단 · 제목·채널·오버레이·배지 '긴급 알림' · swCleanUrgentBody/cleanUrgentAutoBody/urgentBodyText")

    # ── v2.25.14: 🔇 보낸 폰 자기 긴급 알림 재울림 차단 + 옛 '긴급 단속 알림' 문구 제거 ──
    _own_app = all(k in app_js_www for k in (
        "urgentOwn: 'rider_voice_urgent_own_v1'", "var URGENT_OWN_TTL_MS = 10 * 60 * 1000;",
        "function rememberOwnUrgentId(id) {", "function isOwnUrgentId(id, now) {", "function isOwnUrgentPayload(post) {",
        "if (isOwnUrgentId(id)) { markUrgentRead(id); continue; }",
        "if (isOwnUrgentPayload(post)) { if (post.id && post.id !== 'push') markUrgentRead(post.id); return post; }",
        "riderNativeCall('markOwnUrgentPost', { id: key })", "type: 'SET_OWN_URGENT'",
        "excludeEndpoint: String(push.ownEndpoint || '')", "notifySwOwnUrgent();"))
    check(_own_app, "v2.25.14: app.js 보낸 폰 자기 긴급 글 id 기억/스킵(인앱·웹푸시·SW·네이티브) 없음")
    check(_own_app
          and app_js_www.count("rememberOwnUrgentId(") >= 5
          and app_js_www.count("sendUrgentPushDirect(urgentPushRecordFromInsert(res, payload") == 2,
          "v2.25.14: 긴급 글 INSERT 뒤 row id 기억(2곳)·데모(2곳) 누락")
    check('긴급 단속 알림을 올렸어요' not in app_js_www
          and '긴급 알림을 올렸어요. 근처 기사님들께 큰 소리로 알려 드려요.' in app_js_www
          and 'aria-label="긴급 알림 듣기"' in app_html_www
          and 'aria-label="긴급 알림 올리기"' in app_html_www
          and 'aria-label="긴급 알림 말로 올리기"' in app_html_www,
          "v2.25.14: 긴급 표시면 옛 '긴급 단속 알림' 문구 남음")
    check("var clientOwnUrgentIds = [];" in sw_js_www and "function swIsOwnUrgentId(postId, ownIds) {" in sw_js_www
          and "function swReadOwnUrgentIds() {" in sw_js_www
          and "if (p.postId && swIsOwnUrgentId(p.postId, ownIds)) return;" in sw_js_www
          and "if (d && d.type === 'SET_OWN_URGENT') {" in sw_js_www
          and "var showPush = function (alertsOnNow, ownIds) {" in sw_js_www
          and "return swReadOwnUrgentIds().then(function (ownIds) { return showPush(alertsOnNow, ownIds); });" in sw_js_www,
          "v2.25.14: sw.js 내 긴급 글 id 스킵(SET_OWN_URGENT·swIsOwnUrgentId) 없음")
    check('KEY_OWN_URGENT_IDS = "own_urgent_ids"' in _svc212 and "OWN_URGENT_TTL_MS = 10L * 60L * 1000L;" in _svc212
          and "OWN_URGENT_MAX = 10;" in _svc212 and "private List<String> loadOwnUrgentIds(long now)" in _svc212
          and "if (ownIds.contains(id)) { addSeenId(seen, id); ownSkipped = true; continue; }" in _svc212
          and 'if (ownSkipped) { saveSeenUrgentIds(seen); setUrgentResult("own_post"); return; }' in _svc212,
          "v2.25.14: RiderMonitorService pollUrgentOnce 자기 글 id 스킵(own_post) 없음")
    check("public void markOwnUrgentPost(PluginCall call)" in _plg212
          and "RiderMonitorService.KEY_OWN_URGENT_IDS" in _plg212 and "RiderMonitorService.OWN_URGENT_TTL_MS" in _plg212,
          "v2.25.14: RiderNativePlugin.markOwnUrgentPost 없음")
    _cloudp = ROOT.parent / "rider_voice_app" / "cloud.js"
    _cloudsrc = _cloudp.read_text(encoding="utf-8") if _cloudp.is_file() else ""
    check("JSON.stringify({ postId: postId, record: record, scope: scope, excludeEndpoint: excludeEndpoint })" in _cloudsrc
          and "if (!/^https:\\/\\//i.test(excludeEndpoint) || excludeEndpoint.length < 20) excludeEndpoint = '';" in _cloudsrc,
          "v2.25.14: cloud.js excludeEndpoint 없음")
    if _edge212p.is_file():
        check("let excludeEndpoint = typeof body.excludeEndpoint === 'string' ? body.excludeEndpoint.trim() : '';" in _et212
              and "if (excludeEndpoint) rows = rows.filter((row) => row && row.endpoint !== excludeEndpoint);" in _et212
              and ".select('id,body,region,urgent,hidden,created_at,urgent_token')" in _et212
              and "title: '긴급 알림'," in _et212 and "body: text," in _et212,
              "v2.25.14: send-urgent-push excludeEndpoint/제목 '긴급 알림' 아님")
    notes.append("v2.25.14: 🔇 보낸 폰 자기 긴급 알림 재울림 차단 — own_urgent_ids(rider_voice_urgent_own_v1 10분·10건) · markOwnUrgentPost → pollUrgentOnce own_post 조용히 seen · handleUrgentPushPayload isOwnUrgentPayload 조용히 markUrgentRead · sw.js SET_OWN_URGENT/swIsOwnUrgentId · excludeEndpoint(내 크롬 웹푸시 구독 제외) · 긴급 표시면 '긴급 단속 알림' 0")

    # ── v2.25.14: 🙈 설정 탭 개발자용 '프록시 주소 (선택)' 카드 숨김 ──
    _jpc_html = app_html_www
    _jpc_tail = _jpc_html[_jpc_html.find('id="jusoProxyCard"'):] if 'id="jusoProxyCard"' in _jpc_html else ""
    _jpc_block = _jpc_tail[:_jpc_tail.find("</div>") + 6] if _jpc_tail else ""
    check('<div class="card" id="jusoProxyCard" hidden>' in _jpc_html,
          "v2.25.14: index.html #jusoProxyCard 카드가 hidden 으로 숨겨지지 않음")
    check('id="setProxy"' in _jpc_block and 'id="saveProxyBtn"' in _jpc_block,
          "v2.25.14: 숨긴 #jusoProxyCard 안에 #setProxy·#saveProxyBtn 이 유지되지 않음")
    check('<div class="card" id="jusoKeyCard" hidden>' in _jpc_html,
          "v2.25.14: #jusoKeyCard hidden 유지 실패")
    _jpc_cfg = (ROOT / "www" / "config.js").read_text(encoding="utf-8")
    check("jusoProxyUrl: 'https://weathered-sound-9975.psy851400.workers.dev'" in _jpc_cfg,
          "v2.25.14: config.js jusoProxyUrl 이 그대로가 아님")
    _sup_i2 = _jpc_html.find('id="supabaseCard"')
    _sup_tail2 = _jpc_html[_sup_i2:] if _sup_i2 >= 0 else ""
    _sup_end2 = _sup_tail2.find('id="saveSupaBtn"')
    _sup_block2 = _sup_tail2[:_sup_tail2.find("</div>", _sup_tail2.find("</div>", _sup_end2) + 6) + 6] if _sup_end2 >= 0 else ""
    check('<div class="card" id="supabaseCard" hidden>' in _jpc_html
          and _jpc_html.count('id="supabaseCard"') == 1
          and all(('id="%s"' % _i) in _sup_block2 for _i in ("supaStatusBadge", "setSupaUrl", "setSupaKey", "saveSupaBtn", "clearSupaBtn")),
          "v2.25.14: index.html #supabaseCard hidden 또는 내부 ID(#supaStatusBadge·#setSupaUrl·#setSupaKey·#saveSupaBtn·#clearSupaBtn) 누락")
    check("supabaseUrl: 'https://hxjsirdsegmjicsisanf.supabase.co'" in _jpc_cfg
          and "function saveSupabaseSetting() {" in app_js_www
          and "function clearSupabaseSetting() {" in app_js_www
          and "$('saveSupaBtn').addEventListener('click', saveSupabaseSetting);" in app_js_www,
          "v2.25.14: Supabase 연결 로직/설정 유지 실패")
    check('<div class="card admin-entry-card" id="adminEntryCard">' in _jpc_html
          and 'id="toggleAdSlot"' in _jpc_html and 'id="saveAdBtn"' in _jpc_html,
          "v2.25.14: 관리자·배너 광고 카드 유지 실패(숨김 금지)")
    check("function saveProxySetting() {" in app_js_www and "function jusoRoute() {" in app_js_www
          and "async function fetchJuso(keyword, route) {" in app_js_www
          and "cfg.jusoProxyUrl" in app_js_www
          and "$('setProxy').value = state.settings.proxyUrl || '';" in app_js_www
          and "$('saveProxyBtn').addEventListener('click', saveProxySetting);" in app_js_www,
          "v2.25.14: saveProxySetting/jusoRoute/fetchJuso 로직 또는 #setProxy·#saveProxyBtn 연결이 사라짐")
    check('id="aiCallBtn"' in app_html_www and '🤖 AI 전화 하기' in app_html_www
          and "adPhotoLink" not in app_js_www and "CALL_PHONE" not in (ANDROID / "app/src/main/AndroidManifest.xml").read_text(encoding="utf-8"),
          "v2.25.14: 금지 사항(AI 전화 버튼·광고 링크·CALL_PHONE) 위반")
    notes.append("v2.25.14: 🙈 설정 탭 개발자용 카드 숨김(#jusoProxyCard·#supabaseCard hidden · 내부 DOM·로직 유지) · 옛 웹앱 문구 정리(후면 거리 300m·크롬/PWA/브라우저 표기 제거)")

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
    check("compileSdkVersion = 36" in vars_gradle and "targetSdkVersion = 36" in vars_gradle, "compileSdk/targetSdk 36")
    # v2.20.0: versionCode 안전 계산(major*10000 + minor*100 + patch → 2.20.0 = 22000) · Google Play 상한(2100000000) 가드
    check("2100000000" in gradle_app and "major * 10000L + minor * 100L + patch" in gradle_app,
          "build.gradle versionCode 계산/상한 가드 없음")
    bs_check = (ROOT / "ci" / "build-apk.sh").read_text(encoding="utf-8")
    check("platforms;android-36" in bs_check and "build-tools;36.0.0" in bs_check,
          "ci/build-apk.sh API 36 SDK 설치 없음")
    check("assembleDebug" in bs_check and "rider-voice-debug.apk" in bs_check,
          "ci/build-apk.sh 무료 debug APK 빌드/업로드 유지 확인 실패")
    notes.append("Gradle 8.11.1 · AGP 8.7.2 · compileSdk/target 36 · minSdk 23 · wrapper.jar 미포함 · versionCode 22514")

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
