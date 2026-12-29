/*!
 * 라이더 음성주소 - extras.js (v2.25.14)
 *  - v2.25.14 🙈 설정 탭 프록시 주소 카드 숨김 — 계산 로직 변경 없음(버전 표기만 v2.25.14)
 *  - v2.25.13 🔇 보낸 폰 자기 긴급 알림 재울림 차단 — 계산 로직 변경 없음(버전 표기만 v2.25.13)
 *  - v2.25.11 🎨 큰 글씨 버튼 줄바꿈·배지 정리 — 계산 로직 변경 없음(버전 표기만 v2.25.11)
 *  - v2.25.10 🔄 APK 새 버전 배지 헛뜸 수정 — 계산 로직 변경 없음(버전 표기만 v2.25.10)
 *  - v2.25.9 🚨 긴급 알림은 사장님 멘트만 + 다른 폰 TTS 수리 — 계산 로직 변경 없음(버전 표기만 v2.25.9)
 *  - v2.25.8 🙋 동네 심부름 상단 팝업 + 상세 보기 — 계산 로직 변경 없음(버전 표기만 v2.25.8)
 *  - v2.25.7 🗺️ 오늘 동선 지도 드래그 패닝 방향 수정 — 계산 로직 변경 없음(버전 표기만 v2.25.7)
 *  - v2.25.6 🎧 헬멧 블루투스 마이크(SCO) 자동 라우팅 · 거리·잡음 보강 — scoreSpeechAlternative urgent 가산(confidence 가중 6→8 · 장소 단서+긴급 낱말 완전 제보 +2 · 4음절 이상 +1 · 1음절 -1) · 나머지 로직 그대로
 *  - v2.25.5 🚨 긴급음성 이어 듣기 누적 루프 · '단속 중' 자동 문구 전수 제거 — 계산 로직 변경 없음(버전 표기만 v2.25.5)
 *  - v2.25.4 🚨 긴급음성 5초 · 🗺️ 오늘 동선 0m 누리 방지 · 💌 카톡공유 — 계산 로직 변경 없음(버전 표기만 v2.25.4)
 *  - v2.25.3 🔧 안드로이드 3버튼 내비게이션 바 겹침 해결 — 계산 로직 변경 없음(버전 표기만 v2.25.3)
 *  - v2.25.2 🚨 맨 위 상단 10초 오버레이 팝업 — 계산 로직 변경 없음(버전 표기만 v2.25.2)
 *  - v2.25.1 💌 초대·보내기 + 📲 새 버전 확인 → Cloudflare /get ZIP 설치 페이지 연결 — 계산 로직 변경 없음(버전 표기만 v2.25.3)
 *  - v2.24.0 🗺️ 동선 지도 크게 보기 수정 — 계산 로직 변경 없음(버전 표기만 v2.24.0 · v2.23.0 양방향 axisDeg 판정 그대로)
 *  - v2.23.0 📍 양방향 후면 카메라 도로 위 판정 — ① 양방향 카메라 7곳에 도로 축 방위각 axisDeg 신설(OSM 도로 접선 ±35m · bearingDeg 는 null 유지): gw-147 공지로 26.8° · gw-148 영서로 73.4° · gw-436 서동로 139.8° · gw-623 강원남부로 14.0° · gw-1117 박수근로 170.2° · gw-1042 창동로 31.0° · gw-853 경강로 77.9° ② rearCamBidirOnRoad(lat, lng, cam, headingDeg, travelDeg) 신설 — 양방향 후보도 카메라 축에서 횡거리 lateral = d×sin(bearingDiffDeg(라이더→카메라, axisDeg)) 가 REAR_LATERAL_MAX_M(25m) 를 넘으면 제외 · 앞·뒤 양쪽 허용 유지 · 진행 방향을 알면(headingDeg 또는 travelDeg) 도로 축 mod 180° 와의 최소 각도가 REAR_BIDIR_HEADING_MAX_DIFF_DEG(60°) 를 넘을 때(교차·측면 도로) 제외 · axisDeg 없는 양방향(사용자 직접 추가 등)은 기존처럼 반경만으로 울림(안전 폴백) ③ 단방향 로직(기하 게이트·합류 차단 게이트·travel veto)은 변경 없음 ④ 웹 extras.js 와 android RearCameraMonitor.java 같은 상수·같은 로직
 *  - v2.22.0 📍 행촌삼거리(gw-137) 카메라 좌표 교정 — 계산 로직 변경 없음(데이터 rear_cameras.json gw-137 좌표만 사장님 현장 실측 37.8614256,127.7280139 로 교정 · 버전 표기만 v2.22.0)
 *  - v2.21.0 🔧 온의사거리(gw-133) 우회전 합류 오알림 수리 — ① rearAlongAxisM() 신설: 카메라 단속 방향 축에서 라이더가 카메라보다 지난 쪽(하류)인지 미터로 계산 (+ = 하류 · - = 접근) ② rearCamIsAhead() 에 합류(뒤에서 진입) 차단 게이트 REAR_MERGE_BLOCK_DIST_M = 0 — alongAxis ≥ 0 이면 카메라를 지나지 않고 단속 도로로 뒤에서 합류한 것으로 보고 차단 (교차로 옆길에서 꺾어 들어와 카메라가 등 뒤인 경우 · 정방향 접근은 그대로 알림) ③ 공용 상수·게이트는 android RearCameraMonitor.java 와 동일 ④ 카메라 데이터 좌표는 gw-133 만 강원경찰청 원문 지번(온의동 169-10) 기준으로 바로잡음(rear_cameras.json meta.notes v2.21.0 참고 · bearingDeg 31.4 유지)
 *  - v2.20.0 🗺️ 오늘 동선 — TRACK_TILE_MAX_ZOOM 17 → 19 · trackTileFallbackRect(하위 줌 타일 확대 폴백) · mergeTrackPoints(웹+APK 백그라운드 동선 병합·중복 제거·시간순 정렬) · formatTrackClock(HH:MM) · trackPlaybackInfo(현재 시각·누적 거리·진행 지점) · TRACK_PLAY_SPEEDS [1,2,5] · TRACK_BG_MIN_MOVE_M 15 / TRACK_BG_INTERVAL_MS 30000 / TRACK_BG_MAX_POINTS_PER_DAY 1500
 *  - v2.19.1 🔇 후면 단속카메라 측방 오탐 차단 — ① 기하 게이트 REAR_GEOMETRY_MAX_DIFF_DEG 95° → 60° ② 측방 거리(단속 도로 축에서 옆으로 벗어난 거리) REAR_LATERAL_MAX_M = 25m — lateral = d×sin(geomDiff) 이 25m 초과면 안 울림 (실측 오탐: 네네치킨 퇴계점→gw-137 d=142.9m·geomDiff=74.4°·lateral=137.6m → 0회 · 13:15 좌표 d=190.6m·geomDiff=50.5°·lateral=147.0m → 0회 · 본선 13:11 좌표 d=79.0m·geomDiff=18.2°·lateral=24.7m → 알림 · 시뮬레이션: L=10 47곳 중 8곳 누락(σ8 150/940) · L=20 2곳 누락(σ5 19/940) · L=25 누락 0(σ0)·σ5/σ8 1/940 · 30/35/40 불필요) ③ 웹 extras.js 와 android RearCameraMonitor.java 같은 상수·같은 로직 ④ 기존 v2.17.29 FixA/B/C(역방향 차단)·1방향 점검 47곳 정방향 알림 유지 · 정적 캐시 v70
 *  - v2.18.0 🚀 2단계 네이티브 앱 — 계산 로직 변경 없음(버전 표기만 v2.18.0 · 후면 카메라 규칙은 android RearCameraMonitor.java 에도 이식)
 *  - v2.17.32 🔧 큰 글씨 레이아웃 수리 + 뒤로 가기 훅 — 계산 로직 변경 없음(버전 표기만 v2.17.32 · mapLinks·tmapApp 그대로)
 *  - v2.17.31 🛡️ 잠금 화면 긴급 바 상단 이동 + 비밀번호 0 오입력 수정 — 계산 로직 변경 없음(버전 표기만 v2.17.31 · 후면 카메라·후보 선택 그대로)
 *  - v2.17.30 🎤 긴급 마이크 작은 소리·원거리 발화 보강 — 계산 로직 변경 없음(버전 표기만 v2.17.30 · 후보 선택·내비 문구 제거 그대로)
 *  - v2.17.29 🛡️ 후면 카메라 역방향 원천 차단 + 📋 최근 알림 기록 — FixA: rearCamIsAhead 15m 이내 우회 제거(기하 게이트 항상 적용) · FixB: REAR_TRAVEL_MIN_M=40 · REAR_TRAVEL_MAX_SPEED_MPS=35 · REAR_TRAVEL_MEMORY_MS=20000 · REAR_TRAVEL_MAX_DIFF_DEG=60 실제 이동 방위 veto(nearestRearCamera travelDeg 인자) · FixC: REAR_RESET_HOLD_DIST_M=12 · processRearPosition opts.singleHold(단방향 알림만 보류 · 양방향 유지) · 알림 기록 rearAlertLogEntry/normalizeRearAlertLog/appendRearAlertLog/formatRearAlertLogEntry(REAR_ALERT_LOG_MAX=20) · 카메라 데이터/방향 값 변경 없음 · 정적 캐시 v63
 *  - v2.17.28 🎤 긴급 마이크 인식 세밀 보강 — 계산 로직 변경 없음(버전 표기만 v2.17.28 · 후보 선택·내비 문구 제거 그대로)
 * 라이더 편의 기능의 순수 계산 로직 (AI·외부 호출 없음)
 *
 *  - v2.17.27 🛡️ 후면 카메라 방향·로직 완공 — (1) heading과 무관한 기하 게이트(단방향 카메라 bearingDeg 와 라이더→카메라 방위각 차이 ≤95°, 카메라 15m 초과~반경 이내) · (2) 방위각 미확인 단방향은 보수적으로 알리지 않음 · (3) anchor 최소 이동 12m→25m · 정확도 >25m 좌표는 방위각 계산 제외 · 같은 fix 반복 무시 · (4) 새 방위각이 직전 확정값과 45° 이상 다르면 2틱 연속 일치 시에만 교체(25m 이상 깔끔한 이동은 즉시) · 허용각 60°→45° · (5) 방향 기억 90초→25초 · 정지 10초 이상이면 기억 방향 리셋 · 재평가 경로는 방향 미상(null) 처리 · (6) 전방 검사 최소거리 40m→15m · (7) 쿨다운 중인 카메라는 후보에서 건너뛰어 다른 유효 카메라 알림이 삼켜지지 않게 · 정적 캐시 v60 → v61
 *  - v2.17.26 🔊 후면 카메라 안내 멘트 변경 — rearAlertPhrase(): 후면 '후면 카메라 단속 중입니다. 안전 운전하세요.' · 양방향 '양방향 카메라 단속 중입니다. 안전 운전하세요.' (v2.16.8 문구 대체) · 정적 캐시 v59 → v60
 *  - v2.17.25 🔧 긴급 버튼 마이크 pointerdown → click 전환 + 진단 한 줄 — 계산 로직 변경 없음(버전 표기만 v2.17.25 · 후보 선택·내비 문구 제거 그대로)
 *  - v2.17.24 🧹 긴급 시트 확인 버튼 제거 — 계산 로직 변경 없음(버전 표기만 v2.17.24 · 후보 선택·내비 문구 제거 그대로)
 *  - v2.17.23 ⚡ 긴급 말 끝나면 바로 게시 — 계산 로직 변경 없음(버전 표기만 v2.17.23)
 *  - v2.17.22 ⏱️ 긴급 30초 쿨다운 + 🎤 먼 거리 음성 인식 보강 — 계산 로직 변경 없음(버전 표기만 v2.17.22 · 말로 확인·후보 선택 그대로)
 *  - memoFilter()/warningTagsOf()/mapLinks() : 메모 주의 태그·야간 필터, 지도 링크
 *  - validateEarnings()/calcEarnings()/monthTotal() : 간단 정산(일일 수익·기름값 기록)
 *  - v2.17.21 🚨 긴급 말로 확인·음성 인식 정밀 수리 — stripNavNoise() 는 실제로 내비 문구를 걷어 낸 뒤 남은 토막이
 *    잡음 낱말뿐일 때만 잡음으로 보고 '단속'·'석사동'·'퇴계동 단속' 같은 짧은 제보는 보존 · looksLikeNavAnnouncement() 추가 ·
 *    pickBestSpeechAlternative() 는 모든 후보가 비어도 0번 원문이 내비 안내가 아닌 2자 이상 제보면 버리지 않음 ·
 *    classifyUrgentConfirm() 긍정 표현 보강(올리기·올릴게·올려라·올려 놔·좋아·오케이·ok·yes·예스·해줘·해·ㄱ·고고)
 *  - v2.17.20 🧹 후면 단속카메라 카드의 긴 출처·한계 설명 두 문단 제거 — 계산 로직 변경 없음(버전 표기만)
 *  - v2.17.19 🎤 stripNavNoise() / pickBestSpeechAlternative() / scoreSpeechAlternative() / classifyUrgentConfirm() :
 *    음성 인식 후보 5개 스마트 선택 · 내비 안내 문구 제거 · 🚨 긴급 “올릴까요?” 말로 확인(긍정/부정/다시)
 *
 * 브라우저에서는 window.RiderExtras, 테스트(QuickJS)에서는 module.exports 로 사용한다.
 */
