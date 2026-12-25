# 📱 라이더 보이스 안드로이드 APK 프로젝트 (`rider_voice_android`)

라이더 보이스 웹앱(`../rider_voice_app`, v2.19.0)을 **Capacitor 7 껍데기 + 커스텀 네이티브 플러그인(RiderNative)** 에 담아 **무료 APK**로 만드는 프로젝트입니다.
Play 스토어($25) 없이, GitHub의 **public 저장소 + GitHub Actions(무료)** 에서 APK를 빌드해 Release 링크로 폰에서 바로 받는 구조입니다.

> ⚠️ 이 폴더는 웹앱 원본(`rider_voice_app/`)과 별개다. 웹앱 수정은 `rider_voice_app/` 에서 하고(테스트 5종 통과) `scripts/copy_web.py` 로 `www/` 에 복사한다.
> ⚠️ 아직 GitHub에 올리지 않았고, 이 환경(node·java·Android SDK 없음)에서는 실제 빌드를 못 했다. "실기기 검증됨" 아님.

> **v2.19.0 (2026-12-25) — 🙋 동네 심부름 요청·알림 · 수락 후 티맵·전화 연결 · 희망 이동수단(차량 필요)**
> - `www/` = 웹앱 v2.19.0 — 홈 큰 카드 `#homeErrandBtn` → `#errandSheet`(2 서브탭: 🙋 심부름 보기 | ✍️ 요청 올리기) · `errand_requests` RPC(list/create/accept/complete/cancel/get_my_errand_contact) · OSRM 실거리 추천 수고비 · 수락 후 🗺️ 출발 티맵·🗺️ 도착 티맵·📞 전화·💬 문자·✅ 완료 · 🔒 상세 주소·연락처는 수락한 라이더에게만 · 희망 이동수단 `any`/`bike`/`car`(🚗 차량 필요 배지) · 정적 캐시 **v69** · `SW_APP_VERSION = 'v2.19.0'`.
> - 네이티브 `RiderMonitorService`: 같은 10초 루프에서 `list_errand_requests`(`{"p_limit":5}`) 폴링 → `rider_errand` IMPORTANCE_HIGH 헤드업 + 진동 + TTS(`새 심부름 요청이 왔어요! ○○, 수고비 ○원.` · 차량 필요면 `차량 필요한 심부름이 왔어요!`) · `seen_errand_ids` · `markErrandSeen`.
>
> **v2.18.1 (2026-12-25) — 한글 입력 수리 · 원탭 지역 버튼 · 긴급 10초 쿨다운**
> - `capacitor.config.json` **`android.captureInput: false`** — 삼성/갤럭시 한글 IME 조합 입력이 깨지던 문제 수리 (`verify_project.py` 가 `captureInput === false` 검사 · Actions `cap sync android` 가 `android/app/src/main/assets/capacitor.config.json` 에 자동 반영).
> - `www/` = 웹앱 v2.18.1 — 설정 기본 지역 원탭 칩(전국·춘천시·…·제주) · 📍 내 위치로 자동 맞추기(Nominatim 역지오코딩) · `#setCity` Enter 저장 · 긴급 10초 쿨다운 + 같은 곳·같은 문구 30초 중복 방지 · 채팅방 안내 글 `광/고` 줄바꿈 · `초대` 버튼 안드로이드 APK 전용 문구 · 정적 캐시 **v68** · `SW_APP_VERSION = 'v2.18.1'`.

