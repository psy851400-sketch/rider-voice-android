#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
# 라이더 보이스 안드로이드 APK 무료 빌드 스크립트
#
# GitHub Actions(.github/workflows/build-apk.yml)에서 `bash ci/build-apk.sh` 한 줄로 실행한다.
#   1) 번들 웹자산(www) 버전·참조 확인
#   2) npm install → cap sync android
#   3) gradle-wrapper.jar 내려받아 SHA-256 확인
#   4) 서명키 구성 — Secrets 4개가 있으면 고정 키, 없으면 Gradle 기본 debug 키
#   5) ./gradlew assembleDebug
#   6) APK 정리(rider-voice-debug.apk / rider-voice-<버전>-debug.apk) · SHA-256 · apksigner 지문
#   7) GitHub Release(v<버전>, --latest) 업로드
#   8) Job Summary 기록
#
# 필수 환경변수 (GitHub Actions 가 넣어 줌): GH_TOKEN
# 선택 환경변수: GITHUB_REPOSITORY, GITHUB_RUN_NUMBER, GITHUB_STEP_SUMMARY
#   서명: ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD
# ─────────────────────────────────────────────────────────────
set -euo pipefail

cd "$(dirname "$0")/.."
REPO="${GITHUB_REPOSITORY:-psy851400-sketch/rider-voice-android}"
RUN_NUMBER="${GITHUB_RUN_NUMBER:-local}"
export GH_TOKEN="${GH_TOKEN:?GH_TOKEN 이 필요합니다 (Actions: \${{ github.token }})}"

echo "=== artifact file-command 진단 ==="
for v in GITHUB_ARTIFACTS GITHUB_ARTIFACTS_LIST; do
  f="${!v:-}"
  echo "--- $v = $f"
  if [ -f "$f" ]; then
    echo "size=$(wc -c < "$f")"
    head -c 1500 "$f" || true
    echo
  elif [ -d "$f" ]; then
    ls -la "$f" || true
  else
    echo "(파일도 디렉터리도 아님)"
  fi
done
echo "=== end artifact 진단 ==="

echo "== [1/8] 번들 웹자산 확인 =="
VERSION=$(python3 - <<'PY'
import re, pathlib
app = pathlib.Path('www/app.js').read_text(encoding='utf-8')
m = re.search(r"var\s+APP_VERSION\s*=\s*'([^']+)'", app)
assert m, 'APP_VERSION not found in www/app.js'
print(m.group(1))
PY
)
echo "bundled web version: ${VERSION}"
python3 - <<'PY'
import re, pathlib
html = pathlib.Path('www/index.html').read_text(encoding='utf-8')
refs = set(re.findall(r'(?:src|href)="\./([^"?#]+)"', html))
missing = [r for r in refs if not (pathlib.Path('www') / r).is_file()]
assert not missing, f'missing web assets: {missing}'
print('index.html refs ok:', len(refs))
PY

echo "== [2/8] Capacitor 의존성 설치 + sync =="
npm install --no-audit --no-fund
./node_modules/.bin/cap sync android

echo "== [3/8] Gradle wrapper jar 복원 =="
# gradle-wrapper.jar 는 저장소에 커밋하지 않는다(용량·바이너리). 공식 v8.11.1 태그에서 받아 SHA-256 확인.
curl -fsSL -o android/gradle/wrapper/gradle-wrapper.jar \
  https://raw.githubusercontent.com/gradle/gradle/v8.11.1/gradle/wrapper/gradle-wrapper.jar
echo "2db75c40782f5e8ba1fc278a5574bab070adccb2d21ca5a6e5ed840888448046  android/gradle/wrapper/gradle-wrapper.jar" | sha256sum -c -
chmod +x android/gradlew

echo "== [3b/8] Android SDK 패키지 확인 =="
SDK_ROOT="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -n "$SDK_ROOT" ] && [ -d "$SDK_ROOT/platforms/android-35" ]; then
  echo "SDK OK: ${SDK_ROOT} (platforms/android-35)"
