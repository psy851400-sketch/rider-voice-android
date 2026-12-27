package kr.ridervoice.app;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;

import androidx.core.content.ContextCompat;

/**
 * v2.25.12 — 라이더 보이스 감시 서비스(RiderMonitorService)를 앱을 안 열고 있어도 되살리는 리시버.
 *
 *  · BOOT_COMPLETED / QUICKBOOT_POWERON : 폰을 껐다 켜면 감시 설정이 켜져 있던 경우 서비스 자동 시작
 *  · MY_PACKAGE_REPLACED                : 덮어쓰기 업데이트 후 서비스 자동 재시작
 *  · ACTION_RESTART_MONITOR             : 최근 앱 목록에서 지워졌을 때(onTaskRemoved) 예약된 재시작
 *  · ACTION_POLL_TICK                   : 10초 알람 백업 — 화면 꺼짐·Doze 에서 CPU 를 깨워 즉시 한 번 폴링
 *
 *  · 사용자가 [중지]로 직접 끈 경우(monitor_user_stopped=true)에는 다시 켜지 않는다.
 *  · 위치 권한이 없으면 시작하지 않는다(전경 서비스 location 타입은 위치 권한이 필수).
 *  · 백그라운드 전경 서비스 시작이 막히는 기기에서는 조용히 넘어간다(다음에 앱을 열면 자동 복구).
 */
public class MonitorRestartReceiver extends BroadcastReceiver {

    public static final String ACTION_POLL_TICK = "kr.ridervoice.app.action.POLL_TICK";
    public static final String ACTION_RESTART_MONITOR = "kr.ridervoice.app.action.RESTART_MONITOR";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null) return;
        String action = intent != null ? intent.getAction() : null;
        if (ACTION_POLL_TICK.equals(action)) {
            RiderMonitorService.pokeUrgentPoll(context);
            return;
        }
        try {
            SharedPreferences p = context.getSharedPreferences(RiderMonitorService.PREFS, Context.MODE_PRIVATE);
            boolean running = p.getBoolean(RiderMonitorService.KEY_RUNNING, false);
            boolean userStopped = p.getBoolean(RiderMonitorService.KEY_MONITOR_USER_STOPPED, false);
            if (!running || userStopped) return;
            boolean locOk = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                    || ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
            if (!locOk) return;
            if (RiderMonitorService.isServiceRunning()) return;
            Intent svc = new Intent(context, RiderMonitorService.class).setAction(RiderMonitorService.ACTION_START);
            ContextCompat.startForegroundService(context, svc);
        } catch (Throwable ignored) {
        }
    }
}
