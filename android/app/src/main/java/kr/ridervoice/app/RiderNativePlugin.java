package kr.ridervoice.app;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * v2.18.0 라이더 보이스 — 커스텀 Capacitor 로컬 플러그인 "RiderNative".
 * (MainActivity.onCreate() 에서 super.onCreate 전에 registerPlugin(RiderNativePlugin.class) 로 등록)
 *
 * ① 네이티브 음성 인식 (SpeechRecognizer)
 *      startSpeech({lang, maxResults, silenceMs}) · stopSpeech({abort}) · checkSpeechSupport()
 *      이벤트: speechPartial {text} · speechFinal {text, alternatives[], confidences[]} · speechRms {rmsdB}
 *              speechState {state: ready|sound|speech|end} · speechError {code, label}
 * ② 네이티브 TextToSpeech (한국어 · 오디오 포커스 덕킹 AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
 *      speak({text, rate, priority: rear|urgent|normal, id}) · stopSpeak()
 *      이벤트: speakStart {id, priority} · speakDone {id, ok}
 * ③ 전경 서비스 제어
 *      startMonitor({supabaseUrl, supabaseAnonKey, rearEnabled, urgentEnabled, region, radiusM}) · stopMonitor()
 *      getMonitorStatus() · updateMonitorConfig(...) · requestIgnoreBatteryOptimizations()
 * ④ 이중 울림 방지 동기화
 *      notifyRearFromWeb({camId}) · markUrgentSeen({id}) · markErrandSeen({id}) (v2.19.0 🙋 동네 심부름)
 * ⑤ v2.20.0 🗺️ 오늘 동선 — drainTrackPoints() : RiderMonitorService 가 화면 꺼짐 동안 모아 둔 GPS 좌표([[lat,lng,t],...])를
 *      반환하고 비운다. 웹앱이 앱 실행/포그라운드 복귀/오늘 동선 시트 열기 시 호출해 오늘 동선에 합친다.
 */
@CapacitorPlugin(
        name = "RiderNative",
        permissions = {
                @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }),
                @Permission(alias = "location", strings = { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }),
                @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
        }
)
public class RiderNativePlugin extends Plugin {

    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    /* ── 음성 인식 ── */
    private SpeechRecognizer recognizer = null;
    private int speechGen = 0;
    private Object speechFocusToken = null;

    /* ── TTS ── */
    private TextToSpeech tts = null;
    private boolean ttsReady = false;
    private boolean ttsFailed = false;
    private final List<String[]> pendingTts = new ArrayList<>();   // {id, text, rate, priority}
    private final Map<String, String> ttsPriorityById = new HashMap<>();
    private String ttsBusyId = null;
    private String ttsBusyPriority = null;
    private long ttsBusySince = 0;
    private Object ttsFocusToken = null;

    @Override
    public void load() {
        mainHandler.post(this::initTts);
    }

    /* ───────────────────────── 권한 도우미 ───────────────────────── */

