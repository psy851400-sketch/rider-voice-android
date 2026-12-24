/*!
 * 라이더 보이스 - photos.js (v2.0.0)
 * 사진 저장소 — localStorage(5MB)와 분리된 IndexedDB 데이터베이스 `rider_voice_photos` / 오브젝트 스토어 `photos`.
 *
 *  - 저장 항목: { id, source ('memo'|'community'|'album'), refId, label, note, area, dataUrl, bytes, createdAt }
 *  - 메모·동네 정보방 글에는 무거운 base64 를 넣지 않고 `photoId` 문자열만 저장한다.
 *  - IndexedDB 가 없는 환경(아주 오래된 브라우저·테스트)에서는 localStorage 소량 폴백(약 800KB 한도),
 *    그것도 안 되면 이번 실행 동안만 메모리 저장으로 내려간다. (저장 실패는 한국어 안내를 돌려준다)
 *  - 사진 값은 항상 data:image/(jpeg|jpg|png|webp);base64,... 만 통과시킨다. (svg/javascript: 차단)
 *
 * 브라우저에서는 window.RiderPhotos, 테스트(QuickJS)에서는 module.exports 로 사용한다.
 */
(function (root) {
  'use strict';

  var DB_NAME = 'rider_voice_photos';
  var STORE = 'photos';
  var FALLBACK_KEY = 'rider_voice_photos_fallback_v1';
  var MAX_DATA_URL = 400000;      // data URL 글자 수 상한 (~300KB 원본)
  var LOCAL_FALLBACK_CAP = 800000; // localStorage 폴백 총 한도 (글자 수)

  var cache = null;                // 사진 항목 배열 (메모리 캐시)
  var mode = 'memory';             // 'idb' | 'local' | 'memory'
  var dbPromise = null;
  var initPromise = null;

  function hasStorage() {
    try { return !!(root && root.localStorage); } catch (e) { return false; }
  }

  function isIndexedDB() {
    try { return !!(root && root.indexedDB && typeof root.indexedDB.open === 'function'); } catch (e) { return false; }
  }

  function cleanText(input, maxLen) {
    var s = String(input == null ? '' : input)
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (maxLen && s.length > maxLen) s = s.slice(0, maxLen);
    return s;
  }

  /** 압축 사진 data URL 만 통과 (jpeg/jpg/png/webp + base64, SVG·javascript: 차단) */
  function safePhotoDataUrl(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s || s.length > MAX_DATA_URL) return '';
    if (!/^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(s)) return '';
    return s;
  }

  /** 원격 사진 주소는 http/https 만 통과 (javascript:·data:·상대경로 차단) */
  function safePhotoUrl(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s || s.length > 500) return '';
    s = s.replace(/[\u0000-\u001F\u007F\s]+/g, '');
    if (!/^https?:\/\/[^\s<>"'\/]+(?:\/[^\s<>"']*)?$/i.test(s)) return '';
    return s;
  }

  /** 화면에 <img src> 로 쓸 수 있는 값인지 (data:image 또는 https 주소) */
  function safePhotoSrc(raw) {
    return safePhotoDataUrl(raw) || safePhotoUrl(raw);
  }

  /** data URL 대략 바이트 수 (base64 4글자 = 3바이트) */
  function dataUrlBytes(dataUrl) {
    var s = String(dataUrl || '');
    var i = s.indexOf(',');
    if (i < 0) return 0;
    var b64 = s.slice(i + 1).replace(/=+$/, '');
    return Math.floor((b64.length * 3) / 4);
  }

  function formatBytes(bytes) {
    var n = Number(bytes) || 0;
    if (n < 1024) return n + 'B';
    if (n < 1024 * 1024) {
      var kb = n / 1024;
      return (kb < 10 ? (Math.round(kb * 10) / 10) : Math.round(kb)) + 'KB';
    }
    return (Math.round((n / (1024 * 1024)) * 10) / 10) + 'MB';
  }

  function normalizeItem(p) {
    if (!p || typeof p !== 'object') return null;
    var dataUrl = safePhotoDataUrl(p.dataUrl);
    if (!dataUrl) return null;
    var id = String(p.id || '');
    if (!/^[a-zA-Z0-9_\-]{1,80}$/.test(id)) return null;
    var source = (p.source === 'memo' || p.source === 'community') ? p.source : 'album';
    return {
      id: id,
      source: source,
      refId: cleanText(p.refId, 80),
      label: cleanText(p.label, 30),
      note: cleanText(p.note, 80),
      area: cleanText(p.area, 30),
      dataUrl: dataUrl,
      bytes: dataUrlBytes(dataUrl),
      createdAt: String(p.createdAt || new Date().toISOString())
    };
  }

  function normalizeItems(list) {
    var out = [];
    if (!Array.isArray(list)) return out;
    for (var i = 0; i < list.length; i++) {
      var it = normalizeItem(list[i]);
      if (it) out.push(it);
    }
    out.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    return out;
  }

  function totalChars(items) {
    var n = 0;
    for (var i = 0; i < (items || []).length; i++) n += String(items[i].dataUrl || '').length;
    return n;
  }

  function persistLocal() {
    if (!hasStorage()) return false;
    try {
      root.localStorage.setItem(FALLBACK_KEY, JSON.stringify({ v: 1, items: cache || [] }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function initFallback() {
    cache = [];
    mode = 'memory';
    if (hasStorage()) {
      try {
        var raw = root.localStorage.getItem(FALLBACK_KEY);
        if (raw) {
          var d = JSON.parse(raw);
          cache = normalizeItems(d && d.items ? d.items : d);
        }
        // localStorage 에 쓸 수 있는지 확인 (아주 작은 값으로 시험)
        root.localStorage.setItem(FALLBACK_KEY, JSON.stringify({ v: 1, items: cache }));
        mode = 'local';
      } catch (e) {
        mode = 'memory';
      }
    }
    return { ok: true, mode: mode };
  }

  /* ───────────── IndexedDB ───────────── */

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      var req;
      try { req = root.indexedDB.open(DB_NAME, 1); } catch (e) { reject(e); return; }
      req.onupgradeneeded = function (ev) {
        try {
          var db = ev && ev.target && ev.target.result;
          if (db && (!db.objectStoreNames || !db.objectStoreNames.contains(STORE))) {
            db.createObjectStore(STORE, { keyPath: 'id' });
          }
        } catch (e) {}
      };
      req.onsuccess = function (ev) {
        try { resolve(ev.target.result); } catch (e) { reject(e); }
      };
      req.onerror = function () { reject(new Error('IndexedDB 열기 실패')); };
      req.onblocked = function () { reject(new Error('IndexedDB 차단됨')); };
    });
    return dbPromise;
  }

  function idbGetAll(db) {
    return new Promise(function (resolve, reject) {
      try {
        var tx = db.transaction([STORE], 'readonly');
        var req = tx.objectStore(STORE).getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(new Error('사진 목록 읽기 실패')); };
      } catch (e) { reject(e); }
    });
  }

  function idbPut(db, item) {
    return new Promise(function (resolve, reject) {
      try {
        var tx = db.transaction([STORE], 'readwrite');
        tx.objectStore(STORE).put(item);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(new Error('사진 저장 실패')); };
        tx.onabort = function () { reject(new Error('사진 저장 취소')); };
      } catch (e) { reject(e); }
    });
  }

  function idbDelete(db, id) {
    return new Promise(function (resolve, reject) {
      try {
        var tx = db.transaction([STORE], 'readwrite');
        tx.objectStore(STORE).delete(id);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(new Error('사진 삭제 실패')); };
        tx.onabort = function () { reject(new Error('사진 삭제 취소')); };
      } catch (e) { reject(e); }
    });
  }

  function init() {
    if (initPromise) return initPromise;
    if (!isIndexedDB()) {
      initPromise = Promise.resolve(initFallback());
      return initPromise;
    }
    initPromise = openDb().then(function (db) {
      return idbGetAll(db).then(function (items) {
        cache = normalizeItems(items);
        mode = 'idb';
        return { ok: true, mode: mode };
      });
    }).catch(function () {
      dbPromise = null;
      return initFallback();
    });
    return initPromise;
  }

  /* ───────────── 공개 API ───────────── */

  function list() {
    return init().then(function () { return (cache || []).slice(); });
  }

  function peek(id) {
    var sid = String(id || '');
    var items = cache || [];
    for (var i = 0; i < items.length; i++) if (items[i].id === sid) return items[i];
    return null;
  }

  function stats() {
    var items = cache || [];
    var bytes = 0;
    for (var i = 0; i < items.length; i++) bytes += Number(items[i].bytes) || 0;
    return { count: items.length, bytes: bytes, mode: mode };
  }

  function add(input) {
    return init().then(function () {
      var dataUrl = safePhotoDataUrl(input && input.dataUrl);
      if (!dataUrl) return { ok: false, error: '이미지(jpg·png·webp) 사진만 저장할 수 있어요.' };
      var item = {
        id: 'p' + Date.now() + '_' + Math.floor(Math.random() * 100000),
        source: (input.source === 'memo' || input.source === 'community') ? input.source : 'album',
        refId: cleanText(input.refId, 80),
        label: cleanText(input.label, 30),
        note: cleanText(input.note, 80),
        area: cleanText(input.area, 30),
        dataUrl: dataUrl,
        bytes: dataUrlBytes(dataUrl),
        createdAt: new Date().toISOString()
      };
      if (mode === 'idb') {
        return openDb().then(function (db) { return idbPut(db, item); }).then(function () {
          cache.unshift(item);
          return { ok: true, item: item, mode: mode };
        }).catch(function () {
          return { ok: false, error: '사진을 저장하지 못했어요. 기기 저장 공간을 확인해 주세요.' };
        });
      }
      if (mode === 'local' && totalChars(cache) + dataUrl.length > LOCAL_FALLBACK_CAP) {
        return { ok: false, error: '사진 저장 공간이 부족해요. 사진첩에서 오래된 사진을 지운 뒤 다시 해 주세요.' };
      }
      cache.unshift(item);
      if (mode === 'local' && !persistLocal()) {
        cache.shift();
        return { ok: false, error: '사진 저장 공간이 부족해요. 사진첩에서 오래된 사진을 지운 뒤 다시 해 주세요.' };
      }
      return { ok: true, item: item, mode: mode };
    });
  }

  function update(id, patch) {
    return init().then(function () {
      var it = peek(id);
      if (!it) return { ok: false, error: '사진을 찾을 수 없어요.' };
      var next = {
        id: it.id, source: it.source, refId: it.refId, label: it.label, note: it.note, area: it.area,
        dataUrl: it.dataUrl, bytes: it.bytes, createdAt: it.createdAt
      };
      if (patch) {
        if (patch.source === 'memo' || patch.source === 'community' || patch.source === 'album') next.source = patch.source;
        if (patch.refId !== undefined) next.refId = cleanText(patch.refId, 80);
        if (patch.label !== undefined) next.label = cleanText(patch.label, 30);
        if (patch.note !== undefined) next.note = cleanText(patch.note, 80);
        if (patch.area !== undefined) next.area = cleanText(patch.area, 30);
      }
      if (mode === 'idb') {
        return openDb().then(function (db) { return idbPut(db, next); }).then(function () {
          var items = cache || [];
          for (var i = 0; i < items.length; i++) if (items[i].id === it.id) items[i] = next;
          return { ok: true, item: next };
        }).catch(function () {
          return { ok: false, error: '사진 정보를 바꾸지 못했어요.' };
        });
      }
      var items2 = cache || [];
      var idx = -1;
      for (var j = 0; j < items2.length; j++) if (items2[j].id === it.id) idx = j;
      if (idx < 0) return { ok: false, error: '사진을 찾을 수 없어요.' };
      var prev = items2[idx];
      items2[idx] = next;
      if (mode === 'local' && !persistLocal()) {
        items2[idx] = prev;
        return { ok: false, error: '사진 정보를 바꾸지 못했어요.' };
      }
      return { ok: true, item: next };
    });
  }

  function remove(id) {
    return init().then(function () {
      var sid = String(id || '');
      var items = cache || [];
      var idx = -1;
      for (var i = 0; i < items.length; i++) if (items[i].id === sid) { idx = i; break; }
      if (idx < 0) return { ok: false, error: '사진을 찾을 수 없어요.' };
      var removed = items[idx];
      if (mode === 'idb') {
        return openDb().then(function (db) { return idbDelete(db, sid); }).then(function () {
          items.splice(idx, 1);
          return { ok: true, removed: removed };
        }).catch(function () {
          return { ok: false, error: '사진을 삭제하지 못했어요.' };
        });
      }
      items.splice(idx, 1);
      if (mode === 'local' && !persistLocal()) {
        items.splice(idx, 0, removed);
        return { ok: false, error: '사진을 삭제하지 못했어요.' };
      }
      return { ok: true, removed: removed };
    });
  }

  function clearAll() {
    return init().then(function () {
      var ids = [];
      for (var i = 0; i < (cache || []).length; i++) ids.push(cache[i].id);
      var chain = Promise.resolve(true);
      ids.forEach(function (pid) {
        chain = chain.then(function () { return remove(pid); });
      });
      return chain.then(function () { return { ok: true }; });
    });
  }

  function modeName() { return mode; }

  var api = {
    DB_NAME: DB_NAME,
    STORE: STORE,
    MAX_DATA_URL: MAX_DATA_URL,
    LOCAL_FALLBACK_CAP: LOCAL_FALLBACK_CAP,
    safePhotoDataUrl: safePhotoDataUrl,
    safePhotoUrl: safePhotoUrl,
    safePhotoSrc: safePhotoSrc,
    dataUrlBytes: dataUrlBytes,
    formatBytes: formatBytes,
    init: init,
    list: list,
    peek: peek,
    stats: stats,
    add: add,
    update: update,
    remove: remove,
    clearAll: clearAll,
    mode: modeName
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RiderPhotos = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
