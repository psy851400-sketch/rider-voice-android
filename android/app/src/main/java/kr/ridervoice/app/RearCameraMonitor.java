package kr.ridervoice.app;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * v2.18.0 라이더 보이스 — 백그라운드 후면 단속카메라 판정 커널.
 *
 * 웹앱 extras.js (v2.21.0 검증 로직)를 그대로 포팅했다. 전경 서비스(RiderMonitorService)가
 * 화면이 꺼진 상태에서도 같은 안전 규칙으로 판단한다.
 *
 *  · v2.23.0 양방향 카메라 도로 위 판정: 양방향 카메라 7곳의 도로 축 방위각 axisDeg(OSM 접선 · bearingDeg 는 null 유지)를 읽고,
 *           bidirOnRoad() — 횡거리 lateral = d × sin(bearingDiffDeg(라이더→카메라, axisDeg)) > LATERAL_MAX_M(25m) 이면 제외 ·
 *           앞·뒤 양쪽 허용 유지(alongAxis·합류 차단은 양방향에 적용 안 함) · 진행 방향을 알면(headingDeg 또는 travelDeg)
 *           도로 축 mod 180° 와의 최소 각도가 BIDIR_HEADING_MAX_DIFF_DEG(60°) 초과면(교차·측면 도로) 제외 ·
 *           axisDeg 없는 양방향(사용자 직접 추가 등)은 기존처럼 반경만으로 울림(폴백). 단방향 로직은 변경 없음 (extras.js rearCamBidirOnRoad 와 동일).
 *  · v2.21.0 합류(뒤에서 진입) 차단 게이트: alongAxisM() — 카메라 단속 방향 축에서 라이더가 카메라보다
 *           지난 쪽(하류 · alongAxis ≥ MERGE_BLOCK_DIST_M = 0m)이면 카메라를 지나지 않고 단속 도로로
 *           뒤에서 합류한 것으로 보고 알리지 않는다 (extras.js rearAlongAxisM · REAR_MERGE_BLOCK_DIST_M 과 동일).
 *  · FixA (v2.17.29): 15m 이내 우회 제거 — heading 과 무관한 기하 게이트(라이더→카메라 방위각 vs cam.bearingDeg ≤ 95°)를
 *                     거리와 무관하게 항상 적용. 라이더 heading 을 알면 진행 방향에서 95° 이내도 함께 검사.
 *  · FixB (v2.17.29): 40m 실제 이동 방위(travelDeg)가 카메라 bearingDeg 와 60° 초과로 다르면 단방향 카메라는 veto.
 *                     20초 유효 · 속도 35m/s 이하만 채택 · 양방향은 그대로.
 *  · FixC (v2.17.29): (재)시작·리셋 뒤 12m 이상 실제로 이동하기 전에는 단방향 알림 보류(singleHold).
 *  · heading 추적: GPS heading(속도 ≥ 1.5m/s) 우선 · 기준점(anchor) 25m 이동 방위 · 25초 기억 · 10초 정지 리셋 ·
 *                  정확도 > 25m 좌표 제외 · 45° 이상 변화는 2틱 확인(허용 30°) · 허용각 45°
 *  · 쿨다운 180초 · 카메라에서 500m 이상 벗어나면 해제 · 같은 fix 반복 무시(정지 시간만 누적)
 *  · GPS 튐 필터: 정확도 120m 초과 제거 · 800ms 이상 간격 150m 이상 & 55m/s 초과 튐 제거 · 3회 연속이면 새 기준
 */
final class RearCameraMonitor {

