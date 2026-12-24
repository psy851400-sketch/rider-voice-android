/*!
 * 라이더 보이스 - parser.js (v2.0.0)
 * 한국어 음성 질의 파서 — 규칙 기반, AI/LLM·외부 전송 없음.
 *
 * 담당 기능
 *  1) 한글 수사 → 숫자      ("천사십육의 이" → "1046-2", "십구번길" → "19번길", "이천오백팔십" → "2580")
 *  2) 지명 오인식 보정 ("거두이" → "거두리", "석사기" → "석사동", "동네면" → "동내면")
 *     — 기본 지역이 춘천시로 설정된 경우에만 춘천 지명 보정 사전을 적용한다. (전국 배포: 기본 지역 비움)
 *  3) 신주소(도로명) ↔ 구주소(지번) 의도 판별 + 자동 판별
 *       - 말에 "신주소/도로명" 이 있거나, 입력이 지번 모양(동·리+번지)이면 → 도로명주소(신주소)를 메인(want='road')
 *       - 말에 "구주소/지번" 이 있거나, 입력이 도로명 모양(로·길+번호)이면 → 지번주소(구주소)를 메인(want='jibun')
 *  4) 건물 메모(공동현관 비밀번호) 정규화 매칭 ("엘타워 1차 비밀번호" → L타워 1차, "엘타워 이차" → L타워 2차)
 *  5) 양방향 주소 캐시 키 생성 (지번↔도로명 어느 쪽으로 물어도 같은 캐시 항목을 0.01초에 찾음)
 *
 * 브라우저에서는 window.RiderParser, 테스트(QuickJS)에서는 module.exports 로 사용한다.
 */
