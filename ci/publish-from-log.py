#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Actions 실행 로그에서 APK(gzip+base64)를 복원해 GitHub Release 에 게시한다.

왜 필요한가:
  - GitHub Actions 러너의 GITHUB_TOKEN 으로는 이 환경의 GitHub API 가 401(Bad credentials) 을 돌려줘
    러너 안에서 `gh release create` 를 할 수 없다. (git push 인증도 실패)
  - 그래서 ci/build-apk.sh 가 Release 401 시 APK 를 gzip+base64 청크(`APKB64:` 줄)로 로그에 출력하고
    GITHUB_ARTIFACTS 에 경로를 선언한다.
  - Pickle(App 토큰, contents:write)이 이 스크립트로 로그에서 APK 를 복원·검증한 뒤 Release 에 붙인다.

사용법 (저장소 폴더에서):
    python3 ci/publish-from-log.py <run_id>
    python3 ci/publish-from-log.py <run_id> --repo psy851400-sketch/rider-voice-android

하는 일:
  1) `gh run view <run_id> --log` → APK_B64_BEGIN/END 사이 `APKB64:` 청크 수집
  2) base64 -d | gunzip → sha256·크기 확인 → dist/rider-voice-debug.apk (+ 버전 파일명)
  3) Release(v<버전>) 조회(404면 생성, 있으면 PATCH) → `gh release upload --clobber` → --latest
"""
from __future__ import annotations

import argparse
import base64
import gzip
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_REPO = "psy851400-sketch/rider-voice-android"


def run(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, text=True, capture_output=True, **kw)


def main() -> int:
    ap = argparse.ArgumentParser(description="Actions 로그에서 APK 복원 → Release 게시")
    ap.add_argument("run_id", help="GitHub Actions run id (예: 51641472837)")
    ap.add_argument("--repo", default=DEFAULT_REPO)
    ap.add_argument("--keep-log", help="로그를 저장할 파일 경로(선택)")
    args = ap.parse_args()

    p = run(["gh", "run", "view", str(args.run_id), "-R", args.repo, "--log"])
    if p.returncode != 0:
        print(p.stderr[-500:], file=sys.stderr)
        return 1
    log_text = p.stdout
    if args.keep_log:
        Path(args.keep_log).write_text(log_text, encoding="utf-8")

    lines = log_text.splitlines()
    chunks: list[str] = []
    exp_size = exp_sha = None
    started = False
    for l in lines:
        if "APK_B64_BEGIN" in l:
            m = re.search(r"version=(\S+)\s+size=(\d+)\s+sha256=([0-9a-f]{64})", l)
            if not m:
                print("APK_B64_BEGIN 줄에서 version/size/sha256 을 못 읽음", file=sys.stderr)
                return 1
            version, exp_size, exp_sha = m.group(1), int(m.group(2)), m.group(3)
            started = True
            continue
        if started and "APKB64:" in l:
            part = l.split("APKB64:", 1)[1].strip()
            if "APK_B64_END" in part:          # 마지막 줄에 END 마커가 붙어 오는 경우
                part = part.split("===", 1)[0].strip()
            chunks.append(part)
            if "APK_B64_END" in l:
                break
    if not chunks:
        print("로그에서 APKB64 청크를 못 찾음 (실패한 run 이거나 구버전 스크립트)", file=sys.stderr)
        return 1

    b64 = "".join(chunks)
    b64 += "=" * (-len(b64) % 4)
    data = gzip.decompress(base64.b64decode(b64))
    sha = hashlib.sha256(data).hexdigest()
    print(f"복원: {len(data)} bytes · sha256 {sha}")
    if len(data) != exp_size or sha != exp_sha:
        print("⚠ 로그 복원 결과가 로그의 size/sha256 과 다름 — 중단", file=sys.stderr)
        return 1

    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    (dist / "rider-voice-debug.apk").write_bytes(data)
    (dist / f"rider-voice-{version}-debug.apk").write_bytes(data)
    tag = "v" + version.lstrip("v")

    # 릴리스 조회 → 없으면 생성
    r = run(["gh", "api", f"repos/{args.repo}/releases/tags/{tag}"])
    repo_json = run(["gh", "api", f"repos/{args.repo}/actions/runs/{args.run_id}"]).stdout
    try:
        run_no = json.loads(repo_json).get("run_number", args.run_id)
    except Exception:
        run_no = args.run_id
    dm = re.search(r"Signer #1 certificate SHA-256 digest: ([0-9a-f]{64})", log_text)
    cert = dm.group(1) if dm else ""

    notes = f"""라이더 보이스 안드로이드 **debug APK** (웹앱 {version} 동봉)

- 파일: rider-voice-debug.apk (항상 같은 파일 이름) · rider-voice-{version}-debug.apk
- 서명: 임시 debug 키 — 다음 빌드로 덮어 설치하려면 기존 앱을 삭제하고 다시 설치해야 함 (Android Debug 인증서 SHA-256 {cert})
- 설치: 폰 브라우저에서 이 릴리스의 rider-voice-debug.apk 를 눌러 내려받은 뒤 열어서 설치 (출처를 알 수 없는 앱 설치 허용 필요, 경고가 나오면 계속 설치)
- 빌드: GitHub Actions run #{run_no} (run id {args.run_id})
- APK SHA-256: {sha} · {len(data):,} bytes

주의: 아직 실기기 검증 전이며, 음성 인식·음성 안내·백그라운드 푸시는 다음 단계(네이티브) 작업입니다.
"""
    payload = {"tag_name": tag, "target_commitish": "main", "name": f"라이더 보이스 {version} APK",
               "body": notes, "draft": False, "prerelease": False, "make_latest": "true"}

    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)
        payload_path = f.name

    if r.returncode == 0:
        rel = json.loads(r.stdout)
        p = run(["gh", "api", "-X", "PATCH", f"repos/{args.repo}/releases/{rel['id']}", "--input", payload_path])
    else:
        p = run(["gh", "api", "-X", "POST", f"repos/{args.repo}/releases", "--input", payload_path])
    if p.returncode != 0:
        print(p.stderr[-500:], file=sys.stderr)
        return 1

    up = run(["gh", "release", "upload", tag,
              str(dist / "rider-voice-debug.apk"), str(dist / f"rider-voice-{version}-debug.apk"),
              "-R", args.repo, "--clobber"])
    if up.returncode != 0:
        print(up.stderr[-500:], file=sys.stderr)
        return 1

    print(f"✅ Release 게시 완료: https://github.com/{args.repo}/releases/tag/{tag}")
    print(f"   고정 다운로드: https://github.com/{args.repo}/releases/latest/download/rider-voice-debug.apk")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