> **v2.18.0 (2026-12-25) — 2단계 네이티브 앱 (Firebase 설정 없는 Foreground Service 버전)**
> - `java/kr/ridervoice/app/RiderNativePlugin.java` — `@CapacitorPlugin(name = "RiderNative")` 커스텀 로컬 플러그인.
>   `MainActivity.onCreate()` 에서 **`super.onCreate(savedInstanceState)` 전에** `registerPlugin(RiderNativePlugin.class)` (Capacitor 7.6.11 `BridgeActivity.onCreate → load → bridgeBuilder.create()` 순서 확인).
>   · 음성 인식 `SpeechRecognizer`(`startSpeech`/`stopSpeech`/`checkSpeechSupport` · `speechPartial`·`speechFinal`·`speechRms`·`speechState`·`speechError` · `AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE` · 작은 목소리 silence EXTRA · `RECORD_AUDIO` 런타임 권한)
>   · `TextToSpeech`(`speak`/`stopSpeak` · `AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK` · `Locale.KOREAN` · priority rear/urgent/normal · `speakStart`/`speakDone`)
>   · 전경 서비스 제어(`startMonitor`/`stopMonitor`/`getMonitorStatus`/`updateMonitorConfig`/`requestIgnoreBatteryOptimizations` · `notifyRearFromWeb`/`markUrgentSeen` 이중 울림 방지 동기화)
> - `java/kr/ridervoice/app/RiderMonitorService.java` — `foregroundServiceType="location"` 전경 서비스(상시 알림 `라이더 보이스 감시 중` + `중지` 액션).
>   Supabase `community_posts?urgent=eq.true&hidden=eq.false` 를 `HttpURLConnection` 으로 10초 폴링(30분 만료 · 같은 지역 scope · `seen_urgent_ids` 중복 방지) → `rider_urgent` 채널(IMPORTANCE_HIGH) + 진동 + TTS.
>   `LocationManager`(GPS+네트워크) → `RearCameraMonitor` 판정 → `rider_rear` 채널 + 진동 + TTS “후면 카메라 단속 중입니다. 안전 운전하세요.”(0.9배).
>   앱이 보이는 동안(`MainActivity.onResume → setAppForeground(true)`)은 소리·알림을 내지 않고, JS 와 쿨다운(`rear_alerted_json`)·읽은 긴급 id 를 공유해 이중 울림 0건.
> - `java/kr/ridervoice/app/RearCameraMonitor.java` — 웹앱 extras.js v2.17.29 규칙 포팅(FixA 기하 95° · FixB 40m 이동방위 veto 60° · FixC 리셋 후 12m 보류 · heading 45°/25초/정지 10초 · 정확도 25m · 쿨다운 180초 · GPS 튐 필터). `rear_cameras.json` 은 `assets/public/rear_cameras.json` 으로 동봉.
> - `java/kr/ridervoice/app/RiderAudioFocus.java` — AudioFocusRequest(API 26+) / legacy 폴백.
> - `res/drawable/ic_stat_rider.xml` — 상태바 알림 아이콘(벡터).
> - `AndroidManifest.xml`: `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` 권한 + `<service android:name=".RiderMonitorService" android:exported="false" android:foregroundServiceType="location" />`.
> - `www/` = 웹앱 v2.18.0 (네이티브 브리지 · 토스트/제목 CSS 수정).

> **v2.17.32 (2026-12-25) — APK 1차 실기기 수리**
> - `AndroidManifest.xml`: `<queries>` 추가(패키지 `com.skt.tmap.ku`·`com.nhn.android.nmap`·`net.daum.android.map` · scheme `tmap`·`nmap`·`kakaomap`·`tel`·`sms`·`mailto`·`geo`·`intent`·`market`·`https`).
> - `MainActivity.java`: `BridgeWebViewClient` 를 확장한 `RiderWebViewClient` 를 `bridge.setWebViewClient(...)` 로 등록 —
>   `intent://`(`Intent.parseUri` → 실행, 실패 시 `browser_fallback_url`/Play 스토어), `tmap://`·`nmap://`·`kakaomap://`·`tel:`·`sms:`·`mailto:`·`geo:`·`market:` 를 외부 앱으로 실행(미설치 시 설치 화면/토스트).
>   `https://localhost` 앱 페이지·일반 `http/https` 는 `super.shouldOverrideUrlLoading(...)` 로 그대로 Capacitor 에 맡긴다.
>   Android 뒤로 가기: `getOnBackPressedDispatcher().addCallback(...)` → `webView.evaluateJavascript("window.__rvHandleBack && window.__rvHandleBack()")`
>   (① 열린 시트·모달 하나 닫기 `closed` → ② 홈이 아닌 탭이면 홈 `home` → ③ 홈이면 `moveTaskToBack(true)`; 700ms 타임아웃 시 `canGoBack()`→`moveTaskToBack`).
> - `www/` = 웹앱 v2.17.32 (큰 글씨 겹침·잘림 CSS 수리 + `window.__rvHandleBack` + 하단 바 높이 동기화).

---