    /* ── extras.js 와 같은 상수 (v2.17.29 기준) ── */
    static final long COOLDOWN_MS = 180000L;          // REAR_COOLDOWN_MS (3분)
    static final double RESET_DISTANCE_M = 500.0;      // REAR_RESET_DISTANCE_M
    static final double HEADING_MIN_SPEED = 1.5;       // REAR_HEADING_MIN_SPEED (m/s)
    static final double HEADING_MIN_MOVE_M = 25.0;     // REAR_HEADING_MIN_MOVE_M
    static final double HEADING_MAX_DIFF_DEG = 45.0;   // REAR_HEADING_MAX_DIFF_DEG
    static final long HEADING_MEMORY_MS = 25000L;      // REAR_HEADING_MEMORY_MS
    static final double AHEAD_MAX_DIFF_DEG = 95.0;     // REAR_AHEAD_MAX_DIFF_DEG
    static final double GEOMETRY_MIN_DIST_M = 15.0;    // REAR_GEOMETRY_MIN_DIST_M (참고용)
    static final double GEOMETRY_MAX_DIFF_DEG = 60.0;  // REAR_GEOMETRY_MAX_DIFF_DEG (v2.19.1: 95 → 60°)
    static final double LATERAL_MAX_M = 25.0;          // REAR_LATERAL_MAX_M (v2.19.1: 측방 거리 d×sin(geomDiff) ≤ 25m — 웹 extras.js 와 동일)
    static final double BIDIR_HEADING_MAX_DIFF_DEG = 60.0; // REAR_BIDIR_HEADING_MAX_DIFF_DEG (v2.23.0: 양방향 도로 축 mod 180° 와 진행 방향 최소 각도 상한 — 같으면 웹 extras.js 와 동일)
    static final double MERGE_BLOCK_DIST_M = 0.0;      // REAR_MERGE_BLOCK_DIST_M (v2.21.0: 합류 차단 — 단속축에서 카메라보다 이만큼 이상 지난 쪽이면 차단)
    static final double HEADING_MAX_ACCURACY_M = 25.0; // REAR_HEADING_MAX_ACCURACY_M
    static final double STATIONARY_SPEED_MPS = 0.5;    // REAR_STATIONARY_SPEED_MPS
    static final long STATIONARY_RESET_MS = 10000L;    // REAR_STATIONARY_RESET_MS
    static final double HEADING_REPLACE_DIFF_DEG = 45.0; // REAR_HEADING_REPLACE_DIFF_DEG
    static final double HEADING_CONFIRM_TOL_DEG = 30.0;  // REAR_HEADING_CONFIRM_TOL_DEG
    static final long HEADING_CONFIRM_WINDOW_MS = 5000L; // REAR_HEADING_CONFIRM_WINDOW_MS
    static final double MOVE_HEADING_MIN_M = 20.0;     // REAR_MOVE_HEADING_MIN_M
    static final double TRAVEL_MIN_M = 40.0;           // REAR_TRAVEL_MIN_M
    static final double TRAVEL_MAX_SPEED_MPS = 35.0;   // REAR_TRAVEL_MAX_SPEED_MPS
    static final long TRAVEL_MEMORY_MS = 20000L;       // REAR_TRAVEL_MEMORY_MS
    static final double TRAVEL_MAX_DIFF_DEG = 60.0;    // REAR_TRAVEL_MAX_DIFF_DEG
    static final double RESET_HOLD_DIST_M = 12.0;      // REAR_RESET_HOLD_DIST_M
    static final int DEFAULT_RADIUS_M = 300;   // v2.18.0: 사장님 지시 — 후면 카메라 알림 거리 300m 고정
    // GPS 튐 필터 (extras.js v2.16.0)
    static final double GPS_ACCURACY_MAX_M = 120.0;
    static final double GPS_MAX_SPEED_MPS = 55.0;
    static final double GPS_JUMP_MIN_DIST_M = 150.0;
    static final long GPS_JUMP_MIN_WINDOW_MS = 800L;
    static final int GPS_REJECT_STREAK_REBASE = 3;
    static final String KIND_BIDIRECTIONAL = "양방향";

    /* ── 자료 구조 ── */

    static final class Cam {
        final String id;
        final String kind;
        final String name;
        final double lat;
        final double lng;
        final Double bearingDeg;   // null = 양방향 또는 방위각 미확인
        final Double axisDeg;      // v2.23.0: 양방향 카메라가 단속하는 도로 축 방위각 (없으면 null → 반경만 폴백)

        Cam(String id, String kind, String name, double lat, double lng, Double bearingDeg) {
            this(id, kind, name, lat, lng, bearingDeg, null);
        }

        Cam(String id, String kind, String name, double lat, double lng, Double bearingDeg, Double axisDeg) {
            this.id = id == null ? "" : id;
            this.kind = kind == null ? "후면" : kind;
            this.name = name == null ? "" : name;
            this.lat = lat;
            this.lng = lng;
            this.bearingDeg = bearingDeg;
            this.axisDeg = axisDeg;
        }

        boolean isBidirectional() {
            return KIND_BIDIRECTIONAL.equals(kind);
        }
    }

    static final class Fix {
        final double lat;
        final double lng;
        final double accuracy;   // m (0 = 모름)
        final Double heading;    // null = GPS heading 없음
        final Double speed;      // null = 모름 (m/s)
        final long timeMs;

        Fix(double lat, double lng, double accuracy, Double heading, Double speed, long timeMs) {
            this.lat = lat;
            this.lng = lng;
            this.accuracy = accuracy;
            this.heading = heading;
            this.speed = speed;
            this.timeMs = timeMs;
        }
    }

    static final class Alert {
        final Cam cam;
        final double distanceM;

        Alert(Cam cam, double distanceM) {
            this.cam = cam;
            this.distanceM = distanceM;
        }
    }

    private static final class Pos {
        final double lat;
        final double lng;
        final long at;

        Pos(double lat, double lng, long at) {
            this.lat = lat;
            this.lng = lng;
            this.at = at;
        }
    }

    private static final class Nearest {
        final Cam cam;
        final double distance;

        Nearest(Cam cam, double distance) {
            this.cam = cam;
            this.distance = distance;
        }
    }

