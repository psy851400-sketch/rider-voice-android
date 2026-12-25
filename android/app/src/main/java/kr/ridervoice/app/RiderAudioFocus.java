package kr.ridervoice.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;

/**
 * v2.18.0 라이더 보이스 — 오디오 포커스 도우미 (플러그인 TTS · 음성 인식 · 전경 서비스 TTS 공용).
 *
 *  - 음성 인식(SpeechRecognizer): AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE — 잠시 내비·음악을 멈추고 마이크에 집중
 *  - 음성 안내(TextToSpeech):       AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK — 내비 소리를 부드럽게 줄이고 안내
 *
 *  요청(left())에 성공하면 토큰(AudioFocusRequest 또는 "legacy")을 돌려주고, 끝나면 release() 로 반납한다.
 *  API 26(Android 8) 이상은 AudioFocusRequest, 그 아래는 예전 requestAudioFocus 를 쓴다.
 */
final class RiderAudioFocus {

    private RiderAudioFocus() {}

    /** 오디오 포커스를 잠시 요청한다. 성공하면 토큰, 실패하면 null. */
    static Object request(Context ctx, int gainType) {
        if (ctx == null) return null;
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return null;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build();
                AudioFocusRequest req = new AudioFocusRequest.Builder(gainType)
                        .setAudioAttributes(attrs)
                        .setWillPauseWhenDucked(false)
                        .setOnAudioFocusChangeListener(focusChange -> {})
                        .build();
                int r = am.requestAudioFocus(req);
                return (r == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) ? req : null;
            }
            int r = am.requestAudioFocus(null, AudioManager.STREAM_MUSIC, gainType);
            return (r == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) ? "legacy" : null;
        } catch (Exception e) {
            return null;
        }
    }

    /** request() 로 받은 토큰을 반납한다. null 이면 아무것도 하지 않는다. */
    static void release(Context ctx, Object token) {
        if (ctx == null || token == null) return;
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && token instanceof AudioFocusRequest) {
                am.abandonAudioFocusRequest((AudioFocusRequest) token);
            } else if (token instanceof String) {
                am.abandonAudioFocus(null);
            }
        } catch (Exception ignored) {
        }
    }
}