elif command -v sdkmanager >/dev/null 2>&1; then
  echo "sdkmanager 로 누락 패키지 설치: platforms;android-35 · build-tools;35.0.0 · platform-tools"
  sdkmanager --install "platforms;android-35" "build-tools;35.0.0" "platform-tools" < /dev/null | tail -n 5
else
  echo "sdkmanager 없음 / SDK 경로 불명 (SDK_ROOT=${SDK_ROOT:-unset}) — 계속 진행"
fi

echo "== [4/8] 서명키 구성 =="
if [ -n "${ANDROID_KEYSTORE_BASE64:-}" ] && [ -n "${ANDROID_KEYSTORE_PASSWORD:-}" ] && [ -n "${ANDROID_KEY_ALIAS:-}" ] && [ -n "${ANDROID_KEY_PASSWORD:-}" ]; then
  printf '%s' "${ANDROID_KEYSTORE_BASE64}" | base64 -d > android/keystore.jks
  cat > android/keystore.properties <<EOF
storeFile=keystore.jks
storePassword=${ANDROID_KEYSTORE_PASSWORD}
keyAlias=${ANDROID_KEY_ALIAS}
keyPassword=${ANDROID_KEY_PASSWORD}
EOF
  SIGNED=keystore
  echo "고정 서명 키(GitHub Secrets)로 서명합니다."
else
  SIGNED=debug
  echo "::warning::서명 Secrets 없음 — Gradle 기본 debug 키로 서명합니다. 다음 빌드 APK는 덮어 설치가 안 될 수 있습니다 (앱 삭제 후 재설치 필요). scripts/setup_signing.py 참고."
fi

echo "== [5/8] Gradle 빌드 (assembleDebug) =="
(cd android && ./gradlew --no-daemon --stacktrace assembleDebug)

echo "== [6/8] APK 정리 · 해시 · 서명 지문 =="
OUT=android/app/build/outputs/apk/debug/app-debug.apk
test -f "$OUT"
ls -lh "$OUT"
mkdir -p dist
cp "$OUT" dist/rider-voice-debug.apk
cp "$OUT" "dist/rider-voice-${VERSION}-debug.apk"
sha256sum dist/rider-voice-debug.apk

APKSIGNER="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}/build-tools/35.0.0/apksigner"
if [ -x "$APKSIGNER" ]; then
  "$APKSIGNER" verify --print-certs "$OUT" | tee apk-signing-info.txt
else
  echo "apksigner not found at $APKSIGNER" | tee apk-signing-info.txt
fi

echo "== [7/8] GitHub Release 게시 =="
TAG="v${VERSION#v}"
if [ "$SIGNED" = "keystore" ]; then
  SIGN_LINE="고정 서명 키(GitHub Secrets) — 다음 빌드 APK를 덮어 설치할 수 있음"
else
  SIGN_LINE="임시 debug 키 — 다음 빌드로 덮어 설치하려면 기존 앱을 삭제하고 다시 설치해야 함"
fi
cat > release-notes.md <<EOF
라이더 보이스 안드로이드 **debug APK** (웹앱 ${VERSION} 동봉)

- 파일: rider-voice-debug.apk (항상 같은 파일 이름) · rider-voice-${VERSION}-debug.apk
- 서명: ${SIGN_LINE}
- 설치: 폰 브라우저에서 이 릴리스의 rider-voice-debug.apk 를 눌러 내려받은 뒤 열어서 설치 (출처를 알 수 없는 앱 설치 허용 필요, 경고가 나오면 계속 설치)
- 빌드: GitHub Actions run #${RUN_NUMBER}

주의: 아직 실기기 검증 전이며, 음성 인식·음성 안내·백그라운드 푸시는 다음 단계(네이티브) 작업입니다.
EOF
# gh CLI 가 Actions 토큰으로 401 을 내는 경우가 있어 GitHub REST API(curl) 로 직접 게시한다.
API="${GITHUB_API_URL:-https://api.github.com}"
REL_API="${API}/repos/${REPO}/releases"
UPLOADS="https://uploads.github.com"
AUTH=(-H "Authorization: Bearer ${GH_TOKEN}" -H "Accept: application/vnd.github+json" -H "X-GitHub-Api-Version: 2022-11-28")
echo "GH_TOKEN 길이: ${#GH_TOKEN}"

