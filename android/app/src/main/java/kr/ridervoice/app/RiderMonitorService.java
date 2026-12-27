package kr.ridervoice.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.KeyguardManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;

/**
 * v2.18.0 라이더 보이스 — 전경 서비스(Foreground Service) 감시.
 *  (Firebase·Google Play Services 없이 순수 Android SDK 만으로 동작)
 *
 *  ⓪ v2.19.0 🙋 동네 심부름 백그라운드 폴링 — 같은 10초 루프에서 list_errand_requests RPC({"p_limit":5})를
 *     가볍게 함께 조회(실패해도 긴급 폴링에 영향 0) · 같은 지역 open 새 심부름이면 rider_errand 채널
 *     IMPORTANCE_HIGH 헤드업 알림 + 진동 + 네이티브 TTS("새 심부름 요청이 왔어요! ○○, 수고비 ○원."
 *     · vehicle_type=car 이면 "차량 필요한 심부름이 왔어요!") · seen_errand_ids 중복 0 ·
 *     앱이 보이면 WebView JS 가 알리고 markErrandSeen 으로 공유한다.
 *  ① 긴급 단속 알림 백그라운드 폴링 — Supabase community_posts(urgent=true)를 10초마다 HttpURLConnection 으로 조회,
 *     30분 만료·같은 지역(scope) 필터·확인한 id(SharedPreferences) 기억으로 중복 울림 0건.
 *     새 긴급 글이면 헤드업 알림(rider_urgent 채널) + 진동 + 네이티브 TTS 낭독.
 *  ② 후면 단속카메라 감시 — LocationManager(GPS + 네트워크 폴백)로 위치를 받아 RearCameraMonitor(v2.17.29 규칙 포팅)
 *     로 판정. 접근하면 헤드업 알림(rider_rear 채널) + 진동 + TTS "후면 카메라 단속 중입니다. 안전 운전하세요."(0.9배).
 *  ③ 상시 알림 "라이더 보이스 감시 중" + "중지" 액션 버튼.
 *
 *  ▸ 이중 울림 방지 (v2.19.1 개정):
 *     · 후면 단속카메라 안내의 단일 화자(話者)는 이 서비스다 — 앱이 화면 앞에 있을 때(appForeground=true)에도
 *       후면 카메라는 서비스가 알림·진동·TTS 를 낸다. 웹(WebView JS)은 배달 중 감시가 켜져 있고 후면 카메라 알림이
 *       켜져 있으면 웹 TTS·띵동·진동 대신 화면 띠만 표시한다(그래서 두 음성이 겹치지 않는다).
 *       JS 가 직접 알리는 경우(웹 브라우저 · 감시 꺼짐)에는 notifyRearFromWeb → prefs 쿨다운을 공유해
 *       다음에 서비스가 이어받아도 3분 안에 같은 카메라를 다시 울리지 않는다.
 *     · 긴급·동네 심부름은 앱이 화면 앞에 있으면(appForeground=true) WebView JS 가 알린다.
 *       JS 가 읽은 긴급 글 id 는 markUrgentSeen → seen_urgent_ids 에 들어가 서비스가 다시 울리지 않는다.
 *       단 v2.25.9: PIN 잠금 화면(#splash) 위에서는 서비스가 TTS 로 직접 읽고(WebView JS 는 중복 낭독 생략 · 빨간 긴급 바만),
 *       화면 꺼짐·잠금 상태에서도 TTS 가 끊기지 않게 긴급 낭독 동안만 PARTIAL_WAKE_LOCK(rider_voice:urgent_tts · 최대 20초).
 *  ▸ v2.25.9 🚨 긴급 알림은 사장님 멘트만 — urgentSpeechText·알림 본문·오버레이·제목('🚨 라이더 보이스')에서
 *     자동 앞/뒤 문구(긴급 알림·긴급 단속 알림·에서 단속 중입니다·지금 확인하세요)·지역 줄·'춘천 · ' 접두 전부 제거.
 *     TTS 는 USAGE_ALARM + CONTENT_TYPE_SPEECH(미디어 볼륨 0 이어도 들리게) · 끊긴 엔진은 1회 재초기화(쿨다운 30초) 후 pendingTts 재시도.
 *  ▸ v2.25.8 🙋 동네 심부름 상단 팝업: fireErrandAlert → showErrandOverlay(긴급 팝업과 같은 공용 슬롯 · 12초) —
 *     긴급보다 조금 크게(글씨 1~2단계·패딩 조금) 한 상자에 [배지·수고비] · 출발 → 도착(최대 2줄) · 📝 할 일(최대 2줄) 이
 *     스크롤·마퀴 없이 다 보인다. 색은 파랑(#1D4ED8)/차량 주황(#C2410C)으로 긴급 빨강(#C81E1E)과 구분.
 *     탭 → 앱 열기 + EXTRA_OPEN_ERRAND(심부름 id) → 서버 → 앱 “그 심부름 상세 화면” 직행 · × → 즉시 내리기.
 *  ▸ v2.19.1 🔕 알림 받기/끄기(alertsEnabled=false): 긴급·심부름은 알림·진동·TTS 없이 본 것만 기록한다
 *     (후면 카메라 알림은 홈 카드 #rearToggleBtn 의 별도 토글로 독립 동작).
 *  ▸ v2.25.12 🚨 앱을 안 열어도(뒤로 가기·홈·화면 꺼짐) 긴급 팝업이 반드시 뜨게:
 *     · 알림 제목·채널 이름·상단 오버레이 배지 = '긴급 알림' 하나로 고정 (지역·'단속 알림'·'라이더 보이스' 없음)
 *     · 화면 꺼짐 동안 PARTIAL_WAKE_LOCK(rider_voice:monitor_poll) 으로 10초 폴링 유지 + AlarmManager(setAndAllowWhileIdle) 백업 깨우기
 *     · onTaskRemoved(최근 앱 목록에서 지움) → 즉시 재시작 + 알람 백업 · BOOT_COMPLETED/MY_PACKAGE_REPLACED 리시버로 자동 복구
 *     · WebView 하트비트(web_front_at)가 살아 있을 때만 WebView JS 에 맡긴다 — 백그라운드 WebView 가 markUrgentSeen 으로 가로채지 못하게
 *     · 마지막 폴링 결과 코드(last_urgent_result)를 prefs 에 남겨 실기기 진단 가능
 *  ▸ v2.25.13 🔇 보낸 폰 자기 긴급 알림 재울림 차단 — 웹앱이 긴급 글을 올린 뒤 RiderNative.markOwnUrgentPost(id) 로 남긴
 *     own_urgent_ids(10분 · 최신 10건)를 pollUrgentOnce 가 만나면 알림·진동·TTS·오버레이 없이 조용히 seen 만 기록한다
 *     (last_urgent_result = own_post). 다른 폰의 글은 그대로 알린다.
 */
public class RiderMonitorService extends Service {

    public static final String ACTION_START = "kr.ridervoice.app.action.START_MONITOR";
    public static final String ACTION_STOP = "kr.ridervoice.app.action.STOP_MONITOR";
    public static final String ACTION_RELOAD = "kr.ridervoice.app.action.RELOAD_MONITOR";

    public static final String PREFS = "rider_monitor_prefs";
    public static final String KEY_SUPA_URL = "supa_url";
    public static final String KEY_SUPA_KEY = "supa_key";
    public static final String KEY_REAR_ENABLED = "rear_enabled";
    public static final String KEY_URGENT_ENABLED = "urgent_enabled";
    public static final String KEY_ALERTS_ENABLED = "alerts_enabled";   // v2.19.1: 🔔 알림 받기/끄기 마스터 (긴급·심부름 알림만 · 후면 카메라 알림은 별도)
    public static final String KEY_REGION = "region";
    public static final String KEY_RADIUS_M = "radius_m";
    public static final String KEY_RUNNING = "running";
    public static final String KEY_SEEN_URGENT_IDS = "seen_urgent_ids";
    public static final String KEY_SEEN_ERRAND_IDS = "seen_errand_ids";   // v2.19.0 🙋 동네 심부름 — 이미 알린 심부름 id
    public static final String KEY_LAST_ERRAND_CHECK_AT = "last_errand_check_at";
    public static final String KEY_LAST_ERRAND_ALERT_ID = "last_errand_alert_id";
    public static final String KEY_LAST_ERRAND_ALERT_AT = "last_errand_alert_at";
    public static final String KEY_REAR_ALERTED = "rear_alerted_json";
    public static final String KEY_LAST_URGENT_CHECK_AT = "last_urgent_check_at";
    public static final String KEY_LAST_URGENT_ALERT_ID = "last_urgent_alert_id";
    public static final String KEY_LAST_URGENT_ALERT_AT = "last_urgent_alert_at";
    public static final String KEY_LAST_REAR_ALERT_ID = "last_rear_alert_id";
    public static final String KEY_LAST_REAR_ALERT_AT = "last_rear_alert_at";
    public static final String KEY_START_FAILED_REASON = "start_failed_reason";
    // v2.25.0: WebView 가 지금 PIN 잠금 화면(#splash)을 보여 주고 있는지 — app.js setAppCovered → RiderNative.setSplashVisible 이 쓴다
    public static final String KEY_SPLASH_VISIBLE = "splash_visible";
    // v2.25.9: 서비스 TTS 진단 — 마지막 긴급 낭독 상태(ok / queued / reinit / err) · 마지막 시각 (UI 스위치 없음 · 진단용)
    public static final String KEY_LAST_URGENT_TTS_STATE = "last_urgent_tts_state";
    public static final String KEY_LAST_URGENT_TTS_STATE_AT = "last_urgent_tts_state_at";
    // v2.25.12: 사용자가 [중지]로 직접 끈 경우(자동 시작·부팅 복구 금지) · 폴링 진단 · 서비스 시작 시각 · WebView 앞 하트비트
    public static final String KEY_MONITOR_USER_STOPPED = "monitor_user_stopped";
    public static final String KEY_LAST_URGENT_RESULT = "last_urgent_result";
    public static final String KEY_LAST_URGENT_RESULT_AT = "last_urgent_result_at";
    public static final String KEY_LAST_URGENT_POLL_DONE_AT = "last_urgent_poll_done_at";
    public static final String KEY_SERVICE_STARTED_AT = "service_started_at";
    public static final String KEY_URGENT_POLL_COUNT = "urgent_poll_count";
    public static final String KEY_WEB_FRONT_AT = "web_front_at";
    static final long WEB_FRONT_FRESH_MS = 15000L;
    // v2.25.13: 🔇 보낸 폰 자기 긴급 알림 재울림 차단 — 내가 올린 긴급 글 [{id, at}] (RiderNative.markOwnUrgentPost 가 쓴다)
    //   폴링 때 이 id 들을 만나면 알림·진동·TTS·오버레이 없이 조용히 seen 만 기록한다 (10분 · 최신 10건)
    public static final String KEY_OWN_URGENT_IDS = "own_urgent_ids";
    static final long OWN_URGENT_TTL_MS = 10L * 60L * 1000L;
    static final int OWN_URGENT_MAX = 10;
    // v2.20.0 🗺️ 오늘 동선 — 화면이 꺼져 있어도 GPS 를 가볍게 누적 저장(JSON 배열 [[lat,lng,t],...])
    public static final String KEY_TRACK_POINTS = "track_points_json";
    public static final String KEY_TRACK_DAY = "track_day";
    // v2.25.4 🗺️ 오늘 동선 0m 진단 — 마지막 실제 좌표 수신 시각·정확도 · 마지막으로 동선 점을 넣은 시각
    public static final String KEY_LAST_LOCATION_AT = "last_location_at";
    public static final String KEY_LAST_LOCATION_ACC = "last_location_acc";
    public static final String KEY_LAST_TRACK_SAVED_AT = "last_track_saved_at";
    static final double TRACK_MIN_MOVE_M = 15.0;      // 최소 15m 이동 또는
    static final long TRACK_INTERVAL_MS = 30000L;     // 30초 간격
    static final int TRACK_MAX_POINTS = 1500;         // 당일 상한
    private static final Object TRACK_LOCK = new Object();

    static final String CHANNEL_MONITOR = "rider_monitor";
    static final String CHANNEL_URGENT = "rider_urgent";
    // v2.25.0: 긴급 알림 전용 새 채널 — 삼성 One UI 등에서 예전 채널(rider_urgent)이 '팝업 끔/조용함'으로 굳어
    //   헤드업 팝업이 안 뜨던 경우를 피한다(채널 중요도·팝업 설정은 앱이 만든 뒤 바꿀 수 없어 새 ID 로 새로 만든다).
    //   구 채널 rider_urgent 는 지우지 않고 그대로 둔다.
    static final String CHANNEL_URGENT_V2 = "rider_urgent_v2";
    static final String CHANNEL_REAR = "rider_rear";
    static final String CHANNEL_ERRAND = "rider_errand";   // v2.19.0 🙋 동네 심부름 알림
    private static final int NOTIF_ID_MONITOR = 4101;
    private static final int NOTIF_ID_URGENT = 4102;
    private static final int NOTIF_ID_REAR = 4103;
    private static final int NOTIF_ID_ERRAND = 4104;
    private static final int SEEN_ERRAND_MAX = 40;
    private static final long URGENT_POLL_INTERVAL_MS = 10000L;
    private static final long URGENT_TTL_MS = 30L * 60L * 1000L;
    private static final long CONFIG_TICK_MS = 2000L;
    private static final int SEEN_URGENT_MAX = 40;
    // v2.25.2: 맨 위 상단 빨간 긴급 오버레이 팝업 — 정확히 10초 뒤 자동 제거
    private static final long OVERLAY_SHOW_MS = 10_000L;
    // v2.25.8: 🙋 동네 심부름 맨 위 상단 팝업 — 긴급(10초)보다 조금 길게 12초 (탭해서 자세히 볼 시간)
    private static final long ERRAND_OVERLAY_SHOW_MS = 12_000L;
    // v2.25.8: 상단 심부름 팝업을 탭하면 이 extra 로 심부름 id 를 넘겨 앱이 그 심부름 상세 화면을 바로 연다
    public static final String EXTRA_OPEN_ERRAND = "rv_open_errand";

