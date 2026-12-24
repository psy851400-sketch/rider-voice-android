#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
라이더 보이스 안드로이드 APK 서명 키 자동 설정 (GitHub 연결 후 딱 한 번).

왜 필요한가:
  - GitHub Actions 는 매번 새 우분투 실행기라 '기본 debug 키'가 매 빌드 달라진다.
    그러면 새 APK를 예전 APK 위에 덮어 설치할 수 없고(서명 불일치), 삭제 후 재설치해야 해서
    폰에 저장된 비밀번호·메모·사진첩(localStorage/IndexedDB)이 날아간다.
  - 그래서 키를 한 번 만들어 GitHub Secrets 에 넣어 두고, 이후 모든 빌드가 같은 키로 서명하게 한다.
  - 사장님이 사진 붙여넣기로 Secret 을 못 넣으므로, 이 스크립트가 키 생성 → gh secret set 까지 대신 한다.
    (gh 가 이미 로그인되어 있으면 비밀번호 입력·복사 없음)

준비물:
  - GitHub 연결(gh auth status 성공) + 이 저장소가 GitHub 에 push 되어 있고 remote 가 연결되어 있을 것
  - python 패키지 cryptography (이 작업 환경에 설치되어 있음) · gh CLI

사용법 (저장소 폴더에서):
    python3 scripts/setup_signing.py --repo parkmyeonggu2/rider-voice-android
    # 저장소 remote 가 있으면 --repo 생략 가능

안전:
  - 키와 비밀번호는 저장소 안에 쓰지 않는다. 백업은 저장소 밖 폴더에만 보관한다.
  - 이미 ANDROID_KEYSTORE_BASE64 Secret 이 있으면 덮어쓰지 않는다(--force 로만 교체).
  - 이 스크립트는 채팅/로그가 아니라 터미널에서 직접 실행하고, 출력된 백업 경로를 지우지 말 것.
