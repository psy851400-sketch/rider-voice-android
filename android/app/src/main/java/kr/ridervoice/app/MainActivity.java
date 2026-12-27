package kr.ridervoice.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.Window;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

import org.json.JSONObject;

import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 라이더 보이스 — Capacitor 껍데기 Activity.
 *
 * 1단계(현재): 웹앱(www/)을 WebView 에 띄우고, 1차 실기기 제보(v2.17.31)로 나온 세 가지를 여기서 고친다.
 *   v2.17.32 ① 외부 앱 실행 — 티맵(intent://·tmap://)·네이버지도(nmap://)·카카오맵(kakaomap://)·
 *               전화(tel:)·문자(sms:)·메일(mailto:)·지도(geo:)·마켓(market:) 스킴을 외부 앱으로 연다.
 *               (Capacitor 기본 launchIntent 는 intent:// 를 해석하지 못해 아무 일도 일어나지 않았다.)
 *            ② 안드로이드 뒤로 가기 — WebView 의 window.__rvHandleBack() 을 호출해
 *               ①열린 시트·모달 하나 닫기 → ②홈 탭으로 → ③홈이면 moveTaskToBack 으로 백그라운드로 내린다.
 * v2.25.3 ③ 시스템 바 인셋 패딩 — targetSdk 36 Edge-to-Edge 로 WebView 가 하단 3버튼 내비게이션 바·상태바 뒤까지
 *               들어가 비밀번호 키패드 0·지우기가 겹치던 문제를 루트 콘텐츠 뷰 패딩(systemBars|displayCutout|ime)으로 수리.
 * v2.25.3 ④ WebView 오버스크롤·가로 스크롤바 제거(OVER_SCROLL_NEVER) — 비밀번호 화면이 손가락에 좌우·상하로 흔들리지 않게.
 * 2단계(로드맵): 여기서 커스텀 플러그인을 registerPlugin(...) 으로 등록한다.
 *   ① 네이티브 음성 인식(SpeechRecognizer/RecognizerIntent + AudioRecord 게인)
 *   ② 전경 서비스 백그라운드 위치(ACCESS_BACKGROUND_LOCATION · 알림 채널)
 *   ③ TextToSpeech 네이티브 음성 안내
 *   ④ 진동·소리 알림 (VibratorManager · NotificationCompat)
 */
public class MainActivity extends BridgeActivity {

    private static final long BACK_JS_TIMEOUT_MS = 700;
    private static final String BACK_JS =
            "(function(){try{return (window.__rvHandleBack && window.__rvHandleBack())||'';}catch(e){return '';}})()";

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private boolean backPending = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // v2.18.0 ②: BridgeActivity.onCreate() 안에서 bridge 가 만들어지므로(load()) 그 전에 등록해야 한다.
        //            Capacitor 7.6.11 BridgeActivity.registerPlugin() → bridgeBuilder.addPlugin() → load() 에서 create()
        registerPlugin(RiderNativePlugin.class);
        super.onCreate(savedInstanceState);

        // v2.25.3 ①: Android 15/16(API 35+, targetSdk 36) 강제 Edge-to-Edge — WebView 가 하단 3버튼 내비게이션 바
        //            (||| ○ <)·상단 상태바 뒤까지 뻗어 비밀번호 키패드 0·지우기와 겹치던 문제(사진 1000021316) 수리.
        //            루트 콘텐츠 뷰에 시스템 바·컷아웃·IME 만큼 패딩을 줘서 WebView 를 그 안쪽으로 넣는다.
        //            (CONSUMED 로 되돌려 WebView 안쪽 env(safe-area-inset-*) 는 0px — 이중 여백 없음)
        final View root = findViewById(android.R.id.content);
        if (root != null) {
            root.setBackgroundColor(Color.parseColor("#FFFFFF"));
            ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
                Insets bars = insets.getInsets(
                        WindowInsetsCompat.Type.systemBars()
                                | WindowInsetsCompat.Type.displayCutout()
                                | WindowInsetsCompat.Type.ime()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(root);
        }
        // v2.25.3 ②: 흰 배경 위에서도 상태바·내비게이션 바 아이콘(||| ○ <)이 잘 보이게 어두운 아이콘으로
        Window window = getWindow();
        if (window != null && window.getDecorView() != null) {
            WindowInsetsControllerCompat ctrl = new WindowInsetsControllerCompat(window, window.getDecorView());
            ctrl.setAppearanceLightStatusBars(true);
            ctrl.setAppearanceLightNavigationBars(true);
        }

        // v2.17.32 ①: Capacitor 기본 BridgeWebViewClient(localhost 앱 페이지·shouldInterceptRequest)를 그대로 두고
        //              외부 앱 스킴만 확장 처리한다. (super 로 넘긴 http/https 는 예전 그대로 동작)
        if (bridge != null && bridge.getWebView() != null) {
            bridge.setWebViewClient(new RiderWebViewClient(bridge));
            // v2.25.3 ④: 비밀번호 화면(#splash) 흔들림 방지 보강 — WebView 자체 오버스크롤(glow)·가로 스크롤바 제거
            //             (페이지 확대는 지도 핀치 등에 쓰므로 setSupportZoom 은 건드리지 않는다 · CSS 고정과 함께 이중 차단)
            WebView webView = bridge.getWebView();
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            webView.setHorizontalScrollBarEnabled(false);
        }

        // v2.17.32 ②: 안드로이드 뒤로 가기 버튼 → WebView 의 window.__rvHandleBack()
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                handleBackPressed();
            }
        });

        // v2.25.8: 🙋 심부름 상단 팝업을 탭해서 열렸으면(EXTRA_OPEN_ERRAND) 그 심부름 상세로 바로 간다
        handleOpenErrandIntent(getIntent());
    }

    /* ───────────────────────── v2.25.8 🙋 심부름 상단 팝업 탭 → 상세 화면 직행 ───────────────────────── */

    /** 앱이 이미 열려 있을 때(상단 팝업을 탭해 다시 불려 온 경우) — 새 intent 를 받는다. */
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleOpenErrandIntent(intent);
    }

    /**
     * EXTRA_OPEN_ERRAND(심부름 id) 가 있으면 ① RiderNativePlugin 에 대기값으로 넣어 두고
     *  ② 앱이 이미 그려져 있으면(이미 열려 있다) window.__rvOpenErrand(id) 를 바로 불러 상세 화면을 연다.
     *  · 콜드 스타트(PIN 잠금 화면 포함)는 WebView JS 가 시작/복귀 때 RiderNative.consumePendingOpen() 으로 꺼내 간다.
     *  · 긴급 오버레이 탭(intent extra 없음 → openAppIntent)은 이 함수에서 아무 것도 안 한다(기존 그대로).
     */
    private void handleOpenErrandIntent(Intent intent) {
        if (intent == null) return;
        String id = "";
        try {
            id = intent.getStringExtra(RiderMonitorService.EXTRA_OPEN_ERRAND);
        } catch (Exception ignored) {
        }
        if (id == null) return;
        id = id.trim();
        if (id.isEmpty()) return;
        try {
            intent.removeExtra(RiderMonitorService.EXTRA_OPEN_ERRAND);
        } catch (Exception ignored) {
        }
        RiderNativePlugin.setPendingOpenErrand(id);
        final WebView webView = (bridge != null) ? bridge.getWebView() : null;
        if (webView != null) {
            try {
                String js = "(function(){try{return !!(window.__rvOpenErrand && window.__rvOpenErrand(" + JSONObject.quote(id) + "));}catch(e){return false;}})()";
                webView.evaluateJavascript(js, null);
            } catch (Exception ignored) {
            }
        }
    }

    /* ───────────────────────── v2.18.0 ③ 전경 서비스 이중 울림 방지 ───────────────────────── */

    @Override
    public void onResume() {
        super.onResume();
        // 앱 화면이 보이는 동안에는 WebView JS 가 긴급·후면 알림을 맡는다 (RiderMonitorService 는 소리·알림을 내지 않음)
        RiderMonitorService.setAppForeground(true);
        // v2.25.12: WebView 가 실제로 앞에 살아 있음(하트비트) — 백그라운드(뒤로 가기·홈·화면 꺼짐)에서는 0 이 되어 서비스가 직접 알린다
        RiderMonitorService.markWebForeground(this, true);
        notifyWebAppState(true);
    }

    @Override
    public void onPause() {
        // v2.25.12: 뒤로 가기(moveTaskToBack)·홈·화면 꺼짐 → 무조건 false. onResume 에서만 true 로 돌아온다.
        RiderMonitorService.setAppForeground(false);
        RiderMonitorService.markWebForeground(this, false);
        notifyWebAppState(false);
        super.onPause();
    }

    @Override
    public void onStop() {
        // v2.25.12: onPause 가 안 불리는 경로가 있어도 앱은 더 이상 앞이 아니다
        RiderMonitorService.setAppForeground(false);
        RiderMonitorService.markWebForeground(this, false);
        notifyWebAppState(false);
        super.onStop();
    }

    /** v2.25.12: 앱이 앞(true)/뒤(false)임을 WebView JS 에도 알린다 — 백그라운드 WebView 가 긴급 알림을 가로채지 않게 */
    private void notifyWebAppState(boolean fg) {
        try {
            final WebView webView = (bridge != null) ? bridge.getWebView() : null;
            if (webView == null) return;
            String js = "(function(){try{if(window.__rvNativeAppState)window.__rvNativeAppState(" + (fg ? "true" : "false") + ");}catch(e){}})()";
            webView.evaluateJavascript(js, null);
        } catch (Exception ignored) {
        }
    }

    /* ───────────────────────── v2.17.32 ① 외부 앱 스킴 ───────────────────────── */

    /** Capacitor 의 BridgeWebViewClient 를 확장 — 외부 앱 스킴만 가로채고 나머지는 Capacitor 기본 처리로 넘긴다. */
    private class RiderWebViewClient extends BridgeWebViewClient {
        RiderWebViewClient(Bridge bridge) {
            super(bridge);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            String url = (request != null && request.getUrl() != null) ? request.getUrl().toString() : null;
            if (handleExternalScheme(url)) return true;
            return super.shouldOverrideUrlLoading(view, request);
        }

        @Override
        @SuppressWarnings("deprecation")
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            if (handleExternalScheme(url)) return true;
            return super.shouldOverrideUrlLoading(view, url);
        }
    }

    /** 외부 앱 스킴이면 열고 true, 아니면 false(기본 처리 유지). */
    private boolean handleExternalScheme(String url) {
        if (url == null) return false;
        String u = url.trim();
        if (u.isEmpty()) return false;
        String lower = u.toLowerCase(Locale.ROOT);

        // 앱 내부(Capacitor https://localhost)·일반 웹·데이터 URL 은 기존 Capacitor 처리 그대로
        if (lower.startsWith("http://") || lower.startsWith("https://") || lower.startsWith("about:")
                || lower.startsWith("data:") || lower.startsWith("blob:") || lower.startsWith("javascript:")
                || lower.startsWith("file:")) {
            return false;
        }
        if (lower.startsWith("intent:")) {
            return openIntentUri(u);
        }
        Uri uri = Uri.parse(u);
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
        switch (scheme) {
            case "tmap":
            case "nmap":
            case "kakaomap":
            case "tel":
            case "sms":
            case "smsto":
            case "mailto":
            case "geo":
            case "market":
                return openExternalUri(uri, scheme);
            default:
                return false;   // 그 밖의 스킴은 Capacitor 기본(외부 브라우저 시도)에 맡긴다
        }
    }

    private boolean openExternalUri(Uri uri, String scheme) {
        Intent intent;
        if ("tel".equals(scheme)) {
            intent = new Intent(Intent.ACTION_DIAL, uri);   // 통화 권한 없이 다이얼 화면 열기
        } else {
            intent = new Intent(Intent.ACTION_VIEW, uri);
        }
        try {
            startActivity(intent);
            return true;
        } catch (ActivityNotFoundException e) {
            return openFallbackForScheme(scheme);
        } catch (Exception e) {
            toast("앱을 열 수 없어요");
            return true;
        }
    }

    /** 해당 앱이 없을 때 — 지도 앱은 설치 화면(Play 스토어), 나머지는 안내 토스트. */
    private boolean openFallbackForScheme(String scheme) {
        switch (scheme) {
            case "tmap":
                toast("티맵이 설치되어 있지 않아 설치 화면으로 이동해요");
                return openMarketOrBrowser("com.skt.tmap.ku", "https://www.tmap.co.kr/");
            case "nmap":
                toast("네이버지도가 설치되어 있지 않아 설치 화면으로 이동해요");
                return openMarketOrBrowser("com.nhn.android.nmap", "https://map.naver.com/");
            case "kakaomap":
                toast("카카오맵이 설치되어 있지 않아 설치 화면으로 이동해요");
                return openMarketOrBrowser("net.daum.android.map", "https://map.kakao.com/");
            case "tel":
            case "sms":
            case "smsto":
                toast("전화·문자 앱을 열 수 없어요");
                return true;
            case "mailto":
                toast("메일 앱을 열 수 없어요");
                return true;
            case "geo":
                toast("지도 앱을 열 수 없어요");
                return true;
            case "market":
                toast("Play 스토어를 열 수 없어요");
                return true;
            default:
                toast("앱을 열 수 없어요");
                return true;
        }
    }

    /** intent://…;S.browser_fallback_url=…;end — Intent.parseUri 로 해석해 실행, 없으면 폴백. */
    private boolean openIntentUri(String url) {
        Intent intent;
        try {
            intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);
        } catch (Exception e) {
            toast("앱을 열 수 없어요");
            return true;
        }
        try {
            startActivity(intent);
            return true;
        } catch (ActivityNotFoundException e) {
            String fallback = intent.getStringExtra("browser_fallback_url");
            if (fallback != null && !fallback.isEmpty()) {
                String decoded = fallback;
                try {
                    decoded = Uri.decode(fallback);
                } catch (Exception ignored) {
                }
                String pkgFromPlay = playStorePackage(decoded);
                if (pkgFromPlay != null) {
                    return openMarketOrBrowser(pkgFromPlay, decoded);
                }
                if (decoded.startsWith("http://") || decoded.startsWith("https://") || decoded.startsWith("market://")) {
                    return openBrowserUrl(decoded);
                }
            }
            String pkg = intent.getPackage();
            if (pkg == null || pkg.isEmpty()) {
                Uri data = intent.getData();
                String s = (data != null && data.getScheme() != null) ? data.getScheme().toLowerCase(Locale.ROOT) : "";
                if ("tmap".equals(s)) {
                    toast("티맵이 설치되어 있지 않아 설치 화면으로 이동해요");
                    return openMarketOrBrowser("com.skt.tmap.ku", "https://www.tmap.co.kr/");
                }
                toast("앱이 설치되어 있지 않아요");
                return true;
            }
            toast("앱이 설치되어 있지 않아 설치 화면으로 이동해요");
            return openMarketOrBrowser(pkg, "https://play.google.com/store/apps/details?id=" + pkg);
        } catch (Exception e) {
            toast("앱을 열 수 없어요");
            return true;
        }
    }

    private String playStorePackage(String url) {
        try {
            Uri u = Uri.parse(url);
            if (u.getHost() != null && u.getHost().contains("play.google.com") && "/store/apps/details".equals(u.getPath())) {
                return u.getQueryParameter("id");
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    private boolean openMarketOrBrowser(String pkg, String webUrl) {
        try {
            Intent market = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkg));
            startActivity(market);
            return true;
        } catch (Exception e) {
            String url = (webUrl != null && !webUrl.isEmpty()) ? webUrl
                    : ("https://play.google.com/store/apps/details?id=" + pkg);
            return openBrowserUrl(url);
        }
    }

    private boolean openBrowserUrl(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            return true;
        } catch (Exception e) {
            toast("브라우저를 열 수 없어요");
            return true;
        }
    }

    /* ───────────────────────── v2.17.32 ② 뒤로 가기 ───────────────────────── */

    private void handleBackPressed() {
        final WebView webView = (bridge != null) ? bridge.getWebView() : null;
        if (webView == null) {
            moveTaskToBack(true);
            return;
        }
        if (backPending) return;
        backPending = true;
        final AtomicBoolean answered = new AtomicBoolean(false);
        final Runnable onTimeout = new Runnable() {
            @Override
            public void run() {
                if (answered.compareAndSet(false, true)) {
                    backPending = false;
                    fallbackBack(webView);
                }
            }
        };
        mainHandler.postDelayed(onTimeout, BACK_JS_TIMEOUT_MS);
        try {
            webView.evaluateJavascript(BACK_JS, value -> {
                if (!answered.compareAndSet(false, true)) return;
                mainHandler.removeCallbacks(onTimeout);
                backPending = false;
                String res = value == null ? "" : value;
                // 'closed'(시트 닫음) · 'home'(홈 탭으로 이동) 는 JS 가 이미 처리 — 그 밖에는 백그라운드로 내린다
                if (!res.contains("closed") && !res.contains("home")) {
                    fallbackBack(webView);
                }
            });
        } catch (Exception e) {
            if (answered.compareAndSet(false, true)) {
                mainHandler.removeCallbacks(onTimeout);
                backPending = false;
                fallbackBack(webView);
            }
        }
    }

    private void fallbackBack(WebView webView) {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            moveTaskToBack(true);   // 앱을 종료하지 않고 백그라운드로 내려 위치·알림 흐름 유지
        }
    }

    private void toast(final String msg) {
        try {
            Toast.makeText(getApplicationContext(), msg, Toast.LENGTH_SHORT).show();
        } catch (Exception ignored) {
        }
    }
}