    /* ── 앱 화면(Activity)이 지금 보이는지 — MainActivity 가 갱신 ── */
    private static volatile boolean appForeground = false;

    public static void setAppForeground(boolean fg) {
        appForeground = fg;
    }

    public static boolean isAppForeground() {
        return appForeground;
    }

    private SharedPreferences prefs;
    private HandlerThread workerThread;
    private Handler worker;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    private LocationManager locationManager;
    private LocationListener locationListener;
    // v2.25.4: 실제 위치 추적이 살아 있는지(플러그인이 진단으로 읽는다). static — 같은 프로세스의 RiderNativePlugin 이 읽는다.
    private static volatile boolean locationRegistered = false;

    // v2.25.4: 실제 서비스 생존 여부 — 영구 저장 KEY_RUNNING 은 절전·OS 강제 종료 때 onDestroy 가 안 돌면 거짓 "켜짐"으로 남는다.
    public static volatile boolean serviceRunning = false;

    public static boolean isServiceRunning() { return serviceRunning; }

    public static boolean isLocationRegistered() { return locationRegistered; }

    private RearCameraMonitor rearMonitor;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean ttsFailed = false;
    private final List<String[]> pendingTts = new ArrayList<>();   // {id, text, rate, priority}
    private String ttsBusyId = null;
    private String ttsBusyPriority = null;
    private long ttsBusySince = 0;
    private Object ttsFocusToken = null;
    private int ttsSeq = 0;
    // v2.25.9: 화면 꺼짐·잠금 상태에서 TTS 가 잘리지 않게 긴급 낭독 동안만 잠그는 PARTIAL_WAKE_LOCK (최대 20초 · 완료/오류/중지 시 해제)
    private static final long URGENT_TTS_WAKE_MS = 20_000L;
    private static final String URGENT_TTS_WAKE_TAG = "rider_voice:urgent_tts";
    private PowerManager.WakeLock ttsWakeLock = null;
    // v2.25.9: 삼성 절전 등으로 끊긴 TTS 엔진 1회 재초기화 — 무한 루프 방지 쿨다운(30초)과 연속 재시도 상한
    private static final long TTS_REINIT_COOLDOWN_MS = 30_000L;
    private static final int TTS_REINIT_MAX_STREAK = 3;
    private long lastTtsReinitAt = 0L;
    private int ttsReinitStreak = 0;
    private static final int PENDING_TTS_MAX = 8;

    // v2.25.12: 화면 꺼짐 동안 10초 폴링(Handler.postDelayed)이 잠들지 않게 잡아 두는 PARTIAL_WAKE_LOCK — 화면 켜짐/서비스 종료 시 즉시 해제
    private static final String POLL_WAKE_TAG = "rider_voice:monitor_poll";
    private static final long POLL_WAKE_MAX_MS = 12L * 60L * 60L * 1000L;
    private PowerManager.WakeLock pollWakeLock = null;
    private BroadcastReceiver screenReceiver = null;
    // v2.25.12: 살아 있는 서비스 인스턴스 — AlarmManager 백업 깨우기(pokeUrgentPoll) 가 직접 부른다
    private static volatile RiderMonitorService sInstance = null;

    // v2.25.2: 맨 위 상단 10초 빨간 오버레이 뷰(WindowManager addView) + 자동 제거 예약
    // v2.25.8: 긴급·심부름 상단 팝업 공용 슬롯 — 한 자리에 한 번에 하나만(새 팝업이 오면 hideUrgentOverlay 로 먼저 내림)
    private View urgentOverlayView;
    private Runnable urgentOverlayDismiss;

    private volatile boolean running = false;
    private boolean urgentPollScheduled = false;
    private boolean configTickScheduled = false;
    private String lastNotifText = "";

    /* ───────────────────────── 생명주기 ───────────────────────── */