"""
from __future__ import annotations

import argparse
import base64
import datetime
import os
import secrets
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROJECT_ROOT = HERE.parent
BACKUP_DIR = PROJECT_ROOT.parent / ".rider_voice_android_signing"
KEY_ALIAS = "ridervoice"

SECRET_NAMES = [
    "ANDROID_KEYSTORE_BASE64",
    "ANDROID_KEYSTORE_PASSWORD",
    "ANDROID_KEY_ALIAS",
    "ANDROID_KEY_PASSWORD",
]


def run(cmd: list[str], *, input_text: str | None = None, check: bool = True) -> subprocess.CompletedProcess:
    p = subprocess.run(cmd, input=input_text, text=True, capture_output=True)
    if check and p.returncode != 0:
        print(f"[setup_signing] 실패: {' '.join(cmd)}\n{p.stdout}\n{p.stderr}", file=sys.stderr)
        sys.exit(p.returncode)
    return p


def resolve_repo(explicit: str | None) -> str:
    if explicit:
        return explicit
    p = run(["gh", "repo", "view", "--json", "nameWithOwner", "-q", ".nameWithOwner"], check=False)
    if p.returncode == 0 and p.stdout.strip():
        return p.stdout.strip()
    print("[setup_signing] 저장소를 알 수 없습니다. --repo 소유자/이름 으로 지정하세요.", file=sys.stderr)
    sys.exit(2)


def existing_secrets(repo: str) -> set[str]:
    p = run(["gh", "secret", "list", "--repo", repo, "--json", "name", "-q", ".[].name"], check=False)
    if p.returncode != 0:
        return set()
    return {line.strip() for line in p.stdout.splitlines() if line.strip()}


def set_secret(repo: str, name: str, value: str) -> None:
    run(["gh", "secret", "set", name, "--repo", repo], input_text=value)


def generate_keystore(dest: Path, password: str) -> None:
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
    from cryptography.hazmat.primitives.serialization import pkcs12
    from cryptography.x509.oid import NameOID

    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    subject = issuer = x509.Name(
        [
            x509.NameAttribute(NameOID.COUNTRY_NAME, "KR"),
            x509.NameAttribute(NameOID.ORGANIZATION_NAME, "Rider Voice"),
            x509.NameAttribute(NameOID.COMMON_NAME, "Rider Voice Android APK"),
        ]
    )
    now = datetime.datetime.now(datetime.timezone.utc)
    cert = (
        x509.CertificateBuilder()
        .subject_name(subject)
        .issuer_name(issuer)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - datetime.timedelta(days=1))
        .not_valid_after(now + datetime.timedelta(days=365 * 30))
        .add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=True)
        .sign(key, hashes.SHA256())
    )
    blob = pkcs12.serialize_key_and_certificates(
        name=KEY_ALIAS.encode("utf-8"),
        key=key,
        cert=cert,
        cas=None,
        encryption_algorithm=serialization.BestAvailableEncryption(password.encode("utf-8")),
    )
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(blob)
    os.chmod(dest, 0o600)


def main() -> int:
    ap = argparse.ArgumentParser(description="라이더 보이스 APK 서명 키 생성 + GitHub Secrets 등록")
    ap.add_argument("--repo", help="GitHub 저장소 (예: parkmyeonggu2/rider-voice-android). 생략 시 현재 remote 기준")
    ap.add_argument("--force", action="store_true", help="이미 Secret 이 있어도 새 키로 교체")
    ap.add_argument("--dry-run", action="store_true", help="키만 만들어 백업하고 Secrets 등록은 하지 않음")
    args = ap.parse_args()

    if shutil.which("gh") is None:
        print("[setup_signing] gh CLI 가 없습니다.", file=sys.stderr)
        return 2

    if not args.dry_run:
        auth = run(["gh", "auth", "status"], check=False)
        if auth.returncode != 0:
            print("[setup_signing] GitHub 에 로그인되어 있지 않습니다. 먼저 GitHub 연결이 필요합니다.\n" + auth.stderr, file=sys.stderr)
            return 2

    repo = resolve_repo(args.repo)
    print(f"[setup_signing] 대상 저장소: {repo}")

    if not args.dry_run:
        have = existing_secrets(repo)
        if "ANDROID_KEYSTORE_BASE64" in have and not args.force:
            print("[setup_signing] 이미 ANDROID_KEYSTORE_BASE64 Secret 이 있습니다. 키가 이미 있다면 그대로 두세요(덮어쓰면 업데이트 설치 불가).")
            print("               정말 새 키로 바꾸려면 --force (이후 기존 앱은 삭제 후 재설치 필요).")
            return 0

    password = secrets.token_urlsafe(24)
    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    backup = BACKUP_DIR / f"ridervoice-release-{stamp}.p12"
    generate_keystore(backup, password)

    # 비밀번호 백업(저장소 밖, 본인만 읽기) — GitHub Secrets 는 다시 읽을 수 없으므로 백업이 유일한 사본
    (BACKUP_DIR / f"ridervoice-release-{stamp}.password.txt").write_text(
        f"storePassword={password}\nkeyAlias={KEY_ALIAS}\nkeyPassword={password}\n", encoding="utf-8"
    )
    os.chmod(BACKUP_DIR / f"ridervoice-release-{stamp}.password.txt", 0o600)

    print(f"[setup_signing] 키 생성 완료(백업, 저장소 밖): {backup}")
    if args.dry_run:
        print("[setup_signing] --dry-run 이므로 Secrets 등록은 하지 않았습니다.")
        return 0

    b64 = base64.b64encode(backup.read_bytes()).decode("ascii")
    set_secret(repo, "ANDROID_KEYSTORE_BASE64", b64)
    set_secret(repo, "ANDROID_KEYSTORE_PASSWORD", password)
    set_secret(repo, "ANDROID_KEY_ALIAS", KEY_ALIAS)
    set_secret(repo, "ANDROID_KEY_PASSWORD", password)

    print("[setup_signing] GitHub Secrets 4개 등록 완료:")
    for n in SECRET_NAMES:
        print("  -", n)
    print("[setup_signing] 다음 빌드부터 이 키로 서명됩니다. Actions 에서 'Build Android APK' 를 한 번 실행하고,")
    print("                로그의 apksigner 지문(SHA-256)이 매 빌드 같은지 확인하세요.")
    print(f"[setup_signing] ⚠ 백업 폴더는 지우지 마세요(키를 잃으면 업데이트 서명 불가): {BACKUP_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