    private boolean granted(String perm) {
        try {
            return ContextCompat.checkSelfPermission(getContext(), perm) == PackageManager.PERMISSION_GRANTED;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean hasLocationPermission() {
        return granted(Manifest.permission.ACCESS_FINE_LOCATION) || granted(Manifest.permission.ACCESS_COARSE_LOCATION);
    }

    /** v2.25.4: 정확한 위치(ACCESS_FINE_LOCATION) 단독 확인 — COARSE 만 허용이면 GPS 요청이 막혀 동선이 안 쌓인다 */
    private boolean hasFineLocationPermission() {
        return granted(Manifest.permission.ACCESS_FINE_LOCATION);
    }

    private boolean hasNotificationPermission() {
        if (Build.VERSION.SDK_INT < 33) return true;
        return granted(Manifest.permission.POST_NOTIFICATIONS);
    }

    /* ═════════════════════════ ① 네이티브 음성 인식 ═════════════════════════ */

    @PluginMethod
    public void checkSpeechSupport(PluginCall call) {
        boolean available;
        try {
            available = SpeechRecognizer.isRecognitionAvailable(getContext());
        } catch (Exception e) {
            available = false;
        }
        JSObject r = new JSObject();
        r.put("available", available);
        r.put("engine", "android-speech-recognizer");
        call.resolve(r);
    }

    @PluginMethod
    public void startSpeech(final PluginCall call) {
        if (!granted(Manifest.permission.RECORD_AUDIO)) {
            requestPermissionForAlias("microphone", call, "microphonePermissionCallback");
            return;
        }
        doStartSpeech(call);
    }

    @PermissionCallback
    private void microphonePermissionCallback(PluginCall call) {
        if (granted(Manifest.permission.RECORD_AUDIO)) {
            doStartSpeech(call);
        } else {
            JSObject r = new JSObject();
            r.put("started", false);
            r.put("available", true);
            r.put("reason", "permission_microphone");
            call.resolve(r);
        }
    }

    private void doStartSpeech(PluginCall call) {
        String lang = call.getString("lang", "ko-KR");
        if (lang == null || lang.trim().isEmpty()) lang = "ko-KR";
        Integer maxRes = call.getInt("maxResults", 8);
        int maxAlt = Math.max(1, Math.min(10, maxRes == null ? 8 : maxRes));
        Integer silence = call.getInt("silenceMs", 2200);
        // v2.25.4: 긴급 말하기는 5000ms 까지 허용 — 상한 6000 → 8000
        int silenceMs = Math.max(800, Math.min(8000, silence == null ? 2200 : silence));

        final Context ctx = getContext();
        boolean available;
        try {
            available = SpeechRecognizer.isRecognitionAvailable(ctx);
        } catch (Exception e) {
            available = false;
        }
        if (!available) {
            JSObject r = new JSObject();
            r.put("started", false);
            r.put("available", false);
            r.put("reason", "unavailable");
            call.resolve(r);
            return;
        }
        final String flang = lang;
        final int fmax = maxAlt;
        final int fsilence = silenceMs;
        mainHandler.post(() -> startSpeechOnMain(call, flang, fmax, fsilence));
    }

    private void startSpeechOnMain(PluginCall call, String lang, int maxAlt, int silenceMs) {
        try {
            destroySpeech();
            final int gen = ++speechGen;
            recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
            if (recognizer == null) {
                JSObject r = new JSObject();
                r.put("started", false);
                r.put("available", false);
                r.put("reason", "unavailable");
                call.resolve(r);
                return;
            }
            recognizer.setRecognitionListener(new RecognitionListener() {
                @Override
                public void onReadyForSpeech(Bundle params) {
                    if (gen != speechGen) return;
                    emitSpeechState("ready");
                }

                @Override
                public void onBeginningOfSpeech() {
                    if (gen != speechGen) return;
                    emitSpeechState("speech");
                }

                @Override
                public void onRmsChanged(float rmsdB) {
                    if (gen != speechGen) return;
                    JSObject d = new JSObject();
                    d.put("rmsdB", (double) rmsdB);
                    notifyListeners("speechRms", d);
                }

                @Override
                public void onBufferReceived(byte[] buffer) {}

                @Override
                public void onEndOfSpeech() {
                    if (gen != speechGen) return;
                    emitSpeechState("end");
                }

                @Override
                public void onError(int error) {
                    if (gen != speechGen) return;
                    String code = mapSpeechError(error);
                    JSObject d = new JSObject();
                    d.put("code", code);
                    d.put("label", speechErrorLabel(code));
                    notifyListeners("speechError", d);
                    emitSpeechState("end");
                    cleanupSpeech(gen);
                }

                @Override
                public void onResults(Bundle results) {
                    if (gen != speechGen) return;
                    ArrayList<String> list = results != null ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                    float[] conf = results != null ? results.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES) : null;
                    JSArray arr = new JSArray();
                    JSArray confArr = new JSArray();
                    String best = "";
                    if (list != null) {
                        try {
                            for (int i = 0; i < list.size(); i++) {
                                String s = list.get(i);
                                if (s == null) s = "";
                                if (i == 0) best = s;
                                arr.put(s);
                                if (conf != null && i < conf.length) confArr.put((double) conf[i]);
                                else confArr.put(-1.0);
                            }
                        } catch (Exception ignored) {
                        }
                    }
                    JSObject d = new JSObject();
                    d.put("text", best);
                    d.put("alternatives", arr);
                    d.put("confidences", confArr);
                    notifyListeners("speechFinal", d);
                    emitSpeechState("end");
                    cleanupSpeech(gen);
                }

                @Override
                public void onPartialResults(Bundle partialResults) {
                    if (gen != speechGen) return;
                    ArrayList<String> list = partialResults != null ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                    String best = (list != null && !list.isEmpty() && list.get(0) != null) ? list.get(0) : "";
                    if (!best.isEmpty()) {
                        JSObject d = new JSObject();
                        d.put("text", best);
                        notifyListeners("speechPartial", d);
                    }
                }

                @Override
                public void onEvent(int eventType, Bundle params) {}
            });
            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
            intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, maxAlt);
            // v2.25.4: 긴급 발화(silenceMs >= 4000 · 5000)는 짧은 헛기침·숨소리에 1초 만에 끊기지 않게 최소 길이도 2.5초로
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, silenceMs >= 4000 ? 2500L : 1000L);
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, (long) silenceMs);
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, (long) Math.max(3000, silenceMs + 1200));
            intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName());
            speechFocusToken = RiderAudioFocus.request(getContext(), AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE);
            recognizer.startListening(intent);
            JSObject r = new JSObject();
            r.put("started", true);
            r.put("available", true);
            call.resolve(r);
        } catch (Exception e) {
            cleanupSpeech(speechGen);
            JSObject r = new JSObject();
            r.put("started", false);
            r.put("available", true);
            r.put("reason", "start_failed");
            r.put("message", String.valueOf(e.getMessage()));
            call.resolve(r);
        }
    }

    private void emitSpeechState(String state) {
        JSObject d = new JSObject();
        d.put("state", state);
        notifyListeners("speechState", d);
    }

    private void cleanupSpeech(int gen) {
        if (gen != speechGen) return;
        speechGen++;
        try {
            if (recognizer != null) recognizer.destroy();
        } catch (Exception ignored) {
        }
        recognizer = null;
        RiderAudioFocus.release(getContext(), speechFocusToken);
        speechFocusToken = null;
    }

    private void destroySpeech() {
        speechGen++;
        try {
            if (recognizer != null) {
                recognizer.cancel();
                recognizer.destroy();
            }
        } catch (Exception ignored) {
        }
        recognizer = null;
        RiderAudioFocus.release(getContext(), speechFocusToken);
        speechFocusToken = null;
    }

    @PluginMethod
    public void stopSpeech(final PluginCall call) {
        final boolean abort = Boolean.TRUE.equals(call.getBoolean("abort", false));
        mainHandler.post(() -> {
            try {
                if (abort) {
                    destroySpeech();
                } else if (recognizer != null) {
                    recognizer.stopListening();
                }
            } catch (Exception ignored) {
            }
            call.resolve(new JSObject().put("ok", true));
        });
    }

    private static String mapSpeechError(int error) {
        switch (error) {
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
            case SpeechRecognizer.ERROR_NO_MATCH:
                return "no-speech";
            case SpeechRecognizer.ERROR_AUDIO:
                return "audio-capture";
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "not-allowed";
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_SERVER:
            case SpeechRecognizer.ERROR_SERVER_DISCONNECTED:
            case SpeechRecognizer.ERROR_TOO_MANY_REQUESTS:
                return "network";
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                return "aborted";
            case SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED:
            case SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE:
                return "language-not-supported";
            default:
                return "unknown";
        }
    }

    private static String speechErrorLabel(String code) {
        if ("no-speech".equals(code)) return "잘 안 들렸어요. 다시 말씀해 주세요.";
        if ("not-allowed".equals(code)) return "마이크 권한이 필요해요.";
        if ("audio-capture".equals(code)) return "마이크를 찾을 수 없어요.";
        if ("network".equals(code)) return "인터넷 연결을 확인해 주세요.";
        if ("language-not-supported".equals(code)) return "한국어 음성 인식을 지원하지 않아요.";
        if ("aborted".equals(code)) return "음성 인식이 취소됐어요.";
        return "음성 인식 오류";
    }

    /* ═════════════════════════ ② 네이티브 TTS ═════════════════════════ */

    private void initTts() {
        if (tts != null) return;
        try {
            tts = new TextToSpeech(getContext().getApplicationContext(), status -> {
                if (status == TextToSpeech.SUCCESS && tts != null) {
                    try {
                        int r = tts.setLanguage(Locale.KOREAN);
                        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                            tts.setLanguage(Locale.KOREA);
                        }
                    } catch (Exception ignored) {
                    }
                    try {
                        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                            @Override
                            public void onStart(String utteranceId) {
                                markTtsBusy(utteranceId);
                                JSObject d = new JSObject();
                                d.put("id", utteranceId == null ? "" : utteranceId);
                                d.put("priority", ttsBusyPriority == null ? "normal" : ttsBusyPriority);
                                notifyListeners("speakStart", d);
                            }

                            @Override
                            public void onDone(String utteranceId) {
                                finishTts(utteranceId, true);
                            }

                            @Override
                            public void onError(String utteranceId) {
                                finishTts(utteranceId, false);
                            }

                            @Override
                            public void onStop(String utteranceId, boolean interrupted) {
                                finishTts(utteranceId, false);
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

    private void markTtsBusy(String id) {
        if (id == null) return;
        ttsBusyId = id;
        String pr = ttsPriorityById.get(id);
        ttsBusyPriority = pr != null ? pr : "normal";
        ttsBusySince = System.currentTimeMillis();
    }

    private void finishTts(String id, boolean ok) {
        if (id == null) return;
        if (id.equals(ttsBusyId)) {
            ttsBusyId = null;
            ttsBusyPriority = null;
            ttsBusySince = 0;
            RiderAudioFocus.release(getContext(), ttsFocusToken);
            ttsFocusToken = null;
        }
        ttsPriorityById.remove(id);
        JSObject d = new JSObject();
        d.put("id", id);
        d.put("ok", ok);
        notifyListeners("speakDone", d);
    }

    private void flushPendingTts() {
        if (!ttsReady || pendingTts.isEmpty()) return;
        List<String[]> copy = new ArrayList<>(pendingTts);
        pendingTts.clear();
        for (String[] q : copy) {
            if (q.length >= 4) speakNow(q[0], q[1], parseFloatSafe(q[2], 1.0f), q[3]);
        }
    }

    private static float parseFloatSafe(String s, float def) {
        try {
            return Float.parseFloat(s);
        } catch (Exception e) {
            return def;
        }
    }

    @PluginMethod
    public void speak(final PluginCall call) {
        String text = call.getString("text", "");
        Double rateD = call.getDouble("rate", 1.0);
        float rate = rateD == null ? 1.0f : rateD.floatValue();
        String priority = call.getString("priority", "normal");
        if (priority == null) priority = "normal";
        String id = call.getString("id", "");
        if (id == null || id.isEmpty()) id = "tts-" + System.currentTimeMillis();
        JSObject r = new JSObject();
        r.put("ok", true);
        r.put("id", id);
        call.resolve(r);
        final String fid = id;
        final String ftext = text == null ? "" : text;
        final float frate = rate;
        final String fprio = priority;
        mainHandler.post(() -> {
            if (tts == null) initTts();
            if (ttsFailed) {
                JSObject d = new JSObject();
                d.put("id", fid);
                d.put("ok", false);
                notifyListeners("speakDone", d);
                return;
            }
            if (!ttsReady) {
                pendingTts.add(new String[]{fid, ftext, String.valueOf(frate), fprio});
                return;
            }
            speakNow(fid, ftext, frate, fprio);
        });
    }

    private void speakNow(String id, String text, float rate, String priority) {
        if (text == null || text.trim().isEmpty()) {
            JSObject d = new JSObject();
            d.put("id", id);
            d.put("ok", false);
            notifyListeners("speakDone", d);
            return;
        }
        if (ttsFailed || tts == null) {
            JSObject d = new JSObject();
            d.put("id", id);
            d.put("ok", false);
            notifyListeners("speakDone", d);
            return;
        }
        if (!ttsReady) {
            pendingTts.add(new String[]{id, text, String.valueOf(rate), priority});
            return;
        }
        try {
            long now = System.currentTimeMillis();
            boolean busyActive = ttsBusyId != null && (now - ttsBusySince) < 15000L;
            int queueMode;
            if ("urgent".equals(priority)) {
                // 긴급은 항상 먼저 — 지금 말하는 안내를 끊는다
                queueMode = TextToSpeech.QUEUE_FLUSH;
            } else if ("rear".equals(priority)) {
                // 후면 안내: 긴급이 말하는 중(15초 이내)이면 양보(QUEUE_ADD), 일반 안내는 끊는다
                queueMode = (busyActive && "urgent".equals(ttsBusyPriority)) ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH;
            } else {
                // 일반 안내는 긴급·후면(15초 가드)을 끊지 않는다
                queueMode = busyActive ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH;
            }
            if (ttsFocusToken == null) {
                ttsFocusToken = RiderAudioFocus.request(getContext(), AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
            }
            Bundle params = new Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
            float r = Math.max(0.5f, Math.min(2.0f, rate));
            tts.setSpeechRate(r);
            ttsPriorityById.put(id, priority);
            ttsBusyId = id;
            ttsBusyPriority = priority;
            ttsBusySince = now;
            tts.speak(text, queueMode, params, id);
        } catch (Exception e) {
            JSObject d = new JSObject();
            d.put("id", id);
            d.put("ok", false);
            notifyListeners("speakDone", d);
        }
    }

    @PluginMethod
    public void stopSpeak(final PluginCall call) {
        mainHandler.post(() -> {
            try {
                pendingTts.clear();
                if (tts != null) tts.stop();
                String id = ttsBusyId;
                ttsBusyId = null;
                ttsBusyPriority = null;
                ttsBusySince = 0;
                RiderAudioFocus.release(getContext(), ttsFocusToken);
                ttsFocusToken = null;
                if (id != null) {
                    JSObject d = new JSObject();
                    d.put("id", id);
                    d.put("ok", false);
                    notifyListeners("speakDone", d);
                }
            } catch (Exception ignored) {
            }
            call.resolve(new JSObject().put("ok", true));
        });
    }

    /* ═════════════════════════ ③ 전경 서비스 ═════════════════════════ */

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(RiderMonitorService.PREFS, Context.MODE_PRIVATE);
    }

    private void applyMonitorConfig(PluginCall call) {
        SharedPreferences.Editor e = prefs().edit();
        if (call.hasOption("supabaseUrl")) e.putString(RiderMonitorService.KEY_SUPA_URL, String.valueOf(call.getString("supabaseUrl", "")).trim());
        if (call.hasOption("supabaseAnonKey")) e.putString(RiderMonitorService.KEY_SUPA_KEY, String.valueOf(call.getString("supabaseAnonKey", "")).trim());
        if (call.hasOption("rearEnabled")) e.putBoolean(RiderMonitorService.KEY_REAR_ENABLED, Boolean.TRUE.equals(call.getBoolean("rearEnabled", true)));
        if (call.hasOption("urgentEnabled")) e.putBoolean(RiderMonitorService.KEY_URGENT_ENABLED, Boolean.TRUE.equals(call.getBoolean("urgentEnabled", true)));
        // v2.19.1: 🔔 알림 받기/끄기 마스터 (꺼짐이면 긴급·심부름 알림을 내지 않는다 · 후면 카메라 알림은 별도 rearEnabled)
        if (call.hasOption("alertsEnabled")) e.putBoolean(RiderMonitorService.KEY_ALERTS_ENABLED, Boolean.TRUE.equals(call.getBoolean("alertsEnabled", true)));
        if (call.hasOption("region")) e.putString(RiderMonitorService.KEY_REGION, String.valueOf(call.getString("region", "")).trim());
        // v2.18.0: 사장님 지시 — 후면 카메라 알림 거리는 300m 고정 (앱이 보낸 radiusM 값과 상관없이 300)
        e.putInt(RiderMonitorService.KEY_RADIUS_M, RearCameraMonitor.DEFAULT_RADIUS_M);
        e.apply();
    }

    @PluginMethod
    public void startMonitor(final PluginCall call) {
        applyMonitorConfig(call);
        if (Build.VERSION.SDK_INT >= 33 && !hasNotificationPermission()) {
            requestPermissionForAlias("notifications", call, "notificationsPermissionCallback");
            return;
        }
        continueStartMonitorLocation(call);
    }

    @PermissionCallback
    private void notificationsPermissionCallback(PluginCall call) {
        // 알림 권한을 거부해도 감시 자체는 시작한다 (알림만 보이지 않음)
        continueStartMonitorLocation(call);
    }

    private void continueStartMonitorLocation(PluginCall call) {
        if (!hasLocationPermission()) {
            requestPermissionForAlias("location", call, "locationPermissionCallback");
            return;
        }
        beginMonitorService(call);
    }

    @PermissionCallback
    private void locationPermissionCallback(PluginCall call) {
        beginMonitorService(call);
    }

    private void beginMonitorService(PluginCall call) {
        JSObject r = new JSObject();
        if (!hasLocationPermission()) {
            r.put("running", false);
            r.put("reason", "permission_location");
            r.put("hasLocationPermission", false);
            r.put("hasNotificationPermission", hasNotificationPermission());
            call.resolve(r);
            return;
        }
        try {
            Intent i = new Intent(getContext(), RiderMonitorService.class);
            i.setAction(RiderMonitorService.ACTION_START);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ContextCompat.startForegroundService(getContext(), i);
            } else {
                getContext().startService(i);
            }
            JSObject st = buildStatusObject();
            st.put("running", true);
            call.resolve(st);
        } catch (Exception e) {
            r.put("running", false);
            r.put("reason", "start_failed");
            r.put("message", String.valueOf(e.getMessage()));
            call.resolve(r);
        }
    }

    @PluginMethod
    public void stopMonitor(PluginCall call) {
        try {
            getContext().stopService(new Intent(getContext(), RiderMonitorService.class));
        } catch (Exception ignored) {
        }
        prefs().edit().putBoolean(RiderMonitorService.KEY_RUNNING, false).apply();
        JSObject r = buildStatusObject();
        r.put("running", false);
        call.resolve(r);
    }

    @PluginMethod
    public void updateMonitorConfig(PluginCall call) {
        applyMonitorConfig(call);
        try {
            RiderMonitorService.reloadIfRunning(getContext());
        } catch (Exception ignored) {
        }
        call.resolve(new JSObject().put("ok", true));
    }

    @PluginMethod
    public void getMonitorStatus(PluginCall call) {
        // v2.25.4: running 은 영구 저장값이 아니라 실제 서비스 생존 여부(isServiceRunning) — 삼성 절전·OS 강제 종료 뒤 거짓 "켜짐" 방지
        call.resolve(buildStatusObject());
    }

    private JSObject buildStatusObject() {
        SharedPreferences p = prefs();
        JSObject o = new JSObject();
        o.put("running", RiderMonitorService.isServiceRunning());
        o.put("prefRunning", p.getBoolean(RiderMonitorService.KEY_RUNNING, false));
        o.put("rearEnabled", p.getBoolean(RiderMonitorService.KEY_REAR_ENABLED, true));
        o.put("urgentEnabled", p.getBoolean(RiderMonitorService.KEY_URGENT_ENABLED, true));
        o.put("alertsEnabled", p.getBoolean(RiderMonitorService.KEY_ALERTS_ENABLED, true));   // v2.19.1: 🔔 알림 받기/끄기
        o.put("region", p.getString(RiderMonitorService.KEY_REGION, ""));
        o.put("radiusM", RearCameraMonitor.DEFAULT_RADIUS_M);   // v2.18.0: 300m 고정
        o.put("hasLocationPermission", hasLocationPermission());
        o.put("hasFineLocationPermission", hasFineLocationPermission());   // v2.25.4: ACCESS_FINE_LOCATION 단독 — COARSE 만이면 동선이 안 쌓인다
        o.put("locationRegistered", RiderMonitorService.isLocationRegistered());   // v2.25.4: 지금 위치 업데이트가 실제로 등록되어 있는지
        o.put("locationIssue", !hasFineLocationPermission() ? (hasLocationPermission() ? "coarse_only" : "no_permission") : "");   // v2.25.4
        o.put("pendingTrackCount", RiderMonitorService.pendingTrackPointCount(p));   // v2.25.4: 서비스에 아직 꺼내지 않은 동선 점 수
        o.put("lastLocationAt", p.getLong(RiderMonitorService.KEY_LAST_LOCATION_AT, 0L));   // v2.25.4: 마지막 실제 GPS/네트워크 좌표 시각
        o.put("lastLocationAcc", (double) p.getFloat(RiderMonitorService.KEY_LAST_LOCATION_ACC, -1f));   // v2.25.4: 그 좌표 정확도(m)
        o.put("lastTrackSavedAt", p.getLong(RiderMonitorService.KEY_LAST_TRACK_SAVED_AT, 0L));   // v2.25.4: 마지막으로 동선 점을 넣은 시각
        o.put("hasNotificationPermission", hasNotificationPermission());
        o.put("ignoringBatteryOptimizations", isIgnoringBatteryOptimizations());
        o.put("overlayGranted", canDrawOverlaysNow());   // v2.25.2: 다른 앱 위 상단 긴급 팝업(SYSTEM_ALERT_WINDOW) 허용 여부
        o.put("appForeground", RiderMonitorService.isAppForeground());
        o.put("splashVisible", p.getBoolean(RiderMonitorService.KEY_SPLASH_VISIBLE, false));   // v2.25.0 PIN 잠금 화면 표시 여부
        o.put("lastUrgentCheckAt", p.getLong(RiderMonitorService.KEY_LAST_URGENT_CHECK_AT, 0L));
        o.put("lastUrgentAlertId", p.getString(RiderMonitorService.KEY_LAST_URGENT_ALERT_ID, ""));
        o.put("lastUrgentAlertAt", p.getLong(RiderMonitorService.KEY_LAST_URGENT_ALERT_AT, 0L));
        o.put("lastErrandCheckAt", p.getLong(RiderMonitorService.KEY_LAST_ERRAND_CHECK_AT, 0L));
        o.put("lastErrandAlertId", p.getString(RiderMonitorService.KEY_LAST_ERRAND_ALERT_ID, ""));
        o.put("lastErrandAlertAt", p.getLong(RiderMonitorService.KEY_LAST_ERRAND_ALERT_AT, 0L));
        o.put("lastRearAlertId", p.getString(RiderMonitorService.KEY_LAST_REAR_ALERT_ID, ""));
        o.put("lastRearAlertAt", p.getLong(RiderMonitorService.KEY_LAST_REAR_ALERT_AT, 0L));
        o.put("startFailedReason", p.getString(RiderMonitorService.KEY_START_FAILED_REASON, ""));
        return o;
    }

    private boolean isIgnoringBatteryOptimizations() {
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true;
            PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
            if (pm == null) return true;
            return pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
        } catch (Exception e) {
            return true;
        }
    }

    @PluginMethod
    public void requestIgnoreBatteryOptimizations(PluginCall call) {
        boolean ignoring = isIgnoringBatteryOptimizations();
        boolean requested = false;
        if (!ignoring) {
            try {
                Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                i.setData(Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                requested = true;
            } catch (Exception e) {
                try {
                    Intent i2 = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                    i2.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(i2);
                    requested = true;
                } catch (Exception ignored) {
                }
            }
        }
        JSObject r = new JSObject();
        r.put("ignoring", ignoring);
        r.put("requested", requested);
        call.resolve(r);
    }

    /* ═════════════════════════ v2.25.2 다른 앱 위 상단 긴급 팝업(SYSTEM_ALERT_WINDOW) 권한 ═════════════════════════ */

    private boolean canDrawOverlaysNow() {
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true;
            return Settings.canDrawOverlays(getContext());
        } catch (Exception e) {
            return false;
        }
    }

    /** v2.25.2: '다른 앱 위에 표시' 권한 허용 여부 반환 { granted: boolean } */
    @PluginMethod
    public void canDrawOverlays(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", canDrawOverlaysNow());
        call.resolve(r);
    }

    /** v2.25.2: 폰 설정의 '다른 앱 위에 표시' 허용 화면(ACTION_MANAGE_OVERLAY_PERMISSION)을 바로 연다. { opened, granted } */
    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        boolean opened = false;
        try {
            Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            opened = true;
        } catch (Exception e) {
            try {
                Intent i2 = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
                i2.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i2);
                opened = true;
            } catch (Exception ignored) {
            }
        }
        JSObject r = new JSObject();
        r.put("opened", opened);
        r.put("granted", canDrawOverlaysNow());
        call.resolve(r);
    }

    /* ═════════════════════════ v2.25.0 PIN 잠금 화면 상태 공유 ═════════════════════════ */

    /** app.js setAppCovered(covered) 가 알려 주는 PIN 잠금 화면(#splash) 표시 여부 —
     *  WebView 가 화면 앞(appForeground=true)이어도 잠금 화면이면 RiderMonitorService 가 긴급 헤드업 알림을 함께 띄운다. */
    @PluginMethod
    public void setSplashVisible(PluginCall call) {
        boolean visible = Boolean.TRUE.equals(call.getBoolean("visible", false));
        try {
            prefs().edit().putBoolean(RiderMonitorService.KEY_SPLASH_VISIBLE, visible).apply();
        } catch (Exception ignored) {
        }
        call.resolve(new JSObject().put("ok", true).put("visible", visible));
    }

    /* ═════════════════════════ ④ 이중 울림 방지 동기화 ═════════════════════════ */

    /** 웹앱이 후면 카메라를 알렸다 — 서비스와 같은 쿨다운 기록(rear_alerted_json)에 남긴다. */
    @PluginMethod
    public void notifyRearFromWeb(PluginCall call) {
        String camId = call.getString("camId", "");
        if (camId == null) camId = "";
        camId = camId.trim();
        if (!camId.isEmpty()) {
            try {
                SharedPreferences p = prefs();
                long now = System.currentTimeMillis();
                JSONObject o = new JSONObject();
                try {
                    o = new JSONObject(p.getString(RiderMonitorService.KEY_REAR_ALERTED, "{}"));
                } catch (Exception ignored) {
                }
                java.util.Iterator<String> it = o.keys();
                List<String> drop = new ArrayList<>();
                while (it.hasNext()) {
                    String k = it.next();
                    if (k == null || k.isEmpty() || now - o.optLong(k, 0L) >= RearCameraMonitor.COOLDOWN_MS) drop.add(k);
                }
                for (String k : drop) o.remove(k);
                o.put(camId, now);
                p.edit()
                        .putString(RiderMonitorService.KEY_REAR_ALERTED, o.toString())
                        .putString(RiderMonitorService.KEY_LAST_REAR_ALERT_ID, camId)
                        .putLong(RiderMonitorService.KEY_LAST_REAR_ALERT_AT, now)
                        .apply();
            } catch (Exception ignored) {
            }
        }
        call.resolve(new JSObject().put("ok", true));
    }

    /** 웹앱이 긴급 글을 읽음 처리했다 — 서비스가 같은 글을 다시 울리지 않게 seen_urgent_ids 에 넣는다. */
    @PluginMethod
    public void markUrgentSeen(PluginCall call) {
        String id = call.getString("id", "");
        if (id == null) id = "";
        id = id.trim();
        if (!id.isEmpty()) {
            try {
                SharedPreferences p = prefs();
                JSONArray a = new JSONArray();
                try {
                    a = new JSONArray(p.getString(RiderMonitorService.KEY_SEEN_URGENT_IDS, "[]"));
                } catch (Exception ignored) {
                }
                List<String> list = new ArrayList<>();
                for (int i = 0; i < a.length(); i++) {
                    String s = a.optString(i, "");
                    if (!s.isEmpty() && !s.equals(id)) list.add(s);
                }
                list.add(id);
                while (list.size() > 40) list.remove(0);
                JSONArray out = new JSONArray();
                for (String s : list) out.put(s);
                p.edit().putString(RiderMonitorService.KEY_SEEN_URGENT_IDS, out.toString()).apply();
            } catch (Exception ignored) {
            }
        }
        call.resolve(new JSObject().put("ok", true));
    }

    /** v2.20.0 🙋 웹앱이 동네 심부름을 목록에서 봤다/알렸다 — 서비스가 같은 심부름을 다시 울리지 않게 seen_errand_ids 에 넣는다. */
    @PluginMethod
    public void markErrandSeen(PluginCall call) {
        String id = call.getString("id", "");
        if (id == null) id = "";
        id = id.trim();
        if (!id.isEmpty()) {
            try {
                SharedPreferences p = prefs();
                JSONArray a = new JSONArray();
                try {
                    a = new JSONArray(p.getString(RiderMonitorService.KEY_SEEN_ERRAND_IDS, "[]"));
                } catch (Exception ignored) {
                }
                List<String> list = new ArrayList<>();
                for (int i = 0; i < a.length(); i++) {
                    String s = a.optString(i, "");
                    if (!s.isEmpty() && !s.equals(id)) list.add(s);
                }
                list.add(id);
                while (list.size() > 40) list.remove(0);
                JSONArray out = new JSONArray();
                for (String s : list) out.put(s);
                p.edit().putString(RiderMonitorService.KEY_SEEN_ERRAND_IDS, out.toString()).apply();
            } catch (Exception ignored) {
            }
        }
        call.resolve(new JSObject().put("ok", true));
    }

    /* ═════════════════════════ ⑤ v2.20.0 🗺️ 오늘 동선 (백그라운드 누적 좌표 꺼내기) ═════════════════════════ */

    /**
     * RiderMonitorService 가 SharedPreferences(track_points_json)에 누적한 GPS 좌표를 [[lat,lng,t],...] 로 돌려준다.
     *  · 좌표는 서버로 보내지 않는다 — 기기 안에서만 오늘 동선(localStorage)에 합친다.
     *  · 반환 { points: [[lat,lng,t],...], count: n, cleared } — 남은 점이 없으면 빈 배열.
     *  · v2.25.4: clear:false 면 꺼내기만 하고 비우지 않는다(웹앱이 저장 성공 뒤 ackTrackPoints 로 비운다 — 유실 방지).
     *              clear 기본값은 true (기존 호출 호환).
     */
    @PluginMethod
    public void drainTrackPoints(PluginCall call) {
        boolean clear = true;
        try {
            Boolean c = call.getBoolean("clear", true);
            clear = (c == null) || c.booleanValue();
        } catch (Exception ignored) {
        }
        JSArray out = new JSArray();
        try {
            String json = clear ? RiderMonitorService.drainTrackPointsJson(prefs()) : RiderMonitorService.peekTrackPointsJson(prefs());
            out = trackPointsToJsArray(json);
        } catch (Exception ignored) {
        }
        JSObject r = new JSObject();
        r.put("points", out);
        r.put("count", out.length());
        r.put("cleared", clear);
        call.resolve(r);
    }

    /** v2.25.4: 저장 성공을 확인한 maxT 이하의 동선 점만 비운다. { ok, remaining } */
    @PluginMethod
    public void ackTrackPoints(PluginCall call) {
        long maxT = 0L;
        try {
            Double d = call.getDouble("maxT", 0.0);
            if (d != null) maxT = d.longValue();
        } catch (Exception ignored) {
        }
        JSObject r = new JSObject();
        if (maxT <= 0L) {
            r.put("ok", false);
            r.put("remaining", RiderMonitorService.pendingTrackPointCount(prefs()));
            call.resolve(r);
            return;
        }
        int remaining = 0;
        try {
            remaining = RiderMonitorService.ackTrackPointsUpTo(prefs(), maxT);
        } catch (Exception ignored) {
        }
        r.put("ok", true);
        r.put("remaining", remaining);
        call.resolve(r);
    }

    private static JSArray trackPointsToJsArray(String json) throws Exception {
        JSArray out = new JSArray();
        JSONArray arr = new JSONArray(json == null ? "[]" : json);
        for (int i = 0; i < arr.length(); i++) {
            JSONArray p = arr.optJSONArray(i);
            if (p == null || p.length() < 3) continue;
            double lat = p.optDouble(0, Double.NaN);
            double lng = p.optDouble(1, Double.NaN);
            long t = p.optLong(2, 0L);
            if (Double.isNaN(lat) || Double.isNaN(lng) || Double.isInfinite(lat) || Double.isInfinite(lng) || t <= 0) continue;
            JSArray pt = new JSArray();
            pt.put(lat);
            pt.put(lng);
            pt.put(t);
            out.put(pt);
        }
        return out;
    }

    /* ═════════════════════════ v2.25.4 💌 안드로이드 네이티브 공유창(ACTION_SEND) ═════════════════════════ */

    /** 초대 문구를 안드로이드 공유창(카톡 등)으로 띄운다 — { shared: true } / { shared: false, reason } */
    @PluginMethod
    public void shareText(final PluginCall call) {
        String text = call.getString("text", "");
        if (text == null) text = "";
        String title = call.getString("title", "");
        if (title == null) title = "";
        JSObject r = new JSObject();
        try {
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("text/plain");
            send.putExtra(Intent.EXTRA_TEXT, text);
            if (!title.isEmpty()) {
                send.putExtra(Intent.EXTRA_SUBJECT, title);
                send.putExtra(Intent.EXTRA_TITLE, title);
            }
            Intent chooser = Intent.createChooser(send, title.isEmpty() ? "공유" : title);
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(chooser);
            r.put("shared", true);
        } catch (Exception e) {
            r.put("shared", false);
            r.put("reason", "share_failed");
            r.put("message", String.valueOf(e.getMessage()));
        }
        call.resolve(r);
    }
}