    /* ── 카메라 목록 · 쿨다운 ── */
    private final List<Cam> cameras = new ArrayList<>();
    private final Map<String, Long> alerted = new HashMap<>();
    private final Map<String, Long> webAlerted = new HashMap<>();

    /* ── 추적 상태 (extras.js state.rear*) ── */
    private Pos prevFix = null;         // GPS 필터 기준점 (prevFix)
    private int jumpStreak = 0;
    private Pos lastFix = null;         // 같은 좌표 반복 판정
    private Pos anchorPos = null;
    private Double lastDeg = null;
    private long lastAt = 0;
    private Double pendingDeg = null;
    private long pendingAt = 0;
    private long stillSince = 0;
    private Double headingDeg = null;
    private String headingSource = null;
    private Pos moveRef = null;
    private Double moveHeadingDeg = null;
    private long moveHeadingAt = 0;
    private Pos travelRef = null;
    private Double travelHeadingDeg = null;
    private long travelHeadingAt = 0;
    private Pos resetPos = null;
    private boolean resetHoldDone = false;

    /* v2.20.0: 마지막으로 GPS 튐 필터(acceptFix)를 통과한 좌표 — RiderMonitorService 가 오늘 동선을 기록할 때 읽는다. */
    private Fix lastAcceptedFix = null;

    Fix lastAcceptedFix() { return lastAcceptedFix; }

    /* ───────────────────────── 불러오기 ───────────────────────── */