code=$(curl -sS -o rel.json -w '%{http_code}' "${AUTH[@]}" "${REL_API}/tags/${TAG}" || echo 000)
echo "GET releases/tags/${TAG} -> HTTP ${code}"
REL_ID=$(python3 -c "import json;print(json.load(open('rel.json')).get('id',''))" 2>/dev/null || true)

if [ "$code" = "404" ]; then
  python3 - "${TAG}" "${VERSION}" <<'PY' > rel_payload.json
import json, sys
tag, v = sys.argv[1], sys.argv[2]
print(json.dumps({"tag_name": tag, "name": f"라이더 보이스 {v} APK", "body": open("release-notes.md", encoding="utf-8").read(),
                  "draft": False, "prerelease": False, "make_latest": "true"}))
PY
  code=$(curl -sS -o rel.json -w '%{http_code}' -X POST "${AUTH[@]}" -H "Content-Type: application/json" --data-binary @rel_payload.json "${REL_API}")
  echo "POST releases -> HTTP ${code}"
  REL_ID=$(python3 -c "import json;print(json.load(open('rel.json')).get('id',''))" 2>/dev/null || true)
elif [ "$code" = "200" ] && [ -n "$REL_ID" ]; then
  python3 - "${VERSION}" <<'PY' > rel_patch.json
import json, sys
print(json.dumps({"name": f"라이더 보이스 {sys.argv[1]} APK", "body": open("release-notes.md", encoding="utf-8").read(), "make_latest": "true"}))
PY
  pc=$(curl -sS -o rel.json -w '%{http_code}' -X PATCH "${AUTH[@]}" -H "Content-Type: application/json" --data-binary @rel_patch.json "${REL_API}/${REL_ID}")
  echo "PATCH releases/${REL_ID} -> HTTP ${pc}"
fi

