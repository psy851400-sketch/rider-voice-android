/*!
 * 라이더 보이스 - cloud.js (v2.25.14)
 * v2.25.14: 🙈 설정 탭 프록시 주소 카드 숨김 — 서버 통신 변경 없음(버전 표기만 v2.25.14)
 * v2.25.13: 🔇 긴급 푸시 요청(sendUrgentPushRequest)에 excludeEndpoint 를 함께 보낸다 — 보낸 폰의 내 크롬 웹푸시 구독은 서버가 빼고 보낸다
 * v2.25.12: 🚨 앱을 안 열어도 긴급 팝업 + '긴급 알림' 겉문구 통일 — 서버 통신 변경 없음(버전 표기만 v2.25.12)
 * v2.25.11: 🎨 큰 글씨 버튼 줄바꿈·배지 정리 — 서버 통신 변경 없음(버전 표기만 v2.25.11)
 * v2.25.10: 🔄 APK 새 버전 배지 헛뜸 수정 — 서버 통신 변경 없음(버전 표기만 v2.25.10)
 * v2.25.9: 🚨 긴급 알림은 사장님 멘트만 + 다른 폰 TTS 수리 — 서버 통신 변경 없음(버전 표기만 v2.25.9)
 * v2.25.8: 🙋 동네 심부름 상단 팝업 + 상세 보기 — 서버 통신 변경 없음(버전 표기만 v2.25.8)
 * v2.25.7: 🗺️ 오늘 동선 지도 드래그 패닝 방향 수정 — 서버 통신 변경 없음(버전 표기만 v2.25.7)
 * v2.25.6: 🎧 헬멧 블루투스 마이크(SCO) 자동 라우팅 · 거리·잡음 보강 — 서버 통신 변경 없음(버전 표기만 v2.25.6)
 * v2.25.4: 🚨 긴급음성 5초 · 🗺️ 오늘 동선 0m 누리 방지 · 💌 카톡공유 — 서버 통신 변경 없음(버전 표기만 v2.25.4)
 * v2.25.3: 🔧 안드로이드 3버튼 내비게이션 바 겹침 해결 — 서버 통신 변경 없음(버전 표기만 v2.25.3)
 * v2.25.2: 🚨 맨 위 상단 10초 오버레이 팝업 — 서버 통신 변경 없음(버전 표기만 v2.25.2)
 * v2.25.1: 💌 초대·보내기 + 📲 새 버전 확인 → Cloudflare /get ZIP 설치 페이지 연결 — 서버 통신 변경 없음(버전 표기만 v2.25.3)
 * v2.25.0: 🚨 긴급 알림창 미표시 수리 — 서버 통신 변경 없음(버전 표기만 v2.25.0 · sendUrgentPushRequest postId 그대로)
 * v2.24.0: 🗺️ 동선 지도 크게 보기 수정 · 🏍️ acceptErrandRequest 5번째 인자 riderName → p_rider_name · private row rider_name · 🔐 adminListErrandRequestsRequest / parseAdminErrandRows(admin_list_errand_requests · 읽기 전용)
 * v2.23.0: 📍 양방향 카메라 도로 위 판정 + gw-133 재교정 — 서버 통신 로직 변경 없음(버전 표기만 v2.23.0)
 * v2.22.0: 📍 행촌삼거리(gw-137) 카메라 좌표 교정 — 서버 통신 로직 변경 없음(버전 표기만 v2.22.0)
 * v2.21.0: 🔧 온의사거리(gw-133) 우회전 합류 오알림 수리 — 서버 통신 로직 변경 없음(버전 표기만 v2.21.0)
 * v2.20.0: 🚀 구글 플레이 정식 준비 + 🗺️ 오늘 동선 업그레이드 — 서버 통신 로직 변경 없음(버전 표기만 v2.20.0)
 * v2.19.2: 🔔 상단 알림 배너 10초 통일 + 🙋 동네 심부름 상단 배너 승격 — 서버 통신 로직 변경 없음(버전 표기만 v2.19.2)
 * v2.19.1: 🔇 후면 카메라 안내 이중 겹침 수리 + 🔔 알림 받기/끄기 스위치 + 🔓 측방 오탐 차단 — 서버 통신 로직 변경 없음(버전 표기만 v2.19.1)
 * v2.19.0: 🙋 동네 심부름 요청·알림 — ① errand_requests RPC 빌더·파서 추가: list_errand_requests(공개 목록 — phone·pickup_detail·dropoff_detail·requester_token·rider_token·rider_phone 없음 · has_* boolean · vehicle_type 만) · create_errand_request(30초 1건 · pickup_detail·dropoff_detail·vehicle_type 포함) · accept_errand_request(성공한 라이더에게만 phone·상세 주소 1회 반환) · complete_errand_request · cancel_errand_request · get_my_errand_contact(요청자만 라이더 연락처) ② 실거리 추천 수고비: estimateErrandFee = 기본 5,000원 + 2km 초과 1km당 1,000원(500원 반올림) ③ Nominatim 검색(errandGeocodeUrl·parseGeocodeHit) → OSRM 도로 실거리(errandOsrmUrl·parseOsrmKm) — 요청자가 버튼을 누를 때만 호출 ④ 차량 필요(car)·오토바이(bike)·무관(any) vehicle_type 정규화
 * v2.18.1: ✍️ 한글 입력·원탭 지역 버튼 — 서버 통신 변경 없음(버전 표기만 v2.18.1 · 기본 지역은 기존과 같이 push_subscriptions.region 으로 갱신)
 * v2.18.0: 🚀 2단계 네이티브 앱 — 서버 통신 변경 없음(버전 표기만 v2.18.0 · 전경 서비스도 같은 community_posts urgent 조회 규칙 사용)
 * v2.17.32: 🔧 큰 글씨 레이아웃 수리 + 뒤로 가기 훅 — 서버 통신 변경 없음(버전 표기만 v2.17.32 · Supabase 경로 그대로)
 * v2.17.31: 🛡️ 잠금 화면 긴급 바 상단 이동 + 비밀번호 0 오입력 수정 — 서버 통신 변경 없음(버전 표기만 v2.17.31 · 긴급 글 발송 경로 그대로)
 * v2.17.30: 🎤 긴급 마이크 작은 소리·원거리 발화 보강 — 서버 통신 변경 없음(버전 표기만 v2.17.30 · 긴급 글 발송 경로 그대로)
 * v2.17.28: 🎤 긴급 마이크 인식 세밀 보강 — 서버 통신 변경 없음(버전 표기만 v2.17.28 · 긴급 글 발송 경로 그대로)
 * v2.17.27: 🛡️ 후면 카메라 47곳 방향·로직 완공 — 서버 통신 변경 없음(버전 표기만 v2.17.27 · 긴급 글 발송 경로 그대로)
 * v2.17.26: 🔊 후면 카메라 안내 멘트 변경 + 말 끊김 방지 — 서버 통신 변경 없음(버전 표기만 v2.17.26 · 긴급 글 발송 경로 그대로)
 * v2.17.25: 🔧 긴급 버튼 마이크 pointerdown → click 전환 + 진단 한 줄 — 서버 통신 변경 없음(버전 표기만 v2.17.25 · 긴급 글 발송 경로 그대로)
 * v2.17.24: 🧹 긴급 시트 확인 버튼 제거 — 서버 통신 변경 없음(버전 표기만 v2.17.24 · 긴급 글 발송 경로 그대로)
 * v2.17.23: ⚡ 긴급 말 끝나면 바로 게시 — 서버 통신 변경 없음(버전 표기만 v2.17.23 · 긴급 글 발송 경로 그대로)
 * v2.17.22: ⏱️ 긴급 30초 쿨다운 + 🎤 먼 거리 음성 인식 보강 — 서버 통신 변경 없음(버전 표기만 v2.17.22 · 긴급 글 발송 경로 그대로 · 서버 트리거는 마이그레이션 SQL 별도)
 * v2.17.21: 🚨 긴급 말로 확인·음성 인식 정밀 수리 — 서버 통신 변경 없음(버전 표기만 v2.17.21 · 긴급 글 발송 경로 그대로)
 * v2.17.20: 🧹 후면 단속카메라 카드의 긴 출처·한계 설명 두 문단 제거 — 서버 통신 변경 없음(버전 표기만 v2.17.20)
 * v2.17.19: 🎤 음성 정확도·말로 확인 — 서버 통신 변경 없음(버전 표기만 v2.17.19 · 긴급 글 발송 경로 그대로)
 * v2.17.18: 🧹 후면 단속카메라 카드에서 '내가 추가한 후면 카메라' 직접 추가·관리 제거 — 서버 통신 변경 없음(버전 표기만 v2.17.18)
 * v2.17.17: 🗺️ 동선 보기 실제 도로 지도(OpenStreetMap 무료 타일) — 서버 통신 변경 없음(버전 표기만 v2.17.17 · 타일은 브라우저가 직접 받음)
 * v2.17.16: 🗑️ 채팅방 개인 삭제 — 서버 통신 변경 없음(버전 표기만 v2.17.16 · 개인 삭제는 기기 localStorage 에서만 숨김)
 * v2.17.15: 📍 지역별 긴급 알림 — sendUrgentPushRequest 가 호출 body 에 `scope`(올린 사람의 기본 지역 범위, 예: 춘천·서울)를 함께 넘긴다 · record.region 은 범위가 앞에 붙은 값('춘천 온의동 사거리') · 서버 send-urgent-push 가 같은 지역 구독자에게만 발송
 * v2.17.14: 🚨 긴급 버튼 사용 설명서 — 서버 통신 변경 없음(버전 표기만 v2.17.14)
 * v2.17.13: 🔊 새 버전 안내 음성 — 서버 통신 변경 없음(버전 표기만 v2.17.13)
 * v2.17.12: 🗑️ 알림함 전체 삭제 — 서버 통신 변경 없음(버전 표기만 v2.17.12)
 * v2.17.11: 🛵 주소 안내 음성 끝난 뒤 자동 이동 — 서버 통신 변경 없음(버전 표기만 v2.17.11)
 * v2.17.10: ⏱️ 긴급 확인 시트 쿨다운 카운트다운·버튼 정리 — 서버 통신 변경 없음(버전 표기만 v2.17.10)
 * v2.17.9: 💌 초대 카톡 공유 링크 누락 수정 — 서버 통신 변경 없음(버전 표기만 v2.17.9)
 * v2.17.8: 🚨 긴급 버튼 반응·음성 인식 개선 — 서버 통신 변경 없음(버전 표기만 v2.17.8)
 * v2.17.6: 📱 화면 켜짐 유지(Wake Lock) 추가 — 서버 통신 변경 없음(버전 표기만 v2.17.6)
 * v2.17.5: 🔊 오디오 잠금(터치 전 무음) 보강 — 서버 통신 변경 없음(버전 표기만 v2.17.5)
 * v2.17.4: 🔇 후면 카메라 '띵동!'·음성 무음 고착 버그 수정 — 서버 통신 변경 없음(버전 표기만 v2.17.4)
 * v2.17.3: 🚨 긴급 단속 알림 STT 중복 정리 · '띵동!' → 0.45초 뒤 음성 — 서버 통신 변경 없음(버전 표기만 v2.17.3)
 * v2.17.2: 🤖 메인 홈 오토바이 그림 우측 하단 AI 전화 버튼(#heroAiCallBtn) 제거 — 서버 통신 변경 없음(버전 표기만 v2.17.2 · insertAiCallRequest·claimAiCallRequests 그대로)
 * v2.17.1: 🤖 AI 전화 버튼을 메인 홈 오토바이 그림 우측 하단(#heroAiCallBtn)에도 추가 — 서버 통신 변경 없음(버전 표기만 v2.17.1)
 * v2.17.0: 🤖 AI 전화 하기 — insertAiCallRequest(ai_call_requests INSERT · status='pending' · 개인정보 없음)
 *          · claimAiCallRequests(POST /rest/v1/rpc/claim_ai_call_requests · 예약 점검 check.sh 용)
 * v2.16.8: 🔊 후면 카메라 안내 음성 멘트 변경 — 서버 통신 변경 없음(버전 표기만 v2.16.8)
 * v2.16.7: 🔔 후면 카메라 알림 예고음 '띵동!' + 최대 음량 음성 — 서버 통신 변경 없음(버전 표기만 v2.16.7)
 * v2.16.6: 후면 카메라 방향 필터 정정(반대 차선 오알림 수정) — 서버 통신 변경 없음(버전 표기만 v2.16.6)
 * v2.16.5: '공지' 카테고리도 정규화에서 보존 (알림함 공지 분류용 · 기존 9종 카테고리는 그대로)
 * Supabase REST(Auth + PostgREST) 호출용 순수 함수 모음 — 무거운 SDK 없이 fetch 로만 동작.
 * v2.16.3: 🚨 긴급 글 INSERT 성공 직후 send-urgent-push Edge Function 직접 호출 요청 빌더 추가
 *          · 긴급 글만 Prefer: return=representation (anon 조회 가능한 열만 select) → 만든 행(id·created_at)을 받는다
 *          · Database Webhook 이 안 불리는 경우를 대비한 클라이언트 직접 발송 (fire-and-forget · apikey 불필요)
 *
 *  - 설정: { url: 'https://xxxx.supabase.co', anonKey: 'eyJ...' }  (anon public 키만! service_role 금지)
 *  - 공개 조회: 뷰 public_ads (승인 + 게시기간 + 연락처 공개 여부 마스킹)
 *  - 신청: ads 테이블에 status='pending' 으로 INSERT (RLS 가 pending 외 INSERT 차단)
 *  - 관리자: Supabase Auth 이메일+비밀번호 로그인 → access_token 으로 전체 조회/상태변경/삭제
 *  - 동네 정보방(community_posts / community_reports):
 *      · 공개 조회(anon): hidden=false 최근 글
 *      · 올리기(anon): category/region/body 만 INSERT (RLS 가 report_count=0, hidden=false 강제)
 *      · 신고(anon): community_reports 에 INSERT → DB 트리거가 report_count 증가·3회 이상 자동 숨김
 *      · 관리자(authenticated): 전체 조회 / 삭제(DELETE) / 숨김(PATCH)
 *      · photo_url 은 https/http 이미지 주소만 허용 (javascript:·data: 금지). 서버 사진 공유는
 *        supabase/schema.sql 의 community-photos Storage 버킷 안내를 참고.
 */