(function (root) {
  'use strict';

  var APP_VERSION = '2.0.0';
  // 기본 지역: 전국 배포를 위해 비워 둔다. 사용자가 [설정 → 기본 지역]에 자기 지역(예: 춘천시)을 넣으면 그 지역을 앞에 붙인다.
  var DEFAULT_CITY = '';

  /* ------------------------------------------------------------------ *
   * 1. 기본 데이터: 씨앗 메모, 샘플 주소, 춘천시 지명 사전
   * ------------------------------------------------------------------ */

  // 사용자(명구님)의 기존 '라이더 노트' 메모 2건을 그대로 씨앗으로 넣는다.
  var SEED_MEMOS = [
    {
      id: 'seed-ltower-2',
      dong: '근화동',
      building: 'L타워 2차',
      tag: '공동현관',
      memo: '공동현관 비밀번호: B번 1234 호출',
      updated: '2026-12-20'
    },
    {
      id: 'seed-ltower-1',
      dong: '근화동',
      building: 'L타워 1차',
      tag: '공동현관',
      memo: '공동현관 비밀번호: ##2580',
      updated: '2026-12-20'
    }
  ];

  // 승인키 없이도 주소 변환을 시험해 볼 수 있는 내장 샘플(오프라인 예시) 1건.
  // 실제 주소: 강원특별자치도 춘천시 동내면 거두리 1046-2 ↔ 외솔길19번길 68 (참고: 알엠모터스)
  var SAMPLE_ENTRIES = [
    {
      id: 'sample-geodu-1046-2',
      roadAddr: '강원특별자치도 춘천시 동내면 외솔길19번길 68',
      jibunAddr: '강원특별자치도 춘천시 동내면 거두리 1046-2',
      zipNo: '24401',
      bdNm: '',
      note: '알엠모터스',
      source: 'sample',
      sample: true
    }
  ];

  // 춘천시 행정구역: 1읍 9면 15동 (25개) — 2025년 기준
  var CHUNCHEON_ADMIN = [
    '신북읍',
    '동면', '동산면', '신동면', '남면', '서면', '사북면', '북산면', '동내면', '남산면',
    '교동', '조운동', '약사명동', '근화동', '소양동',
    '후평1동', '후평2동', '후평3동',
    '효자1동', '효자2동', '효자3동',
    '석사동', '퇴계동', '강남동', '신사우동'
  ];

  // 춘천시 법정동
  var CHUNCHEON_LEGAL_DONG = [
    '조양동', '운교동', '약사동', '죽림동', '중도동',
    '중앙로1가', '중앙로2가', '중앙로3가',
    '소양로1가', '소양로2가', '소양로3가', '소양로4가',
    '옥천동', '봉의동', '요선동', '낙원동',
    '온의동', '삼천동', '칠전동', '송암동', '신동', '사농동', '우두동',
    '후평동', '효자동'
  ];

  // 리 → 읍/면 (춘천시). 여러 면에 같은 이름이 있는 리(발산리·지내리·추곡리)는 자동 보완에서 제외.
  var RI_TO_MYEON = {
    // 신북읍
    '율문리': '신북읍', '천전리': '신북읍', '유포리': '신북읍', '산천리': '신북읍', '용산리': '신북읍',
    // 동면
    '만천리': '동면', '장학리': '동면', '감정리': '동면', '월곡리': '동면', '품안리': '동면',
    '품걸리': '동면', '신이리': '동면', '상걸리': '동면', '평촌리': '동면',
    // 동산면
    '조양리': '동산면', '봉명리': '동산면', '원창리': '동산면', '군자리': '동산면',
    // 신동면
    '의암리': '신동면', '팔미리': '신동면', '혈동리': '신동면', '증리': '신동면', '정족리': '신동면',
    // 남면
    '관천리': '남면', '박암리': '남면', '가정리': '남면', '후동리': '남면', '한덕리': '남면',
    // 서면
    '현암리': '서면', '금산리': '서면', '신매리': '서면', '서상리': '서면', '오월리': '서면',
    '월송리': '서면', '방동리': '서면', '덕두원리': '서면', '당림리': '서면', '안보리': '서면',
    // 사북면
    '신포리': '사북면', '지촌리': '사북면', '오탄리': '사북면', '가일리': '사북면', '원평리': '사북면',
    '지암리': '사북면', '고탄리': '사북면', '고성리': '사북면', '송암리': '사북면', '인람리': '사북면',
    // 북산면
    '내평리': '북산면', '청평리': '북산면', '부귀리': '북산면', '오항리': '북산면', '물로리': '북산면',
    '조교리': '북산면', '대동리': '북산면', '대곡리': '북산면', '추전리': '북산면',
    // 동내면
    '거두리': '동내면', '신촌리': '동내면', '고은리': '동내면', '사암리': '동내면', '학곡리': '동내면',
    // 남산면
    '산수리': '남산면', '광판리': '남산면', '행촌리': '남산면', '수동리': '남산면', '창촌리': '남산면',
    '방곡리': '남산면', '강촌리': '남산면', '서천리': '남산면', '백양리': '남산면', '방하리': '남산면'
  };
  var CHUNCHEON_AMBIGUOUS_RI = ['발산리', '지내리', '추곡리'];

  // STT(음성인식)가 자주 틀리는 춘천 지명 → 정식 이름
  // (같은 끝글자 안에서의 오인식은 아래 '접두 일치 + 끝글자 혼동' 규칙이 자동 처리)
  var TYPO_GROUPS = {
    '거두리': ['거두이', '거두기', '거둘이', '거두미', '거두니', '거두의', '거둘리', '거두리이'],
    '석사동': ['석사이', '석사기', '석사리', '석싸동', '석싸'],
    '퇴계동': ['퇴계이', '퇴계기', '퇴게동', '토계동', '토계'],
    '근화동': ['근하이', '근하동', '근화이', '근와동', '그놔동', '근와'],
    '우두동': ['우드동', '우두이', '우드리', '우드'],
    '후평동': ['후평이', '후펑동', '호평동'],
    '후평1동': ['후평일동'],
    '후평2동': ['후평이동'],
    '후평3동': ['후평삼동'],
    '효자동': ['효자이'],
    '온의동': ['오니동', '온이동', '온희동'],
    '동내면': ['동네면', '동내연', '동네연'],
    '신사우동': ['신사우'],
    '신북읍': ['신복읍', '신북'],
    '조운동': ['조운'],
    '약사명동': ['약사명'],
    '동산면': ['동산연'],
    '신동면': ['신동연'],
    '남산면': ['남산연'],
    '사북면': ['사북연'],
    '북산면': ['북산연']
  };

  var TYPO_MAP = {};
  (function buildTypoMap() {
    for (var canon in TYPO_GROUPS) {
      if (!Object.prototype.hasOwnProperty.call(TYPO_GROUPS, canon)) continue;
      var variants = TYPO_GROUPS[canon];
      for (var i = 0; i < variants.length; i++) {
        if (variants[i] !== canon) TYPO_MAP[variants[i]] = canon;
      }
    }
  })();

  // 같은 끝글자끼리 STT가 바꿔 듣는 경우 (거두기→거두리, 동산연→동산면)
  var LAST_SYLLABLE_GROUP = {
    '리': ['리', '이', '기', '히', '미', '니', '비', '피', '지', '치'],
    '동': ['동', '둥', '둉', '똥', '돌', '도'],
    '면': ['면', '연', '변', '년', '명', '먼'],
    '읍': ['읍', '업', '엽', '음'],
    '가': ['가', '가']
  };

  var CANONICAL_SET = {};
  var CANONICAL_LIST = [];
  (function buildCanonical() {
    var all = [].concat(CHUNCHEON_ADMIN, CHUNCHEON_LEGAL_DONG, Object.keys(RI_TO_MYEON), CHUNCHEON_AMBIGUOUS_RI);
    for (var i = 0; i < all.length; i++) {
      if (!CANONICAL_SET[all[i]]) {
        CANONICAL_SET[all[i]] = true;
        CANONICAL_LIST.push(all[i]);
      }
    }
    // 긴 이름부터 매칭되도록 정렬
    CANONICAL_LIST.sort(function (a, b) { return b.length - a.length; });
  })();

  // 숫자 변환에서 보호할 단어(지명·의도 단어). 예: 삼천동(동 이름)을 "3000동"으로 바꾸면 안 됨.
  var PROTECTED_WORDS = {};
  (function buildProtected() {
    for (var i = 0; i < CANONICAL_LIST.length; i++) PROTECTED_WORDS[CANONICAL_LIST[i]] = true;
    var extra = ['신주소', '구주소', '새주소', '옛주소', '도로명', '도로명주소', '지번', '지번주소',
      '변환', '알려줘', '찾아줘', '말해줘', '확인해줘', '비밀번호', '비번', '공동현관', '현관', '호출'];
    for (var j = 0; j < extra.length; j++) PROTECTED_WORDS[extra[j]] = true;
  })();

  /* ------------------------------------------------------------------ *
   * 2. 문자열 정리 + 한글 수사 → 숫자
   * ------------------------------------------------------------------ */

  var NUM_CHAR_CLASS = '[영공일이삼사오육칠팔구십백천만억조]';
  var NUM_RUN_RE = new RegExp(NUM_CHAR_CLASS + '+', 'g');
  var SINO_DIGIT = { '영': 0, '공': 0, '일': 1, '이': 2, '삼': 3, '사': 4, '오': 5, '육': 6, '칠': 7, '팔': 8, '구': 9 };
  var SINO_UNIT = { '십': 10, '백': 100, '천': 1000 };

  function cleanText(input) {
    var t = String(input == null ? '' : input);
    t = t.replace(/[\u00A0\u2000-\u200B\u3000]/g, ' ');
    t = t.replace(/[“”‘’"'`]/g, '');
    t = t.replace(/[?!,，、()\[\]{}]/g, ' ');
    t = t.replace(/\s+/g, ' ');
    t = t.trim().toLowerCase();
    return t;
  }

  /**
   * 한글 수사 한 덩어리를 숫자 문자열로 바꾼다.
   *  - 단위(십/백/천/만/억/조)가 없으면 각 글자를 숫자로 이어 붙인다. ("공일공" → "010", "이" → "2")
   *  - 단위가 있으면 자리값으로 계산한다. ("천사십육" → "1046", "이천오백팔십" → "2580", "십구" → "19")
   */
  function parseSinoNumeral(run) {
    if (run == null) return '';
    run = String(run);
    if (!run) return '';
    if (/^\d+$/.test(run)) return run;

    var hasUnit = /[십백천만억조]/.test(run);
    if (!hasUnit) {
      var out = '';
      for (var i = 0; i < run.length; i++) {
        if (SINO_DIGIT[run.charAt(i)] === undefined) return null;
        out += String(SINO_DIGIT[run.charAt(i)]);
      }
      return out;
    }

    var total = 0, section = 0, num = 0;
    for (var j = 0; j < run.length; j++) {
      var ch = run.charAt(j);
      if (SINO_DIGIT[ch] !== undefined) {
        num = SINO_DIGIT[ch];
      } else if (SINO_UNIT[ch] !== undefined) {
        section += (num === 0 ? 1 : num) * SINO_UNIT[ch];
        num = 0;
      } else if (ch === '만' || ch === '억' || ch === '조') {
        var chunk = section + num;
        if (chunk === 0) chunk = 1;
        if (ch === '만') total += chunk * 10000;
        else if (ch === '억') total = (total + chunk) * 100000000;
        else total = (total + chunk) * 1000000000000;
        section = 0;
        num = 0;
      } else {
        return null;
      }
    }
    return String(total + section + num);
  }

  function isSeparatorToken(tok) {
    if (!tok) return false;
    return /^(의|에|다시|대시|대쉬|하이픈|마이너스|빼기|다)$/.test(tok) ||
      /(의|에|다시|대시|대쉬|하이픈)$/.test(tok);
  }

  function isStandaloneConvertible(token, prevToken, nextToken) {
    // 한 글자 수사가 단독 토큰일 때 숫자로 바꿀지 판단
    if (isSeparatorToken(prevToken)) return true;
    if (prevToken) {
      var p = prevToken.replace(/\s+/g, '');
      if (PROTECTED_WORDS[p]) return true;
      if (/(읍|면|동|리)$/.test(p)) return true;
      if (/(대로|로|길)$/.test(p)) return true;
      if (/\d$/.test(p)) return true;
    }
    if (nextToken) {
      var n = nextToken;
      if (/^(번지|번길|번가|층|호|호수|차)/.test(n)) return true;
      if (/^\d/.test(n)) return true;
    }
    return false;
  }

  /**
   * 토큰 하나 안의 한글 수사를 숫자로 바꾼다.
   *  - 두 글자 이상의 수사 덩어리(천사십육, 십구, 육십팔, 이천오백팔십)는 숫자로 바꾼다.
   *  - 한 글자 수사(일·이·삼…)는 "일차/이차/삼층" 처럼 단위가 붙거나,
   *    단독 토큰이면서 앞뒤 문맥이 숫자 자리일 때만 바꾼다. ("이" 조사 등을 건드리지 않기 위함)
   */
  function convertTokenNumbers(token, prevToken, nextToken) {
    if (!token) return token;
    if (!new RegExp(NUM_CHAR_CLASS).test(token)) return token;
    if (PROTECTED_WORDS[token]) return token;
    // 도로명 토큰(로/길/대로 로 끝나고 번길·번가가 아닌 것)은 건드리지 않는다. 예: "이천로", "삼천길"
    if (/(대로|로|길)$/.test(token) && !/번(길|가)$/.test(token)) return token;

    // 지명이 토큰 앞에 붙어 있으면(예: "거두리천사십육") 지명은 보호하고 나머지를 변환
    for (var c = 0; c < CANONICAL_LIST.length; c++) {
      var name = CANONICAL_LIST[c];
      if (name.length >= 2 && token.length > name.length && token.indexOf(name) === 0) {
        var rest = token.slice(name.length);
        if (/^\d/.test(rest) || new RegExp('^' + NUM_CHAR_CLASS).test(rest)) {
          return name + convertTokenNumbers(rest, prevToken, nextToken);
        }
      }
    }

    var result = '';
    var last = 0;
    var m;
    var re = new RegExp(NUM_CHAR_CLASS + '+', 'g');
    while ((m = re.exec(token)) !== null) {
      var run = m[0];
      var start = m.index;
      var end = start + run.length;
      var before = token.slice(0, start);
      var after = token.slice(end);
      result += token.slice(last, start);
      var converted = null;

      if (run.length >= 2) {
        converted = parseSinoNumeral(run);
      } else {
        // 한 글자 수사
        if (after && /^(차|층|호수|호|번길|번지|번가|번)/.test(after)) {
          // "이차" → "2차", "삼층" → "3층", "일번길" → "1번길"
          converted = parseSinoNumeral(run);
        } else if (after && after === '동' && (before === '후평' || before === '효자')) {
          // "후평일동" → "후평1동", "효자이동" → "효자2동"
          converted = parseSinoNumeral(run);
        } else if (token.length === 1) {
          converted = isStandaloneConvertible(token, prevToken, nextToken) ? parseSinoNumeral(run) : null;
        } else if (before && /(의|에|다시|대시|대쉬|하이픈)$/.test(before)) {
          // "천사십육의이" 처럼 붙여 말한 경우: 구분어 뒤의 수사도 숫자로
          converted = parseSinoNumeral(run);
        } else if (before === '' && /^(동)$/.test(after) && prevToken && (prevToken === '후평' || prevToken === '효자')) {
          // "후평" + "일동" → "후평" + "1동"
          converted = parseSinoNumeral(run);
        }
      }

      result += (converted == null ? run : converted);
      last = end;
    }
    result += token.slice(last);
    return result;
  }

  /**
   * 문장 전체의 한글 수사를 숫자로 바꾸고, 주소 표기를 정리한다.
   *   "천사십육의 이"      → "1046-2"
   *   "천사십육 다시 이"   → "1046-2"
   *   "외솔길 십구번길 육십팔" → "외솔길19번길 68"
   *   "이천오백팔십"       → "2580"
   */
  function normalizeNumbers(input) {
    if (input == null) return '';
    var tokens = String(input).split(/\s+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      out.push(convertTokenNumbers(tokens[i], tokens[i - 1], tokens[i + 1]));
    }
    var s = out.join(' ');

    // 1) 숫자 사이의 구분어 → 하이픈 (1046 의 2 → 1046-2, 1046 다시 2 → 1046-2)
    s = s.replace(/(\d+)\s*(?:의|에|다시|대시|대쉬|하이픈|마이너스|빼기|다)\s*(\d+)/g, '$1-$2');
    // 2) 하이픈 주변 공백 제거
    s = s.replace(/(\d)\s*-\s*(\d)/g, '$1-$2');
    // 3) "19 번길" → "19번길"
    s = s.replace(/(\d+)\s+(번길|번지|번가)/g, '$1$2');
    // 4) "외솔길 19번길" → "외솔길19번길"
    s = s.replace(/([가-힣]+(?:대로|로|길))\s+(\d+번(?:길|가))/g, '$1$2');
    // 5) "번길68" → "번길 68"
    s = s.replace(/(번길|번가)(\d)/g, '$1 $2');
    // 6) "2 차" → "2차", "3 층" → "3층", "104 호" → "104호"
    s = s.replace(/(\d+)\s+(차|층|호수|호)(?=\s|$)/g, '$1$2');
    s = s.replace(/(\d+)\s+(번지)(?=\s|$)/g, '$1$2');
    // 7) "거두리에 1046-2" → "거두리 1046-2"
    s = s.replace(/([가-힣]+(?:읍|면|동|리|가))\s*에\s*(\d)/g, '$1 $2');
    // 8) 공백 정리
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  /* ------------------------------------------------------------------ *
   * 3. 춘천시 지명 오인식 보정
   * ------------------------------------------------------------------ */

  function lastSyllableConfusable(a, b) {
    if (a === b) return true;
    var groups = LAST_SYLLABLE_GROUP;
    for (var k in groups) {
      if (!Object.prototype.hasOwnProperty.call(groups, k)) continue;
      var g = groups[k];
      if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) return true;
    }
    return false;
  }

  function fuzzyCorrectRegionToken(token) {
    if (!token || token.length < 2) return null;
    for (var i = 0; i < CANONICAL_LIST.length; i++) {
      var canon = CANONICAL_LIST[i];
      if (canon.length !== token.length) continue;
      if (canon.slice(0, -1) !== token.slice(0, -1)) continue;
      var ca = canon.charAt(canon.length - 1);
      var ta = token.charAt(token.length - 1);
      if (lastSyllableConfusable(ca, ta)) return canon;
    }
    return null;
  }

  function correctRegionToken(token) {
    if (!token) return token;
    if (CANONICAL_SET[token]) return token;
    if (TYPO_MAP[token]) return TYPO_MAP[token];

    // "거두리1046-2" 처럼 지명에 번지가 붙은 토큰
    var attached = token.match(/^([가-힣]+?)(\d+(?:-\d+)?)$/);
    if (attached) {
      var head = correctRegionToken(attached[1]);
      if (head !== attached[1]) return head + attached[2];
    }

    var fuzzy = fuzzyCorrectRegionToken(token);
    if (fuzzy) return fuzzy;
    return token;
  }

  /**
   * 문장 속 춘천 지명 오인식을 정식 이름으로 고친다.
   *  "거두이" → "거두리", "석사기" → "석사동", "동네면" → "동내면", "근하이" → "근화동"
   */
  function normalizeRegionTypos(input) {
    if (input == null) return '';
    var tokens = String(input).split(/\s+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < tokens.length; i++) out.push(correctRegionToken(tokens[i]));
    return out.join(' ');
  }

  /* ------------------------------------------------------------------ *
   * 4. 의도 판별 (메모 / 신주소 / 구주소 / 일반) 및 입력 모양 자동 판별
   * ------------------------------------------------------------------ */

  var MEMO_KEYWORDS = ['비밀번호', '비번', '비밀 번호', '공동현관', '현관', '출입문', '출입구', '출입',
    '도어', '호출', '패스워드', '암호', '번호', '키번호', '메모', '열쇠', '잠금'];
  var MEMO_EXCLUDE = ['전화번호', '휴대폰번호', '주문번호', '운송장번호', '사업자번호', '차량번호', '건물번호', '집번호'];

  var INTENT_WORD_RE = /(신\s*주소|새\s*주소|도로명\s*주소|도로명|로드명|구\s*주소|옛\s*주소|지번\s*주소|지번|구\s*번지|알려\s*줘|찾아\s*줘|말해\s*줘|확인해\s*줘|변환)/g;
  var EXPLICIT_ROAD_RE = /(신\s*주소|새\s*주소|도로명\s*주소|도로명|로드명)/;
  var EXPLICIT_JIBUN_RE = /(구\s*주소|옛\s*주소|지번\s*주소|지번|구\s*번지)/;

  function hasMemoKeyword(text) {
    var t = String(text || '').replace(/\s+/g, ' ').toLowerCase();
    var cleaned = t;
    for (var e = 0; e < MEMO_EXCLUDE.length; e++) cleaned = cleaned.split(MEMO_EXCLUDE[e]).join(' ');
    for (var i = 0; i < MEMO_KEYWORDS.length; i++) {
      if (cleaned.indexOf(MEMO_KEYWORDS[i]) >= 0) {
        // "번호" 단독은 주소 문의("번호 알려줘")와 헷갈릴 수 있어 비밀번호·현관 등과 함께일 때만
        if (MEMO_KEYWORDS[i] === '번호') {
          if (/비밀번호|비번|현관|출입|호출|비밀/.test(cleaned)) return true;
          continue;
        }
        return true;
      }
    }
    return false;
  }

  function stripIntentWords(text) {
    return String(text || '').replace(INTENT_WORD_RE, ' ').replace(/\s+/g, ' ').trim();
  }

  /** 말/글에 "신주소·도로명" 또는 "구주소·지번" 이라는 말이 직접 있는지 확인한다. */
  function detectExplicitIntent(text) {
    var t = String(text || '').toLowerCase();
    var mRoad = t.match(EXPLICIT_ROAD_RE);
    var mJibun = t.match(EXPLICIT_JIBUN_RE);
    var explicit = '';
    if (mRoad && mJibun) {
      // 둘 다 나오면 뒤에 말한 쪽을 따른다.
      explicit = (mRoad.index > mJibun.index) ? 'road' : 'jibun';
    } else if (mRoad) {
      explicit = 'road';
    } else if (mJibun) {
      explicit = 'jibun';
    }
    return explicit;
  }

  /** 입력 모양이 도로명 주소인지 판별한다. 예: "외솔길19번길 68", "소양로 123-4" */
  function looksLikeRoad(text) {
    var t = cleanText(text);
    if (!t) return false;
    return !!extractRoadParts(t);
  }

  /** 입력 모양이 지번 주소인지 판별한다. 예: "거두리 1046-2", "퇴계동 123-4" */
  function looksLikeJibun(text) {
    var t = cleanText(text);
    if (!t) return false;
    return !!extractJibunParts(t);
  }

  /* ------------------------------------------------------------------ *
   * 5. 주소 조각 추출 (도로명 / 지번) + 캐시 키
   * ------------------------------------------------------------------ */

  function compactAddress(text) {
    return String(text || '').toLowerCase()
      .replace(/\s+/g, '')
      .replace(/강원특별자치도/g, '강원')
      .replace(/강원도/g, '강원')
      .replace(/[·.,]/g, '');
  }

  /** 기본 지역에서 도시 짧은 이름을 뽑는다. "강원특별자치도 춘천시" → "춘천", 비어 있으면 '' (전국) */
  function cityTagOf(defaultCity) {
    var s = String(defaultCity == null ? DEFAULT_CITY : defaultCity).replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var parts = s.split(' ');
    var last = parts[parts.length - 1] || '';
    var tag = last.replace(/(특별자치시|특별시|광역시|시|군|구)$/, '');
    return tag || last;
  }

  /**
   * 도로명 부분을 뽑는다. → { roadName: "외솔길19번길", num: "68" } 또는 null
   *  "외솔길19번길 68", "외솔길 19번길 68", "외솔길 68", "소양로 123-4" 모두 처리.
   */
  function extractRoadParts(text) {
    var tokens = cleanText(text).split(' ').filter(Boolean);
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      // 도로명에 건물번호가 붙어 있는 경우: "외솔길68"
      var attached = tok.match(/^([가-힣a-z]+?(?:대로|로|길))(\d+(?:-\d+)?)$/);
      if (attached) return { roadName: attached[1], num: attached[2] };
      // "외솔길19번길" 또는 "외솔길"
      var m2 = tok.match(/^([가-힣a-z]+?(?:대로|로|길))(\d+번(?:길|가))?$/);
      if (!m2) continue;
      var roadName = m2[1] + (m2[2] || '');
      var j = i + 1;
      if (!m2[2] && tokens[j] && /^\d+번(?:길|가)$/.test(tokens[j])) {
        roadName = m2[1] + tokens[j];
        j++;
      }
      if (tokens[j] && /^\d+(?:-\d+)?$/.test(tokens[j])) {
        return { roadName: roadName, num: tokens[j] };
      }
    }
    return null;
  }

  /**
   * 지번 부분을 뽑는다. → { jibunName: "거두리", num: "1046-2" } 또는 null
   *  "동내면 거두리 1046-2", "거두리 1046-2", "거두리1046-2", "거두리 산 12-3" 처리.
   */
  function extractJibunParts(text) {
    var tokens = cleanText(text).split(' ').filter(Boolean);
    var regionRe = /^[가-힣]+?(?:읍|면|동|리|가)$/;
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var name = null, num = null;
      var attached = tok.match(/^([가-힣]+?(?:읍|면|동|리|가))(\d+(?:-\d+)?)$/);
      if (attached) {
        name = attached[1];
        num = attached[2];
      } else if (regionRe.test(tok)) {
        name = tok;
        var j = i + 1;
        var san = '';
        if (tokens[j] === '산' && tokens[j + 1] && /^\d+(?:-\d+)?$/.test(tokens[j + 1])) {
          san = '산';
          j++;
        }
        if (tokens[j] && /^\d+(?:-\d+)?$/.test(tokens[j])) num = san + tokens[j];
      }
      if (name && num) return { jibunName: name, num: num };
    }
    return null;
  }

  /** 주소 문자열 하나에서 캐시용 '핵심 키'들을 만든다 (도로명 키 + 지번 키). */
  function addressCoreKeys(text, cityTag) {
    var keys = [];
    var tag = cityTag || cityTagOf(DEFAULT_CITY);
    var road = extractRoadParts(text);
    if (road && road.num) keys.push('road:' + tag + ':' + road.roadName + road.num);
    var jibun = extractJibunParts(text);
    if (jibun && jibun.num) keys.push('jibun:' + tag + ':' + jibun.jibunName + jibun.num);
    return keys;
  }

  /** 질의 문자열로 캐시를 찾을 때 확인할 키 목록 (핵심 키 + 전체 문자열 키) */
  function lookupKeys(text, defaultCity) {
    var cityTag = cityTagOf(defaultCity);
    var keys = addressCoreKeys(text, cityTag);
    var full = 'full:' + compactAddress(text);
    if (keys.indexOf(full) < 0 && full.length > 6) keys.push(full);
    return keys;
  }

  function emptyCache() {
    return { v: 1, entries: [] };
  }

  /**
   * API/샘플 결과를 캐시 항목으로 만든다.
   * 도로명 키(road:도시:도로명+번호)와 지번 키(jibun:도시:동·리+번호)를 둘 다 갖기 때문에
   * A→B 로 한 번 찾으면 B→A 질문도 즉시 캐시로 답한다.
   */
  function buildCacheEntry(result, keyword, defaultCity) {
    var cityTag = cityTagOf(defaultCity);
    var keys = [];
    function add(arr) {
      for (var i = 0; i < arr.length; i++) {
        if (arr[i] && keys.indexOf(arr[i]) < 0) keys.push(arr[i]);
      }
    }
    add(addressCoreKeys(result.roadAddr || '', cityTag));
    add(addressCoreKeys(result.jibunAddr || '', cityTag));
    if (keyword) {
      add(addressCoreKeys(keyword, cityTag));
      var full = 'full:' + compactAddress(keyword);
      if (keys.indexOf(full) < 0) keys.push(full);
    }
    return {
      id: 'c' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      roadAddr: result.roadAddr || '',
      jibunAddr: result.jibunAddr || '',
      zipNo: result.zipNo || '',
      bdNm: result.bdNm || '',
      note: result.note || '',
      source: result.source || 'api',
      ts: Date.now(),
      keys: keys
    };
  }

  /**
   * 캐시에서 질의와 맞는 항목을 찾는다. 양방향:
   *   "거두리 1046-2" 로 찾은 뒤 "외솔길19번길 68" 로 물어도 같은 항목이 나온다.
   */
  function findInCache(cache, keyword, defaultCity) {
    if (!cache || !cache.entries || !cache.entries.length || !keyword) return null;
    var keys = lookupKeys(keyword, defaultCity);
    if (!keys.length) return null;
    for (var i = 0; i < cache.entries.length; i++) {
      var entry = cache.entries[i];
      var ek = entry.keys || [];
      for (var k = 0; k < keys.length; k++) {
        if (ek.indexOf(keys[k]) >= 0) return entry;
      }
    }
    return null;
  }

  /** 캐시에 항목을 넣는다. 같은 도로명/지번 항목이 있으면 키를 합쳐 맨 앞으로 올린다. */
  function upsertCache(cache, entry) {
    if (!cache || !cache.entries) cache = emptyCache();
    if (!entry.keys) entry.keys = [];
    var rest = [];
    for (var i = 0; i < cache.entries.length; i++) {
      var e = cache.entries[i];
      var same = (entry.roadAddr && e.roadAddr === entry.roadAddr) ||
        (entry.jibunAddr && e.jibunAddr === entry.jibunAddr);
      if (same) {
        for (var k = 0; k < (e.keys || []).length; k++) {
          if (entry.keys.indexOf(e.keys[k]) < 0) entry.keys.push(e.keys[k]);
        }
      } else {
        rest.push(e);
      }
    }
    var entries = [entry].concat(rest);
    if (entries.length > 300) entries = entries.slice(0, 300);
    return { v: 1, entries: entries };
  }

  /** 내장 샘플(오프라인 예시)과 맞는지 확인한다. 양방향 모두 매칭. */
  function findSample(keyword, defaultCity) {
    var keys = lookupKeys(keyword, defaultCity);
    if (!keys.length) return null;
    for (var i = 0; i < SAMPLE_ENTRIES.length; i++) {
      var s = SAMPLE_ENTRIES[i];
      var skeys = lookupKeys(s.roadAddr, defaultCity).concat(lookupKeys(s.jibunAddr, defaultCity));
      for (var k = 0; k < keys.length; k++) {
        if (skeys.indexOf(keys[k]) >= 0) return s;
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------ *
   * 6. 메모 매칭 엔진 (한국어 발음 변형 정규화)
   * ------------------------------------------------------------------ */

  var MEMO_FILLERS = ['비밀번호', '비밀 번호', '비번', '공동현관', '현관', '출입구', '출입문', '출입',
    '도어', '패스워드', '암호', '호출', '알려줘', '찾아줘', '말해줘', '읽어줘', '보여줘',
    '뭐야', '뭔데', '뭐지', '있어', '어때', '어떻게', '열어줘', '메모', '번호', '좀'];

  /** 메모 매칭용 정규화: 소문자, 공백·기호 제거, 엘→L, 일차/이차→1차/2차 */
  function memoNorm(input) {
    var t = String(input == null ? '' : input).toLowerCase();
    t = t.replace(/[\s\u00A0]+/g, ' ');
    // 엘타워 / 앨타워 / 엘 타워 → l타워
    t = t.replace(/[엘앨엘]\s*타워/g, 'l타워');
    t = t.replace(/엘/g, 'l');
    // 차수 표현
    t = t.replace(/첫째/g, '1').replace(/둘째/g, '2').replace(/셋째/g, '3');
    t = t.replace(/일차/g, '1차').replace(/이차/g, '2차').replace(/삼차/g, '3차');
    t = t.replace(/제(\d)/g, '$1');
    // 공백·기호 제거
    t = t.replace(/[\s·.,!?~()\[\]{}'"“”‘’\-_/\\:;]+/g, '');
    return t;
  }

  function memoCoreQuery(input) {
    var t = memoNorm(input);
    var fillers = MEMO_FILLERS.slice().sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < fillers.length; i++) {
      var f = memoNorm(fillers[i]);
      if (!f) continue;
      t = t.split(f).join('');
    }
    return t;
  }

  function bigrams(s) {
    var arr = [];
    for (var i = 0; i < s.length - 1; i++) arr.push(s.slice(i, i + 2));
    return arr;
  }

  function diceCoefficient(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    var ba = bigrams(a);
    var bb = bigrams(b);
    var counts = {};
    for (var i = 0; i < bb.length; i++) counts[bb[i]] = (counts[bb[i]] || 0) + 1;
    var shared = 0;
    for (var j = 0; j < ba.length; j++) {
      if (counts[ba[j]] > 0) {
        shared++;
        counts[ba[j]]--;
      }
    }
    return (2 * shared) / (ba.length + bb.length);
  }

  function digitRuns(s) {
    var out = [];
    var re = /\d{2,}/g;
    var m;
    while ((m = re.exec(String(s || ''))) !== null) out.push(m[0]);
    return out;
  }

  /**
   * 메모 목록에서 질의와 맞는 메모를 점수순으로 돌려준다.
   * 반환: [{ memo, score }]
   */
  function matchMemos(query, memos) {
    var list = memos || SEED_MEMOS;
    var qPrep = normalizeNumbers(normalizeRegionTypos(cleanText(query)));
    var qNorm = memoNorm(qPrep);
    var qCore = memoCoreQuery(qPrep);
    var qDigits = digitRuns(qPrep);
    if (!qNorm) return [];
    var results = [];

    for (var i = 0; i < list.length; i++) {
      var memo = list[i];
      if (!memo) continue;
      var bNorm = memoNorm(memo.building || '');
      var dNorm = memoNorm(memo.dong || '');
      var tNorm = memoNorm(memo.tag || '');
      var mNorm = memoNorm(memo.memo || '');
      var score = 0;
      var reasons = [];

      if (qCore && bNorm && qCore.indexOf(bNorm) >= 0) {
        score += 100 + bNorm.length;
        reasons.push('building-full');
      } else if (qCore && bNorm && qCore.length >= 2 && bNorm.indexOf(qCore) >= 0) {
        score += 60 + qCore.length * 2;
        reasons.push('building-part');
      }
      var sim = diceCoefficient(qCore, bNorm);
      if (sim >= 0.6) {
        score += Math.round(sim * 50);
        reasons.push('building-sim');
      }
      if (qNorm && dNorm && qNorm.indexOf(dNorm) >= 0) {
        score += 12;
        reasons.push('dong');
      }
      if (qNorm && tNorm && qNorm.indexOf(tNorm) >= 0) {
        score += 10;
        reasons.push('tag');
      }
      if (qCore && mNorm && qCore.length >= 3 && mNorm.indexOf(qCore) >= 0) {
        score += 25;
        reasons.push('memo-text');
      }
      for (var d = 0; d < qDigits.length; d++) {
        if (mNorm.indexOf(qDigits[d]) >= 0) {
          score += 45;
          reasons.push('code:' + qDigits[d]);
          break;
        }
      }

      if (score >= 40) results.push({ memo: memo, score: score, reasons: reasons });
    }
    results.sort(function (a, b) { return b.score - a.score; });
    return results;
  }

  /* ------------------------------------------------------------------ *
   * 7. 기본 지역 + 지명 보완 + 질의 키워드 생성
   * ------------------------------------------------------------------ */

  function expandRiNames(text, defaultCity) {
    var cityTag = cityTagOf(defaultCity);
    if (cityTag !== '춘천') return text;
    var tokens = text.split(' ').filter(Boolean);
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var ri = null, rest = '';
      if (RI_TO_MYEON[tok]) {
        ri = tok;
      } else {
        // "거두리1046-2" 처럼 붙어 있는 경우
        for (var r in RI_TO_MYEON) {
          if (!Object.prototype.hasOwnProperty.call(RI_TO_MYEON, r)) continue;
          if (tok.length > r.length && tok.indexOf(r) === 0 && /^\d/.test(tok.slice(r.length))) {
            ri = r;
            rest = tok.slice(r.length);
            break;
          }
        }
      }
      if (ri) {
        var prev = out.length ? out[out.length - 1] : '';
        var hasPrefix = /(읍|면)$/.test(prev) || prev === RI_TO_MYEON[ri];
        if (!hasPrefix) out.push(RI_TO_MYEON[ri]);
      }
      out.push(ri && rest ? ri + rest : tok);
    }
    return out.join(' ');
  }

  function applyDefaultCity(text, defaultCity) {
    var city = String(defaultCity == null ? DEFAULT_CITY : defaultCity).replace(/\s+/g, ' ').trim();
    var t = text;
    // 기본 지역이 비어 있으면(전국) 지역을 앞에 붙이지 않고 말한 주소 그대로 검색한다.
    if (city) {
      var cityParts = city.split(' ');
      var cityShort = cityParts[cityParts.length - 1] || '';
      var cityStem = cityShort.replace(/(특별자치시|특별시|광역시|시|군|구)$/, '');
      var prov = cityParts.slice(0, -1).join(' ');
      if (cityStem && t.indexOf(cityStem) < 0) {
        t = city + ' ' + t;
      } else if (prov && t.indexOf(prov) < 0 && t.indexOf(prov.replace(/특별자치도|도$/, '')) < 0) {
        t = prov + ' ' + t;
      }
    }
    t = t.replace(/강원도/g, '강원특별자치도');
    return t.replace(/\s+/g, ' ').trim();
  }

  /**
   * 음성/입력 질의를 주소 검색용 키워드로 바꾼다.
   * 예: "거두이 천사십육의 이 신주소" → "강원특별자치도 춘천시 동내면 거두리 1046-2"
   */
  function buildKeyword(text, defaultCity) {
    var t = cleanText(text);
    t = normalizeRegionTypos(t);
    t = stripIntentWords(t);
    t = normalizeNumbers(t);
    t = t.replace(/\s+/g, ' ').trim();
    if (!t) return '';
    t = applyDefaultCity(t, defaultCity);
    t = expandRiNames(t, defaultCity);
    return t.replace(/\s+/g, ' ').trim();
  }

  /* ------------------------------------------------------------------ *
   * 8. 메인 파서: parseQuery
   * ------------------------------------------------------------------ */

  /**
   * @param {string} raw 사용자가 말하거나 입력한 문장
   * @param {object} opts { defaultCity, memos }
   * @returns {object} {
   *   raw, normalized, intent, want, inputKind, explicit, keyword, memoQuery,
   *   memoMatches, memoIntent, keys
   * }
   *   intent   : 'memo' | 'road' | 'jibun' | 'lookup'
   *              (road = "신주소/도로명"을 직접 말함, jibun = "구주소/지번"을 직접 말함)
   *   want     : 'road' | 'jibun'  ← 화면에 크게 보여주고 먼저 읽어 줄 주소
   *              · 신주소를 말했거나 입력이 지번 모양  → 'road'  (도로명주소 먼저)
   *              · 구주소를 말했거나 입력이 도로명 모양 → 'jibun' (지번주소 먼저)
   *   inputKind: 'road' | 'jibun' | 'general' ← 입력 자체의 모양
   */
  function parseQuery(raw, opts) {
    opts = opts || {};
    var defaultCity = (opts.defaultCity === undefined || opts.defaultCity === null) ? DEFAULT_CITY : opts.defaultCity;
    var memos = opts.memos || SEED_MEMOS;

    var cleaned = cleanText(raw);
    var corrected = normalizeRegionTypos(cleaned);
    var normalized = normalizeNumbers(corrected);

    var memoIntent = hasMemoKeyword(normalized);
    var memoMatches = matchMemos(normalized, memos);
    var explicit = detectExplicitIntent(normalized);
    var isRoadShape = looksLikeRoad(normalized);
    var isJibunShape = looksLikeJibun(normalized);
    var inputKind = isRoadShape ? 'road' : (isJibunShape ? 'jibun' : 'general');

    // 양방향 규칙: 어느 쪽을 묻든 '반대쪽'을 먼저 보여 주되, 직접 말한 의도가 있으면 그쪽을 먼저.
    var want;
    if (explicit === 'road') want = 'road';
    else if (explicit === 'jibun') want = 'jibun';
    else if (inputKind === 'jibun') want = 'road';      // 구주소 모양으로 물었으면 → 신주소(도로명) 먼저
    else if (inputKind === 'road') want = 'jibun';      // 신주소 모양으로 물었으면 → 구주소(지번) 먼저
    else want = 'road';

    var intent;
    if (memoIntent || memoMatches.length > 0) intent = 'memo';
    else if (explicit === 'road') intent = 'road';
    else if (explicit === 'jibun') intent = 'jibun';
    else intent = 'lookup';

    var keyword = buildKeyword(cleaned, defaultCity);
    var keys = keyword ? lookupKeys(keyword, defaultCity) : [];

    return {
      raw: String(raw == null ? '' : raw),
      cleaned: cleaned,
      normalized: normalized,
      intent: intent,
      want: want,
      inputKind: inputKind,
      explicit: explicit,
      keyword: keyword,
      memoIntent: memoIntent,
      memoQuery: memoNorm(normalized),
      memoMatches: memoMatches,
      keys: keys
    };
  }

  /* ------------------------------------------------------------------ *
   * 9. 내보내기
   * ------------------------------------------------------------------ */

  var api = {
    APP_VERSION: APP_VERSION,
    DEFAULT_CITY: DEFAULT_CITY,
    SEED_MEMOS: SEED_MEMOS,
    SAMPLE_ENTRIES: SAMPLE_ENTRIES,
    CHUNCHEON_ADMIN: CHUNCHEON_ADMIN,
    CHUNCHEON_LEGAL_DONG: CHUNCHEON_LEGAL_DONG,
    RI_TO_MYEON: RI_TO_MYEON,
    CHUNCHEON_NAMES: CANONICAL_LIST.slice(),
    TYPO_MAP: TYPO_MAP,

    cleanText: cleanText,
    parseSinoNumeral: parseSinoNumeral,
    normalizeNumbers: normalizeNumbers,
    normalizeRegionTypos: normalizeRegionTypos,
    correctRegionToken: correctRegionToken,

    hasMemoKeyword: hasMemoKeyword,
    detectExplicitIntent: detectExplicitIntent,
    looksLikeRoad: looksLikeRoad,
    looksLikeJibun: looksLikeJibun,

    compactAddress: compactAddress,
    cityTagOf: cityTagOf,
    extractRoadParts: extractRoadParts,
    extractJibunParts: extractJibunParts,
    addressCoreKeys: addressCoreKeys,
    lookupKeys: lookupKeys,

    emptyCache: emptyCache,
    buildCacheEntry: buildCacheEntry,
    findInCache: findInCache,
    upsertCache: upsertCache,
    findSample: findSample,

    memoNorm: memoNorm,
    memoCoreQuery: memoCoreQuery,
    diceCoefficient: diceCoefficient,
    matchMemos: matchMemos,

    expandRiNames: expandRiNames,
    applyDefaultCity: applyDefaultCity,
    buildKeyword: buildKeyword,
    parseQuery: parseQuery
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.RiderParser = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