## 1. 폴더 구조

```
rider_voice_android/
├── package.json                  # Capacitor 7.6.11 고정 (core · android · cli 모두 7.6.11)
├── capacitor.config.json         # appId kr.ridervoice.app · appName 라이더 보이스 · webDir www
├── www/                          # 웹앱 산출물 복사본 (15개 파일 · 커밋 대상)
├── scripts/
│   ├── copy_web.py               # rider_voice_app → www 복사 + 해시·참조 정합성 검사
│   ├── make_android_icons.py     # 기존 icon-512.png → mipmap 아이콘·스플래시 PNG 생성
│   ├── verify_project.py         # 문법·패키지·권한·workflow·www 일치 자체 점검
│   └── setup_signing.py          # (GitHub 연결 후 1회) 서명키 생성 + GitHub Secrets 등록
├── .github/workflows/build-apk.yml  # 미니 워크플로(25줄) — 내용 = ci/workflow-snippet.yml · GitHub 웹에서 생성
├── ci/
│   ├── build-apk.sh                 # 실제 빌드·서명·APK 정리·Release·Summary 로직
│   └── workflow-snippet.yml         # 사장님이 GitHub 웹에서 만들 워크플로 원문 (동일 내용)
└── android/                      # Capacitor 7.6.11 공식 template 기반 네이티브 프로젝트
    ├── gradlew · gradlew.bat · gradle/wrapper/gradle-wrapper.properties   (wrapper.jar 는 커밋 안 함 → CI가 체크섬 확인 후 내려받음)
    ├── build.gradle (AGP 8.7.2) · settings.gradle · variables.gradle (compileSdk/target 36 · minSdk 23 · v2.20.0) · gradle.properties
    └── app/
        ├── build.gradle          # namespace/applicationId kr.ridervoice.app · 버전 자동(www/app.js APP_VERSION) · 서명 설정
        ├── proguard-rules.pro
        └── src/main/
            ├── AndroidManifest.xml
            ├── java/kr/ridervoice/app/MainActivity.java   # BridgeActivity (2단계에서 플러그인 등록)
            └── res/  (mipmap 아이콘, splash, strings, styles, colors, layout, xml/file_paths)
```

### www/ 에 담긴 웹 자산 (화이트리스트 · `scripts/copy_web.py`)

`index.html`, `styles.css`, `config.js`, `parser.js`, `extras.js`, `ads.js`, `photos.js`, `cloud.js`, `app.js`, `manifest.webmanifest`, `sw.js`, `rear_cameras.json`, `icon-192.png`, `icon-512.png`, `assets/rider-hero.jpg`

* README·테스트·`netlify/`·`proxy/`·`supabase/`(SQL·Edge Function)는 런타임에 쓰지 않으므로 APK에 넣지 않는다.
* `config.js` 에 있는 Supabase publishable key · juso 프록시 주소 · VAPID 공개 키는 모두 공개용 키다(비밀값은 서버·Secrets 에만 있음). 그래서 public 저장소에 www 를 올려도 된다.
* 복사 스크립트는 `index.html` 의 로컬 참조 11개와 `sw.js` 의 `STATIC_ASSETS` 14개가 모두 www 에 있는지 확인한다. 하나라도 없으면 실패.

---

## 2. 웹앱을 고쳤을 때 (앱 업데이트)

1. 원본 `rider_voice_app/` 에서 평소처럼 수정·배포한다.
2. 이 폴더에서 복사:
   ```bash
   cd rider_voice_android
   python3 scripts/copy_web.py      # www/ 새로 만듦 (15개 파일 · 바이트 동일)
   python3 scripts/verify_project.py
   ```
3. 커밋·push → Actions 가 새 APK 를 빌드해 같은 Release 에 덮어 올린다.
   * APK `versionName` 은 `www/app.js` 의 `var APP_VERSION` 에서 자동(2.17.30 → versionName 2.17.30 · versionCode 21730).
   * 태그는 `v2.17.30` 처럼 웹 버전과 1:1. 같은 버전을 다시 빌드하면 그 Release 에 `--clobber` 로 덮어쓴다.
   * 자동 빌드는 `www/**` · `android/**` · `scripts/**` · `package.json` · `capacitor.config.json` · 워크플로 파일이 바뀔 때만 걸린다(문서만 고친 커밋은 안 걸림).
     그럴 때는 Actions 탭 → Build Android APK → Run workflow 또는 `gh workflow run build-apk.yml -R "$OWNER/rider-voice-android"`.
   * 첫 빌드가 성공하면 `package-lock.json` 이 생기므로(`npm install` 이 만든 것을 커밋) 그 뒤로는 잠금 파일까지 저장소에 두면 재현성이 높아진다.