(function (root) {
  'use strict';

  var adsApi = function () { return root.RiderAds || null; };
  var photosApi = function () { return root.RiderPhotos || null; };

  function cleanPhotoUrl(raw) {
    var Ph = photosApi();
    if (Ph && Ph.safePhotoUrl) return Ph.safePhotoUrl(raw);
    var s = String(raw == null ? '' : raw).trim().replace(/[\u0000-\u001F\u007F\s]+/g, '');
    if (!s || s.length > 500) return '';
    return /^https?:\/\/[^\s<>"'\/]+(?:\/[^\s<>"']*)?$/i.test(s) ? s : '';
  }

  function normalizeBaseUrl(url) {
    var s = String(url == null ? '' : url).trim().replace(/\/+$/, '');
    if (!/^https:\/\/[a-z0-9][a-z0-9.\-]*\.[a-z]{2,}(?::\d+)?(?:[\/#?][^\s<>"']*)?$/i.test(s)) return '';
    return s;
  }

  function cleanAnonKey(key) {
    return String(key == null ? '' : key).trim().replace(/\s+/g, '');
  }

  /** Supabase 연결이 설정됐는지. (URL 이 https 이고 anon key 가 있어야 함) */
  function isConfigured(config) {
    if (!config) return false;
    var base = normalizeBaseUrl(config.url);
    var key = cleanAnonKey(config.anonKey);
    return !!(base && key.length >= 20);
  }

  /** 신형 Supabase API 키(sb_publishable_ / sb_secret_)는 JWT 가 아니라서
   *  Authorization: Bearer 에 넣지 않고 apikey 헤더에만 보낸다.
   *  로그인한 관리자 토큰(access_token)은 기존처럼 Authorization: Bearer 로 보낸다. */
  function isOpaqueKey(key) {
    return /^sb_/i.test(String(key || ''));
  }

  function authHeaders(anonKey, token) {
    var headers = {
      'apikey': anonKey,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    if (token) {
      headers['Authorization'] = 'Bearer ' + token;
    } else if (!isOpaqueKey(anonKey)) {
      // 예전 anon JWT 키는 Authorization 헤더도 함께 보내야 한다.
      headers['Authorization'] = 'Bearer ' + anonKey;
    }
    return headers;
  }

  /* ───────────── Auth ───────────── */

  function signInRequest(config, email, password) {
    var base = normalizeBaseUrl(config && config.url);
    return {
      url: base + '/auth/v1/token?grant_type=password',
      options: {
        method: 'POST',
        headers: { 'apikey': cleanAnonKey(config && config.anonKey), 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email: String(email == null ? '' : email).trim(), password: String(password == null ? '' : password) })
      }
    };
  }

  function refreshRequest(config, refreshToken) {
    var base = normalizeBaseUrl(config && config.url);
    return {
      url: base + '/auth/v1/token?grant_type=refresh_token',
      options: {
        method: 'POST',
        headers: { 'apikey': cleanAnonKey(config && config.anonKey), 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ refresh_token: String(refreshToken || '') })
      }
    };
  }

  function parseAuthResponse(json, nowMs) {
    var now = nowMs || Date.now();
    if (!json || !json.access_token) {
      var msg = (json && (json.error_description || json.msg || json.message || json.error)) || '로그인에 실패했어요. 이메일과 비밀번호를 확인해 주세요.';
      if (/invalid login credentials/i.test(String(msg))) msg = '이메일 또는 비밀번호가 맞지 않아요.';
      return { ok: false, message: String(msg) };
    }
    var expiresIn = Number(json.expires_in) || 3600;
    return {
      ok: true,
      session: {
        accessToken: String(json.access_token),
        refreshToken: String(json.refresh_token || ''),
        email: String((json.user && json.user.email) || json.email || ''),
        expiresAt: now + expiresIn * 1000
      }
    };
  }

  /* ───────────── 광고 테이블 ───────────── */

  function safeId(id) {
    var s = String(id == null ? '' : id);
    if (!/^[a-zA-Z0-9_\-]{1,80}$/.test(s)) return '';
    return s;
  }

  function insertAdRequest(config, adData) {
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    var body = {
      shop_name: adData.shop_name,
      message: adData.message,
      region: adData.region || '',
      contact: adData.contact || '',
      contact_public: !!adData.contact_public,
      link_url: adData.link_url || '',
      start_date: adData.start_date,
      end_date: adData.end_date,
      status: 'pending'
    };
    return {
      url: base + '/rest/v1/ads',
      options: {
        method: 'POST',
        headers: Object.assign(authHeaders(key, null), { 'Prefer': 'return=minimal' }),
        body: JSON.stringify(body)
      }
    };
  }

  /** 공개용: 승인+게시기간 내 광고 (연락처는 contact_public=true 일 때만 보임) */
  function publicAdsRequest(config) {
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/public_ads?select=*&order=created_at.desc&limit=30',
      options: { method: 'GET', headers: authHeaders(key, null) }
    };
  }

  function adminAdsRequest(config, accessToken) {
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/ads?select=*&order=created_at.desc&limit=100',
      options: { method: 'GET', headers: authHeaders(key, accessToken) }
    };
  }

  function updateStatusRequest(config, accessToken, id, status) {
    var sid = safeId(id);
    if (!sid) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/ads?id=eq.' + encodeURIComponent(sid),
      options: {
        method: 'PATCH',
        headers: Object.assign(authHeaders(key, accessToken), { 'Prefer': 'return=minimal' }),
        body: JSON.stringify({ status: status })
      }
    };
  }

  function deleteAdRequest(config, accessToken, id) {
    var sid = safeId(id);
    if (!sid) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/ads?id=eq.' + encodeURIComponent(sid),
      options: { method: 'DELETE', headers: authHeaders(key, accessToken) }
    };
  }

  /** DB 행 하나를 화면용 광고 객체로 정리한다 (위험 링크 차단, 상태값 검증 포함).
   *  - 공개 뷰 public_ads 행에는 status · contact_public 열이 없다(뷰가 이미 approved·게시기간 내 행만 내보내고,
   *    contact_public=false 면 contact 를 null 로 가림). 그래서 status 가 없으면 'approved', contact_public 이 없으면
   *    마스킹되지 않은 contact 가 있는지로 공개 여부를 판단한다. (v2.16.0 전수 점검에서 수정) */
  function normalizeAdRow(row) {
    if (!row || typeof row !== 'object') return null;
    var A = adsApi();
    var statuses = ['pending', 'approved', 'rejected', 'paused'];
    var status = (row.status === undefined || row.status === null)
      ? 'approved'
      : (statuses.indexOf(row.status) >= 0 ? row.status : 'pending');
    var clean = A ? A.cleanLine : function (s, m) { s = String(s == null ? '' : s).trim(); return m && s.length > m ? s.slice(0, m) : s; };
    var urlOk = A ? A.sanitizeUrl : function (u) { return /^https?:\/\/[^\s<>"']+$/i.test(String(u || '')) ? String(u) : ''; };
    var contactText = row.contact == null ? '' : clean(row.contact, 40);
    var contactPublic = (row.contact_public === undefined || row.contact_public === null)
      ? !!contactText
      : !!row.contact_public;
    return {
      id: String(row.id || ''),
      shop_name: clean(row.shop_name, 60),
      message: clean(row.message, 200),
      region: clean(row.region, 20),
      contact: contactText,
      contact_public: contactPublic,
      link_url: urlOk(row.link_url || ''),
      start_date: String(row.start_date || '').slice(0, 10),
      end_date: String(row.end_date || '').slice(0, 10),
      status: status,
      created_at: String(row.created_at || '')
    };
  }

  function parseAds(json) {
    if (!Array.isArray(json)) return [];
    var out = [];
    for (var i = 0; i < json.length; i++) {
      var ad = normalizeAdRow(json[i]);
      if (ad && ad.shop_name && ad.message) out.push(ad);
    }
    return out;
  }

  /* ───────────── 동네 정보방 테이블 ───────────── */

  var COMMUNITY_CATEGORIES = ['콜 많음', '도로 막힘', '단속 주의', '노면 미끄러움', '기타', '배민', '쿠팡', '장비', '사고·보험'];
  var COMMUNITY_COMMENT_MAX = 60;
  var COMMUNITY_MAX_NICK = 12;
  // v2.16.3: 긴급 글 INSERT 뒤 돌려받을 열 (anon SELECT 권한이 있는 열만 — urgent_token 은 SELECT 권한이 없으므로 절대 넣지 않는다)
  var URGENT_ROW_SELECT = 'id,category,region,body,nickname,photo_url,urgent,created_at';

  function cleanText(raw, max) {
    var A = adsApi();
    if (A && A.cleanLine) return A.cleanLine(raw, max);
    var s = String(raw == null ? '' : raw)
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/[<>&]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return (max && s.length > max) ? s.slice(0, max) : s;
  }

  function normalizeCommunityRow(row) {
    if (!row || typeof row !== 'object') return null;
    var A = adsApi();
    var clean = A ? A.cleanLine : function (s, m) { s = String(s == null ? '' : s).replace(/[<>&]/g, '').replace(/\s+/g, ' ').trim(); return m && s.length > m ? s.slice(0, m) : s; };
    // v2.16.5: '공지' 카테고리도 그대로 보존 (알림함에서 공지로 분류) · 그 외 모르는 카테고리는 기타
    var rawCat = String(row.category || '');
    var cat = (rawCat === '공지' || COMMUNITY_CATEGORIES.indexOf(rawCat) >= 0) ? rawCat : '기타';
    var body = clean(row.body, 80);
    if (!body) return null;
    var rc = Number(row.report_count) || 0;
    var lc = Number(row.likes_count) || 0;
    return {
      id: safeId(row.id),
      category: cat,
      region: clean(row.region, 20),
      body: body,
      nickname: clean(row.nickname, COMMUNITY_MAX_NICK),
      photo: cleanPhotoUrl(row.photo_url || ''),
      likes_count: lc > 0 ? Math.floor(lc) : 0,
      comments: [],
      report_count: rc > 0 ? Math.floor(rc) : 0,
      hidden: !!row.hidden,
      urgent: row.urgent === true,   // v2.13.0 🚨 긴급 단속 알림 (컬럼이 없으면 undefined → false 로 안전하게 무시)
      created_at: String(row.created_at || '')
    };
  }

  function parseCommunityPosts(json) {
    if (!Array.isArray(json)) return [];
    var out = [];
    for (var i = 0; i < json.length; i++) {
      var p = normalizeCommunityRow(json[i]);
      if (p && p.id) out.push(p);
    }
    return out;
  }

  /** 공개 조회: 숨김 아닌 최근 글 (RLS 도 hidden=false·최근 7일만 허용)
   *  opts.includeUrgent=true 이면 v2.13.0 의 urgent 컬럼도 함께 읽는다.
   *  (서버에 urgent 컬럼이 아직 없으면 400 이 나므로 앱이 옵션 없이 한 번 더 조회해 일반 글로 처리한다) */
  function publicCommunityPostsRequest(config, opts) {
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    var cols = 'id,category,region,body,nickname,photo_url,likes_count,report_count,hidden,created_at';
    if (opts && opts.includeUrgent) cols += ',urgent';
    return {
      url: base + '/rest/v1/community_posts?select=' + cols + '&hidden=eq.false&order=created_at.desc&limit=30',
      options: { method: 'GET', headers: authHeaders(key, null) }
    };
  }

  /** 새 글 올리기 (anon). report_count/hidden/likes_count 는 보내지 않는다(기본값 0/false, RLS 가 강제).
   *  v2.13.0: postData.urgent === true 이면 urgent=true, urgent_token(기기 토큰)을 함께 보낸다.
   *  서버에 urgent 컬럼이 없으면 앱이 urgent 를 빼고 다시 보내 일반 글로 저장한다. */
  function insertCommunityPostRequest(config, postData) {
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    var urgent = !!(postData && postData.urgent === true);
    var cat = COMMUNITY_CATEGORIES.indexOf(String(postData && postData.category || '')) >= 0 ? String(postData.category) : '기타';
    if (urgent) cat = '단속 주의';   // 긴급은 항상 '단속 주의' 카테고리로
    var body = {
      category: cat,
      region: String(postData && postData.region || '').slice(0, 20),
      body: String(postData && postData.body || '').slice(0, 80)
    };
    var nick = cleanText(postData && postData.nickname, COMMUNITY_MAX_NICK);
    if (nick) body.nickname = nick;
    var photo = cleanPhotoUrl(postData && postData.photo_url);
    if (photo) body.photo_url = photo; // https/http 이미지 주소만. data:/javascript: 는 버린다.
    if (urgent) {
      body.urgent = true;
      var tok = cleanText(postData && postData.urgent_token, 80);
      if (tok) body.urgent_token = tok;
    }
    // v2.16.3: 긴급 글은 INSERT 성공 직후 send-urgent-push Edge Function 에 넘길 만든 행(id·created_at 등)이 필요하다.
    //   → 긴급일 때만 Prefer: return=representation + anon 조회 가능한 열만 select (일반 글은 예전처럼 return=minimal).
    var wantRow = urgent;
    var url = base + '/rest/v1/community_posts';
    if (wantRow) url += '?select=' + URGENT_ROW_SELECT;
    return {
      url: url,
      options: {
        method: 'POST',
        headers: Object.assign(authHeaders(key, null), { 'Prefer': wantRow ? 'return=representation' : 'return=minimal' }),
        body: JSON.stringify(body)
      }
    };
  }

  /** INSERT ... Prefer: return=representation 응답(배열 또는 객체)에서 만든 행 하나를 꺼낸다. 없으면 null. */
  function parseInsertedRow(json) {
    if (Array.isArray(json)) return (json[0] && typeof json[0] === 'object') ? json[0] : null;
    return (json && typeof json === 'object') ? json : null;
  }

  /* ───────────── v2.16.3 🚨 긴급 푸시 직접 발송 (send-urgent-push Edge Function) ─────────────
   *  · Database Webhook 이 안 불리는 경우를 대비해, 긴급 글 INSERT 성공 직후 앱에서도 한 번 더 호출한다.
   *  · apikey 불필요(--no-verify-jwt) · 헤더는 Content-Type: application/json 만.
   *  · fire-and-forget — 이 호출이 실패해도 글 올리기는 이미 성공 (호출부에서 console.warn 만).
   *  · Edge Function 은 record.urgent === true 이면 바로 발송한다 (id 는 알림 data.postId 로만 쓰임). */
  function sendUrgentPushRequest(config, createdRow) {
    var base = normalizeBaseUrl(config && config.url);
    var row = (createdRow && typeof createdRow === 'object') ? createdRow : {};
    var postId = safeId(row.id) || '';
    var created = String(row.created_at || '').trim();
    if (!created) created = new Date().toISOString();
    var record = {
      id: postId,
      category: '단속 주의',
      region: cleanText(row.region, 20),
      body: cleanText(row.body, 80),
      nickname: cleanText(row.nickname, COMMUNITY_MAX_NICK),
      urgent: true,
      created_at: created
    };
    // v2.17.15: 지역별 긴급 알림 — 올린 사람의 기본 지역 범위(scope)를 함께 넘긴다 (서버가 같은 지역 구독자에게만 발송)
    var scope = cleanText(row.scope, 20);
    // v2.25.13: 보낸 폰(이 기기)의 웹푸시 구독 endpoint — 서버(send-urgent-push)가 이 구독에는 보내지 않는다 (보낸 폰 재울림 0)
    var excludeEndpoint = cleanText(row.excludeEndpoint, 500);
    if (!/^https:\/\//i.test(excludeEndpoint) || excludeEndpoint.length < 20) excludeEndpoint = '';
    return {
      url: base + '/functions/v1/send-urgent-push',
      options: {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: postId, record: record, scope: scope, excludeEndpoint: excludeEndpoint })
      }
    };
  }

  /** 좋아요 ±1 (anon 은 UPDATE 불가 → security definer RPC bump_community_like) */
  function bumpCommunityLikeRequest(config, postId, delta) {
    var sid = safeId(postId);
    if (!sid) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/rpc/bump_community_like',
      options: {
        method: 'POST',
        headers: authHeaders(key, null),
        body: JSON.stringify({ p_post_id: sid, p_delta: (Number(delta) < 0 ? -1 : 1) })
      }
    };
  }

  /* ───────────── 동네 정보방 댓글 (community_comments) ───────────── */

  function normalizeCommunityComment(row) {
    if (!row || typeof row !== 'object') return null;
    var A = adsApi();
    var clean = A ? A.cleanLine : function (s, m) { s = String(s == null ? '' : s).replace(/[<>&]/g, '').replace(/\s+/g, ' ').trim(); return m && s.length > m ? s.slice(0, m) : s; };
    var body = clean(row.body, COMMUNITY_COMMENT_MAX);
    if (!body) return null;
    return {
      id: safeId(row.id),
      post_id: safeId(row.post_id),
      nickname: clean(row.nickname, COMMUNITY_MAX_NICK) || '라이더',
      body: body,
      hidden: !!row.hidden,
      created_at: String(row.created_at || ''),
      mine: false
    };
  }

  /** 여러 글의 댓글을 한 번에 조회해 { post_id: [댓글...] } 로 묶는다. */
  function parseCommunityComments(json) {
    var out = {};
    if (!Array.isArray(json)) return out;
    for (var i = 0; i < json.length; i++) {
      var c = normalizeCommunityComment(json[i]);
      if (!c || !c.id || !c.post_id) continue;
      if (!out[c.post_id]) out[c.post_id] = [];
      out[c.post_id].push(c);
    }
    return out;
  }

  function publicCommunityCommentsRequest(config, postIds) {
    var ids = [];
    if (Array.isArray(postIds)) {
      for (var i = 0; i < postIds.length && ids.length < 30; i++) {
        var sid = safeId(postIds[i]);
        if (sid) ids.push(sid);
      }
    }
    if (!ids.length) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/community_comments?select=id,post_id,nickname,body,hidden,created_at&post_id=in.(' + ids.join(',') + ')&hidden=eq.false&order=created_at.asc&limit=200',
      options: { method: 'GET', headers: authHeaders(key, null) }
    };
  }

  /** 댓글 달기 (anon). client_token 은 자기 댓글 삭제 RPC 확인용으로만 쓰고 조회 열에서는 뺀다. */
  function insertCommunityCommentRequest(config, data) {
    var pid = safeId(data && data.post_id);
    if (!pid) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    var body = {
      post_id: pid,
      nickname: cleanText(data && data.nickname, COMMUNITY_MAX_NICK),
      body: cleanText(data && data.body, COMMUNITY_COMMENT_MAX),
      client_token: String(data && data.client_token || '').slice(0, 80)
    };
    if (!body.body) return null;
    return {
      url: base + '/rest/v1/community_comments',
      options: {
        method: 'POST',
        headers: Object.assign(authHeaders(key, null), { 'Prefer': 'return=representation' }),
        body: JSON.stringify(body)
      }
    };
  }

  /** 자기 댓글 삭제 (anon, 작성 기기 토큰이 맞을 때만 security definer RPC 가 지운다) */
  function deleteCommunityCommentRpcRequest(config, commentId, token) {
    var cid = safeId(commentId);
    if (!cid) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/rpc/delete_community_comment',
      options: {
        method: 'POST',
        headers: authHeaders(key, null),
        body: JSON.stringify({ p_comment_id: cid, p_token: String(token || '') })
      }
    };
  }

  /** 관리자: 댓글 삭제 */
  function deleteCommunityCommentRequest(config, accessToken, id) {
    var cid = safeId(id);
    if (!cid) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/community_comments?id=eq.' + encodeURIComponent(cid),
      options: { method: 'DELETE', headers: authHeaders(key, accessToken) }
    };
  }

  /** 신고 접수 (anon): community_reports 에 INSERT → DB 트리거가 report_count +1, 3회 이상이면 자동 숨김 */
  function reportCommunityPostRequest(config, postId, reason) {
    var sid = safeId(postId);
    if (!sid) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/community_reports',
      options: {
        method: 'POST',
        headers: Object.assign(authHeaders(key, null), { 'Prefer': 'return=minimal' }),
        body: JSON.stringify({ post_id: sid, reason: String(reason || '부적절한 정보').slice(0, 200) })
      }
    };
  }

  /** 관리자: 숨김 포함 전체 목록 */
  function adminCommunityPostsRequest(config, accessToken) {
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/community_posts?select=id,category,region,body,nickname,photo_url,likes_count,report_count,hidden,created_at&order=created_at.desc&limit=100',
      options: { method: 'GET', headers: authHeaders(key, accessToken) }
    };
  }

  /** 관리자: 글 삭제 (신고 내역도 cascade 삭제) */
  function deleteCommunityPostRequest(config, accessToken, id) {
    var sid = safeId(id);
    if (!sid) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/community_posts?id=eq.' + encodeURIComponent(sid),
      options: { method: 'DELETE', headers: authHeaders(key, accessToken) }
    };
  }

  /** 관리자: 글 숨김/숨김 해제 */
  function hideCommunityPostRequest(config, accessToken, id, hidden) {
    var sid = safeId(id);
    if (!sid) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/community_posts?id=eq.' + encodeURIComponent(sid),
      options: {
        method: 'PATCH',
        headers: Object.assign(authHeaders(key, accessToken), { 'Prefer': 'return=minimal' }),
        body: JSON.stringify({ hidden: hidden !== false })
      }
    };
  }

  /* ───────────── v2.15.0 📲 Web Push 구독 (push_subscriptions) ─────────────
   *  · anon 은 INSERT / PATCH(endpoint 기준) / DELETE(endpoint 기준) 만 가능
   *  · SELECT 정책이 없어 anon 은 endpoint 목록을 절대 조회할 수 없다 (service_role 만 조회) */
  function pushSubscriptionBody(sub, region) {
    if (!sub || typeof sub !== 'object') return null;
    // v2.16.1 긴급 수정: 실제 브라우저 PushSubscription 은 .keys 가 undefined 이고 toJSON() 모두 부른 뒤
    //   { endpoint, keys: { p256dh, auth } } 가 나온다. (실제 폰에서 '알림 구독 정보를 만들지 못했어요' 100% 원인)
    var src = sub;
    if (typeof sub.toJSON === 'function') {
      try { src = sub.toJSON() || sub; } catch (e) { src = sub; }
    }
    var endpoint = String(src.endpoint || sub.endpoint || '').trim();
    if (!/^https:\/\//i.test(endpoint) || endpoint.length < 20 || endpoint.length > 500) return null;
    var keys = (src.keys && typeof src.keys === 'object') ? src.keys : ((sub.keys && typeof sub.keys === 'object') ? sub.keys : {});
    var p256dh = String(src.p256dh || sub.p256dh || keys.p256dh || '').trim().slice(0, 200);
    var auth = String(src.auth || sub.auth || keys.auth || '').trim().slice(0, 100);
    if (!p256dh || !auth) return null;
    return {
      endpoint: endpoint,
      p256dh: p256dh,
      auth: auth,
      region: cleanText(region, 20),
      enabled: true
    };
  }

  function insertPushSubscriptionRequest(config, sub, region) {
    var body = pushSubscriptionBody(sub, region);
    if (!body) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/push_subscriptions',
      options: {
        method: 'POST',
        headers: Object.assign(authHeaders(key, null), { 'Prefer': 'return=minimal' }),
        body: JSON.stringify(body)
      }
    };
  }

  function updatePushSubscriptionRequest(config, sub, region) {
    var body = pushSubscriptionBody(sub, region);
    if (!body) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/push_subscriptions?endpoint=eq.' + encodeURIComponent(body.endpoint),
      options: {
        method: 'PATCH',
        headers: Object.assign(authHeaders(key, null), { 'Prefer': 'return=minimal' }),
        body: JSON.stringify({ p256dh: body.p256dh, auth: body.auth, region: body.region, enabled: true, updated_at: new Date().toISOString() })
      }
    };
  }

  function deletePushSubscriptionRequest(config, endpoint) {
    var ep = String(endpoint || '').trim();
    if (!ep) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/push_subscriptions?endpoint=eq.' + encodeURIComponent(ep),
      options: { method: 'DELETE', headers: authHeaders(key, null) }
    };
  }

  /* ───────────── v2.17.0 🤖 AI 전화 하기 (ai_call_requests) ─────────────
   *  · anon 은 INSERT 만 가능 (요청 목록 조회 불가)
   *  · 예약 점검(check.sh)이 POST /rest/v1/rpc/claim_ai_call_requests 로
   *    대기 중(pending) 요청을 원자적으로 가져가며 handled 로 표시한다 */
  function insertAiCallRequest(config) {
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/ai_call_requests',
      options: {
        method: 'POST',
        headers: Object.assign(authHeaders(key, null), { 'Prefer': 'return=minimal' }),
        body: JSON.stringify({ status: 'pending' })
      }
    };
  }

  function claimAiCallRequests(config) {
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/rpc/claim_ai_call_requests',
      options: {
        method: 'POST',
        headers: authHeaders(key, null),
        body: JSON.stringify({})
      }
    };
  }

  /* ───────────── v2.19.0 🙋 동네 심부름 (errand_requests) ─────────────
   *  · 공개 목록(list_errand_requests RPC): phone·pickup_detail·dropoff_detail·requester_token·
   *    rider_token·rider_phone 은 내려오지 않는다 — has_phone·has_pickup_detail·has_dropoff_detail·
   *    vehicle_type 만 공개. (다른 사람의 연락처를 공개 SELECT 로 절대 내려주지 않는다)
   *  · 비공개 값(phone·상세 주소·라이더 연락처)은 ① accept_errand_request 를 성공한 라이더의
   *    반환값 ② 요청자 토큰으로 확인하는 get_my_errand_contact 반환값에만 들어 있다.
   *  · 결제·수수료 없음(앱은 연결만) · 수고비 = 기본 5,000원 + 2km 초과 1km당 1,000원(500원 단위 반올림).
   *  · 실거리: Nominatim 검색(무료·HTTPS) → OSRM route/v1/driving(무료·HTTPS) — 요청자가 버튼을
   *    누를 때만 호출하고, 상세 동·호수는 빼고 동/도로명까지만 질의한다.
   */
  var ERRAND_VEHICLES = ['any', 'bike', 'car'];
  var ERRAND_FEE_BASE = 5000;
  var ERRAND_FEE_BASE_KM = 2;
  var ERRAND_FEE_PER_KM = 1000;
  var ERRAND_FEE_STEP = 500;
  var ERRAND_FEE_MAX = 500000;

  function cleanErrandField(raw, max) {
    var s = String(raw == null ? '' : raw)
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return (max && s.length > max) ? s.slice(0, max) : s;
  }

  function errandVehicleOf(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase();
    return ERRAND_VEHICLES.indexOf(s) >= 0 ? s : 'any';
  }

  function errandFeeKrw(raw) {
    var n = Math.round(Number(raw) || 0);
    if (!isFinite(n) || n < 0) return 0;
    return n > ERRAND_FEE_MAX ? ERRAND_FEE_MAX : n;
  }

  function errandDistanceKm(raw) {
    if (raw === null || raw === undefined || raw === '') return null;
    var n = Number(raw);
    if (!isFinite(n) || n <= 0 || n > 999) return null;
    return Math.round(n * 100) / 100;
  }

  /** 실거리(km)로 참고용 수고비 계산: 기본 5,000원 + 2km 초과 1km당 1,000원 (500원 단위 반올림) */
  function estimateErrandFee(distanceKm) {
    var km = Number(distanceKm);
    if (!isFinite(km) || km <= 0) return ERRAND_FEE_BASE;
    var extra = Math.max(0, km - ERRAND_FEE_BASE_KM);
    var raw = ERRAND_FEE_BASE + extra * ERRAND_FEE_PER_KM;
    var rounded = Math.round(raw / ERRAND_FEE_STEP) * ERRAND_FEE_STEP;
    if (rounded < ERRAND_FEE_BASE) rounded = ERRAND_FEE_BASE;
    return rounded > ERRAND_FEE_MAX ? ERRAND_FEE_MAX : rounded;
  }

  /** 목록 행 → 화면용 객체. opts.private === true 인 accept 반환값에서만 비공개 값(phone·상세 주소)을 읽는다. */
  function normalizeErrandRow(row, opts) {
    if (!row || typeof row !== 'object') return null;
    var id = String(row.id || '').trim();
    if (!/^[a-f0-9\-]{8,40}$/i.test(id)) return null;
    var status = String(row.status || '');
    if (['open', 'accepted', 'done', 'cancelled'].indexOf(status) < 0) status = 'open';
    var pickup = cleanErrandField(row.pickup, 60);
    var dropoff = cleanErrandField(row.dropoff, 60);
    var body = cleanErrandField(row.body, 240);
    if (!pickup || !dropoff || !body) return null;
    var out = {
      id: id,
      region: cleanErrandField(row.region, 20),
      pickup: pickup,
      dropoff: dropoff,
      body: body,
      fee_krw: errandFeeKrw(row.fee_krw),
      distance_km: errandDistanceKm(row.distance_km),
      status: status,
      vehicle_type: errandVehicleOf(row.vehicle_type),
      created_at: String(row.created_at || ''),
      expires_at: String(row.expires_at || ''),
      has_phone: row.has_phone === true,
      has_pickup_detail: row.has_pickup_detail === true,
      has_dropoff_detail: row.has_dropoff_detail === true,
      phone: '',
      pickup_detail: '',
      dropoff_detail: '',
      rider_phone: '',
      rider_name: ''
    };
    if (opts && opts.private === true) {
      out.phone = cleanErrandField(row.phone, 30);
      out.pickup_detail = cleanErrandField(row.pickup_detail, 120);
      out.dropoff_detail = cleanErrandField(row.dropoff_detail, 120);
      out.rider_phone = cleanErrandField(row.rider_phone, 30);
      out.rider_name = cleanErrandField(row.rider_name, 30);   // v2.24.0: 요청자 본인(get_my_errand_contact) 응답에만 들어온다
    }
    return out;
  }

  /** 공개 목록 응답 — 비공개 값(phone·상세 주소·토큰)은 읽지 않는다 */
  function parseErrandRequests(json) {
    var out = [];
    if (!Array.isArray(json)) return out;
    for (var i = 0; i < json.length; i++) {
      var r = normalizeErrandRow(json[i]);
      if (r) out.push(r);
    }
    return out;
  }

  /** accept_errand_request / get_my_errand_contact 등 비공개 값이 오는 응답 전용 */
  function parsePrivateErrandRows(json) {
    var out = [];
    if (!Array.isArray(json)) return out;
    for (var i = 0; i < json.length; i++) {
      var r = normalizeErrandRow(json[i], { private: true });
      if (r) out.push(r);
    }
    return out;
  }

  function errandToken(raw) {
    var t = String(raw == null ? '' : raw).trim().slice(0, 100);
    return t.length >= 8 ? t : '';
  }

  function listErrandRequestsRequest(config, limit) {
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    var n = Math.round(Number(limit) || 30);
    if (n < 1) n = 1;
    if (n > 50) n = 50;
    return {
      url: base + '/rest/v1/rpc/list_errand_requests',
      options: { method: 'POST', headers: authHeaders(key, null), body: JSON.stringify({ p_limit: n }) }
    };
  }

  function createErrandRequest(config, data) {
    var d = data || {};
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    var token = errandToken(d.requester_token);
    if (!token) return null;
    var body = {
      p_region: cleanErrandField(d.region, 20),
      p_pickup: cleanErrandField(d.pickup, 60),
      p_dropoff: cleanErrandField(d.dropoff, 60),
      p_body: cleanErrandField(d.body, 240),
      p_fee_krw: errandFeeKrw(d.fee_krw),
      p_distance_km: errandDistanceKm(d.distance_km),
      p_phone: cleanErrandField(d.phone, 30),
      p_requester_token: token,
      p_pickup_detail: cleanErrandField(d.pickup_detail, 120),
      p_dropoff_detail: cleanErrandField(d.dropoff_detail, 120),
      p_vehicle_type: errandVehicleOf(d.vehicle_type)
    };
    return {
      url: base + '/rest/v1/rpc/create_errand_request',
      options: { method: 'POST', headers: authHeaders(key, null), body: JSON.stringify(body) }
    };
  }

  function acceptErrandRequest(config, id, riderToken, riderPhone, riderName) {
    var sid = safeId(id);
    var tok = errandToken(riderToken);
    if (!sid || !tok) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/rpc/accept_errand_request',
      options: {
        method: 'POST',
        headers: authHeaders(key, null),
        body: JSON.stringify({
          p_id: sid,
          p_rider_token: tok,
          p_rider_phone: cleanErrandField(riderPhone, 30),
          p_rider_name: cleanErrandField(riderName, 30)   // v2.24.0: 요청자 화면에만 보이는 수락 라이더 이름
        })
      }
    };
  }

  function completeErrandRequest(config, id, token) {
    var sid = safeId(id);
    var tok = errandToken(token);
    if (!sid || !tok) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/rpc/complete_errand_request',
      options: { method: 'POST', headers: authHeaders(key, null), body: JSON.stringify({ p_id: sid, p_token: tok }) }
    };
  }

  function cancelErrandRequest(config, id, requesterToken) {
    var sid = safeId(id);
    var tok = errandToken(requesterToken);
    if (!sid || !tok) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/rpc/cancel_errand_request',
      options: { method: 'POST', headers: authHeaders(key, null), body: JSON.stringify({ p_id: sid, p_requester_token: tok }) }
    };
  }

  function getMyErrandContactRequest(config, id, requesterToken) {
    var sid = safeId(id);
    var tok = errandToken(requesterToken);
    if (!sid || !tok) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    return {
      url: base + '/rest/v1/rpc/get_my_errand_contact',
      options: { method: 'POST', headers: authHeaders(key, null), body: JSON.stringify({ p_id: sid, p_requester_token: tok }) }
    };
  }

  /* ───────────── v2.24.0 🔐 관리자 심부름 목록 (읽기 전용) ─────────────
   *  · 비밀번호는 서버(private_config.admin_secret)에서만 검증한다. 앱 코드에 비밀번호를 넣지 않는다.
   *  · 불일치 → 서버가 42501 '관리자 비밀번호가 맞지 않아요' 를 돌려준다.
   */
  function adminListErrandRequestsRequest(config, adminSecret, limit) {
    var sec = String(adminSecret == null ? '' : adminSecret).trim();
    if (!sec) return null;
    var base = normalizeBaseUrl(config && config.url);
    var key = cleanAnonKey(config && config.anonKey);
    var n = Math.round(Number(limit) || 100);
    if (n < 1) n = 1;
    if (n > 200) n = 200;
    return {
      url: base + '/rest/v1/rpc/admin_list_errand_requests',
      options: { method: 'POST', headers: authHeaders(key, null), body: JSON.stringify({ p_admin_secret: sec, p_limit: n }) }
    };
  }

  /** 관리자 목록 행 → 관리자 화면용 객체 (비공개 값 포함 — 관리자 화면에서만 읽는다) */
  function parseAdminErrandRows(json) {
    var out = [];
    if (!Array.isArray(json)) return out;
    for (var i = 0; i < json.length; i++) {
      var row = json[i];
      if (!row || typeof row !== 'object') continue;
      var r = normalizeErrandRow(row, { private: true });
      if (!r) continue;
      r.requester_phone = cleanErrandField(row.requester_phone, 30);
      r.accepted_at = String(row.accepted_at || '');
      r.closed_at = String(row.closed_at || '');
      out.push(r);
    }
    return out;
  }

  function errandGeocodeUrl(query) {
    var q = cleanErrandField(query, 80);
    if (!q) return '';
    return 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=kr&accept-language=ko&q=' + encodeURIComponent(q);
  }

  function parseGeocodeHit(json) {
    if (!Array.isArray(json) || !json.length) return null;
    var hit = json[0] || {};
    var lat = Number(hit.lat), lon = Number(hit.lon);
    if (!isFinite(lat) || !isFinite(lon) || lat < 33 || lat > 39 || lon < 124 || lon > 132) return null;
    return { lat: lat, lon: lon, label: cleanErrandField(hit.display_name, 120) };
  }

  function errandOsrmUrl(from, to) {
    if (!from || !to) return '';
    var a = Number(from.lon).toFixed(6) + ',' + Number(from.lat).toFixed(6);
    var b = Number(to.lon).toFixed(6) + ',' + Number(to.lat).toFixed(6);
    return 'https://router.project-osrm.org/route/v1/driving/' + a + ';' + b + '?overview=false';
  }

  function parseOsrmKm(json) {
    try {
      if (!json || json.code !== 'Ok' || !Array.isArray(json.routes) || !json.routes.length) return null;
      var m = Number(json.routes[0].distance);
      if (!isFinite(m) || m <= 0) return null;
      return Math.round(m / 10) / 100;
    } catch (e) { return null; }
  }

  function apiErrorMessage(statusCode, json) {
    if (statusCode === 401 || statusCode === 403) return '권한이 없어요. 관리자 로그인을 다시 해 주세요.';
    if (json && (json.message || json.error_description || json.hint)) return String(json.message || json.error_description || json.hint);
    if (statusCode === 0) return '인터넷 연결을 확인해 주세요.';
    return '서버 오류가 났어요 (코드 ' + statusCode + ').';
  }

  var api = {
    normalizeBaseUrl: normalizeBaseUrl,
    cleanAnonKey: cleanAnonKey,
    isConfigured: isConfigured,
    isOpaqueKey: isOpaqueKey,
    authHeaders: authHeaders,
    signInRequest: signInRequest,
    refreshRequest: refreshRequest,
    parseAuthResponse: parseAuthResponse,
    safeId: safeId,
    insertAdRequest: insertAdRequest,
    publicAdsRequest: publicAdsRequest,
    adminAdsRequest: adminAdsRequest,
    updateStatusRequest: updateStatusRequest,
    deleteAdRequest: deleteAdRequest,
    normalizeAdRow: normalizeAdRow,
    parseAds: parseAds,
    COMMUNITY_CATEGORIES: COMMUNITY_CATEGORIES,
    COMMUNITY_COMMENT_MAX: COMMUNITY_COMMENT_MAX,
    normalizeCommunityRow: normalizeCommunityRow,
    parseCommunityPosts: parseCommunityPosts,
    publicCommunityPostsRequest: publicCommunityPostsRequest,
    insertCommunityPostRequest: insertCommunityPostRequest,
    parseInsertedRow: parseInsertedRow,
    sendUrgentPushRequest: sendUrgentPushRequest,
    bumpCommunityLikeRequest: bumpCommunityLikeRequest,
    normalizeCommunityComment: normalizeCommunityComment,
    parseCommunityComments: parseCommunityComments,
    publicCommunityCommentsRequest: publicCommunityCommentsRequest,
    insertCommunityCommentRequest: insertCommunityCommentRequest,
    deleteCommunityCommentRpcRequest: deleteCommunityCommentRpcRequest,
    deleteCommunityCommentRequest: deleteCommunityCommentRequest,
    reportCommunityPostRequest: reportCommunityPostRequest,
    adminCommunityPostsRequest: adminCommunityPostsRequest,
    deleteCommunityPostRequest: deleteCommunityPostRequest,
    hideCommunityPostRequest: hideCommunityPostRequest,
    pushSubscriptionBody: pushSubscriptionBody,
    insertPushSubscriptionRequest: insertPushSubscriptionRequest,
    updatePushSubscriptionRequest: updatePushSubscriptionRequest,
    deletePushSubscriptionRequest: deletePushSubscriptionRequest,
    insertAiCallRequest: insertAiCallRequest,
    claimAiCallRequests: claimAiCallRequests,
    ERRAND_VEHICLES: ERRAND_VEHICLES,
    ERRAND_FEE_BASE: ERRAND_FEE_BASE,
    ERRAND_FEE_BASE_KM: ERRAND_FEE_BASE_KM,
    ERRAND_FEE_PER_KM: ERRAND_FEE_PER_KM,
    ERRAND_FEE_STEP: ERRAND_FEE_STEP,
    ERRAND_FEE_MAX: ERRAND_FEE_MAX,
    errandVehicleOf: errandVehicleOf,
    errandFeeKrw: errandFeeKrw,
    errandDistanceKm: errandDistanceKm,
    estimateErrandFee: estimateErrandFee,
    normalizeErrandRow: normalizeErrandRow,
    parseErrandRequests: parseErrandRequests,
    parsePrivateErrandRows: parsePrivateErrandRows,
    listErrandRequestsRequest: listErrandRequestsRequest,
    createErrandRequest: createErrandRequest,
    acceptErrandRequest: acceptErrandRequest,
    completeErrandRequest: completeErrandRequest,
    cancelErrandRequest: cancelErrandRequest,
    getMyErrandContactRequest: getMyErrandContactRequest,
    adminListErrandRequestsRequest: adminListErrandRequestsRequest,
    parseAdminErrandRows: parseAdminErrandRows,
    errandGeocodeUrl: errandGeocodeUrl,
    parseGeocodeHit: parseGeocodeHit,
    errandOsrmUrl: errandOsrmUrl,
    parseOsrmKm: parseOsrmKm,
    cleanPhotoUrl: cleanPhotoUrl,
    apiErrorMessage: apiErrorMessage
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RiderCloud = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