(function (root) {
  'use strict';

  var TAG_PRESETS = ['공동현관', '주차단속', '일방통행', '엘리베이터', '개조심', '진입주의', '야간쉼터', '24시화장실', '24시주유소'];
  var WARNING_TAGS = ['주차단속', '개조심', '일방통행', '진입주의'];
  var NIGHT_TAG_HINTS = ['화장실', '쉼터', '주유소'];
  var DOOR_TAG_HINTS = ['공동현관', '현관', '출입', '도어'];

  var VEHICLES = ['오토바이', '자동차'];

  /* ------------------------------------------------------------------ *
   * 1. 메모 태그 (주의 태그 · 야간 필터)
   * ------------------------------------------------------------------ */

  function splitTags(tagStr) {
    return String(tagStr == null ? '' : tagStr)
      .split(/[,\/·|]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function memoTags(memo) {
    return splitTags(memo && memo.tag);
  }

  /** 주의 태그(주차단속·개조심·일방통행·진입주의)만 골라 돌려준다. */
  function warningTagsOf(memo) {
    return memoTags(memo).filter(function (t) { return WARNING_TAGS.indexOf(t) >= 0; });
  }

  function hasWarning(memo) {
    return warningTagsOf(memo).length > 0;
  }

  /** 태그 문자열에 주의 태그를 더하거나 뺀다 (메모 시트 태그 칩용). */
  function toggleTag(tagStr, tag) {
    var tags = splitTags(tagStr);
    var idx = tags.indexOf(tag);
    if (idx >= 0) tags.splice(idx, 1);
    else tags.push(tag);
    return tags.join(', ');
  }

  function isNightMemo(memo) {
    var tags = memoTags(memo);
    var i, j;
    for (i = 0; i < tags.length; i++) {
      for (j = 0; j < NIGHT_TAG_HINTS.length; j++) {
        if (tags[i].indexOf(NIGHT_TAG_HINTS[j]) >= 0) return true;
      }
    }
    var text = String((memo && memo.memo) || '') + ' ' + String((memo && memo.building) || '');
    for (j = 0; j < NIGHT_TAG_HINTS.length; j++) {
      if (text.indexOf(NIGHT_TAG_HINTS[j]) >= 0) return true;
    }
    return false;
  }

  function isDoorMemo(memo) {
    var tags = memoTags(memo);
    var i, j;
    for (i = 0; i < tags.length; i++) {
      for (j = 0; j < DOOR_TAG_HINTS.length; j++) {
        if (tags[i].indexOf(DOOR_TAG_HINTS[j]) >= 0) return true;
      }
    }
    var text = String((memo && memo.memo) || '');
    return /비밀번호|비번|호출|공동현관/.test(text);
  }

  /** 메모 탭 빠른 필터: 'all' | 'door' | 'warn' | 'night' */
  function filterMemos(memos, filterId) {
    var list = memos || [];
    if (filterId === 'door') return list.filter(isDoorMemo);
    if (filterId === 'warn') return list.filter(hasWarning);
    if (filterId === 'night') return list.filter(isNightMemo);
    return list.slice();
  }

  /* ------------------------------------------------------------------ *
   * 2. 지도 앱 한 번에 열기 (https 링크만)
   * ------------------------------------------------------------------ */

  /**
   * 주소 하나로 네이버지도·카카오맵·티맵 검색 링크를 만든다.
   * 티맵은 공식 웹 검색 주소가 없어 안드로이드 intent://(tmap://search?name=)와 iOS tmap:// 스킴을 제공한다.
   */
  function mapLinks(address) {
    var q = String(address == null ? '' : address).replace(/\s+/g, ' ').trim();
    if (!q) return null;
    var enc = encodeURIComponent(q);
    var tmapStore = 'https://play.google.com/store/apps/details?id=com.skt.tmap.ku';
    return {
      query: q,
      naver: 'https://map.naver.com/p/search/' + enc,
      kakao: 'https://map.kakao.com/link/search/' + enc,
      tmap: 'tmap://search?name=' + enc,
      tmapApp: 'intent://search?name=' + enc + '#Intent;scheme=tmap;package=com.skt.tmap.ku;S.browser_fallback_url=' + encodeURIComponent(tmapStore) + ';end',
      tmapWeb: tmapStore
    };
  }

  /* ------------------------------------------------------------------ *
   * 3. 간단 정산 (일일 수익 · 기름값 · 시간당/건당)
   * ------------------------------------------------------------------ */

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function dateToStr(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function todayStr(now) {
    return dateToStr(now || new Date());
  }

  function isValidDateStr(s) {
    s = String(s == null ? '' : s);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-');
    var y = Number(p[0]), m = Number(p[1]), d = Number(p[2]);
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  function cleanLine(input, maxLen) {
    var s = String(input == null ? '' : input)
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (maxLen && s.length > maxLen) s = s.slice(0, maxLen);
    return s;
  }

  function toNum(v) {
    if (v === '' || v == null) return NaN;
    var n = Number(v);
    return isFinite(n) ? n : NaN;
  }

  /**
   * 정산 입력값 검증.
   * 필수: 총수익(0원 이상). 날짜 기본 오늘, 이동수단 기본 오토바이, 나머지 기본 0.
   */
  function validateEarnings(input, today) {
    input = input || {};
    var errors = {};
    var t = today || todayStr();
    var date = String(input.date || t).trim();
    if (!isValidDateStr(date)) errors.date = '날짜를 YYYY-MM-DD 형식으로 확인해 주세요.';

    var vehicle = String(input.vehicle || '').trim() === '자동차' ? '자동차' : '오토바이';

    var hours;
    if (input.hours === '' || input.hours == null) hours = 0;
    else hours = toNum(input.hours);
    if (isNaN(hours)) errors.hours = '운행시간을 숫자로 적어 주세요.';
    else if (hours < 0 || hours > 24) errors.hours = '운행시간은 0~24시간 사이로 적어 주세요.';

    var orders;
    if (input.orders === '' || input.orders == null) orders = 0;
    else orders = toNum(input.orders);
    if (isNaN(orders)) errors.orders = '배달 건수를 숫자로 적어 주세요.';
    else if (orders < 0 || Math.floor(orders) !== orders) errors.orders = '배달 건수는 0 이상의 정수로 적어 주세요.';

    var revenue = toNum(input.revenue);
    if (isNaN(revenue) || revenue < 0) errors.revenue = '총수익을 원 단위 숫자로 적어 주세요.';

    var cost;
    if (input.cost === '' || input.cost == null) cost = 0;
    else cost = toNum(input.cost);
    if (isNaN(cost) || cost < 0) errors.cost = '기름값·기타 비용은 0원 이상 숫자로 적어 주세요.';

    var memo = cleanLine(input.memo, 80);
    var ok = Object.keys(errors).length === 0;
    return {
      ok: ok,
      errors: errors,
      data: ok ? {
        date: date,
        vehicle: vehicle,
        hours: Math.round(hours * 100) / 100,
        orders: orders,
        revenue: Math.round(revenue),
        cost: Math.round(cost),
        memo: memo
      } : null
    };
  }

  /** 순수익 · 시간당 순수익 · 건당 평균 계산 */
  function calcEarnings(entry) {
    entry = entry || {};
    var revenue = Number(entry.revenue) || 0;
    var cost = Number(entry.cost) || 0;
    var hours = Number(entry.hours) || 0;
    var orders = Number(entry.orders) || 0;
    var net = revenue - cost;
    return {
      net: net,
      perHour: hours > 0 ? Math.round(net / hours) : 0,
      perOrder: orders > 0 ? Math.round(net / orders) : 0
    };
  }

  /** 'YYYY-MM' 한 달 합계. ym 을 비우면 이번 달. */
  function monthTotal(entries, ym) {
    var list = entries || [];
    var month = String(ym || todayStr().slice(0, 7));
    var sum = { month: month, count: 0, hours: 0, orders: 0, revenue: 0, cost: 0, net: 0, perHour: 0, perOrder: 0 };
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e || String(e.date || '').slice(0, 7) !== month) continue;
      sum.count++;
      sum.hours += Number(e.hours) || 0;
      sum.orders += Number(e.orders) || 0;
      sum.revenue += Number(e.revenue) || 0;
      sum.cost += Number(e.cost) || 0;
    }
    sum.hours = Math.round(sum.hours * 10) / 10;
    sum.net = sum.revenue - sum.cost;
    sum.perHour = sum.hours > 0 ? Math.round(sum.net / sum.hours) : 0;
    sum.perOrder = sum.orders > 0 ? Math.round(sum.net / sum.orders) : 0;
    return sum;
  }

  function filterByMonth(entries, ym) {
    var month = String(ym || todayStr().slice(0, 7));
    return (entries || []).filter(function (e) { return e && String(e.date || '').slice(0, 7) === month; });
  }

  function formatWon(n) {
    var v = Math.round(Number(n) || 0);
    var neg = v < 0;
    var s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + s + '원';
  }

  function formatHours(h) {
    var v = Math.round((Number(h) || 0) * 10) / 10;
    return v + '시간';
  }

  function sortEarnings(list) {
    return (list || []).slice().sort(function (a, b) {
      var c = String(b.date || '').localeCompare(String(a.date || ''));
      if (c !== 0) return c;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
  }

  /** 정산 한 건 추가 (최신순 정렬 유지) */
  function addEarningsEntry(list, input, today) {
    var v = validateEarnings(input, today);
    if (!v.ok) return { ok: false, errors: v.errors, list: list || [] };
    var entry = {
      id: 'e' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      createdAt: new Date().toISOString()
    };
    for (var k in v.data) if (Object.prototype.hasOwnProperty.call(v.data, k)) entry[k] = v.data[k];
    return { ok: true, entry: entry, list: sortEarnings([entry].concat(list || [])) };
  }

  function removeEarningsEntry(list, id) {
    return (list || []).filter(function (e) { return e && e.id !== id; });
  }

  /* ------------------------------------------------------------------ *
   * 4. 오늘의 배달 (음성·빠른 수익 기록 · 플랫폼별 합계) — v2.7.0
   * ------------------------------------------------------------------ */

  var DELIVERY_PLATFORMS = ['쿠팡이츠', '배민', '기타'];
  var DELIVERY_MAX_AMOUNT = 10000000;
  var DELIVERY_MAX_COUNT = 500;
  var DELIVERY_KOR_DIGIT = { '영': 0, '공': 0, '일': 1, '이': 2, '삼': 3, '사': 4, '오': 5, '육': 6, '칠': 7, '팔': 8, '구': 9 };
  var DELIVERY_KOR_UNIT = { '십': 10, '백': 100, '천': 1000, '만': 10000, '억': 100000000, '조': 1000000000000 };
  var DELIVERY_NUM_CLASS = '0-9영공일이삼사오육칠팔구십백천만억조';

  /** 말한 문장에서 플랫폼 키워드 찾기 (없으면 빈 문자열 → 기타로 들어간다). */
  function detectDeliveryPlatform(text) {
    var s = String(text == null ? '' : text).replace(/\s+/g, '');
    if (/쿠팡|coupang/i.test(s)) return '쿠팡이츠';
    if (/배민|배달의민족|배달민족|baemin/i.test(s)) return '배민';
    if (/기타|그외|요기요|땡겨요|위메프|쉐프가드|먹깨비/.test(s)) return '기타';
    return '';
  }

  /** 금액 계산에 방해되지 않도록 플랫폼 이름을 문장에서 지운다. (예: "쿠팡이츠"의 '이'가 숫자로 읽히지 않게) */
  function stripDeliveryPlatformWords(text) {
    var s = String(text == null ? '' : text);
    s = s.replace(/배달의\s*민족|배달\s*민족|배\s*민/g, ' ');
    s = s.replace(/쿠\s*팡\s*이츠|쿠\s*팡\s*잇츠|쿠\s*팡/g, ' ');
    s = s.replace(/coupang\s*eats|coupangeats|coupang/ig, ' ');
    s = s.replace(/baemin/ig, ' ');
    s = s.replace(/그\s*외|요\s*기\s*요|땡\s*겨\s*요|위\s*메\s*프|쉐\s*프\s*가\s*드|먹\s*깨\s*비|기타/g, ' ');
    return s;
  }

  /**
   * 숫자·한글 수사가 섞인 금액 덩어리 하나를 원 단위 정수로 바꾼다.
   *  "3143" → 3143, "3천" → 3000, "4천5백" → 4500, "사천오백" → 4500,
   *  "삼천일백사십삼" → 3143, "2만5천" → 25000. 해석할 수 없으면 null.
   */
  function evalDeliveryMoney(core) {
    if (!core) return null;
    if (!new RegExp('^[' + DELIVERY_NUM_CLASS + ']+$').test(core)) return null;
    var hasUnit = /[십백천만억조]/.test(core);
    if (!hasUnit) {
      if (/^[0-9]+$/.test(core)) {
        var n = Number(core);
        return isFinite(n) ? n : null;
      }
      var digits = '';
      for (var d = 0; d < core.length; d++) {
        var dc = core.charAt(d);
        if (DELIVERY_KOR_DIGIT[dc] === undefined) return null;
        digits += String(DELIVERY_KOR_DIGIT[dc]);
      }
      return digits ? Number(digits) : null;
    }
    var total = 0, section = 0, num = 0;
    var lastType = 'none'; // 'none' | 'digit' | 'sino' | 'unit'
    var i = 0;
    while (i < core.length) {
      var ch = core.charAt(i);
      if (/[0-9]/.test(ch)) {
        if (lastType === 'sino') return null; // "이3143" 같은 뒤섞임은 해석하지 않음
        var j = i;
        while (j < core.length && /[0-9]/.test(core.charAt(j))) j++;
        num = Number(core.slice(i, j));
        lastType = 'digit';
        i = j;
        continue;
      }
      if (DELIVERY_KOR_DIGIT[ch] !== undefined) {
        if (lastType === 'digit') return null; // "3143이" 같은 뒤섞임 거부
        var dv = DELIVERY_KOR_DIGIT[ch];
        if (lastType === 'sino') num = num * 10 + dv;
        else num = dv;
        lastType = 'sino';
        i++;
        continue;
      }
      if (DELIVERY_KOR_UNIT[ch] !== undefined) {
        var u = DELIVERY_KOR_UNIT[ch];
        if (u >= 10000) {
          var chunk = section + num;
          if (chunk === 0) chunk = 1;
          total += chunk * u;
          section = 0;
          num = 0;
        } else {
          section += (num === 0 ? 1 : num) * u;
          num = 0;
        }
        lastType = 'unit';
        i++;
        continue;
      }
      return null;
    }
    return total + section + num;
  }

  /**
   * 한국어 음성 수익 파서 (순수 함수).
   *  "쿠팡 3,143원" → { ok:true, platform:'쿠팡이츠', amount:3143 }
   *  "배민 사천오백원" → { ok:true, platform:'배민', amount:4500 }
   *  "4천5백원" → { ok:true, platform:'기타', amount:4500 }
   *  "오천원 배민" → { ok:true, platform:'배민', amount:5000 }
   *  "3500" → { ok:true, platform:'기타', amount:3500 }
   * 금액을 못 찾으면 { ok:false, error, platform, amount:0 }.
   */
  function parseDeliverySpeech(text) {
    var raw = String(text == null ? '' : text);
    var cleaned = raw.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
    var platformMatched = detectDeliveryPlatform(cleaned);
    var platform = platformMatched || '기타';
    var working = stripDeliveryPlatformWords(cleaned);
    // 숫자 안의 콤마(3,143)는 떼고, 나머지 구두점은 토큰 경계로 바꾼다.
    working = working.replace(/(\d),(?=\d)/g, '$1').replace(/(\d),(?=\d)/g, '$1');
    working = working.replace(/[!?~…"'()\[\]{}]/g, ' ');
    var tokens = working.split(/\s+/);
    var pieces = [];

    for (var i = 0; i < tokens.length; i++) {
      var t = String(tokens[i] || '').replace(/^[.,!?~·:;\-]+/, '').replace(/[.,!?~·:;\-]+$/, '');
      if (!t) continue;
      // "3143원이요", "3143원입니다" 같은 말끝 꼬리 제거
      t = t.replace(/(입니다|이에요|예요|이요|이고|정도|짜리|임|요)$/i, '');
      if (!t) continue;
      var hasWon = false;
      if (/원$/.test(t)) { hasWon = true; t = t.replace(/원+$/, ''); }
      if (!t) {
        // '원'이 따로 떨어진 토큰이면 바로 앞 금액에 붙인다.
        if (hasWon && pieces.length && !pieces[pieces.length - 1].hasWon) pieces[pieces.length - 1].hasWon = true;
        continue;
      }
      if (!new RegExp('^[' + DELIVERY_NUM_CLASS + ']+$').test(t)) continue;
      var val = evalDeliveryMoney(t);
      if (val === null || !isFinite(val)) continue;
      var hadUnit = /[십백천만억조]/.test(t);
      var pureDigits = /^[0-9]+$/.test(t);
      // 한 글자 한글 수사(이·오 등)가 단독으로 떠 있으면 조사·단어로 보고 무시한다.
      if (!hadUnit && !pureDigits && !hasWon && t.length < 2) continue;

      var prev = pieces.length ? pieces[pieces.length - 1] : null;
      // "4천" + "5백원", "삼천" + "일백" + "사십삼원" 처럼 단위 뒤에 이어지는 금액은 하나로 합친다.
      if (prev && !prev.hasWon && /[십백천만억조]$/.test(prev.raw)) {
        var mergedRaw = prev.raw + t;
        var mergedVal = evalDeliveryMoney(mergedRaw);
        if (mergedVal !== null && isFinite(mergedVal)) {
          prev.raw = mergedRaw;
          prev.value = mergedVal;
          prev.hasWon = prev.hasWon || hasWon;
          prev.hadUnit = /[십백천만억조]/.test(mergedRaw);
          prev.pureDigits = /^[0-9]+$/.test(mergedRaw);
          continue;
        }
      }
      pieces.push({ raw: t, value: val, hasWon: hasWon, hadUnit: hadUnit, pureDigits: pureDigits });
    }

    var best = null;
    for (var p = 0; p < pieces.length; p++) {
      var c = pieces[p];
      if (!c.value || c.value <= 0) continue;
      c.score = (c.hasWon ? 4 : 0) + (c.hadUnit ? 2 : 0) + (c.pureDigits ? 1 : 0);
      if (!best || c.score > best.score || (c.score === best.score && c.value > best.value)) best = c;
    }
    if (!best) {
      return { ok: false, error: '금액을 찾지 못했어요. 예) “쿠팡 3,143원”', platform: platform, platformMatched: !!platformMatched, amount: 0, raw: raw };
    }
    if (best.value > DELIVERY_MAX_AMOUNT) {
      return { ok: false, error: '금액이 너무 커요. 한 건 금액을 확인해 주세요.', platform: platform, platformMatched: !!platformMatched, amount: 0, raw: raw };
    }
    return { ok: true, error: '', platform: platform, platformMatched: !!platformMatched, amount: Math.round(best.value), raw: raw };
  }

  /**
   * 배달 기록 입력값 검증.
   * count(기본 1)는 v2.8.0 정산 사진 OCR 합계 기록용 — 하루 합계 1건에 건수 N건을 담을 수 있다.
   */
  function validateDelivery(input, today) {
    input = input || {};
    var errors = {};
    var t = today || todayStr();
    var date = String(input.date || t).trim();
    if (!isValidDateStr(date)) errors.date = '날짜를 YYYY-MM-DD 형식으로 확인해 주세요.';
    var platform = String(input.platform || '').trim();
    if (DELIVERY_PLATFORMS.indexOf(platform) < 0) platform = '기타';
    var amount = toNum(input.amount);
    if (isNaN(amount) || amount <= 0) errors.amount = '금액을 0보다 큰 숫자(원)로 적어 주세요.';
    else if (Math.floor(amount) !== amount) errors.amount = '금액은 원 단위 정수로 적어 주세요.';
    else if (amount > DELIVERY_MAX_AMOUNT) errors.amount = '금액이 너무 커요. 한 건 금액을 확인해 주세요.';
    var count;
    if (input.count === '' || input.count == null) count = 1;
    else count = toNum(input.count);
    if (isNaN(count) || Math.floor(count) !== count || count < 1 || count > DELIVERY_MAX_COUNT) {
      errors.count = '건수는 1~500 사이 정수로 적어 주세요.';
    }
    var src = String(input.source || 'manual');
    var source = (src === 'voice' || src === 'ocr') ? src : 'manual';
    var ok = Object.keys(errors).length === 0;
    return {
      ok: ok,
      errors: errors,
      data: ok ? {
        date: date,
        platform: platform,
        amount: amount,
        count: count,
        source: source
      } : null
    };
  }

  function sortDeliveries(list) {
    return (list || []).slice().sort(function (a, b) {
      var c = String(b.date || '').localeCompare(String(a.date || ''));
      if (c !== 0) return c;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
  }

  /** 배달 한 건 추가 (최신순 정렬 유지) */
  function addDeliveryEntry(list, input, today) {
    var v = validateDelivery(input, today);
    if (!v.ok) return { ok: false, errors: v.errors, list: list || [] };
    var entry = {
      id: 'd' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      createdAt: new Date().toISOString()
    };
    for (var k in v.data) if (Object.prototype.hasOwnProperty.call(v.data, k)) entry[k] = v.data[k];
    return { ok: true, entry: entry, list: sortDeliveries([entry].concat(list || [])) };
  }

  function removeDeliveryEntry(list, id) {
    return (list || []).filter(function (e) { return e && e.id !== id; });
  }

  function findDeliveryEntry(list, id) {
    var arr = list || [];
    for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].id === id) return arr[i];
    return null;
  }

  function todayDeliveries(list, date) {
    var d = date || todayStr();
    return (list || []).filter(function (e) { return e && String(e.date || '') === d; });
  }

  /** 오늘의 배달 합계 (건수 · 매출 · 건당 · 플랫폼별). count 필드가 없으면 1건으로 센다. */
  function deliverySummary(list, date) {
    var d = date || todayStr();
    var sum = { date: d, count: 0, total: 0, perOrder: 0, platforms: {} };
    for (var i = 0; i < DELIVERY_PLATFORMS.length; i++) sum.platforms[DELIVERY_PLATFORMS[i]] = { count: 0, amount: 0 };
    var items = todayDeliveries(list, d);
    for (var j = 0; j < items.length; j++) {
      var e = items[j];
      var p = DELIVERY_PLATFORMS.indexOf(e.platform) >= 0 ? e.platform : '기타';
      var amt = Number(e.amount) || 0;
      var n = Number(e.count);
      if (!isFinite(n) || n < 1 || Math.floor(n) !== n) n = 1;
      sum.count += n;
      sum.total += amt;
      sum.platforms[p].count += n;
      sum.platforms[p].amount += amt;
    }
    sum.perOrder = sum.count > 0 ? Math.round(sum.total / sum.count) : 0;
    return sum;
  }

  /** 'YYYY-MM-DD' → '12월 21일 (월)' */
  function formatKoreanDate(dateStr) {
    if (!isValidDateStr(dateStr)) return '';
    var p = String(dateStr).split('-');
    var dt = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var wd = ['일', '월', '화', '수', '목', '금', '토'][dt.getDay()];
    return Number(p[1]) + '월 ' + Number(p[2]) + '일 (' + wd + ')';
  }

  /* ------------------------------------------------------------------ *
   * 5. 정산 사진 OCR 텍스트 파서 — v2.8.0
   *    순수 함수: Tesseract.js 등이 읽어 준 글자에서 플랫폼·날짜·총액·건수·포인트만 뽑는다.
   *    가게명·동 이름·주소·전화번호·원본 글자·원본 이미지는 결과에 담지 않는다.
   *    반환: { ok, platform, date, amount, count, points } (이 6개 키만)
   * ------------------------------------------------------------------ */

  var OCR_MIN_AMOUNT = 1000;
  var OCR_MAX_AMOUNT = 2000000;
  var OCR_MAX_COUNT = 500;

  function ocrRefDateStr(refDate) {
    if (Object.prototype.toString.call(refDate) === '[object Date]' && !isNaN(refDate.getTime())) return dateToStr(refDate);
    var s = String(refDate == null ? '' : refDate).trim();
    if (isValidDateStr(s)) return s;
    return todayStr();
  }

  /** 전각 숫자 → 반각, OCR 이 O/o 를 0 으로 잘못 읽은 것 보정 */
  function ocrNormalizeText(text) {
    return String(text == null ? '' : text)
      .replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/[Oo]/g, '0');
  }

  /** OCR 이 I/l 을 1 로 잘못 읽은 것까지 보정해 정수로 */
  function ocrDigits(s) {
    var d = String(s == null ? '' : s)
      .replace(/[Oo]/g, '0')
      .replace(/[Il]/g, '1')
      .replace(/[^0-9]/g, '');
    return d ? Number(d) : NaN;
  }

  /** 플랫폼 감지 — 배민커넥트/오늘의 기록/배민/배달의민족 → 배민, 쿠팡이츠 흔적 → 쿠팡이츠, 아니면 기타 */
  function ocrDetectPlatform(raw) {
    var s = String(raw == null ? '' : raw);
    if (/배민\s*커넥트|배민커넥트|오늘의\s*기록|배달의\s*민족|배달\s*민족|배민/.test(s)) return '배민';
    if (/다른\s*주문과\s*함께\s*배달한\s*건|총\s*배달\s*수수료|배달\s*수수료|포인트|쿠팡이츠|쿠팡/.test(s)) return '쿠팡이츠';
    return '기타';
  }

  /** 글자에서 금액 후보 숫자 덩어리(쉼표·마침표·공백 오인식 포함)를 모두 찾는다. */
  function ocrAmountTokens(norm) {
    var list = [];
    var re = /[0-9][0-9OoIl]*(?:[.,]?[ \t]?[0-9OoIl]{3}(?![0-9OoIl]))*/g;
    var m;
    while ((m = re.exec(norm)) !== null) {
      var raw = m[0];
      var start = m.index;
      var end = start + raw.length;
      var before = start > 0 ? norm.charAt(start - 1) : '';
      var after = norm.slice(end, end + 12);
      var digits = raw.replace(/[OoIl]/g, function (c) { return (c === 'I' || c === 'l') ? '1' : '0'; })
        .replace(/[^0-9]/g, '');
      if (!digits || digits.length > 7) continue;
      var value = Number(digits);
      if (!isFinite(value)) continue;
      var um = after.match(/^\s*(건|포인트|포인|P(?![A-Za-z])|p(?![A-Za-z])|km|KM|분|시간|시|%|개|월|일|회|초|년)/);
      list.push({
        raw: raw,
        value: value,
        start: start,
        end: end,
        hasWon: /^\s*원/.test(after),
        unit: um ? um[1] : '',
        hyphen: before === '-' || after.charAt(0) === '-'
      });
    }
    return list;
  }

  var OCR_TOTAL_KEYWORDS = [
    { re: /(?:총|층|춍)\s*배달\s*수수료/g, score: 5 },
    { re: /배달\s*수수료/g, score: 4 },
    { re: /(?:(?:총|층|춍)\s*수입|총\s*매출|총\s*액|총액|합\s*계|합계)/g, score: 4 },
    { re: /수수료|수입/g, score: 2 }
  ];

  /** '총 배달 수수료'·'총 수입'·'합계'·'총액' 같은 라벨 가까이의 금액을 우선 선택 */
  function ocrExtractTotal(norm, tokens) {
    var best = null;
    for (var ki = 0; ki < OCR_TOTAL_KEYWORDS.length; ki++) {
      var def = OCR_TOTAL_KEYWORDS[ki];
      def.re.lastIndex = 0;
      var m;
      while ((m = def.re.exec(norm)) !== null) {
        var kwEnd = m.index + m[0].length;
        for (var ti = 0; ti < tokens.length; ti++) {
          var tk = tokens[ti];
          if (tk.start < kwEnd || tk.start > kwEnd + 48) continue;
          if (tk.unit || tk.hyphen) continue;
          if (tk.value < OCR_MIN_AMOUNT || tk.value > OCR_MAX_AMOUNT) continue;
          if (!best || def.score > best.score || (def.score === best.score && tk.start < best.start)) {
            best = { value: tk.value, score: def.score, start: tk.start };
          }
          break;
        }
      }
    }
    return best ? best.value : 0;
  }

  /** 라벨을 못 찾았을 때: '원'이 붙은 금액 중 가장 큰 합리적 금액 */
  function ocrExtractFallbackTotal(tokens) {
    var best = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (!tk.hasWon || tk.unit || tk.hyphen) continue;
      if (tk.value < OCR_MIN_AMOUNT || tk.value > OCR_MAX_AMOUNT) continue;
      if (tk.value > best) best = tk.value;
    }
    return best;
  }

  /** '배달 23건' · '총 23건' · '23건' → 건수 (1~500, 없으면 0) */
  function ocrExtractCount(norm) {
    var pats = [
      /배달\s*([0-9OoIl]{1,3})\s*건/g,
      /(?:총|합\s*계|계)\s*([0-9OoIl]{1,3})\s*건/g,
      /([0-9OoIl]{1,3})\s*건/g
    ];
    for (var i = 0; i < pats.length; i++) {
      pats[i].lastIndex = 0;
      var m;
      while ((m = pats[i].exec(norm)) !== null) {
        var n = ocrDigits(m[1]);
        if (isFinite(n) && Math.floor(n) === n && n >= 1 && n <= OCR_MAX_COUNT) return n;
      }
    }
    return 0;
  }

  /** 포인트(표시용) — '262포인트' 우선, 없으면 '19P' 중 가장 큰 값 */
  function ocrExtractPoints(norm) {
    var m = norm.match(/([0-9OoIl]{1,6})\s*포인트/);
    if (m) {
      var v = ocrDigits(m[1]);
      return isFinite(v) ? v : 0;
    }
    var re = /([0-9OoIl]{1,6})\s*[Pp](?![A-Za-z])/g;
    var best = 0;
    var mm;
    while ((mm = re.exec(norm)) !== null) {
      var p = ocrDigits(mm[1]);
      if (isFinite(p) && p > best) best = p;
    }
    return best;
  }

  /** 날짜 추출 — 2026-12-21 / 2026.12.21 / 2026년 12월 21일 / 12월 21일 / 12/21. 연도 없으면 refDate 기준. */
  function ocrExtractDate(norm, refStr) {
    var refY = Number(refStr.slice(0, 4));
    var m;
    m = norm.match(/([0-9OoIl]{4})\s*[-.\/]\s*([0-9OoIl]{1,2})\s*[-.\/]\s*([0-9OoIl]{1,2})/);
    if (m) {
      var s1 = ocrDigits(m[1]) + '-' + pad2(ocrDigits(m[2])) + '-' + pad2(ocrDigits(m[3]));
      if (isValidDateStr(s1)) return s1;
    }
    m = norm.match(/([0-9OoIl]{4})\s*년\s*([0-9OoIl]{1,2})\s*월\s*([0-9OoIl]{1,2})\s*일/);
    if (m) {
      var s2 = ocrDigits(m[1]) + '-' + pad2(ocrDigits(m[2])) + '-' + pad2(ocrDigits(m[3]));
      if (isValidDateStr(s2)) return s2;
    }
    m = norm.match(/([0-9OoIl]{1,2})\s*월\s*([0-9OoIl]{1,2})\s*일/);
    if (m) {
      var s3 = refY + '-' + pad2(ocrDigits(m[1])) + '-' + pad2(ocrDigits(m[2]));
      if (isValidDateStr(s3)) return s3;
    }
    var re = /(^|[^0-9OoIl])([0-9OoIl]{1,2})\s*[\/.]\s*([0-9OoIl]{1,2})(?![0-9OoIl])/g;
    while ((m = re.exec(norm)) !== null) {
      var mo = ocrDigits(m[2]);
      var da = ocrDigits(m[3]);
      if (!(mo >= 1 && mo <= 12 && da >= 1 && da <= 31)) continue;
      var endIdx = m.index + m[0].length;
      var tail = norm.slice(endIdx, endIdx + 4);
      if (/^\s*(km|KM|원|P|p|건|포인트|%|분|초|회|개|배)/.test(tail)) continue;
      var s4 = refY + '-' + pad2(mo) + '-' + pad2(da);
      if (isValidDateStr(s4)) return s4;
    }
    return refStr;
  }

  /**
   * 정산 화면 OCR 글자 → { ok, platform, date, amount, count, points } 만 반환.
   *  예) 쿠팡이츠 사진 글자 → { ok:true, platform:'쿠팡이츠', date:'2026-12-21', amount:101735, count:23, points:262 }
   * 금액을 못 찾으면 ok:false, amount:0. 원본 글자·가게명·동·주소·전화번호는 절대 담지 않는다.
   */
  function parseSettlementOcrText(text, refDate) {
    var raw = String(text == null ? '' : text);
    var refStr = ocrRefDateStr(refDate);
    var platform = ocrDetectPlatform(raw);
    var norm = ocrNormalizeText(raw);
    var tokens = ocrAmountTokens(norm);
    var amount = ocrExtractTotal(norm, tokens);
    if (!amount) amount = ocrExtractFallbackTotal(tokens);
    var count = ocrExtractCount(norm);
    var date = ocrExtractDate(norm, refStr);
    var points = ocrExtractPoints(norm);
    return {
      ok: amount > 0,
      platform: platform,
      date: date,
      amount: amount,
      count: count,
      points: points
    };
  }

  /* ------------------------------------------------------------------ *
   * 6. 전화 걸기 · 전화번호부 — v2.9.0
   *    - 한국어 숫자(공일공 일이삼사 …) → 숫자, 010-1234-5678 모양 표시
   *    - "엄마한테 전화" · "홍윤표 전화" · "010 1234 5678로 전화" 해석
   *    - 번호부(이름+번호) 추가·수정·삭제·검색
   *    - 메모·답 카드의 전화번호 패턴을 tel: 링크로 만들기
   * ------------------------------------------------------------------ */

  var PHONE_MIN_DIGITS = 7;
  var PHONE_MAX_DIGITS = 12;
  var CONTACT_NAME_MAX = 20;
  var KOREAN_DIGIT_MAP = {
    '공': '0', '영': '0', '일': '1', '이': '2', '삼': '3',
    '사': '4', '오': '5', '육': '6', '륙': '6', '칠': '7', '팔': '8', '구': '9'
  };
  var CALL_WORDS = [
    '전화걸어줘요', '전화걸어줘', '전화걸어', '전화해줘요', '전화해줘', '전화해', '전화',
    '걸어줘요', '걸어줘', '걸어', '연결해줘', '연결해', '연결', '통화해', '통화',
    '콜해', '콜', '부탁해요', '부탁해', '부탁', '해줘요', '해줘', '주세요', '다오', '줘'
  ];

  function digitsOnly(s) {
    return String(s == null ? '' : s).replace(/[^0-9]/g, '');
  }

  /** 한국어 숫자 글자(공·일·이·삼…)를 아라비아 숫자로 바꾼다. (한 글자씩 치환) */
  function koreanDigitsToArabic(text) {
    return String(text == null ? '' : text).replace(/[공영일이삼사오육륙칠팔구]/g, function (c) {
      return KOREAN_DIGIT_MAP[c] || c;
    });
  }

  /** 전화번호로 쓸 수 있는 숫자인지 (휴대폰·지역번호·대표번호·7자리) */
  function isValidPhoneDigits(digits) {
    var d = digitsOnly(digits);
    if (d.length < PHONE_MIN_DIGITS || d.length > PHONE_MAX_DIGITS) return false;
    if (/^01[016789]\d{7,8}$/.test(d)) return true;   // 010-1234-5678 (11) · 011-123-4567 (10)
    if (/^0\d{8,10}$/.test(d)) return true;          // 02-1234-5678 · 031-123-4567 · 070-1234-5678 · 1588 아님
    if (/^1\d{7}$/.test(d)) return true;             // 1588-1234
    if (/^\d{7}$/.test(d)) return true;              // 7자리 사설번호
    return false;
  }

  /** 01012345678 → 010-1234-5678 처럼 보기 좋게 */
  function formatPhone(digits) {
    var d = digitsOnly(digits);
    if (!d) return '';
    if (d.length === 11 && /^01[016789]/.test(d)) return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
    if (d.length === 11) return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
    if (d.length === 10 && d.slice(0, 2) === '02') return d.slice(0, 2) + '-' + d.slice(2, 6) + '-' + d.slice(6);
    if (d.length === 10) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    if (d.length === 9 && d.slice(0, 2) === '02') return d.slice(0, 2) + '-' + d.slice(2, 5) + '-' + d.slice(5);
    if (d.length === 8) return d.slice(0, 4) + '-' + d.slice(4);
    if (d.length === 7) return d.slice(0, 3) + '-' + d.slice(3);
    if (d.length === 12) return d.slice(0, 4) + '-' + d.slice(4, 8) + '-' + d.slice(8);
    return d;
  }

  function telHref(digits) {
    var d = digitsOnly(digits);
    return d ? ('tel:' + d) : '';
  }

  /**
   * 글 안에 있는 전화번호 덩어리를 찾는다 (한국어 숫자 포함).
   * 예) "공일공 일이삼사 오육칠팔로 전화" → [{ digits:'01012345678', formatted:'010-1234-5678', tel:'tel:01012345678' }]
   * 날짜(2026-12-21 → 20261221)처럼 전화번호 모양이 아닌 숫자는 제외한다.
   */
  function extractPhoneCandidates(text) {
    var mapped = koreanDigitsToArabic(String(text == null ? '' : text));
    var out = [];
    var run = '';
    var i = 0;
    var n = mapped.length;
    function flush() {
      if (run.length >= PHONE_MIN_DIGITS && run.length <= PHONE_MAX_DIGITS && isValidPhoneDigits(run)) {
        out.push({ digits: run, formatted: formatPhone(run), tel: telHref(run) });
      }
      run = '';
    }
    while (i < n) {
      var ch = mapped.charAt(i);
      if (ch >= '0' && ch <= '9') {
        run += ch;
        i++;
        continue;
      }
      if (run) {
        // 숫자 사이의 공백·하이픈·점·괄호·연결어(에/으/로/번)는 이어 붙인다
        if (/[\s\-\.\(\)]/.test(ch) || ch === '에' || ch === '으' || ch === '로' || ch === '번' || ch === '다') {
          i++;
          continue;
        }
      }
      flush();
      i++;
    }
    flush();
    return out;
  }

  /** 글에서 전화번호를 중복 없이 뽑아 tel: 링크 정보로 돌려준다 */
  function extractPhoneNumbersFromText(text) {
    var cands = extractPhoneCandidates(text);
    var seen = {};
    var out = [];
    for (var i = 0; i < cands.length; i++) {
      var d = cands[i].digits;
      if (seen[d]) continue;
      seen[d] = true;
      out.push({ digits: d, formatted: formatPhone(d), tel: telHref(d) });
    }
    return out;
  }

  function normalizeNameKey(s) {
    return String(s == null ? '' : s)
      .replace(/\s+/g, '')
      .replace(/[.,!?~"'\(\)\[\]{}]/g, '')
      .toLowerCase();
  }

  /** 전화번호부 정리: 이름·번호가 맞는 항목만 남긴다 */
  function normalizeContacts(list) {
    var arr = Array.isArray(list) ? list : [];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var c = arr[i];
      if (!c || typeof c !== 'object') continue;
      var name = cleanLine(c.name, CONTACT_NAME_MAX);
      var digits = digitsOnly(c.phone != null ? c.phone : c.number);
      if (!name || !isValidPhoneDigits(digits)) continue;
      out.push({
        id: String(c.id || ('c' + i + '_' + digits)),
        name: name,
        phone: digits,
        updated: String(c.updated || '')
      });
    }
    return out;
  }

  /** 번호부 입력 검증 (이름 + 번호, 한국어 숫자도 허용) */
  function validateContact(input) {
    input = input || {};
    var errors = {};
    var name = cleanLine(input.name, CONTACT_NAME_MAX);
    if (!name) errors.name = '이름을 적어 주세요. 예) 엄마';
    var rawNum = input.phone != null ? input.phone : input.number;
    var mapped = koreanDigitsToArabic(cleanLine(rawNum, 30));
    var cands = extractPhoneCandidates(mapped);
    var digits = cands.length ? cands[0].digits : digitsOnly(mapped);
    if (!digits) errors.number = '전화번호를 적어 주세요. 예) 010-1234-5678';
    else if (!isValidPhoneDigits(digits)) errors.number = '전화번호를 확인해 주세요. 예) 010-1234-5678';
    if (errors.name || errors.number) return { ok: false, errors: errors, data: null };
    return { ok: true, errors: {}, data: { name: name, phone: digits } };
  }

  function addContact(list, input, today) {
    var arr = Array.isArray(list) ? list.slice() : [];
    var v = validateContact(input);
    if (!v.ok) return { ok: false, errors: v.errors, contact: null, list: arr };
    var c = {
      id: 'c' + Date.now() + '_' + arr.length,
      name: v.data.name,
      phone: v.data.phone,
      updated: isValidDateStr(today) ? String(today) : todayStr()
    };
    arr.push(c);
    return { ok: true, errors: {}, contact: c, list: arr };
  }

  function updateContact(list, id, input, today) {
    var arr = Array.isArray(list) ? list.slice() : [];
    var v = validateContact(input);
    if (!v.ok) return { ok: false, errors: v.errors, contact: null, list: arr };
    var found = null;
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] && arr[i].id === id) {
        arr[i] = { id: arr[i].id, name: v.data.name, phone: v.data.phone, updated: isValidDateStr(today) ? String(today) : todayStr() };
        found = arr[i];
        break;
      }
    }
    if (!found) return { ok: false, errors: { name: '수정할 번호를 찾지 못했어요.' }, contact: null, list: arr };
    return { ok: true, errors: {}, contact: found, list: arr };
  }

  function removeContact(list, id) {
    var arr = Array.isArray(list) ? list : [];
    return arr.filter(function (c) { return c && c.id !== id; });
  }

  /** 이름으로 번호부 찾기: 정확히 같은 이름 → 부분일치(공백 무시) */
  function findContactsByName(contacts, query) {
    var q = normalizeNameKey(query);
    var list = Array.isArray(contacts) ? contacts : [];
    if (!q) return { exact: null, matches: [] };
    var exact = null;
    var partial = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c) continue;
      var nk = normalizeNameKey(c.name);
      if (!nk) continue;
      if (nk === q) { if (!exact) exact = c; }
      else if (nk.indexOf(q) >= 0 || q.indexOf(nk) >= 0) partial.push(c);
    }
    if (exact) return { exact: exact, matches: [exact] };
    return { exact: null, matches: partial };
  }

  function tokenIsDigitOnly(tok) {
    var mapped = koreanDigitsToArabic(tok);
    if (!/[0-9]/.test(mapped)) return false;
    var rest = mapped.replace(/[0-9\s\-\.\(\)]/g, '').replace(/[에으론번요다로]/g, '');
    return rest === '';
  }

  function stripCallWords(tok) {
    var t = String(tok || '');
    for (var i = 0; i < CALL_WORDS.length; i++) {
      var w = CALL_WORDS[i];
      while (t.indexOf(w) >= 0) t = t.replace(w, '');
    }
    return t;
  }

  /** 말에서 부를 사람 이름만 뽑는다: "엄마한테 전화" → "엄마", "홍윤표 전화" → "홍윤표" */
  function extractCallName(text) {
    var raw = String(text == null ? '' : text).trim();
    if (!raw) return '';
    var hasNumber = extractPhoneCandidates(raw).length > 0;
    var parts = raw.split(/\s+/);
    var kept = [];
    for (var i = 0; i < parts.length; i++) {
      var tok = parts[i];
      if (!tok) continue;
      if (hasNumber && tokenIsDigitOnly(tok)) continue;
      var t = stripCallWords(tok);
      if (!t) continue;
      t = t.replace(/(한테|에게|께|으로|로|번으로|번|에)$/, '');
      t = t.replace(/^[.,!?~]+|[.,!?~]+$/g, '');
      if (t) kept.push(t);
    }
    return kept.join(' ').trim();
  }

  /**
   * 전화 음성/입력 해석.
   * 반환: { ok, kind:'contact'|'number'|'', name, contact, contacts, digits, formatted, tel, exact, ambiguous, reason, raw }
   */
  function parseCallSpeech(text, contacts) {
    var raw = String(text == null ? '' : text).trim();
    var out = {
      ok: false, kind: '', raw: raw, name: '', contact: null, contacts: [],
      digits: '', formatted: '', tel: '', exact: false, ambiguous: false, reason: ''
    };
    if (!raw) { out.reason = 'empty'; return out; }
    var cands = extractPhoneCandidates(raw);
    var cand = null;
    for (var i = 0; i < cands.length; i++) {
      if (!cand || cands[i].digits.length > cand.digits.length) cand = cands[i];
    }
    var nameQuery = extractCallName(raw);
    var lookup = findContactsByName(contacts, nameQuery);
    if (lookup.exact) {
      var ce = lookup.exact;
      out.ok = true; out.kind = 'contact'; out.name = ce.name; out.contact = ce; out.contacts = [ce];
      out.digits = ce.phone; out.formatted = formatPhone(ce.phone); out.tel = telHref(ce.phone); out.exact = true;
      return out;
    }
    if (lookup.matches.length === 1) {
      var c1 = lookup.matches[0];
      out.ok = true; out.kind = 'contact'; out.name = c1.name; out.contact = c1; out.contacts = [c1];
      out.digits = c1.phone; out.formatted = formatPhone(c1.phone); out.tel = telHref(c1.phone); out.exact = false;
      return out;
    }
    if (lookup.matches.length > 1) {
      out.ok = true; out.kind = 'contact'; out.name = nameQuery; out.contact = null; out.contacts = lookup.matches.slice(0, 6);
      out.ambiguous = true; out.exact = false;
      return out;
    }
    if (cand) {
      out.ok = true; out.kind = 'number'; out.name = '';
      out.digits = cand.digits; out.formatted = cand.formatted || formatPhone(cand.digits); out.tel = telHref(cand.digits);
      return out;
    }
    out.reason = nameQuery ? 'not_found' : 'empty';
    return out;
  }

  /** 이 말이 '전화 걸기' 요청인지 (주소·메모 질문과 헷갈리지 않게) */
  function looksLikeCallQuery(text) {
    var raw = String(text == null ? '' : text).trim();
    if (!raw) return false;
    var strongCall = /(전화\s*(걸|해|연결|줘|주|좀|부탁)|전화$|걸어줘|걸어|통화|연결해|콜해)/;
    // 주소·메모 질문은 "전화 걸어" 같은 분명한 말이 있을 때만 전화로 본다 (예: "전화정비소 비밀번호")
    if (/주소|비밀번호|번길|도로명|지번|아파트|건물|메모/.test(raw)) return strongCall.test(raw);
    if (strongCall.test(raw)) return true;
    var cands = extractPhoneCandidates(raw);
    if (!cands.length) return false;
    var mapped = koreanDigitsToArabic(raw);
    var rest = mapped.replace(/[0-9\s\-\.\(\)]/g, '').replace(/[에으론번요다로]/g, '');
    return rest.length <= 1;
  }

  /* ------------------------------------------------------------------ *
   * 7. 오토바이 정비 일지 — v2.9.0
   *    - 기록: 날짜·주행거리(km)·정비 항목·비용(원)·메모
   *    - 현재 주행거리 + 항목별 정비 주기 → 다음 정비까지 남은 km
   *    - 남은 km 300 이내면 '곧 정비', 0 이하면 '정비 시기 지남'
   * ------------------------------------------------------------------ */

  // v2.13.1: 주유(기름값)도 정비·주유 통합 합계에 들어가게 항목 선택에 추가. km 주기 항목은 기존 6종 그대로 둔다(주유는 km 주기 없음).
  var MAINT_ITEMS = ['엔진오일', '타이어', '체인', '브레이크', '배터리', '주유', '기타'];
  var MAINT_INTERVAL_ITEMS = ['엔진오일', '타이어', '체인', '브레이크', '배터리', '기타'];
  var DEFAULT_SERVICE_INTERVALS = { '엔진오일': 2500, '타이어': 10000, '체인': 1000, '브레이크': 5000, '배터리': 20000, '기타': 0 };
  var MAINT_ALERT_KM = 300;
  var MAINT_MAX_ODOMETER = 999999;
  var MAINT_MAX_COST = 10000000;
  var MAINT_MAX_INTERVAL = 100000;

  function defaultMaintenance() {
    return { records: [], odometer: 0, intervals: Object.assign({}, DEFAULT_SERVICE_INTERVALS) };
  }

  function sortMaintenanceRecords(list) {
    return (list || []).slice().sort(function (a, b) {
      var c = Number(b.odometer || 0) - Number(a.odometer || 0);
      if (c !== 0) return c;
      c = String(b.date || '').localeCompare(String(a.date || ''));
      if (c !== 0) return c;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
  }

  function validateMaintenanceRecord(input, refDate) {
    input = input || {};
    var errors = {};
    var ref = (isValidDateStr(refDate) ? String(refDate) : todayStr());
    var date = String(input.date || ref).trim();
    if (!isValidDateStr(date)) errors.date = '날짜를 확인해 주세요.';
    var odo = (input.odometer === '' || input.odometer == null) ? NaN : toNum(input.odometer);
    if (isNaN(odo) || odo <= 0 || odo > MAINT_MAX_ODOMETER) errors.odometer = '그때 주행거리(km)를 1~999,999 사이로 적어 주세요.';
    var item = cleanLine(input.item, 20) || '기타';
    var cost = (input.cost === '' || input.cost == null) ? 0 : toNum(input.cost);
    if (isNaN(cost) || cost < 0 || cost > MAINT_MAX_COST) errors.cost = '비용은 0~10,000,000원 사이로 적어 주세요.';
    var memo = cleanLine(input.memo, 80);
    if (errors.date || errors.odometer || errors.cost) return { ok: false, errors: errors, data: null };
    return {
      ok: true, errors: {},
      data: { date: date, odometer: Math.round(odo), item: item, cost: Math.round(cost), memo: memo }
    };
  }

  /** 저장된 정비 일지 정리(불러오기·가져오기용) */
  function normalizeMaintenance(raw) {
    var base = defaultMaintenance();
    if (!raw || typeof raw !== 'object') return base;
    var odo = toNum(raw.odometer);
    if (isFinite(odo) && odo >= 0 && odo <= MAINT_MAX_ODOMETER) base.odometer = Math.round(odo);
    var ints = (raw.intervals && typeof raw.intervals === 'object') ? raw.intervals : {};
    for (var i = 0; i < MAINT_INTERVAL_ITEMS.length; i++) {
      var it = MAINT_INTERVAL_ITEMS[i];
      if (Object.prototype.hasOwnProperty.call(ints, it)) {
        var v = toNum(ints[it]);
        if (isFinite(v) && v >= 0 && v <= MAINT_MAX_INTERVAL) base.intervals[it] = Math.round(v);
      }
    }
    var recs = Array.isArray(raw.records) ? raw.records : [];
    var clean = [];
    for (var r = 0; r < recs.length; r++) {
      var rec = recs[r];
      if (!rec || typeof rec !== 'object') continue;
      var vr = validateMaintenanceRecord({ date: rec.date, odometer: rec.odometer, item: rec.item, cost: rec.cost, memo: rec.memo });
      if (!vr.ok) continue;
      clean.push({
        id: String(rec.id || ('mt' + r + '_' + vr.data.odometer)),
        createdAt: String(rec.createdAt || ''),
        date: vr.data.date,
        odometer: vr.data.odometer,
        item: vr.data.item,
        cost: vr.data.cost,
        memo: vr.data.memo
      });
    }
    base.records = sortMaintenanceRecords(clean);
    return base;
  }

  function addMaintenanceRecord(maint, input, today) {
    var m = normalizeMaintenance(maint);
    var v = validateMaintenanceRecord(input, today);
    if (!v.ok) return { ok: false, errors: v.errors, record: null, maint: m };
    var rec = {
      id: 'mt' + Date.now() + '_' + m.records.length,
      createdAt: new Date().toISOString(),
      date: v.data.date, odometer: v.data.odometer, item: v.data.item, cost: v.data.cost, memo: v.data.memo
    };
    m.records.push(rec);
    m.records = sortMaintenanceRecords(m.records);
    if (rec.odometer > m.odometer) m.odometer = rec.odometer;
    return { ok: true, errors: {}, record: rec, maint: m };
  }

  function updateMaintenanceRecord(maint, id, input, today) {
    var m = normalizeMaintenance(maint);
    var v = validateMaintenanceRecord(input, today);
    if (!v.ok) return { ok: false, errors: v.errors, record: null, maint: m };
    var found = null;
    for (var i = 0; i < m.records.length; i++) {
      if (m.records[i].id === id) {
        m.records[i] = {
          id: id,
          createdAt: m.records[i].createdAt || '',
          date: v.data.date, odometer: v.data.odometer, item: v.data.item, cost: v.data.cost, memo: v.data.memo
        };
        found = m.records[i];
        break;
      }
    }
    if (!found) return { ok: false, errors: { id: '수정할 정비 기록을 찾지 못했어요.' }, record: null, maint: m };
    m.records = sortMaintenanceRecords(m.records);
    if (found.odometer > m.odometer) m.odometer = found.odometer;
    return { ok: true, errors: {}, record: found, maint: m };
  }

  function removeMaintenanceRecord(maint, id) {
    var m = normalizeMaintenance(maint);
    m.records = m.records.filter(function (r) { return r.id !== id; });
    return m;
  }

  function setMaintenanceOdometer(maint, value) {
    var m = normalizeMaintenance(maint);
    var n = (value === '' || value == null) ? NaN : toNum(value);
    if (isNaN(n) || n < 0 || n > MAINT_MAX_ODOMETER) {
      return { ok: false, error: '현재 주행거리를 0~999,999km 사이 숫자로 적어 주세요.', maint: m };
    }
    m.odometer = Math.round(n);
    return { ok: true, error: '', maint: m };
  }

  function setMaintenanceInterval(maint, item, km) {
    var m = normalizeMaintenance(maint);
    if (MAINT_INTERVAL_ITEMS.indexOf(item) < 0) return { ok: false, error: '정비 항목을 확인해 주세요.', maint: m };
    var n = (km === '' || km == null) ? NaN : toNum(km);
    if (isNaN(n) || n < 0 || n > MAINT_MAX_INTERVAL) {
      return { ok: false, error: '정비 주기는 0~100,000km 사이로 적어 주세요. (0은 알림 안 함)', maint: m };
    }
    m.intervals[item] = Math.round(n);
    return { ok: true, error: '', maint: m };
  }

  /** 항목별 다음 정비 상태: { item, interval, lastOdometer, nextOdometer, remaining, status:'over'|'soon'|'ok'|'none' } */
  function maintenanceStatuses(maint) {
    var m = normalizeMaintenance(maint);
    var current = Number(m.odometer) || 0;
    var out = [];
    for (var i = 0; i < MAINT_INTERVAL_ITEMS.length; i++) {
      var item = MAINT_INTERVAL_ITEMS[i];
      var interval = Number(m.intervals[item]) || 0;
      if (interval <= 0) continue;
      var last = null;
      for (var r = 0; r < m.records.length; r++) {
        var rec = m.records[r];
        if (rec.item !== item) continue;
        if (!last || rec.odometer > last.odometer || (rec.odometer === last.odometer && String(rec.date) > String(last.date))) last = rec;
      }
      if (!last) {
        out.push({ item: item, interval: interval, lastOdometer: null, lastDate: '', nextOdometer: null, remaining: null, status: 'none' });
        continue;
      }
      var next = last.odometer + interval;
      var remaining = next - current;
      var status = remaining <= 0 ? 'over' : (remaining <= MAINT_ALERT_KM ? 'soon' : 'ok');
      out.push({
        item: item, interval: interval, lastOdometer: last.odometer, lastDate: last.date,
        nextOdometer: next, remaining: remaining, status: status
      });
    }
    return out;
  }

  function maintenanceDueList(maint) {
    return maintenanceStatuses(maint)
      .filter(function (s) { return s.status === 'over' || s.status === 'soon'; })
      .sort(function (a, b) { return a.remaining - b.remaining; });
  }

  /** 정비 요약: 누적 합계 · 올해 합계 · 이번 달 합계 + 다음 정비 상태 */
  function maintenanceSummary(maint, refDate) {
    var m = normalizeMaintenance(maint);
    var ref = isValidDateStr(refDate) ? String(refDate) : todayStr();
    var ym = ref.slice(0, 7);
    var yr = ref.slice(0, 4);
    var totalCost = 0;
    var monthCost = 0;
    var yearCost = 0;
    var monthCount = 0;
    var yearCount = 0;
    for (var i = 0; i < m.records.length; i++) {
      var rec = m.records[i];
      var c = Number(rec.cost) || 0;
      var d = String(rec.date || '');
      totalCost += c;
      if (d.slice(0, 7) === ym) { monthCost += c; monthCount++; }
      if (d.slice(0, 4) === yr) { yearCost += c; yearCount++; }
    }
    var statuses = maintenanceStatuses(m);
    var due = maintenanceDueList(m);
    return {
      odometer: m.odometer,
      recordCount: m.records.length,
      totalCost: totalCost,
      monthCost: monthCost,
      monthCount: monthCount,
      yearCost: yearCost,
      yearCount: yearCount,
      statuses: statuses,
      due: due,
      dueCount: due.length
    };
  }

  function formatKm(n) {
    var v = Math.round(Number(n) || 0);
    var neg = v < 0;
    var s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + s + 'km';
  }

  /* ── v2.13.1: 🎤 말로 정비·주유 추가 파서 (순수 함수) ──
   *  "타이어 교환 12만 원" → { ok:true, item:'타이어', cost:120000, memo:'타이어 교환' }
   *  "주유 4만 원" → { ok:true, item:'주유', cost:40000, memo:'주유' }
   *  "엔진오일 교환 3만 원" → { ok:true, item:'엔진오일', cost:30000, memo:'엔진오일 교환' }
   *  비용을 못 찾으면 { ok:false, error }.
   */
  var MAINT_SPEECH_ITEM_RULES = [
    { item: '주유', re: /(주유|기름|휘발유|가솔린|디젤|경유|오일\s*뱅크|주유소)/ },
    { item: '엔진오일', re: /(엔진\s*오일|오일\s*교환|오일\s*갈이|오일\s*체인지)/ },
    { item: '타이어', re: /(타이어|타어|타이아)/ },
    { item: '체인', re: /체인/ },
    { item: '브레이크', re: /(브레이크|브레이크\s*패드)/ },
    { item: '배터리', re: /(배터리|밧데리)/ }
  ];

  function maintSpeechItemOf(text) {
    var s = String(text == null ? '' : text);
    for (var i = 0; i < MAINT_SPEECH_ITEM_RULES.length; i++) {
      if (MAINT_SPEECH_ITEM_RULES[i].re.test(s)) return MAINT_SPEECH_ITEM_RULES[i].item;
    }
    return '기타';
  }

  // 메모에 남길 말에서 금액 부분만 뺀다 ("타이어 교환 12만 원" → "타이어 교환")
  function stripMaintenanceMoneyWords(text) {
    var s = String(text == null ? '' : text).replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
    s = s.replace(/(\d),(?=\d)/g, '$1').replace(/(\d),(?=\d)/g, '$1');
    var tokens = s.split(/\s+/);
    var out = [];
    var numRe = new RegExp('^[' + DELIVERY_NUM_CLASS + ',]+$');
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i].replace(/^[.,!?~·:;\-]+/, '').replace(/[.,!?~·:;\-]+$/, '');
      if (!t) continue;
      var hadWon = /원/.test(t);
      var core = t.replace(/(입니다|이에요|예요|이요|이고|정도|짜리|임|요)$/i, '').replace(/원+$/, '').replace(/,/g, '');
      var hasDigit = /[0-9]/.test(core);
      var hasUnit = /[십백천만억조]/.test(core);
      if (hadWon && !core) continue;                       // 떨어진 '원'
      if (core && numRe.test(core) && (hasDigit || hasUnit || hadWon)) continue;
      out.push(t);
    }
    return out.join(' ').replace(/\s+/g, ' ').trim();
  }

  function parseMaintenanceSpeech(text, today) {
    var raw = String(text == null ? '' : text).trim();
    var date = isValidDateStr(today) ? String(today) : todayStr();
    if (!raw) return { ok: false, error: '말한 내용이 비었어요. 예) “엔진오일 교환 3만 원”', item: '', cost: 0, memo: '', date: date, raw: raw };
    var item = maintSpeechItemOf(raw);
    // 금액 해석: '오일' 같은 한글 수사 모양의 항목 단어가 금액으로 잡히지 않게 항목 단어를 지운 문장으로 금액만 찾는다.
    var moneyText = raw.replace(/엔진\s*오일|오일\s*교환|오일\s*갈이|오일\s*체인지|오일|주유|기름|휘발유|가솔린|디젤|경유|주유소|타이어|타어|타이아|체인|브레이크|배터리|밧데리/g, ' ');
    var money = parseDeliverySpeech(moneyText);
    if (!money.ok || !(money.amount > 0)) {
      return { ok: false, error: '비용(원)을 못 들었어요. 예) “엔진오일 교환 3만 원” · “주유 2만 원”', item: item, cost: 0, memo: '', date: date, raw: raw };
    }
    if (money.amount > MAINT_MAX_COST) {
      return { ok: false, error: '비용이 너무 커요. 한 건 비용을 확인해 주세요.', item: item, cost: 0, memo: '', date: date, raw: raw };
    }
    var memo = stripMaintenanceMoneyWords(raw);
    memo = cleanLine(memo, 80) || item;
    return { ok: true, error: '', item: item, cost: Math.round(money.amount), memo: memo, date: date, raw: raw };
  }

  /* ------------------------------------------------------------------ *
   * 8. 후면 단속카메라 GPS 근접 알림 — v2.10.0
   *    - 거리: haversineM (미터)
   *    - 가까운 후면 카메라 한 대 + 반경 안에 들어오면 1회 알림
   *    - 같은 카메라 쿨다운 3분 · 500m 이상 벗어나면 해제
   *    - 라이더가 현재 위치로 직접 추가/삭제 (localStorage rider_voice_rear_cams_v1)
   * ------------------------------------------------------------------ */

  // v2.18.0: 사장님 지시(2026-12-25 10:45) — 후면 카메라 알림 거리는 300m 고정 (200/250/500 선택 UI 제거)
  var REAR_RADII = [300];
  var REAR_DEFAULT_RADIUS = 300;
  var REAR_COOLDOWN_MS = 180000;
  var REAR_RESET_DISTANCE_M = 500;
  var REAR_MAX_NAME = 30;
  var REAR_USER_MAX = 500;
  // v2.13.1: 진행 방향 필터 — 단방향 카메라는 라이더가 그 방향으로 갈 때만 알린다
  // v2.16.6: (1) 방향을 아직 모를 때(headingDeg === null)는 단방향 카메라를 아예 울리지 않는다(반대 차선 오탐 차단)
  //          (2) 허용 각도 75° → 60° 로 좁힘 (3) 직전 유효 방향을 90초까지 기억 (4) 반경 안에서 이미 지나친 뒤쪽 카메라는 건너뜀
  // v2.17.27: 방향·로직 전면 보강 — 아래 상수와 주석 참고 (기하 게이트 · 25m anchor · 45° · 25초 기억 · 정지 10초 리셋 · 15m 전방검사 · 쿨다운 제외)
  var REAR_HEADING_MIN_SPEED = 1.5;        // m/s (약 5.4km/h) 이상일 때 GPS heading 사용
  var REAR_HEADING_MIN_MOVE_M = 25;        // v2.17.27: 12 → 25m — GPS heading 이 없으면 기준점(anchor)에서 25m 이상 이동한 두 점으로 방위각 계산
  var REAR_HEADING_MAX_DIFF_DEG = 45;      // v2.17.27: 60 → 45° — 카메라 진행 방향과 이보다 크게 다르면(반대 차선 180° 등) 알림 안 함 (120° 띠 → 90° 띠)
  var REAR_HEADING_MEMORY_MS = 25000;      // v2.17.27: 90초 → 25초 — 마지막으로 확인한 유효 방향을 기억하는 시간(신호 대기·저속 중에도 유지)
  var REAR_AHEAD_MIN_DIST_M = 15;          // v2.17.27 값 유지(호환용) — v2.17.29: 15m 이내라도 검사를 건너뛰지 않는다(rearCamIsAhead 참고)
  var REAR_AHEAD_MAX_DIFF_DEG = 95;        // v2.16.6: 카메라 쪽 방위각과 진행 방향이 이보다 크게 다르면 이미 지나친(뒤쪽) 카메라
  var REAR_GEOMETRY_MIN_DIST_M = 15;       // v2.17.27: 이보다 멀고(> 15m) 반경 이내일 때 단방향 카메라 기하 게이트를 반드시 적용
  var REAR_GEOMETRY_MAX_DIFF_DEG = 60;     // v2.19.1: 95 → 60° — bearingDiffDeg(라이더→카메라 방위각, 카메라 bearingDeg) ≤ 60° 를 필수 조건으로 (커브 정방향 실측 최대 40.1° ≤ 60° · 옆 골목 직각 ~90° 차단)
  var REAR_LATERAL_MAX_M = 25;             // v2.19.1: 측방 거리 상한 — lateral = d×sin(geomDiff). 단속 도로 축에서 옆으로 25m 넘게 벗어나면 안 울림 (사장님 확정 20~25m 중 시뮬레이션으로 25m 채택: 47곳 정방향 누락 0 · σ5/σ8 1/940 · 네네치킨 137.6m·13:15 147.0m 옆 골목 차단 · 본선 13:11 24.7m 통과 · 옆 골목 30/50/80/100m 모두 차단)
  var REAR_BIDIR_HEADING_MAX_DIFF_DEG = 60; // v2.23.0: 양방향 카메라 도로 축(axisDeg mod 180°)과 라이더 진행 방향(headingDeg·travelDeg)의 최소 각도가 이보다 크면(교차·측면 도로) 후보 제외 — 양쪽 방향 모두 이 각도 안이면 허용 · 진행 방향을 모르면(null) 횡거리만으로 판단 · 단방향 기하 게이트 60° 와 같은 수준
  var REAR_MERGE_BLOCK_DIST_M = 0;         // v2.21.0: 합류(뒤에서 진입) 차단 게이트 — 카메라 단속 방향 축에서 라이더가 카메라보다 이만큼(0m) 이상 지난 쪽(alongAxis ≥ 이 값)이면 카메라를 지나지 않고 단속 도로로 뒤에서 합류한 것으로 보고 알리지 않는다 (온의사거리 우회전: 카메라 남서 65m 지점 · 교차로에서 우회전한 라이더는 카메라보다 65m 하류 → 차단)
  var REAR_HEADING_MAX_ACCURACY_M = 25;    // v2.17.27: 정확도(coords.accuracy)가 이보다 나쁜 좌표는 anchor/heading 갱신에서 제외
  var REAR_STATIONARY_SPEED_MPS = 0.5;     // v2.17.27: 이 속도 미만이면 정지로 봄
  var REAR_STATIONARY_RESET_MS = 10000;    // v2.17.27: 정지(또는 이동 미미)가 10초 이상 이어지면 기억된 방향을 null 로 리셋
  var REAR_HEADING_REPLACE_DIFF_DEG = 45;  // v2.17.27: 새 방위각이 직전 확정값과 이만큼(45°) 이상 다르면 2틱 연속 일치할 때만 교체
  var REAR_HEADING_CONFIRM_TOL_DEG = 30;   // v2.17.27: 2틱 연속 일치 판정 허용 오차(°)
  var REAR_HEADING_CONFIRM_WINDOW_MS = 5000; // v2.17.27: 2틱 확인 후보(pendingHeading)가 이보다 오래되면 새 후보로 봄
  var REAR_MOVE_HEADING_MIN_M = 20;        // v2.17.27: 이동 기준점에서 20m 이상 이동한 실제 이동 방위각 — reported heading 이 30° 이상 다르면(stale) 이동 방향을 우선
  // v2.17.29: 🛡️ 후면 카메라 역방향 원천 차단 — FixA(15m 우회 제거) + FixB(40m 실제 이동방위 veto) + FixC(리셋 후 12m 단방향 보류) + 최근 알림 기록
  var REAR_TRAVEL_MIN_M = 40;              // v2.17.29: 기준점에서 40m 이상 실제로 이동했을 때 두 점의 방위각을 '실제 이동 방위'로 삼는다(20m 는 노이즈에 흔들려 veto 에 쓰지 않음)
  var REAR_TRAVEL_MAX_SPEED_MPS = 35;      // v2.17.29: 실제 이동 방위 채택 속도 상한(126km/h) — 이보다 빠르면 GPS 점프로 보고 채택하지 않는다
  var REAR_TRAVEL_MEMORY_MS = 20000;       // v2.17.29: 실제 이동 방위 유효 시간 20초
  var REAR_TRAVEL_MAX_DIFF_DEG = 60;       // v2.17.29: 실제 이동 방위가 카메라 bearingDeg 와 이보다 크게 다르면(반대 방향 주행) 단방향 알림을 물리적으로 차단(veto)
  var REAR_RESET_HOLD_DIST_M = 12;         // v2.17.29: (재)시작·리셋 뒤 첫 기준점에서 12m 이상 실제 이동하기 전에는 단방향 알림을 보류한다
  var REAR_ALERT_LOG_MAX = 20;             // v2.17.29: 최근 후면 카메라 알림 기록 최대 보관 수

  function isFiniteNum(v) { return typeof v === 'number' && isFinite(v); }
  function coordNum(v) {
    if (v === null || v === undefined || v === '') return NaN;
    return Number(v);
  }
  function validLatLng(lat, lng) {
    return isFiniteNum(lat) && isFiniteNum(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 && !(lat === 0 && lng === 0);
  }

  /** 두 좌표 사이 거리(미터) — haversine. 잘못된 값이면 Infinity. */
  function haversineM(lat1, lng1, lat2, lng2) {
    var a = coordNum(lat1), b = coordNum(lng1), c = coordNum(lat2), d = coordNum(lng2);
    if (!validLatLng(a, b) || !validLatLng(c, d)) return Infinity;
    var R = 6371000;
    var toRad = Math.PI / 180;
    var dLat = (c - a) * toRad;
    var dLng = (d - b) * toRad;
    var s1 = Math.sin(dLat / 2);
    var s2 = Math.sin(dLng / 2);
    var h = s1 * s1 + Math.cos(a * toRad) * Math.cos(c * toRad) * s2 * s2;
    if (h > 1) h = 1;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /** 두 좌표 사이 진행 방위각(도, 0=정북 · 90=동 · 180=남 · 270=서). 잘못된 값이면 null. */
  function computeBearing(lat1, lng1, lat2, lng2) {
    var a = coordNum(lat1), b = coordNum(lng1), c = coordNum(lat2), d = coordNum(lng2);
    if (!validLatLng(a, b) || !validLatLng(c, d)) return null;
    var toRad = Math.PI / 180;
    var p1 = a * toRad, p2 = c * toRad;
    var dl = (d - b) * toRad;
    var y = Math.sin(dl) * Math.cos(p2);
    var x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    if (y === 0 && x === 0) return null;
    var deg = Math.atan2(y, x) * 180 / Math.PI;
    return (deg + 360) % 360;
  }

  /** 방위각을 0~360° 로 정리. 숫자가 아니면 null. */
  function normalizeHeadingDeg(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    if (!isFinite(n)) return null;
    return ((n % 360) + 360) % 360;
  }

  /** 두 방위각의 최소 각도 차이 (0~180°). */
  function bearingDiffDeg(a, b) {
    var ha = normalizeHeadingDeg(a), hb = normalizeHeadingDeg(b);
    if (ha === null || hb === null) return null;
    var d = Math.abs(ha - hb);
    return d > 180 ? 360 - d : d;
  }

  /**
   * 라이더의 현재 이동 방위각을 구한다 (v2.13.1).
   *  1) pos.coords.heading 이 유한한 숫자이고 speed 가 1.5m/s 이상이면 그 heading
   *  2) 아니면 직전 위치와 25m 이상(v2.17.27: 12 → 25m) 떨어졌을 때 두 점의 방위각(computeBearing)
   *  3) 둘 다 아니면 null(방향 모름 → 단방향 카메라는 알리지 않음)
   */
  function resolveRiderHeading(coords, prevPos, lat, lng) {
    if (coords && typeof coords === 'object') {
      var h = coords.heading;
      var sp = coords.speed;
      if (typeof h === 'number' && isFinite(h) && typeof sp === 'number' && isFinite(sp) && sp >= REAR_HEADING_MIN_SPEED) {
        return normalizeHeadingDeg(h);
      }
    }
    if (prevPos && typeof prevPos === 'object') {
      var plat = coordNum(prevPos.lat), plng = coordNum(prevPos.lng);
      var clat = coordNum(lat), clng = coordNum(lng);
      if (validLatLng(plat, plng) && validLatLng(clat, clng) && haversineM(plat, plng, clat, clng) >= REAR_HEADING_MIN_MOVE_M) {
        return computeBearing(plat, plng, clat, clng);
      }
    }
    return null;
  }

  /**
   * v2.16.6 / v2.17.27: 진행 방향 추적 상태 한 단계.
   *  - GPS coords.heading 이 유한한 숫자이고 speed >= 1.5m/s 이면 그 방향을 후보로 쓴다.
   *  - 아니면 anchorPos 에서 25m 이상(v2.17.27: 12 → 25m) 이동했을 때만 두 점의 방위각(computeBearing)을 계산한다.
   *  - 25m 미만(저속·신호 대기)이면 anchorPos 를 그대로 두고, 직전 유효 방향(lastHeading)이 25초 이내면 재사용한다.
   *  - v2.17.27 정확도(coords.accuracy) > 25m 인 좌표는 anchor/heading 갱신에서 제외하고 기억 방향만 재사용/만료한다.
   *  - v2.17.27 정지(speed < 0.5m/s 또는 이동 미미)가 10초 이상 이어지면 기억 방향(lastHeading)을 null 로 리셋한다.
   *  - v2.17.27 새 방위각이 직전 확정값과 45° 이상 다르면 2틱 연속 일치(허용 오차 30°)할 때만 교체한다.
   *            단, 한 번에 깔끔히 이동한 유효 fix(anchor 두 점 방위각은 이동거리 ≥ max(25m, 8×정확도),
   *            GPS heading 은 직전 기준점에서 25m 이상 이동)는 즉시 교체한다.
   *  - 방향을 전혀 모르면 headingDeg = null.
   * 입력: coords, anchorPos {lat,lng,at}, lastHeading {deg,at}, lat, lng, nowMs,
   *       opts { pendingHeading:{deg,count,at}, stillSince:ms, repeatFix:bool } (선택)
   * 반환: { headingDeg, anchorPos, lastHeading, pendingHeading, stillSince, source }  (source: 'gps'|'anchor'|'memory'|null)
   */
  function trackRiderHeading(coords, anchorPos, lastHeading, lat, lng, nowMs, opts) {
    var now = Number(nowMs);
    if (!isFinite(now)) now = Date.now();
    var o = (opts && typeof opts === 'object') ? opts : {};
    var clat = coordNum(lat), clng = coordNum(lng);
    var hasFix = validLatLng(clat, clng);
    var anchor = null;
    if (anchorPos && typeof anchorPos === 'object') {
      var alat = coordNum(anchorPos.lat), alng = coordNum(anchorPos.lng);
      if (validLatLng(alat, alng)) anchor = { lat: alat, lng: alng, at: Number(anchorPos.at) || 0 };
    }
    var lastDeg = lastHeading ? normalizeHeadingDeg(lastHeading.deg) : null;
    var lastAt = (lastHeading && lastDeg !== null) ? (Number(lastHeading.at) || 0) : 0;
    var pending = null;
    if (o.pendingHeading && typeof o.pendingHeading === 'object') {
      var pdeg = normalizeHeadingDeg(o.pendingHeading.deg);
      if (pdeg !== null) pending = { deg: pdeg, count: Number(o.pendingHeading.count) || 1, at: Number(o.pendingHeading.at) || 0 };
    }
    var stillSince = (Number(o.stillSince) > 0 && isFinite(Number(o.stillSince))) ? Number(o.stillSince) : 0;

    // v2.17.27: 정확도가 나쁜 좌표(> 25m)는 anchor/heading 갱신에서 제외한다 (방위각 오염 방지)
    var acc = null;
    if (coords && typeof coords === 'object' && coords.accuracy !== undefined && coords.accuracy !== null && coords.accuracy !== '') {
      acc = Number(coords.accuracy);
    }
    var accBad = (acc !== null && isFinite(acc) && acc > REAR_HEADING_MAX_ACCURACY_M);
    var repeatFix = !!o.repeatFix;

    var sp = (coords && typeof coords === 'object' && !repeatFix) ? coords.speed : undefined;
    var speedNum = (typeof sp === 'number' && isFinite(sp)) ? sp : null;
    var movedM = (hasFix && anchor) ? haversineM(anchor.lat, anchor.lng, clat, clng) : 0;

    // v2.17.27: 정지 판정 — speed < 0.5m/s 또는 속도가 없을 때 이동 미미(< 1m)
    var stationary = false;
    if (repeatFix) stationary = true;
    else if (!accBad) {
      if (speedNum !== null) stationary = speedNum < REAR_STATIONARY_SPEED_MPS;
      else if (hasFix && anchor) stationary = movedM < 1;
    }
    if (stationary) {
      if (!stillSince) {
        stillSince = now;
        // 기준점을 잡은 뒤 같은 자리에서 10초 이상 지났다면 그때부터 정지였던 것으로 본다
        if (hasFix && anchor && movedM < 1 && anchor.at > 0 && now - anchor.at >= REAR_STATIONARY_RESET_MS) stillSince = anchor.at;
      }
    } else {
      stillSince = 0;
    }
    var stopped = (stillSince > 0 && now - stillSince >= REAR_STATIONARY_RESET_MS);

    // 3) 방향 없음/재사용 — anchor 유지 · 25초 이내 기억 방향 재사용 · 10초 이상 정지면 리셋
    function memoryResult() {
      if (stopped) {
        return { headingDeg: null, anchorPos: anchor, lastHeading: null, pendingHeading: null, stillSince: stillSince, source: null };
      }
      if (lastDeg !== null && now - lastAt <= REAR_HEADING_MEMORY_MS) {
        return { headingDeg: lastDeg, anchorPos: anchor, lastHeading: { deg: lastDeg, at: lastAt }, pendingHeading: pending, stillSince: stillSince, source: 'memory' };
      }
      return { headingDeg: null, anchorPos: anchor, lastHeading: lastDeg !== null ? { deg: lastDeg, at: lastAt } : null, pendingHeading: pending, stillSince: stillSince, source: null };
    }

    if (!hasFix || accBad || repeatFix) return memoryResult();

    // 1) 후보 방위각 — GPS heading 우선 (유한 숫자 + 속도 1.5m/s 이상)
    var cand = null;
    var candImmediate = false;   // 한 번에 25m 이상 깔끔히 이동한 유효 fix → 2틱 확인 없이 즉시 교체
    var candSource = null;       // v2.17.27: 'gps' | 'anchor' — stale heading 보정(moveHeading)을 GPS heading 일 때만 적용하기 위해
    var candAnchorNext = null;
    if (coords && typeof coords === 'object') {
      var h = normalizeHeadingDeg(coords.heading);
      if (h !== null && speedNum !== null && speedNum >= REAR_HEADING_MIN_SPEED) {
        cand = h;
        candImmediate = !!(anchor && movedM >= REAR_HEADING_MIN_MOVE_M);
        candSource = 'gps';
        candAnchorNext = { lat: clat, lng: clng, at: now };
      }
    }
    // 2) 기준점(anchor)에서 25m 이상 이동했으면 두 점 방위각 — 정확도가 나쁠수록 더 멀리 이동해야 계산한다(노이즈 방지)
    //    v2.17.27: anchor 최소 이동 25m, 정확도 acc 가 있으면 max(25, 4×acc) m 이상
    var anchorMoveNeed = Math.max(REAR_HEADING_MIN_MOVE_M, (acc !== null && isFinite(acc) ? acc * 4 : 0));
    if (cand === null) {
      if (!anchor) {
        anchor = { lat: clat, lng: clng, at: now };
        return memoryResult();
      } else if (movedM >= anchorMoveNeed) {
        var b = computeBearing(anchor.lat, anchor.lng, clat, clng);
        if (b !== null) {
          cand = b;
          // v2.17.27: 한 번에 충분히 깔끔히 이동한 유효 fix(이동거리 ≥ max(25m, 8×정확도))이면 즉시 교체,
          //          그 외에는 직전 확정값과 45° 이상 다를 때 2틱 연속 일치(허용 오차 30°)할 때만 교체한다.
          candImmediate = (movedM >= Math.max(REAR_HEADING_MIN_MOVE_M, (acc !== null && isFinite(acc) ? acc * 8 : 0)));
          candSource = 'anchor';
          candAnchorNext = { lat: clat, lng: clng, at: now };
        }
      }
    }
    if (cand === null) return memoryResult();

    // 후보 수용 — v2.17.27: 직전 확정값과 45° 이상 다르면 2틱 연속 일치해야 교체 (25m 이상 깔끔한 이동은 즉시)
    if (lastDeg === null || candImmediate) {
      return { headingDeg: cand, anchorPos: candAnchorNext || anchor, lastHeading: { deg: cand, at: now }, pendingHeading: null, stillSince: 0, source: candSource };
    }
    var diffLast = bearingDiffDeg(cand, lastDeg);
    if (diffLast === null || diffLast < REAR_HEADING_REPLACE_DIFF_DEG) {
      return { headingDeg: cand, anchorPos: candAnchorNext || anchor, lastHeading: { deg: cand, at: now }, pendingHeading: null, stillSince: 0, source: candSource };
    }
    if (pending && now - pending.at <= REAR_HEADING_CONFIRM_WINDOW_MS) {
      var diffPend = bearingDiffDeg(cand, pending.deg);
      if (diffPend !== null && diffPend <= REAR_HEADING_CONFIRM_TOL_DEG) {
        return { headingDeg: cand, anchorPos: candAnchorNext || anchor, lastHeading: { deg: cand, at: now }, pendingHeading: null, stillSince: 0, source: candSource };
      }
    }
    pending = { deg: cand, count: 1, at: now };
    if (lastDeg !== null && now - lastAt <= REAR_HEADING_MEMORY_MS) {
      return { headingDeg: lastDeg, anchorPos: anchor, lastHeading: { deg: lastDeg, at: lastAt }, pendingHeading: pending, stillSince: 0, source: 'memory' };
    }
    return { headingDeg: null, anchorPos: anchor, lastHeading: { deg: lastDeg, at: lastAt }, pendingHeading: pending, stillSince: 0, source: null };
  }

  /**
   * 카메라 방향에 맞는 진행인지 (v2.16.6 / v2.17.27).
   *  - 양방향 카메라(bearingDeg === null) → true (양쪽 모두 알림)
   *  - 단방향 카메라(bearingDeg 숫자): headingDeg 가 null(방향을 아직 모름)이면 false — 반대 차선 오탐 차단
   *    headingDeg 가 있으면 허용 각도(REAR_HEADING_MAX_DIFF_DEG = 45°, v2.17.27: 60 → 45) 이내일 때만 true
   *  - v2.17.27: kind !== '양방향' 인데 bearingDeg 가 없는 카메라(미래·외부·수동 항목)는 방향을 확인할 수 없으므로
   *    보수적으로 false — 반경만으로 무조건 울리지 않는다 (내장 후면 47곳은 모두 bearingDeg 를 가진다)
   */
  function rearCameraMatchesHeading(cam, headingDeg) {
    if (!cam || typeof cam !== 'object') return true;
    if (cam.kind === '양방향') return true;
    var cb = normalizeHeadingDeg(cam.bearingDeg);
    if (cb === null) return false;
    var rider = normalizeHeadingDeg(headingDeg);
    if (rider === null) return false;
    var diff = bearingDiffDeg(rider, cb);
    return diff !== null && diff <= REAR_HEADING_MAX_DIFF_DEG;
  }

  /**
   * v2.21.0: 카메라 단속 방향 축에서 라이더가 카메라보다 얼마나 지난 쪽에 있는지(미터).
   *   + = 카메라 단속 방향으로 이미 지난 곳(하류) · - = 카메라에 다가가는 쪽(상류). 잘못된 값이면 null.
   *   교차로 옆길에서 단속 도로로 뒤에서 합류해 카메라를 지나지 않은 경우(alongAxis ≥ 0)를 각도 게이트와 별개로 명시적으로 막는다.
   */
  function rearAlongAxisM(lat, lng, cam) {
    if (!cam || typeof cam !== 'object') return null;
    var cb = normalizeHeadingDeg(cam.bearingDeg);
    if (cb === null) return null;
    var back = computeBearing(cam.lat, cam.lng, lat, lng);   // 카메라 → 라이더 방위
    var d = haversineM(cam.lat, cam.lng, lat, lng);
    if (back === null || !isFinite(d)) return null;
    var diff = bearingDiffDeg(back, cb);
    if (diff === null) return null;
    return d * Math.cos(diff * Math.PI / 180);
  }

  /**
   * v2.16.6 / v2.17.27 / v2.17.29: 단방향 카메라가 진행 방향 '앞쪽'에 있는지.
   *  - 양방향 카메라는 검사하지 않는다 → true
   *  - 방위각 미확인 단방향은 보수적으로 false (알리지 않음)
   *  - v2.17.29(FixA): 15m 이내 우회를 제거 — 거리와 무관하게 heading 과 무관한 기하 게이트를 항상 적용:
   *      bearingDiffDeg(computeBearing(라이더→카메라), cam.bearingDeg) ≤ 95° 를 필수 조건으로 — 카메라 하류/반대쪽에서
   *      카메라를 바라보면 ~180° 라 heading 이 망가져도·U턴 직후여도·교차로 한가운데(15m 이내)여도 물리적으로 차단된다.
   *  - 라이더 heading 을 알면 toCam 이 진행 방향에서 95° 이내인지도 함께 검사한다.
   */
  function rearCamIsAhead(lat, lng, cam, headingDeg, distanceM) {
    if (!cam || typeof cam !== 'object') return true;
    if (cam.kind === '양방향') return true;
    var cb = normalizeHeadingDeg(cam.bearingDeg);
    if (cb === null) return false;
    var d = Number(distanceM);
    if (!isFinite(d)) return true;   // v2.17.29: 거리 값이 없을 때만 기하 판단을 건너뛴다 (d <= 15m 우회 제거)
    var toCam = computeBearing(lat, lng, cam.lat, cam.lng);
    if (toCam === null) return true;
    // v2.17.27: heading 과 무관한 기하 게이트 — 카메라 단속 방향(cam.bearingDeg) 기준
    var geomDiff = bearingDiffDeg(toCam, cb);
    if (geomDiff === null) return true;
    if (geomDiff > REAR_GEOMETRY_MAX_DIFF_DEG) return false;
    // v2.19.1: 측방 거리(단속 도로 축에서 옆으로 벗어난 거리) — 25m 초과면 옆 골목·평행 골목 오탐으로 보고 차단
    var lateral = d * Math.sin(geomDiff * Math.PI / 180);
    if (lateral > REAR_LATERAL_MAX_M) return false;
    // v2.21.0: 합류(뒤에서 진입) 차단 게이트 — 단속 방향 축에서 라이더가 카메라를 이미 지난 쪽(alongAxis ≥ 0)이면
    //          교차로 옆길에서 단속 도로로 뒤에서 합류해 카메라를 지나지 않은 경우이므로 알리지 않는다
    var alongAxis = rearAlongAxisM(lat, lng, cam);
    if (alongAxis !== null && alongAxis >= REAR_MERGE_BLOCK_DIST_M) return false;
    // 라이더 진행 방향을 알면 그 방향 기준 앞쪽 검사도 함께
    var rider = normalizeHeadingDeg(headingDeg);
    if (rider === null) return true;
    var diff = bearingDiffDeg(toCam, rider);
    if (diff === null) return true;
    return diff <= REAR_AHEAD_MAX_DIFF_DEG;
  }

  /**
   * v2.23.0: 양방향 카메라가 단속하는 도로 축(axisDeg) 위에 라이더가 있는지.
   *  - axisDeg 가 없는 양방향 카메라(사용자 직접 추가 등)는 기존처럼 반경만으로 판정 → true (안전 폴백)
   *  - 횡거리 lateral = d × sin(bearingDiffDeg(라이더→카메라, axisDeg)) — 단방향 v2.19.1 과 같은 공식·같은 상한 REAR_LATERAL_MAX_M(25m)
   *    를 넘으면 옆 도로·평행 도로로 보고 false
   *  - 앞·뒤 양쪽 모두 허용(양방향 본연) — 단방향의 alongAxis·합류 차단은 적용하지 않는다
   *  - 진행 방향을 알면(headingDeg 또는 travelDeg) 도로 축 mod 180° 와의 최소 각도가 REAR_BIDIR_HEADING_MAX_DIFF_DEG(60°) 이하여야 한다
   *    — 교차·측면 도로(직각)에서 축이 지나가는 자리를 지날 때 울리는 것을 막는다. 방향을 모르면(정지·저속) 횡거리만으로 판단.
   */
  function rearCamBidirOnRoad(lat, lng, cam, headingDeg, travelDeg) {
    if (!cam || typeof cam !== 'object' || cam.kind !== '양방향') return true;
    var ax = normalizeHeadingDeg(cam.axisDeg);
    if (ax === null) return true;   // axisDeg 없는 양방향 → 기존처럼 반경만
    var d = haversineM(lat, lng, cam.lat, cam.lng);
    if (!isFinite(d)) return true;
    var toCam = computeBearing(lat, lng, cam.lat, cam.lng);
    if (toCam === null) return true;
    var geomDiff = bearingDiffDeg(toCam, ax);
    if (geomDiff === null) return true;
    var lateral = d * Math.sin(geomDiff * Math.PI / 180);
    if (lateral > REAR_LATERAL_MAX_M) return false;
    var rider = normalizeHeadingDeg(headingDeg);
    if (rider !== null) {
      var hAlign = Math.min(bearingDiffDeg(rider, ax), bearingDiffDeg(rider, ax + 180));
      if (hAlign > REAR_BIDIR_HEADING_MAX_DIFF_DEG) return false;
    }
    var travel = normalizeHeadingDeg(travelDeg);
    if (travel !== null) {
      var tAlign = Math.min(bearingDiffDeg(travel, ax), bearingDiffDeg(travel, ax + 180));
      if (tAlign > REAR_BIDIR_HEADING_MAX_DIFF_DEG) return false;
    }
    return true;
  }

  /** '180m' / '1.2km' */
  function formatDistance(m) {
    var v = Number(m);
    if (!isFinite(v) || v < 0) return '-';
    if (v < 1000) return Math.round(v) + 'm';
    return (Math.round(v / 100) / 10).toFixed(1) + 'km';
  }

  function roundSpeakMeters(m) {
    var v = Number(m);
    if (!isFinite(v) || v < 0) v = 0;
    var r = Math.round(v / 10) * 10;
    return r < 10 ? 10 : r;
  }

  /** 알림 음성 문구 (v2.17.26) — "후면 카메라 단속 중입니다. 안전 운전하세요." · 양방향 "양방향 카메라 단속 중입니다. 안전 운전하세요." */
  function rearAlertPhrase(cam, distanceM) {
    if (cam && cam.kind === '양방향') return '양방향 카메라 단속 중입니다. 안전 운전하세요.';
    return '후면 카메라 단속 중입니다. 안전 운전하세요.';
  }

  function normalizeRearCamera(cam, index) {
    if (!cam || typeof cam !== 'object') return null;
    var lat = coordNum(cam.lat), lng = coordNum(cam.lng);
    if (!validLatLng(lat, lng)) return null;
    var kind = (cam.kind === '양방향') ? '양방향' : '후면';
    var name = cleanLine(cam.name, 40) || '후면 단속카메라';
    var id = cleanLine(cam.id, 60) || ('rc' + index);
    var out = {
      id: id,
      kind: kind,
      name: name,
      lat: lat,
      lng: lng,
      source: (cam.source === 'user') ? 'user' : 'builtin'
    };
    if (cam.road) out.road = cleanLine(cam.road, 40);
    if (cam.direction) out.direction = cleanLine(cam.direction, 60);
    // v2.13.1: 진행 방위각. 양방향은 null(양쪽 모두 알림), 확인 못 한 단방향은 넣지 않는다(반경 알림만).
    if (kind === '양방향') out.bearingDeg = null;
    else if (cam.bearingDeg !== null && cam.bearingDeg !== undefined) {
      var bd = normalizeHeadingDeg(cam.bearingDeg);
      if (bd !== null) out.bearingDeg = bd;
    }
    // v2.23.0: 양방향 카메라가 단속하는 도로 축 방위각(도로가 뻗은 방향 · 양쪽 동일 · bearingDeg 는 null 유지). 없으면 반경만으로 울리는 기존 폴백
    if (kind === '양방향' && cam.axisDeg !== null && cam.axisDeg !== undefined && cam.axisDeg !== '') {
      var axd = normalizeHeadingDeg(cam.axisDeg);
      if (axd !== null) out.axisDeg = axd;
    }
    if (cam.addr) out.addr = cleanLine(cam.addr, 120);
    if (cam.sigungu) out.sigungu = cleanLine(cam.sigungu, 20);
    var lim = coordNum(cam.limit);
    if (isFinite(lim) && lim > 0) out.limit = Math.round(lim);
    if (cam.ref) out.ref = cleanLine(cam.ref, 30);
    if (cam.createdAt) out.createdAt = cleanLine(cam.createdAt, 40);
    return out;
  }

  function normalizeRearCameras(list, source) {
    var out = [];
    if (!Array.isArray(list)) return out;
    var seen = {};
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c && typeof c === 'object' && !c.source && source) c = Object.assign({}, c, { source: source });
      var n = normalizeRearCamera(c, i);
      if (!n) continue;
      if (seen[n.id]) n.id = n.id + '-' + i;
      seen[n.id] = true;
      out.push(n);
    }
    return out;
  }

  /** 내장 rear_cameras.json 스키마 검사 */
  function validateRearCameraData(data) {
    var errors = [];
    if (!data || typeof data !== 'object') return { ok: false, errors: ['데이터가 객체가 아니에요'], count: 0 };
    if (!data.meta || typeof data.meta !== 'object') errors.push('meta 가 없어요');
    if (!Array.isArray(data.cameras)) errors.push('cameras 배열이 없어요');
    var cams = Array.isArray(data.cameras) ? data.cameras : [];
    if (!cams.length) errors.push('카메라가 0대예요');
    var seen = {};
    for (var i = 0; i < cams.length; i++) {
      var c = cams[i];
      if (!c || typeof c !== 'object') { errors.push('cameras[' + i + '] 형식 오류'); continue; }
      if (!c.id) errors.push('cameras[' + i + '] id 없음');
      else if (seen[c.id]) errors.push('cameras[' + i + '] id 중복: ' + c.id);
      else seen[c.id] = true;
      if (!c.name) errors.push('cameras[' + i + '] name 없음');
      if (c.kind !== '후면' && c.kind !== '양방향') errors.push('cameras[' + i + '] kind 오류: ' + c.kind);
      if (!validLatLng(coordNum(c.lat), coordNum(c.lng))) errors.push('cameras[' + i + '] 좌표 오류');
      if (c.kind === '양방향') {
        if (c.bearingDeg !== null) errors.push('cameras[' + i + '] 양방향은 bearingDeg null 이어야 함');
        // v2.23.0: axisDeg(도로 축 방위각)는 선택 — 있으면 0~360° 숫자여야 한다
        if (c.axisDeg !== null && c.axisDeg !== undefined && c.axisDeg !== '') {
          var adeg = coordNum(c.axisDeg);
          if (!isFiniteNum(adeg) || adeg < 0 || adeg > 360) errors.push('cameras[' + i + '] axisDeg 오류: ' + c.axisDeg);
        }
      } else if (c.bearingDeg !== null && c.bearingDeg !== undefined) {
        var bdeg = coordNum(c.bearingDeg);
        if (!isFiniteNum(bdeg) || bdeg < 0 || bdeg > 360) errors.push('cameras[' + i + '] bearingDeg 오류: ' + c.bearingDeg);
      }
    }
    return { ok: errors.length === 0, errors: errors, count: cams.length };
  }

  /**
   * 가장 가까운 카메라 한 대. 없으면 null.
   *  - headingDeg 를 주면 진행 방향에 맞는 카메라만 고른다 (v2.13.1)
   *  - radius 를 주면 그 반경 안에 있는 단방향 카메라 중 이미 지나친(뒤쪽) 카메라는 건너뛴다 (v2.16.6 · v2.17.27 기하 게이트)
   *  - v2.17.27: excludeIds(쿨다운 기록 { camId: {at} })를 주면 그 카메라는 후보에서 건너뛴다 —
   *    쿨다운 중인 가까운 카메라가 다른 유효 카메라의 알림을 삼키지 않게 한다
   *  - v2.17.29(FixB): travelDeg(40m 실제 이동 방위)가 카메라 bearingDeg 와 60° 초과로 다르면 단방향 카메라는 후보에서 건너뛴다
   *    — heading(폰이 보고한 값)이 무엇이든 실제로 반대 방향으로 달리고 있으면 울리지 않는다. 양방향 카메라는 그대로.
   */
  function nearestRearCamera(cameras, lat, lng, headingDeg, radius, excludeIds, travelDeg) {
    var list = cameras || [];
    var r = Number(radius);
    var hasRadius = isFinite(r) && r > 0;
    var best = null;
    var travel = normalizeHeadingDeg(travelDeg);   // v2.17.29 FixB: 실제 이동 방위 (없으면 null → veto 없음)
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || typeof c !== 'object') continue;
      if (excludeIds && Object.prototype.hasOwnProperty.call(excludeIds, String(c.id))) continue;
      if (!rearCameraMatchesHeading(c, headingDeg)) continue;
      // v2.17.29 FixB: 40m 실제 이동 방위 veto — headingSource('gps'|'anchor'|'memory') 와 무관하게 적용한다
      if (travel !== null && c.kind !== '양방향') {
        var cbTravel = normalizeHeadingDeg(c.bearingDeg);
        if (cbTravel !== null) {
          var travelDiff = bearingDiffDeg(travel, cbTravel);
          if (travelDiff !== null && travelDiff > REAR_TRAVEL_MAX_DIFF_DEG) continue;
        }
      }
      var clat = coordNum(c.lat), clng = coordNum(c.lng);
      if (!validLatLng(clat, clng)) continue;
      var d = haversineM(lat, lng, clat, clng);
      if (d === Infinity) continue;
      // v2.23.0: 양방향 카메라도 단속 도로 축 위(횡거리 ≤ 25m · 진행 방향이 축 mod 180° 안)일 때만 후보로 남긴다. 단방향은 아래 기존 rearCamIsAhead 그대로
      if (hasRadius && d <= r && c.kind === '양방향' && !rearCamBidirOnRoad(lat, lng, c, headingDeg, travelDeg)) continue;
      if (hasRadius && d <= r && !rearCamIsAhead(lat, lng, c, headingDeg, d)) continue;
      if (!best || d < best.distance) best = { cam: c, distance: d };
    }
    return best;
  }

  /** 라이더가 직접 추가·삭제하는 카메라 목록 정리 */
  function normalizeUserRearCams(raw) {
    var list = Array.isArray(raw) ? raw : [];
    var out = [];
    var seen = {};
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || typeof c !== 'object') continue;
      var lat = coordNum(c.lat), lng = coordNum(c.lng);
      if (!validLatLng(lat, lng)) continue;
      var id = cleanLine(c.id, 60) || ('my' + i + '_' + Math.round(lat * 10000) + '_' + Math.round(lng * 10000));
      if (seen[id]) continue;
      seen[id] = true;
      out.push({
        id: id,
        kind: '후면',
        name: cleanLine(c.name, REAR_MAX_NAME) || ('내가 추가한 후면 카메라 ' + (out.length + 1)),
        lat: lat,
        lng: lng,
        source: 'user',
        createdAt: String(c.createdAt || '')
      });
      if (out.length >= REAR_USER_MAX) break;
    }
    return out;
  }

  /** 라이더가 현재 GPS 위치로 추가 — { ok, errors, list, cam } */
  function addUserRearCam(list, input, nowIso) {
    var cur = normalizeUserRearCams(list);
    input = input || {};
    var errors = {};
    var lat = coordNum(input.lat), lng = coordNum(input.lng);
    if (!validLatLng(lat, lng)) errors.location = '현재 위치(GPS)를 먼저 받아야 해요.';
    var name = cleanLine(input.name, REAR_MAX_NAME);
    if (errors.location) return { ok: false, errors: errors, list: cur, cam: null };
    if (cur.length >= REAR_USER_MAX) return { ok: false, errors: { list: '저장할 수 있는 개수를 넘었어요.' }, list: cur, cam: null };
    // 같은 자리(20m 이내)에 이미 추가한 카메라가 있으면 새로 만들지 않는다.
    for (var i = 0; i < cur.length; i++) {
      if (haversineM(lat, lng, cur[i].lat, cur[i].lng) <= 20) {
        return { ok: true, duplicate: true, errors: {}, list: cur, cam: cur[i] };
      }
    }
    var ts = String(nowIso || new Date().toISOString());
    // 같은 1ms 안에 두 번 추가돼도 id 가 겹치지 않게 기존 목록과 대조한다.
    var uid = 'my-' + String(Date.now()) + '-' + Math.floor(Math.random() * 1000);
    for (var g = 0; g < 50 && cur.some(function (c) { return c.id === uid; }); g++) {
      uid = 'my-' + String(Date.now()) + '-' + Math.floor(Math.random() * 1000);
    }
    var cam = {
      id: uid,
      kind: '후면',
      name: name || ('내가 추가한 후면 카메라 ' + (cur.length + 1)),
      lat: lat,
      lng: lng,
      source: 'user',
      createdAt: ts
    };
    var next = cur.concat([cam]);
    return { ok: true, duplicate: false, errors: {}, list: next, cam: cam };
  }

  function removeUserRearCam(list, id) {
    var cur = normalizeUserRearCams(list);
    var target = String(id || '');
    return cur.filter(function (c) { return c.id !== target; });
  }

  /**
   * 현재 좌표를 받았을 때 알림을 울릴지 판단한다.
   *  - alerted: 지금까지 울린 카메라 기록 { camId: { at: ms } }
   *  - 반경 안에 들어오면 trigger 반환 + alerted 에 기록
   *  - 같은 카메라는 3분 안에, 그리고 500m 이상 벗어나지 않으면 다시 울리지 않는다.
   */
  function processRearPosition(cameras, lat, lng, radius, alerted, nowMs, opts) {
    opts = opts || {};
    var headingDeg = normalizeHeadingDeg(opts.headingDeg);   // v2.16.6: null(방향 모름)이면 단방향 카메라는 울리지 않음 · 양방향·수동 카메라는 반경만으로 울림
    // v2.17.29(FixC): (재)시작·리셋 직후 12m 이상 실제로 이동하기 전에는 단방향 알림을 보류한다 —
    //   상태 초기화 창에서 폰이 순간 보고한 잘못된 coords.heading 을 그대로 믿고 헛울리는 것을 막는다.
    //   방향 표시(nearest)·양방향 카메라는 기존대로 두고, 알림 후보(trigger)에만 방향 미상(null)을 적용한다.
    var alertHeading = headingDeg;
    // v2.17.27: 실제 이동 방위각(opts.moveHeadingDeg — 이동 기준점에서 20m 이상 이동한 두 점의 방위각)이
    //          GPS heading(opts.headingSource === 'gps')과 30° 이상 다르면 이동 방향을 우선한다 — stale heading
    //          (이전 주행 방향이 남거나 GPS heading 이 실제와 다른 경우)이어도 실제로 반대 방향 주행이면 차단된다.
    //          anchor 두 점 방위각으로 계산한 heading 은 이미 실제 이동 기반이라 보정하지 않는다(노이즈로 오히려 해쳐짐).
    //          heading 자체가 없으면(null) 보수적으로 그대로 둔다(단방향 알림 보류).
    var moveDeg = normalizeHeadingDeg(opts.moveHeadingDeg);
    if (moveDeg !== null && headingDeg !== null && opts.headingSource === 'gps') {
      var hdiff = bearingDiffDeg(headingDeg, moveDeg);
      if (hdiff !== null && hdiff > REAR_HEADING_CONFIRM_TOL_DEG) headingDeg = moveDeg;
    }
    if (opts.singleHold) alertHeading = null; else alertHeading = headingDeg;   // v2.17.29(FixC): 보류 중에는 단방향 알림 후보에서 제외
    var cooldownMs = (opts.cooldownMs != null) ? Number(opts.cooldownMs) : REAR_COOLDOWN_MS;
    var resetM = (opts.resetM != null) ? Number(opts.resetM) : REAR_RESET_DISTANCE_M;
    var r = Number(radius);
    if (!isFinite(r) || r <= 0) r = REAR_DEFAULT_RADIUS;
    var now = Number(nowMs);
    if (!isFinite(now)) now = Date.now();
    var list = cameras || [];
    var prev = (alerted && typeof alerted === 'object') ? alerted : {};
    var next = {};
    var i, k;
    for (k in prev) {
      if (!Object.prototype.hasOwnProperty.call(prev, k)) continue;
      var rec = prev[k];
      if (!rec) continue;
      var at = Number(rec.at || 0);
      if (now - at >= cooldownMs) continue;
      var pos = null;
      for (i = 0; i < list.length; i++) {
        if (list[i] && String(list[i].id) === String(k)) { pos = list[i]; break; }
      }
      if (pos) {
        var dPrev = haversineM(lat, lng, pos.lat, pos.lng);
        if (dPrev > resetM) continue;
      }
      next[k] = { at: at };
    }
    // v2.17.29(FixB): 실제 이동 방위(travelDeg) — 카메라 bearingDeg 와 60° 초과로 다르면 단방향 카메라는 후보에서 빠진다
    var travelDeg = normalizeHeadingDeg(opts.travelDeg);
    var near = nearestRearCamera(list, lat, lng, headingDeg, r, null, travelDeg);   // 표시용 — 쿨다운 포함 가장 가까운 방향 일치 카메라
    // v2.17.27: 알림 후보는 쿨다운 중인 카메라를 건너뛰고 고른다 — 가까운 쿨다운 카메라가 다른 유효 카메라의 알림을 삼키지 않게
    // v2.17.29(FixC): singleHold 중에는 alertHeading(null)으로 단방향 카메라를 알림 후보에서 빼고 양방향만 남긴다
    var ready = nearestRearCamera(list, lat, lng, alertHeading, r, next, travelDeg);
    var trigger = null;
    var triggerDistance = null;
    if (ready && ready.distance <= r) {
      trigger = ready.cam;
      triggerDistance = ready.distance;
      next[trigger.id] = { at: now };
    }
    return {
      nearest: near ? near.cam : null,
      nearestDistance: near ? near.distance : Infinity,
      trigger: trigger,
      triggerDistance: triggerDistance,
      headingDeg: headingDeg,
      travelDeg: travelDeg,
      singleHold: !!opts.singleHold,
      alerted: next
    };
  }

  /* ------------------------------------------------------------------ *
   * v2.17.29 📋 최근 후면 카메라 알림 기록 — 재발 확정 진단 장치
   *  - 알림이 울릴 때마다 어떤 카메라·거리·입력 heading·출처·이동 방위·정확도·시각을 localStorage 에 최근 20건 남긴다
   *  - 이름·source 를 볼 수 없던 2026-12-24 19:35 온의사거리 건처럼 "다음 재발"을 1초에 확정하기 위한 기록
   * ------------------------------------------------------------------ */

  function rearHeadingSourceLabel(src) {
    if (src === 'gps') return 'GPS';
    if (src === 'anchor') return '이동25m';
    if (src === 'memory') return '기억';
    return '?';
  }

  function rearAlertLogNumber(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }

  /** 알림 기록 한 건을 정리한다. 필수(time·camId)가 없으면 null. */
  function rearAlertLogEntry(input) {
    if (!input || typeof input !== 'object') return null;
    var t = rearAlertLogNumber(input.time !== undefined ? input.time : input.t);
    if (t === null || t <= 0) return null;
    var camId = cleanLine(input.camId, 60);
    if (!camId) return null;
    return {
      time: Math.round(t),
      camId: camId,
      camName: cleanLine(input.camName, 40) || camId,
      kind: (input.kind === '양방향') ? '양방향' : '후면',
      dist: rearAlertLogNumber(input.dist),
      camBearing: normalizeHeadingDeg(input.camBearing),
      effHeading: normalizeHeadingDeg(input.effHeading),
      headingSource: cleanLine(input.headingSource, 12) || null,
      gpsHeading: normalizeHeadingDeg(input.gpsHeading),
      moveHeading: normalizeHeadingDeg(input.moveHeading),
      travelHeading: normalizeHeadingDeg(input.travelHeading),
      accuracy: rearAlertLogNumber(input.accuracy),
      speed: rearAlertLogNumber(input.speed),
      lat: rearAlertLogNumber(input.lat),
      lng: rearAlertLogNumber(input.lng),
      geomDiff: rearAlertLogNumber(input.geomDiff)
    };
  }

  /** 저장된 기록을 정리 — 잘못된 항목 제거 · 최신순 · 최대 REAR_ALERT_LOG_MAX(20)건 */
  function normalizeRearAlertLog(raw) {
    var list = Array.isArray(raw) ? raw : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var e = rearAlertLogEntry(list[i]);
      if (e) out.push(e);
    }
    out.sort(function (a, b) { return b.time - a.time; });
    return out.slice(0, REAR_ALERT_LOG_MAX);
  }

  /** 새 기록을 맨 앞에 더하고 최대 20건만 남긴다 */
  function appendRearAlertLog(list, entry) {
    var cur = normalizeRearAlertLog(list);
    var e = rearAlertLogEntry(entry);
    if (!e) return cur;
    return normalizeRearAlertLog([e].concat(cur));
  }

  /** 화면·복사용 한 줄 — `12-24 20:15:32 · 온의사거리 · 243m · 방향 31°(GPS) · GPS 31° · 카메라 31° · 실제이동 31° · 정확도 6m · 43km/h · 기하차 2°` */
  function formatRearAlertLogEntry(e) {
    if (!e || typeof e !== 'object') return '';
    var d = new Date(Number(e.time));
    var time = pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
    var parts = [time];
    parts.push((e.kind === '양방향' ? '양방향 ' : '') + (e.camName || e.camId || '?'));
    if (e.dist !== null && e.dist !== undefined && isFinite(Number(e.dist))) parts.push(formatDistance(e.dist));
    var s = '방향 ' + (e.effHeading === null || e.effHeading === undefined ? '-' : Math.round(e.effHeading) + '°') + '(' + rearHeadingSourceLabel(e.headingSource) + ')';
    if (e.gpsHeading !== null && e.gpsHeading !== undefined) s += ' · GPS ' + Math.round(e.gpsHeading) + '°';
    if (e.camBearing !== null && e.camBearing !== undefined) s += ' · 카메라 ' + Math.round(e.camBearing) + '°';
    if (e.travelHeading !== null && e.travelHeading !== undefined) s += ' · 실제이동 ' + Math.round(e.travelHeading) + '°';
    parts.push(s);
    if (e.accuracy !== null && e.accuracy !== undefined && isFinite(Number(e.accuracy))) parts.push('정확도 ' + Math.round(Number(e.accuracy)) + 'm');
    if (e.speed !== null && e.speed !== undefined && isFinite(Number(e.speed))) parts.push(Math.round(Number(e.speed) * 3.6) + 'km/h');
    if (e.geomDiff !== null && e.geomDiff !== undefined && isFinite(Number(e.geomDiff))) parts.push('기하차 ' + Math.round(Number(e.geomDiff)) + '°');
    return parts.join(' · ');
  }

  /* ------------------------------------------------------------------ *
   * 내보내기
   * ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ *
   * 9. 🛰️ GPS 튐(순간이동) 필터 · 하루 동선 기록 — v2.16.0
   *    - validateGpsFix / createGpsFilter: 정확도 나쁜 좌표·비정상 속도(순간이동) 좌표를 거른다
   *    - addTrackPoint / normalizeTracks / pruneTracks / clearTrackDay / trackStats
   *      (localStorage rider_voice_tracks_v1 · 날짜별 점 수 상한 · 최근 14일만 유지)
   * ------------------------------------------------------------------ */

  var GPS_ACCURACY_MAX_M = 120;        // 정확도(오차 반경 m)가 이보다 나쁜 좌표는 버린다
  var GPS_MAX_SPEED_MPS = 55;          // 약 198km/h — 이보다 빠르면 순간이동(GPS 튐)으로 본다
  var GPS_JUMP_MIN_DIST_M = 150;       // 150m 미만의 짧은 점프는 정확도 오차로 보고 통과
  var GPS_JUMP_MIN_WINDOW_MS = 800;     // 두 좌표 간격이 이보다 짧으면(연속 콜백) 속도 판정을 건너뛴다
  var GPS_REJECT_STREAK_REBASE = 3;     // 튐이 3번 연속이면 새 좌표를 기준으로 다시 잡는다
  var TRACK_MAX_POINTS_PER_DAY = 1200; // 하루 최대 저장 점 수 (용량 보호)
  var TRACK_MIN_MOVE_M = 12;           // 직전 저장 점에서 12m 이상 움직였을 때만 새 점 저장
  var TRACK_KEEP_DAYS = 14;            // 최근 14일 동선만 보관

  /** GPS 한 점 검사 — 허용하면 { ok:true, lat, lng, accuracy, at }, 아니면 { ok:false, reason } */
  function validateGpsFix(fix, prev, nowMs, opts) {
    opts = opts || {};
    var maxAcc = (opts.maxAccuracyM !== undefined && opts.maxAccuracyM !== null) ? Number(opts.maxAccuracyM) : GPS_ACCURACY_MAX_M;
    var maxSpeed = (opts.maxSpeedMps !== undefined && opts.maxSpeedMps !== null) ? Number(opts.maxSpeedMps) : GPS_MAX_SPEED_MPS;
    if (!(maxAcc > 0)) maxAcc = GPS_ACCURACY_MAX_M;
    if (!(maxSpeed > 0)) maxSpeed = GPS_MAX_SPEED_MPS;
    if (!fix || typeof fix !== 'object') return { ok: false, reason: 'empty' };
    var lat = coordNum(fix.lat !== undefined ? fix.lat : fix.latitude);
    var lng = coordNum(fix.lng !== undefined ? fix.lng : fix.longitude);
    if (!validLatLng(lat, lng)) return { ok: false, reason: 'invalid' };
    var accRaw = (fix.accuracy !== undefined) ? fix.accuracy : fix.acc;
    var acc = (accRaw === null || accRaw === undefined || accRaw === '') ? 0 : Number(accRaw);
    if (!isFinite(acc) || acc < 0) acc = 0;
    if (acc > maxAcc) return { ok: false, reason: 'accuracy', accuracy: Math.round(acc) };
    var at = Number(nowMs !== undefined ? nowMs : fix.at);
    if (!isFinite(at) || at <= 0) at = Date.now();
    var out = { ok: true, reason: '', lat: lat, lng: lng, accuracy: Math.round(acc), at: at };
    if (prev && validLatLng(coordNum(prev.lat), coordNum(prev.lng))) {
      var prevAt = Number(prev.at !== undefined ? prev.at : prev.t);
      var dtMs = at - prevAt;
      var winMs = (opts.minWindowMs !== undefined && opts.minWindowMs !== null) ? Number(opts.minWindowMs) : GPS_JUMP_MIN_WINDOW_MS;
      if (!(winMs >= 0)) winMs = GPS_JUMP_MIN_WINDOW_MS;
      if (isFinite(dtMs) && dtMs >= winMs) {
        var dist = haversineM(coordNum(prev.lat), coordNum(prev.lng), lat, lng);
        var dtSec = Math.max(dtMs / 1000, 0.5);
        var speed = dist / dtSec;
        if (isFinite(dist) && dist >= GPS_JUMP_MIN_DIST_M && speed > maxSpeed) {
          return { ok: false, reason: 'jump', distanceM: Math.round(dist), speedMps: Math.round(speed) };
        }
      }
    }
    return out;
  }

  /** 상태를 가진 GPS 필터 — 마지막으로 채택한 점을 기억해 순간이동 좌표를 걸러 낸다 */
  function createGpsFilter(opts) {
    var cfg = opts || {};
    var rebaseAfter = (cfg.rebaseAfter !== undefined && Number(cfg.rebaseAfter) > 0) ? Math.floor(Number(cfg.rebaseAfter)) : GPS_REJECT_STREAK_REBASE;
    var prev = null;
    var rejected = 0;
    var streak = 0;
    var lastReason = '';
    var lastInfo = null;
    function take(res) {
      prev = { lat: res.lat, lng: res.lng, accuracy: res.accuracy, at: res.at };
      streak = 0;
      lastReason = '';
      return res;
    }
    return {
      accept: function (fix, nowMs) {
        var res = validateGpsFix(fix, prev, nowMs, cfg);
        if (res.ok) return take(res);
        if (res.reason === 'jump') {
          // 같은 튐이 연속으로 여러 번 들어오면(기기 위치가 정말 옮겨졌거나 첫 좌표가 나빴던 것) 그 좌표를 새 기준으로 삼는다
          streak += 1;
          if (streak >= rebaseAfter) {
            var nf = fix || {};
            var at = Number(nowMs !== undefined ? nowMs : nf.at);
            if (!isFinite(at) || at <= 0) at = Date.now();
            var acc = Number(nf.accuracy !== undefined ? nf.accuracy : nf.acc) || 0;
            var lat = coordNum(nf.lat !== undefined ? nf.lat : nf.latitude);
            var lng = coordNum(nf.lng !== undefined ? nf.lng : nf.longitude);
            if (validLatLng(lat, lng) && acc <= GPS_ACCURACY_MAX_M) {
              return take({ ok: true, reason: 'rebase', lat: lat, lng: lng, accuracy: Math.round(acc), at: at });
            }
          }
          rejected += 1;
          lastReason = 'jump';
          lastInfo = res;
          return res;
        }
        streak = 0;
        rejected += 1;
        lastReason = res.reason || 'rejected';
        lastInfo = res;
        return res;
      },
      reset: function () { prev = null; streak = 0; lastReason = ''; },
      prev: function () { return prev; },
      rejectedCount: function () { return rejected; },
      lastReason: function () { return lastReason; },
      lastInfo: function () { return lastInfo; }
    };
  }

  /** 빈 동선 저장소 */
  function emptyTracks() { return { v: 1, days: {} }; }

  /** localStorage 에서 읽은 동선 저장소를 안전한 형태로 정리 (잘못된 점 제거 · 시각순 정렬 · 상한) */
  function normalizeTracks(raw) {
    var out = emptyTracks();
    if (!raw || typeof raw !== 'object' || !raw.days || typeof raw.days !== 'object') return out;
    for (var d in raw.days) {
      if (!Object.prototype.hasOwnProperty.call(raw.days, d)) continue;
      if (!isValidDateStr(d)) continue;
      var day = raw.days[d];
      var pts = Array.isArray(day) ? day : (day && Array.isArray(day.points) ? day.points : []);
      var clean = [];
      for (var i = 0; i < pts.length && clean.length < TRACK_MAX_POINTS_PER_DAY; i++) {
        var p = pts[i];
        if (!p || typeof p !== 'object') continue;
        var lat = coordNum(p.lat), lng = coordNum(p.lng), t = Number(p.t);
        if (!validLatLng(lat, lng) || !isFinite(t) || t <= 0) continue;
        clean.push({ t: Math.round(t), lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 });
      }
      clean.sort(function (a, b) { return a.t - b.t; });
      if (clean.length) out.days[d] = { points: clean };
    }
    return out;
  }

  /** 그날 동선 점 목록 (복사본) */
  function trackPointsFor(data, date) {
    var d = normalizeTracks(data);
    var day = d.days[date];
    return day ? day.points.slice() : [];
  }

  /** 하루 동선의 날짜 목록 (최근순) */
  function trackDates(data) {
    var d = normalizeTracks(data);
    var list = [];
    for (var k in d.days) if (Object.prototype.hasOwnProperty.call(d.days, k)) list.push(k);
    list.sort(function (a, b) { return b.localeCompare(a); });
    return list;
  }

  /**
   * 동선에 점 추가.
   *  - 직전 저장 점에서 TRACK_MIN_MOVE_M(12m) 미만이면 버린다(제자리 오차 먼지 줄이기)
   *  - 상한(TRACK_MAX_POINTS_PER_DAY)에 닿으면 오래된 점을 절반으로 솎아 낸 뒤 새 점을 넣는다
   *  반환: { data, added, reason, count }
   */
  function addTrackPoint(data, date, point, opts) {
    var d = normalizeTracks(data);
    if (!isValidDateStr(date)) return { data: d, added: false, reason: 'date', count: 0 };
    var maxPts = (opts && Number(opts.maxPoints) > 0) ? Math.floor(Number(opts.maxPoints)) : TRACK_MAX_POINTS_PER_DAY;
    var minMove = (opts && opts.minMoveM !== undefined && opts.minMoveM !== null) ? Number(opts.minMoveM) : TRACK_MIN_MOVE_M;
    var p = point || {};
    var lat = coordNum(p.lat), lng = coordNum(p.lng), t = Number(p.t);
    if (!validLatLng(lat, lng) || !isFinite(t) || t <= 0) return { data: d, added: false, reason: 'invalid', count: 0 };
    if (!d.days[date]) d.days[date] = { points: [] };
    var pts = d.days[date].points;
    var last = pts.length ? pts[pts.length - 1] : null;
    if (last && isFinite(minMove) && minMove > 0) {
      var moved = haversineM(last.lat, last.lng, lat, lng);
      if (moved < minMove) return { data: d, added: false, reason: 'near', count: pts.length };
    }
    if (pts.length >= maxPts) {
      var half = [];
      for (var i = 0; i < pts.length; i += 2) half.push(pts[i]);
      if (pts.length && half[half.length - 1] !== pts[pts.length - 1]) half.push(pts[pts.length - 1]);
      pts = half;
      d.days[date].points = pts;
    }
    pts.push({ t: Math.round(t), lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 });
    return { data: d, added: true, reason: '', count: pts.length };
  }

  /** 오래된 날짜 동선 정리 — 오늘 기준 keepDays 일보다 오래된 날짜 삭제 */
  function pruneTracks(data, keepDays, today) {
    var d = normalizeTracks(data);
    var keep = (Number(keepDays) > 0) ? Math.floor(Number(keepDays)) : TRACK_KEEP_DAYS;
    var base = isValidDateStr(today) ? today : todayStr();
    var bp = base.split('-');
    var cut = new Date(Number(bp[0]), Number(bp[1]) - 1, Number(bp[2]));
    cut.setDate(cut.getDate() - (keep - 1));
    var cutoff = dateToStr(cut);
    var removed = [];
    for (var k in d.days) {
      if (!Object.prototype.hasOwnProperty.call(d.days, k)) continue;
      if (k < cutoff) { delete d.days[k]; removed.push(k); }
    }
    return { data: d, removed: removed };
  }

  /** 그날 동선 지우기 */
  function clearTrackDay(data, date) {
    var d = normalizeTracks(data);
    if (d.days[date]) delete d.days[date];
    return d;
  }

  /** 그날 동선 통계 — 점 개수 · 이동 거리(m) · 시작/끝 시각 · 기록 시간(ms) */
  function trackStats(points) {
    var pts = Array.isArray(points) ? points : [];
    var count = 0, dist = 0, startAt = 0, endAt = 0, prev = null;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (!p || typeof p !== 'object') continue;
      var lat = coordNum(p.lat), lng = coordNum(p.lng), t = Number(p.t);
      if (!validLatLng(lat, lng)) continue;
      count += 1;
      if (isFinite(t) && t > 0) {
        if (!startAt || t < startAt) startAt = t;
        if (t > endAt) endAt = t;
      }
      if (prev) {
        var dd = haversineM(prev.lat, prev.lng, lat, lng);
        if (isFinite(dd)) dist += dd;
      }
      prev = { lat: lat, lng: lng };
    }
    return {
      count: count,
      distanceM: Math.round(dist),
      startAt: startAt,
      endAt: endAt,
      durationMs: (startAt && endAt >= startAt) ? (endAt - startAt) : 0
    };
  }

  /** 기록 시간 표시 — "1시간 12분" · "23분" · "40초" */
  function formatTrackDuration(ms) {
    var sec = Math.floor((Number(ms) || 0) / 1000);
    if (sec <= 0) return '0분';
    if (sec < 60) return sec + '초';
    var m = Math.floor(sec / 60), h = Math.floor(m / 60);
    m = m % 60;
    if (h > 0) return h + '시간' + (m ? ' ' + m + '분' : '');
    return m + '분';
  }

  /* ------------------------------------------------------------------ *
   * v2.17.17 🗺️ 동선 보기 실제 도로 지도 — OpenStreetMap 무료 타일(© OpenStreetMap contributors)
   *  · Web Mercator(256px 타일) 월드 픽셀 변환 · 자동 줌(11~17) · 화면에 보이는 타일 목록 계산
   *  · 외부 라이브러리(Leaflet)·API 키 없이 app.js 가 <canvas> 에 직접 그린다
   * ------------------------------------------------------------------ */
  var TRACK_TILE_SIZE = 256;
  var TRACK_TILE_MIN_ZOOM = 11;
  var TRACK_TILE_MAX_ZOOM = 19;   // v2.20.0: 17 → 19 (OpenStreetMap 표준 타일 최대 줌 19 · 타일 없으면 하위 줌 타일 확대 폴백)
  var TRACK_TILE_SINGLE_ZOOM = 16;   // 경로가 1점일 때 자동 줌
  var TRACK_TILE_AUTO_PAD = 0.18;    // 경로 둘레 여백 비율(양쪽 합 36%)
  var TRACK_TILE_URL_TEMPLATE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  var TRACK_MAP_ATTRIBUTION = '© OpenStreetMap contributors';

  // v2.20.0 🗺️ 오늘 동선 재생 — 배속(1x · 2x · 5x) · 백그라운드 동선 기록 연동 상수
  var TRACK_PLAY_SPEEDS = [1, 2, 5];
  var TRACK_BG_MIN_MOVE_M = 15;            // APK 백그라운드 기록(RiderMonitorService) — 최소 이동 15m
  var TRACK_BG_INTERVAL_MS = 30000;       // 또는 30초 간격
  var TRACK_BG_MAX_POINTS_PER_DAY = 1500; // 당일 상한 (네이티브)

  /**
   * v2.20.0: 줌 z 타일 (x, y) 이 없을 때(실패·미수신) 상위(더 낮은 줌) 타일에서 잘라 확대할 위치.
   *  drop=1 이면 부모 타일의 절반(128px)을 잘라 256px 로 확대한다.
   *  반환 { z, x, y, sx, sy, sw, sh } — 부모 타일 캐시 키는 z/x/y, 잘라 그릴 영역은 sx,sy,sw,sh.
   */
  function trackTileFallbackRect(z, x, y, drop) {
    var d = Math.max(1, Math.floor(Number(drop) || 1));
    var zz = Number(z), xx = Number(x), yy = Number(y);
    if (!isFinite(zz) || !isFinite(xx) || !isFinite(yy)) return null;
    if (d > zz) return null;
    var s = Math.pow(2, d);
    var px = Math.floor(xx / s), py = Math.floor(yy / s);
    var sub = TRACK_TILE_SIZE / s;
    return { z: zz - d, x: px, y: py, sx: (xx - px * s) * sub, sy: (yy - py * s) * sub, sw: sub, sh: sub };
  }

  /**
   * v2.20.0: 웹(app.js) 동선과 APK 백그라운드(RiderMonitorService) 동선을 합친다.
   *  - 시간순 정렬 · 시간이 같고 같은 자리(3m 이내, 30초 안)인 중복 점 제거 · 상한 초과 시 고르게 솎아 냄
   *  - 반환 { points, added, count } — added 는 incoming 중 새로 더해진 점 수
   */
  function mergeTrackPoints(existing, incoming, opts) {
    var maxPts = (opts && Number(opts.maxPoints) > 0) ? Math.floor(Number(opts.maxPoints)) : TRACK_MAX_POINTS_PER_DAY;
    var oldList = Array.isArray(existing) ? existing : [];
    var newList = Array.isArray(incoming) ? incoming : [];
    var oldKeys = {};
    var i, p;
    for (i = 0; i < oldList.length; i++) {
      p = oldList[i];
      if (!p) continue;
      var olat = coordNum(p.lat), olng = coordNum(p.lng), ot = Math.round(Number(p.t));
      if (!validLatLng(olat, olng) || !isFinite(ot) || ot <= 0) continue;
      oldKeys[ot + '|' + Math.round(olat * 1e6) + '|' + Math.round(olng * 1e6)] = 1;
    }
    var all = [];
    var src = oldList.concat(newList);
    for (i = 0; i < src.length; i++) {
      p = src[i];
      if (!p || typeof p !== 'object') continue;
      var lat = coordNum(p.lat), lng = coordNum(p.lng), t = Math.round(Number(p.t));
      if (!validLatLng(lat, lng) || !isFinite(t) || t <= 0) continue;
      all.push({ t: t, lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 });
    }
    all.sort(function (a, b) { return a.t - b.t; });
    var kept = [];
    for (i = 0; i < all.length; i++) {
      p = all[i];
      if (kept.length) {
        var last = kept[kept.length - 1];
        var dt = p.t - last.t;
        var dd = haversineM(last.lat, last.lng, p.lat, p.lng);
        if (dt === 0 && dd < 3) continue;                     // 같은 시각·같은 자리 중복
        if (dd < 3 && dt < 30000) continue;                   // 30초 안 3m 미만 — 웹·백그라운드가 같은 정차 지점을 각각 기록
      }
      kept.push(p);
    }
    if (maxPts > 0 && kept.length > maxPts) {
      var thinned = [];
      var step = kept.length / maxPts;
      for (i = 0; i < maxPts; i++) thinned.push(kept[Math.floor(i * step)]);
      if (kept.length && thinned[thinned.length - 1] !== kept[kept.length - 1]) thinned[thinned.length - 1] = kept[kept.length - 1];
      kept = thinned;
    }
    var added = 0;
    for (i = 0; i < newList.length; i++) {
      p = newList[i];
      if (!p) continue;
      var nlat = coordNum(p.lat), nlng = coordNum(p.lng), nt = Math.round(Number(p.t));
      if (!validLatLng(nlat, nlng) || !isFinite(nt) || nt <= 0) continue;
      var key = nt + '|' + Math.round(nlat * 1e6) + '|' + Math.round(nlng * 1e6);
      if (oldKeys[key]) continue;
      for (var k = 0; k < kept.length; k++) {
        if (kept[k].t === nt && Math.abs(kept[k].lat - Math.round(nlat * 1e6) / 1e6) < 0.0000005 && Math.abs(kept[k].lng - Math.round(nlng * 1e6) / 1e6) < 0.0000005) { added++; break; }
      }
    }
    return { points: kept, added: added, count: kept.length };
  }

  /** 기록 시각 → "HH:MM" (24시간 · 기기 시간대) */
  function formatTrackClock(ms) {
    var n = Number(ms);
    if (!isFinite(n) || n <= 0) return '--:--';
    var d = new Date(n);
    if (isNaN(d.getTime())) return '--:--';
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  /**
   * v2.20.0: 재생/스크럽 지점 정보 — 현재 시각(HH:MM) · 누적 거리 · 진행 지점(N / 전체)
   *  index 가 없으면(전체 보기) 마지막 점 기준.
   */
  function trackPlaybackInfo(points, index) {
    var pts = Array.isArray(points) ? points.slice() : [];
    var total = pts.length;
    if (!total) return { index: -1, total: 0, timeText: '--:--', distanceM: 0, distanceText: '0m', ratio: 0 };
    var i = Math.floor(Number(index));
    if (!isFinite(i) || i < 0) i = total - 1;
    if (i > total - 1) i = total - 1;
    var dist = 0, prev = null;
    for (var k = 0; k <= i; k++) {
      var p = pts[k];
      if (!p) continue;
      var lat = coordNum(p.lat), lng = coordNum(p.lng);
      if (!validLatLng(lat, lng)) continue;
      if (prev) dist += haversineM(prev.lat, prev.lng, lat, lng);
      prev = { lat: lat, lng: lng };
    }
    var cur = pts[i] || {};
    var dm = Math.round(dist);
    return {
      index: i, total: total,
      timeText: formatTrackClock(cur.t),
      distanceM: dm,
      distanceText: (dm >= 1000) ? ((Math.round(dm / 100) / 10) + 'km') : (dm + 'm'),
      ratio: (total > 1) ? (i / (total - 1)) : 0
    };
  }

  /** 줌 z · x · y 타일 주소 */
  function trackTileUrl(z, x, y) {
    return TRACK_TILE_URL_TEMPLATE.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y));
  }

  /** 위도·경도 → Web Mercator 월드 픽셀 (줌 z · 256px 타일 기준, 소수점 포함) */
  function trackWorldPx(lat, lng, z) {
    var la = Number(lat) * Math.PI / 180;
    var scale = TRACK_TILE_SIZE * Math.pow(2, Number(z));
    var x = (Number(lng) + 180) / 360 * scale;
    var y = (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * scale;
    return { x: x, y: y };
  }

  /** 위도·경도가 속한 타일 번호 { z, x, y } (춘천 37.8473,127.7453 · z=14 → x=14005, y=6328) */
  function latLngToTile(lat, lng, z) {
    var w = trackWorldPx(lat, lng, z);
    var n = Math.pow(2, Number(z));
    return {
      z: Number(z),
      x: Math.max(0, Math.min(n - 1, Math.floor(w.x / TRACK_TILE_SIZE))),
      y: Math.max(0, Math.min(n - 1, Math.floor(w.y / TRACK_TILE_SIZE)))
    };
  }

  /**
   * 동선 전체가 화면(W×H)에 들어오는 자동 줌 레벨(11~17).
   *  - 1점이면 16, 경로 폭이 화면을 넘으면 11(최소), 아주 좁으면 17(최대)
   *  - padFrac: 경로 둘레에 남길 여백 비율(기본 0.18 = 양쪽 합 36%)
   */
  function trackAutoZoom(points, width, height, padFrac) {
    var pts = Array.isArray(points) ? points : [];
    var W = Number(width) > 0 ? Number(width) : 640;
    var H = Number(height) > 0 ? Number(height) : 440;
    var pad = (padFrac === undefined || padFrac === null) ? TRACK_TILE_AUTO_PAD : Number(padFrac);
    if (!(pad >= 0 && pad < 0.45)) pad = TRACK_TILE_AUTO_PAD;
    var minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity, n = 0;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (!p) continue;
      var la = coordNum(p.lat), ln = coordNum(p.lng);
      if (!validLatLng(la, ln)) continue;
      n++;
      if (la < minLat) minLat = la;
      if (la > maxLat) maxLat = la;
      if (ln < minLng) minLng = ln;
      if (ln > maxLng) maxLng = ln;
    }
    if (n === 0) return TRACK_TILE_SINGLE_ZOOM;
    if (n === 1 || (maxLat === minLat && maxLng === minLng)) return TRACK_TILE_SINGLE_ZOOM;
    var a = trackWorldPx(maxLat, minLng, 0), b = trackWorldPx(minLat, maxLng, 0);
    var spanX0 = Math.abs(b.x - a.x), spanY0 = Math.abs(b.y - a.y);
    var availW = Math.max(1, W * (1 - pad * 2)), availH = Math.max(1, H * (1 - pad * 2));
    var z = TRACK_TILE_MIN_ZOOM;
    for (var zz = TRACK_TILE_MAX_ZOOM; zz >= TRACK_TILE_MIN_ZOOM; zz--) {
      var scale = Math.pow(2, zz);
      if (spanX0 * scale <= availW && spanY0 * scale <= availH) { z = zz; break; }
    }
    return Math.max(TRACK_TILE_MIN_ZOOM, Math.min(TRACK_TILE_MAX_ZOOM, z));
  }

  /** 화면에 보이는 타일 목록 (centerX·centerY 는 줌 z 월드 픽셀 · 세계 밖 타일 제외 · 중복 없음) */
  function trackTileGrid(z, centerX, centerY, width, height) {
    var sz = TRACK_TILE_SIZE, n = Math.pow(2, Number(z));
    var W = Number(width) || 640, H = Number(height) || 440;
    var left = Number(centerX) - W / 2, top = Number(centerY) - H / 2;
    var x0 = Math.floor(left / sz), x1 = Math.floor((left + W - 0.001) / sz);
    var y0 = Math.floor(top / sz), y1 = Math.floor((top + H - 0.001) / sz);
    var out = [];
    for (var ty = y0; ty <= y1; ty++) {
      if (ty < 0 || ty >= n) continue;
      for (var tx = x0; tx <= x1; tx++) {
        if (tx < 0 || tx >= n) continue;
        out.push({ z: Number(z), x: tx, y: ty });
      }
    }
    return out;
  }

  /** 플랫폼 표시 이름 (저장값은 그대로 '배민' · 화면에는 '배민커넥트' 로 통일) */
  function deliveryPlatformLabel(p) {
    var v = String(p || '기타');
    if (v === '배민') return '배민커넥트';
    return v;
  }

  /* ------------------------------------------------------------------ *
   * 10. v2.17.19 🎤 음성 인식 정확도 — 후보 5개 스마트 선택 + 내비게이션·주변 소음 문구 제거
   *    · 브라우저(안드로이드 크롬)의 SpeechRecognition 은 OS·구글 마이크 파이프를 그대로 써서
   *      자바스크립트로 실시간 배경소음 제거(DSP)를 끼워 넣을 수 없다. 그래서 실제로 되는 것만 한다:
   *      ① maxAlternatives = 5 로 받은 후보 5개를 모두 평가해 모드(주소·긴급·배달·정비·전화·정보방)에 맞는 후보를 고른다
   *      ② 내비게이션 안내 상투어('약 200m', '과속방지턱이 있습니다', '안전 운행하십시오' …)만 지운다.
   *         사장님이 직접 말한 제보('석사동 사거리 단속 중', '퇴계동 단속 카메라', '남춘천역 신호 단속')는 절대 지우지 않는다.
   *      ③ 🚨 긴급 확인은 '올려/응/네' 와 '취소/아니/다시' 로 말로 판단한다.
   * ------------------------------------------------------------------ */

  var SPEECH_MAX_ALTERNATIVES = 5;
  var SPEECH_NOISE_ONLY_TEXT = '주변 내비 소리만 들린 것 같아요. 다시 말씀해 주세요.';

  // 내비게이션 안내 상투어 — 안내형 문장만 지운다 (실제 제보 문구 보존)
  var NAV_NOISE_PATTERNS = [
    /(?:약\s*)?\d+(?:\.\d+)?\s*(?:km|킬로미터|킬로|m|미터)(?!\w)\s*(?:앞|전방|후방|뒤|후|이내)?/gi,
    /계속\s*\d+\s*(?:km|킬로미터|킬로)(?:\s*(?:로|이하|미만|속도))?/gi,
    /시속\s*\d+\s*(?:km|킬로미터|킬로)?(?:\s*(?:로|이하|미만|속도))?/gi,
    /(?:(?:전방에?|과속|가속)\s*)*(?:신호\s*위반|구간\s*단속)\s*단속\s*구간(?:입니다|이에요|예요|있습니다|있어요)?/g,
    /전방에?\s*(?:연속으로\s*)?(?:과속|신호\s*위반|방지턱|정지턱|카메라|단속|어린이\s*보호\s*구역|어린이|스쿨존)[^,.!?]*?(?:입니다|이에요|예요|있어요|있습니다|하세요|하십시오|바랍니다|시오)/g,
    /(?:과속|가속)?\s*(?:정지턱|방지턱)이?\s*(?:있습니다|있어요|입니다|예요)/g,
    /(?:안전\s*운행|서행)\s*(?:하십시오|하세요|바랍니다|해\s*주세요)/g,
    /전방에?\s*(?:좌회전|우회전|유턴|직진)(?:입니다|이에요|예요|하세요|하십시오)?/g,
    /(?:다음\s*안내까지|경로를\s*재탐색|경로\s*재탐색|목적지\s*주변|안내를\s*종료|안내\s*종료)(?:합니다|입니다|됩니다|해요)?/g,
    /(?:어린이\s*보호\s*구역|스쿨존)(?:입니다|이에요|예요)/g
  ];

  // 규칙을 다 지우고도 토막만 남았을 때 — 이 낱말들뿐이면 '내비 안내만 들린 것' 으로 본다
  var NAV_FILLER_WORDS = {
    '가속': 1, '과속': 1, '계속': 1, '앞': 1, '전방': 1, '전방에': 1, '후방': 1, '이내': 1, '이하': 1, '미만': 1,
    '로': 1, '으로': 1, '입니다': 1, '이에요': 1, '예요': 1, '있습니다': 1, '있어요': 1, '하세요': 1, '하십시오': 1,
    '바랍니다': 1, '안전': 1, '운행': 1, '서행': 1, '주의': 1, '구간': 1, '단속': 1, '신호': 1, '위반': 1,
    '방지턱': 1, '정지턱': 1, '과속방지턱': 1, '카메라': 1, '어린이': 1, '스쿨존': 1, '연속으로': 1, '좌회전': 1, '우회전': 1,
    '유턴': 1, '직진': 1, '안내': 1, '다음': 1, '목적지': 1, '주변': 1, '종료': 1, '재탐색': 1, '경로를': 1,
    '안내를': 1, '까지': 1, '시속': 1, '약': 1
  };

  // 춘천 지명 (강원경찰청 후면 단속카메라 내장 목록 rear_cameras.json 춘천 8곳 + 자주 쓰는 동네·도로)
  var CHUNCHEON_PLACES = [
    '근화동', '근화사거리', '춘천역', '소양로', '후석로', '후평동', '후평사거리', '퇴계동', '퇴계사거리',
    '석사동', '석사교', '석사사거리', '온의동', '온의사거리', '남춘천', '남춘천역', '남춘천사거리',
    '행촌삼거리', '행촌동', '교동', '교동사거리', '조양동', '우두동', '삼천동', '요선동', '동내면', '거두리',
    '서면', '신동면', '동산면', '남산면', '북산면', '사북면', '신북읍', '동면', '중도', '스무숲', '우묵들',
    '호반사거리', '강변삼거리', '터미널사거리', 'KBS사거리', '외솔길', '공지로', '영서로', '경춘로', '남춘로'
  ];
  var CHUNCHEON_APT_BRANDS = ['자이', '래미안', '힐스테이트', '푸르지오', 'e편한세상', '편한세상', '롯데캐슬', '휴먼시아', '주공', '부영', '한신', '현대', '아이파크'];

  function speechTidy(s) {
    return String(s == null ? '' : s)
      .replace(/\s+/g, ' ')
      .replace(/\s*([,.!?~·:;])(?:\s*[,!?~·:;])+/g, '$1')
      .replace(/^[\s,.!?~·:;]+/, '')
      .replace(/[\s,.!?~·:;]+$/, '')
      .trim();
  }

  function isNavFillerOnly(text) {
    var parts = String(text || '').split(/\s+/).filter(Boolean);
    if (!parts.length) return true;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].replace(/^[,!?~·:;.]+|[,!?~·:;.]+$/g, '');
      if (!p) continue;
      if (!NAV_FILLER_WORDS[p]) return false;
    }
    return true;
  }

  /**
   * 내비게이션 안내 상투어·주변 소음 문구를 지운다.
   * 반환: 남은 말 (모두 잡음뿐이면 ''). 실제 제보('석사동 사거리 단속 중' 등)는 그대로 둔다.
   */
  function stripNavNoise(raw) {
    var s = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var removed = false;
    for (var pass = 0; pass < 2; pass++) {
      var before = s;
      for (var i = 0; i < NAV_NOISE_PATTERNS.length; i++) {
        s = s.replace(NAV_NOISE_PATTERNS[i], ' ');
      }
      s = speechTidy(s);
      if (s !== before) removed = true;
      if (s === before) break;
    }
    if (!s) return '';
    // v2.17.21: 실제로 내비 안내 문구를 걷어 낸 뒤 남은 토막이 '단속·신호·카메라' 같은 낱말뿐일 때만 잡음으로 본다.
    //   아무 패턴도 걸리지 않은 짧은 제보('단속', '신호', '석사동', '퇴계동 단속')는 지우지 않는다.
    if (removed && isNavFillerOnly(s)) return '';
    return s;
  }

  /**
   * v2.17.21: 원문이 내비 안내 상투어인지 판단한다 (짧은 실제 제보를 살리는 폴백용 — 잡음을 제보로 살리지 않게).
   *  '약 200m 계속 30km' · '안전 운행하십시오' · '전방에 과속방지턱이 있습니다' → true
   *  '단속' · '석사동' · '퇴계동 단속' → false
   */
  function looksLikeNavAnnouncement(raw) {
    var s = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
    if (!s) return true;
    if (/(?:입니다|이에요|예요|있습니다|있어요|하세요|하십시오|바랍니다|하시기\s*바랍니다)\s*[.!]?$/.test(s)) return true;
    for (var i = 0; i < NAV_NOISE_PATTERNS.length; i++) {
      var re = NAV_NOISE_PATTERNS[i];
      re.lastIndex = 0;
      var hit = re.test(s);
      re.lastIndex = 0;
      if (hit) return true;
    }
    return false;
  }

  function hasAnyPlace(text, places) {
    var t = String(text || '');
    for (var i = 0; i < CHUNCHEON_PLACES.length; i++) {
      if (t.indexOf(CHUNCHEON_PLACES[i]) >= 0) return true;
    }
    if (places && places.length) {
      for (var j = 0; j < places.length; j++) {
        if (places[j] && t.indexOf(String(places[j])) >= 0) return true;
      }
    }
    return false;
  }

  /** 후보 한 개 점수 — confidence 0/없음은 '제공 안 됨'으로 보고 가산·감산하지 않는다 */
  function scoreSpeechAlternative(clean, confidence, mode, opts) {
    var text = String(clean || '');
    if (!text) return -1000;
    var score = 0;
    if (/[가-힣]/.test(text)) score += 1;
    var conf = Number(confidence);
    // v2.25.6: 작은 소리·먼 거리·잡음 속에서도 더 그럴듯한 후보를 고르도록 confidence 가중 6 → 8
    if (isFinite(conf) && conf > 0) score += Math.min(1, conf) * 8;
    var places = (opts && opts.places) || null;
    var contacts = (opts && opts.contacts) || null;
    if (mode === 'address') {
      if (/(?:아파트|빌라|타워|오피스텔|맨션|주공|빌딩|상가)/.test(text)) score += 4;
      for (var b = 0; b < CHUNCHEON_APT_BRANDS.length; b++) {
        if (text.indexOf(CHUNCHEON_APT_BRANDS[b]) >= 0) { score += 2; break; }
      }
      if (/(?:로|길)\s*\d*(?:번길)?/.test(text)) score += 2;
      if (/(?:동|호|층)(?:\s|$|\d)/.test(text)) score += 2;
      if (/\d/.test(text)) score += 1;
      if (/(?:읍|면|동|리|가)(?:\s|$)/.test(text)) score += 1;
      if (hasAnyPlace(text, places)) score += 3;
      if (/(?:신주소|구주소|지번|도로명)/.test(text)) score += 1;
    } else if (mode === 'urgent') {
      var hasCue = /(?:사거리|삼거리|교차로|네거리|오거리|로터리|역|IC|나들목|육교|지하차도|고가교)/.test(text);
      var hasWord = /(?:단속|막힘|정체|사고|빙판|공사|미끄러|미끄|카메라|위험|추돌|고장|경찰|음주|통제)/.test(text);
      if (hasCue) score += 3;
      if (hasWord) score += 3;
      if (hasAnyPlace(text, places)) score += 3;
      // v2.25.6: 장소 단서 + 긴급 낱말을 갖춘 ‘완전한 제보’ 후보에 보너스 — 조각난 후보보다 온전한 문장을 고른다
      if (hasCue && hasWord) score += 2;
      // v2.25.6: 한글 음절이 너무 짧으면(1음절) 보류, 어느 정도 문장이 되면 가산 — 작은 소리로 짧게 들린 후보에 과한 가산은 피한다
      var hanUrg = (text.match(/[가-힣]/g) || []).length;
      if (hanUrg >= 4) score += 1;
      else if (hanUrg === 1) score -= 1;
    } else if (mode === 'delivery') {
      if (/(?:쿠팡|쿠팡이츠|배민|배달의\s*민족|요기요|땡겨요)/.test(text)) score += 3;
      if (/(?:원|만|천|백)/.test(text)) score += 2;
      if (/\d/.test(text)) score += 2;
      if (/건/.test(text)) score += 1;
    } else if (mode === 'maint') {
      if (/(?:주유|기름|오일|타이어|브레이크|수리|교체|엔진|배터리|필터|체인|정비|오토바이)/.test(text)) score += 3;
      if (/(?:원|만|천)/.test(text)) score += 2;
      if (/\d/.test(text)) score += 1;
    } else if (mode === 'call') {
      if (/(?:전화|걸어|연결|통화|콜해)/.test(text)) score += 3;
      if (/(?:한테|에게)\s*전화/.test(text)) score += 1;
      if (/\d{3,}/.test(text)) score += 2;
      if (contacts && contacts.length) {
        for (var ci = 0; ci < contacts.length; ci++) {
          var nm = String((contacts[ci] && contacts[ci].name) || '').trim();
          if (nm && text.indexOf(nm) >= 0) { score += 4; break; }
        }
      }
    } else if (mode === 'community') {
      var hits = text.match(/(?:콜|도로|막힘|단속|미끄|사고|장비|배민|쿠팡|정체|공사|위험|신호|사거리|주차|배달)/g);
      if (hits) score += Math.min(3, hits.length);
    }
    return score;
  }

  /** 결과 객체의 후보 개수 — 브라우저 SpeechRecognitionResult.length 또는 숫자 키 0..4 로 판단 */
  function speechAlternativeCount(result) {
    if (!result) return 0;
    var len = 0;
    try { len = Number(result.length) || 0; } catch (e) { len = 0; }
    if (len > 0) return Math.min(len, SPEECH_MAX_ALTERNATIVES);
    for (var k = 0; k < SPEECH_MAX_ALTERNATIVES; k++) {
      var has = false;
      try { has = (result[k] != null); } catch (e2) { has = false; }
      if (has) len = k + 1;
    }
    return len;
  }

  /**
   * SpeechRecognition 결과(후보 0..length-1, 최대 5개) 중 모드에 가장 잘 맞는 후보를 고른다.
   * 모든 후보가 내비 안내·잡음뿐이면 ''.
   */
  function pickBestSpeechAlternative(result, mode, opts) {
    if (!result) return '';
    var len = speechAlternativeCount(result);
    var best = '';
    var bestScore = -Infinity;
    for (var i = 0; i < len; i++) {
      var alt = null;
      try { alt = result[i]; } catch (e2) { alt = null; }
      if (!alt) continue;
      var raw = '';
      try { raw = (alt.transcript != null) ? String(alt.transcript) : ''; } catch (e3) { raw = ''; }
      if (!raw.replace(/\s+/g, '')) continue;
      var clean = stripNavNoise(raw);
      if (!clean) continue;   // 내비 안내뿐인 후보는 버린다
      var sc = scoreSpeechAlternative(clean, alt.confidence, mode, opts) - (i * 0.05);
      if (sc > bestScore) { bestScore = sc; best = clean; }
    }
    if (best) return best;
    // v2.17.21: 모든 후보가 비었더라도 0번 원문이 내비 안내가 아닌 짧은 실제 제보(2자 이상: '단속' · '석사동' · '퇴계동 단속')면 버리지 않는다
    try {
      var first = result[0];
      var raw0 = (first && first.transcript != null) ? String(first.transcript) : '';
      var tidy0 = speechTidy(raw0);
      if (tidy0 && tidy0.replace(/\s+/g, '').length >= 2 && !looksLikeNavAnnouncement(tidy0)) return tidy0;
    } catch (e4) {}
    return best;
  }

  /**
   * 🚨 긴급 확인("올릴까요?")에 대한 짧은 대답 분류.
   * 반환: 'yes' | 'no' | 'retry' | ''
   * opts.allowShort === false 이면 한 글자 긍정('응','어','네','예','고')은 확정(final)될 때까지 기다린다.
   */
  function classifyUrgentConfirm(raw, opts) {
    opts = opts || {};
    var allowShort = opts.allowShort !== false;
    var t = String(raw == null ? '' : raw)
      .replace(/[^\uAC00-\uD7A3\u3131a-zA-Z0-9~\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!t) return '';
    if (/(?:아니|아뇨|아니야|취소|그만|닫아|하지\s*마|하지마|말고|안\s*돼|안\s*해|안돼)/.test(t)) {
      if (/다시/.test(t)) return 'retry';
      return 'no';
    }
    if (/다시/.test(t)) return 'retry';
    // v2.17.21: '올리기·올릴게(요)·올려라·올려 놔·좋아·오케이·ok·yes·예스·해줘·고고' 등 실제 말하는 긍정 표현 보강 (부정은 위에서 이미 걸러짐)
    if (/(?:올려|올리기|올릴게(?:요)?|올려\s*(?:놔|놓아|라|줘|주세요|줄래)|보내|보내줘|보내\s*줘|확인|맞아|그래|전송|좋아|오케이|예스|해\s*줘|해줘|고고)/.test(t)) return 'yes';
    if (/(?:^|\s)(?:ok|okay|yes)(?=\s|$)/i.test(t)) return 'yes';
    if (allowShort && (/^(?:응+|어+|네+|예+|고+|ㄱ+|해)$/.test(t) || /^(?:응+|어+|네+|예+)(?:요|라고|라)$/.test(t))) return 'yes';
    if (allowShort && /(?:^|\s)(?:응|어|네|예|고|ㄱ|해)(?=\s|$)/.test(t)) return 'yes';
    return '';
  }

  var api = {
    TAG_PRESETS: TAG_PRESETS,
    WARNING_TAGS: WARNING_TAGS,
    NIGHT_TAG_HINTS: NIGHT_TAG_HINTS,
    VEHICLES: VEHICLES,

    splitTags: splitTags,
    memoTags: memoTags,
    warningTagsOf: warningTagsOf,
    hasWarning: hasWarning,
    toggleTag: toggleTag,
    isNightMemo: isNightMemo,
    isDoorMemo: isDoorMemo,
    filterMemos: filterMemos,

    mapLinks: mapLinks,

    pad2: pad2,
    dateToStr: dateToStr,
    todayStr: todayStr,
    isValidDateStr: isValidDateStr,
    cleanLine: cleanLine,
    validateEarnings: validateEarnings,
    calcEarnings: calcEarnings,
    monthTotal: monthTotal,
    filterByMonth: filterByMonth,
    formatWon: formatWon,
    formatHours: formatHours,
    sortEarnings: sortEarnings,
    addEarningsEntry: addEarningsEntry,
    removeEarningsEntry: removeEarningsEntry,

    DELIVERY_PLATFORMS: DELIVERY_PLATFORMS,
    DELIVERY_MAX_AMOUNT: DELIVERY_MAX_AMOUNT,
    DELIVERY_MAX_COUNT: DELIVERY_MAX_COUNT,
    detectDeliveryPlatform: detectDeliveryPlatform,
    evalDeliveryMoney: evalDeliveryMoney,
    parseDeliverySpeech: parseDeliverySpeech,
    parseSettlementOcrText: parseSettlementOcrText,
    OCR_MIN_AMOUNT: OCR_MIN_AMOUNT,
    OCR_MAX_AMOUNT: OCR_MAX_AMOUNT,
    validateDelivery: validateDelivery,
    sortDeliveries: sortDeliveries,
    addDeliveryEntry: addDeliveryEntry,
    removeDeliveryEntry: removeDeliveryEntry,
    findDeliveryEntry: findDeliveryEntry,
    todayDeliveries: todayDeliveries,
    deliverySummary: deliverySummary,
    formatKoreanDate: formatKoreanDate,

    PHONE_MIN_DIGITS: PHONE_MIN_DIGITS,
    PHONE_MAX_DIGITS: PHONE_MAX_DIGITS,
    digitsOnly: digitsOnly,
    koreanDigitsToArabic: koreanDigitsToArabic,
    isValidPhoneDigits: isValidPhoneDigits,
    formatPhone: formatPhone,
    telHref: telHref,
    extractPhoneCandidates: extractPhoneCandidates,
    extractPhoneNumbersFromText: extractPhoneNumbersFromText,
    normalizeNameKey: normalizeNameKey,
    normalizeContacts: normalizeContacts,
    validateContact: validateContact,
    addContact: addContact,
    updateContact: updateContact,
    removeContact: removeContact,
    findContactsByName: findContactsByName,
    extractCallName: extractCallName,
    parseCallSpeech: parseCallSpeech,
    looksLikeCallQuery: looksLikeCallQuery,

    MAINT_ITEMS: MAINT_ITEMS,
    MAINT_INTERVAL_ITEMS: MAINT_INTERVAL_ITEMS,
    parseMaintenanceSpeech: parseMaintenanceSpeech,
    maintSpeechItemOf: maintSpeechItemOf,
    DEFAULT_SERVICE_INTERVALS: DEFAULT_SERVICE_INTERVALS,
    MAINT_ALERT_KM: MAINT_ALERT_KM,
    MAINT_MAX_ODOMETER: MAINT_MAX_ODOMETER,
    MAINT_MAX_COST: MAINT_MAX_COST,
    defaultMaintenance: defaultMaintenance,
    normalizeMaintenance: normalizeMaintenance,
    validateMaintenanceRecord: validateMaintenanceRecord,
    addMaintenanceRecord: addMaintenanceRecord,
    updateMaintenanceRecord: updateMaintenanceRecord,
    removeMaintenanceRecord: removeMaintenanceRecord,
    setMaintenanceOdometer: setMaintenanceOdometer,
    setMaintenanceInterval: setMaintenanceInterval,
    maintenanceStatuses: maintenanceStatuses,
    maintenanceDueList: maintenanceDueList,
    maintenanceSummary: maintenanceSummary,
    formatKm: formatKm,

    REAR_RADII: REAR_RADII,
    REAR_DEFAULT_RADIUS: REAR_DEFAULT_RADIUS,
    REAR_COOLDOWN_MS: REAR_COOLDOWN_MS,
    REAR_RESET_DISTANCE_M: REAR_RESET_DISTANCE_M,
    REAR_MAX_NAME: REAR_MAX_NAME,
    REAR_HEADING_MIN_SPEED: REAR_HEADING_MIN_SPEED,
    REAR_HEADING_MIN_MOVE_M: REAR_HEADING_MIN_MOVE_M,
    REAR_HEADING_MAX_DIFF_DEG: REAR_HEADING_MAX_DIFF_DEG,
    REAR_HEADING_MEMORY_MS: REAR_HEADING_MEMORY_MS,
    REAR_AHEAD_MIN_DIST_M: REAR_AHEAD_MIN_DIST_M,
    REAR_AHEAD_MAX_DIFF_DEG: REAR_AHEAD_MAX_DIFF_DEG,
    REAR_GEOMETRY_MIN_DIST_M: REAR_GEOMETRY_MIN_DIST_M,
    REAR_GEOMETRY_MAX_DIFF_DEG: REAR_GEOMETRY_MAX_DIFF_DEG,
    REAR_LATERAL_MAX_M: REAR_LATERAL_MAX_M,
    REAR_BIDIR_HEADING_MAX_DIFF_DEG: REAR_BIDIR_HEADING_MAX_DIFF_DEG,
    REAR_MERGE_BLOCK_DIST_M: REAR_MERGE_BLOCK_DIST_M,
    REAR_HEADING_MAX_ACCURACY_M: REAR_HEADING_MAX_ACCURACY_M,
    REAR_STATIONARY_SPEED_MPS: REAR_STATIONARY_SPEED_MPS,
    REAR_STATIONARY_RESET_MS: REAR_STATIONARY_RESET_MS,
    REAR_HEADING_REPLACE_DIFF_DEG: REAR_HEADING_REPLACE_DIFF_DEG,
    REAR_HEADING_CONFIRM_TOL_DEG: REAR_HEADING_CONFIRM_TOL_DEG,
    REAR_HEADING_CONFIRM_WINDOW_MS: REAR_HEADING_CONFIRM_WINDOW_MS,
    REAR_MOVE_HEADING_MIN_M: REAR_MOVE_HEADING_MIN_M,
    REAR_TRAVEL_MIN_M: REAR_TRAVEL_MIN_M,
    REAR_TRAVEL_MAX_SPEED_MPS: REAR_TRAVEL_MAX_SPEED_MPS,
    REAR_TRAVEL_MEMORY_MS: REAR_TRAVEL_MEMORY_MS,
    REAR_TRAVEL_MAX_DIFF_DEG: REAR_TRAVEL_MAX_DIFF_DEG,
    REAR_RESET_HOLD_DIST_M: REAR_RESET_HOLD_DIST_M,
    REAR_ALERT_LOG_MAX: REAR_ALERT_LOG_MAX,
    haversineM: haversineM,
    computeBearing: computeBearing,
    normalizeHeadingDeg: normalizeHeadingDeg,
    bearingDiffDeg: bearingDiffDeg,
    resolveRiderHeading: resolveRiderHeading,
    trackRiderHeading: trackRiderHeading,
    rearCameraMatchesHeading: rearCameraMatchesHeading,
    rearAlongAxisM: rearAlongAxisM,
    rearCamIsAhead: rearCamIsAhead,
    rearCamBidirOnRoad: rearCamBidirOnRoad,
    formatDistance: formatDistance,
    roundSpeakMeters: roundSpeakMeters,
    rearAlertPhrase: rearAlertPhrase,
    normalizeRearCamera: normalizeRearCamera,
    normalizeRearCameras: normalizeRearCameras,
    validateRearCameraData: validateRearCameraData,
    nearestRearCamera: nearestRearCamera,
    normalizeUserRearCams: normalizeUserRearCams,
    addUserRearCam: addUserRearCam,
    removeUserRearCam: removeUserRearCam,
    processRearPosition: processRearPosition,
    rearHeadingSourceLabel: rearHeadingSourceLabel,
    rearAlertLogEntry: rearAlertLogEntry,
    normalizeRearAlertLog: normalizeRearAlertLog,
    appendRearAlertLog: appendRearAlertLog,
    formatRearAlertLogEntry: formatRearAlertLogEntry,

    GPS_ACCURACY_MAX_M: GPS_ACCURACY_MAX_M,
    GPS_MAX_SPEED_MPS: GPS_MAX_SPEED_MPS,
    GPS_JUMP_MIN_DIST_M: GPS_JUMP_MIN_DIST_M,
    GPS_JUMP_MIN_WINDOW_MS: GPS_JUMP_MIN_WINDOW_MS,
    GPS_REJECT_STREAK_REBASE: GPS_REJECT_STREAK_REBASE,
    TRACK_MAX_POINTS_PER_DAY: TRACK_MAX_POINTS_PER_DAY,
    TRACK_MIN_MOVE_M: TRACK_MIN_MOVE_M,
    TRACK_KEEP_DAYS: TRACK_KEEP_DAYS,
    validateGpsFix: validateGpsFix,
    createGpsFilter: createGpsFilter,
    emptyTracks: emptyTracks,
    normalizeTracks: normalizeTracks,
    trackPointsFor: trackPointsFor,
    trackDates: trackDates,
    addTrackPoint: addTrackPoint,
    pruneTracks: pruneTracks,
    clearTrackDay: clearTrackDay,
    trackStats: trackStats,
    formatTrackDuration: formatTrackDuration,
    TRACK_TILE_SIZE: TRACK_TILE_SIZE,
    TRACK_TILE_MIN_ZOOM: TRACK_TILE_MIN_ZOOM,
    TRACK_TILE_MAX_ZOOM: TRACK_TILE_MAX_ZOOM,
    TRACK_TILE_SINGLE_ZOOM: TRACK_TILE_SINGLE_ZOOM,
    TRACK_TILE_AUTO_PAD: TRACK_TILE_AUTO_PAD,
    TRACK_TILE_URL_TEMPLATE: TRACK_TILE_URL_TEMPLATE,
    TRACK_MAP_ATTRIBUTION: TRACK_MAP_ATTRIBUTION,
    TRACK_PLAY_SPEEDS: TRACK_PLAY_SPEEDS,
    TRACK_BG_MIN_MOVE_M: TRACK_BG_MIN_MOVE_M,
    TRACK_BG_INTERVAL_MS: TRACK_BG_INTERVAL_MS,
    TRACK_BG_MAX_POINTS_PER_DAY: TRACK_BG_MAX_POINTS_PER_DAY,
    trackTileUrl: trackTileUrl,
    trackWorldPx: trackWorldPx,
    latLngToTile: latLngToTile,
    trackAutoZoom: trackAutoZoom,
    trackTileGrid: trackTileGrid,
    trackTileFallbackRect: trackTileFallbackRect,
    mergeTrackPoints: mergeTrackPoints,
    formatTrackClock: formatTrackClock,
    trackPlaybackInfo: trackPlaybackInfo,
    deliveryPlatformLabel: deliveryPlatformLabel,

    // v2.17.19 🎤 음성 인식 정확도 — 후보 5개 선택 · 내비/잡음 문구 제거 · 긴급 말로 확인
    SPEECH_MAX_ALTERNATIVES: SPEECH_MAX_ALTERNATIVES,
    SPEECH_NOISE_ONLY_TEXT: SPEECH_NOISE_ONLY_TEXT,
    CHUNCHEON_PLACES: CHUNCHEON_PLACES,
    NAV_NOISE_PATTERNS: NAV_NOISE_PATTERNS,
    stripNavNoise: stripNavNoise,
    looksLikeNavAnnouncement: looksLikeNavAnnouncement,
    scoreSpeechAlternative: scoreSpeechAlternative,
    speechAlternativeCount: speechAlternativeCount,
    pickBestSpeechAlternative: pickBestSpeechAlternative,
    classifyUrgentConfirm: classifyUrgentConfirm
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RiderExtras = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