    @Override
    public void onCreate() {
        super.onCreate();
        sInstance = this;
        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        createNotificationChannels();
        workerThread = new HandlerThread("RiderMonitorWorker");
        workerThread.start();
        worker = new Handler(workerThread.getLooper());
        initTts();
        worker.post(this::loadRearMonitor);
        // v2.25.12: 화면이 꺼지면 10초 폴링이 잠들지 않게 PARTIAL_WAKE_LOCK 을 잡고, 켜지면 바로 푼다
        try {
            screenReceiver = new BroadcastReceiver() {
                @Override
                public void onReceive(Context context, Intent intent) {
                    String a = intent != null ? intent.getAction() : null;
                    if (Intent.ACTION_SCREEN_OFF.equals(a)) {
                        if (running) acquirePollWakeLock();
                    } else if (Intent.ACTION_SCREEN_ON.equals(a)) {
                        releasePollWakeLock();
                    }
                }
            };
            IntentFilter sf = new IntentFilter();
            sf.addAction(Intent.ACTION_SCREEN_ON);
            sf.addAction(Intent.ACTION_SCREEN_OFF);
            registerReceiver(screenReceiver, sf);
        } catch (Throwable ignored) {
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : null;
        if (ACTION_STOP.equals(action)) {
            // v2.25.12: 사용자가 직접 끈 것이다 — 부팅·자동 시작 때 다시 켜지 않는다
            try {
                prefs.edit().putBoolean(KEY_MONITOR_USER_STOPPED, true).apply();
            } catch (Exception ignored) {
            }
            stopSelfClean();
            return START_NOT_STICKY;
        }
        if (!hasLocationPermission()) {
            prefs.edit().putBoolean(KEY_RUNNING, false).putString(KEY_START_FAILED_REASON, "permission_location").apply();
            stopSelfClean();
            return START_NOT_STICKY;
        }
        boolean fgOk;
        try {
            fgOk = startForegroundCompat();
        } catch (Exception e) {
            fgOk = false;
        }
        if (!fgOk) {
            prefs.edit().putBoolean(KEY_RUNNING, false).putString(KEY_START_FAILED_REASON, "foreground_failed").apply();
            stopSelfClean();
            return START_NOT_STICKY;
        }
        boolean wasRunning = running;
        running = true;
        serviceRunning = true;
        android.content.SharedPreferences.Editor ed = prefs.edit()
                .putBoolean(KEY_RUNNING, true)
                .remove(KEY_START_FAILED_REASON);
        if (!wasRunning) ed.putLong(KEY_SERVICE_STARTED_AT, System.currentTimeMillis());
        if (ACTION_START.equals(action)) ed.putBoolean(KEY_MONITOR_USER_STOPPED, false);   // v2.25.12: 다시 켜면 자동 복구 허용
        ed.apply();
        if (ACTION_RELOAD.equals(action)) reloadConfig();
        else applyConfig();
        scheduleUrgentPoll(lastUrgentPollStart() == 0 ? 800L : URGENT_POLL_INTERVAL_MS);
        scheduleConfigTick();
        // v2.25.12: 화면이 꺼져 있으면 10초 폴링이 잠들지 않게 지금 잠그고, 알람 깨우기를 10초 뒤로 예약
        if (!isScreenInteractive()) acquirePollWakeLock();
        schedulePollAlarm(URGENT_POLL_INTERVAL_MS);
        return START_STICKY;
    }

    /**
     * v2.25.12: 최근 앱 목록에서 지워져도(삼성 One UI 등은 서비스를 통째로 내린다) 감시를 이어 간다.
     *  · 곧바로 startForegroundService 재시작 시도(허용되는 기기) + 1.5초 뒤 AlarmManager 재시작 알람 백업
     */
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        try {
            if (running && prefs != null && prefs.getBoolean(KEY_URGENT_ENABLED, true)
                    && !prefs.getBoolean(KEY_MONITOR_USER_STOPPED, false)) {
                setUrgentResult("task_removed_restart");
                try {
                    Intent svc = new Intent(getApplicationContext(), RiderMonitorService.class).setAction(ACTION_START);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) ContextCompat.startForegroundService(getApplicationContext(), svc);
                    else getApplicationContext().startService(svc);
                } catch (Throwable ignored) {
                }
                scheduleRestartAlarm(1500L);
            }
        } catch (Throwable ignored) {
        }
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        running = false;
        serviceRunning = false;
        if (sInstance == this) sInstance = null;
        stopLocationUpdates();
        urgentPollScheduled = false;
        configTickScheduled = false;
        hideUrgentOverlay();   // v2.25.2: 서비스가 내려가면 맨 위 상단 긴급·심부름 오버레이도 반드시 내린다(메모리 누수 방지)
        mainHandler.removeCallbacksAndMessages(null);
        releasePollWakeLock();
        cancelPollAlarm();
        try {
            if (screenReceiver != null) unregisterReceiver(screenReceiver);
        } catch (Throwable ignored) {
        }
        screenReceiver = null;
        try {
            if (workerThread != null) workerThread.quitSafely();
        } catch (Exception ignored) {
        }
        try {
            if (tts != null) {
                tts.stop();
                tts.shutdown();
            }
        } catch (Exception ignored) {
        }
        try {
            if (ttsWakeLock != null && ttsWakeLock.isHeld()) ttsWakeLock.release();
        } catch (Throwable ignored) {
        }
        ttsWakeLock = null;
        RiderAudioFocus.release(this, ttsFocusToken);
        ttsFocusToken = null;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void stopSelfClean() {
        running = false;
        serviceRunning = false;
        try {
            prefs.edit().putBoolean(KEY_RUNNING, false).apply();
        } catch (Exception ignored) {
        }
        stopLocationUpdates();
        releasePollWakeLock();
        cancelPollAlarm();
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) stopForeground(STOP_FOREGROUND_REMOVE);
            else stopForeground(true);
        } catch (Exception ignored) {
        }
        try {
            if (tts != null) tts.stop();
        } catch (Exception ignored) {
        }
        stopSelf();
    }

    /* ───────────────────────── v2.25.12 화면 꺼짐 폴링 유지 · 알람 백업 · 진단 ───────────────────────── */

    private boolean isScreenInteractive() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            return pm == null || pm.isInteractive();
        } catch (Throwable t) {
            return true;
        }
    }

    /** 화면 꺼짐 동안 10초 폴링(Handler.postDelayed)이 잠들지 않게 CPU 를 부분 잠금 — 화면 켜짐/종료/중지 시 해제 */
    private void acquirePollWakeLock() {
        try {
            if (!running) return;
            if (pollWakeLock == null) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm == null) return;
                pollWakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, POLL_WAKE_TAG);
                pollWakeLock.setReferenceCounted(false);
            }
            if (!pollWakeLock.isHeld()) pollWakeLock.acquire(POLL_WAKE_MAX_MS);
        } catch (Throwable ignored) {
        }
    }

    private void releasePollWakeLock() {
        try {
            if (pollWakeLock != null && pollWakeLock.isHeld()) pollWakeLock.release();
        } catch (Throwable ignored) {
        }
    }

    public static boolean isPollWakeLockHeld() {
        try {
            RiderMonitorService s = sInstance;
            return s != null && s.pollWakeLock != null && s.pollWakeLock.isHeld();
        } catch (Throwable t) {
            return false;
        }
    }

    /** v2.25.12: 10초 알람 백업 — 화면 꺼짐·Doze 에서 Handler 타이머가 멈춰도 CPU 를 깨워 폴링한다(setAndAllowWhileIdle) */
    private void schedulePollAlarm(long delayMs) {
        try {
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent i = new Intent(this, MonitorRestartReceiver.class).setAction(MonitorRestartReceiver.ACTION_POLL_TICK);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent pi = PendingIntent.getBroadcast(this, 4302, i, flags);
            long triggerAt = SystemClock.elapsedRealtime() + Math.max(1000L, delayMs);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);
            else am.set(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);
        } catch (Throwable ignored) {
        }
    }

    private void cancelPollAlarm() {
        try {
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent i = new Intent(this, MonitorRestartReceiver.class).setAction(MonitorRestartReceiver.ACTION_POLL_TICK);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
            am.cancel(PendingIntent.getBroadcast(this, 4302, i, flags));
        } catch (Throwable ignored) {
        }
    }

    /** v2.25.12: 최근 앱 목록에서 지워질 때 — 1.5초 뒤 감시 서비스를 다시 켜는 알람 백업 */
    private void scheduleRestartAlarm(long delayMs) {
        try {
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent i = new Intent(this, MonitorRestartReceiver.class).setAction(MonitorRestartReceiver.ACTION_RESTART_MONITOR);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent pi = PendingIntent.getBroadcast(this, 4301, i, flags);
            long triggerAt = SystemClock.elapsedRealtime() + Math.max(500L, delayMs);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);
            else am.set(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);
        } catch (Throwable ignored) {
        }
    }

    /** v2.25.12: 알람이 깨운 CPU 로 지금 한 번 폴링 — 자고 있던 Handler 타이머를 무시하고 바로 깨운다 */
    public static void pokeUrgentPoll(Context ctx) {
        try {
            final RiderMonitorService s = sInstance;
            if (s == null || !s.running) return;
            s.acquirePollWakeLock();
            s.mainHandler.post(() -> {
                try {
                    if (!s.running) return;
                    s.mainHandler.removeCallbacks(s.urgentPoll);
                    s.urgentPollScheduled = false;
                    s.scheduleUrgentPoll(0L);
                } catch (Throwable ignored) {
                }
            });
        } catch (Throwable ignored) {
        }
    }

    /** v2.25.12: 폴링 결과 코드 기록(진단) — not_running · urgent_off · no_config · http_fail · parse_fail · no_new · alerts_off · defer_web · fired */
    private void setUrgentResult(String code) {
        try {
            long now = System.currentTimeMillis();
            prefs.edit()
                    .putString(KEY_LAST_URGENT_RESULT, code == null ? "" : code)
                    .putLong(KEY_LAST_URGENT_RESULT_AT, now)
                    .putLong(KEY_LAST_URGENT_POLL_DONE_AT, now)
                    .apply();
        } catch (Exception ignored) {
        }
    }

    /** v2.25.12: 앱(MainActivity)이 앞에 있는지 — onResume true / onPause·onStop false. WebView 하트비트 시각도 같이 맞춘다 */
    public static void markWebForeground(Context ctx, boolean foreground) {
        try {
            if (ctx == null) return;
            SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            p.edit().putLong(KEY_WEB_FRONT_AT, foreground ? System.currentTimeMillis() : 0L).apply();
        } catch (Exception ignored) {
        }
    }

    /** v2.25.12: WebView JS 가 실제로 앞에서 살아 있는지(하트비트가 15초 안) — 아니면 서비스가 직접 긴급 알림을 낸다 */
    public static boolean isWebForegroundFresh(Context ctx) {
        try {
            if (ctx == null) return false;
            SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            long at = p.getLong(KEY_WEB_FRONT_AT, 0L);
            return at > 0L && (System.currentTimeMillis() - at) < WEB_FRONT_FRESH_MS;
        } catch (Exception e) {
            return false;
        }
    }

    /** v2.25.12: WebView JS 가 2~3초마다 부른다 — 앞에 살아 있다고 알린다(백그라운드 WebView 는 부르지 않는다) */
    public static void touchWebForeground(Context ctx) {
        markWebForeground(ctx, true);
    }

    private boolean startForegroundCompat() {
        Notification n = buildMonitorNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIF_ID_MONITOR, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
        } else {
            startForeground(NOTIF_ID_MONITOR, n);
        }
        return true;
    }

    private boolean hasLocationPermission() {
        return granted(Manifest.permission.ACCESS_FINE_LOCATION) || granted(Manifest.permission.ACCESS_COARSE_LOCATION);
    }

    /** v2.25.4: 정확한 위치(ACCESS_FINE_LOCATION) 단독 — COARSE 만이면 GPS 요청이 SecurityException 으로 조용히 막혀 동선이 안 쌓인다. */
    private boolean hasFineLocationPermission() {
        return granted(Manifest.permission.ACCESS_FINE_LOCATION);
    }

    private boolean granted(String perm) {
        try {
            return ContextCompat.checkSelfPermission(this, perm) == PackageManager.PERMISSION_GRANTED;
        } catch (Exception e) {
            return false;
        }
    }

    /* ───────────────────────── 알림 채널 ───────────────────────── */

    private void createNotificationChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            NotificationChannel mon = new NotificationChannel(CHANNEL_MONITOR, "라이더 보이스 감시 중", NotificationManager.IMPORTANCE_LOW);
            mon.setDescription("배달 중 화면이 꺼져도 긴급 알림과 후면 카메라를 감시하는 상시 알림");
            mon.setShowBadge(false);
            nm.createNotificationChannel(mon);

            AudioAttributes notifAttrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            Uri sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);

            NotificationChannel urgent = new NotificationChannel(CHANNEL_URGENT, "긴급 알림", NotificationManager.IMPORTANCE_HIGH);
            urgent.setDescription("같은 지역 라이더가 올린 긴급 알림 (소리·진동·음성)");
            urgent.enableVibration(true);
            urgent.setVibrationPattern(new long[]{0, 300, 150, 300, 150, 300});
            urgent.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            if (sound != null) urgent.setSound(sound, notifAttrs);
            nm.createNotificationChannel(urgent);

            // v2.25.0: 긴급 알림 새 채널 — IMPORTANCE_HIGH(헤드업 팝업) · 잠금 화면 공개 표시 · 진동 · 불빛 · 기본 알림음
            NotificationChannel urgentV2 = new NotificationChannel(CHANNEL_URGENT_V2, "긴급 알림", NotificationManager.IMPORTANCE_HIGH);
            urgentV2.setDescription("같은 지역 라이더가 올린 긴급 알림 (팝업·소리·진동·음성)");
            urgentV2.enableVibration(true);
            urgentV2.setVibrationPattern(new long[]{0, 300, 150, 300, 150, 300});
            urgentV2.enableLights(true);
            urgentV2.setLightColor(0xFFFF1744);
            urgentV2.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            urgentV2.setShowBadge(true);
            if (sound != null) urgentV2.setSound(sound, notifAttrs);
            nm.createNotificationChannel(urgentV2);

            NotificationChannel errand = new NotificationChannel(CHANNEL_ERRAND, "동네 심부름 요청", NotificationManager.IMPORTANCE_HIGH);
            errand.setDescription("같은 지역 라이더가 도와줄 동네 심부름 요청 (소리·진동·음성 · 차량 필요는 먼저 안내)");
            errand.enableVibration(true);
            errand.setVibrationPattern(new long[]{0, 300, 150, 300});
            errand.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            if (sound != null) errand.setSound(sound, notifAttrs);
            nm.createNotificationChannel(errand);

            NotificationChannel rear = new NotificationChannel(CHANNEL_REAR, "후면 단속카메라 알림", NotificationManager.IMPORTANCE_HIGH);
            rear.setDescription("후면 단속카메라가 가까워지면 알려 주는 알림 (소리·진동·음성)");
            rear.enableVibration(true);
            rear.setVibrationPattern(new long[]{0, 250, 120, 250});
            rear.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            if (sound != null) rear.setSound(sound, notifAttrs);
            nm.createNotificationChannel(rear);
        } catch (Exception ignored) {
        }
    }

    private PendingIntent openAppIntent(int requestCode) {
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(this, requestCode, open, flags);
    }

    private String monitorSummaryText() {
        boolean u = prefs.getBoolean(KEY_URGENT_ENABLED, true);
        boolean r = prefs.getBoolean(KEY_REAR_ENABLED, true);
        String scope = regionScopeOf(prefs.getString(KEY_REGION, ""));
        StringBuilder sb = new StringBuilder();
        if (u) sb.append("긴급 알림 ").append(scope.isEmpty() ? "전국" : scope);
        if (r) {
            if (sb.length() > 0) sb.append(" · ");
            sb.append("후면 카메라 ").append(RearCameraMonitor.DEFAULT_RADIUS_M).append("m");
        }
        if (sb.length() == 0) sb.append("감시 항목 없음");
        sb.append(" · 화면이 꺼져도 계속");
        return sb.toString();
    }

    private Notification buildMonitorNotification() {
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) piFlags |= PendingIntent.FLAG_IMMUTABLE;
        Intent stop = new Intent(this, RiderMonitorService.class).setAction(ACTION_STOP);
        PendingIntent stopPi = PendingIntent.getService(this, 4102, stop, piFlags);
        String text = monitorSummaryText();
        lastNotifText = text;
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CHANNEL_MONITOR)
                .setSmallIcon(R.drawable.ic_stat_rider)
                .setContentTitle("라이더 보이스 감시 중")
                .setContentText(text)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
                .setOngoing(true)
                .setShowWhen(false)
                .setSilent(true)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setContentIntent(openAppIntent(4101))
                .addAction(android.R.drawable.ic_menu_close_clear_cancel, "중지", stopPi);
        return b.build();
    }

    private void updateMonitorNotification() {
        if (!running) return;
        try {
            String text = monitorSummaryText();
            if (text.equals(lastNotifText)) return;
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(NOTIF_ID_MONITOR, buildMonitorNotification());
        } catch (Exception ignored) {
        }
    }

    private void postHighNotification(int id, String channel, String title, String text, String category) {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            // v2.25.0: 잠금 화면·화면 꺼짐에서도 소리만 나고 팝업이 안 뜨던 문제 수리 —
            //   VISIBILITY_PUBLIC + 잠금 화면 공개 + PRIORITY_MAX(하위 호환) + ticker + onlyAlertOnce(false)
            NotificationCompat.Builder b = new NotificationCompat.Builder(this, channel)
                    .setSmallIcon(R.drawable.ic_stat_rider)
                    .setContentTitle(title)
                    .setContentText(text)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
                    .setPriority(NotificationCompat.PRIORITY_MAX)
                    .setCategory(category)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setDefaults(NotificationCompat.DEFAULT_LIGHTS)
                    .setOnlyAlertOnce(false)
                    // v2.25.9: ticker 도 사장님 멘트(text)만 — 제목+본문을 합친 문구를 흐르게 하지 않는다
                    .setTicker((text == null || text.trim().isEmpty()) ? title : text.trim())
                    .setAutoCancel(true)
                    .setWhen(System.currentTimeMillis())
                    .setShowWhen(true)
                    .setContentIntent(openAppIntent(id));
            nm.notify(id, b.build());
        } catch (Exception ignored) {
        }
    }

    /** v2.25.0: 화면이 켜져 있고 잠금 화면도 아닌지 — appForeground 만 믿지 않고 실제로 사용자가 보고 있는지 확인 */
    private boolean isScreenOnAndUnlocked() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null && !pm.isInteractive()) return false;
            KeyguardManager km = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
            if (km != null && km.isKeyguardLocked()) return false;
        } catch (Exception ignored) {
        }
        return true;
    }

    /* ───────────────────────── v2.25.2 🚨 맨 위 상단 10초 빨간 오버레이 (SYSTEM_ALERT_WINDOW) ───────────────────────── */

    private int dp(float v) {
        try {
            return Math.round(v * getResources().getDisplayMetrics().density);
        } catch (Throwable t) {
            return Math.round(v);
        }
    }

    /** 상태바 높이(px) — 오버레이 배너를 상태바 바로 아래(8dp 여백)에 띄우기 위해 */
    private int statusBarHeightPx() {
        try {
            int id = getResources().getIdentifier("status_bar_height", "dimen", "android");
            if (id > 0) return getResources().getDimensionPixelSize(id);
        } catch (Throwable ignored) {
        }
        return dp(24);
    }

    /** v2.25.2: '다른 앱 위에 표시'(SYSTEM_ALERT_WINDOW) 권한이 허용됐는지 — Android 6 미만은 설치 시 허용 */
    private boolean canDrawOverlaysNow() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true;
        try {
            return Settings.canDrawOverlays(this);
        } catch (Throwable t) {
            return false;
        }
    }

    /**
     * v2.25.2: 화면 맨 위 상단(상태바 아래 8dp)에 빨간 긴급 배너를 띄운다 — 캐시워크·티맵·홈 화면·잠금 화면 위. (v2.25.9: 노란 [지역] 줄 제거 · 본문만)
     *  · SYSTEM_ALERT_WINDOW 권한(Settings.canDrawOverlays)이 없으면 아무 것도 안 하고 false.
     *  · 이미 떠 있으면 먼저 내려 깔끔히 교체(새 10초 타이머). (메인 스레드에서 호출)
     *  · 배너 본문 탭 → 앱 열기 + 내리기 · × 탭 → 즉시 내리기 · 10초 뒤 자동 제거.
     *  · 어떤 기기·제조사 제한에서도 서비스는 절대 죽지 않게 Throwable 까지 잡는다.
     */
    private boolean showUrgentOverlay(final String region, final String body, final String postId) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !canDrawOverlaysNow()) return false;
        try {
            hideUrgentOverlay();
            final WindowManager wm = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
            if (wm == null) return false;

            final String text = body == null ? "" : body.trim();
            // root: 좌우 10dp 여백
            FrameLayout root = new FrameLayout(this);
            root.setPadding(dp(10), 0, dp(10), 0);

            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(dp(12), dp(10), dp(4), dp(10));
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(Color.parseColor("#C81E1E"));
            bg.setCornerRadii(new float[]{0f, 0f, 0f, 0f, dp(16), dp(16), dp(16), dp(16)});
            bg.setStroke(dp(2), Color.parseColor("#FFD0D3"));
            row.setBackground(bg);
            row.setElevation(dp(10));
            row.setClipToPadding(false);

            // 왼쪽: '긴급 알림' 배지 (흰 바탕 · 빨간 굵은 글씨) — v2.25.12: 사장님 "그냥 긴급 알림, 이렇게만"
            TextView badge = new TextView(this);
            badge.setText("긴급 알림");
            badge.setTextColor(Color.parseColor("#B1121D"));
            badge.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f);
            badge.setTypeface(Typeface.DEFAULT_BOLD);
            badge.setGravity(Gravity.CENTER);
            badge.setSingleLine(true);
            badge.setPadding(dp(8), dp(3), dp(8), dp(3));
            GradientDrawable badgeBg = new GradientDrawable();
            badgeBg.setColor(Color.WHITE);
            badgeBg.setCornerRadius(dp(12));
            badge.setBackground(badgeBg);
            LinearLayout.LayoutParams blp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            blp.rightMargin = dp(10);
            row.addView(badge, blp);

            // 가운데: 본문만 (흰색 굵게 17sp · 최대 3줄) — v2.25.9: 노란 지역 줄 뷰 제거 (사장님 멘트만)
            LinearLayout mid = new LinearLayout(this);
            mid.setOrientation(LinearLayout.VERTICAL);
            mid.setGravity(Gravity.CENTER_VERTICAL);
            LinearLayout.LayoutParams mlp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
            mlp.rightMargin = dp(4);
            TextView tvBody = new TextView(this);
            tvBody.setText(text);
            tvBody.setTextColor(Color.WHITE);
            tvBody.setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f);
            tvBody.setTypeface(Typeface.DEFAULT_BOLD);
            tvBody.setMaxLines(3);
            tvBody.setEllipsize(TextUtils.TruncateAt.END);
            tvBody.setLineSpacing(0f, 1.12f);
            mid.addView(tvBody);
            row.addView(mid, mlp);

            // 오른쪽: × 닫기 버튼 (터치 영역 48dp)
            TextView close = new TextView(this);
            close.setText("×");
            close.setTextColor(Color.WHITE);
            close.setTextSize(TypedValue.COMPLEX_UNIT_SP, 30f);
            close.setTypeface(Typeface.DEFAULT_BOLD);
            close.setGravity(Gravity.CENTER);
            close.setContentDescription("긴급 알림 닫기");
            row.addView(close, new LinearLayout.LayoutParams(dp(48), dp(48)));

            root.addView(row, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT));

            // 배너 본문 탭 → 앱 열기 + 내리기 · × 탭 → 즉시 내리기
            row.setOnClickListener(v -> {
                hideUrgentOverlay();
                try {
                    openAppIntent(postId).send();
                } catch (Throwable ignored) {
                }
            });
            close.setOnClickListener(v -> hideUrgentOverlay());

            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.MATCH_PARENT,
                    WindowManager.LayoutParams.WRAP_CONTENT,
                    Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                            ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                            : WindowManager.LayoutParams.TYPE_PHONE,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                            | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                            | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED,
                    PixelFormat.TRANSLUCENT);
            lp.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
            lp.x = 0;
            lp.y = statusBarHeightPx() + dp(8);

            wm.addView(root, lp);
            urgentOverlayView = root;
            urgentOverlayDismiss = () -> hideUrgentOverlay();
            mainHandler.postDelayed(urgentOverlayDismiss, OVERLAY_SHOW_MS);
            return true;
        } catch (Throwable t) {
            urgentOverlayView = null;
            return false;
        }
    }

    /** v2.25.8: 서비스가 내려갈 때도 긴급·심부름 오버레이 공용 슬롯을 모두 내린다 */
    private void hideUrgentOverlay() {
        try {
            if (urgentOverlayDismiss != null) {
                mainHandler.removeCallbacks(urgentOverlayDismiss);
                urgentOverlayDismiss = null;
            }
            if (urgentOverlayView != null) {
                try {
                    WindowManager wm = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
                    if (wm != null) wm.removeView(urgentOverlayView);
                } catch (Throwable ignored) {
                }
                urgentOverlayView = null;
            }
        } catch (Throwable ignored) {
        }
    }

    /* ───────────────────────── v2.25.8 🙋 동네 심부름 맨 위 상단 팝업 (긴급보다 조금 크게) ───────────────────────── */

    /** v2.25.8: 심부름 팝업 배지 — 차량 필요(🚗 차량 심부름) / 일반(🙋 동네 심부름) */
    static String errandOverlayBadge(String vehicle) {
        return "car".equals(vehicle) ? "🚗 차량 심부름" : "🙋 동네 심부름";
    }

    /** v2.25.8: 심부름 팝업 경로 줄 — "출발 → 도착" (출발이 비면 지역, 도착이 비면 출발만) */
    static String errandOverlayRoute(String pickup, String dropoff, String region) {
        String p = pickup == null ? "" : pickup.trim();
        String d = dropoff == null ? "" : dropoff.trim();
        String r = region == null ? "" : region.trim();
        if (p.isEmpty()) p = r;
        if (p.isEmpty()) return d;
        if (d.isEmpty()) return p;
        return p + " → " + d;
    }

    /** v2.25.8: 심부름 팝업 수고비 — "수고비 8,000원" */
    static String errandOverlayFee(int fee) {
        return "수고비 " + String.format(Locale.US, "%,d원", Math.max(0, fee));
    }

    /** v2.25.8: 심부름 팝업 할 일 — 공백·줄바꿈 정리하고 "📝 " 붙임(비면 빈값) */
    static String errandOverlayBody(String body) {
        String b = body == null ? "" : body.replaceAll("\\s+", " ").trim();
        return b.isEmpty() ? "" : "📝 " + b;
    }

    /** v2.25.8: 경로 글씨 크기 — 긴 국어 주소도 2줄 안에 다 보이게 길이에 따라 1~2단계만 줄인다(긴급 본문 17sp 보다 크게 시작) */
    static float errandOverlayRouteSp(int len) {
        if (len <= 24) return 20f;
        if (len <= 40) return 18f;
        return 16f;
    }

    /** v2.25.8: 할 일 글씨 크기 — 길면 17 → 15 → 14sp 로 줄여 2줄 말줄임 안에 안전하게 수용(흐르지 않음) */
    static float errandOverlayBodySp(int len) {
        if (len <= 34) return 17f;
        if (len <= 64) return 15f;
        return 14f;
    }

    /**
     * v2.25.8: 🙋 동네 심부름 맨 위 상단 팝업 — 긴급 팝업과 같은 자리·같은 방식(SYSTEM_ALERT_WINDOW · TYPE_APPLICATION_OVERLAY ·
     *  Gravity.TOP)이되 긴급보다 조금 크다(글씨 1~2단계·패딩 조금). 스크롤·마퀴 없이 한 상자 안에 모든 글자가 다 보인다.
     *  · 색으로 구분: 일반 심부름 = 파랑(#1D4ED8) · 차량 심부름 = 주황(#C2410C) · 긴급 = 빨강(#C81E1E) 그대로
     *  · 1줄 배지 + 수고비 + × · 2줄 출발 → 도착(최대 2줄) · 3줄 📝 할 일(최대 2줄) · 4줄 👆 탭하면 자세히 보기
     *  · 긴급 팝업과 슬롯을 공유한다(hideUrgentOverlay 로 먼저 내림) — 화면 맨 위에는 한 번에 하나만.
     *  · 본문 탭 → 앱 열기(그 심부름 id 를 EXTRA_OPEN_ERRAND 로 넘겨 상세 화면 직행) · × → 즉시 내리기 · 12초 뒤 자동 제거
     */
    private boolean showErrandOverlay(final JSONObject errand) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !canDrawOverlaysNow()) return false;
        if (errand == null) return false;
        try {
            hideUrgentOverlay();
            final WindowManager wm = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
            if (wm == null) return false;

            final String id = errand.optString("id", "");
            final String vehicle = errand.optString("vehicle_type", "any");
            final boolean car = "car".equals(vehicle);
            final String route = errandOverlayRoute(errand.optString("pickup", ""), errand.optString("dropoff", ""), errand.optString("region", ""));
            final String bodyLine = errandOverlayBody(errand.optString("body", ""));
            final String feeLine = errandOverlayFee(errand.optInt("fee_krw", 0));
            final int accent = Color.parseColor(car ? "#C2410C" : "#1D4ED8");
            final int stroke = Color.parseColor(car ? "#FED7AA" : "#BFDBFE");

            // root: 좌우 10dp 여백 (긴급 팝업과 같은 자리)
            FrameLayout root = new FrameLayout(this);
            root.setPadding(dp(10), 0, dp(10), 0);

            LinearLayout col = new LinearLayout(this);
            col.setOrientation(LinearLayout.VERTICAL);
            col.setPadding(dp(14), dp(12), dp(4), dp(12));   // 긴급 12/10/4/10 → 조금 더 넉넉히
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(accent);
            bg.setCornerRadii(new float[]{0f, 0f, 0f, 0f, dp(16), dp(16), dp(16), dp(16)});
            bg.setStroke(dp(2), stroke);
            col.setBackground(bg);
            col.setElevation(dp(10));
            col.setClipToPadding(false);

            // 1줄: [배지] ...... [수고비] [×]
            LinearLayout top = new LinearLayout(this);
            top.setOrientation(LinearLayout.HORIZONTAL);
            top.setGravity(Gravity.CENTER_VERTICAL);

            TextView badge = new TextView(this);
            badge.setText(errandOverlayBadge(vehicle));
            badge.setTextColor(accent);
            badge.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f);       // 긴급 배지 13sp → 14sp
            badge.setTypeface(Typeface.DEFAULT_BOLD);
            badge.setGravity(Gravity.CENTER);
            badge.setSingleLine(true);
            badge.setPadding(dp(9), dp(3), dp(9), dp(3));
            GradientDrawable badgeBg = new GradientDrawable();
            badgeBg.setColor(Color.WHITE);
            badgeBg.setCornerRadius(dp(12));
            badge.setBackground(badgeBg);
            LinearLayout.LayoutParams blp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            blp.rightMargin = dp(8);
            top.addView(badge, blp);

            TextView tvFee = new TextView(this);
            tvFee.setText(feeLine);
            tvFee.setTextColor(Color.parseColor("#FFE36E"));
            tvFee.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f);        // 긴급 지역 15sp → 18sp
            tvFee.setTypeface(Typeface.DEFAULT_BOLD);
            tvFee.setSingleLine(true);
            tvFee.setEllipsize(TextUtils.TruncateAt.END);
            top.addView(tvFee, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));

            TextView close = new TextView(this);
            close.setText("×");
            close.setTextColor(Color.WHITE);
            close.setTextSize(TypedValue.COMPLEX_UNIT_SP, 30f);
            close.setTypeface(Typeface.DEFAULT_BOLD);
            close.setGravity(Gravity.CENTER);
            close.setContentDescription("심부름 알림 닫기");
            top.addView(close, new LinearLayout.LayoutParams(dp(48), dp(48)));
            col.addView(top, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));

            // 2줄: 출발 → 도착 (흰색 굵게 20sp → 길면 18/16sp · 최대 2줄 · 말줄임 · 흐르지 않음)
            if (!route.isEmpty()) {
                TextView tvRoute = new TextView(this);
                tvRoute.setText(route);
                tvRoute.setTextColor(Color.WHITE);
                tvRoute.setTextSize(TypedValue.COMPLEX_UNIT_SP, errandOverlayRouteSp(route.length()));
                tvRoute.setTypeface(Typeface.DEFAULT_BOLD);
                tvRoute.setMaxLines(2);
                tvRoute.setSingleLine(false);
                tvRoute.setEllipsize(TextUtils.TruncateAt.END);
                tvRoute.setLineSpacing(0f, 1.12f);
                LinearLayout.LayoutParams rlp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
                rlp.rightMargin = dp(10);
                rlp.topMargin = dp(2);
                col.addView(tvRoute, rlp);
            }

            // 3줄: 📝 할 일 (17sp → 길면 15/14sp · 최대 2줄 · 말줄임)
            if (!bodyLine.isEmpty()) {
                TextView tvBody = new TextView(this);
                tvBody.setText(bodyLine);
                tvBody.setTextColor(Color.parseColor("#EFF6FF"));
                tvBody.setTextSize(TypedValue.COMPLEX_UNIT_SP, errandOverlayBodySp(bodyLine.length()));
                tvBody.setTypeface(Typeface.DEFAULT_BOLD);
                tvBody.setMaxLines(2);
                tvBody.setSingleLine(false);
                tvBody.setEllipsize(TextUtils.TruncateAt.END);
                tvBody.setLineSpacing(0f, 1.12f);
                LinearLayout.LayoutParams dlp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
                dlp.rightMargin = dp(10);
                dlp.topMargin = dp(3);
                col.addView(tvBody, dlp);
            }

            // 4줄: 👆 탭하면 자세히 보기
            TextView hint = new TextView(this);
            hint.setText("👆 탭하면 이 심부름 자세히 보기");
            hint.setTextColor(car ? Color.parseColor("#FFEDD5") : Color.parseColor("#DBEAFE"));
            hint.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f);
            hint.setTypeface(Typeface.DEFAULT_BOLD);
            hint.setSingleLine(true);
            LinearLayout.LayoutParams hlp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            hlp.rightMargin = dp(10);
            hlp.topMargin = dp(2);
            col.addView(hint, hlp);

            root.addView(col, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT));

            // 탭 → 앱 열기 + 그 심부름 상세로 · × → 즉시 내리기
            col.setOnClickListener(v -> {
                hideUrgentOverlay();
                try {
                    openErrandIntent(id).send();
                } catch (Throwable ignored) {
                }
            });
            close.setOnClickListener(v -> hideUrgentOverlay());

            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.MATCH_PARENT,
                    WindowManager.LayoutParams.WRAP_CONTENT,
                    Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                            ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                            : WindowManager.LayoutParams.TYPE_PHONE,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                            | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                            | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED,
                    PixelFormat.TRANSLUCENT);
            lp.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
            lp.x = 0;
            lp.y = statusBarHeightPx() + dp(8);

            wm.addView(root, lp);
            urgentOverlayView = root;
            urgentOverlayDismiss = () -> hideUrgentOverlay();
            mainHandler.postDelayed(urgentOverlayDismiss, ERRAND_OVERLAY_SHOW_MS);
            return true;
        } catch (Throwable t) {
            urgentOverlayView = null;
            return false;
        }
    }

    /** v2.25.8: 심부름 상단 팝업 탭 → 앱 열기 + 그 심부름 id(EXTRA_OPEN_ERRAND) — 상세 화면 직행 */
    private PendingIntent openErrandIntent(String errandId) {
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (errandId != null && !errandId.isEmpty()) open.putExtra(EXTRA_OPEN_ERRAND, errandId);
        int req = 6100;
        try {
            if (errandId != null && !errandId.isEmpty()) req = 6100 + (Math.abs(errandId.hashCode()) % 800);
        } catch (Throwable ignored) {
        }
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(this, req, open, flags);
    }

    /** v2.25.2: 오버레이 본문 탭 → 긴급 글 id 별 요청 코드로 앱 열기 PendingIntent */
    private PendingIntent openAppIntent(String postId) {
        int req = 4120;
        try {
            if (postId != null && !postId.isEmpty()) req = 4120 + (Math.abs(postId.hashCode()) % 1000);
        } catch (Throwable ignored) {
        }
        return openAppIntent(req);
    }

    /** v2.25.2: 화면이 꺼져 있으면 잠깐 깨워(최대 10초) 오버레이가 바로 보이게 한다 (WAKE_LOCK 권한 있음) */
    private void wakeScreenForOverlay() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm == null) return;
            PowerManager.WakeLock wl = pm.newWakeLock(
                    PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP | PowerManager.ON_AFTER_RELEASE,
                    "rider_voice:urgent_overlay");
            wl.setReferenceCounted(false);
            wl.acquire(OVERLAY_SHOW_MS);
        } catch (Throwable ignored) {
        }
    }

    private void vibrate(long[] pattern) {
        try {
            Vibrator v = null;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                VibratorManager vm = (VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                if (vm != null) v = vm.getDefaultVibrator();
            } else {
                v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            }
            if (v == null || !v.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                v.vibrate(VibrationEffect.createWaveform(pattern, -1));
            } else {
                v.vibrate(pattern, -1);
            }
        } catch (Exception ignored) {
        }
    }

    /* ───────────────────────── 설정 적용 · 2초 주기 점검 ───────────────────────── */

    private void reloadConfig() {
        applyConfig();
    }

    private void applyConfig() {
        // v2.25.4: 후면 카메라 알림(rearEnabled)이 꺼져 있어도 감시 서비스가 살아 있으면 기본 위치 추적·동선 기록은 계속한다
        startLocationUpdates();
        updateMonitorNotification();
    }

    private final Runnable configTick = new Runnable() {
        @Override
        public void run() {
            configTickScheduled = false;
            if (!running) return;
            applyConfig();
            scheduleConfigTick();
        }
    };

    private void scheduleConfigTick() {
        if (configTickScheduled) return;
        configTickScheduled = true;
        mainHandler.postDelayed(configTick, CONFIG_TICK_MS);
    }

    /* ───────────────────────── 위치 추적 ───────────────────────── */

    private void startLocationUpdates() {
        if (locationRegistered) return;
        if (!hasLocationPermission()) return;
        // v2.25.4: COARSE 만 허용이면 조용히 삼키지 않고 이유를 기록 — 화면에 "정확한 위치가 꺼져 있어 동선이 안 쌓여요" 안내
        if (!hasFineLocationPermission()) {
            try {
                if (!"coarse_only".equals(prefs.getString(KEY_START_FAILED_REASON, ""))) {
                    prefs.edit().putString(KEY_START_FAILED_REASON, "coarse_only").apply();
                }
            } catch (Exception ignored) {
            }
            return;
        }
        try {
            locationManager = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
            if (locationManager == null) return;
            if (locationListener == null) {
                locationListener = new LocationListener() {
                    @Override
                    public void onLocationChanged(Location location) {
                        handleLocation(location);
                    }
                };
            }
            boolean any = false;
            String[] providers = new String[]{LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER};
            for (String p : providers) {
                try {
                    if (locationManager.isProviderEnabled(p)) {
                        locationManager.requestLocationUpdates(p, 1000L, 0f, locationListener, Looper.getMainLooper());
                        any = true;
                    }
                } catch (SecurityException se) {
                    // v2.25.4: 권한이 모자라면 조용히 넘기지 않고 기록
                    try {
                        prefs.edit().putString(KEY_START_FAILED_REASON, hasLocationPermission() ? "coarse_only" : "permission_location").apply();
                    } catch (Exception ignored) {
                    }
                } catch (Exception ignored) {
                }
            }
            if (any) {
                locationRegistered = true;
                // v2.25.4: 등록에 성공했으면 이전 coarse_only 표시를 지운다
                try {
                    if ("coarse_only".equals(prefs.getString(KEY_START_FAILED_REASON, ""))) {
                        prefs.edit().remove(KEY_START_FAILED_REASON).apply();
                    }
                } catch (Exception ignored) {
                }
                // 마지막으로 알려진 위치가 있으면 바로 한 번 반영
                try {
                    Location last = locationManager.getLastKnownLocation(LocationManager.GPS_PROVIDER);
                    if (last == null) last = locationManager.getLastKnownLocation(LocationManager.NETWORK_PROVIDER);
                    if (last != null && System.currentTimeMillis() - last.getTime() < 60000L) handleLocation(last);
                } catch (Exception ignored) {
                }
            } else {
                // v2.25.4: 위치 제공자(GPS)가 아예 꺼져 있거나 없을 때 — 다른 이유가 없으면 기록
                try {
                    if (prefs.getString(KEY_START_FAILED_REASON, "").isEmpty()) {
                        prefs.edit().putString(KEY_START_FAILED_REASON, "provider_off").apply();
                    }
                } catch (Exception ignored) {
                }
            }
        } catch (Exception ignored) {
        }
    }

    private void stopLocationUpdates() {
        if (!locationRegistered) return;
        locationRegistered = false;
        try {
            if (locationManager != null && locationListener != null) locationManager.removeUpdates(locationListener);
        } catch (Exception ignored) {
        }
    }

    private void handleLocation(Location loc) {
        if (loc == null) return;
        if (!running) return;
        // v2.25.4: 실제 좌표를 받은 시각·정확도를 기록 (오늘 동선 진단 한 줄 · "최근 GPS 수신 HH:MM") — 후면 알림 설정과 무관
        try {
            float acc = loc.hasAccuracy() ? loc.getAccuracy() : -1f;
            prefs.edit()
                    .putLong(KEY_LAST_LOCATION_AT, System.currentTimeMillis())
                    .putFloat(KEY_LAST_LOCATION_ACC, acc)
                    .apply();
        } catch (Exception ignored) {
        }
        final boolean rear = prefs.getBoolean(KEY_REAR_ENABLED, true);   // v2.25.4: 후면 알림이 꺼져 있어도 동선은 기록한다
        final RearCameraMonitor.Fix fix = new RearCameraMonitor.Fix(
                loc.getLatitude(),
                loc.getLongitude(),
                loc.hasAccuracy() ? loc.getAccuracy() : 0.0,
                loc.hasBearing() ? Double.valueOf(loc.getBearing()) : null,
                loc.hasSpeed() ? Double.valueOf(loc.getSpeed()) : null,
                loc.getTime() > 0 ? loc.getTime() : System.currentTimeMillis());
        worker.post(() -> {
            try {
                if (rearMonitor == null) loadRearMonitor();
                if (rearMonitor == null) return;
                rearMonitor.mergeAlertedFromJson(prefs.getString(KEY_REAR_ALERTED, ""));
                double radius = RearCameraMonitor.DEFAULT_RADIUS_M;   // v2.18.0: 300m 고정 (prefs 값 무시)
                RearCameraMonitor.Alert alert = rearMonitor.onFix(fix, radius);
                // v2.20.0: GPS 튐 필터(acceptFix)를 통과한 좌표만 오늘 동선에 누적(15m 이동 또는 30초 간격 · 당일 1,500점 상한)
                recordTrackPoint(rearMonitor.lastAcceptedFix());
                if (!rear) return;   // v2.25.4: 후면 카메라 알림이 꺼져 있으면 동선 기록까지만
                if (rearMonitor.cameraCount() == 0) return;
                long now = System.currentTimeMillis();
                // 쿨다운(웹앱 notifyRearFromWeb 포함) 기록을 prefs 에 반영해 화면 꺼짐 전환에도 이어지게 한다
                String alertedJson = rearMonitor.alertedToJson(now);
                prefs.edit().putString(KEY_REAR_ALERTED, alertedJson).apply();
                if (alert == null || alert.cam == null) return;
                // v2.19.1: 후면 카메라는 앱이 화면 앞에 있을 때(appForeground)에도 서비스가 단일 화자로 알린다.
                //   (종전: if (appForeground) return; → 웹과 서비스가 동시에 TTS 를 내 겹쳐 들리던 원인)
                if (rearMonitor.alertedFromWebSince(alert.cam.id, now - 1500L)) return;
                fireRearAlert(alert);
            } catch (Exception ignored) {
            }
        });
    }

    private void loadRearMonitor() {
        try {
            if (rearMonitor == null) rearMonitor = new RearCameraMonitor();
            String json = readAsset("public/rear_cameras.json");
            if (json == null) json = readAsset("rear_cameras.json");
            if (json != null) rearMonitor.loadCamerasFromJson(json);
        } catch (Exception ignored) {
        }
    }

    /* ───────────────────────── v2.20.0 🗺️ 오늘 동선 백그라운드 기록 ───────────────────────── */

    static String trackDayOf(long t) {
        try {
            SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
            return f.format(new Date(t));
        } catch (Exception e) {
            return "";
        }
    }

    /** GPS 필터를 통과한 좌표를 15m 이동 또는 30초 간격으로 SharedPreferences 에 누적한다(당일 1,500점 상한). */
    private void recordTrackPoint(RearCameraMonitor.Fix fix) {
        if (fix == null) return;
        try {
            synchronized (TRACK_LOCK) {
                long now = fix.timeMs > 0 ? fix.timeMs : System.currentTimeMillis();
                String day = trackDayOf(now);
                String storedDay = prefs.getString(KEY_TRACK_DAY, "");
                JSONArray arr = new JSONArray();
                if (day.equals(storedDay)) {
                    try {
                        arr = new JSONArray(prefs.getString(KEY_TRACK_POINTS, "[]"));
                    } catch (Exception ignored) {
                        arr = new JSONArray();
                    }
                }
                if (arr.length() > 0) {
                    JSONArray last = arr.optJSONArray(arr.length() - 1);
                    if (last != null && last.length() >= 3) {
                        double moved = RearCameraMonitor.haversineM(last.optDouble(0), last.optDouble(1), fix.lat, fix.lng);
                        long dt = now - last.optLong(2, 0L);
                        if (moved < TRACK_MIN_MOVE_M && dt < TRACK_INTERVAL_MS) return;
                    }
                }
                if (arr.length() >= TRACK_MAX_POINTS) {
                    JSONArray thinned = new JSONArray();
                    for (int i = 0; i < arr.length(); i += 2) thinned.put(arr.opt(i));
                    if (arr.length() > 0 && thinned.length() > 0
                            && thinned.opt(thinned.length() - 1) != arr.opt(arr.length() - 1)) {
                        thinned.put(arr.opt(arr.length() - 1));
                    }
                    arr = thinned;
                }
                JSONArray p = new JSONArray();
                p.put(Math.round(fix.lat * 1e6) / 1e6);
                p.put(Math.round(fix.lng * 1e6) / 1e6);
                p.put(now);
                arr.put(p);
                prefs.edit()
                        .putString(KEY_TRACK_DAY, day)
                        .putString(KEY_TRACK_POINTS, arr.toString())
                        .putLong(KEY_LAST_TRACK_SAVED_AT, System.currentTimeMillis())   // v2.25.6: 마지막으로 동선 점을 넣은 시각
                        .apply();
            }
        } catch (Exception ignored) {
        }
    }

    /** v2.25.4: 저장된 백그라운드 동선 좌표를 비우지 않고 그대로 읽는다(유실 방지 — 웹앱 저장 성공 뒤 ackTrackPointsUpTo 로 비운다). */
    public static String peekTrackPointsJson(SharedPreferences p) {
        if (p == null) return "[]";
        synchronized (TRACK_LOCK) {
            String json = p.getString(KEY_TRACK_POINTS, "[]");
            return (json == null || json.trim().isEmpty()) ? "[]" : json;
        }
    }

    /** v2.25.4: 웹앱이 localStorage 저장(saveTracks)에 성공한 뒤 부른다 — maxTimestamp 이하의 점만 비우고 남은 개수를 돌려준다. */
    public static int ackTrackPointsUpTo(SharedPreferences p, long maxTimestamp) {
        if (p == null) return 0;
        synchronized (TRACK_LOCK) {
            try {
                JSONArray arr = new JSONArray(peekTrackPointsJson(p));
                JSONArray keep = new JSONArray();
                for (int i = 0; i < arr.length(); i++) {
                    JSONArray pt = arr.optJSONArray(i);
                    if (pt == null || pt.length() < 3) continue;
                    if (pt.optLong(2, 0L) > maxTimestamp) keep.put(pt);
                }
                if (keep.length() == 0) {
                    p.edit().remove(KEY_TRACK_POINTS).remove(KEY_TRACK_DAY).apply();
                } else {
                    p.edit().putString(KEY_TRACK_POINTS, keep.toString()).apply();
                }
                return keep.length();
            } catch (Exception e) {
                return 0;
            }
        }
    }

    /** v2.25.4: 아직 웹앱이 꺼내 가지 않은 동선 점 수(진단용). */
    public static int pendingTrackPointCount(SharedPreferences p) {
        if (p == null) return 0;
        synchronized (TRACK_LOCK) {
            try {
                String json = p.getString(KEY_TRACK_POINTS, "[]");
                if (json == null || json.trim().isEmpty()) return 0;
                return new JSONArray(json).length();
            } catch (Exception e) {
                return 0;
            }
        }
    }

    /** v2.20.0: 저장된 백그라운드 동선 좌표를 꺼내고 비운다. 반환은 [[lat,lng,t],...] JSON 문자열. (기존 동작 호환) */
    public static String drainTrackPointsJson(SharedPreferences p) {
        if (p == null) return "[]";
        synchronized (TRACK_LOCK) {
            String json = peekTrackPointsJson(p);
            p.edit().remove(KEY_TRACK_POINTS).remove(KEY_TRACK_DAY).apply();
            return json;
        }
    }

    private String readAsset(String path) {
        try {
            InputStream is = getAssets().open(path);
            BufferedReader br = new BufferedReader(new InputStreamReader(is, "UTF-8"));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
            br.close();
            return sb.toString();
        } catch (Exception e) {
            return null;
        }
    }

    private void fireRearAlert(RearCameraMonitor.Alert alert) {
        try {
            RearCameraMonitor.Cam cam = alert.cam;
            boolean bi = cam.isBidirectional();
            String label = bi ? "양방향 단속카메라" : "후면 단속카메라";
            String phrase = bi ? "양방향 카메라 단속 중입니다. 안전 운전하세요." : "후면 카메라 단속 중입니다. 안전 운전하세요.";
            String distTxt = formatDistance(alert.distanceM);
            String title = "📷 " + distTxt + " 앞 " + label + (cam.name != null && !cam.name.isEmpty() ? " · " + cam.name : "");
            postHighNotification(NOTIF_ID_REAR, CHANNEL_REAR, title, phrase, NotificationCompat.CATEGORY_ALARM);
            vibrate(new long[]{0, 250, 120, 250});
            mainHandler.post(() -> speakNow("rear-" + (++ttsSeq), phrase, 0.9f, "rear"));
            long now = System.currentTimeMillis();
            prefs.edit()
                    .putString(KEY_LAST_REAR_ALERT_ID, cam.id)
                    .putLong(KEY_LAST_REAR_ALERT_AT, now)
                    .putString(KEY_REAR_ALERTED, rearMonitor.alertedToJson(now))
                    .apply();
        } catch (Exception ignored) {
        }
    }

    private static String formatDistance(double m) {
        if (Double.isNaN(m) || Double.isInfinite(m) || m < 0) return "-";
        if (m < 1000) return Math.round(m) + "m";
        return String.format(Locale.US, "%.1fkm", Math.round(m / 100.0) / 10.0);
    }

    /* ───────────────────────── 긴급 알림 폴링 (10초) ───────────────────────── */

    private long lastUrgentPollStart() {
        return prefs.getLong(KEY_LAST_URGENT_CHECK_AT, 0L);
    }

    private final Runnable urgentPoll = new Runnable() {
        @Override
        public void run() {
            urgentPollScheduled = false;
            if (!running) return;
            worker.post(() -> {
                try {
                    pollUrgentOnce();
                } catch (Exception ignored) {
                }
                try {
                    pollErrandOnce();   // v2.19.0 🙋 동네 심부름 — 실패해도 긴급 폴링에 영향 0
                } catch (Exception ignored) {
                }
            });
            scheduleUrgentPoll(URGENT_POLL_INTERVAL_MS);
            schedulePollAlarm(URGENT_POLL_INTERVAL_MS);   // v2.25.12: 화면 꺼짐·Doze 백업 깨우기
        }
    };

    private void scheduleUrgentPoll(long delayMs) {
        if (urgentPollScheduled) return;
        urgentPollScheduled = true;
        mainHandler.postDelayed(urgentPoll, delayMs);
    }

    private void pollUrgentOnce() {
        if (!running) { setUrgentResult("not_running"); return; }
        if (!prefs.getBoolean(KEY_URGENT_ENABLED, true)) { setUrgentResult("urgent_off"); return; }
        String base = prefs.getString(KEY_SUPA_URL, "");
        String key = prefs.getString(KEY_SUPA_KEY, "");
        if (base == null || base.isEmpty() || key == null || key.isEmpty()) { setUrgentResult("no_config"); return; }
        long now = System.currentTimeMillis();
        prefs.edit().putLong(KEY_LAST_URGENT_CHECK_AT, now)
                .putLong(KEY_URGENT_POLL_COUNT, prefs.getLong(KEY_URGENT_POLL_COUNT, 0L) + 1L).apply();

        String url = base.replaceAll("/+$", "")
                + "/rest/v1/community_posts?select=id,region,body,urgent,created_at&urgent=eq.true&hidden=eq.false&order=created_at.desc&limit=5";
        String json = httpGet(url, key);
        if (json == null || json.trim().isEmpty()) { setUrgentResult("http_fail"); return; }

        JSONArray arr;
        try {
            arr = new JSONArray(json);
        } catch (Exception e) {
            setUrgentResult("parse_fail");
            return;
        }
        String viewerScope = regionScopeOf(prefs.getString(KEY_REGION, ""));
        List<String> seen = loadSeenUrgentIds();
        List<String> ownIds = loadOwnUrgentIds(now);   // v2.25.13: 이 기기에서 방금 올린 긴급 글 id
        JSONObject newest = null;
        long newestAt = 0;
        boolean ownSkipped = false;
        List<JSONObject> active = new ArrayList<>();
        for (int i = 0; i < arr.length(); i++) {
            JSONObject p = arr.optJSONObject(i);
            if (p == null) continue;
            long created = parseIsoMs(p.optString("created_at", ""));
            if (created <= 0) continue;
            if (now - created >= URGENT_TTL_MS) continue;
            String scope = regionScopeOf(p.optString("region", ""));
            if (!sameUrgentRegion(scope, viewerScope)) continue;
            active.add(p);
            String id = p.optString("id", "");
            if (id.isEmpty() || seen.contains(id)) continue;
            // v2.25.13: 🔇 내가 올린 긴급 글은 보낸 폰에서 다시 울리지 않는다 — 알림·진동·TTS·오버레이 없이 조용히 seen 만 기록
            if (ownIds.contains(id)) { addSeenId(seen, id); ownSkipped = true; continue; }
            if (newest == null || created > newestAt) {
                newest = p;
                newestAt = created;
            }
        }
        if (newest == null) {
            if (ownSkipped) { saveSeenUrgentIds(seen); setUrgentResult("own_post"); return; }
            setUrgentResult("no_new");
            return;
        }
        // v2.19.1: 🔕 알림 받기/끄기 — 꺼짐이면 알림·진동·TTS 없이 '본 것'만 기록해 다시 켜도 밀린 알림이 울리지 않게 한다
        if (!prefs.getBoolean(KEY_ALERTS_ENABLED, true)) {
            for (JSONObject p : active) addSeenId(seen, p.optString("id", ""));
            addSeenId(seen, newest.optString("id", ""));
            saveSeenUrgentIds(seen);
            setUrgentResult("alerts_off");
            return;
        }
        // v2.25.0: appForeground 만 믿지 않는다 — 화면이 꺼졌거나 OS 잠금 화면이면 appForeground 가 true 여도 건너뛰지 않는다.
        //   · 앱이 화면 앞이고 · 화면 켜짐 · 잠금 아님 · WebView PIN 잠금 화면(#splash) 아님 → WebView JS 가 알린다
        //   · v2.25.9: PIN 잠금 화면(#splash) 위에서도 서비스 네이티브 TTS 가 직접 낭독한다 —
        //     예전에는 splashOn 일 때 withTts=false 라 WebView 자동재생에 맡겼는데, 자동재생이 막히면 "화면을 켜서 눌러야만 소리가 나는" 현상이 생겼다.
        //     (WebView JS 는 nativeServiceSpeaksUrgent() 로 중복 낭독을 건너뛰고 빨간 긴급 바만 띄운다)
        boolean screenOnUnlocked = isScreenOnAndUnlocked();
        boolean splashOn = prefs.getBoolean(KEY_SPLASH_VISIBLE, false);
        // v2.25.12: 앱이 뒤로 가기·홈·화면 꺼짐으로 백그라운드가 되면 MainActivity.onPause/onStop 이 web_front_at 을 0 으로 내린다.
        //   하트비트(15초 이내)가 살아 있는 "진짜 앞"일 때만 WebView JS 에 맡기고, 아니면 서비스가 직접 알림·소리·진동·상단 팝업을 낸다.
        //   (백그라운드 WebView 가 먼저 긴급 글을 보고 markUrgentSeen 으로 가로채도 서비스가 놓치지 않는다 — markUrgentSeen 도 앞일 때만 받는다)
        boolean webFrontFresh = (now - prefs.getLong(KEY_WEB_FRONT_AT, 0L)) < WEB_FRONT_FRESH_MS;
        if (webFrontFresh && appForeground && screenOnUnlocked && !splashOn) { setUrgentResult("defer_web"); return; }
        boolean withTts = !(appForeground && screenOnUnlocked && !splashOn);

        // 밀린 글을 무더기로 울리지 않도록: 가장 최신 1건만 울리고 그보다 오래된 활성 글은 조용히 확인 처리
        for (JSONObject p : active) {
            long c = parseIsoMs(p.optString("created_at", ""));
            if (c <= newestAt) addSeenId(seen, p.optString("id", ""));
        }
        addSeenId(seen, newest.optString("id", ""));
        saveSeenUrgentIds(seen);

        fireUrgentAlert(newest, withTts);
        setUrgentResult("fired");
    }

    private void fireUrgentAlert(JSONObject post, boolean withTts) {
        try {
            if (!prefs.getBoolean(KEY_ALERTS_ENABLED, true)) return;   // v2.19.1: 🔕 알림 끄기
            String id = post.optString("id", "");
            String region = post.optString("region", "");
            String body = post.optString("body", "");
            // v2.25.9: 알림 본문도 사장님 멘트(body)만 — '춘천 · ' 같은 지역 접두를 붙이지 않는다
            // v2.25.12: 구서버(send-urgent-push 구버전)의 자동 문구만 들어온 경우는 빈 본문으로 정리
            String text = urgentBodyText(body);
            // v2.25.0: 새 채널 rider_urgent_v2 — 헤드업 팝업·잠금 화면 공개 표시 · 자동 삭제 없음(사용자가 누를 때까지 남는다)
            // v2.25.12: 제목은 항상 '긴급 알림' 하나 · 본문은 멘트만 (사장님: "그냥 긴급 알림, 이렇게만")
            postHighNotification(NOTIF_ID_URGENT, CHANNEL_URGENT_V2, urgentNotificationTitle(body), text, NotificationCompat.CATEGORY_ALARM);
            vibrate(new long[]{0, 300, 150, 300, 150, 300});
            if (withTts) mainHandler.post(() -> speakNow("urgent-" + (++ttsSeq), urgentSpeechText(region, body), 1.0f, "urgent"));
            // v2.25.2: 맨 위 상단 10초 빨간 오버레이 — 잠금 화면·다른 앱(캐시워크·티맵·홈) 위에도 즉시 표시 (알림은 위에서 항상 같이 띄운다 · 이중 보장)
            //   · 화면이 꺼져 있으면 잠깐 깨운다(SCREEN_BRIGHT_WAKE_LOCK · 10초)
            //   · WebView 가 화면 앞 PIN 잠금 화면(#splash)을 그대로 보여 주는 경우(appForeground && screenOnUnlocked && splashOn)에는
            //     WebView 의 #adBar.is-urgent.is-over-splash 가 맨 위 상단에 10초 뜨므로 오버레이를 겹쳐 띄우지 않는다 → 화면 위에는 딱 하나만!
            boolean webShowsSplashTopBar = appForeground && isScreenOnAndUnlocked() && prefs.getBoolean(KEY_SPLASH_VISIBLE, false);
            if (!webShowsSplashTopBar && canDrawOverlaysNow()) {
                if (!isScreenOnAndUnlocked()) wakeScreenForOverlay();
                mainHandler.post(() -> showUrgentOverlay(region, body, id));
            } else if (!webShowsSplashTopBar && !isScreenOnAndUnlocked()) {
                wakeScreenForOverlay();   // v2.25.12: 오버레이 권한이 없어도 화면을 잠깐 깨워 헤드업·잠금 화면 알림이 보이게
            }
            prefs.edit()
                    .putString(KEY_LAST_URGENT_ALERT_ID, id)
                    .putLong(KEY_LAST_URGENT_ALERT_AT, System.currentTimeMillis())
                    .apply();
        } catch (Exception ignored) {
        }
    }

    /* ───────────────────────── v2.19.0 🙋 동네 심부름 폴링 (같은 10초 루프) ───────────────────────── */

    private void pollErrandOnce() {
        if (!running) return;
        String base = prefs.getString(KEY_SUPA_URL, "");
        String key = prefs.getString(KEY_SUPA_KEY, "");
        if (base == null || base.isEmpty() || key == null || key.isEmpty()) return;
        long now = System.currentTimeMillis();
        String url = base.replaceAll("/+$", "") + "/rest/v1/rpc/list_errand_requests";
        String json = httpPostJson(url, key, "{\"p_limit\":5}");
        if (json == null || json.trim().isEmpty()) return;
        prefs.edit().putLong(KEY_LAST_ERRAND_CHECK_AT, now).apply();

        JSONArray arr;
        try {
            arr = new JSONArray(json);
        } catch (Exception e) {
            return;
        }
        String viewerScope = regionScopeOf(prefs.getString(KEY_REGION, ""));
        List<String> seen = loadSeenIds(KEY_SEEN_ERRAND_IDS);
        JSONObject newest = null;
        long newestAt = 0;
        List<JSONObject> active = new ArrayList<>();
        for (int i = 0; i < arr.length(); i++) {
            JSONObject p = arr.optJSONObject(i);
            if (p == null) continue;
            if (!"open".equals(p.optString("status", ""))) continue;   // open 만 알림 (accepted 제외)
            long created = parseIsoMs(p.optString("created_at", ""));
            if (created <= 0) continue;
            String scope = regionScopeOf(p.optString("region", ""));
            if (!sameUrgentRegion(scope, viewerScope)) continue;       // 같은 지역만 (기본 지역 비면 전국)
            active.add(p);
            String id = p.optString("id", "");
            if (id.isEmpty() || seen.contains(id)) continue;
            if (newest == null || created > newestAt) {
                newest = p;
                newestAt = created;
            }
        }
        if (newest == null) return;
        // v2.19.1: 🔕 알림 받기/끄기 — 꺼짐이면 알림·진동·TTS 없이 '본 것'만 기록
        if (!prefs.getBoolean(KEY_ALERTS_ENABLED, true)) {
            for (JSONObject p : active) addSeenId(seen, p.optString("id", ""));
            addSeenId(seen, newest.optString("id", ""));
            saveSeenIds(KEY_SEEN_ERRAND_IDS, seen);
            return;
        }
        if (appForeground) return;   // 앱이 보이면 WebView JS 가 알린다 (JS 가 markErrandSeen 호출)

        // 밀린 심부름을 무더기로 울리지 않도록: 가장 최신 1건만 울리고 나머지 활성 글은 조용히 확인 처리
        for (JSONObject p : active) {
            long c = parseIsoMs(p.optString("created_at", ""));
            if (c <= newestAt) addSeenId(seen, p.optString("id", ""));
        }
        addSeenId(seen, newest.optString("id", ""));
        saveSeenIds(KEY_SEEN_ERRAND_IDS, seen);

        fireErrandAlert(newest);
    }

    private void fireErrandAlert(JSONObject errand) {
        try {
            if (!prefs.getBoolean(KEY_ALERTS_ENABLED, true)) return;   // v2.19.1: 🔕 알림 끄기
            String id = errand.optString("id", "");
            String region = errand.optString("region", "");
            String pickup = errand.optString("pickup", "");
            String dropoff = errand.optString("dropoff", "");
            int fee = errand.optInt("fee_krw", 0);
            String vehicle = errand.optString("vehicle_type", "any");
            String where = pickup.isEmpty() ? region : pickup;
            String feeText = String.format(Locale.US, "%,d원", fee);
            String route = pickup.isEmpty() ? "" : (pickup + (dropoff.isEmpty() ? "" : " → " + dropoff) + " · ");
            String text = route + "수고비 " + feeText;
            String title = "car".equals(vehicle) ? "🚗 차량 필요한 심부름" : "🙋 동네 심부름 요청";
            postHighNotification(NOTIF_ID_ERRAND, CHANNEL_ERRAND, title, text, NotificationCompat.CATEGORY_SOCIAL);
            vibrate(new long[]{0, 300, 150, 300});
            mainHandler.post(() -> speakNow("errand-" + (++ttsSeq), errandSpeechText(vehicle, where, fee), 1.0f, "normal"));
            // v2.25.8: 🙋 동네 심부름도 긴급처럼 맨 위 상단 팝업(긴급보다 조금 크게 · 12초)
            //   · 🔕 알림 끄기는 위에서 이미 return · 앱이 화면 앞이면(pollErrandOnce 에서 이미 return) WebView 상단 배너와 겹치지 않게 생략
            //   · SYSTEM_ALERT_WINDOW 권한이 있을 때만 · 화면이 꺼져 있으면 잠깐 깨워 바로 보이게
            if (!appForeground && canDrawOverlaysNow() && prefs.getBoolean(KEY_ALERTS_ENABLED, true)) {
                if (!isScreenOnAndUnlocked()) wakeScreenForOverlay();
                final JSONObject overlayPayload = errand;
                mainHandler.post(() -> showErrandOverlay(overlayPayload));
            }
            prefs.edit()
                    .putString(KEY_LAST_ERRAND_ALERT_ID, id)
                    .putLong(KEY_LAST_ERRAND_ALERT_AT, System.currentTimeMillis())
                    .apply();
        } catch (Exception ignored) {
        }
    }

    /** v2.19.0: "새 심부름 요청이 왔어요! 퇴계동, 수고비 10000원." · 차량 필요면 "차량 필요한 심부름이 왔어요!" 먼저 */
    static String errandSpeechText(String vehicle, String place, int fee) {
        String p = place == null ? "" : place.trim();
        String head = "car".equals(vehicle) ? "차량 필요한 심부름이 왔어요! " : "새 심부름 요청이 왔어요! ";
        if (p.isEmpty()) return head + "수고비 " + fee + "원.";
        return head + p + ", 수고비 " + fee + "원.";
    }

    private String httpPostJson(String urlStr, String anonKey, String jsonBody) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(urlStr);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            conn.setDoOutput(true);
            conn.setRequestProperty("Accept", "application/json");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setRequestProperty("apikey", anonKey);
            // sb_publishable_… 신형 키는 JWT 가 아니라 Authorization 에 넣지 않는다 (cloud.js 와 같은 규칙)
            if (anonKey != null && !anonKey.toLowerCase(Locale.ROOT).startsWith("sb_")) {
                conn.setRequestProperty("Authorization", "Bearer " + anonKey);
            }
            byte[] out = (jsonBody == null ? "{}" : jsonBody).getBytes("UTF-8");
            java.io.OutputStream os = conn.getOutputStream();
            os.write(out);
            os.flush();
            os.close();
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) return null;
            BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), "UTF-8"));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
            br.close();
            return sb.toString();
        } catch (Exception e) {
            return null;
        } finally {
            if (conn != null) {
                try {
                    conn.disconnect();
                } catch (Exception ignored) {
                }
            }
        }
    }

    private String httpGet(String urlStr, String anonKey) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(urlStr);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            conn.setRequestProperty("Accept", "application/json");
            conn.setRequestProperty("apikey", anonKey);
            // sb_publishable_… 신형 키는 JWT 가 아니라 Authorization 에 넣지 않는다 (cloud.js 와 같은 규칙)
            if (anonKey != null && !anonKey.toLowerCase(Locale.ROOT).startsWith("sb_")) {
                conn.setRequestProperty("Authorization", "Bearer " + anonKey);
            }
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) return null;
            BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), "UTF-8"));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
            br.close();
            return sb.toString();
        } catch (Exception e) {
            return null;
        } finally {
            if (conn != null) {
                try {
                    conn.disconnect();
                } catch (Exception ignored) {
                }
            }
        }
    }

    /* ── 긴급 확인 id 저장 ── */

    private List<String> loadSeenUrgentIds() {
        return loadSeenIds(KEY_SEEN_URGENT_IDS);
    }

    /** v2.25.13: 이 기기에서 방금 올린 긴급 글 id 목록(RiderNative.markOwnUrgentPost 가 own_urgent_ids 에 쓴다).
     *  10분이 지난 항목은 지우고 돌려준다. */
    private List<String> loadOwnUrgentIds(long now) {
        List<String> out = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(prefs.getString(KEY_OWN_URGENT_IDS, "[]"));
            JSONArray keep = new JSONArray();
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.optJSONObject(i);
                if (o == null) continue;
                String s = o.optString("id", "");
                long at = o.optLong("at", 0L);
                if (s.isEmpty()) continue;
                if (now - at >= OWN_URGENT_TTL_MS) continue;
                out.add(s);
                keep.put(o);
            }
            if (keep.length() != a.length()) prefs.edit().putString(KEY_OWN_URGENT_IDS, keep.toString()).apply();
        } catch (Exception ignored) {
        }
        return out;
    }

    private List<String> loadSeenIds(String prefKey) {
        List<String> out = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(prefs.getString(prefKey, "[]"));
            for (int i = 0; i < a.length(); i++) {
                String s = a.optString(i, "");
                if (!s.isEmpty()) out.add(s);
            }
        } catch (Exception ignored) {
        }
        return out;
    }

    private void addSeenId(List<String> seen, String id) {
        if (id == null || id.isEmpty()) return;
        seen.remove(id);
        seen.add(id);
        int max = Math.max(SEEN_URGENT_MAX, SEEN_ERRAND_MAX);
        while (seen.size() > max) seen.remove(0);
    }

    private void saveSeenUrgentIds(List<String> seen) {
        saveSeenIds(KEY_SEEN_URGENT_IDS, seen);
    }

    private void saveSeenIds(String prefKey, List<String> seen) {
        try {
            JSONArray a = new JSONArray();
            for (String s : seen) a.put(s);
            prefs.edit().putString(prefKey, a.toString()).apply();
        } catch (Exception ignored) {
        }
    }

    // v2.25.12: 알림 제목은 '긴급 알림' 하나 — 지역·'단속 알림'·'라이더 보이스' 같은 다른 제목을 붙이지 않는다
    //  (2026-12-27 사장님: "춘천 단속 알림도 뜨더라. 그거 빼 버리라니까." · "그냥 긴급 알림, 이렇게만 넣으라고.")
    static String urgentNotificationTitle(String body) {
        return "긴급 알림";
    }

    // v2.25.12: 옛 서버(send-urgent-push 구버전)가 빈 본문에 붙이던 자동 문구('긴급 단속 알림이 도착했어요'·'긴급 알림이에요'·제목만)는
    //   사장님 멘트가 아니므로 빈 본문으로 처리한다. 그 밖의 본문은 그대로 둔다.
    static String urgentBodyText(String body) {
        String s = body == null ? "" : body.replaceAll("\\s+", " ").trim();
        if (s.isEmpty()) return "";
        String plain = s;
        while (plain.startsWith("🚨")) plain = plain.substring(1).trim();
        if (plain.matches("(긴급\\s*)?(단속\\s*)?알림이에요\\.?")) return "";
        if (plain.matches("(긴급\\s*)?(단속\\s*)?알림이?\\s*도착했어요\\.?")) return "";
        if (plain.matches("(긴급\\s*)?(단속\\s*)?알림")) return "";
        return s;
    }

    // v2.25.9: 서비스 TTS 는 사장님이 불러 준 본문(body)만 그대로 읽는다 —
    //   "긴급 알림!"·"긴급 단속 알림!"·"에서 단속 중입니다."·"지금 확인하세요."·지역 덧붙임 전부 제거 (region 인자는 호환용으로 유지)
    static String urgentSpeechText(String region, String body) {
        return urgentBodyText(body);
    }

    /* ───────────────────────── 서비스 TTS (오디오 포커스 덕킹) ───────────────────────── */

    private int ttsGen = 0;   // v2.25.9: 재초기화 때 사라진 옛 TTS 인스턴스의 뒤늦은 콜백을 무시하기 위한 세대 번호

    private void initTts() {
        final int gen = ++ttsGen;
        ttsReady = false;
        ttsFailed = false;
        try {
            tts = new TextToSpeech(getApplicationContext(), status -> {
                if (gen != ttsGen) return;   // v2.25.9: 옛 엔진 콜백 무시
                if (status == TextToSpeech.SUCCESS && tts != null) {
                    try {
                        int r = tts.setLanguage(Locale.KOREAN);
                        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                            tts.setLanguage(Locale.KOREA);
                        }
                    } catch (Exception ignored) {
                    }
                    // v2.25.9: 알람 스트림(USAGE_ALARM) + 음성 콘텐츠 — 미디어 볼륨이 0이거나 화면이 꺼져 있어도 들리게.
                    //   설정이 실패하면 기본 오디오 속성으로 안전하게 폴백한다.
                    try {
                        tts.setAudioAttributes(new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_ALARM)
                                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                                .build());
                    } catch (Throwable ignored) {
                    }
                    try {
                        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                            @Override
                            public void onStart(String utteranceId) {
                                ttsBusyId = utteranceId;
                                ttsBusySince = System.currentTimeMillis();
                                ttsReinitStreak = 0;   // v2.25.9: 실제로 말이 시작됐으면 재초기화 연속 횟수 초기화
                            }

                            @Override
                            public void onDone(String utteranceId) {
                                finishTts(utteranceId);
                            }

                            @Override
                            public void onError(String utteranceId) {
                                finishTts(utteranceId);
                            }

                            @Override
                            public void onStop(String utteranceId, boolean interrupted) {
                                finishTts(utteranceId);
                            }
                        });
                    } catch (Exception ignored) {
                    }
                    ttsReady = true;
                    flushPendingTts();
                } else {
                    ttsFailed = true;
                }
            });
        } catch (Exception e) {
            ttsFailed = true;
        }
    }

    private void finishTts(String id) {
        if (id == null) return;
        if (id.equals(ttsBusyId)) {
            ttsBusyId = null;
            ttsBusyPriority = null;
            ttsBusySince = 0;
            RiderAudioFocus.release(this, ttsFocusToken);
            ttsFocusToken = null;
            releaseTtsWakeLock();   // v2.25.9: 완료/오류/중지 → 긴급 TTS 잠금 해제 (타임아웃 20초로도 자동 해제)
        }
    }

    private void flushPendingTts() {
        if (!ttsReady || pendingTts.isEmpty()) return;
        List<String[]> copy = new ArrayList<>(pendingTts);
        pendingTts.clear();
        for (String[] q : copy) {
            if (q.length >= 4) speakNow(q[0], q[1], parseFloatSafe(q[2], 1.0f), q[3]);
        }
        pendingTts.clear();
    }

    private static float parseFloatSafe(String s, float def) {
        try {
            return Float.parseFloat(s);
        } catch (Exception e) {
            return def;
        }
    }

    /** v2.25.9: 진단용 — 마지막 긴급 TTS 상태(ok / queued / reinit / err)를 prefs 에만 남긴다 (화면 스위치 추가 없음) */
    private void setUrgentTtsState(String state) {
        try {
            prefs.edit()
                    .putString(KEY_LAST_URGENT_TTS_STATE, state)
                    .putLong(KEY_LAST_URGENT_TTS_STATE_AT, System.currentTimeMillis())
                    .apply();
        } catch (Exception ignored) {
        }
    }

    private void queuePendingTts(String utterId, String text, float rate, String priority) {
        for (int i = 0; i < pendingTts.size(); i++) {
            String[] q = pendingTts.get(i);
            if (q != null && q.length >= 4 && utterId != null && utterId.equals(q[0])) { pendingTts.remove(i); break; }
        }
        pendingTts.add(new String[]{utterId, text, String.valueOf(rate), priority == null ? "normal" : priority});
        while (pendingTts.size() > PENDING_TTS_MAX) pendingTts.remove(0);
    }

    /** v2.25.9: 절전 등으로 끊긴 TTS 엔진 1회 재초기화 — 30초 쿨다운 + 연속 3회 상한(5분 지나면 초기화)으로 무한 루프 방지 */
    private boolean reinitTtsIfAllowed(String state) {
        long now = System.currentTimeMillis();
        if (lastTtsReinitAt > 0 && (now - lastTtsReinitAt) > 300_000L) ttsReinitStreak = 0;
        if (lastTtsReinitAt > 0 && (now - lastTtsReinitAt) < TTS_REINIT_COOLDOWN_MS) return false;
        if (ttsReinitStreak >= TTS_REINIT_MAX_STREAK) return false;
        lastTtsReinitAt = now;
        ttsReinitStreak++;
        ttsReady = false;
        ttsFailed = false;
        try {
            if (tts != null) {
                try { tts.stop(); } catch (Exception ignored) {
                }
                try { tts.shutdown(); } catch (Exception ignored) {
                }
            }
        } catch (Exception ignored) {
        }
        tts = null;
        if (state != null && !state.isEmpty()) setUrgentTtsState(state);
        initTts();
        return true;
    }

    private void acquireTtsWakeLock() {
        try {
            if (ttsWakeLock == null) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm == null) return;
                ttsWakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, URGENT_TTS_WAKE_TAG);
                ttsWakeLock.setReferenceCounted(false);
            }
            ttsWakeLock.acquire(URGENT_TTS_WAKE_MS);
        } catch (Throwable ignored) {
        }
    }

    private void releaseTtsWakeLock() {
        try {
            if (ttsWakeLock != null && ttsWakeLock.isHeld()) ttsWakeLock.release();
        } catch (Throwable ignored) {
        }
    }

    private void speakNow(String utterId, String text, float rate, String priority) {
        if (text == null || text.trim().isEmpty()) return;
        final String pri = priority == null ? "normal" : priority;
        final boolean urgent = "urgent".equals(pri);
        if (!ttsReady || ttsFailed || tts == null) {
            // v2.25.9: 엔진이 준비 전이거나(ttsReady=false) 끊겼을 때(ttsFailed=true · tts=null) — 대기열에 넣고 1회 재초기화 뒤 재시도
            queuePendingTts(utterId, text, rate, pri);
            if (urgent) setUrgentTtsState("queued");
            reinitTtsIfAllowed(urgent ? "reinit" : "");
            return;
        }
        try {
            long now = System.currentTimeMillis();
            boolean busyActive = ttsBusyId != null && (now - ttsBusySince) < 15000L;
            int queueMode;
            if ("urgent".equals(pri)) {
                queueMode = TextToSpeech.QUEUE_FLUSH;
            } else if ("rear".equals(pri)) {
                queueMode = (busyActive && "urgent".equals(ttsBusyPriority)) ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH;
            } else {
                queueMode = busyActive ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH;
            }
            if (ttsFocusToken == null) {
                ttsFocusToken = RiderAudioFocus.request(this, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
            }
            // v2.25.9: 화면 꺼짐·잠금 상태에서 TTS 가 잘리지 않게 긴급 낭독 동안만 CPU 잠금(최대 20초 · finishTts 에서 해제)
            if (urgent) acquireTtsWakeLock();
            Bundle params = new Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
            // v2.25.9: 알람 스트림 — 미디어 볼륨이 0이어도 들리게 (TTS 엔진 호환을 위해 KEY_PARAM_STREAM 도 함께)
            params.putInt(TextToSpeech.Engine.KEY_PARAM_STREAM, AudioManager.STREAM_ALARM);
            float r = Math.max(0.5f, Math.min(2.0f, rate));
            tts.setSpeechRate(r);
            ttsBusyId = utterId;
            ttsBusyPriority = pri;
            ttsBusySince = now;
            int res = tts.speak(text, queueMode, params, utterId);
            if (res == TextToSpeech.ERROR) {
                // v2.25.9: speak() 가 ERROR → 끊긴 엔진으로 보고 대기열에 넣은 뒤 1회 재초기화
                ttsReady = false;
                ttsBusyId = null;
                ttsBusyPriority = null;
                ttsBusySince = 0;
                releaseTtsWakeLock();
                RiderAudioFocus.release(this, ttsFocusToken);
                ttsFocusToken = null;
                queuePendingTts(utterId, text, rate, pri);
                if (urgent) setUrgentTtsState("err");
                reinitTtsIfAllowed(urgent ? "reinit" : "");
                return;
            }
            if (urgent) setUrgentTtsState("ok");
        } catch (Exception e) {
            ttsReady = false;
            ttsBusyId = null;
            ttsBusyPriority = null;
            ttsBusySince = 0;
            releaseTtsWakeLock();
            queuePendingTts(utterId, text, rate, pri);
            if (urgent) setUrgentTtsState("err");
            reinitTtsIfAllowed(urgent ? "reinit" : "");
        }
    }

    /* ───────────────────────── 지역 범위 (app.js regionScopeOf 포팅) ───────────────────────── */

    private static final String[][] REGION_WIDE = {
            {"서울", "서울특별시", "서울시", "서울"},
            {"부산", "부산광역시", "부산시", "부산"},
            {"대구", "대구광역시", "대구시", "대구"},
            {"인천", "인천광역시", "인천시", "인천"},
            {"광주", "광주광역시", "광주시", "광주"},
            {"대전", "대전광역시", "대전시", "대전"},
            {"울산", "울산광역시", "울산시", "울산"},
            {"세종", "세종특별자치시", "세종시", "세종"},
            {"제주", "제주특별자치도", "제주도", "제주시", "제주"}
    };

    private static final String[] REGION_PROVINCES = {
            "강원특별자치도", "강원도", "강원", "경기도", "경기", "충청북도", "충북", "충청남도", "충남",
            "전북특별자치도", "전라북도", "전북", "전라남도", "전남", "경상북도", "경북", "경상남도", "경남"
    };

    private static final String REGION_CITY_NAMES =
            "춘천 원주 강릉 동해 태백 속초 삼척 홍천 횡성 영월 평창 정선 철원 화천 양구 인제 고성 양양 " +
            "수원 고양 용인 성남 부천 화성 안산 남양주 안양 평택 시흥 파주 의정부 김포 광주 하남 오산 이천 안성 구리 포천 의왕 여주 양평 동두천 과천 가평 연천 " +
            "청주 충주 제천 보은 옥천 영동 증평 진천 괴산 음성 단양 " +
            "천안 공주 보령 아산 서산 논산 계룡 당진 금산 부여 서천 청양 홍성 예산 태안 " +
            "전주 군산 익산 정읍 남원 김제 완주 진안 무주 장수 임실 순창 고창 부안 " +
            "목포 여수 순천 나주 광양 담양 곡성 구례 고흥 보성 화순 장흥 강진 해남 영암 무안 함평 영광 장성 완도 진도 신안 " +
            "포항 경주 김천 안동 구미 영주 영천 상주 문경 경산 군위 의성 청송 영양 영덕 청도 고령 성주 칠곡 예천 봉화 울진 울릉 " +
            "창원 진주 통영 사천 김해 밀양 거제 양산 의령 함안 창녕 남해 하동 산청 함양 거창 합천 " +
            "서귀포";

    static String regionScopeOf(String raw) {
        String s = raw == null ? "" : raw;
        s = s.replaceAll("[·•・,，/|()\\[\\]]+", " ").replaceAll("\\s+", " ").trim();
        if (s.isEmpty()) return "";
        String first = s.split(" ")[0];
        // 광역시·특별시·도
        for (String[] wide : REGION_WIDE) {
            for (int j = 1; j < wide.length; j++) {
                String alias = wide[j];
                boolean eq = first.equals(alias);
                if (!eq && j == 1 && wide.length == 4 && first.equals(wide[3])) eq = true;   // JS: aliases[2] (짧은 이름)
                if (eq) return wide[0];
            }
            for (int j = 1; j < wide.length; j++) {
                String alias = wide[j];
                if (alias.length() >= 3 && first.startsWith(alias)) return wide[0];
            }
        }
        String rest = s;
        for (String pv : REGION_PROVINCES) {
            if (rest.startsWith(pv)) {
                String tail = rest.substring(pv.length());
                if (pv.length() >= 2 && (tail.isEmpty() || tail.startsWith(" ") || tail.matches("^[가-힣]+(시|군).*"))) {
                    rest = tail.replaceFirst("^\\s+", "");
                    break;
                }
            }
        }
        if (rest.isEmpty()) return "";
        String[] tokens = rest.split(" ");
        String t0 = tokens.length > 0 ? tokens[0] : "";
        if (t0.length() >= 2 && (t0.endsWith("시") || t0.endsWith("군"))) {
            return t0.substring(0, t0.length() - 1);
        }
        String[] names = REGION_CITY_NAMES.split(" ");
        for (String n : names) {
            if (t0.equals(n)) return t0;
        }
        boolean t0Dong = t0.matches(".*(동|읍|면|가)$");
        if (tokens.length >= 2 && t0.length() >= 2 && !t0Dong && tokens[1].length() >= 2 && tokens[1].matches(".*(동|읍|면|가)$")) {
            return t0;
        }
        return "";
    }

    static boolean sameUrgentRegion(String postScope, String viewerScope) {
        String a = postScope == null ? "" : postScope.trim();
        String b = viewerScope == null ? "" : viewerScope.trim();
        if (a.isEmpty() || b.isEmpty()) return true;
        return a.equals(b);
    }

    /* ───────────────────────── 시간 파싱 (ISO 8601 → ms) ───────────────────────── */

    static long parseIsoMs(String s) {
        if (s == null) return 0;
        String t = s.trim();
        if (t.isEmpty()) return 0;
        t = t.replaceFirst("\\.\\d+", "");
        if (t.endsWith("Z") || t.endsWith("z")) {
            t = t.substring(0, t.length() - 1) + "+0000";
        } else {
            t = t.replaceFirst("([+-]\\d{2}):(\\d{2})$", "$1$2");
        }
        String[] patterns = {"yyyy-MM-dd'T'HH:mm:ssZ", "yyyy-MM-dd'T'HH:mm:ss", "yyyy-MM-dd HH:mm:ss"};
        for (String pat : patterns) {
            try {
                SimpleDateFormat f = new SimpleDateFormat(pat, Locale.US);
                f.setTimeZone(TimeZone.getTimeZone("UTC"));
                Date d = f.parse(t);
                if (d != null) return d.getTime();
            } catch (Exception ignored) {
            }
        }
        return 0;
    }

    /* ───────────────────────── 정적 도우미 (플러그인에서 호출) ───────────────────────── */

    public static void reloadIfRunning(Context ctx) {
        try {
            SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            if (!p.getBoolean(KEY_RUNNING, false)) return;
            Intent i = new Intent(ctx, RiderMonitorService.class).setAction(ACTION_RELOAD);
            ctx.startService(i);
        } catch (Exception ignored) {
        }
    }
}