    /** rear_cameras.json (assets) 문자열에서 카메라 목록을 읽는다. */
    void loadCamerasFromJson(String json) {
        cameras.clear();
        if (json == null || json.isEmpty()) return;
        try {
            JSONObject root = new JSONObject(json);
            JSONArray arr = root.optJSONArray("cameras");
            if (arr == null) arr = new JSONArray(json);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                double lat = o.optDouble("lat", Double.NaN);
                double lng = o.optDouble("lng", Double.NaN);
                if (!validLatLng(lat, lng)) continue;
                Double bd = null;
                if (!o.isNull("bearingDeg")) {
                    double b = o.optDouble("bearingDeg", Double.NaN);
                    if (!Double.isNaN(b) && !Double.isInfinite(b)) bd = normalizeHeading(b);
                }
                String kind = o.optString("kind", "후면");
                // v2.23.0: 양방향 카메라의 도로 축 방위각 axisDeg (bearingDeg 는 null 유지) — 없으면 null → 반경만 폴백
                Double ax = null;
                if (KIND_BIDIRECTIONAL.equals(kind) && !o.isNull("axisDeg")) {
                    double a = o.optDouble("axisDeg", Double.NaN);
                    if (!Double.isNaN(a) && !Double.isInfinite(a)) ax = normalizeHeading(a);
                }
                cameras.add(new Cam(o.optString("id", ""), kind, o.optString("name", ""), lat, lng, bd, ax));
            }
        } catch (Exception ignored) {
        }
    }

    int cameraCount() { return cameras.size(); }

    static final class CameraDto {
        final String id, kind, name;
        final double lat, lng;
        final Double bearingDeg;
        final Double axisDeg;   // v2.23.0: 양방향 도로 축 방위각
        CameraDto(String id, String kind, String name, double lat, double lng, Double bearingDeg) {
            this(id, kind, name, lat, lng, bearingDeg, null);
        }
        CameraDto(String id, String kind, String name, double lat, double lng, Double bearingDeg, Double axisDeg) {
            this.id = id; this.kind = kind; this.name = name; this.lat = lat; this.lng = lng; this.bearingDeg = bearingDeg; this.axisDeg = axisDeg;
        }
    }

    /** 앱(플러그인)에서 조립한 카메라 목록을 넣는다. */
    void loadCamerasFromList(List<CameraDto> list) {
        cameras.clear();
        if (list == null) return;
        for (CameraDto c : list) {
            if (c == null || !validLatLng(c.lat, c.lng)) continue;
            cameras.add(new Cam(c.id, c.kind, c.name, c.lat, c.lng, c.bearingDeg, c.axisDeg));
        }
    }

    /** SharedPreferences 에 저장한 쿨다운 JSON("{camId": at, ...}")을 반영한다 (웹앱 notifyRearFromWeb 포함). */
    void mergeAlertedFromJson(String json) {
        if (json == null || json.trim().isEmpty()) return;
        try {
            JSONObject o = new JSONObject(json);
            Iterator<String> it = o.keys();
            long now = System.currentTimeMillis();
            while (it.hasNext()) {
                String k = it.next();
                long at = o.optLong(k, 0L);
                if (k == null || k.isEmpty() || at <= 0) continue;
                if (now - at >= COOLDOWN_MS) continue;
                Long cur = alerted.get(k);
                if (cur == null || at > cur) alerted.put(k, at);
                Long w = webAlerted.get(k);
                if (w == null || at > w) webAlerted.put(k, at);
            }
        } catch (Exception ignored) {
        }
    }

    /** 현재 쿨다운 중인 카메라 기록을 JSON 문자열로 돌려준다 (prefs 저장용). */
    String alertedToJson(long now) {
        JSONObject o = new JSONObject();
        try {
            for (Map.Entry<String, Long> e : alerted.entrySet()) {
                if (now - e.getValue() < COOLDOWN_MS) o.put(e.getKey(), e.getValue());
            }
        } catch (JSONException ignored) {
        }
        return o.toString();
    }

    boolean isCoolingDown(String camId) {
        if (camId == null) return false;
        Long at = alerted.get(camId);
        if (at == null) return false;
        return System.currentTimeMillis() - at < COOLDOWN_MS;
    }

    /** 웹앱이 방금 알린 카메라 — 서비스는 같은 카메라를 곧바로 다시 울리지 않는다. */
    void noteWebAlert(String camId, long now) {
        if (camId == null || camId.isEmpty()) return;
        Long cur = alerted.get(camId);
        if (cur == null || now > cur) alerted.put(camId, now);
        webAlerted.put(camId, now);
    }

    boolean alertedFromWebSince(String camId, long sinceMs) {
        Long w = webAlerted.get(camId);
        return w != null && w >= sinceMs;
    }

    /** (재)시작 — 추적 상태를 비운다. 쿨다운은 유지한다. */
    void resetTracking() {
        prevFix = null; jumpStreak = 0; lastFix = null;
        anchorPos = null; lastDeg = null; lastAt = 0; pendingDeg = null; pendingAt = 0; stillSince = 0;
        headingDeg = null; headingSource = null;
        moveRef = null; moveHeadingDeg = null; moveHeadingAt = 0;
        travelRef = null; travelHeadingDeg = null; travelHeadingAt = 0;
        resetPos = null; resetHoldDone = false;
    }

    /* ───────────────────────── 상태 조회 ───────────────────────── */

    String headingSource() { return headingSource; }
    boolean isResetHold() { return !resetHoldDone; }

    /* ───────────────────────── 좌표 도우미 ───────────────────────── */

    static boolean validLatLng(double lat, double lng) {
        if (Double.isNaN(lat) || Double.isNaN(lng) || Double.isInfinite(lat) || Double.isInfinite(lng)) return false;
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
        return !(lat == 0 && lng == 0);
    }

    /** 두 좌표 사이 거리 (미터) — haversine. 잘못된 값이면 Infinity. */
    static double haversineM(double lat1, double lng1, double lat2, double lng2) {
        if (!validLatLng(lat1, lng1) || !validLatLng(lat2, lng2)) return Double.POSITIVE_INFINITY;
        double R = 6371000.0;
        double toRad = Math.PI / 180.0;
        double dLat = (lat2 - lat1) * toRad;
        double dLng = (lng2 - lng1) * toRad;
        double s1 = Math.sin(dLat / 2);
        double s2 = Math.sin(dLng / 2);
        double h = s1 * s1 + Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * s2 * s2;
        if (h > 1) h = 1;
        return 2 * R * Math.asin(Math.sqrt(h));
    }

    /** 두 좌표 사이 진행 방위각 (도, 0=북 · 90=동). 잘못된 값이면 null. */
    static Double computeBearing(double lat1, double lng1, double lat2, double lng2) {
        if (!validLatLng(lat1, lng1) || !validLatLng(lat2, lng2)) return null;
        double toRad = Math.PI / 180.0;
        double p1 = lat1 * toRad;
        double p2 = lat2 * toRad;
        double dl = (lng2 - lng1) * toRad;
        double y = Math.sin(dl) * Math.cos(p2);
        double x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
        if (y == 0 && x == 0) return null;
        double deg = Math.atan2(y, x) * 180.0 / Math.PI;
        return (deg + 360.0) % 360.0;
    }

    static Double normalizeHeading(Double v) {
        if (v == null) return null;
        double n = v;
        if (Double.isNaN(n) || Double.isInfinite(n)) return null;
        return ((n % 360.0) + 360.0) % 360.0;
    }

    static Double bearingDiff(Double a, Double b) {
        Double ha = normalizeHeading(a);
        Double hb = normalizeHeading(b);
        if (ha == null || hb == null) return null;
        double d = Math.abs(ha - hb);
        return d > 180 ? 360 - d : d;
    }

    /* ───────────────────────── 방향 판정 (extras.js 포팅) ───────────────────────── */

    private static boolean matchesHeading(Cam cam, Double headingDeg) {
        if (cam == null) return true;
        if (cam.isBidirectional()) return true;
        Double cb = normalizeHeading(cam.bearingDeg);
        if (cb == null) return false;
        Double rider = normalizeHeading(headingDeg);
        if (rider == null) return false;
        Double diff = bearingDiff(rider, cb);
        return diff != null && diff <= HEADING_MAX_DIFF_DEG;
    }

    /**
     * v2.21.0: 카메라 단속 방향 축에서 라이더가 카메라보다 얼마나 지난 쪽에 있는지(미터).
     * + = 카메라 단속 방향으로 이미 지난 곳(하류) · - = 카메라에 다가가는 쪽(상류). 잘못된 값이면 null.
     * extras.js rearAlongAxisM 과 같은 계산.
     */
    static Double alongAxisM(double lat, double lng, Cam cam) {
        if (cam == null) return null;
        Double cb = normalizeHeading(cam.bearingDeg);
        if (cb == null) return null;
        Double back = computeBearing(cam.lat, cam.lng, lat, lng);   // 카메라 → 라이더 방위
        double d = haversineM(cam.lat, cam.lng, lat, lng);
        if (back == null || Double.isNaN(d) || Double.isInfinite(d)) return null;
        Double diff = bearingDiff(back, cb);
        if (diff == null) return null;
        return d * Math.cos(Math.toRadians(diff));
    }

    /** FixA: 기하 게이트(≤60°) + v2.19.1 측방 거리(≤25m) 항상 적용 + v2.21.0 합류(뒤에서 진입) 차단 + 진행 방향 기준 앞쪽(≤95°) 검사. */
    private static boolean isAhead(double lat, double lng, Cam cam, Double headingDeg, double distanceM) {
        if (cam == null) return true;
        if (cam.isBidirectional()) return true;
        Double cb = normalizeHeading(cam.bearingDeg);
        if (cb == null) return false;
        if (Double.isNaN(distanceM) || Double.isInfinite(distanceM)) return true;
        Double toCam = computeBearing(lat, lng, cam.lat, cam.lng);
        if (toCam == null) return true;
        Double geomDiff = bearingDiff(toCam, cb);
        if (geomDiff == null) return true;
        if (geomDiff > GEOMETRY_MAX_DIFF_DEG) return false;
        // v2.19.1: 측방 거리(단속 도로 축에서 옆으로 벗어난 거리) — 25m 초과면 옆 골목·평행 골목 오탐으로 보고 차단
        double lateral = distanceM * Math.sin(Math.toRadians(geomDiff));
        if (lateral > LATERAL_MAX_M) return false;
        // v2.21.0: 합류(뒤에서 진입) 차단 게이트 — 단속 방향 축에서 라이더가 카메라를 이미 지난 쪽(alongAxis ≥ 0)이면
        //          교차로 옆길에서 단속 도로로 뒤에서 합류해 카메라를 지나지 않은 경우이므로 알리지 않는다
        Double alongAxis = alongAxisM(lat, lng, cam);
        if (alongAxis != null && alongAxis >= MERGE_BLOCK_DIST_M) return false;
        Double rider = normalizeHeading(headingDeg);
        if (rider == null) return true;
        Double diff = bearingDiff(toCam, rider);
        if (diff == null) return true;
        return diff <= AHEAD_MAX_DIFF_DEG;
    }

    /**
     * v2.23.0: 양방향 카메라가 단속하는 도로 축(axisDeg) 위에 라이더가 있는지 — extras.js rearCamBidirOnRoad 와 같은 계산.
     *  - axisDeg 없음 → true (기존처럼 반경만 · 안전 폴백)
     *  - 횡거리 lateral = d × sin(bearingDiffDeg(라이더→카메라, axisDeg)) > LATERAL_MAX_M(25m) → false
     *  - 앞·뒤 양쪽 허용 (alongAxis·합류 차단은 적용하지 않음)
     *  - 진행 방향(headingDeg·travelDeg)을 알면 도로 축 mod 180° 와의 최소 각도 ≤ BIDIR_HEADING_MAX_DIFF_DEG(60°) 여야 함 — 모르면(null) 횡거리만
     */
    static boolean bidirOnRoad(double lat, double lng, Cam cam, Double headingDeg, Double travelDeg) {
        if (cam == null || !cam.isBidirectional()) return true;
        Double ax = normalizeHeading(cam.axisDeg);
        if (ax == null) return true;
        double d = haversineM(lat, lng, cam.lat, cam.lng);
        if (Double.isNaN(d) || Double.isInfinite(d)) return true;
        Double toCam = computeBearing(lat, lng, cam.lat, cam.lng);
        if (toCam == null) return true;
        Double geomDiff = bearingDiff(toCam, ax);
        if (geomDiff == null) return true;
        double lateral = d * Math.sin(Math.toRadians(geomDiff));
        if (lateral > LATERAL_MAX_M) return false;
        Double rider = normalizeHeading(headingDeg);
        if (rider != null) {
            Double d1 = bearingDiff(rider, ax);
            Double d2 = bearingDiff(rider, ax + 180.0);
            double hAlign = Math.min(d1 == null ? 180.0 : d1, d2 == null ? 180.0 : d2);
            if (hAlign > BIDIR_HEADING_MAX_DIFF_DEG) return false;
        }
        Double travel = normalizeHeading(travelDeg);
        if (travel != null) {
            Double d1 = bearingDiff(travel, ax);
            Double d2 = bearingDiff(travel, ax + 180.0);
            double tAlign = Math.min(d1 == null ? 180.0 : d1, d2 == null ? 180.0 : d2);
            if (tAlign > BIDIR_HEADING_MAX_DIFF_DEG) return false;
        }
        return true;
    }

    private Cam findCamById(String id) {
        if (id == null) return null;
        for (Cam c : cameras) {
            if (c.id.equals(id)) return c;
        }
        return null;
    }

    private Nearest nearest(double lat, double lng, Double headingDeg, double radius, Set<String> exclude, Double travelDeg) {
        Nearest best = null;
        Double travel = normalizeHeading(travelDeg);
        for (Cam c : cameras) {
            if (exclude != null && exclude.contains(c.id)) continue;
            if (!matchesHeading(c, headingDeg)) continue;
            // FixB: 40m 실제 이동 방위 veto
            if (travel != null && !c.isBidirectional()) {
                Double cbTravel = normalizeHeading(c.bearingDeg);
                if (cbTravel != null) {
                    Double travelDiff = bearingDiff(travel, cbTravel);
                    if (travelDiff != null && travelDiff > TRAVEL_MAX_DIFF_DEG) continue;
                }
            }
            if (!validLatLng(c.lat, c.lng)) continue;
            double d = haversineM(lat, lng, c.lat, c.lng);
            if (Double.isInfinite(d) || Double.isNaN(d)) continue;
            // v2.23.0: 양방향 카메라도 단속 도로 축 위(횡거리 ≤ 25m · 진행 방향이 축 mod 180° 안)일 때만 후보로 남긴다. 단방향은 기존 isAhead 그대로
            if (radius > 0 && d <= radius) {
                if (c.isBidirectional()) {
                    if (!bidirOnRoad(lat, lng, c, headingDeg, travel)) continue;
                } else if (!isAhead(lat, lng, c, headingDeg, d)) continue;
            }
            if (best == null || d < best.distance) best = new Nearest(c, d);
        }
        return best;
    }

    private void applyMemory(long now, boolean stopped) {
        if (stopped) {
            headingDeg = null;
            headingSource = null;
            lastDeg = null;
            lastAt = 0;
            pendingDeg = null;
            pendingAt = 0;
            return;
        }
        if (lastDeg != null && now - lastAt <= HEADING_MEMORY_MS) {
            headingDeg = lastDeg;
            headingSource = "memory";
            return;
        }
        headingDeg = null;
        headingSource = null;
    }

    private void acceptHeading(Double cand, String source, Pos nextAnchor, long now) {
        headingDeg = cand;
        headingSource = source;
        lastDeg = cand;
        lastAt = now;
        if (nextAnchor != null) anchorPos = nextAnchor;
        pendingDeg = null;
        pendingAt = 0;
        stillSince = 0;
    }

    /** extras.js trackRiderHeading 의 충실한 포팅. */
    private void trackHeading(Fix fix, boolean repeatFix) {
        long now = fix.timeMs > 0 ? fix.timeMs : System.currentTimeMillis();
        boolean hasFix = validLatLng(fix.lat, fix.lng);
        if (anchorPos != null && !validLatLng(anchorPos.lat, anchorPos.lng)) anchorPos = null;

        boolean accKnown = fix.accuracy > 0;
        double acc = accKnown ? fix.accuracy : 0;
        boolean accBad = accKnown && acc > HEADING_MAX_ACCURACY_M;
        Double speedNum = repeatFix ? null : fix.speed;
        double movedM = (hasFix && anchorPos != null) ? haversineM(anchorPos.lat, anchorPos.lng, fix.lat, fix.lng) : 0;

        boolean stationary = false;
        if (repeatFix) {
            stationary = true;
        } else if (!accBad) {
            if (speedNum != null) stationary = speedNum < STATIONARY_SPEED_MPS;
            else if (hasFix && anchorPos != null) stationary = movedM < 1;
        }
        if (stationary) {
            if (stillSince == 0) {
                stillSince = now;
                if (hasFix && anchorPos != null && movedM < 1 && anchorPos.at > 0 && now - anchorPos.at >= STATIONARY_RESET_MS) {
                    stillSince = anchorPos.at;
                }
            }
        } else {
            stillSince = 0;
        }
        boolean stopped = stillSince > 0 && now - stillSince >= STATIONARY_RESET_MS;

        if (!hasFix || accBad || repeatFix) {
            applyMemory(now, stopped);
            return;
        }

        Double cand = null;
        boolean candImmediate = false;
        String candSource = null;
        Pos candAnchorNext = null;

        // 1) GPS heading 우선 (유한 숫자 + 속도 ≥ 1.5m/s)
        if (fix.heading != null) {
            Double h = normalizeHeading(fix.heading);
            if (h != null && speedNum != null && speedNum >= HEADING_MIN_SPEED) {
                cand = h;
                candImmediate = anchorPos != null && movedM >= HEADING_MIN_MOVE_M;
                candSource = "gps";
                candAnchorNext = new Pos(fix.lat, fix.lng, now);
            }
        }
        // 2) 기준점(anchor)에서 25m 이상(정확도 나쁠수록 더 멀리) 이동했으면 두 점 방위각
        double anchorMoveNeed = Math.max(HEADING_MIN_MOVE_M, accKnown ? acc * 4.0 : 0.0);
        if (cand == null) {
            if (anchorPos == null) {
                anchorPos = new Pos(fix.lat, fix.lng, now);
                applyMemory(now, stopped);
                return;
            } else if (movedM >= anchorMoveNeed) {
                Double b = computeBearing(anchorPos.lat, anchorPos.lng, fix.lat, fix.lng);
                if (b != null) {
                    cand = b;
                    candImmediate = movedM >= Math.max(HEADING_MIN_MOVE_M, accKnown ? acc * 8.0 : 0.0);
                    candSource = "anchor";
                    candAnchorNext = new Pos(fix.lat, fix.lng, now);
                }
            }
        }
        if (cand == null) {
            applyMemory(now, stopped);
            return;
        }

        // 후보 수용 — 직전 확정값과 45° 이상 다르면 2틱 연속 일치(허용 30°)해야 교체
        if (lastDeg == null || candImmediate) {
            acceptHeading(cand, candSource, candAnchorNext != null ? candAnchorNext : anchorPos, now);
            return;
        }
        Double diffLast = bearingDiff(cand, lastDeg);
        if (diffLast == null || diffLast < HEADING_REPLACE_DIFF_DEG) {
            acceptHeading(cand, candSource, candAnchorNext != null ? candAnchorNext : anchorPos, now);
            return;
        }
        if (pendingDeg != null && now - pendingAt <= HEADING_CONFIRM_WINDOW_MS) {
            Double diffPend = bearingDiff(cand, pendingDeg);
            if (diffPend != null && diffPend <= HEADING_CONFIRM_TOL_DEG) {
                acceptHeading(cand, candSource, candAnchorNext != null ? candAnchorNext : anchorPos, now);
                return;
            }
        }
        pendingDeg = cand;
        pendingAt = now;
        stillSince = 0;
        if (lastDeg != null && now - lastAt <= HEADING_MEMORY_MS) {
            headingDeg = lastDeg;
            headingSource = "memory";
            return;
        }
        headingDeg = null;
        headingSource = null;
    }

    /* ───────────────────────── GPS 튐 필터 (extras.js createGpsFilter 포팅) ───────────────────────── */

    private Fix acceptFix(Fix fix) {
        if (fix == null || !validLatLng(fix.lat, fix.lng)) return null;
        double acc = fix.accuracy;
        if (acc > GPS_ACCURACY_MAX_M) return null;
        long at = fix.timeMs > 0 ? fix.timeMs : System.currentTimeMillis();
        if (prevFix != null) {
            long dtMs = at - prevFix.at;
            if (dtMs >= GPS_JUMP_MIN_WINDOW_MS) {
                double dist = haversineM(prevFix.lat, prevFix.lng, fix.lat, fix.lng);
                double dtSec = Math.max(dtMs / 1000.0, 0.5);
                double speed = dist / dtSec;
                if (!Double.isInfinite(dist) && dist >= GPS_JUMP_MIN_DIST_M && speed > GPS_MAX_SPEED_MPS) {
                    jumpStreak++;
                    if (jumpStreak >= GPS_REJECT_STREAK_REBASE && acc <= GPS_ACCURACY_MAX_M) {
                        prevFix = new Pos(fix.lat, fix.lng, at);
                        jumpStreak = 0;
                        return fix;
                    }
                    return null;
                }
            }
        }
        jumpStreak = 0;
        prevFix = new Pos(fix.lat, fix.lng, at);
        return fix;
    }

    /* ───────────────────────── 평가 (extras.js processRearPosition 포팅) ───────────────────────── */

    /**
     * 현재 좌표로 알림을 울릴지 판단한다. 알림이면 Alert(cam, distance) 반환, 아니면 null.
     *  - exhausted cooldown 정리(180초 경과 · 500m 이상 벗어남)
     *  - FixB travelDeg veto · FixC singleHold (단방향 보류) · 쿨다운 카메라는 후보에서 제외
     */
    Alert evaluate(double lat, double lng, Double headingDegIn, Double moveHeadingDeg, String headingSourceIn,
                   Double travelDegIn, boolean singleHold, double radiusM, long now) {
        Double hDeg = normalizeHeading(headingDegIn);
        Double moveDeg = normalizeHeading(moveHeadingDeg);
        if (moveDeg != null && hDeg != null && "gps".equals(headingSourceIn)) {
            Double hdiff = bearingDiff(hDeg, moveDeg);
            if (hdiff != null && hdiff > HEADING_CONFIRM_TOL_DEG) hDeg = moveDeg;
        }
        Double alertHeading = singleHold ? null : hDeg;
        double r = (radiusM > 0) ? radiusM : DEFAULT_RADIUS_M;

        // 쿨다운 정리
        Iterator<Map.Entry<String, Long>> it = alerted.entrySet().iterator();
        while (it.hasNext()) {
            Map.Entry<String, Long> e = it.next();
            long at = e.getValue() == null ? 0L : e.getValue();
            if (now - at >= COOLDOWN_MS) { it.remove(); continue; }
            Cam pos = findCamById(e.getKey());
            if (pos != null) {
                double dPrev = haversineM(lat, lng, pos.lat, pos.lng);
                if (dPrev > RESET_DISTANCE_M) { it.remove(); continue; }
            }
        }

        Double travel = normalizeHeading(travelDegIn);
        Set<String> cooling = new HashSet<>(alerted.keySet());
        Nearest ready = nearest(lat, lng, alertHeading, r, cooling, travel);
        if (ready != null && ready.distance <= r) {
            alerted.put(ready.cam.id, now);
            return new Alert(ready.cam, ready.distance);
        }
        return null;
    }

    /**
     * Location 하나를 처리한다 (extras.js onRearGeoPosition 포팅).
     * 알림이면 Alert 반환. 같은 좌표 반복(fix)이면 null.
     */
    Alert onFix(Fix rawFix, double radiusM) {
        if (rawFix == null) return null;
        long now = rawFix.timeMs > 0 ? rawFix.timeMs : System.currentTimeMillis();
        Fix fix = rawFix.timeMs > 0 ? rawFix : new Fix(rawFix.lat, rawFix.lng, rawFix.accuracy, rawFix.heading, rawFix.speed, now);
        Fix accepted = acceptFix(fix);
        lastAcceptedFix = accepted;   // v2.20.0: 필터를 통과한 좌표만 백그라운드 동선에 쓴다
        if (accepted == null) return null;

        boolean samePos = lastFix != null && lastFix.lat == accepted.lat && lastFix.lng == accepted.lng;
        boolean repeatFix = samePos;
        if (!repeatFix) lastFix = new Pos(accepted.lat, accepted.lng, now);

        trackHeading(accepted, repeatFix);
        if (repeatFix) return null;   // 같은 좌표 반복 — 알림 재평가 안 함

        // FixC: (재)시작·리셋 뒤 12m 이상 이동 전에는 단방향 알림 보류
        if (resetPos == null) resetPos = new Pos(accepted.lat, accepted.lng, now);
        if (!resetHoldDone && haversineM(resetPos.lat, resetPos.lng, accepted.lat, accepted.lng) >= RESET_HOLD_DIST_M) {
            resetHoldDone = true;
        }
        boolean singleHold = !resetHoldDone;

        // 이동 방위 (20m 기준 · 15초 유효 · 순간이동 제외) — stale GPS heading 보정용
        if (moveRef == null) moveRef = new Pos(accepted.lat, accepted.lng, now);
        else {
            double mvDist = haversineM(moveRef.lat, moveRef.lng, accepted.lat, accepted.lng);
            if (mvDist >= MOVE_HEADING_MIN_M) {
                double mvDt = (now - moveRef.at) / 1000.0;
                if (!(mvDt > 0) || mvDist / mvDt > 45.0) {
                    moveHeadingDeg = null;
                    moveHeadingAt = 0;
                } else {
                    moveHeadingDeg = computeBearing(moveRef.lat, moveRef.lng, accepted.lat, accepted.lng);
                    moveHeadingAt = now;
                }
                moveRef = new Pos(accepted.lat, accepted.lng, now);
            }
        }
        Double moveOut = (moveHeadingDeg != null && now - moveHeadingAt <= 15000L) ? moveHeadingDeg : null;

        // FixB: 40m 실제 이동 방위 (20초 유효 · 35m/s 이하만 채택)
        if (travelRef == null) travelRef = new Pos(accepted.lat, accepted.lng, now);
        else {
            double trDist = haversineM(travelRef.lat, travelRef.lng, accepted.lat, accepted.lng);
            if (trDist >= TRAVEL_MIN_M) {
                double trDt = (now - travelRef.at) / 1000.0;
                if (trDt > 0 && trDist / trDt <= TRAVEL_MAX_SPEED_MPS) {
                    travelHeadingDeg = computeBearing(travelRef.lat, travelRef.lng, accepted.lat, accepted.lng);
                    travelHeadingAt = now;
                }
                travelRef = new Pos(accepted.lat, accepted.lng, now);
            }
        }
        Double travelOut = (travelHeadingDeg != null && now - travelHeadingAt <= TRAVEL_MEMORY_MS) ? travelHeadingDeg : null;

        return evaluate(accepted.lat, accepted.lng, headingDeg, moveOut, headingSource, travelOut, singleHold, radiusM, now);
    }
}