---

## 3. GitHub 연결 후 — 처음 한 번 할 일

> **2026-12-25 변경 — 미니 워크플로(`.github/workflows/build-apk.yml`) + `ci/build-apk.sh`**
> Pickle의 GitHub 연결 토큰에는 `workflows`·`secrets` 권한이 없다. 그래서
> ① 워크플로 파일은 GitHub 웹에서 사장님이 한 번 만들고(내용 = `ci/workflow-snippet.yml`),
> ② 실제 빌드·서명·APK 정리·Release 게시는 모두 일반 파일 **`ci/build-apk.sh`** 가 한다
> (토큰에 `contents=write`·`actions=write` 는 있어 push·Actions 실행·워크플로 dispatch 는 가능).
> 워크플로 `env:` 에 서명 Secrets 4개를 연결해 두었으므로, 나중에 GitHub 웹에서 Secrets 를 넣으면
> `ci/build-apk.sh` 가 자동으로 고정 서명 키로 서명한다(지금은 Secrets 가 없어 Gradle 기본 debug 키로 서명).
> 아래 §3 의 `gh repo create … --push` 순서는 참고용이며, 현재는 위 구조로 동작한다.

> **2026-12-25 첫 빌드 성공 · Release 게시 방식 (꼭 읽기)**
> - Actions 러너의 `GITHUB_TOKEN` 은 GitHub API 에 **401 Bad credentials**, `git push` 도 인증 실패라
>   러너 안에서 `gh release create` / REST / push 가 모두 안 된다(확인함).
> - 그래서 `ci/build-apk.sh` 는 Release 가 401 이면 ① `GITHUB_ARTIFACTS` 파일에 APK 경로를 선언하고
>   ② APK 를 gzip+base64 청크(`APKB64:` 줄, `APK_B64_BEGIN/END` 사이)로 **로그에 출력**한다. (`GITHUB_ARTIFACTS`
>   선언은 메타데이터만 남고 다운로드용 아티팩트 API 에는 안 나타남 — 확인함.)
> - **Release 게시는 Pickle(App 토큰, contents:write)이 한다:** `python3 ci/publish-from-log.py <run_id>`
>   → `gh run view <run_id> --log` 에서 APK 복원(sha256·크기 검증) → 릴리스 `v<버전>` 생성/PATCH → `gh release upload --clobber`.
> - 새 버전 빌드 후: **Actions 초록불 확인 → `python3 ci/publish-from-log.py <run_id>` 한 번** →
>   `https://github.com/psy851400-sketch/rider-voice-android/releases/latest/download/rider-voice-debug.apk` 갱신.
> - 첫 결과: run `51641472837`(run #9 · 1m34s · success) → `v2.17.31` · `rider-voice-debug.apk` 5,372,671 bytes ·
>   SHA-256 `0da4fd…5881` · 서명 Android Debug(`CN=Android Debug`, 인증서 SHA-256 `21760c…71d1`, **임시 debug 키** — 매 실행마다 키가 달라짐).
>   고정 서명키용으로 생성해 둔 키는 `/workspace/.rider_voice_android_signing/ridervoice-release-20261225_015934.p12`(저장소 밖 백업)에 있으나 Secrets 권한이 없어 아직 등록하지 못했다.


GitHub 연결이 아직 안 되어 있다. 연결된 뒤(메인 에이전트가 `gh` 로) 아래 순서대로 하면 첫 APK 가 나온다.

```bash
# 0) 연결 확인
gh auth status
OWNER=$(gh api user -q .login)
echo "$OWNER"

# 1) 저장소 폴더로 이동해 첫 커밋
cd /workspace/rider_voice_android
python3 scripts/verify_project.py
git init -b main
git config user.name "$OWNER"
git config user.email "$OWNER@users.noreply.github.com"
git add -A
git commit -m "라이더 보이스 안드로이드 APK 프로젝트 (Capacitor 7.6.11 · 웹앱 v2.17.30 · Actions 빌드)"

# 2) public 저장소 생성 + 첫 push (Actions 가 자동으로 빌드 시작)
gh repo create rider-voice-android --public --source=. --remote=origin --push \
  --description "라이더 보이스 안드로이드 APK (Capacitor 껍데기 + 웹앱 동봉)"

# 3) 빌드 확인 (5~8분 정도)
gh run list -R "$OWNER/rider-voice-android"
gh run watch -R "$OWNER/rider-voice-android"
```

첫 빌드는 **서명 Secrets 가 없어서 임시 debug 키**로 서명된다(설치는 되지만, 다음 빌드로 덮어 설치 불가).
고정 키로 바꾸는 것은 한 번만 하면 된다:

```bash
# 4) 서명키 자동 생성 + GitHub Secrets 4개 등록 (키 생성 → gh secret set 까지 대신 함, 백업은 저장소 밖)
python3 scripts/setup_signing.py --repo "$OWNER/rider-voice-android"

# 5) 같은 워크플로를 한 번 더 실행 → 이제 이 키로 서명됨 (로그/summary의 apksigner SHA-256 지문 확인)
gh workflow run build-apk.yml -R "$OWNER/rider-voice-android"
gh run watch -R "$OWNER/rider-voice-android"
```

> `setup_signing.py` 은 `cryptography` 패키지로 PKCS#12 키를 만든다(이 환경에 java/keytool 없음).
> 백업은 `/workspace/.rider_voice_android_signing/` (저장소 밖)에 `*.p12` · `*.password.txt` 로 남는다. **지우면 다시는 같은 키로 서명할 수 없다.**
> GitHub Secrets 는 다시 읽을 수 없으므로 이 백업이 유일한 사본이다. (Secrets 를 지웠다면 키는 그대로 다시 넣을 수 있게 생겼지만, 백업까지 있으면 안전.)

### 폰에서 APK 받기 (로그인 필요 없음)

public 저장소의 Release asset 은 **로그인 없이 폰 브라우저에서 바로 다운로드**된다(확인: 임의의 public 저장소 Release 자산에 토큰 없이 요청 → HTTP 206 · `release-assets.githubusercontent.com` 으로 리다이렉트).

```
https://github.com/<OWNER>/rider-voice-android/releases/latest/download/rider-voice-debug.apk
```

* 파일 이름이 항상 같은 `rider-voice-debug.apk` 라서 **이 주소 하나만 저장해 두면** 새 빌드도 그대로 받는다.
* 폰 Chrome 에서 열면 내려받기 → 알림/파일 앱에서 눌러 설치 → "출처를 알 수 없는 앱 설치" 허용 → 경고 나오면 계속 설치.
* 버전별 파일도 함께 붙는다: `rider-voice-v2.17.30-debug.apk` (Release 페이지의 Assets).
* Release 가 항상 최신이 되도록 워크플로가 `--latest` 로 표시한다.

---

## 4. 서명(key) 방법 — 판단과 결론

| 방법 | 업데이트(덮어 설치) | 사장님 손이 필요한가 | 평가 |
|---|---|---|---|
| 기본 debug 키 (러너 자동 생성) | ❌ 매 빌드 키가 달라 삭제 후 재설치 | 없음 | 첫 빌드/시험용. **이번 Secrets 없을 때의 폴백** |
| keystore 를 public 저장소에 커밋 | ✅ | 없음 | ❌ 누구나 같은 키로 가짜 APK 서명 가능 — 안 함 |
| **GitHub Secrets + 자동 생성 스크립트** | ✅ | **없음** (`setup_signing.py` 가 `gh secret set`) | ✅ **채택** |
| Actions 캐시에 keystore 저장 | ✅(7일 쓸 때만) | 없음 | ❌ 7일 미사용 시 캐시 삭제 → 키 유실. 안 씀 |

* 워크플로는 Secrets `ANDROID_KEYSTORE_BASE64` · `ANDROID_KEYSTORE_PASSWORD` · `ANDROID_KEY_ALIAS` · `ANDROID_KEY_PASSWORD` 가 있으면 `android/keystore.jks` + `android/keystore.properties` 를 만들고, `app/build.gradle` 이 그것으로 `debug`·`release` 빌드를 서명한다.
* Secrets 가 없으면 Gradle 기본 debug 서명으로 빌드하고, Release 노트·로그에 "임시 debug 키" 라고 표시한다.
* 서명키·비밀번호는 저장소 안에 쓰지 않는다(`.gitignore` 에 `*.jks`, `keystore.properties` 등 등록, `verify_project.py` 가 저장소 안에 있으면 실패).

---

## 5. 권한 (`AndroidManifest.xml`)

| 권한 | 이유 | 지금 쓰나 |
|---|---|---|
| `INTERNET` · `ACCESS_NETWORK_STATE` | Supabase · 주소 프록시 · Cloudflare Worker · 지도 타일 | 1단계 |
| `ACCESS_FINE_LOCATION` · `ACCESS_COARSE_LOCATION` | 후면 단속카메라 · 동선 · 내 위치 (`navigator.geolocation`) | 1단계 |
| `RECORD_AUDIO` + `MODIFY_AUDIO_SETTINGS` | 음성 인식. Capacitor WebView `onPermissionRequest(AUDIO_CAPTURE)` 가 **둘 다** 요구 | 1단계(권한 창은 WebView가 요청) |
| `POST_NOTIFICATIONS` | 긴급·정보방 알림 (Android 13+) | 선언(실제 알림은 2단계) |
| `FOREGROUND_SERVICE` · `FOREGROUND_SERVICE_LOCATION` | 2단계 전경 서비스 위치(앱 화면에서 사용자가 켠 동안만 · v2.20.0 에서 `ACCESS_BACKGROUND_LOCATION` 선언 제거 — '앱 사용 중 허용' + 전경 서비스로 화면 꺼짐 감시) | 실제 사용(2단계 · 런타임 위치는 앱 화면에서 요청) |
| `WAKE_LOCK` · `VIBRATE` | 화면 켜짐 유지 · 진동 알림 | 선언(진동은 2단계) |

* `CAMERA` 권한은 **일부러 넣지 않았다.** 앱은 `getUserMedia` 없이 `<input type="file" capture="environment">` 의 시스템 카메라만 쓰는데, `CAMERA` 를 선언하면 파일 선택기 호출 때 별도 런타임 허용이 필요해진다.
* 인텐트 필터: `MAIN` + `LAUNCHER` (홈 화면 아이콘). `screenOrientation="portrait"`, `windowSoftInputMode="adjustResize"`.

---

## 6. 2단계 네이티브 로드맵 (이번 단계에는 안 함)

Capacitor WebView 안에서는 **웹 SpeechRecognition(`webkitSpeechRecognition`) · speechSynthesis(TTS) · Web Push(PushManager) · ServiceWorker 일부**가 크롬 브라우저와 다르게 동작하거나 아예 없다.
그래서 웹앱의 음성 기능은 **1단계 껍데기 APK에서도 그대로 동작한다고 보장할 수 없다.** 아래가 다음 단계의 본 작업이다.

1. **🎤 긴급·주소 마이크 — 네이티브 음성 인식**
   * Capacitor 커스텀 플러그인(Java/Kotlin)으로 `SpeechRecognizer`(또는 `RecognizerIntent` API 33+ `EXTRA_AUDIO_SOURCE`) + `AudioRecord` 로 PCM 을 직접 받아 자동 이득 제어(AGC)·노이즈 억제·레벨 게이트를 거쳐 인식기에 전달.
   * 웹앱 `app.js` 는 `window.RiderNative.speech.start(...)` 가 있으면 그것을 쓰고, 없으면 기존 Web Speech API 로 폴백(웹 배포는 그대로 유지).
   * 마이크 감도 문제(작은 소리·핸들 거치대 거리)의 근본 해결.
2. **📍 전경 서비스 백그라운드 위치**
   * `ForegroundService` + `FOREGROUND_SERVICE_LOCATION` + 알림 채널(낮은 중요도 상시 알림). v2.20.0: 백그라운드 위치 권한 없이 전경 서비스로 동작(Play 백그라운드 위치 정책 회피).
   * 화면이 꺼져도 후면 카메라 반경 감시·동선 기록이 계속 돌게. Android 14+ 는 `foregroundServiceType="location"` 과 `FOREGROUND_SERVICE_LOCATION` 필요(이미 선언).
3. **🔊 `TextToSpeech` 네이티브 음성 안내**
   * `TextToSpeech` 한국어(ko-KR) 엔진으로 띵동·안내 멘트를 네이티브에서 재생. WebView `speechSynthesis` 대체, 화면 꺼짐 상태에서도 낭독 가능.
   * `AudioFocus`/블루투스 헬멧 라우팅(`AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE`) 함께.
4. **🔔 진동·소리 알림 + 네이티브 푸시**
   * `VibratorManager`/`Ringtone`·`NotificationCompat` 로 긴급 알림. WebView Push API 미지원 → 서버(Supabase Edge Function)가 보내는 긴급 푸시는 FCM(google-services.json, 무료) 또는 전경 서비스의 폴링으로 대체 검토. 이번 단계에는 google-services 를 일부러 넣지 않았다.

기타 후속 후보: 뒤로가기 버튼 처리(`@capacitor/app`), 외부 공유(`share_target` → Android share intent), release 빌드/서명·난독화, 실제 폰 `chrome://inspect` 디버깅(`webContentsDebuggingEnabled: true` 로 켜 둠 — release 전에는 끈다).

---

## 7. 알려진 리스크 · 미검증

* **실제 빌드 미검증** — 이 환경에 node·java·Android SDK 가 없어 Gradle 빌드를 돌려보지 못했다. 공식 Capacitor 7.6.11 android-template · `@capacitor/android` 7.6.11 소스에서 파일·버전(AGP 8.7.2 · Gradle 8.11.1 · compileSdk 35 → 36 · JDK 21)을 그대로 가져왔지만, 첫 CI 실행에서 사소한 수정이 필요할 수 있다.
* **Service Worker** — Capacitor 7 은 `android.resolveServiceWorkerRequests` 가 기본 true 로 Service Worker 요청도 Capacitor 로컬 서버로 보내준다(7.0 변경: PR #7764). 그래도 WebView SW 동작은 실기기에서 확인이 필요하다. 만약 SW 때문에 첫 화면이 안 뜨면 즉시 폴백: 복사 스크립트 후 `www/app.js` 의 `navigator.serviceWorker.register('./sw.js')` 조건을 Capacitor 안에서 건너뛰게 하거나 `capacitor.config.json` 의 `resolveServiceWorkerRequests: false` + SW 미등록으로 간다.
* **APK 용량** — www 약 1.3MB + WebView 껍데기. 예상 debug APK 약 3~5MB (실측 전).
* **WebView 음성 기능** — §6 참고: 1단계에서는 음성 인식·TTS·웹 푸시가 기대대로 안 될 가능성이 높다. 웹 크롬 PWA는 계속 그대로 쓸 수 있다.
* **업데이트 서명** — Secrets 등록 전 첫 빌드는 임시 debug 키 → 덮어 설치 불가. `setup_signing.py` 후 재빌드할 것.
* **package-lock.json 없음** — 이 환경에 npm 이 없어 잠금 파일을 만들지 못했다. `package.json` 에 Capacitor 3종을 정확히 `7.6.11` 로 고정하고 워크플로는 `npm install` 을 쓴다(첫 실행 후 lock 파일을 커밋하면 더 재현성 높아짐).

---

## 8. 로컬에서 돌려 본 점검

```bash
python3 scripts/copy_web.py        # www 15개 파일 복사 + 해시/참조 확인 → v2.17.30
python3 scripts/make_android_icons.py  # (아이콘 바뀔 때만) mipmap·splash 생성
python3 scripts/verify_project.py  # JSON·XML·YAML·bash -n·패키지·권한·www 일치 → ✅
```

* 직접 실행해 확인함: 위 3개 스크립트, 워크플로 YAML 파싱(`pyyaml`), 모든 run 스텝 `bash -n`, Release 스텝을 가짜 `gh` 로 실행(신규/기존 릴리스 분기), GitHub 공식 Release 자산 익명 다운로드.
* 실행 못 함(환경 제약): `npm install` · `cap sync` · `./gradlew assembleDebug` · 실기기 설치.
