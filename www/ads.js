/*!
 * 라이더 보이스 - ads.js (v2.0.0)
 * 배너 광고 / 제휴 영역의 순수 로직 (AI·외부 호출 없음)
 *
 *  - validateAdForm()  : 사장님 광고 신청 폼 검증 (문구 길이, 날짜 범위, http/https 링크만)
 *  - sanitizeUrl()     : javascript: · data: 등 위험한 링크 차단
 *  - isAdActive() / filterActiveAds() : 승인(approved) + 게시기간 + 지역 일치 광고만 노출
 *  - demo*()           : 체험 모드(이 기기에만 저장) 신청·승인·중지·반려·삭제 상태 전이
 *
 * 브라우저에서는 window.RiderAds, 테스트(QuickJS)에서는 module.exports 로 사용한다.
 */
(function (root) {
  'use strict';

  var STATUSES = ['pending', 'approved', 'rejected', 'paused'];
  var STATUS_LABELS = { pending: '대기', approved: '노출 중', paused: '중지', rejected: '반려' };
  var MAX_SHOP = 30;
  var MAX_MESSAGE = 60;
  var MAX_REGION = 20;
  var MAX_CONTACT = 40;
  var MAX_LINK = 300;
  var MAX_DAYS = 366;
  var DEFAULT_REGION = ''; // 기본 지역 비움 = 전국 (설정한 기본 지역이 있으면 앱이 채워 넣는다)

  // 상태 전이 규칙
  var TRANSITIONS = {
    pending: ['approved', 'rejected'],
    approved: ['paused', 'rejected'],
    paused: ['approved', 'rejected'],
    rejected: ['pending', 'approved']
  };

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function dateToStr(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayStr(now) { return dateToStr(now || new Date()); }

  function addDaysStr(baseStr, days) {
    var p = String(baseStr || todayStr()).split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    d.setDate(d.getDate() + Number(days || 0));
    return dateToStr(d);
  }

  function isValidDateStr(s) {
    s = String(s == null ? '' : s);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-');
    var y = Number(p[0]), m = Number(p[1]), day = Number(p[2]);
    if (m < 1 || m > 12 || day < 1 || day > 31) return false;
    var dt = new Date(y, m - 1, day);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === day;
  }

  /** 제어문자·꺾쇠 제거 + 공백 정리 + 길이 제한. (화면에는 항상 textContent 로만 그림) */
  function cleanLine(input, maxLen) {
    var s = String(input == null ? '' : input)
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (maxLen && s.length > maxLen) s = s.slice(0, maxLen);
    return s;
  }

  /**
   * 링크 정리: http:// 또는 https:// 주소만 통과시키고, javascript: · data: · vbscript: · 파일 경로 등은 빈 문자열로 차단.
   */
  function sanitizeUrl(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    // 내부 공백·제어문자 제거 (스킴 우회 방지)
    s = s.replace(/[\u0000-\u001F\u007F\s]+/g, '');
    if (s.length > MAX_LINK) return '';
    var m = s.match(/^([a-zA-Z][a-zA-Z0-9+.\-]*):/);
    if (!m) return '';
    var scheme = m[1].toLowerCase();
    if (scheme !== 'http' && scheme !== 'https') return '';
    if (!/^https?:\/\/[^\s<>"'\/]+(?:\/[^\s<>"']*)?$/i.test(s)) return '';
    return s;
  }

  /**
   * 사장님 광고 신청 폼 검증.
   * @returns { ok, errors: {field: msg}, data: { shop_name, message, region, contact, contact_public, link_url, start_date, end_date, status:'pending' } }
   */
  function validateAdForm(input, today) {
    input = input || {};
    var t = today || todayStr();
    var errors = {};

    var shop = cleanLine(input.shop_name, 100);
    if (!shop) errors.shop_name = '가게 이름을 적어 주세요.';
    else if (shop.length > MAX_SHOP) errors.shop_name = '가게 이름은 ' + MAX_SHOP + '자까지 돼요.';

    var msg = cleanLine(input.message, 200);
    if (!msg) errors.message = '한 줄 광고 문구를 적어 주세요.';
    else if (msg.length > MAX_MESSAGE) errors.message = '광고 문구는 ' + MAX_MESSAGE + '자까지 돼요.';

    var region = cleanLine(input.region, 100) || DEFAULT_REGION;
    if (region.length > MAX_REGION) errors.region = '지역은 ' + MAX_REGION + '자까지 돼요.';

    var contact = cleanLine(input.contact, 100);
    if (contact.length > MAX_CONTACT) errors.contact = '연락처는 ' + MAX_CONTACT + '자까지 돼요.';

    var contactPublic = !!input.contact_public;

    var rawLink = String(input.link_url == null ? '' : input.link_url).trim();
    var link = sanitizeUrl(rawLink);
    if (rawLink && !link) errors.link_url = '링크는 https:// 또는 http:// 주소만 넣을 수 있어요.';
    else if (link && link.length > MAX_LINK) errors.link_url = '링크가 너무 길어요.';

    var start = String(input.start_date || t).trim();
    var end = String(input.end_date || addDaysStr(t, 30)).trim();
    if (!isValidDateStr(start)) errors.start_date = '시작일을 YYYY-MM-DD 형식으로 넣어 주세요.';
    if (!isValidDateStr(end)) errors.end_date = '종료일을 YYYY-MM-DD 형식으로 넣어 주세요.';
    if (!errors.start_date && !errors.end_date) {
      if (end < start) errors.end_date = '종료일이 시작일보다 빠를 수 없어요.';
      else if (end > addDaysStr(start, MAX_DAYS)) errors.end_date = '게시 기간은 1년(366일)을 넘을 수 없어요.';
    }

    var ok = Object.keys(errors).length === 0;
    return {
      ok: ok,
      errors: errors,
      data: ok ? {
        shop_name: shop,
        message: msg,
        region: region,
        contact: contact,
        contact_public: contactPublic,
        link_url: link,
        start_date: start,
        end_date: end,
        status: 'pending'
      } : null
    };
  }

  /* ------------------------------------------------------------------ *
   * 노출 규칙: 승인 + 게시기간 + 지역
   * ------------------------------------------------------------------ */

  function regionMatches(adRegion, regionTag) {
    var a = String(adRegion == null ? '' : adRegion).trim().toLowerCase().replace(/\s+/g, '');
    if (!a) return true;
    if (a === '전국' || a === 'all' || a === '*') return true;
    var t = String(regionTag == null ? '' : regionTag).trim().toLowerCase().replace(/\s+/g, '');
    if (!t) return true;
    return a.indexOf(t) >= 0 || t.indexOf(a) >= 0;
  }

  function isAdActive(ad, opts) {
    opts = opts || {};
    if (!ad || typeof ad !== 'object') return false;
    if (ad.status !== 'approved') return false;
    var day = opts.today || todayStr();
    var start = String(ad.start_date || '').slice(0, 10);
    var end = String(ad.end_date || '').slice(0, 10);
    if (!isValidDateStr(start) || !isValidDateStr(end)) return false;
    if (day < start || day > end) return false;
    if (!regionMatches(ad.region, opts.regionTag)) return false;
    return true;
  }

  /** 오늘·지역 기준으로 노출 가능한 승인 광고만 골라 최신순으로 돌려준다. */
  function filterActiveAds(ads, opts) {
    var list = ads || [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (isAdActive(list[i], opts)) out.push(list[i]);
    }
    out.sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); });
    return out;
  }

  function pickRotatingAd(ads, tick) {
    if (!ads || !ads.length) return null;
    var i = ((Number(tick) || 0) % ads.length + ads.length) % ads.length;
    return ads[i];
  }

  /* ------------------------------------------------------------------ *
   * 상태 전이 + 체험 모드(로컬 저장) 저장소
   * ------------------------------------------------------------------ */

  function canTransition(from, to) {
    var allowed = TRANSITIONS[from];
    return !!(allowed && allowed.indexOf(to) >= 0);
  }

  function statusLabel(status) {
    return STATUS_LABELS[status] || status || '';
  }

  function demoEmpty() {
    return { v: 1, ads: [] };
  }

  /** 체험 모드 첫 실행용 예시 (전부 '체험용 예시' 표시. 실제 가게 아님) */
  function demoSeed(today) {
    var t = today || todayStr();
    return {
      v: 1,
      ads: [
        {
          id: 'demo-approved-1',
          shop_name: '동네 손칼국수 (체험 예시)',
          message: '배달 라이더 식사 10% 할인 — 헬멧 보이면 적용',
          region: '전국',
          contact: '033-000-0000',
          contact_public: false,
          link_url: '',
          start_date: addDaysStr(t, -3),
          end_date: addDaysStr(t, 30),
          status: 'approved',
          created_at: t + 'T00:00:00.000Z',
          demo: true
        },
        {
          id: 'demo-pending-1',
          shop_name: '동네 오토바이 정비 (체험 예시)',
          message: '타이어 교환 5,000원 할인',
          region: '전국',
          contact: '010-0000-0000',
          contact_public: true,
          link_url: '',
          start_date: t,
          end_date: addDaysStr(t, 14),
          status: 'pending',
          created_at: t + 'T00:01:00.000Z',
          demo: true
        }
      ]
    };
  }

  function normalizeDemoAd(ad) {
    if (!ad || typeof ad !== 'object') return null;
    var status = STATUSES.indexOf(ad.status) >= 0 ? ad.status : 'pending';
    return {
      id: String(ad.id || ''),
      shop_name: cleanLine(ad.shop_name, MAX_SHOP),
      message: cleanLine(ad.message, MAX_MESSAGE),
      region: cleanLine(ad.region, MAX_REGION) || DEFAULT_REGION,
      contact: cleanLine(ad.contact, MAX_CONTACT),
      contact_public: !!ad.contact_public,
      link_url: sanitizeUrl(ad.link_url),
      start_date: String(ad.start_date || '').slice(0, 10),
      end_date: String(ad.end_date || '').slice(0, 10),
      status: status,
      created_at: String(ad.created_at || ''),
      demo: true
    };
  }

  function demoSubmit(demo, input, today) {
    var v = validateAdForm(input, today);
    if (!v.ok) return { ok: false, errors: v.errors, demo: demo };
    var base = (demo && demo.ads) ? demo : demoEmpty();
    var ad = {
      id: 'demo-' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      created_at: new Date().toISOString(),
      demo: true
    };
    for (var k in v.data) if (Object.prototype.hasOwnProperty.call(v.data, k)) ad[k] = v.data[k];
    ad.status = 'pending'; // 신청은 항상 대기 상태로만
    return { ok: true, demo: { v: 1, ads: [ad].concat(base.ads) }, ad: ad };
  }

  function findDemoAd(demo, id) {
    var ads = (demo && demo.ads) || [];
    for (var i = 0; i < ads.length; i++) if (ads[i].id === id) return ads[i];
    return null;
  }

  function demoSetStatus(demo, id, status) {
    var ads = (demo && demo.ads) || [];
    var target = findDemoAd(demo, id);
    if (!target) return { ok: false, error: '광고를 찾을 수 없어요.', demo: demo };
    if (STATUSES.indexOf(status) < 0) return { ok: false, error: '알 수 없는 상태예요.', demo: demo };
    if (!canTransition(target.status, status)) {
      return { ok: false, error: '이 상태에서는 바꿀 수 없어요.', demo: demo };
    }
    var next = [], updated = null;
    for (var i = 0; i < ads.length; i++) {
      if (ads[i].id === id) {
        var copy = {};
        for (var k in ads[i]) if (Object.prototype.hasOwnProperty.call(ads[i], k)) copy[k] = ads[i][k];
        copy.status = status;
        next.push(copy);
        updated = copy;
      } else {
        next.push(ads[i]);
      }
    }
    return { ok: true, demo: { v: 1, ads: next }, ad: updated };
  }

  function demoDelete(demo, id) {
    var ads = (demo && demo.ads) || [];
    var next = ads.filter(function (a) { return a && a.id !== id; });
    if (next.length === ads.length) return { ok: false, error: '광고를 찾을 수 없어요.', demo: demo };
    return { ok: true, demo: { v: 1, ads: next } };
  }

  /* ------------------------------------------------------------------ *
   * 내보내기
   * ------------------------------------------------------------------ */

  var api = {
    STATUSES: STATUSES,
    STATUS_LABELS: STATUS_LABELS,
    MAX_SHOP: MAX_SHOP,
    MAX_MESSAGE: MAX_MESSAGE,
    MAX_REGION: MAX_REGION,
    MAX_CONTACT: MAX_CONTACT,
    MAX_LINK: MAX_LINK,
    MAX_DAYS: MAX_DAYS,
    DEFAULT_REGION: DEFAULT_REGION,
    TRANSITIONS: TRANSITIONS,

    pad2: pad2,
    dateToStr: dateToStr,
    todayStr: todayStr,
    addDaysStr: addDaysStr,
    isValidDateStr: isValidDateStr,
    cleanLine: cleanLine,
    sanitizeUrl: sanitizeUrl,

    validateAdForm: validateAdForm,
    regionMatches: regionMatches,
    isAdActive: isAdActive,
    filterActiveAds: filterActiveAds,
    pickRotatingAd: pickRotatingAd,

    canTransition: canTransition,
    statusLabel: statusLabel,
    demoEmpty: demoEmpty,
    demoSeed: demoSeed,
    normalizeDemoAd: normalizeDemoAd,
    demoSubmit: demoSubmit,
    findDemoAd: findDemoAd,
    demoSetStatus: demoSetStatus,
    demoDelete: demoDelete
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RiderAds = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