if [ -z "$REL_ID" ]; then
  echo "::warning::REST Release 게시 불가 (HTTP ${code}) — 대체 게시 경로를 시도합니다."
  PUBLISHED="none"
  echo "--- runner env 값 (쿼리스트링 제외) ---"
  for v in GITHUB_ARTIFACTS GITHUB_ARTIFACTS_LIST GITHUB_STEP_SUMMARY GITHUB_ENV; do
    val="${!v:-}"
    echo "$v = ${val%%\?*}"
  done

  # 대체 1: GITHUB_ARTIFACTS (러너가 제공하는 산출물 전달 경로 — 디렉터리 또는 업로드 URL)
  ART="${GITHUB_ARTIFACTS:-}"
  if [ -n "$ART" ]; then
    case "$ART" in
      /*)
        if [ -d "$ART" ]; then
          cp dist/rider-voice-debug.apk "dist/rider-voice-${VERSION}-debug.apk" apk-signing-info.txt "$ART/" 2>/dev/null || true
          ls -la "$ART" || true
          if [ -f "$ART/rider-voice-debug.apk" ]; then PUBLISHED="artifact"; fi
        else
          echo "GITHUB_ARTIFACTS 는 디렉터리가 아니라 파일: $ART"
        fi
        ;;
      http*)
        u1=$(curl -sS -o artup.log -w '%{http_code}' -T dist/rider-voice-debug.apk "${ART}/rider-voice-debug.apk" || echo 000)
        echo "PUT ${ART}/rider-voice-debug.apk -> HTTP ${u1}"
        if [ "$u1" = "200" ] || [ "$u1" = "201" ] || [ "$u1" = "204" ]; then PUBLISHED="artifact"; fi
        ;;
    esac
  fi

  # 대체 2: apk-artifact 브랜치 push (checkout 자격증명 사용)
  if [ "$PUBLISHED" = "none" ]; then
    TMPB=$(mktemp -d)
    mkdir -p "$TMPB/dist"
    cp dist/rider-voice-debug.apk "dist/rider-voice-${VERSION}-debug.apk" "$TMPB/dist/"
    cp apk-signing-info.txt "$TMPB/" 2>/dev/null || true
    python3 - "${VERSION}" "${RUN_NUMBER}" <<'PY' > "$TMPB/apk-meta.json"
import hashlib, json, sys
v, run = sys.argv[1], sys.argv[2]
b = open("dist/rider-voice-debug.apk", "rb").read()
print(json.dumps({"version": v, "run": run, "sha256": hashlib.sha256(b).hexdigest(), "size": len(b)}, ensure_ascii=False))
PY
    HDR=$(git config --local --get 'http.https://github.com/.extraheader' || true)
    if (
      cd "$TMPB"
      git init -q -b apk-artifact
      git config user.name "github-actions[bot]"
      git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
      git add -A
      git commit -q -m "라이더 보이스 ${VERSION} debug APK (run #${RUN_NUMBER})"
      if [ -n "$HDR" ]; then
        git -c "http.https://github.com/.extraheader=${HDR}" push -f "https://github.com/${REPO}.git" HEAD:refs/heads/apk-artifact
      else
        git push -f "https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git" HEAD:refs/heads/apk-artifact
      fi
    ); then
      echo "apk-artifact 브랜치 push 성공"
      PUBLISHED="branch"
    fi
  fi

  if [ "$PUBLISHED" = "none" ]; then
    echo "::error::Release · artifact · 브랜치 push 모두 실패"
    exit 1
  fi
else
  PUBLISHED="release"
  curl -sS "${AUTH[@]}" "${REL_API}/${REL_ID}/assets" -o assets.json || true
  for f in dist/rider-voice-debug.apk "dist/rider-voice-${VERSION}-debug.apk"; do
    name=$(basename "$f")
    aid=$(python3 - "$name" <<'PY'
import json, sys
name = sys.argv[1]
try:
    for a in json.load(open('assets.json')):
        if a.get('name') == name:
            print(a['id']); break
except Exception:
    pass
PY
)
    if [ -n "$aid" ]; then
      dc=$(curl -sS -o /dev/null -w '%{http_code}' -X DELETE "${AUTH[@]}" "${REL_API}/assets/${aid}")
      echo "DELETE asset ${name} (${aid}) -> HTTP ${dc}"
    fi
    uc=$(curl -sS -o up.json -w '%{http_code}' -X POST "${AUTH[@]}" -H "Content-Type: application/octet-stream" --data-binary @"$f" "${UPLOADS}/repos/${REPO}/releases/${REL_ID}/assets?name=${name}")
    echo "UPLOAD ${name} -> HTTP ${uc}"
    if [ "$uc" != "201" ]; then
      echo "::error::APK 업로드 실패 ${name} (HTTP ${uc})"
      head -c 500 up.json || true
      echo
      exit 1
    fi
  done
  echo "릴리스 URL: https://github.com/${REPO}/releases/tag/${TAG}"
fi

echo "== [8/8] Job Summary =="
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  {
    echo "## 라이더 보이스 ${VERSION} APK 빌드 완료"
    echo ""
    echo "- 서명: ${SIGNED}"
    echo "- 게시: ${PUBLISHED}"
    echo "- 폰에서 바로 받기: https://github.com/${REPO}/releases/latest/download/rider-voice-debug.apk"
    echo "- Release: https://github.com/${REPO}/releases/tag/${TAG}"
    echo ""
    echo '```'
    cat apk-signing-info.txt || true
    echo '```'
  } >> "$GITHUB_STEP_SUMMARY"
fi

if [ "$PUBLISHED" = "release" ]; then
  echo "✅ 빌드·Release 완료: ${TAG} (서명: ${SIGNED})"
else
  echo "✅ 빌드 완료 · APK 를 apk-artifact 브랜치에 올림 (Release 게시는 App 토큰으로 별도 진행 필요)"
fi
