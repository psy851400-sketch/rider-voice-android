/*!
 * 라이더 음성주소 - config.js
 * 배포할 때 기본값을 파일에 미리 넣어 둘 수 있습니다. (선택)
 * 비워 두면 앱의 [설정] 탭에서 넣은 값(localStorage)을 사용합니다.
 *
 * ⚠ 넣어도 되는 것: Supabase Project URL 과 Publishable Key(RLS 로 보호되는 공개용 키),
 *                  승인키를 숨긴 프록시 주소(jusoProxyUrl, 비밀 아님)
 * ⛔ 절대 넣지 말 것: secret/service_role 키, 행안부 승인키(confmKey) 같은 비밀 값
 */
window.RIDER_CONFIG = {
  // v2.14.0: 실제 무료 Supabase 프로젝트(Rider-voice) 연결 — 모든 라이더 폰에 자동 적용
  supabaseUrl: 'https://hxjsirdsegmjicsisanf.supabase.co',
  supabaseAnonKey: 'sb_publishable_FUc1V3HB48heLZk_BSHeqw_kLgpiUmK',
  // (선택) 승인키를 숨긴 프록시 주소(Cloudflare Worker 등)를 한 번만 적어 두면
  // 이 사이트를 여는 모든 라이더가 승인키 입력 없이 실제 주소를 조회합니다.
  // 비워 두면 같은 주소의 Netlify Function(/.netlify/functions/juso)을 자동으로 시도합니다.
  jusoProxyUrl: 'https://weathered-sound-9975.psy851400.workers.dev',
  // v2.15.1 📲 꺼져 있을 때도 긴급 알림 받기 (무료 Web Push) — 실제 VAPID 공개 키 연결.
  // 공개 키(비밀 아님)만 여기 넣는다. 비밀 키는 Supabase secret(VAPID_PRIVATE_KEY)에만 둔다.
  // 2026-12-23 사장님이 vapidkeys.com 에서 생성한 공개 키 (87자 · P-256 uncompressed 65 bytes = 0x04…)
  vapidPublicKey: 'BJkgW71lNZLjkNhNNylovG0hUJnYTmOkc_In8K11DZwssvl7GXKmfS376rjMeThSRNUhYF2tQ_WUMR9Mi-8_-E8'
};
