package kr.ridervoice.app;

import com.getcapacitor.BridgeActivity;

/**
 * 라이더 보이스 — Capacitor 껍데기 Activity.
 *
 * 1단계(현재): 웹앱(www/)을 WebView 에 그대로 띄우기만 한다.
 * 2단계(로드맵): 여기서 커스텀 플러그인을 registerPlugin(...) 으로 등록한다.
 *   ① 네이티브 음성 인식(SpeechRecognizer/RecognizerIntent + AudioRecord 게인)
 *   ② 전경 서비스 백그라운드 위치(ACCESS_BACKGROUND_LOCATION · 알림 채널)
 *   ③ TextToSpeech 네이티브 음성 안내
 *   ④ 진동·소리 알림 (VibratorManager · NotificationCompat)
 */
public class MainActivity extends BridgeActivity {
}
