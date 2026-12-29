/*!
 * 라이더 보이스 - app.js (v2.25.14)
 * v2.25.14: 🙈 설정 탭 개발자용 '프록시 주소 (선택)' 카드 숨김(#jusoProxyCard hidden) — 스크립트 로직 변경 없음(버전 표기만 v2.25.14)
 * v2.25.13: 🔇 보낸 폰 자기 긴급 알림 재울림 차단 + 옛 '긴급 단속 알림' 문구 제거 — 2026-12-27 19:52~ 사장님 통화(v2.25.12 설치 후): "긴급 알림 보내면. 내 폰에서는. 한번 다시 멘트가 나오는 게. 긴급 단속 알림. 길이 미끄러워, 이렇게 또 한번 나와. 내 폰에서만." ① 원인: 라이브 send-urgent-push(미재배포 v2.19.3) 옛 제목 '🚨 긴급 단속 알림 · <지역>' 이 보낸 폰에 남은 크롬 웹푸시(구 PWA) 구독으로 배달 + 전경 서비스(RiderMonitorService.pollUrgentOnce)는 self 글 id 를 몰라 보낸 폰에서도 자기 글을 다시 울림 + 웹푸시 경로(handleUrgentPushPayload)에도 자기 글 검사 없음 ② 내가 방금 올린 긴급 글 id(INSERT 응답 row id)를 localStorage urgentOwn(10분 · 최신 10건)에 기억(rememberOwnUrgentId · isOwnUrgentId · isOwnUrgentPayload) → 인앱(maybeAlertUrgentPost) · 웹푸시(handleUrgentPushPayload)에서 그 id/본문이면 조용히 markUrgentRead(seen)만 하고 긴급 바·띵동!·진동·음성·알림함 0 ③ APK: RiderNative.markOwnUrgentPost(id) → 서비스 own_urgent_ids → pollUrgentOnce 가 own_post 로 조용히 seen 처리 · Web Push SW: SET_OWN_URGENT + IndexedDB ownUrgentIds → sw.js push 핸들러가 자기 글 푸시는 알림·URGENT_SPEAK 0 ④ sendUrgentPushDirect 요청에 excludeEndpoint(내 크롬 구독 endpoint)를 실어 로컬/라이브 send-urgent-push 가 보낸 폰 웹푸시를 빼게 함 ⑤ 긴급 글 올림 안내 추 '긴급 단속 알림' 문구 → '긴급 알림을 올렸어요' · 긴급 듣기 배너 aria-label '긴급 알림 듣기' · 정적 캐시 v90 · SW_APP_VERSION = 'v2.25.13'
 * v2.25.12: 🚨 앱을 안 열어도(뒤로 가기·홈·화면 꺼짐) 긴급 팝업이 반드시 뜨게 + 알림 겉문구 '긴급 알림' 하나로 통일 — ① 백그라운드 WebView 가 긴급 글을 먼저 보고 markUrgentRead/markUrgentSeen 으로 서비스 알림을 가로채던 경합 차단: MainActivity.onPause/onStop → window.__rvNativeAppState(false) → maybeAlertUrgentPost 즉시 중단, 네이티브 markUrgentSeen 도 앱이 앞이고 하트비트가 살아 있을 때만 받음 · 앱이 앞일 때만 3초마다 webFrontPing 하트비트 ② 앱을 열 때 감시가 꺼져 있고 한 번도 직접 끈 적이 없으며(monitorUserStopped !== true) 🔔 알림 받기 + 위치·알림 권한이 있으면 배달 중 감시 자동 시작 · 죽은 서비스는 다시 켜고(prefRunning) ③ 백그라운드 서비스가 이미 알린 긴급 글(lastUrgentAlertId)은 앱을 열어도 중복 낭독하지 않음 ④ 긴급 바 배지 '🚨 긴급' → '긴급 알림' · 구서버 자동 문구('긴급 알림이에요' 등)는 cleanUrgentAutoBody 로 빈값 처리 ⑤ 긴급 감지는 서비스(RiderMonitorService)가 화면 꺼짐 PARTIAL_WAKE_LOCK · 10초 알람 백업 · onTaskRemoved/BOOT_COMPLETED 재시작으로 직접 처리 · 정적 캐시 v89 · SW_APP_VERSION = 'v2.25.12'
 * v2.25.11: 🎨 큰 글씨 버튼 줄바꿈·배지 정리 — 2026-12-27 14:16~14:23 사장님 사진 제보("이거 어디가 문제인지 알겠지?" → "Okay."): ① 배달 중 감시(.urgent-toggle.push-toggle) 안 상태 띠(.urgent-toggle-state) '켜짐 · 화면 꺼져도 긴급·후면 알림' 이 큰 글씨에서 버튼 좌우로 삐져나옴 ② 🔔 알림 받기 미읽음 배지(#inboxBadge) 위·오른쪽 잘림 → **JS 변경 없음(styles.css 만 수정)** · 버전 표기만 v2.25.11
 * v2.25.10: 🔄 APK 에서 새 버전 배지 헛뜸 수정 — 2026-12-27 14:06 사장님 사진 제보: 설정에 이미 v2.25.9 로 업데이트됐는데 화면 위 파란 🔄 새 버전 있음 — 업데이트 배지가 안 사라져 제목·알림 받기를 가림. ① showUpdateBadge(show): isApkUpdateMode() 이면 항상 hidden=true(APK 는 배지 절대 안 띄움) ② markUpdateReady(worker): APK 이면 waiting=false · 배지 숨김 · updateVoice 대기/재시도 해제 · #appUpdateStatus=APK_UPDATE_NOTE 유지 · worker 에 SKIP_WAITING 만 조용히 전송하고 return ③ watchServiceWorkerUpdates: APK 이면 statechange installed 에서 SKIP_WAITING 만 조용히 전송(배지·음성 없음) ④ queueUpdateVoice/flushUpdateVoicePending/noteUpdateReadyVersion: APK 이면 pending=false·clearUpdateVoiceRetry·tries=0 후 false(새 버전 음성 절대 재생 안 함) ⑤ registerSW: navigator.serviceWorker controllerchange 리스너(중복 방지 swControllerChangeBound) — 새 워커가 이미 활성화(clients.claim/skipWaiting)됐으면 updateState.waiting=false · showUpdateBadge(false) ⑥ 웹/PWA 업데이트(onAppUpdateClick→applyAppUpdate · #updateBadge 클릭 · UPDATE_VOICE_MSG)는 그대로
 * v2.25.9: 🚨 긴급 알림은 사장님 멘트만 + 다른 폰 화면 꺼짐·PIN 화면 TTS 수리 — 2026-12-27 12:58~12:59 사장님 통화: "긴급 알림에 내 멘트만 넣어. 내가 불러 주는 것만. 춘천 긴급 알림, 이거는 빼 버려." · "다른 핸드폰은 화면을 켜서 눌러 봐야만 소리가 나오네." ① urgentAlertSpeech(post) = cleanRepeatedPhrase(communitySpeechBody(post)) — '긴급 알림!'·'긴급 단속 알림!'·'○○에서 단속 중입니다.'·'지금 확인하세요.' 자동 앞/뒤 문구 전부 제거, urgentParseSpeech.speech 도 본문만 ② renderUrgentBar: strong.urgent-bar-place(장소) 없이 🚨 긴급 배지 + 본문만 큼직하게 · aria-label = 본문 + '. 눌러서 정보방에서 보기' ③ pushPostFromPayload: payload.body 만 사용(예전 제목을 본문으로 쓰지 않음) · 빈 본문이면 '' ('춘천 긴급 알림이에요' 자동 fallback 삭제) ④ buildInboxItem: kind === 'urgent' 는 strong.inbox-place 없이 본문만(공지 항목은 기존 유지) ⑤ URGENT_GUIDE_SPEECH·index.html 설명을 말한 내용만 읽고 띄우는 동작에 맞게 갱신 ⑥ showUrgentAlert: riderNativePlugin() && push.nativeOn && splashVisible() 이면 서비스(RiderMonitorService)가 직접 낭독 → WebView 는 빨간 긴급 바 + 알림함 기록 + markUrgentSpoken 만(중복 speak()/playUrgentBeep() 생략) · #urgentPushBanner(🔊 듣기) 직접 누르면 재생 · nativeServiceSpeaksUrgent() ⑦ sameUrgentRegion 지역별 필터·community_posts.region 저장은 그대로 · 정적 캐시 v86 · SW_APP_VERSION = 'v2.25.9'
 * v2.25.8: 🙋 동네 심부름 상단 팝업(긴급보다 조금 크게 · 한 상자에 전부 · 스크롤·흐름 없음) + 심부름 상세 보기 화면 (2026-12-27 09:20~09:26 사장님 통화: "심부름 요청이 들어왔을 때도 긴급 알림창처럼 그렇게 뜨게… 조금 더 크게" · "긴급 알림창보단 조금 더 크게 해서, 글자가 한 창에 다 보일 수 있게" · "터치를 하면, 그 심부름 요청사항 속으로 들어갈 수가 있어야지") — ① Android RiderMonitorService.showErrandOverlay: 긴급 팝업과 같은 맨 위 상단 오버레이(SYSTEM_ALERT_WINDOW · TYPE_APPLICATION_OVERLAY · Gravity.TOP · 공용 슬롯 — 한 자리에 하나만) · 12초(ERRAND_OVERLAY_SHOW_MS = 12_000L) · 긴급보다 조금 크게(배지 14sp vs 13 · 수고비 18sp vs 지역 15 · 경로 20→18/16sp 최대 2줄 · 📝 할 일 17→15/14sp 최대 2줄 · 패딩 14/12 vs 12/10 · 말줄임 · 마퀴/스크롤 없음) · 파랑 #1D4ED8(차량 심부름은 주황 #C2410C)으로 긴급 빨강 #C81E1E 와 구분 · fireErrandAlert → 앱이 화면 앞이 아니고 권한 있으면 표시(화면 꺼짐이면 wake lock) · 탭 → openErrandIntent(EXTRA_OPEN_ERRAND = 심부름 id) → MainActivity → RiderNativePlugin 대기값 + window.__rvOpenErrand ② 웹 심부름 상세 보기 #errandDetailPanel · 목록 카드(data-errand-card)를 탭하면 openErrandDetail · 내용 전체(지역·출발→도착·할 일·수고비·이동수단·올라온 시각·남은 시간·상태) + 카드와 똑같은 동작(errandStatusNodes 공유 — 수락 확인 상자 이름·전화 미리 채움·티맵·전화·문자·완료·취소·수락한 라이더 이름·전화) · ← 목록으로 · 뒤로 가기 __rvHandleBack 은 상세→목록 ③ 딥링크: RiderNative.consumePendingOpen / window.__rvOpenErrand → maybeOpenErrandDeepLink → PIN 잠금 화면이면 풀고 바로 · 목록에 없으면 서버 조회 뒤 상세 · 못 찾으면 목록 폴백 + 안내 ④ 웹 상단 배너(앱 화면 안): #topNotifySub 에 📝 할 일 한 줄(한 줄 말줄임) · 배지 14px·첫 줄 16px·패딩 살짝 — 새 글 배너·긴급 바 스타일 그대로 ⑤ 정적 캐시 v85 · SW_APP_VERSION = 'v2.25.8'
 * v2.25.7: 🗺️ 오늘 동선 지도 드래그 패닝 방향 수정 — 2026-12-26 22:45 사장님 통화: "동선 지도가 손가락으로 우측으로 밀면 좌측으로 가고, 좌측으로 밀면 우측으로 가고 그래. 그거 수정해야 되겠어." · panTrackBy(dx,dy) 의 중심 이동을 view.cx + dx → view.cx - dx · view.cy + dy → view.cy - dy 로 뒤집음(그리기 좌표 screenX = W/2 + (worldX - cx) 규약에 맞춰 손가락을 민 방향으로 지도 내용이 따라 움직임) · 한 손가락 드래그 · 두 손가락 핀치 중점 패닝 · PC 마우스 드래그 모두 같은 감각 · 경계 클램프(0~world) · trackZoomOverride 유지 · applyTrackZoomAt 앵커 줌 그대로 · 버전 v2.25.7 · 정적 캐시 v84 · 이번 버전은 이 수정 하나만(광고 사진·동영상 링크 없음 · 🤖 AI 전화 하기 버튼 그대로)
 * v2.25.6: 🎧 헬멧 블루투스 마이크(SCO)로 듣기 + 거리·잡음 보강 — ① 네이티브 RiderNativePlugin 이 블루투스 SCO 입력(헬멧·이어폰 마이크)을 권한 없이 감지(AudioManager.getDevices inputs TYPE_BLUETOOTH_SCO)해, 연결돼 있으면 설정 스위치 없이 항상 자동으로 헬멧 마이크로 듣는다(연결 없으면 기존처럼 휴대폰 마이크) ② startSpeech/speechState 에 bluetooth 플래그 — 긴급 듣기 상태 문구 “🎧 헬멧 마이크로 듣는 중…”·“🎧 헬멧 마이크로 이어서 듣는 중…” + 한 줄 힌트 #urgentBtHint · 일반 말로 주소 찾기도 “🎧 헬멧 마이크로 듣는 중…” ③ 거리·잡음 보강: 긴급 최소 발화 길이 2500 → 3000ms(네이티브) · 후보 선택 confidence 가중 6→8 + 장소·긴급 낱말을 다 갖춘 후보 가산(extras.js) · 1글자 listenCarry 는 accumText 가 있을 때 이어 듣기를 덮지 않게 · audio-capture 라도 2자 이상 들렸으면 그 말로 진행 · 정적 캐시 v83 · SW_APP_VERSION = 'v2.25.6'
 * v2.25.5: 🚨 긴급음성 이어 듣기 누적 루프 · '단속 중' 자동 문구 전수 제거 (2026-12-26 15:58~15:59 사장님 실기기 제보 2건, v2.25.4 설치 직후) — ① "15자정도되면 끈어져": 갤럭시/구글 SpeechRecognizer 가 한 숨(~15자) 뒤 speechFinal 을 보내고 끝내는 것 → startUrgentQuickListen 에 자동 이어 듣기 누적 루프: speechFinal 덩어리를 urgent.accumText 에 mergeUrgentTranscript 로 이어 붙여 미리보기 계속 누적 · JS 실제 침묵 타이머 URGENT_SILENCE_MS = 5000ms 재시작 · 220ms(URGENT_CONTINUE_GAP_MS) 뒤 자동으로 인식기 재시작 · 전체 상한 URGENT_LISTEN_TOTAL_MAX_MS = 45000ms · 최대 6덩어리(URGENT_ACCUM_MAX_SEGMENTS) · 듣는 중 초록 [✅ 다 말했어요] 버튼(#urgentQuickDone) 즉시 확정 · 취소/닫기/이탈 시 continueToken++ 로 백그라운드 마이크 재시작 0 · 일반 주소 검색·확인 듣기(올려/취소)는 기존 단일 발화 그대로 ② "단속 중이라는 말을 안 했는데 자기가 알아서 단속 중이라고 그러네": urgentParseSpeech 의 ' 단속 중' 자동 추가 삭제 · urgentPlaceOf 의 ' 단속 중' 덧붙임 삭제 · urgentAlertSpeech 는 본문에 '단속'이 있을 때만 '긴급 단속 알림!' / 없으면 '긴급 알림! [본문]. 지금 확인하세요.' · renderUrgentBar 장소 기본값 '긴급' · pushPostFromPayload·sw.js·send-urgent-push·RiderMonitorService 제목/본문/TTS 통일 · 긴급 말하기는 말한 내용 4자 이상이면 행정동 없는 일반 공지도 통과('긴급'·'단속'·'네' 1~3자는 차단) · 장소 추출은 사거리·동·로·길 단서 앞부분만 ③ COMMUNITY_MAX_BODY 는 DB RLS public_insert_community_posts 의 char_length(btrim(body)) <= 80 확인으로 80 유지 · 정적 캐시 v82 · SW_APP_VERSION = 'v2.25.5'
 * v2.25.4: 🚨 긴급음성 5초 · 🗺️ 오늘 동선 0m 누락 방지 · 💌 카톡공유 (2026-12-26 실사용 제보 3건) — ① 긴급 버튼 음성 대기 2초 → 5초: URGENT_SILENCE_MS = 5000 · URGENT_SILENCE_SHORT_MS = 5500 · URGENT_MAX_LISTEN_MS = 25000 · URGENT_MAX_LISTEN_EXTENDED_MS = 35000 · URGENT_LISTEN_TOTAL_MAX_MS = 35000 · 상태 문구 “듣는 중… (5초 조용하면 자동 완료)” · RiderNativeSpeechRecognition.silenceMs (기본 2200ms 그대로 — 일반 주소 검색 등) · startUrgentQuickListen 만 rec.silenceMs = URGENT_SILENCE_MS(5000) · 확인 듣기(올려/취소)는 2200ms 유지(URGENT_CONFIRM_LISTEN_MS 6500 그대로) ② 🗺️ 오늘 동선: getMonitorStatus() running = 실제 서비스 생존(isServiceRunning) + prefRunning 별도 · hasFineLocationPermission · locationRegistered · pendingTrackCount · lastLocationAt · lastLocationAcc · locationIssue(coarse_only) · drainTrackPoints({ clear: false }) 로 꺼내고 saveTracks() 가 true 일 때만 ackTrackPoints({ maxT }) · #trackStatusLine 상태 한 줄(최근 GPS 수신 HH:MM · 아직 GPS 수신 없음 · 정확한 위치 꺼짐 안내 · 배달 중 감시 꺼짐) · #trackBgNote “15m 이상 움직이거나 30초마다 자동 기록해요.” 한 줄(중복 문구 0) · 포그라운드 복귀 시 죽어 있던 감시 1회 자동 재기동(nativeReviveTried) ③ 💌 초대 보내기: APK 는 RiderNative.shareText({ title, text }) 로 안드로이드 공유창(카톡 바로 선택) 먼저 → 실패 시에만 클립보드 복사 폴백 · INVITE_URL · APK_UPDATE_URL = /get?v=2254 · 정적 캐시 v81 · SW_APP_VERSION = 'v2.25.4'
 * v2.25.3: 🔧 안드로이드 3버튼 내비게이션 바 겹침 해결 (2026-12-26 10:36 사장님 실기기 제보: "숫자하고 0, 0하고 뒤로 가기 화살표가 밑에 그 겹쳐 갖고 클릭하면 엉뚱하게 돼." · 사진 1000021316) — Android targetSdk 36 Edge-to-Edge 로 WebView 가 하단 3버튼 바(||| ○ <) 뒤까지 들어가 비밀번호 키패드 0·지우기와 겹치던 문제를 MainActivity 루트 콘텐츠 뷰 WindowInsets 패딩(systemBars|displayCutout|ime)으로 수리 · 상태바·내비게이션 바 아이콘 어둡게(흰 배경) · 웹앱 기능 변경 없음(버전 표기만 v2.25.3) · 정적 캐시 v80 · SW_APP_VERSION = 'v2.25.3'
 * v2.25.2: 🚨 맨 위 상단 10초 오버레이 팝업 (2026-12-26 09:57~10:07 사장님 확정: "그냥 맨 위 상단." · "그 상단에 한 10초 정도 들어왔다가 자동으로 사라지게." · "그냥 이런 바탕 화면 위에 떴다가 사라지게." · "하여튼 잠김 화면이든 어떤 화면이든 맨 위 상단에 떴다가 사라지게 해." · "비밀번호 치고 들어가는 화면(#splash) 위에도 맨 위 상단에 10초 떴다가 자동으로 사라지게!") — ① 웹앱 빨간 긴급 바(#adBar.is-urgent)를 하단 → **화면 맨 위 상단**(top: env(safe-area-inset-top)+10px · bottom: auto · 아래 모서리 둥금 14px · z-index 270 · translateY(-110%) → .is-show translateY(0))으로 이동 — 홈 화면·PIN 잠금 화면(#splash · .is-over-splash)·다른 앱 위 모두 같은 자리에서 내려왔다가 URGENT_BAR_SHOW_MS = 10000(딱 10초) 후 위로 자동 퇴장 · 잠금 화면 위에서도 타이머는 10초 그대로 ② 겹침 해결(사진 1000021311: 동그란 🚨 긴급 버튼이 `말해서 올리기` 를 가림) — 긴급 바가 맨 위로 갔으므로 body.ad-bar-visible.urgent-bar-visible .urgent-fab / body.ad-visible.ad-bar-visible.urgent-bar-visible .urgent-fab 의 상향 이동(--urgentbar-h) 제거 → 🚨 버튼은 원래 아래 자리 그대로 (일반 하단 광고 바 .ad-bar:not(.is-urgent) 는 기존 하단 유지) ③ Android 네이티브: RiderMonitorService.showUrgentOverlay() — SYSTEM_ALERT_WINDOW(TYPE_APPLICATION_OVERLAY · Gravity.TOP · FLAG_NOT_FOCUSABLE|FLAG_LAYOUT_IN_SCREEN|FLAG_SHOW_WHEN_LOCKED) 빨간 상단 배너(#C81E1E · [지역] 노랑 15sp + 본문 흰 17sp 최대 3줄 + × 닫기 48dp · 본문 탭 → 앱 열기) OVERLAY_SHOW_MS = 10_000L 뒤 자동 제거 · 화면 꺼짐이면 SCREEN_BRIGHT_WAKE_LOCK(10초)으로 잠깐 깨움 · postHighNotification(rider_urgent_v2)은 항상 같이 띄워 이중 보장(순정 잠금 화면 폴백) · PIN 잠금 화면(appForeground && screenOnUnlocked && splashOn)에서는 WebView #adBar.is-over-splash 가 상단에 뜨므로 오버레이 중복 0 (딱 하나만!) · onDestroy hideUrgentOverlay · ④ RiderNative.canDrawOverlays() · openOverlaySettings() · getMonitorStatus().overlayGranted · ⑤ 설정 탭 #overlayPermCard(APK 에서만 · `다른 앱 위 팝업: 켜짐 ✅` / 꺼짐 안내 · `상단 팝업 권한 켜기` 버튼 → openOverlaySettings · 앱 복귀(visibilitychange) 시 canDrawOverlays 재확인) · ⑥ AndroidManifest SYSTEM_ALERT_WINDOW 추가(USE_FULL_SCREEN_INTENT·ACCESS_BACKGROUND_LOCATION 없음) · 정적 캐시 v79 · SW_APP_VERSION = 'v2.25.3'
 * v2.25.1: 💌 초대·보내기 + 📲 새 버전 확인 다운로드 → Cloudflare 설치 페이지(https://steep-disk-8d9a.psy851400.workers.dev/get) 연결 — 2026-12-26 09:49 사장님 "보내기에 그렇게 해, 넣어 놔. 그래, 보내기만 하면 상대방한테 가게." ① INVITE_URL = /get (초대 버튼으로 보낸 주소를 열면 초록 [압축 파일(ZIP)로 받기] → 압축 풀기 → .apk 설치) ② INVITE_TEXT 안내 3줄을 ZIP 설치 순서로 교체 ③ APK_UPDATE_URL = /get (설정의 📲 새 버전 확인 · 다운로드 버튼도 같은 페이지로) · 기능 변경 없음 · 정적 캐시 v78 · SW_APP_VERSION = 'v2.25.3'
 * v2.25.0: 🚨 긴급 알림창 미표시 전수 수리 (2026-12-26 02:29 사장님 긴급 제보: "요새 긴급 알림 보내면 긴급 알림 창이 상대방 화면에 안 떠. 띵동 소리만 나.") — ① BUG1: onUrgentPushSpeechDone() 이 낭독 종료 직후 0ms 만에 closeUrgentNotifications() 로 OS 상단 알림창을 지워 버렸다 → 이제 낭독이 끝나도 OS 알림창은 닫지 않는다(사용자가 직접 확인·×·알림 탭을 누를 때까지 유지 · 10초/6초 자동 닫힘 타이머는 화면 안의 빨간 긴급 바만 내린다 · keepOsNotification) ② BUG2: #adBar(빨간 긴급 바)·#urgentPushBanner(🔊 듣기 배너)를 <div id="app"> 바깥(<body> 직계)으로 옮김 — PIN 잠금 화면(#splash) 동안 setAppCovered(true)의 #app inert·aria-hidden 에 막히지 않고 잠금 화면 위에서도 확인·×·본문 탭 가능 ③ BUG3: maybeAlertUrgentPost() 의 `if (splashVisible()) { pendingAfterSplash = true; return; }` 제거 — PIN 잠금 화면 위에서도 alertsOn() 이면 showUrgentAlert() → 빨간 긴급 바(.is-over-splash) 즉시 표시 · 띵동! + 음성 시도(자동재생 막히면 #urgentPushBanner 로 안내) · markUrgentRead 유지로 잠금 해제 후 중복 없음 · alertsOn()===false 는 알림함 기록만 ④ 긴급 바 표시 시간 10초 유지(URGENT_BAR_SHOW_MS = 10000 · PUSH_BAR_LINGER_MS = 10000 · 2026-12-26 02:38 사장님 "아니, 그대로 10초 해.") — 화면이 실제로 보일 때(document.hidden === false)부터 10초 꽉 채움 · 백그라운드·잠금 중에는 타이머가 와도 내리지 않고 화면이 보이면 resumeUrgentBarOnVisible() 이 그때부터 10초 다시 잡음 · 잠금 해제 시에도 10초 다시 잡음 ⑤ APK 연동: 잠금 화면 표시 여부를 RiderNative.setSplashVisible 로 네이티브 서비스(RiderMonitorService)에 전달 → WebView 가 PIN 잠금 화면이면 서비스가 긴급 헤드업 알림을 함께 띄운다 ⑥ 정적 캐시 v77 · SW_APP_VERSION = 'v2.25.0'
 * v2.24.0: 🗺️ 오늘 동선 「⛶ 크게 보기」 지도가 화면 가득 — ① 원인: setTrackFullscreen 이 is-track-full 을 시트 카드(#trackSheet > .sheet.track-sheet)가 아니라 바깥 백드롭 #trackSheet 에 붙여 CSS 가 하나도 적용되지 않았고, 캔버스 높이도 자기 비율 높이(wrap.clientHeight)를 읽어 제자리걸음이었다 → 카드에 클래스 · CSS 크게 보기 = fixed inset 0 · height 100dvh · flex 세로 · 지도(.track-canvas-wrap) flex:1 1 0 → 화면 높이의 73~82% 차지 · 제목·날짜·지도 버튼 한 줄(.track-top) · 가로 회전(max-height 480px)에선 제목·날짜 숨김 ② 재생·통계(#trackLower)는 크게 보기에서 #trackLowerToggle(▾ 재생·통계 펼치기 / ▴ 재생·통계 접기 · is-track-lower-open)로 접고 펼침 — 기본 접힘 ③ 캔버스 픽셀 = CSS 상자(clientWidth×clientHeight) × devicePixelRatio(상한 3) · 그리기·제스처·타일 계산은 논리 CSS px(W,H) + ctx.setTransform(dpr) → 흐릿함 수리 · resize/orientationchange 마다 sizeTrackCanvas + 다시 그리기(onTrackViewportResize) ④ 점 0개여도 크게 보기 지도 상자는 화면 가득 + “아직 기록된 동선이 없어요” 표시 ⑤ 일반 화면 여백 약간 축소(.track-sheet 좌우 12px · 지도 바/크게 보기 버튼 6px · 재생 박스 8px)  · ⑥ 🏍️ 심부름 수락 라이더 이름·전화(요청자 화면에만): 설정 🏍️ 내 이름·전화 카드(#riderInfoCard · setRiderName · setRiderPhone · saveRiderInfoBtn) · 수락 확인 상자 #errandRiderNameInput/#errandRiderPhoneInput 에 저장값 미리 채움 · 없을 때만 한 번 묻고 저장(riderNameClean/riderPhoneClean) · accept_errand_request(p_rider_name · p_rider_phone) · 요청자 본인 카드에만 “🏍️ 수락한 라이더: 이름 · 전화”(get_my_errand_contact · requester_token 일치) · 공개 목록 list_errand_requests · parseErrandRequests 는 rider_name/rider_phone 비노출 · ⑦ 🔐 관리자 화면(설정 맨 아래 · #adminSheet · 서버 RPC admin_list_errand_requests · 42501 · 읽기 전용 · 상태 필터 · 요청자/라이더 이름·전화·전화 걸기·시각 · 비밀번호는 메모리에만 · 닫으면 잠금) · ⑧ DB migration_v2240_errand_rider_name.sql· 정적 캐시 v76 · SW_APP_VERSION = 'v2.24.0'
 * v2.23.0: 📍 양방향 후면 카메라 도로 위 판정 — 양방향 카메라 7곳에 도로 축 방위각 axisDeg 신설(OSM 도로 접선 ±35m · bearingDeg 는 null 유지) · 양방향 후보도 카메라 축에서 횡거리 lateral = d×sin(bearingDiffDeg(라이더→카메라, axisDeg)) > REAR_LATERAL_MAX_M(25m) 이면 제외 · 진행 방향을 알면 도로 축 mod 180° 와의 최소 각도가 REAR_BIDIR_HEADING_MAX_DIFF_DEG(60°) 초과면(교차·측면 도로) 제외 · 앞·뒤 양쪽 허용 유지 · axisDeg 없는 양방향은 기존처럼 반경만(폴백) · gw-133 온의사거리 좌표를 2026-12-26 00:34:42~44 기둥 앞 정차 실측 37.8648951,127.7207306 으로 재교정(구 37.8647104,127.720556 에서 25.6m · 단속축 앞쪽 +25.5m · 횡 2.4m) · 단방향 로직 변경 없음 · 정적 캐시 v75
 * v2.22.0: 📍 행촌삼거리(gw-137) 후면 단속카메라 좌표 교정 — 2026-12-25 22:24:09 사장님 현장 폰 GPS 실측 37.8614256,127.7280139 로 바로잡음(표준데이터 J5202 원본 37.8619092,127.7266396 은 교차로 중심 24.2m · 실제 카메라보다 퇴계사거리 쪽으로 132.1m 치우쳐 있었음) · 정적 캐시 v74 · SW_APP_VERSION = 'v2.22.0'
 * v2.21.0: 🔧 온의사거리(gw-133) 우회전 합류 오알림 수리 — ① 후면 카메라 데이터 gw-133 좌표를 강원경찰청 원문 지번(온의동 169-10 · 교차로 남서 64.9m) 기준으로 바로잡음(표준데이터 J4168 좌표는 북동쪽 우묵길 부근 115m 오차) ② extras.js 합류(뒤에서 진입) 차단 게이트(REAR_MERGE_BLOCK_DIST_M = 0 · rearAlongAxisM ≥ 0 이면 차단) — 교차로 옆길에서 우회전해 합류한 라이더는 카메라 하류(남서 65m 뒤)라 알림 0 · 정방향(터미널→KBS) 알림은 그대로 ③ Android RearCameraMonitor.java 같은 게이트·같은 상수 ④ 정적 캐시 v73 · SW_APP_VERSION = 'v2.21.0'
 * v2.20.0: 🚀 구글 플레이 정식 준비 + 🗺️ 오늘 동선 대대적 업그레이드 — ① 지도 최대 줌 19(타일 실패 시 하위 줌 타일 확대 폴백) · 두 손가락 핀치 확대/축소 · 한 손가락 드래그 패닝(trackPan) · 더블 탭 확대 · PC 휠/드래그 · ⛶ 크게 보기(전체 화면 토글 · #trackFullBtn) · 줌 버튼은 현재 중심 유지 ② ▶ 재생: 점 0~1개 안내(#trackPlayHint '2개 이상 기록되면 재생할 수 있어요 — 배달 출발하시면 자동으로 쌓여요') · 배속 1x·2x·5x(#trackSpeedSeg) · 스크럽 막대(#trackScrub) · 현재 시각(HH:MM)·누적 거리·진행 지점 N/전체(#trackPlayInfo) · 경로 진행 방향 화살표 · 출발/현재/재생 위치 핀 ③ APK 백그라운드 동선 연동: drainTrackPoints() → 오늘 날짜에 병합·중복 제거·시간순 정렬(X.mergeTrackPoints) · 실행/포그라운드 복귀/동선 시트 열기 시 호출 · 감시 켜짐이면 "화면이 꺼져 있어도 오늘 동선이 자동으로 기록돼요"(#trackBgNote) ④ APK 에서는 최신 버전 업데이트 버튼을 '📲 새 버전 확인 · 다운로드'로 바꾸고 공식 다운로드 링크를 연다(웹/PWA 새로고침 업데이트는 그대로) ⑤ 설정 📜 개인정보처리방침 · 이용약관 버튼(#privacyBtn → privacy.html) · 동네 심부름 요청 올리기에 개인정보 수집·이용 및 수락 라이더 제공 동의 체크박스(#errandConsent, 미체크 시 제출 차단 + 안내 토스트) · 데이터 삭제 안내 ⑥ tesseract.js 원격 OCR — 버전 5.1.1 고정 + SRI(sha384) + crossOrigin(무료 APK 용량 보호를 위해 번들하지 않음)
 * v2.19.2: 🔔 상단 알림 배너 10초 통일 + 🙋 동네 심부름 상단 배너 승격 — ① TOP_NOTIFY_MS 4000 → 10000 (새 동네 정보·동네 심부름 상단 배너 모두 10초 유지 · URGENT_BAR_SHOW_MS = 10000 · REAR_ALERT_SHOW_MS = 12000 그대로 · × 닫기 버튼·탭하면 닫힘 유지) ② maybeAlertNewErrands 가 하단 토스트 대신 showTopNotification(payload, { kind: 'errand', errandCar, speechText: errandAlertSpeech(top), osTag: 'rider-voice-errand' }) 호출 — 배지 🚗 차량 심부름(car) / 🙋 동네 심부름 · 본문 '출발 → 도착 · 수고비 ○원' · 10초 표시 · TTS 는 speechText 로 정확히 1회(rearAlertSpeechSpeaking() 양보 · notifyTts 존중) · 배너 탭 시 kind === 'errand' 면 #errandSheet('🙋 심부름 보기' 탭) 열기, 아니면 정보방 탭 · alertsOn() === false 면 배너·음성·OS 알림 모두 차단 ③ 정적 캐시 v71 · SW_APP_VERSION = 'v2.19.2'
 * v2.19.1: 🔇 후면 단속카메라 안내 이중 겹침 수리 + 🔔 알림 받기/끄기 전원 스위치 — ① APK 에서 후면 단속카메라 안내(알림·진동·음성)의 단일 화자(話者) = RiderMonitorService(배달 중 감시 켜짐 + 후면 카메라 알림 켜짐) · 웹 fireRearAlert 는 그때 화면 띠(#rearAlertOverlay)와 기록만 갱신(announceRearAlert·navigator.vibrate·new Notification·notifyRearFromWeb 생략) — 네이티브 감시가 꺼져 있거나 웹(브라우저)이면 기존처럼 웹이 직접 알림 ② 상단 헤더 원형 🔔 버튼(#inboxBtn) = 알림 받기(🔔)/알림 끄기(🔕) 전원 스위치 — 한 번 탭 → state.settings.alertsOn 토글 + 토스트·음성('알림을 껐어요'/'알림을 켰어요') · 꺼짐이면 회색(.is-off) · 길게 누르기(600ms)·채팅방 🔔 버튼(#communityInboxBtn)·설정 🔔 알림함 버튼(#settingsInboxBtn)으로 🔔 알림함 열기 ③ 알림 끄기 = 긴급 단속 알림(띵동·진동·TTS·빨간 긴급 바)·동네 심부름 알림(토스트·TTS)·새 글 상단 배너/OS 알림·Web Push(sw.js IndexedDB rider_voice_sw_kv_v1 alertsOn)·네이티브 감시 서비스(urgent/errand 헤드업·진동·TTS) 모두 조용 · 알림함 기록(inboxRecordPost·inboxSyncFromFeed)은 계속 쌓임 · 후면 단속카메라 알림(#rearToggleBtn)은 별도 토글 그대로(마스터와 독립) ④ 기본값 켜짐(alertsOn: true) · 설정 안내 한 줄 · 정적 캐시 v70 · SW_APP_VERSION = 'v2.19.1'
 * v2.19.0: 🙋 동네 심부름 요청·알림 — ① 홈 큰 카드 #homeErrandBtn → #errandSheet (2개 서브탭: 🙋 심부름 보기 | ✍️ 요청 올리기) ② 요청 올리기: 공개 칸(지역·출발 동·도착 동·할 일·수고비) + 🔒 비공개 칸(출발 상세 주소·도착 상세 주소·연락처 — 수락한 라이더에게만) · 희망 이동수단 칩 3개(상관없음 any · 🏍️ 오토바이 bike · 🚗 차량(큰 짐·많음) car) · 🎤 말로 적기 · 📏 실거리로 수고비 추천(OSRM 무료 도로 실거리 → 기본 5,000원 + 2km 초과 1km당 1,000원 · 500원 반올림) ③ 심부름 보기: 같은 지역(기본 지역/전국) open·accepted 목록 · 🚗 차량 필요/🏍️ 오토바이 배지 · 🚗 차량만 필터 · 🤝 심부름 수락(1회 확인 · 선택 라이더 연락처) → accept_errand_request 반환값(phone·pickup_detail·dropoff_detail)을 localStorage 에 저장 → 🗺️ 출발 티맵 · 🗺️ 도착 티맵(intent:// tmap) · 📞 전화(tel:) · 💬 문자(sms:) · ✅ 완료 · ❌ 요청 취소 · 요청자용 get_my_errand_contact 라이더 연락처 ④ 15초 포그라운드 폴링: 새 같은 지역 open 심부름 → 상단 토스트 + TTS "딩동! 새 심부름 요청이 왔어요…"(차량 필요면 "차량 필요한 심부름이 왔어요!") — 내가 올린 글·본 id 중복 0 · 네이티브 markErrandSeen 공유 ⑤ 뒤로 가기 __rvHandleBack 에 errandSheet 추가 · 정적 캐시 v69 · SW_APP_VERSION = 'v2.19.0'
 * v2.18.1: ✍️ 한글 입력·원탭 지역 버튼 — ① capacitor.config.json captureInput: false (삼성/Android 한글 IME 조합 입력 수리, 앱 설정) · ② 설정 기본 지역 원탭 버튼(#cityChips · #cityChipsWide 의 .city-chip(data-city) · selectCityChip → #setCity.value → saveCitySetting() → 헤더·notifySwRegionScope·푸시 구독 region·네이티브 updateMonitorConfig 즉시 동기화 + 토스트 · updateCityChipsUI 로 현재 지역 칩 is-active 주황 강조 — regionScopeOf 로 느슨하게 비교해 '춘천'·'강원특별자치도 춘천시' 직접 입력도 '춘천시' 칩 강조) · ③ 📍 내 위치로 자동 맞추기(#detectCityBtn · detectCityByLocation · getCurrentPosition 8초 → reverseGeocodeCity Nominatim HTTPS 8초 타임아웃 accept-language=ko · cityFromReverseGeocode: '강원특별자치도 춘천시' → '춘천시', 광역시·제주는 '서울'·'부산'·'제주' · 실패 시 솔직한 토스트) · ④ #setCity 키보드 Enter → saveCitySetting() + blur() · ⑤ 채팅방 안내 글 #communityAdminBar '광/고' 줄바꿈 keep-all(CSS) · 정적 캐시 v68 · SW_APP_VERSION = 'v2.18.1'
 * v2.18.0: 🚀 라이더 보이스 2단계 네이티브 앱 (Capacitor RiderNative 플러그인 연동) — ① 안드로이드 앱(APK)에서만 window.Capacitor.Plugins.RiderNative 자동 감지(riderNativePlugin · 웹에서는 기존 코드 100% 그대로) ② 네이티브 SpeechRecognizer 어댑터(RiderNativeSpeechRecognition · speechState ready/sound/speech/end · speechRms · speechPartial · speechFinal · speechError · 미지원 시 webkitSpeechRecognition 자동 폴백 · 긴급 말하기·말로 주소 찾기·말해서 올리기·긴급 확인 듣기·정산/전화/정비 음성 전부 적용) ③ 네이티브 TextToSpeech(speakNativeTts · 오디오 포커스 덕킹 · priority rear/urgent/normal · speakStart/speakDone · 실패 시 speechSynthesis 폴백) ④ '꺼져 있을 때도 긴급 알림 받기' 토글 → APK 에서는 '배달 중 감시 (화면 꺼져도 알림)' 전경 서비스(RiderMonitorService) 토글로 동작(startMonitor·stopMonitor·getMonitorStatus·updateMonitorConfig·requestIgnoreBatteryOptimizations · 🔋 배터리 제한 없음 버튼) ⑤ 이중 울림 방지 — 앱이 보일 때는 JS 가 알리고 notifyRearFromWeb(같은 camId 쿨다운 공유)·markUrgentSeen(읽은 긴급 id 공유) 로 서비스와 동기화 ⑥ 탭 전환 시 두 번 scrollTo + --topbar-h 측정(상단 스크롤 제목 잘림 수정) · 정적 캐시 v67 · SW_APP_VERSION = 'v2.18.0'
 * v2.17.32: 🔧 APK 1차 실기기 수리 — 🔙 안드로이드 뒤로 가기 훅 window.__rvHandleBack(① 열린 시트·모달 하나 닫기 closed → ② 홈이 아닌 탭이면 홈으로 home → ③ 홈이면 exit(moveTaskToBack)) · 큰 글씨 레이아웃: 하단 탭 바·광고/긴급 바 실제 높이를 재서 --tabbar-h·--adbar-h·--urgentbar-h 갱신(syncBottomBarVars · ResizeObserver · resize) · 정적 캐시 v66 · SW_APP_VERSION = 'v2.17.32'
 * v2.17.31: 🛡️ 잠금 화면 긴급 바 상단 이동 + 비밀번호 0 오입력 수정 (2026-12-24 21:57 사장님 잠금 화면 사진 제보: 빨간 긴급 바가 화면 하단 키패드 7·8·9 · 긴급·0·⌫ 를 가림 · "이 화면에서 그, 음성 인식하고 어, 확인 버튼을 누르면 비밀번호 영자 2개가 쳐져. 고쳐야 돼." — '화곡 사거리 단속 중' 올리기 성공 제보와 함께)
 *          · 잠금 화면 위 긴급 바(#adBar.is-urgent.is-over-splash)는 styles.css 에서 화면 맨 위(오토바이 그림 영역)에 표시 — 흰 비밀번호 패널·숫자 키패드와 겹침 0px · 잠금 해제하면 하단 정상 자리로 복귀(hideSplash 에서 is-over-splash 제거)
 *          · 터치 관통(ghost click) 원천 차단: 긴급 바 `확인`·`×`·본문 클릭 핸들러에 e.preventDefault() + e.stopPropagation() + splashKeypadGuardUntil = Date.now() + SPLASH_KEYPAD_GUARD_MS(450) · dismissUrgentAlert()·closeUrgentSheet()(잠금 화면 위)에서도 같은 가드 설정 · onSplashKeypadClick() 맨 위에서 가드 중이면 preventDefault·stopPropagation 후 무시 → `확인` 바로 뒤 `0` 버튼으로 탭이 새어 비밀번호에 0 이 찍히던 문제 차단(가드 450ms 뒤에는 정상 입력)
 *          · 잠금 화면 위 긴급 바를 닫을 때는 위로 미끄러져 나가는 동안 is-over-splash 를 유지했다가 exitTimer 에서 함께 제거 · 바 영역 pointerdown 버블 차단(pointer-events: auto 유지)
 *          · v2.17.30 긴급 마이크 단계 표시·작은 소리 재시도·1글자 유지·getUserMedia 미사용 · v2.17.29 후면 카메라 FixA/B/C·최근 알림 기록 · v2.17.26 원형 🎤 말하기 버튼·직접 입력칸 없음 그대로 · 정적 캐시 v64 → v65 · SW_APP_VERSION = 'v2.17.31'
 * v2.17.30: 🎤 긴급 마이크 작은 소리·원거리 발화 보강 (2026-12-24 21:20~21:21 통화: "그 마이크 기능 민감도 좀 올려야 되겠어. 핸드폰에 가까이 대고 해야. 알아들어." · "그래, 좀 작은 소리도 좀. 잘 들을 수 있게끔 해 봐.")
 *          · getUserMedia 를 SpeechRecognition 과 동시에 열지 않는다(안드로이드 크롬 마이크 포커스 충돌·audio-capture/무음 no-speech 위험) — 마이크 이득을 코드로 직접 올리는 대신 SpeechRecognition 내장 이벤트로 "들리는지"를 실시간으로 본다
 *          · 실시간 단계 표시 #urgentListenStage: 🎤 마이크 준비 중… → 👂 소리 들림! 말씀해 주세요 → 🗣️ 말 알아듣는 중… 계속 말씀해 주세요 (onaudiostart/onsoundstart/onspeechstart/onspeechend/onsoundend/onaudioend · onresult) · 조용해지면 “🎤 잠시 조용해졌어요 — 계속 말씀하시면 다시 들려요”
 *          · #urgentQuickDiag 에 오디오/소리/음성 감지 여부 추가(이벤트가 하나라도 있었을 때만 “· 오디오 예 · 소리 예 · 음성 아니오”) — 기존 진단 문구 형식은 이벤트가 없으면 그대로
 *          · 작은 소리 재시도: onsoundstart/onspeechstart 는 왔는데 글자가 안 잡혀 no-speech·빈 onend·aborted 로 끝나면 시간과 무관하게 재시도(최대 4회 = 처음 1 + 4 = 5번 시도 · URGENT_LISTEN_VOICE_RETRY_MAX = 4) · 대기·재시도 중 안내 “소리는 들렸는데 작았어요 — 조금만 더 또렷하게 말씀해 주세요” · 최종 실패도 같은 원인 안내
 *          · 1글자 interim 유지: 1글자만 들려도 포기하지 않는다 — 침묵 타이머 2초 → 3.5초(URGENT_SILENCE_SHORT_MS) · 최대 듣기 20초 → 30초까지 5초씩 연장(URGENT_MAX_LISTEN_EXTENDED_MS·URGENT_MAX_LISTEN_EXTEND_MS · 말/소리가 최근 4초 안이거나 1글자 이상 들렸을 때) · 1글자라도 있으면 타이머로 멈춘 뒤에도 재시도 · 재시도 사이에 그 1글자를 미리보기에 유지(urgent.listenCarry)
 *          · maxAlternatives 5 → 8(URGENT_MAX_ALTERNATIVES · 속성 설정이 안 되면 5로 폴백 · 안드로이드 크롬은 서버가 5개만 돌려줌) · rec.continuous=false 그대로
 *          · v2.17.29 후면 카메라 FixA/B/C·최근 알림 기록 · v2.17.28 긴급 마이크 재시도(2회·650/1200ms·12초 창·400ms 여유·#urgentQuickDiag) · v2.17.26 원형 🎤 말하기 버튼·직접 입력칸 없음 그대로 · 정적 캐시 v63 → v64 · SW_APP_VERSION = 'v2.17.30'
 * v2.17.29: 🛡️ 후면 카메라 역방향 원천 차단 + 📋 최근 알림 기록 (2026-12-24 19:35 온의사거리(gw-133) 역방향 오알림 — 원인 추적 보고서 handoffs/🔍-온의사거리-후면카메라-역방향-오알림-원인-추적/report.md 의 FixA·FixB·FixC·알림기록 반영)
 *          · 데이터 유지: gw-133 온의사거리 bearingDeg 31.4(터미널사거리→KBS사거리) · 내장 54곳 카메라 데이터 그대로(방향 180° 뒤집지 않음)
 *          · FixA: rearCamIsAhead 의 15m 이내 기하·전방 검사 우회 제거 — 거리와 무관하게 기하 게이트(라이더→카메라 방위각 vs cam.bearingDeg ≤95°)를 항상 적용
 *          · FixB: 40m 실제 이동 방위(rearTravelRef/rearTravelHeading · 속도 35m/s 이하만 채택 · 20초 유효)가 카메라 bearingDeg 와 60° 초과로 다르면 headingSource(gps|anchor|memory) 와 무관하게 단방향 알림 veto
 *          · FixC: (재)시작·업데이트 reload·재개 직후 첫 기준점(rearResetPos)에서 12m 이상 실제 이동하기 전에는 단방향 알림 보류(rearResetHoldDone · 양방향은 기존대로 반경 기준 · 방향 표시는 유지)
 *          · 📋 최근 알림 기록: 알림이 울릴 때마다 localStorage rider_voice_rear_alert_log_v1 에 최근 20건 {time, camId, camName, kind, dist, camBearing, effHeading, headingSource, gpsHeading, moveHeading, travelHeading, accuracy, speed, lat, lng, geomDiff} 저장 · 홈 후면 카메라 카드 안 접힌 <details id="rearLogDetails">(평소 접힘 · 📋 복사 · 지우기) · 진행 방향 줄에 출처·실제이동 병기
 *          · v2.17.28 긴급 마이크 세밀 보강(URGENT_LISTEN_RETRY_MAX=2 · 650/1200ms · 12초 창 · 400ms 여유 · abort() · #urgentQuickDiag) · v2.17.26 후면 멘트/0.9배 그대로 · 정적 캐시 v62 → v63 · SW_APP_VERSION = 'v2.17.29'
 * v2.17.28: 🎤 긴급 마이크 인식 세밀 보강 (2026-12-24 19:47 통화 제보: "긴급 버튼. 서서 조용하게 그냥 가까이 해서 하면. 될 때도 있고 또 안 되기도 하고 그래. 돼도 안 돼도 그래." · "어떻게 좀 세밀하게, 세밀하게 해 봐.") —
 *          · 자동 재시도 최대 2회(처음 1 + 재시도 2 = 최대 3번 · 무한 루프 금지 · listenRetryCount) · 재시도 대기 250 → 650ms(안드로이드 크롬 마이크 세션 놓아 줄 시간) · network 는 1200ms · network 도 재시도 대상
 *          · 늦은 빈 실패 창 URGENT_LISTEN_RETRY_WINDOW_MS = 12000 — 조용히 늦게 말을 시작해 생긴 no-speech·빈 onend·aborted 도 재시도 · 1글자 잡음은 못 들은 것으로 보고 재시도 · interim 2자 이상이면 no-speech·aborted·network 에서도 그 말로 진행
 *          · 겹침 방지: 실패 세션은 abort() 로 즉시 놓아 줌 · 이전 인식기가 살아 있으면 stopUrgentQuickListen 뒤 URGENT_LISTEN_RESTART_GAP_MS = 400ms 여유 뒤 새 start · 확인 듣기 “다시” 뒤에도 400ms 여유
 *          · 상태 문구: 자동 재시도로 듣는 중 “🎤 다시 듣는 중… 다시 한번 말씀해 주세요” · 마이크 다시 켜는 중 “🎤 마이크를 다시 켜는 중…”
 *          · #urgentQuickDiag: 오류 코드에 쉬운 말(no-speech(말 못 들음) 등) · 맨 처음 시도 요약 보존(2·3차에도) · 시도 횟수와 각 시도 오류·시간 “[총 3회: 1차 no-speech 0.2초 → 2차 … → 3차 …]” · 침묵·최대 타이머가 멈춘 세션은 재시도 안 함
 *          · v2.17.27 후면 카메라 로직 · v2.17.26 원형 말하기 버튼·후면 멘트 그대로 · 정적 캐시 v62 · SW_APP_VERSION = 'v2.17.28'
 * v2.17.27: 🛡️ 후면 카메라 47곳 방향·로직 완공 (2026-12-24 18:30~18:49 사장님 요청: "다른 데도 점검해 봐 · 방향 좀 제대로 잡아서 · 완벽하게 해, 좀") —
 *          · extras.js: heading과 무관한 기하 게이트(bearingDiffDeg(라이더→카메라, cam.bearingDeg) ≤ 95° · 거리 > 15m & ≤ 반경) · 방위각 미확인 단방향 보수적 제외 · anchor 최소 이동 12m→25m · 정확도 > 25m 좌표는 방위각 계산 제외 · 같은 fix 반복 무시 · 허용각 60°→45° · 45° 이상 변화는 2틱 연속 일치 시 교체(25m 이상 깔끔한 이동은 즉시) · 기억 90초→25초 · 정지 10초 이상이면 기억 방향 리셋 · 전방검사 40m→15m · 쿨다운 중인 카메라는 후보에서 제외(다른 유효 카메라 알림이 삼켜지지 않게)
 *          · app.js: trackRiderHeading opts(pendingHeading·stillSince·repeatFix) · 같은 fix(lat/lng 변화 0 또는 timestamp 동일) 반복은 방위각 갱신·재평가 생략(정지 시간만 누적) · 반경 변경·목록 재로드 재평가는 기억 방향을 쓰지 않고 방향 미상(null) → 단방향 보류 · watchPosition maximumAge 10000→2500ms · rear_cameras.json 춘천 외 후면 41곳 bearingDeg 반영 · 정적 캐시 v60 → v61.
 * v2.17.26: 🔊 후면 카메라 안내 멘트 변경 + 말이 끊기지 않게 (2026-12-24 18:34 사장님 제보: "내가 어제도 그 멘트 나오는 거를, 그 후면 카메라 단속 중 안전 운전하세요라고 해 달라고 그랬잖아. 근데 그렇게 안 돼 있어. 그냥. 그냥 빠르게 돼 있어, 그냥. 후면 카메라 단속 중 이렇게만 떠.") —
 *          · 문구: extras.js rearAlertPhrase → 후면 '후면 카메라 단속 중입니다. 안전 운전하세요.' · 양방향 '양방향 카메라 단속 중입니다. 안전 운전하세요.' (화면 알림 띠 #rearAlertName · OS 알림 본문 · 음성 모두 같은 문구)
 *          · 말하기 속도 고정: speak(..., { rate }) 지원 · 후면 카메라 안내(speakRearPhrase)는 설정 말하기 속도(0.9/1.0/1.15x)와 상관없이 REAR_ALERT_SPEECH_RATE = 0.9배 · 최대 음량 1.0 · 가드 REAR_ALERT_SPEECH_GUARD_MS = 15000
 *          · 끊김 방지 ①: speak() 가 발화 객체를 activeUtterance 로 끝날 때까지 붙잡아 둔다 (안드로이드 크롬이 발화 도중 GC 로 첫 문장 뒤 끊는 사례 예방)
 *          · 끊김 방지 ②: 후면 카메라 안내가 말하는 중(rearSpeechActive)에는 동네 정보 상단 알림 낭독(showTopNotification)이 끊지 않고 양보 · 긴급 단속 알림은 기존대로 우선 재생 뒤 안내를 다시 읽음
 *            (urgentAfterSpeechDone → speakRearPhrase)
 *          · 🎤 긴급 시트: 직접 입력 칸(#urgentQuickInputRow · #urgentQuickInput · #urgentQuickApplyBtn '이대로') 완전 제거 (18:46 "적을 시간이 어디 있어?" · "직접 적는 칸도 다 없애야지.") — 그 자리에 누르면 말로 다시 시작하는 동그란 원형 버튼 #urgentQuickSpeakBtn(🎤 말하기 · click 안에서 startUrgentQuickListen('speakBtn') · 듣는 중엔 파란색·'듣는 중…' · 중복 시작 금지) · #urgentQuickRetry('다시 말하기') 유지
 *            · '아래 칸에 직접 적어 주세요' 류 안내 문구 전부 제거 → 말로만 다시(URGENT_RETRY_STATUS · URGENT_REST_STATUS · URGENT_EMPTY_CONFIRM_STATUS · URGENT_NO_STT_STATUS · URGENT_MIC_START_FAIL_STATUS · URGENT_GUIDE_SPEECH) · applyUrgentQuickInput 삭제
 *          · 정적 캐시 v59 → v60.
 * v2.17.25: 🔧 긴급 버튼 마이크 시작을 pointerdown → click 으로 전환 + 실패 원인 진단 한 줄 (2026-12-24 18:14 사장님 실기기 제보: 사진의 `잘 안 들렸어요 — “다시 말하기”를 누르거나 아래 칸에 직접 적어 주세요.` + "그러게 말이야. 안 돼, 그래도. 말을, 말을 못 알아들어." · "긴급 버튼.") —
 *          · 🚨 버튼(#urgentQuickBtn · #splashUrgentBtn)의 마이크 시작을 메인 #micBtn 과 100% 같은 공식 click(user gesture)에서 실행:
 *            pointerdown 에서는 시트 즉시 열기(0ms 반응) + 눌림 효과(is-pressed) + '🎤 마이크 켜는 중…' 상태까지만 · 직전 navigator.vibrate(12) 제거(pointerdown user activation 미인정 + 진동·마이크 포커스 경합 방지) ·
 *            실제 rec.start()(startUrgentQuickListen('click'))는 버튼의 click 핸들러(onUrgentOpenBtnClick) 안에서 딱 1회 실행 ·
 *            pointerdown 만 오고 click 이 아예 안 오는 환경(일부 테스트·터치 엣지) 대비 400ms 폴백 타이머(URGENT_OPEN_FALLBACK_MS) — click 이 오면 즉시 취소 · click 은 정확히 1회만 시작 ·
 *            ghostClickUntil 은 이 탭이 띈 ghost click 이 시트 백드롭·취소 버튼으로 새는 것만 막고, 🚨 버튼 자신(#urgentQuickBtn·#splashUrgentBtn 또는 그 안 아이콘)의 click 은 삼키지 않는다(urgentIsOpenBtnTarget · onUrgentGhostClick) ·
 *            버튼 자신이 아닌 ghost click(백드롭·본문)이면 삼키면서, 아직 안 켰으면 그 click(공식 user gesture) 안에서 딱 1회 시작 ·
 *          · 🩺 #urgentQuickDiag — 상태 문구 바로 아래 아주 작고 연한 회색 한 줄(p.urgent-quick-diag · 평소 듣는 중·성공·닫기·열기에는 숨김) · '잘 안 들렸어요' / 오류 / '내비 소리' 상태일 때만 표시:
 *            `진단: click · onstart 예 · 2.4초 · no-speech · 결과 0건 · 원문없음 · 재시도 1회` — 트리거(click/pointerdown폴백/retry) · onstart 예/아니오 · 경과 X.X초 · onerror 코드(없으면 없음) · onresult 호출 횟수 · 마지막 r[0].transcript(원문없음 또는 앞 12자) · 자동 재시도 횟수(첫 시도 요약: 첫: no-speech · 0.2초 · onstart 아니오) ·
 *            조기 실패 자동 재시도(250ms 1회) 때도 첫 시도 기록을 잃지 않게 urgent.diag.first 에 보존 ·
 *          · '다시 말하기'(onUrgentQuickRetryClick) 는 click 그대로 → startUrgentQuickListen('retry') · 확인 단계 재묻기 흐름 그대로 ·
 *          · v2.17.24 모든 항목 그대로: 빨간 확인 버튼 없음 · 취소/다시 말하기 2버튼 · 말 끝나면 바로 게시 + "○○ 단속 중, 올렸습니다." · 직접 입력 이대로 즉시 게시 · 30초 쿨다운 + 상태 줄 실시간 카운트다운 · continuous = false · maxAlternatives = 5 · #adBar 확인 버튼 · migration_v21722_urgent_30s.sql · 정적 캐시 v58 → v59.
 * v2.17.24: 🧹 긴급 시트 빨간 확인 버튼(#urgentQuickConfirm) 제거 (2026-12-24 17:5x 사장님 요청: "긴급 버튼에, 어, 사거리 단속 중 하고 끝나면 바로 올리는데, 그, 확인 버튼 없애 버려, 그냥. 그거 확인 버튼 없애니까 있으니까 더 안 좋아." · "그거 없애는데, 단속 중 하고 말 끝나면 그냥 올리는 중, 올렸습니다, 이렇게만 뜨게끔 해줘.") —
 *          · #urgentQuickConfirm 버튼 제거(하단 긴급 알림 띠 #adBar 의 확인 버튼은 그대로) — urgentQuickConfirm DOM 조회는 모두 if (btn) 로 안전 처리 ·
 *            시트 아래 버튼은 취소 · 다시 말하기 2개만 · prompt 조회는 없어도 안전 · 확인 단계 “올릴까요?” 말로 확인 흐름은 자동 게시 안전 조건이 안 맞을 때의 안전망으로 유지 ·
 *          · 말로 들은 결과(finishUrgentQuickListen)는 v2.17.23 그대로 — 장소가 분명히 들리면 묻지 않고 바로 게시 + "○○ 단속 중, 올렸습니다." 음성 안내 ·
 *          · 직접 입력(applyUrgentQuickInput / #urgentQuickApplyBtn / Enter)도 장소가 맞고 30초 쿨다운 0이면 누른 즉시 바로 게시 — 장소 없으면 기존 안내 + 입력칸 포커스, 쿨다운 중이면 상태 안내 ·
 *          · 쿨다운 카운트다운: 확인 버튼이 없어졌으므로 #urgentQuickStatus 에 "긴급 알림은 30초에 1번만 올릴 수 있어요 (약 ○초 뒤에 다시)"를 1초마다 실시간 갱신 ·
 *            0초가 되면 "지금 바로 말씀하시거나 아래 칸에 적어 주세요."(URGENT_REST_STATUS)로 자연 복원 ·
 *          · 게시 성공 안내 통일: 토스트·음성 모두 "<본문>, 올렸습니다." (예: "석사동 사거리 단속 중, 올렸습니다.") — 뒤 부연 멘트 없음 · 올리는 동안 상태 "올리는 중…" ·
 *          · #urgentGuideSheet 설명 목록 · URGENT_GUIDE_SPEECH · 확인 단계 안내 문구(확인 버튼 언급 제거)를 실제 화면에 맞춤 · 정적 캐시 v57 → v58.
 * v2.17.23: ⚡ 긴급 말 끝나면 바로 게시 (2026-12-24 17:3x 사장님 요청: "석사 사거리 단속 중, 그러면 그냥 네가 알아서 바로 올려. 올릴까요, 확인 이렇게 누르게 하지 말고. 그냥 말 끝나면 바로 올려.") —
 *          · 말로 들은 결과(finishUrgentQuickListen) → setUrgentQuickDraft(text, { autoSubmit: true }) ·
 *            안전 조건을 모두 갖추면 “올릴까요?” 묻기·확인 듣기 없이 즉시 urgentQuickConfirmClick({ autoSubmit: true }) 로 게시:
 *            ① draftInfo.ok === true + place 2자 이상 ② urgentCooldownRemainingMs() === 0 ③ !urgent.submitting ④ #urgentSheet 열림
 *            ⑤ urgent.noiseOnly 아님 + X.looksLikeNavAnnouncement 아님 (urgentCanAutoSubmit) · 하나라도 어긋나면 기존 확인/입력 단계에 멈춤 ·
 *          · 자동 게시 성공 시 speak('<본문>, 올렸어요!', { force: true }) — 예: "석사동 사거리 단속 중, 올렸어요!" · 실패 시 기존 오류 문구 + 확인 화면 유지 ·
 *          · 직접 입력(applyUrgentQuickInput / '이대로')은 autoSubmit: false — 확인 단계에서 한 번 보고 누르게 유지 ·
 *          · #urgentGuideSheet 설명 목록·URGENT_GUIDE_SPEECH 를 실제 동작(장소 분명 → 묻지 않고 바로 게시 + '올렸어요!' 안내 · 장소 없음/잡음 → 안 올라감)에 맞춤 · 정적 캐시 v56 → v57.
 * v2.17.22: ⏱️ 긴급 알림 30초 쿨다운 + 🎤 먼 거리·핸들 거치대 음성 인식 보강 (2026-12-24 17:2x 사장님 요청: "긴급 알림 버튼 시간이 너무 길으니까, 30초에 한 번씩 보낼 수 있게 해." · "소리 걸러내고 소리에 민감하게 해. 조금 멀리 떨어져서 하니까 인식을 잘 못해.") —
 *          · URGENT_COOLDOWN_MS = 30 * 1000 (2분 → 30초 · 같은 기기) · 사용자 안내 문구 '긴급 알림은 30초에 1번만 올릴 수 있어요'
 *            (urgentCooldownMessage · postUrgentPost · 정보방 글쓰기 긴급 안내 · URGENT_GUIDE_SPEECH '삼십 초에 한 번' · index.html 힌트·설명서) ·
 *            isServerUrgentRateLimited 는 '/1번만 올릴 수 있어요/' · '/urgent_rate/i' 그대로 — 구서버 2분·10분 문구도 계속 제한으로 인식 ·
 *            ownPending 유효시간 120000ms 그대로(30초 쿨다운보다 길게 유지) · 서버 트리거는 supabase/migration_v21722_urgent_30s.sql 별도 실행 필요(앱은 그 전에도 30초 동작).
 *          · 거리·원거리 인식 보강(Web Speech API 는 JS 로 게인·소음제거를 넣을 수 없어 getUserMedia 를 섞지 않고 듣기 창·재시도만 보강):
 *            긴급 처음 말하기 조기 빈 onend/no-speech 자동 재시도 창 1.5초(URGENT_LISTEN_EARLY_FAIL_MS) → 3.5초(핸들 거치대에서 첫 음성이 늦게 들어와도 250ms 뒤 1회 재시도) ·
 *            확인 듣기 조기 실패 창 1.2초(URGENT_CONFIRM_EARLY_FAIL_MS) → 2.0초 · 확인 대답 최대 듣기 4.5초(URGENT_CONFIRM_LISTEN_MS) → 6.5초 ·
 *            onresult interim 에 2자 이상 들린 말은 isFinal 이 비어도 끝날 때 pending(urgent.interim 병합본)으로 넘김 · URGENT_MAX_LISTEN_MS 20000 그대로 · 정적 캐시 v55 → v56.
 * v2.17.21: 🚨 긴급 말로 확인·음성 인식 정밀 수리 (2026-12-24 16:35~16:38 사장님 제보: "아예 그 화면만 뜨고 확인, 뭐 올리기 해도 내 말이 안 먹혀." · "내 말하는 게 안 먹혀.") —
 *          · 안드로이드 크롬 TTS(speechSynthesis) → SpeechRecognition 오디오 포커스 충돌: speak() onDone 뒤 0ms 즉시 rec.start() 하던 것을
 *            URGENT_CONFIRM_HANDOFF_MS = 350ms 대기 뒤 startUrgentConfirmListen(token) 호출(토큰 가드 · 취소/닫기 시 대기 타이머 즉시 해제) ·
 *          · startUrgentConfirmListen 시작 직후 1.2초(URGENT_CONFIRM_EARLY_FAIL_MS) 안의 error/빈 onend 는 300ms(URGENT_CONFIRM_RETRY_MS) 뒤
 *            딱 1회 자동 재시도(confirmRetried 가드 · 무한 루프 없음 · not-allowed/service-not-allowed/audio-capture 는 재시도 안 함) ·
 *            재시도마저 실패하거나 마이크 권한 차단이면 자동으로 올리지/닫지 않고 확인 화면 안전 대기 + 명확한 안내 ·
 *          · 확인 듣기 상태를 솔직하게 표시: 시작 '🎤 마이크를 켜는 중…' → rec.onstart '🎤 듣고 있어요! “올려 / 올리기 / 확인” 또는 “취소”' ·
 *            듣는 중간 말 실시간 표시 #urgentQuickHeard ('들린 말: “…”') · speak() 가 false(autoSpeak 꺼짐·TTS 미지원)여도 안내 문구를 보여 주고 확인 듣기 시도 ·
 *          · 확인 단계의 #urgentQuickRetry('다시 말하기')는 장소를 다시 받지 않고 “올려/취소” 대답을 다시 묻고 듣는다(onUrgentQuickRetryClick) ·
 *            #urgentQuickConfirm 원터치 올리기·draft 빈 엣지 케이스·disabled(올리는 중·쿨다운) 조건 재점검 ·
 *          · 긴급 처음 말하기(startUrgentQuickListen): ev.results 루프를 resultIndex 이전/이후 모두 안전 처리 · 후보 0 원문이 내비 안내가 아닌
 *            짧은 제보면 버리지 않는 안전 폴백(urgentPickResultText) · extras.js stripNavNoise 는 실제로 내비 문구를 걷어 낸 뒤 남은 토막이
 *            잡음 낱말뿐일 때만 잡음으로 보고 '단속'·'석사동'·'퇴계동 단속' 같은 짧은 제보는 보존 · classifyUrgentConfirm 에
 *            올리기·올릴게·올려라·올려 놔·좋아·오케이·ok·yes·예스·해줘·해·ㄱ·고고 등 긍정 표현 보강(부정 우선 그대로) · 정적 캐시 v54 → v55.
 * v2.17.20: 🧹 후면 단속카메라 카드의 긴 출처·한계 설명 두 문단 제거 (2026-12-24 16:10 사장님 요청: 사진과 함께 "이 후면 카메라, 이 설명도 없애 줘.") —
 *          · #homeRearCard 에서 #rearSourceLine(내장 후면 카메라 54곳 · 강원특별자치도 · 기준일 … · 출처 … · 좌표를 확인하지 못해 뺀 곳 …)과
 *            .rear-limit(⚠ 화면이 꺼지거나 다른 앱(배민·쿠팡) 뒤로 내려가면 …) 문단 제거(HTML) · renderRearSource() 는 설정 탭 #rearSourceNote 만 갱신(없는 #rearSourceLine 은 건드리지 않음) ·
 *            rearSourceText() 는 설정 탭 출처 표시용으로 그대로 유지 · 제목·토글(#rearToggleBtn)·상태(#rearStatusLine)·진행 방향(#rearHeadingLine)·
 *            알림 거리 200/250/300/500m(#rearRadiusSeg)·실제 자동 알림 로직(fireRearAlert·announceRearAlert·processRearPosition)·공식 후면 카메라 54곳 데이터(rear_cameras.json)는 그대로 · 정적 캐시 v53 → v54.
 * v2.17.19: 🎤 음성 정확도·말로 확인 + 🧹 후면 카메라 카드 알림 소리 시험 버튼 제거 (2026-12-24 15:09~15:1x 사장님 요청:
 *          "라이더는 두 손으로 핸들을 잡고 운전하면서 달리기 때문에 가급적이면 음성으로 하는 게 가장 좋아." ·
 *          "그리고 음석으로 하는 것도 주변 소리를 제거해서 본 음성만 제대로 전달될 수 있도록 정확하게 민감도 높여서 해 줘." ·
 *          "이거 알림 소리 시험도 지워버려.") —
 *          · 모든 음성 인식(주소 메인 마이크·긴급·전화·배달·정비·정보방)에 maxAlternatives = 5 를 통일하고
 *            X.pickBestSpeechAlternative(r, mode) 로 후보 5개 중 모드에 가장 맞는 후보를 고른다 (기존 r[0] 만 읽던 낭비 제거 · confidence 0/없음은 불이익 없음) ·
 *            X.stripNavNoise 로 내비게이션 안내 상투어('약 200m', '과속방지턱이 있습니다', '안전 운행하십시오' …)만 지우고
 *            실제 제보('석사동 사거리 단속 중' · '퇴계동 단속 카메라' · '남춘천역 신호 단속')는 그대로 둔다 ·
 *            모든 후보가 내비 안내뿐이면 '' → '주변 내비 소리만 들린 것 같아요. 다시 말씀해 주세요.' 안내 ·
 *            ※ 정직한 한계: 안드로이드 크롬 Web Speech API 는 OS·구글 마이크 파이프를 써서 자바스크립트 실시간 소음 제거(DSP)를 끼워 넣을 수 없다.
 *              그래서 '주변 소리 완벽 제거' 같은 과장은 하지 않고, 실제로 동작하는 후보 선택·내비 문구 제거·말로 확인만 담았다.
 *          · 🚨 긴급 확인을 끝까지 말로: 확인 시트가 뜨면(쿨다운 0) 380ms 뒤 speak() 로 "○○ 단속 중, 올릴까요? 올려 또는 취소라고 말씀하세요."
 *            → 음성이 끝나면(onDone) 최대 4.5초(URGENT_CONFIRM_LISTEN_MS) 확인 대답을 듣는다 · 긍정(응·어·네·예·올려·보내·확인·맞아·그래·고·전송)
 *            → 기존 urgentQuickConfirmClick() 그대로 실행(2분 쿨다운·지역 범위 접두·푸시 경로 100% 동일) · 부정(아니·취소·그만·닫아·하지마·말고) → 닫기 + '취소했어요.' ·
 *            '다시' → 다시 말하기 · 무응답·실패 → 자동으로 올리거나 닫지 않고 확인 시트에 그대로 멈춰 손으로 누를 수 있게 안전 대기 ·
 *            쿨다운 중에는 묻지 않는다 · 확인/다시 말하기/취소 버튼을 누르면 진행 중인 확인 듣기 즉시 중단(_urgentConfirmToken 가드 + stop) ·
 *            기존 빨간 확인·다시 말하기·취소 버튼은 100% 그대로 · 설명서·설정에 헬멧 블루투스/이어폰 마이크 팁 1줄 · 정적 캐시 v52 → v53.
 *          · 같은 버전 추가 요청(사진): #homeRearCard 의 '🔔 알림 소리 시험'(#rearTestBtn) 버튼·.rear-quick-row 제거 · rearTestBtn 클릭 리스너 제거 ·
 *            공용 알림 함수(fireRearAlert·announceRearAlert·testRearAlertSound)는 유지 · 토글·알림 거리·출처줄·한계 안내·실제 자동 알림은 그대로.
 * v2.17.18: 🧹 후면 단속카메라 카드에서 '내가 추가한 후면 카메라' 직접 추가·관리 영역 제거 (2026-12-24 14:57 사장님 요청: "내가 추가한 후면 카메라, 그거 내용부터 그 부분은 없애 버려.") —
 *          · #homeRearCard 에서 이름 입력칸(#rearAddName)·📍 지금 위치에 후면 카메라 추가(#rearAddBtn)·내가 추가한 후면 카메라 관리(#rearManageDetails·#rearManageSummary·#rearMyList·#rearMyEmpty·#rearManageNote) 제거 ·
 *            renderRearMyList·setRearManageNote·addRearCameraAtCurrentPosition·deleteRearCamera·saveRearUserCams 제거 · rearAllCameras() 는 내장 공식 54곳(state.rearCameras)만 알림 대상으로 사용 ·
 *            rearSourceText() 의 '내가 추가한 카메라 N곳' 문구 제거('내장 후면 카메라 54곳 · …' 만 표시) · 알림 토글·거리(200/250/300/500m)·상태/진행 방향·🔔 알림 소리 시험(#rearTestBtn)·한계 안내는 그대로 ·
 *            기존 localStorage rider_voice_rear_cams_v1 은 지우지 않고 읽지도 않음(레거시 키 보존) · 백업 내보내기/가져오기에서 rearUserCams 제외 · 정적 캐시 v51 → v52.
 *          · 같은 버전 추가 요청(2026-12-24 15:0x 설정 탭 사진): 행안부 도로명주소 승인키(confmKey) 카드(#jusoKeyCard)를 hidden 처리(index.html) ·
 *            일반 라이더가 헷갈리지 않게 주소 검색 실패 폴백 안내를 '주소 검색 서버에 잠시 연결하지 못했어요. 잠시 뒤 다시 말씀해 주세요.' 로 다듬음('승인키' 안내 문구 제거) ·
 *            config.js jusoProxyUrl · fetchJuso() 프록시 호출 로직은 그대로.
 * v2.17.17: 🗺️ 동선 보기 실제 도로 지도 (2026-12-24 14:46 사장님 요청: "동선 보기를 그냥 저 지도처럼 보여 줄 수는 없나?") —
 *          · 빈 배경 그림 대신 OpenStreetMap 무료 타일(`https://tile.openstreetmap.org/{z}/{x}/{y}.png` · © OpenStreetMap contributors)을
 *            <canvas> 에 직접 그려 배달 동선을 실제 도로 위에 표시(외부 라이브러리·API 키 없음 · img.crossOrigin = 'anonymous') ·
 *            Web Mercator 변환·자동 줌은 extras.js `trackWorldPx`·`latLngToTile`·`trackAutoZoom`·`trackTileGrid`(줌 11~17 · 1점이면 16 · 여백 18%) ·
 *            `trackTileCache`(z/x/y 키)에 타일을 메모리 캐시해 ▶ 재생 프레임마다 다시 받지 않음 · 화면에 보이는 타일만(보통 6~12장) ·
 *            타일 로드 완료 시 현재 재생 위치(upto)·줌 유지한 채 다시 그림(시트 닫힘·다른 줌이면 건너뜀) · 타일 실패는 조용히 무시하고 격자 배경 위에 경로만 표시 ·
 *            `#trackZoomIn`(+)·`#trackZoomOut`(−)·`#trackZoomFit`(맞춤 · 다시 자동) 버튼 · `#trackZoomLabel` ·
 *            경로는 흰 외곽선(halo) + 진한 주황(#ea580c) · 출발(초록)·현재/도착(빨강) 마커 · 흰 테두리 글씨 ·
 *            캔버스 우측 하단 `© OpenStreetMap contributors` 반투명 라벨(PNG 저장에도 포함) · PNG 저장 SecurityError 안내 · 정적 캐시 v50 → v51.
 * v2.17.16: 🗑️ 채팅방(정보방) 개인 삭제 (2026-12-24 14:11~14:13 사장님 요청: "여기 있는 건 어떻게 지워? 없으면 만들어야지." → "각자 개인이 지을 수 있게.") —
 *          · 각자 개인 폰 화면에서만 글을 숨긴다(localStorage `rider_voice_community_hidden_v1` · 최근 500개 ID · 서버 community_posts 는 절대 건드리지 않음 — 다른 라이더 폰에는 그대로 남는다) ·
 *            `loadCommunityHidden()`·`saveCommunityHidden()`·`isCommunityPostHidden(id)`·`hideCommunityPostLocal(id)`·`hideAllCommunityPostsLocal()` ·
 *            `visibleCommunityPosts()` 가 숨긴 ID 를 빼므로 채팅방 목록·홈 최신 글(`#homeLatestPost`)·낭독·긴급 알림에서 빠진다 · 새 ID 글은 정상 표시 · 관리자 서버 삭제(`deleteCommunityPost`)는 그대로 ·
 *            `#communityClearMineBtn` '🗑️ 전체 삭제' — 한 번 누르면 바로 현재 보이는 글 모두 숨김 → 토스트 '내 화면에서 글 N건을 삭제했어요' · 보이는 글이 0건이면 버튼 숨김 ·
 *            카드마다 `🗑️ 삭제`(`.community-hide-btn`, 비관리자) — 한 번 누르면 바로 내 화면에서만 삭제(서버 호출 0회) → 토스트 '내 화면에서 삭제했어요' ·
 *            #communityAdminBar 안내: '각자 삭제·전체 삭제는 내 폰 화면에서만 지워져요 (다른 라이더 폰에는 그대로 있어요).' · 정적 캐시 v49 → v50.
 * v2.17.15: 📍 지역별 긴급 알림 (2026-12-24 13:27~13:28 사장님 요청: "전체 사용자는, 전체 사용자가 맞는데. 춘천 지역이면 춘천 지역 사용자에게만 가고. 서울에서 전달된 건 서울에서만 전달되게 하게." · 기준: "각자 설정에 넣은 기본 지역 기준으로 가르면 될까요?" → "그래.") —
 *          · 공용 `regionScopeOf(raw)` — 특별시·광역시·특별자치시(서울·부산·대구·인천·광주·대전·울산·세종·제주)는 광역 이름으로 통일('서울 강남구'·'서울특별시'·'서울시 송파구'·'서울 · 강남역' → '서울') · 그 밖의 시·군은 도 이름·'시/군' 접미사를 떼고 시·군 이름만('강원특별자치도 춘천시'·'춘천시'·'춘천 온의동 사거리' → '춘천' · '경기도 수원시 영통구' → '수원') · 단서가 없는 '온의동 사거리'·'' → '' ·
 *            `sameUrgentRegion(postScope, viewerScope)` — 둘 다 비어 있지 않을 때만 비교해 같아야 전달(하나라도 비면 기존처럼 전달 — 기본 지역 미설정·전국 모드·옛 글은 조용히 놓치지 않게) ·
 *            `urgentRegionWithScope(place)` — 올릴 때 내 기본 지역 범위가 없거나 다르면 region 앞에 `scope + ' '` 를 붙여 저장(20자 제한, '온의동 사거리' → '춘천 온의동 사거리') ·
 *            `maybeAlertUrgentPost()`·`inboxSyncFromFeed()`·`handleUrgentPushPayload()` — 설정 기본 지역(`regionScopeOf(state.settings.city)`)과 다른 지역 긴급 글은 빨간 바·띵동!·음성·진동·알림함·배너 모두 실행하지 않음 ·
 *            `sendUrgentPushDirect` body 에 `scope` + 접두된 `record.region` · 설정 `기본 지역` 저장 시 켜 둔 푸시 구독 region 즉시 갱신(`refreshPushSubscriptionRegion`) + 서비스워커에 지역 범위 알림(`notifySwRegionScope` → SET_REGION) · 설정 힌트 '약 7초 동안' → '약 10초 동안' · 기본 지역 카드에 지역별 긴급 알림 설명 한 줄 · 정적 캐시 v48 → v49.
 * v2.17.14: 🚨 긴급 버튼 사용 설명서 (2026-12-24 13:25 사장님 요청: "어플에서 긴급 버튼 있잖아. 긴급 버튼 사용 설명서가 있어야 될 것 같은데. 긴급 버튼을 누르면 전체 사용자에게 전달됩니다." / "크게 안 넣어도 돼. 볼 수 있게끔만 넣어") —
 *          · #urgentGuideSheet 시트 — 긴급 시트 안 `❓ 사용 방법`(#urgentQuickGuideBtn) · 설정 `🚨 긴급 단속 알림` 카드 `📖 긴급 버튼 사용 설명서`(#urgentGuideOpenBtn) 두 입구에서 openUrgentGuide() ·
 *            긴급 시트에서 열면 마이크·쿨다운 타이머를 멈추고(closeUrgentSheet) 설명서를 연다 · 시작 화면 위에서 열면 is-over-splash(z-index 260) · 바깥 터치/×/닫기/ESC 로 닫기 ·
 *            #urgentGuideSpeak '🔊 들어 보기' → speak(URGENT_GUIDE_SPEECH, { force: true }) — 누를 때만 읽음(자동재생 없음) · 내용은 버튼 위치·하는 일·같은 지역(설정의 기본 지역) 라이더에게 전달·30분 만료·2분 1번·정차 후·받는 방법을 평소 글씨 크기로 차분하게 · 정적 캐시 v47 → v48.
 * v2.17.13: 🔊 새 버전 안내 음성 — 새 버전이 있을 때 글자뿐 아니라 음성으로도 안내 (2026-12-24 12:27~12:29 사장님 요청: "최신 버전 업데이트가 있을 때. 글자 띄워 주는 것도 띄워 주는 거지만 음성도 안내해 주면 안 될까?" / "어플 열고 들어가면.") —
 *          · markUpdateReady(worker) 가 배지·글자 안내에 더해 새 서비스워커에게 버전(GET_VERSION → SW_VERSION)을 물어 '새 버전'을 확인하고,
 *            멘트 '새 버전이 있어요. 화면 위 업데이트 버튼을 누르면 바로 새 버전으로 바뀌어요.' 를 speak(UPDATE_VOICE_MSG, { force: false }) 로 읽는다(자동 읽어 주기 설정 존중) ·
 *          · PIN 시작 화면이 덮고 있으면(터치 전 자동재생 잠금) 바로 읽지 않고 대기만 해 두었다가, PIN 을 풀고 앱에 들어오는 순간(hideSplash finish · 첫 터치로 워밍업된 뒤) 한 번 읽는다 · 첫 터치 unlock 에서도 대기 멘트를 확인 ·
 *          · 긴급 단속 알림이 말하는 중(또는 띵동! 예고음 대기 중)이거나 다른 음성이 나오는 중이면 끊지 않고 2초 뒤 다시 시도(최대 15번) ·
 *          · 반복 방지: localStorage 'rider_voice_update_voice_v1' 에 안내한 새 버전·날짜 기록 — 새 버전이 다르면 다시 안내, 같은 버전은 날짜가 바뀌면 하루 한 번까지 다시 안내 · 업데이트 성공(applyAppUpdate) 시 대기·타이머만 정리하고 기록은 남김 · 정적 캐시 v46 → v47.
 * v2.17.12: 🗑️ 알림함 전체 삭제 — 한 번 누르면 바로 모두 삭제 (2026-12-24 12:11~12:12 사장님 요청: "아, 알림창에서 알림음, 알림 올라온 거 전체 삭제 한꺼번에 할 수 있는 기능 하나 만들어." / "한 번 누르면.") —
 *          · #inboxClearAll 문구 '전체 비우기' → '🗑️ 전체 삭제' · 2단계 확인(첫 탭 확인 문구) 제거 — 받은 알림이 1건 이상이면 첫 클릭 한 번에 state.inboxItems = [] · 삭제한 id/postId 는 state.inboxDeleted 에 기록(피드 재동기화에도 안 살아남) ·
 *          · 지운 뒤 closeUrgentNotifications() 로 폰 상단 알림창에 남은 라이더 보이스 긴급 푸시 알림도 함께 닫음(다른 앱·안드로이드 시스템 알림 전체는 웹앱 권한상 닫을 수 없음) · 토스트 '알림 N건을 모두 삭제했어요' · 알림 0건이면 버튼 숨김 · 정적 캐시 v45 → v46.
 * v2.17.11: 🛵 주소 안내 음성이 끝나기 전에 티맵이 자동으로 열리던 문제 수정 (2026-12-24 12:04 사장님 제보: "주소 찾기에서 주소가 뜨면서 주소 안내 멘트가 나오는데, 그 멘트가 끝나기 전에 내비가 연결돼 버려서 안내 음성을 다 들을 수가 없어. 너무 빨라. 안내 음성이 다 끝난 다음에 넘어가도록 해.") —
 *          · 원인: renderAnswer() 가 주소 결과를 그리자마자 startAutoMapCountdown(links) 를 불러 7초 카운터가 끝나면 openAutoMapTarget() 이 티맵을 열어 안내 음성(TTS)을 끊었다 ·
 *          · renderAnswer: 이제 prepareAutoMapWait(links) 로 '🔊 안내 음성을 듣고 있어요. 끝나면 티맵으로 이동' 대기 상태만 둔다(바·지금 열기·취소 버튼은 그대로 동작) ·
 *          · showAnswer/flipAnswer/기록·캐시 다시 보기: speakAnswerForAutoMap() 로 speak(answer.speech, { onDone }) 를 호출 — 음성이 끝난 뒤(onDone)에만 7초 카운트다운 시작 ·
 *            speak() 가 false(발화 안 함: autoSpeak 꺼짐·TTS 미지원 등)면 예전처럼 바로 카운트다운 ·
 *          · 새 질문·새 결과·취소(autoMapCancelBtn)·지금 열기·지도 링크 클릭 시 cancelAutoMapCountdown() 이 _autoMapToken 을 올려 대기·타이머·예약된 onDone 을 모두 무효화(오래된 onDone 이 뒤늦게 와도 이동하지 않음) ·
 *          · 다시 듣기(replayBtn)는 자동 이동을 새로 예약하지 않음(대기 중이면 다시 읽은 음성 끝에만 카운트다운) · 카운트다운 7초(AUTO_MAP_COUNTDOWN_SEC) 유지 · 정적 캐시 v44 → v45.
 * v2.17.10: ⏱️ 긴급 알림 확인 시트 카운트다운·버튼 정리 + 📱 다른 폰에서 긴급 글자 10초 유지 (2026-12-24 01:05·01:09 사장님 제보: "빨간 버튼, 확인 버튼이 잘 안 먹혀" / "단속 중이라고 보냈는데 다른 핸드폰에서는 그냥 신호음만 들리고 액정에 표시가 안 돼. 글자도 안 떠. 글자 뜨는 시간도 한 10초 정도 되게 길게 잡아서 다시 해 봐.") —
 *          · URGENT_BAR_SHOW_MS 7000 → 10000(약 10초) · PUSH_BAR_LINGER_MS 1200 → 10000(낭독이 빨리 끝나도 빨간 긴급 바 글자가 1.2초 만에 사라지지 않는다) ·
 *          · 화면이 꺼져 있거나 다른 앱을 보는 동안(document.hidden)에는 긴급 바가 저절로 내려가지 않고 기다렸다가, 화면이 다시 보이면(visibilitychange) 그때부터 10초 보여 준다(소리만 듣고 액정에 글자가 없는 문제 방지) ·
 *          · showUrgentBar: hidden=false · is-show · is-urgent · is-over-splash · 장소/본문 글자 노드를 그대로 채움(추가 버그 없음 확인) · sw.js push 본문 빈 문자열 fallback 유지 ·
 *          · #urgentQuickConfirm: 쿨다운 중 disabled + 버튼 문구 "1분 12초" / "45초 남음" (URGENT_COOLDOWN_MS 2분 그대로) · 시트가 열려 있는 동안 1초 타이머(urgentCooldownTick)로 갱신 · 0초가 되면 자동으로 disabled=false + "확인" 복원 · 시트를 닫으면 clearInterval(타이머 정리) ·
 *          · :disabled 는 흐릿한 연분홍 대신 뚜렷한 회색(#cbd5e1 바탕 · #475569 글씨 · 그림자 없음) · urgent.submitting 중에는 "올리는 중…" 문구 유지 ·
 *          · 쿨다운 안내 문구를 초 단위로: "긴급 알림은 (그때 2분에 1번) … (약 ○초 뒤에 다시)"(v2.17.22부터 30초에 1번 문구) — input·confirm 단계에서 표시 · 쿨다운이 끝나도 draft 가 있으면 확인 한 번에 바로 올라감 ·
 *          · #urgentQuickRetry "다시 말하기" white-space: nowrap · 취소 / 다시 말하기 / 확인 3버튼 한 줄(360px 폭) · 정적 캐시 v43 → v44.
 * v2.17.9: 💌 초대 카톡 공유 링크 누락 수정 — shareInvite() 가 navigator.share 에 넘기는 data 의 text 를 inviteFullText()(INVITE_TEXT + '\n' + INVITE_URL)로 바꿔
 *          링크가 항상 글 안에 포함되게 함(안드로이드 카톡이 url 필드를 누락/글씨로만 붙이던 문제) · url 필드는 제거(안드로이드 크롬이 text 와 url 을 한 칸 띄어 합치므로 주소가 두 번 붙는 것 방지) ·
 *          INVITE_TEXT 4줄 문구·INVITE_URL·클립보드 복사 경로(copyInviteText/fallbackCopyInvite)는 그대로 · 정적 캐시 v43.
 * v2.17.8: 🚨 긴급 버튼 반응·음성 인식 개선(2026-12-24 00:0x 춘천 퇴계동 통화: "긴급 버튼이 누르면 제대로 착착 작동이 안 돼, 늦게 작동되거나, 말귀도 잘 못 알아듣고, 버튼 민감도를 높여서 탁 치면 빨리 되게끔, 누르자마자 1초에서 2초에는 말을 전달할 수 있게 다듬어 봐") —
 *          ① 🚨 버튼(#urgentQuickBtn · #splashUrgentBtn): 포인터 리스너를 캡처 단계(capture:true, passive:true)로 달아 아이콘·라벨을 눌러도 즉시 pointerdown 감지 ·
 *             touch-action: none · -webkit-touch-callout: none · user-select: none · 자식 요소 pointer-events: none · 터치 영역 확대(urgent-fab 56→64px · splash-key-urgent 54→58px · 광고 바 회피 body.ad-visible 규칙 유지) ·
 *             pointercancel 은 무시(살짝 흔들려도 취소 안 됨) · ghost click 무시(suppressClickUntil/ghostClickUntil) 유지
 *          ② openUrgentSheet → startUrgentQuickListen 안에서 rec.start() 를 DOM 갱신보다 먼저 호출(제스처 안에서 최대한 빨리) · 시트가 열리자마자 urgent.listening=true ·
 *             '듣는 중… 바로 말씀하세요' 즉시 표시(rec.onstart 전에도) · 조용해졌을 때 자동 종료 4000ms → 2000ms(URGENT_SILENCE_MS) · 최대 20초 유지 · 듣는 중에도 확인 버튼 살아 있음 유지
 *          ③ 말귀 보정: 정밀 매칭(춘천 지명 오인식 표 A.correctRegionToken 재사용 + 좁은 어절 보정 표 '석사 사거리'→'석사동 사거리' 등)일 때만 고치고
 *             보정한 경우에만 확정 상태문구에 원문을 남김('이렇게 올릴까요? (들린 말: “…”)') · '속도위반·신호위반·카메라·단속중' 같은 표현은 '단속 중'으로 통일 ·
 *             no-speech·2자 미만은 '잘 안 들렸어요 — 다시 말하기' 상태로 두고 #urgentQuickRetry 바로 표시 · network/not-allowed/service-not-allowed 는 기존 권한 안내 문구 · 정적 캐시 v42.
 * v2.17.7: 🔔 백그라운드 푸시 자동 낭독 — sw.js push 가 보내는 URGENT_SPEAK 를 앱이 백그라운드(document.hidden === true)에서 받아도
 *          '띵동!' + 음성 멘트를 바로 시도한다(막는 hidden 검사 없음 확인 · pendingAfterSplash=false 유지) · 같은 postId 푸시가 10초 안에
 *          두 번 오면(웹훅 + 앱 직접 호출) 한 번만 읽도록 URGENT_PUSH_DEDUPE_MS = 10000 · urgentLastSpoken(id·at) 가드.
 *          ※ 앱을 완전히 종료(탭 닫힘·최근 앱에서 삭제)하면 브라우저 보안상 TTS 자동 재생 불가 — OS 알림음 + 🔊 듣기 로 동작.
 * v2.17.6: 📱 화면 켜짐 유지(Screen Wake Lock) + 푸시 알림 소리 보강(2026-12-23 23:0x 통화: "화면이 꺼져도, 어플이 꺼져 있어도 알림 표시도 되고 띵동 소리도 나고 멘트도 나와야지.") — ① navigator.wakeLock.request('screen'): 비밀번호를 풀고 홈이 보일 때( hideSplash ) 요청 · document.hidden 이면 releaseWakeLock() · visibilitychange 로 돌아오면 재요청 · 해제 이벤트(onWakeLockReleased) 시 배지 숨김 · 미지원 브라우저(구성·일부 삼성)는 예외 없이 통과 · ② 설정 탭 '#toggleKeepScreen' '📱 화면 켜짐 유지(배달 중 화면 꺼짐 방지)' 기본 켜짐(keepScreenOn) · 상태 줄 '#keepScreenStatus' · 홈 상단 '#wakeBadge' '📱 화면 유지 중' · ③ sw.js 푸시 알림 옵션에 silent: false 명시 · 설정에 알림 소리 확인 안내 한 줄 · 정적 캐시 v40.
 * v2.17.5: 🔊 오디오 잠금(터치 전 무음) 보강(2026-12-23 22:47~22:52 춘천 행촌삼거리 실주행 제보: "설정에 v2.17.4 떠 있는데도 알림 띠만 살짝 떴다 사라지고 띵동!·음성 안내가 안 났다") — ① playDingDongSound: ctx.state 가 'running' 이 아니면(터치 전 자동재생 잠금) 예약음만 잡아 두고 true 를 보고하지 않고 false 로 반환(sharedDingAudioLocked) · ② announceRearAlert: 오디오가 잠겨 있으면 450ms 기다리지 않고 즉시 speak() 시도 + #rearAlertOverlay 안 '🔊 화면을 한 번 터치하면 소리가 켜져요' 안내 줄 표시(오디오 정상이면 숨김) · ③ initSharedDingAudioUnlock: 모든 제스처(pointerdown/touchstart/click/keydown)에서 AudioContext resume 과 함께 speechSynthesis 워밍업(빈 문장 · volume 0 · ko-KR) · ④ 후면 카메라 카드에 현재 진행 방향(#rearHeadingLine) 표시 · 정적 캐시 v39.
 * v2.17.4: 🔇 후면 카메라 '띵동!'·음성 무음 고착 버그 수정(2026-12-23 22:23~22:24 춘천 퇴계동·온의동 실주행 제보: "빨갛게 안전 운행 표시만 뜨고 음성이 딩동도 안 울리고 음성도 아예 안 오네") — ① urgent.speaking 고착 방지: 긴급 음성이 실제 재생 중(ttsIsSpeaking() + 15초 이내, urgent.speakingSince)일 때만 후면 알림을 미루고 아니면 바로 풀어 '띵동!' + 음성 실행 · startUrgentSpeech/flushUrgentSpeechPending 의 speak() 가 false 를 반환하면 urgent.speaking 즉시 해제 · ttsGuardTimer 만료 시에도 고착된 urgent.speaking 정리 · ② speak(): speechSynthesis.paused 면 먼저 resume(), 실제로 말하는 중(speaking || pending || ttsBusy)일 때만 cancel() 호출(쉬는 중 불필요한 cancel() 로 안드로이드 크롬 speak() 가 씹히는 문제 예방) · ③ 공용 AudioContext 방어: sharedDingAudioCtx.state === 'closed' 면 새로 생성 · playDingDongSound 가 suspended 상태에서도 resume() 보장·예외 없이 true/false 반환 · 정적 캐시 v38.
 * v2.17.3: 🚨 긴급 단속 알림 2가지 실사용 버그 수정 — ① 음성 인식(STT) 중복 누적 정리(cleanRepeatedPhrase·mergeUrgentTranscript·dedupeUrgentTranscript: "스무숲 스무숲 스무숲 스무숲 사거리 스무숲 사거리" → "스무숲 사거리", "후평사거리 후평사거리" → "후평사거리") — urgentParseSpeech·urgentExtractPlace·urgentAlertSpeech 에도 적용해 이미 저장된 중복 글도 깔끔하게 1번만 읽음 · ② 긴급 알림 소리 '띵동!' → 0.45초 뒤 최대 음량(1.0) 음성 순서로 통일(playUrgentBeep 이 후면 카메라와 같은 공용 AudioContext·playDingDongSound 재사용 · DynamicsCompressor · Web Audio 실패 시 즉시 TTS 폴백) · 첫 사용자 터치에서 공용 AudioContext unlock(resume) · 앱 열린 알림(showUrgentAlert)과 푸시 딥링크/메시지(handleUrgentPushPayload)에 동일 적용 · 잠금 화면 위 푸시도 pendingAfterSplash 로 막지 않고 즉시 낭독 시도 · 정적 캐시 v37.
 * v2.17.2: 🤖 메인 홈 오토바이 그림 우측 하단 AI 전화 버튼(#heroAiCallBtn) 제거 — setAiCallBusy()·리스너에서 hero 버튼 참조 삭제 · 홈 전화 걸기 카드 #aiCallBtn(🤖 AI 전화 하기)과 requestAiCall() 은 그대로 · 정적 캐시 v36.
 * v2.17.1: 🤖 AI 전화 버튼을 메인 홈 오토바이 그림(#heroCard) 우측 하단에도 추가(#heroAiCallBtn · 🤖 AI 전화)
 *          — 기존 requestAiCall() 그대로 재사용 · setAiCallBusy()가 #aiCallBtn 과 #heroAiCallBtn 둘 다 함께 busy/복귀 · 60초 쿨다운 공유 · 정적 캐시 v35.
 * v2.17.0: 🤖 AI 전화 하기 — 홈 #aiCallBtn → Supabase ai_call_requests(status='pending') INSERT · 60초 쿨다운(rider_voice_ai_call_at_v1) · 성공/실패 안내 · 정적 캐시 v34.
 * v2.16.8: 🔊 후면 카메라 안내 음성 멘트 변경 — 사장님 지정 "전방에 후방 카메라가 있습니다. 안전 운행하십시오." (양방향은 "전방에 양방향 카메라가 있습니다. 안전 운행하십시오.") · 화면 알림 띠 제목·name·limit 표기는 그대로 · 정적 캐시 v33.
 * v2.16.7: 🔔 후면 카메라 알림 예고음 '띵동!' — 사장님 요청 "알림 울리기 전에 띵동 한 번 울려 주고 그다음에 전방에 후면 카메라"
 *          · fireRearAlert: 진동·알림 띠는 즉시 → 맑은 2음 '띵동!'(C6 1046Hz 0.16초 → 살짝 쉼 → G5 784Hz 0.24초 · sine+triangle 배음 2겹 · gain 1.0 최대 음량 · 부드러운 감쇠 엔벨로프 · DynamicsCompressor)을 먼저 1회 재생 →
 *            0.45초 뒤 speak(phrase, { force: true, volume: 1.0 })로 "전방에 후면 단속카메라…" 안내(최대 음량 · 사장님 추가 요청 "음성이나 딩동 소리도 좀 크게") ·
 *          · Web Audio 가 없거나 막혀 오류가 나면 곧바로 speak() 로 fallback — 음성 안내가 절대 막히지 않는다 · 테스트 버튼(rearTestBtn)도 같은 흐름 · 정적 캐시 v32.
 * v2.16.6: 📷 후면 카메라 반대 차선 오알림 수정 — 진행 방향 추적을 state.rearAnchorPos(기준점)·state.rearLastHeading(마지막 유효 방향)으로 분리
 *          (매 틱 덮어쓰던 rearLastPos 때문에 12m 미만 저속·신호 대기에서 방향이 계속 null 이 되던 문제) ·
 *          GPS heading(speed>=1.5m/s) 우선, 없으면 anchor 에서 12m 이상 이동한 두 점으로 방위각, 12m 미만이면 직전 방향을 90초까지 기억해 재사용 ·
 *          단방향 카메라는 방향을 모르면(null) 울리지 않고 ±60° 이내일 때만 알림 · 반경 안에서 이미 지나친(뒤쪽) 카메라는 건너뜀 ·
 *          춘천 단방향 6곳 bearingDeg 재검증(지도 도로 형태 기준). 정적 캐시 v31.
 * v2.16.5: 🔔 알림함 — 받은 긴급·공지 알림 모아보기(localStorage rider_voice_alert_inbox_v1 · 최대 100건) · 미읽음 배지(열면 읽음) ·
 *          전체/긴급/공지 필터 · 🔊 다시 듣기 · 개별 삭제 · 전체 비우기(deletedIds 기억) · 정보방 동기화(urgent → 긴급, [공지]/category '공지' → 공지) ·
 *          하단 광고 자리(#adSlot)·광고 바(#adBar) ↔ 🚨 버튼 14px 이상 간격(겹침 0) · `긴급으로 올리기 (이번 글만)` 문구 ·
 *          💌 초대 문구를 `설치 방법` 1·2·3번 + 링크만으로 간결하게.
 * 화면·음성(STT/TTS)·저장(localStorage)·행안부 API·Supabase 광고·동네 정보방·상단 알림을 연결한다.
 * v2.9.0: 📞 전화 걸기(음성·번호부·tel: 링크) · 🛵 오토바이 정비 일지 추가.
 * v2.10.0: 📷 후면 단속카메라 GPS 근접 알림 추가(기본 꺼짐 · 250m · 3분 쿨다운 · 직접 추가/삭제).
 * v2.11.0: 🖼️ 시작 화면(오토바이 그림 전체 화면 · 4자리 비밀번호 키패드 · 들어가기 버튼 · SHA-256 해시 저장 · 5회/10회 잠금 · 설정에서 비밀번호 바꾸기) 추가.
 * v2.12.0: 🔢 4자리 비밀번호를 한 번 누르면 바로 입장(들어가기 버튼 제거) · 숫자 키패드 54px로 축소 · 화면 맨 아래 하단 광고 바(15~30초마다 8~12초 슬라이드 · × 닫기 · 설정 스위치 · TTS/시작화면/후면카메라 알림 중 미표시).
 * v2.13.0: 🚨 긴급 단속 알림 — 하단 바(#adBar)를 광고/긴급 공용으로 확장(긴급이 오면 같은 자리에 빨간 긴급 바 약 7초 · 큰 소리 TTS · 진동 · 확인) · 어느 화면에서나 항상 보이는 빨간 🚨 버튼으로 한 번 눌러 말해서 바로 긴급 글 올리기 · 정보방 글쓰기 긴급 토글 · 2분 1회 · 30분 만료 · 목록 맨 위 빨간 긴급 배지.
 * v2.13.1: 사장님 요청 — ① 시작(잠금) 화면 숫자 키패드 7 아래 빨간 🚨 긴급 버튼(#splashUrgentBtn): 비밀번호를 풀지 않고 누르는 즉시 음성 인식부터 시작해 확인 한 단계만 거쳐 올린다. 시트는 시작 화면(z-index 200) 위(260)에 열리고, 닫으면 잠금 화면 그대로 돌아온다(첫 비밀번호 설정·비밀번호 바꾸기 단계에서는 숨김). ② 시작 화면 오토바이 그림 더 밝게 · ③ 후면 단속카메라 단방향 진행 방향 필터(반대 방향이면 안 알림) · ④ 🎤 말로 정비·주유 추가와 주유 항목.
 * v2.14.0: 실제 Supabase 프로젝트(Rider-voice) 연결 — config.js 에 공개 Project URL · Publishable Key 기본값 내장(모든 라이더 폰 자동 연결) · 신형 sb_publishable_ 키는 apikey 헤더로만 보내고 Authorization: Bearer 에는 로그인 토큰만 보냄.
 * v2.14.1: 사장님 요청 — 🚨 긴급 단속 알림 올리기 간격 제한을 10분 → 2분으로 줄임(같은 기기 기준 · 서버 트리거도 2분).
 * v2.15.0: 사장님 요청 — 📲 꺼져 있을 때도 긴급 알림 받기(무료 Web Push · 카톡처럼 상단 알림창 유지 · 🔊 듣기 버튼 → 앱이 열리며 큰 목소리 낭독, 낭독이 끝나면 알림창·빨간 긴급 바 자동 닫힘) + 🔄 최신 버전 업데이트 버튼(설정 맨 위 · 앱 캐시만 비우고 새로고침 · 메모·비번·정산·사진 그대로) + 새 버전 배지.
 * v2.15.1: 📲 꺼져 있을 때도 긴급 알림(Web Push) — 사장님이 생성한 실제 VAPID 공개 키를 config.js 에 연결(앱 기능 변화 없음 · 정적 캐시 v24).
 * v2.16.0: ☀️ 사장님 요청 — 앱 전체를 낮에도 환하고 또렷하게 잘 보이는 고대비 라이트 테마로 바꿈(styles.css 전면 라이트 팔레트 · index.html theme-color/manifest 밝은 톤 · 기능 변화 없음 · 정적 캐시 v25).
 * v2.16.1: 💌 친구 초대 — 홈 탭 위쪽·설정 탭 #updateCard 안쪽 아래에 작고 슬림한 `초대` 버튼(누르면 카톡·문자로 설치 주소 https://steep-disk-8d9a.psy851400.workers.dev 를 보냄) · navigator.share 지원 시 네이티브 공유 시트, 미지원/실패 시 클립보드 복사(토스트) · AbortError 는 조용히 무시 · 📲 홈 화면에 설치 띠(beforeinstallprompt · 1탭 설치 · standalone/닫음 제외) · 삼성 인터넷 등 강제 다크 모드 방지(color-scheme: light only) · 🚨 실제 폰 푸시 구독 긴급 수정(PushSubscription.toJSON() 에서 keys 를 꺼내 registerPushSubscription 호출부에서 평탄화) · 정적 캐시 v26.
 * v2.16.2: 💬 사장님 요청 — 카카오톡 인앱 브라우저(KAKAOTALK · 앱 모드 아님)로 열면 헤더 바로 아래에 노란 안내 배너 + `📲 설치 화면으로 열기` 버튼(1탭 → kakaotalk://web/openExternal?url=<현재 주소> 로 외부 브라우저 호출, 실패 대비 `⋮ → 다른 브라우저로 열기` 1줄 안내 · × 닫기 = rider_voice_kakao_dismissed_v1) · 아이폰은 `아래 ↗ → Safari로 열기 → 공유 → 홈 화면에 추가` 안내. 홈 `초대` 버튼이 오른쪽 아래 🚨 긴급 버튼에 가려지지 않게 왼쪽 정렬 + 오른쪽 여백(padding-right 68px) 확보. 정적 캐시 v27.
 * v2.16.3: 🚨 긴급 글 INSERT 성공 직후 클라이언트에서도 send-urgent-push Edge Function 을 직접 fire-and-forget POST 호출
 *          (Database Webhook 이 안 불리는 경우 대비 · 실패해도 글 올리기 성공 · console.warn 만) · 긴급 INSERT 는 Prefer: return=representation 으로 만든 행(id)을 받아 넘김
 *          · 푸시 알림 태그를 글마다 'urgent-<postId>' + renotify: false 로 → 같은 글 푸시가 2번 와도 OS 알림 1개로 합침 · 정적 캐시 v28.
 * v2.16.4: 👆 사장님 실사용 피드백 — "확인 버튼 빨간 거 원터치가 잘 안 돼, 막 두들겨야 되더라"
 *          · 🚨 버튼(#urgentQuickBtn · #splashUrgentBtn)은 pointerdown 즉시 시트를 열고(뒤따르는 click 무시 · 짧은 진동 + is-pressed),
 *            시트가 열리는 0ms 에 "듣는 중…" 상태로 바뀜 · 그 탭의 click 이 백드롭을 눌러 곧바로 닫히지 않게 500ms 가드
 *          · 시트 빨간 `확인` 버튼은 "듣는 중"에도 눌린다 — 누르면 바로 듣기를 멈추고 지금까지 들린 말로 올린다(disabled 로 죽어 있던 문제 수정)
 *          · 올리는 동안 버튼 disabled + "올리는 중…" 표시로 중복 탭 방지 · 하단 긴급 바 확인 버튼 76×52 · × 와 10px 간격 · 🚨 버튼이 긴급 바 높이만큼 위로(겹침 0) · 정적 캐시 v29.
 * 보안 원칙: 사용자 입력(메모·광고·주소·기록·동네 정보)은 항상 textContent 로만 화면에 그린다. (HTML 문자열 주입 방식 미사용)
 */
(function () {
  'use strict';

  var P = window.RiderParser;
  var X = window.RiderExtras;
  var A = window.RiderAds;
  var Ph = window.RiderPhotos;
  var C = window.RiderCloud;
  if (!P || !X || !A || !Ph || !C) {
    try { console.error('라이더 보이스: 스크립트 로드 순서를 확인하세요.'); } catch (e) {}
    return;
  }

  var KEYS = {
    memos: 'rider_voice_memos_v1',
    history: 'rider_voice_history_v1',
    cache: 'rider_voice_cache_v1',
    settings: 'rider_voice_settings_v1',
    earnings: 'rider_voice_earnings_v1',
    deliveries: 'rider_voice_deliveries_v1',
    tracks: 'rider_voice_tracks_v1',
    demoAds: 'rider_voice_ads_demo_v1',
    adminSession: 'rider_voice_admin_session_v1',
    community: 'rider_voice_community_v1',
    communityReported: 'rider_voice_community_reported_v1',
    communityHidden: 'rider_voice_community_hidden_v1',   // v2.17.16: 내 폰 화면에서만 지운 글 ID (최근 500개)
    communityLiked: 'rider_voice_community_liked_v1',
    communityMyComments: 'rider_voice_community_mycomments_v1',
    communityNickname: 'rider_voice_community_nickname_v1',
    communityDevice: 'rider_voice_community_device_v1',
    phones: 'rider_voice_phones_v1',
    maintenance: 'rider_voice_maintenance_v1',
    rearUserCams: 'rider_voice_rear_cams_v1',   // v2.17.18: 직접 추가 기능 제거 — 레거시 키(읽지·쓰지 않음 · 기존 저장값은 그대로 둠)
    pin: 'rider_voice_pin_v1',
    pinGuard: 'rider_voice_pin_guard_v1',
    urgentRead: 'rider_voice_urgent_read_v1',
    urgentCooldown: 'rider_voice_urgent_cooldown_v1',
    urgentDedupe: 'rider_voice_urgent_dedupe_v1',   // v2.18.1: 마지막 긴급 글 { region, body, at } — 같은 곳·같은 문구 30초 중복 방지
    urgentOwn: 'rider_voice_urgent_own_v1',   // v2.25.13: 🔇 내가 방금 올린 긴급 글 [{ id, at }] — 보낸 폰 자기 글 재울림 0 (10분 · 최신 10건)
    alertInbox: 'rider_voice_alert_inbox_v1',   // v2.16.5: 🔔 알림함 (긴급·공지 모아보기 · 최대 100건 · 최신순)
    rearAlertLog: 'rider_voice_rear_alert_log_v1',   // v2.17.29: 📋 최근 후면 카메라 알림 기록 (최대 20건 · 재발 확정 진단용)
    errandRequester: 'rider_voice_errand_requester_v1',   // v2.19.0: 🙋 심부름 요청자 토큰 (취소·완료·라이더 연락처 확인용)
    errandRider: 'rider_voice_errand_rider_v1',           // v2.19.0: 🙋 심부름 수락 라이더 토큰
    errandMine: 'rider_voice_errand_mine_v1',             // v2.19.0: 🙋 내가 올린/수락한 심부름 기록 (수락한 연락처·상세 주소 포함 · 이 기기에만)
    errandSeen: 'rider_voice_errand_seen_v1'              // v2.19.0: 🙋 이미 본/알린 심부름 id (중복 알림 0)
  };

  var COMMUNITY_CATEGORIES = ['콜 많음', '도로 막힘', '단속 주의', '노면 미끄러움', '기타', '배민', '쿠팡', '장비', '사고·보험'];
  var COMMUNITY_FEED_ALL = '전체';
  var COMMUNITY_MAX_BODY = 80;
  var COMMUNITY_MAX_NICK = 12;
  var COMMUNITY_COMMENT_MAX = 60;
  var COMMUNITY_HIDDEN_MAX = 500;   // v2.17.16: 내 화면에서 지운 글 ID 기억 한도
  var TOP_NOTIFY_MS = 10000;   // v2.19.2: 상단 알림 배너 표시 시간 4초 → 10초 (새 동네 정보 · 동네 심부름 상단 배너 공통)
  // v2.13.0: 긴급 단속 알림을 빨리 받으려고 새 글 확인 주기를 60초 → 25초로 줄였다.
  var COMMUNITY_POLL_MS = 25000;
  var URGENT_TTL_MS = 30 * 60 * 1000;        // 긴급 글 자동 만료: 30분
  var URGENT_COOLDOWN_MS = 10 * 1000;        // 긴급 글은 10초에 1번만 (같은 기기) — v2.18.1: 30초 → 10초 (v2.17.22: 2분 → 30초)
  var URGENT_DUPLICATE_WINDOW_MS = 30 * 1000;  // v2.18.1: 같은 region + 같은 body 는 30초 안에 두 번 올릴 수 없다 (알림 폭탄 방지 · 다른 곳·다른 문구는 10초 만에 바로)
  var URGENT_BAR_SHOW_MS = 10000;            // v2.25.0: 하단 빨간 긴급 바가 머무는 시간 — 10초 유지 (화면이 실제로 보일 때부터 10초 · 2026-12-26 02:38 사장님 "아니, 그대로 10초 해.")
  var URGENT_OWN_TTL_MS = 10 * 60 * 1000;    // v2.25.13: 🔇 내가 올린 긴급 글 id 기억 10분 — 보낸 폰 자기 글 재울림 차단
  var URGENT_OWN_MAX = 10;                   // 최신 10건만
  // v2.16.5 🔔 알림함 — 받은 긴급·공지 알림 모아보기 (최대 100건 · 최신순)
  var INBOX_MAX = 100;
  var INBOX_DELETED_MAX = 300;
  var INBOX_URGENT_SYNC_MS = 24 * 60 * 60 * 1000;   // 앱 꺼져 있을 때 온 긴급 글은 최근 24시간 것까지 정보방에서 동기화
  // v2.15.0 📲 꺼져 있을 때도 긴급 알림(Web Push) · 🔄 최신 버전 업데이트
  var APP_VERSION = 'v2.25.14';
  // v2.17.0 🤖 AI 전화 하기 — 60초 쿨다운 · 홈 전화 걸기 카드 안 버튼 (#aiCallBtn · v2.17.2에서 오토바이 그림 위 hero 버튼만 제거)
  var AI_CALL_COOLDOWN_MS = 60 * 1000;
  var AI_CALL_AT_KEY = 'rider_voice_ai_call_at_v1';
  var AI_CALL_OK_MSG = '🤖 AI 비서한테 전화 부탁했어요. 1~5분 안에 전화가 와요.';
  var AI_CALL_WAIT_MSG = '이미 전화 부탁했어요. 조금만 기다려 주세요.';
  var AI_CALL_FAIL_MSG = '전화 부탁을 보내지 못했어요. 잠시 후 다시 해 주세요.';
  var aiCallBusy = false;
  // v2.16.1 💌 친구 초대 — v2.25.6: Cloudflare 설치 페이지(/get)를 보낸다 · ?v=2256 로 매 버전 카톡 미리보기·브라우저 캐시를 무효화한다
  var INVITE_URL = 'https://steep-disk-8d9a.psy851400.workers.dev/get?v=22514';
  var INVITE_TITLE = '라이더 보이스';
  // v2.25.3: 안드로이드 앱 ZIP 설치 안내 3줄 (링크는 inviteFullText() 가 마지막 줄에 그대로 붙인다)
  var INVITE_TEXT = '라이더 보이스 (안드로이드 앱)\n1. 아래 주소 열기 → 초록 [압축 파일(ZIP)로 받기]\n2. 내 파일 → 다운로드 → ZIP 압축 풀기 → .apk 설치 (차단 창 뜨면 보안 위험 자동 차단 잠깐 끄고 설치 → 끝나면 다시 켜기)\n3. 앱 열리면: 설정에서 기본 지역 선택 → 배달 중 감시 켜기';
  var INVITE_COPY_TOAST = '초대 문구가 복사됐어요! 카톡에 붙여 넣으세요.';
  var APP_CACHE_PREFIX = 'rider-voice-app-';
  var PUSH_TAG = 'rider-voice-urgent';
  var PUSH_TAG_PREFIX = 'urgent-';   // v2.16.3: 글마다 다른 긴급 알림 태그 'urgent-<postId>' (같은 글 푸시 2번 와도 OS 알림 1개로 합침)
  var PUSH_SPEECH_START_TIMEOUT_MS = 1200;   // 자동재생 정책으로 낭독이 시작 안 되면 큰 🔊 듣기 배너
  var PUSH_BAR_LINGER_MS = 10000;            // v2.25.0: 낭독이 빨리 끝나도 빨간 긴급 바·글자를 10초 유지 (화면이 보일 때부터 10초 · OS 알림창은 사용자가 누를 때까지 남긴다)
  var URGENT_PUSH_DEDUPE_MS = 10000;         // v2.17.7: 같은 글(postId) 푸시가 10초 안에 두 번 와도 한 번만 읽는다
  // v2.19.0 🙋 동네 심부름 — 15초 폴링 · 2시간 만료 · Nominatim/OSRM 8초 타임아웃 · 본 id 기억 200개
  var ERRAND_POLL_MS = 15000;
  var ERRAND_TTL_MS = 2 * 60 * 60 * 1000;
  var ERRAND_GEO_TIMEOUT_MS = 8000;
  var ERRAND_SEEN_MAX = 200;
  var ERRAND_REGION_CHIPS = ['춘천시', '원주시', '강릉시', '속초시', '화천군', '서울'];
  var ERRAND_FEE_QUICK = [5000, 10000, 15000, 20000];
  var urgentLastSpoken = { id: '', at: 0 };  // v2.17.7: 마지막으로 읽은 긴급 글 ID·시각 (폴링·푸시 중복 낭독 방지)
  var SHARE_CACHE_NAME = 'rider-voice-share-v1';
  // v2.16.1 📲 홈 화면에 설치 띠 (× 닫으면 다시 안 보임)
  var INSTALL_DISMISS_KEY = 'rider_voice_install_dismissed_v1';
  var deferredInstallPrompt = null;
  // v2.16.2 💬 카카오톡 인앱 브라우저 안내 (× 닫으면 다시 안 보임)
  var KAKAO_DISMISS_KEY = 'rider_voice_kakao_dismissed_v1';
  // v2.20.0: tesseract.js 원격 OCR — 번들하면 무료 APK 용량이 커져서(한국어 traineddata 포함) CDN 동적 로드를 유지하되
  //   버전을 5.1.1 로 고정하고 SRI(sha384) · crossOrigin 을 걸어 변조를 막는다. 로드 실패 시 아래 OCR 오류 안내대로 직접 입력으로 폴백.
  var OCR_LIB_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  var OCR_LIB_VERSION = '5.1.1';
  var OCR_LIB_INTEGRITY = 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F';
  var OCR_LANGS = 'kor+eng';
  var OCR_STATUS_LOADING = '글자를 읽는 중… 처음 1회는 모델 로딩으로 수 초 걸려요';

  var DEFAULT_SETTINGS = {
    city: P.DEFAULT_CITY,
    myName: '',    // v2.24.0 🏍️ 심부름 수락 때 요청자 화면에만 보이는 내 이름
    myPhone: '',   // v2.24.0 🏍️ 심부름 수락 때 요청자 화면에만 보이는 내 전화번호
    confmKey: '',
    proxyUrl: '',
    autoSpeak: true,
    rate: 1.0,
    showAdSlot: false,
    showAdBar: true,
    adSponsorText: '',
    adSponsorUrl: '',
    supaUrl: '',
    supaAnonKey: '',
    notifyBanner: true,
    notifyTts: true,
    urgentSound: true,
    alertsOn: true,   // v2.19.1: 🔔 알림 받기/끄기 전원 스위치 (다른 라이더·일반인이 보내는 알림 마스터 · 후면 카메라 알림은 별도)
    osNotify: false,
    keepScreenOn: true,   // v2.17.6: 화면 켜짐 유지(Wake Lock) 기본 켜짐 — 배달 중 화면 꺼짐 방지
    rearAlert: false,
    rearRadius: 300   // v2.18.0: 300m 고정 (사장님 지시 — 알림 거리 선택 UI 제거)
  };

  var HISTORY_LIMIT = 50;
  var BANNER_ROTATE_MS = 8000;

  var SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var ttsSupported = (typeof window.speechSynthesis !== 'undefined') && (typeof window.SpeechSynthesisUtterance !== 'undefined');

  /* ───────────────────────── v2.18.0: 안드로이드 앱(APK) 네이티브 브리지 ─────────────────────────
   *  Capacitor 7 WebView 안에서는 MainActivity 가 등록한 커스텀 플러그인 "RiderNative" 가
   *  window.Capacitor.Plugins.RiderNative 로 주입된다 (Capacitor 7.6.11 JSExport.getPluginJS).
   *  웹(Chrome/iPhone)에는 아예 없으므로 모든 기능이 기존 코드 100% 그대로 동작한다. */
  function riderNativePlugin() {
    try {
      if (typeof window === 'undefined' || !window.Capacitor) return null;
      var P = window.Capacitor.Plugins;
      if (!P || !P.RiderNative) return null;
      return P.RiderNative;
    } catch (e) { return null; }
  }
  function isRiderNativeApp() { return !!riderNativePlugin(); }
  function riderNativeCall(method, opts) {
    var p = riderNativePlugin();
    if (!p || typeof p[method] !== 'function') return Promise.resolve(null);
    try { return Promise.resolve(p[method](opts || {})); } catch (e) { return Promise.reject(e); }
  }
  function riderNativeListen(eventName, cb) {
    var p = riderNativePlugin();
    if (!p || typeof p.addListener !== 'function') return null;
    try { return p.addListener(eventName, cb); } catch (e) { return null; }
  }
  var HAS_NATIVE_BRIDGE = isRiderNativeApp();
  if (HAS_NATIVE_BRIDGE) ttsSupported = true;   // APK 안에서는 네이티브 TextToSpeech 사용

  /* ── v2.18.0: 네이티브 SpeechRecognizer 어댑터 — 웹 SpeechRecognition 과 같은 이벤트 모양 ──
   *  · startSpeech({lang, maxResults, silenceMs}) → speechState(ready|sound|speech|end) · speechRms · speechPartial · speechFinal · speechError
   *  · SpeechRecognizer.isRecognitionAvailable 가 false 면 자동으로 webkitSpeechRecognition 폴백 */
  var _rnSpeechBound = false;
  var _rnSpeechActive = null;
  var _rnSpeechSerial = 0;

  function ensureRiderNativeSpeechListeners() {
    if (_rnSpeechBound) return;
    var p = riderNativePlugin();
    if (!p) return;
    _rnSpeechBound = true;
    riderNativeListen('speechState', function (d) { if (_rnSpeechActive && _rnSpeechActive._onState) { try { _rnSpeechActive._onState(d || {}); } catch (e) {} } });
    riderNativeListen('speechRms', function (d) { if (_rnSpeechActive && _rnSpeechActive._onRms) { try { _rnSpeechActive._onRms(d || {}); } catch (e) {} } });
    riderNativeListen('speechPartial', function (d) { if (_rnSpeechActive && _rnSpeechActive._onPartial) { try { _rnSpeechActive._onPartial(d || {}); } catch (e) {} } });
    riderNativeListen('speechFinal', function (d) { if (_rnSpeechActive && _rnSpeechActive._onFinal) { try { _rnSpeechActive._onFinal(d || {}); } catch (e) {} } });
    riderNativeListen('speechError', function (d) { if (_rnSpeechActive && _rnSpeechActive._onError) { try { _rnSpeechActive._onError(d || {}); } catch (e) {} } });
  }

  function speechRecognitionAvailable() {
    return !!SpeechRecognitionCtor || !!riderNativePlugin();
  }
  function newSpeechRecognition() {
    if (riderNativePlugin()) return new RiderNativeSpeechRecognition();
    return new SpeechRecognitionCtor();
  }

  function RiderNativeSpeechRecognition() {
    this.lang = 'ko-KR';
    this.interimResults = true;
    this.continuous = false;
    this.maxAlternatives = 5;
    // v2.25.4: 호출부가 조용해질 때까지 기다리는 시간을 지정할 수 있다 — 기본 2200ms(일반 주소 검색 등은 그대로 빠르게) · 긴급 말하기만 5000ms
    this.silenceMs = 2200;
    // v2.25.6: 🎧 네이티브가 블루투스 헬멧 마이크(SCO)로 듣고 있으면 true — 상태 문구 표시용
    this.bluetooth = false;
    this.onstart = null; this.onaudiostart = null; this.onsoundstart = null; this.onspeechstart = null;
    this.onspeechend = null; this.onsoundend = null; this.onaudioend = null;
    this.onresult = null; this.onerror = null; this.onend = null;
    this._id = ++_rnSpeechSerial;
    this._ended = false;
    this._aborted = false;
    this._started = false;
    this._audio = false;
    this._sound = false;
    this._speech = false;
    this._speechEnded = false;
    this._web = null;
  }
  RiderNativeSpeechRecognition.prototype._fire = function (name, arg) {
    var fn = this[name];
    if (typeof fn === 'function') { try { fn(arg); } catch (e) {} }
  };
  RiderNativeSpeechRecognition.prototype._canFallbackWeb = function () { return !!SpeechRecognitionCtor; };
  RiderNativeSpeechRecognition.prototype._fallbackToWeb = function () {
    if (!speechRecognitionAvailable()) { this._onError({ code: 'unknown', label: '' }); return; }
    try {
      var w = new SpeechRecognitionCtor();
      w.lang = this.lang; w.interimResults = this.interimResults; w.continuous = this.continuous; w.maxAlternatives = this.maxAlternatives;
      var self = this;
      var names = ['onstart', 'onaudiostart', 'onsoundstart', 'onspeechstart', 'onspeechend', 'onsoundend', 'onaudioend', 'onresult', 'onerror', 'onend'];
      for (var i = 0; i < names.length; i++) {
        (function (k) { w[k] = function (ev) { self._fire(k, ev); }; })(names[i]);
      }
      this._web = w;
      w.start();
    } catch (e) { this._onError({ code: 'unknown', label: '' }); }
  };
  RiderNativeSpeechRecognition.prototype.start = function () {
    var self = this;
    var p = riderNativePlugin();
    if (!p) { this._fallbackToWeb(); return; }
    ensureRiderNativeSpeechListeners();
    if (_rnSpeechActive && _rnSpeechActive !== this && !_rnSpeechActive._ended) {
      try { _rnSpeechActive._aborted = true; _rnSpeechActive._ended = true; } catch (e) {}
      riderNativeCall('stopSpeech', { abort: true });
    }
    _rnSpeechActive = this;
    this.bluetooth = false;   // v2.25.6: 새 듣기마다 라우팅 표시 초기화
    var maxAlt = Math.max(1, Math.min(8, Number(this.maxAlternatives) || 5));
    // v2.25.4: this.silenceMs 를 그대로 넘긴다 (기본 2200ms 유지 · 긴급 말하기는 5000ms · 상한 8000ms)
    var reqSilence = Number(this.silenceMs);
    if (!isFinite(reqSilence) || reqSilence <= 0) reqSilence = 2200;
    reqSilence = Math.max(800, Math.min(8000, Math.round(reqSilence)));
    riderNativeCall('startSpeech', { lang: this.lang || 'ko-KR', maxResults: maxAlt, silenceMs: reqSilence }).then(function (res) {
      if (self._aborted || self._ended) {
        if (res && res.started) riderNativeCall('stopSpeech', { abort: true });
        return;
      }
      if (res && res.bluetooth) self.bluetooth = true;   // v2.25.6: 헬멧 마이크(SCO)로 듣는 중
      if (!res || res.available === false || res.started === false) {
        var reason = (res && res.reason) || '';
        if (self._canFallbackWeb()) { self._fallbackToWeb(); return; }
        var code = reason === 'permission_microphone' ? 'not-allowed' : (reason === 'unavailable' ? 'service-not-allowed' : 'unknown');
        self._onError({ code: code, label: '' });
      }
    }, function () {
      if (self._aborted || self._ended) return;
      if (self._canFallbackWeb()) { self._fallbackToWeb(); return; }
      self._onError({ code: 'unknown', label: '' });
    });
  };
  RiderNativeSpeechRecognition.prototype.stop = function () {
    if (this._web) { try { this._web.stop(); } catch (e) {} return; }
    if (this._ended) return;
    riderNativeCall('stopSpeech', { abort: false });
  };
  RiderNativeSpeechRecognition.prototype.abort = function () {
    this._aborted = true;
    if (this._web) { try { if (this._web.abort) this._web.abort(); else this._web.stop(); } catch (e) {} return; }
    if (this._ended) return;
    riderNativeCall('stopSpeech', { abort: true });
    this._finish();
  };
  RiderNativeSpeechRecognition.prototype._fireSound = function () {
    if (this._sound) return;
    this._sound = true;
    this._fire('onsoundstart', {});
  };
  RiderNativeSpeechRecognition.prototype._onState = function (d) {
    if (this._aborted || this._ended) return;
    var st = String((d && d.state) || '');
    if (st === 'ready') {
      this.bluetooth = !!(d && d.bluetooth);   // v2.25.6: 🎧 헬멧 블루투스 마이크(SCO) 라우팅 여부
      if (!this._started) {
        this._started = true;
        this._audio = true;
        this._fire('onaudiostart', {});
        this._fire('onstart', {});
      }
      return;
    }
    if (st === 'sound') { this._fireSound(); return; }
    if (st === 'speech') {
      this._fireSound();
      if (!this._speech) { this._speech = true; this._fire('onspeechstart', {}); }
      return;
    }
    if (st === 'end') { this._fireSpeechEnd(); }
  };
  RiderNativeSpeechRecognition.prototype._fireSpeechEnd = function () {
    if (this._speechEnded) return;
    this._speechEnded = true;
    if (this._speech) this._fire('onspeechend', {});
    if (this._sound) this._fire('onsoundend', {});
    if (this._audio) this._fire('onaudioend', {});
  };
  RiderNativeSpeechRecognition.prototype._onRms = function (d) {
    if (this._aborted || this._ended) return;
    var rms = Number(d && d.rmsdB);
    if (isFinite(rms) && rms >= 1.2) this._fireSound();
  };
  RiderNativeSpeechRecognition.prototype._makeResults = function (texts, confidences, isFinal) {
    var arr = [];
    for (var i = 0; i < texts.length; i++) {
      var c = (confidences && confidences[i] != null) ? Number(confidences[i]) : NaN;
      arr.push({ transcript: String(texts[i] == null ? '' : texts[i]), confidence: (isFinite(c) && c >= 0) ? c : 0.8 });
    }
    arr.isFinal = !!isFinal;
    return arr;
  };
  RiderNativeSpeechRecognition.prototype._onPartial = function (d) {
    if (this._aborted || this._ended) return;
    var t = String((d && d.text) || '').trim();
    if (!t) return;
    this._fireSound();
    if (!this._speech) { this._speech = true; this._fire('onspeechstart', {}); }
    var results = [this._makeResults([t], [0.8], false)];
    this._fire('onresult', { resultIndex: 0, results: results });
  };
  RiderNativeSpeechRecognition.prototype._onFinal = function (d) {
    if (this._aborted || this._ended) return;
    if (!this._started) { this._started = true; this._audio = true; this._fire('onaudiostart', {}); this._fire('onstart', {}); }
    var texts = [];
    var confs = [];
    try {
      if (d && d.alternatives && d.alternatives.length) {
        for (var i = 0; i < d.alternatives.length; i++) { texts.push(d.alternatives[i]); confs.push(d.confidences ? d.confidences[i] : undefined); }
      } else if (d && d.text) { texts.push(d.text); }
    } catch (e) {}
    if (!texts.length) texts.push('');
    var results = [this._makeResults(texts, confs, true)];
    this._fireSpeechEnd();
    this._fire('onresult', { resultIndex: 0, results: results });
    this._finish();
  };
  RiderNativeSpeechRecognition.prototype._onError = function (d) {
    if (this._aborted || this._ended) return;
    var code = String((d && d.code) || 'unknown');
    this._fireSpeechEnd();
    this._fire('onerror', { error: code, message: String((d && d.label) || code) });
    this._finish();
  };
  RiderNativeSpeechRecognition.prototype._finish = function () {
    if (this._ended) return;
    this._ended = true;
    this._fireSpeechEnd();
    if (_rnSpeechActive === this) _rnSpeechActive = null;
    this._fire('onend', {});
  };
  var USER_AGENT = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
  var IS_KAKAO = /kakaotalk|kakaostory/i.test(USER_AGENT);
  var IS_INAPP = /kakaotalk|kakaostory|naver\(inapp|instagram|fbav|fb_iab|line\//i.test(USER_AGENT);

  var state = {
    memos: [],
    history: [],
    cache: P.emptyCache(),
    settings: Object.assign({}, DEFAULT_SETTINGS),
    earnings: [],
    demoAds: A.demoEmpty(),
    bannerAds: [],
    bannerIndex: 0,
    adminAds: [],
    adminSession: null,
    activeTab: 'voice',
    adMode: 'submit',
    memoSub: 'memo',
    memoFilter: 'all',
    community: null,
    communitySource: 'demo',
    cloudPosts: [],
    communityCat: '콜 많음',
    communityAdminLocal: false,
    communityListening: false,
    communityRec: null,
    communityGotFinal: false,
    communityInterim: '',
    communityLastTopId: '',
    communityMineId: '',
    communityReported: {},
    communityHidden: [],   // v2.17.16: 내 폰 화면에서만 지운 글 ID (최신 순 · 최대 500개)
    communityLiked: {},
    communityMyComments: {},
    communitySort: 'latest',
    communityFilter: COMMUNITY_FEED_ALL,
    communityOpenComments: {},
    communityCommentDrafts: {},
    communityNickname: '',
    communityDevice: '',
    communityLoaded: false,
    communityUrgent: false,
    urgentRead: {},
    urgentColumnMissing: false,
    inboxItems: [],        // v2.16.5 🔔 알림함 항목 (최신순 · 최대 100건)
    inboxDeleted: {},      // v2.16.5 알림함에서 지운 글(postId) — 다음 동기화에서 다시 살아나지 않게
    phones: [],
    maintenance: null,
    callListening: false,
    callRec: null,
    callGotFinal: false,
    callInterim: '',
    callPending: null,
    lastCallHref: '',
    phoneEditId: '',
    maintEditId: '',
    photos: [],
    photoMap: {},
    photoMode: 'memory',
    memoPhotoId: '',
    memoPhotoNew: false,
    memoPhotoOldId: '',
    memoPhotoDataUrl: '',
    communityPhotoId: '',
    communityPhotoDataUrl: '',
    earnVehicle: '오토바이',
    deliveries: [],
    lastDeliveryId: '',
    deliveryVoiceListening: false,
    deliveryRec: null,
    deliveryGotFinal: false,
    deliveryInterim: '',
    maintVoiceListening: false,
    maintRec: null,
    maintGotFinal: false,
    maintInterim: '',
    deliveryQuickPlatform: '쿠팡이츠',
    ocrSeq: 0,
    ocrBusy: false,
    ocrPlatform: '쿠팡이츠',
    ocrPoints: 0,
    ocrLibPromise: null,
    rearAlerted: {},
    rearLastPos: null,
    rearAnchorPos: null,       // v2.16.6 / v2.17.27: 진행 방향 계산 기준점 {lat,lng,at} — 25m 미만 틱에서는 덮어쓰지 않는다
    rearLastHeading: null,     // v2.16.6 / v2.17.27: 마지막으로 확인한 유효 주행 방향 {deg,at} — 25초 이내면 신호 대기 중에도 재사용 · 정지 10초 이상이면 리셋
    rearPendingHeading: null,  // v2.17.27: 직전 확정 방향과 45° 이상 다른 새 방위각의 2틱 연속 일치 확인용 후보 {deg,count,at}
    rearStillSince: 0,         // v2.17.27: 정지(또는 이동 미미)가 이어진 시작 시각(ms) — 10초 이상이면 기억 방향 리셋
    rearLastFix: null,         // v2.17.27: 직전 처리한 fix {lat,lng,ts,at} — 같은 fix 반복 무시용
    rearMoveRef: null,         // v2.17.27: 실제 이동 방위각 기준점 {lat,lng,at} — 20m 이상 이동할 때마다 갱신
    rearMoveHeading: null,     // v2.17.27: 이동 기준점에서 잡은 실제 이동 방위각 {deg,at} — stale heading 이면 이 방향을 우선
    rearTravelRef: null,       // v2.17.29(FixB): 40m 실제 이동 방위 기준점 {lat,lng,at}
    rearTravelHeading: null,   // v2.17.29(FixB): 40m 실제 이동 방위 {deg,at} — 카메라 bearing 과 60° 초과로 다르면 단방향 veto
    rearResetPos: null,        // v2.17.29(FixC): (재)시작·리셋 시점의 첫 기준점 {lat,lng}
    rearResetHoldDone: false,  // v2.17.29(FixC): 첫 기준점에서 12m 이상 이동해 단방향 보류를 풀었는지
    rearLastGps: null,         // v2.17.29: 최근 fix 원본 값 {heading,speed,accuracy} — 최근 알림 기록용
    rearLastHeadingInfo: null, // v2.17.29: 최근 확정 방향 정보 {source, travel} — 진행 방향 표시용
    rearAlertLog: [],          // v2.17.29: 최근 후면 카메라 알림 기록 (최신순 · 최대 20건)
    rearWatchId: null,
    gpsFilter: null,
    gpsLastReject: '',
    tracks: null,
    trackRecording: false,
    trackWatchId: null,
    trackPlayTimer: null,
    trackPlayIndex: -1,
    trackPlaying: false,
    rearNearest: null,
    rearCameras: [],
    rearCameraMeta: null,
    rearUserCams: [],   // v2.17.18: 직접 추가 제거 — 항상 빈 배열(예전 저장값은 읽지 않음)
    rearGeoError: '',
    listening: false,
    recognition: null,
    interimText: '',
    lastRecError: '',
    gotFinal: false,
    currentAnswer: null,
    currentMapQuery: '',
    voices: [],
    querySeq: 0,
    // v2.19.0 🙋 동네 심부름
    errands: [],
    errandLoaded: false,
    errandBusy: false,
    errandPosting: false,
    errandFilter: 'all',        // all | car
    errandSub: 'list',          // list | post | detail (v2.25.8)
    errandDetailId: '',         // v2.25.8: 상세 화면으로 열어 둔 심부름 id
    pendingOpenErrand: '',      // v2.25.8: PIN 잠금 화면 등으로 미뤄 둔 심부름 딥링크 id
    pendingErrandDetailAfterLoad: '',   // v2.25.8: 목록 조회가 끝나면 상세로 열 심부름 id
    lastDeepLinkId: '',         // v2.25.8: 같은 딥링크 중복 처리 방지(네이티브 eval + consumePendingOpen 이중 호출)
    lastDeepLinkAt: 0,
    errandVehicle: 'any',       // any | bike | car
    errandDistanceKm: null,     // OSRM 실거리(km) — 추천 수고비 계산 결과
    errandAcceptConfirmId: '',  // 수락 1회 확인 중인 심부름 id
    errandSeenInit: false,      // 첫 목록은 조용히 기준으로만 저장
    errandMine: null,
    errandRiderPhoneEl: null,   // v2.19.0 수락 1회 확인 상자의 선택 라이더 연락처 입력칸(동적 생성)
    errandRiderNameEl: null,    // v2.24.0 수락 1회 확인 상자의 라이더 이름 입력칸(동적 생성)
    adminSecret: '',            // v2.24.0 🔐 관리자 비밀번호 — 메모리에만 둔다(localStorage 저장 안 함)
    adminUnlocked: false,
    adminBusy: false,
    adminRows: [],
    adminFilter: 'all',         // all | open | accepted | done | cancelled
    errandVoiceListening: false,
    errandRec: null,
    errandGotFinal: false,
    errandInterim: ''
  };

  var toastTimer = null;
  var notifyTimer = null;

  /* ------------------------------------------------------------------ *
   * 작은 도우미
   * ------------------------------------------------------------------ */

  function $(id) { return document.getElementById(id); }
  function nowMs() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  function writeJSON(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { return false; }
    return true;
  }

  function saveMemos() { return writeJSON(KEYS.memos, state.memos); }
  function savePhones() { return writeJSON(KEYS.phones, state.phones); }
  function saveMaintenance() { return writeJSON(KEYS.maintenance, state.maintenance); }
  function saveHistory() { writeJSON(KEYS.history, state.history); }
  function saveCache() { writeJSON(KEYS.cache, state.cache); }
  function saveSettings() { writeJSON(KEYS.settings, state.settings); }
  function saveEarnings() { writeJSON(KEYS.earnings, state.earnings); }
  function saveDeliveries() { return writeJSON(KEYS.deliveries, state.deliveries); }
  function saveDemoAds() { writeJSON(KEYS.demoAds, state.demoAds); }
  function saveCommunityDemo() { return writeJSON(KEYS.community, state.community); }
  function saveCommunityReported() {
    var ids = [];
    for (var k in state.communityReported) {
      if (Object.prototype.hasOwnProperty.call(state.communityReported, k) && state.communityReported[k]) ids.push(k);
    }
    writeJSON(KEYS.communityReported, ids);
  }
  function saveCommunityLiked() {
    var ids = [];
    for (var k in state.communityLiked) {
      if (Object.prototype.hasOwnProperty.call(state.communityLiked, k) && state.communityLiked[k]) ids.push(k);
    }
    writeJSON(KEYS.communityLiked, ids);
  }
  function saveCommunityNickname() { writeJSON(KEYS.communityNickname, String(state.communityNickname || '')); }
  // v2.17.16 🗑️ 개인(로컬) 삭제 — 각자 폰 화면에서만 숨긴 글 ID (서버 community_posts 는 건드리지 않는다)
  function loadCommunityHidden() {
    var out = [];
    var ids = readJSON(KEYS.communityHidden, []);
    if (Array.isArray(ids)) {
      for (var i = 0; i < ids.length; i++) {
        var k = String(ids[i] || '').trim();
        if (k && out.indexOf(k) < 0) out.push(k);
      }
    }
    if (out.length > COMMUNITY_HIDDEN_MAX) out = out.slice(-COMMUNITY_HIDDEN_MAX);
    state.communityHidden = out;
    return out;
  }
  function saveCommunityHidden() {
    if (!Array.isArray(state.communityHidden)) state.communityHidden = [];
    if (state.communityHidden.length > COMMUNITY_HIDDEN_MAX) state.communityHidden = state.communityHidden.slice(-COMMUNITY_HIDDEN_MAX);
    return writeJSON(KEYS.communityHidden, state.communityHidden.slice(-COMMUNITY_HIDDEN_MAX));
  }
  function isCommunityPostHidden(id) {
    var k = String(id || '').trim();
    if (!k) return false;
    return Array.isArray(state.communityHidden) && state.communityHidden.indexOf(k) >= 0;
  }
  function hideCommunityPostLocal(id) {
    var k = String(id || '').trim();
    if (!k) return false;
    if (!Array.isArray(state.communityHidden)) state.communityHidden = [];
    if (state.communityHidden.indexOf(k) < 0) state.communityHidden.push(k);
    if (state.communityHidden.length > COMMUNITY_HIDDEN_MAX) state.communityHidden = state.communityHidden.slice(-COMMUNITY_HIDDEN_MAX);
    saveCommunityHidden();
    return true;
  }
  function hideAllCommunityPostsLocal(posts) {
    var list = (posts && posts.length !== undefined) ? posts : visibleCommunityPosts();
    if (!Array.isArray(state.communityHidden)) state.communityHidden = [];
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var k = String((list[i] && list[i].id) || '').trim();
      if (!k) continue;
      if (state.communityHidden.indexOf(k) < 0) { state.communityHidden.push(k); n++; }
    }
    if (state.communityHidden.length > COMMUNITY_HIDDEN_MAX) state.communityHidden = state.communityHidden.slice(-COMMUNITY_HIDDEN_MAX);
    saveCommunityHidden();
    return n;
  }
  function saveCommunityMyComments() {
    var ids = [];
    for (var k in state.communityMyComments) {
      if (Object.prototype.hasOwnProperty.call(state.communityMyComments, k) && state.communityMyComments[k]) ids.push(k);
    }
    writeJSON(KEYS.communityMyComments, ids.slice(-200));
  }
  function saveUrgentRead() {
    var ids = [];
    for (var k in state.urgentRead) {
      if (Object.prototype.hasOwnProperty.call(state.urgentRead, k) && state.urgentRead[k]) ids.push(k);
    }
    writeJSON(KEYS.urgentRead, ids.slice(-200));
  }
  function communityDeviceToken() {
    if (state.communityDevice) return state.communityDevice;
    var t = '';
    try { t = String(window.localStorage.getItem(KEYS.communityDevice) || ''); } catch (e) { t = ''; }
    if (!t) {
      t = 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
      try { window.localStorage.setItem(KEYS.communityDevice, t); } catch (e) {}
    }
    state.communityDevice = t;
    return t;
  }

  function saveAdminSession() {
    try {
      if (state.adminSession) window.sessionStorage.setItem(KEYS.adminSession, JSON.stringify(state.adminSession));
      else window.sessionStorage.removeItem(KEYS.adminSession);
    } catch (e) {}
  }
  function clearAdminSession() { try { window.sessionStorage.removeItem(KEYS.adminSession); } catch (e) {} }

  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = String(msg || '');
    // v2.13.1: 시작 화면 위에서 열린 긴급 시트의 안내도 잠금 화면(z-index 200) 위로 보이게
    if (el.classList) el.classList.toggle('is-over-splash', splashVisible());
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2400);
  }

  function shortAddr(addr) {
    return String(addr || '').replace(/^강원특별자치도\s+/, '').replace(/^강원도\s+/, '').trim();
  }

  /* ------------------------------------------------------------------ *
   * 상태 불러오기
   * ------------------------------------------------------------------ */

  function loadState() {
    var memos = readJSON(KEYS.memos, null);
    if (!Array.isArray(memos)) {
      memos = clone(P.SEED_MEMOS);
      writeJSON(KEYS.memos, memos);
    }
    state.memos = memos.filter(function (m) { return m && typeof m === 'object'; });

    var phones = readJSON(KEYS.phones, []);
    state.phones = X.normalizeContacts(phones);

    var maint = readJSON(KEYS.maintenance, null);
    state.maintenance = X.normalizeMaintenance(maint);

    // v2.17.18: '내가 추가한 후면 카메라' 기능 제거 — 예전 저장값(rider_voice_rear_cams_v1)은 지우지 않고 읽지 않는다
    state.rearUserCams = [];
    // v2.17.29: 최근 후면 카메라 알림 기록 복원 (최신순 · 최대 20건)
    state.rearAlertLog = X.normalizeRearAlertLog(readJSON(KEYS.rearAlertLog, []));

    var history = readJSON(KEYS.history, []);
    state.history = Array.isArray(history) ? history : [];

    var cache = readJSON(KEYS.cache, null);
    state.cache = (cache && Array.isArray(cache.entries)) ? cache : P.emptyCache();

    var settings = readJSON(KEYS.settings, null);
    state.settings = Object.assign({}, DEFAULT_SETTINGS, (settings && typeof settings === 'object') ? settings : {});
    state.settings.rate = Number(state.settings.rate) || 1.0;
    // v2.18.0: 사장님 지시 — 예전 200/250/500 이 localStorage 에 저장돼 있어도 항상 300m 고정으로 덮어쓴다
    state.settings.rearRadius = X.REAR_DEFAULT_RADIUS;
    state.settings.rearAlert = !!state.settings.rearAlert;
    state.settings.showAdBar = state.settings.showAdBar !== false;
    state.settings.urgentSound = state.settings.urgentSound !== false;
    state.settings.alertsOn = state.settings.alertsOn !== false;   // v2.19.1: 🔔 알림 받기/끄기 기본 켜짐
    state.settings.keepScreenOn = state.settings.keepScreenOn !== false;   // v2.17.6: 기본 켜짐

    var earnings = readJSON(KEYS.earnings, []);
    state.earnings = Array.isArray(earnings) ? earnings : [];

    var deliveries = readJSON(KEYS.deliveries, []);
    state.deliveries = [];
    if (Array.isArray(deliveries)) {
      for (var di = 0; di < deliveries.length; di++) {
        var dIt = deliveries[di];
        if (!dIt || typeof dIt !== 'object') continue;
        var dv = X.validateDelivery({ date: dIt.date, platform: dIt.platform, amount: dIt.amount, count: dIt.count, source: dIt.source }, X.todayStr());
        if (!dv.ok) continue;
        state.deliveries.push(Object.assign({
          id: String(dIt.id || ('d' + Date.now() + '_' + di)),
          createdAt: String(dIt.createdAt || new Date().toISOString())
        }, dv.data));
      }
      state.deliveries = X.sortDeliveries(state.deliveries);
    }

    // v2.16.0: 하루 동선 저장소 (최근 14일만 유지 · 날짜별 점 상한)
    state.tracks = X.normalizeTracks(readJSON(KEYS.tracks, null));
    var prunedTracks = X.pruneTracks(state.tracks, X.TRACK_KEEP_DAYS, X.todayStr());
    state.tracks = prunedTracks.data;
    if (prunedTracks.removed.length) { try { writeJSON(KEYS.tracks, state.tracks); } catch (e) {} }
    state.gpsFilter = X.createGpsFilter();
    state.trackRecording = false;
    state.trackWatchId = null;

    var demo = readJSON(KEYS.demoAds, null);
    if (!demo || !Array.isArray(demo.ads)) {
      demo = A.demoSeed(X.todayStr());
      writeJSON(KEYS.demoAds, demo);
    } else {
      demo = { v: 1, ads: demo.ads.map(A.normalizeDemoAd).filter(Boolean) };
    }
    state.demoAds = demo;

    var comm = readJSON(KEYS.community, null);
    if (!comm || !Array.isArray(comm.posts)) {
      comm = communitySeed();
      writeJSON(KEYS.community, comm);
    } else {
      var cp = [];
      for (var ci = 0; ci < comm.posts.length; ci++) {
        var np = normalizeDemoPost(comm.posts[ci]);
        if (np) cp.push(np);
      }
      comm = { v: 1, posts: cp };
    }
    state.community = comm;

    state.communityReported = {};
    var repIds = readJSON(KEYS.communityReported, []);
    if (Array.isArray(repIds)) {
      for (var ri = 0; ri < repIds.length; ri++) state.communityReported[String(repIds[ri])] = true;
    }
    loadCommunityHidden();   // v2.17.16: 내 화면에서 지운 글 ID (다음에 열어도 다시 안 보임)

    state.communityLiked = {};
    var likedIds = readJSON(KEYS.communityLiked, []);
    if (Array.isArray(likedIds)) {
      for (var li = 0; li < likedIds.length; li++) state.communityLiked[String(likedIds[li])] = true;
    }
    state.communityMyComments = {};
    var myCids = readJSON(KEYS.communityMyComments, []);
    if (Array.isArray(myCids)) {
      for (var mi = 0; mi < myCids.length; mi++) state.communityMyComments[String(myCids[mi])] = true;
    }
    var savedNick = readJSON(KEYS.communityNickname, '');
    state.communityNickname = (typeof savedNick === 'string') ? A.cleanLine(savedNick, COMMUNITY_MAX_NICK) : '';

    // v2.13.0: 이미 소리로 알린 긴급 글 ID (앱을 다시 열어도 다시 알리지 않는다)
    state.urgentRead = {};
    var urgentIds = readJSON(KEYS.urgentRead, []);
    if (Array.isArray(urgentIds)) {
      for (var ui = 0; ui < urgentIds.length; ui++) state.urgentRead[String(urgentIds[ui])] = true;
    }

    // v2.16.5 🔔 알림함 (rider_voice_alert_inbox_v1) — 받은 긴급·공지 알림 · 지운 글(deletedIds)
    state.inboxItems = [];
    state.inboxDeleted = {};
    var inboxRaw = readJSON(KEYS.alertInbox, null);
    if (inboxRaw && typeof inboxRaw === 'object') {
      var rawInboxItems = Array.isArray(inboxRaw.items) ? inboxRaw.items : [];
      for (var ix = 0; ix < rawInboxItems.length && state.inboxItems.length < INBOX_MAX; ix++) {
        var nit = inboxNormalizeItem(rawInboxItems[ix]);
        if (nit) state.inboxItems.push(nit);
      }
      inboxSort();
      var inboxDels = Array.isArray(inboxRaw.deletedIds) ? inboxRaw.deletedIds : [];
      for (var dx = 0; dx < inboxDels.length; dx++) {
        var dkey = String(inboxDels[dx] || '').trim();
        if (dkey) state.inboxDeleted[dkey] = true;
      }
      inboxTrimDeleted();
    }

    var sess = null;
    try { sess = JSON.parse(window.sessionStorage.getItem(KEYS.adminSession) || 'null'); } catch (e) {}
    state.adminSession = (sess && sess.accessToken) ? sess : null;
  }

  /* ------------------------------------------------------------------ *
   * 탭 · 하위 토글
   * ------------------------------------------------------------------ */

  function switchTab(tab) {
    if (tab === 'history') { tab = 'memo'; state.memoSub = 'history'; }
    state.activeTab = tab;
    var panels = document.querySelectorAll('.tab-panel');
    for (var i = 0; i < panels.length; i++) {
      var on = panels[i].getAttribute('data-tab') === tab;
      panels[i].hidden = !on;
      panels[i].classList.toggle('is-active', on);
    }
    var navKey = (tab === 'voice') ? 'home' : tab;
    var btns = document.querySelectorAll('.tab-btn');
    for (var j = 0; j < btns.length; j++) {
      var onb = btns[j].getAttribute('data-tab') === navKey;
      btns[j].classList.toggle('is-active', onb);
      if (onb) btns[j].setAttribute('aria-current', 'page');
      else btns[j].removeAttribute('aria-current');
    }
    try { window.scrollTo(0, 0); } catch (e) {}
    // v2.18.0: 탭을 바꾸면 스크롤을 맨 위로 — sticky 헤더 바로 아래 제목('설정' 등)이 잘려 보이지 않게 한 번 더 맞춘다
    try { setTimeout(function () { try { if (state.activeTab === tab) window.scrollTo(0, 0); } catch (e2) {} }, 80); } catch (e3) {}
    if (tab === 'ad') refreshAdminList();
    if (tab === 'memo') setMemoSub(state.memoSub || 'memo');
    if (tab === 'community') loadCommunity({ watch: true });
    if (tab === 'voice' && state.settings.showAdSlot) refreshBannerAds();
  }

  function setMemoSub(sub) {
    state.memoSub = (sub === 'earn' || sub === 'history' || sub === 'album') ? sub : 'memo';
    var btns = document.querySelectorAll('#memoSubSeg .seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-memosub') === state.memoSub;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    $('memoPane').hidden = state.memoSub !== 'memo';
    $('photoAlbumPane').hidden = state.memoSub !== 'album';
    $('recordHistoryPane').hidden = state.memoSub !== 'history';
    $('recordEarnPane').hidden = state.memoSub !== 'earn';
    if (state.memoSub === 'earn') renderEarn();
    else if (state.memoSub === 'history') { renderHistory(); renderCacheList(); }
    else if (state.memoSub === 'album') renderPhotoAlbum();
  }

  function goHomeTile(goto, memosub) {
    if (goto === 'voice') { switchTab('voice'); return; }
    if (goto === 'community') { switchTab('community'); return; }
    if (goto === 'ad') { switchTab('ad'); return; }
    if (goto === 'settings') { switchTab('settings'); return; }
    if (goto === 'memo') {
      if (memosub === 'album' || memosub === 'earn' || memosub === 'history') state.memoSub = memosub;
      else state.memoSub = 'memo';
      switchTab('memo');
      return;
    }
    switchTab('home');
  }

  function setAdMode(mode) {
    state.adMode = (mode === 'admin') ? 'admin' : 'submit';
    var btns = document.querySelectorAll('#adModeSeg .seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-admode') === state.adMode;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    $('adSubmitPane').hidden = state.adMode !== 'submit';
    $('adAdminPane').hidden = state.adMode !== 'admin';
    if (state.adMode === 'admin') refreshAdminList();
  }

  function openAdSubmit() {
    switchTab('ad');
    setAdMode('submit');
    setTimeout(function () { try { $('adShop').focus(); } catch (e) {} }, 60);
  }

  /* ------------------------------------------------------------------ *
   * 상단 상태 표시
   * ------------------------------------------------------------------ */

  function renderStatusLine() {
    var city = String(state.settings.city || '').trim();
    var parts = city.split(' ');
    var cityLabel = city ? (parts[parts.length - 1] || city) : '전국';
    var modeLabel = cloudConfigured() ? '서버 연결됨' : (hasJusoApi() ? '승인키 연결됨' : '샘플 모드');
    $('statusLine').textContent = '기본 지역: ' + cityLabel + ' · 메모 ' + state.memos.length + '개 · ' + modeLabel;
  }

  function updateNetBadge() {
    var on = (typeof navigator !== 'undefined') && navigator.onLine === false;
    var el = $('netBadge');
    if (el) el.hidden = !on;
  }

  function checkCapabilities() {
    var warn = $('browserWarn');
    var msgs = [];
    if (!speechRecognitionAvailable()) {
      msgs.push('이 브라우저에서는 음성 인식을 쓸 수 없어요. 크롬(Chrome) 앱에서 열어 주세요. 아래 입력창에 직접 적어도 돼요.');
      $('micBtn').classList.add('is-unsupported');
    }
    if (IS_KAKAO) {
      msgs.push('카카오톡 안에서는 마이크가 막힐 수 있어요. 오른쪽 위 ⋮ → “다른 브라우저로 열기” → 크롬에서 열어 주세요.');
    }
    try {
      if (window.location && window.location.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) {
        msgs.push('마이크는 HTTPS 주소에서만 동작해요. 무료 호스팅에 올린 https 주소로 열어 주세요.');
      }
    } catch (e) {}
    if (msgs.length) {
      warn.textContent = msgs.join(' ');
      warn.hidden = false;
    }
    if (!ttsSupported) {
      var tn = $('ttsNotice');
      tn.textContent = '이 브라우저에서는 읽어주기가 안 돼요. 화면 글씨를 봐 주세요.';
      tn.hidden = false;
    }
  }

  /* ------------------------------------------------------------------ *
   * 음성 읽어 주기 (TTS) & 음성 인식 (STT)
   * ------------------------------------------------------------------ */

  function loadVoices() {
    if (!ttsSupported) return;
    try {
      var v = window.speechSynthesis.getVoices();
      if (v && v.length) { state.voices = v; return; }
      window.speechSynthesis.onvoiceschanged = function () {
        state.voices = window.speechSynthesis.getVoices() || [];
      };
    } catch (e) {}
  }

  function pickKoreanVoice() {
    var list = state.voices || [];
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      if (/^ko/i.test(v.lang || '') || /Korean|한국/i.test(v.name || '')) return v;
    }
    return null;
  }

  // v2.12.0: 읽어 주는 중에는 하단 광고 바를 띄우지 않는다 (재생 중이면 대기, 끝나면 표시)
  var ttsBusy = false;
  var ttsSeq = 0;
  var ttsGuardTimer = null;
  // v2.17.26: 말하는 중인 발화 객체를 끝날 때까지 붙잡아 둔다 — 로컬 변수만 들고 있으면 안드로이드 크롬이 발화 도중 GC 하면서
  //           문장을 중간에(첫 문장 뒤) 끊는 사례가 있어 참조를 유지한다(2026-12-24 18:34 제보: "그냥 빠르게 돼 있어, 그냥. 후면 카메라 단속 중 이렇게만 떠.").
  var activeUtterance = null;
  // v2.17.26: 후면 카메라 안내가 지금 말하는 중인지 — 새 버전 안내·동네 정보 낭독 등 다른 자동 음성이 말을 끊지 않고 양보하도록
  var rearSpeechActive = false;

  function ttsIsSpeaking() {
    if (ttsBusy) return true;
    try { return !!(ttsSupported && window.speechSynthesis && window.speechSynthesis.speaking); } catch (e) { return false; }
  }

  function clearTtsGuard() {
    if (ttsGuardTimer) { try { clearTimeout(ttsGuardTimer); } catch (e) {} ttsGuardTimer = null; }
  }

  function speak(text, opts) {
    opts = opts || {};
    var msg = String(text || '').trim();
    if (!msg) return false;
    if (!state.settings.autoSpeak && !opts.force) return false;
    if (!ttsSupported) {
      var tn = $('ttsNotice');
      if (tn) { tn.textContent = '이 브라우저에서는 읽어주기가 안 돼요. 화면 글씨를 봐 주세요.'; tn.hidden = false; }
      return false;
    }
    if (riderNativePlugin()) return speakNativeTts(msg, opts);   // v2.18.0: APK 안에서는 네이티브 TextToSpeech (덕킹)
    try {
      // v2.17.4: 안드로이드 크롬은 paused 상태면 speak() 가 먹히므로 먼저 resume(),
      // 실제로 말하는 중(speaking || pending || 내부 ttsBusy)일 때만 cancel() 한다.
      // 쉬고 있을 때 불필요한 cancel() 을 부르면 직후 speak() 가 삼켜지는 안드로이드 크롬 버그 예방.
      try { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch (e0) {}
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending || ttsBusy) window.speechSynthesis.cancel();
      } catch (e1) {}
      var seq = ++ttsSeq;
      // v2.17.26: 새 발화가 시작되면 이전 후면 카메라 안내 상태는 끝난 것으로 본다 (후면 안내 호출부는 speakRearPhrase 가 곧바로 다시 켠다)
      rearSpeechActive = false;
      var u = new window.SpeechSynthesisUtterance(msg);
      u.lang = 'ko-KR';
      u.rate = Number(state.settings.rate) || 1.0;
      u.pitch = 1.0;
      u.volume = 1.0;
      // v2.13.0 🚨 긴급 단속 알림: 최대 음량(1.0)으로, 말하기 속도는 설정보다 느리지 않게
      if (opts.urgent) { u.volume = 1.0; u.rate = Math.max(1.0, u.rate); }
      // v2.17.26: 호출부 지정 말하기 속도 — 후면 카메라 안내는 설정(0.9/1.0/1.15x)과 상관없이 0.9배로 또박또박 읽는다
      if (opts.rate !== undefined) {
        var optRate = Number(opts.rate);
        if (isFinite(optRate) && optRate > 0) u.rate = Math.max(0.5, Math.min(2.0, optRate));
      }
      // v2.16.7: 옵션 volume(0~1) 지원 — 후면 카메라 안내는 최대 음량(1.0)으로 읽는다
      if (opts.volume !== undefined) {
        var vol = Number(opts.volume);
        u.volume = isFinite(vol) ? Math.max(0, Math.min(1, vol)) : 1.0;
      }
      var voice = pickKoreanVoice();
      if (voice) u.voice = voice;
      var afterSpeak = function (ev) { if (opts.onDone) { try { opts.onDone(ev); } catch (e2) {} } };
      u.onstart = function () {
        if (seq === ttsSeq) ttsBusy = true;
        if (opts.onStart) { try { opts.onStart(); } catch (e3) {} }
      };
      u.onend = function () {
        if (activeUtterance === u) activeUtterance = null;
        if (seq !== ttsSeq) return;
        ttsBusy = false; clearTtsGuard(); onTtsFinished(); afterSpeak({ type: 'end' });
      };
      u.onerror = function (ev) {
        if (activeUtterance === u) activeUtterance = null;
        if (seq !== ttsSeq) return;
        ttsBusy = false; clearTtsGuard(); onTtsFinished(); afterSpeak(ev || { type: 'error' });
      };
      ttsBusy = true;
      clearTtsGuard();
      // v2.17.26: 후면 카메라 안내처럼 느린 속도·긴 문장은 가드 시간을 넉넉히(opts.guardMs) 잡아, 말이 끝나기 전에 ttsBusy 가 풀려
      //           다른 음성이 끼어들지 않게 한다
      var guardMs = (opts.guardMs !== undefined && isFinite(Number(opts.guardMs)) && Number(opts.guardMs) > 0)
        ? Number(opts.guardMs) : Math.min(60000, 3000 + msg.length * 200);
      ttsGuardTimer = setTimeout(function () {
        ttsGuardTimer = null;
        if (activeUtterance === u) activeUtterance = null;
        if (seq === ttsSeq) {
          ttsBusy = false;
          onTtsFinished();
          afterSpeak({ type: 'guard' });
        }
        // v2.17.4: 가드 타이머가 만료되면 고착된 긴급 speaking 상태도 안전하게 풀어 준다
        try { urgentSpeechBlocking(); } catch (e4) {}
      }, guardMs);
      activeUtterance = u;   // v2.17.26: 발화 도중 GC 로 문장이 끊기지 않도록 끝날 때까지 참조 유지
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      activeUtterance = null;
      ttsBusy = false;
      clearTtsGuard();
      return false;
    }
  }

  /* ── v2.18.0: 네이티브 TextToSpeech (한국어 · 오디오 포커스 덕킹) ──
   *  speak({text, rate, priority: rear|urgent|normal, id}) → speakStart / speakDone 이벤트.
   *  speak() 의 onStart/onDone/가드 타이머/ttsSeq 계약을 웹 speechSynthesis 와 똑같이 지킨다. */
  var _rnTtsBound = false;
  var _rnTtsWaiters = {};
  var _rnTtsIdSeq = 0;

  function ensureRiderNativeTtsListeners() {
    if (_rnTtsBound) return;
    if (!riderNativePlugin()) return;
    _rnTtsBound = true;
    riderNativeListen('speakStart', function (d) {
      var id = (d && d.id != null) ? String(d.id) : '';
      var w = _rnTtsWaiters[id];
      if (w && typeof w.onStart === 'function') { try { w.onStart(); } catch (e) {} }
    });
    riderNativeListen('speakDone', function (d) {
      var id = (d && d.id != null) ? String(d.id) : '';
      var w = _rnTtsWaiters[id];
      if (!w) return;
      delete _rnTtsWaiters[id];
      try { w.onDone(d || {}); } catch (e) {}
    });
  }

  function speakNativeTts(msg, opts) {
    try {
      ensureRiderNativeTtsListeners();
      var seq = ++ttsSeq;
      rearSpeechActive = false;
      var rate = Number(state.settings.rate) || 1.0;
      if (opts.urgent) rate = Math.max(1.0, rate);
      if (opts.rate !== undefined) {
        var optRate = Number(opts.rate);
        if (isFinite(optRate) && optRate > 0) rate = Math.max(0.5, Math.min(2.0, optRate));
      }
      // 긴급은 'urgent' · 후면 카메라 안내는 'rear' · 나머지는 'normal'
      var priority = opts.priority || (opts.urgent ? 'urgent' : 'normal');
      var id = 'n' + (++_rnTtsIdSeq) + '_' + seq;
      var afterSpeak = function (ev) { if (opts.onDone) { try { opts.onDone(ev); } catch (e2) {} } };
      var finished = false;
      var w = {
        onStart: function () {
          if (seq === ttsSeq) ttsBusy = true;
          if (opts.onStart) { try { opts.onStart(); } catch (e3) {} }
        },
        onDone: function (d) {
          if (finished) return;
          finished = true;
          if (seq !== ttsSeq) return;
          ttsBusy = false; clearTtsGuard(); onTtsFinished();
          afterSpeak({ type: d && d.ok === false ? 'error' : 'end' });
        }
      };
      _rnTtsWaiters[id] = w;
      ttsBusy = true;
      clearTtsGuard();
      var guardMs = (opts.guardMs !== undefined && isFinite(Number(opts.guardMs)) && Number(opts.guardMs) > 0)
        ? Number(opts.guardMs) : Math.min(60000, 3000 + msg.length * 200);
      ttsGuardTimer = setTimeout(function () {
        ttsGuardTimer = null;
        if (seq === ttsSeq) {
          ttsBusy = false;
          onTtsFinished();
          afterSpeak({ type: 'guard' });
        }
        try { urgentSpeechBlocking(); } catch (e4) {}
      }, guardMs);
      riderNativeCall('speak', { text: msg, rate: rate, priority: priority, id: id }).then(function (res) {
        if (res && res.ok === false) w.onDone({ ok: false });
      }, function () { w.onDone({ ok: false }); });
      return true;
    } catch (e) {
      ttsBusy = false;
      clearTtsGuard();
      return false;
    }
  }

  function setWarn(msg) {
    var el = $('browserWarn');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; }
  }

  function setListenHint(msg) {
    var el = $('listenHint');
    if (el) el.textContent = msg;
  }

  function setListeningUI(on) {
    var btn = $('micBtn');
    btn.classList.toggle('is-listening', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    $('micLabel1').textContent = on ? '듣는 중...' : '누르고';
    $('micLabel2').textContent = on ? '멈추려면 누르세요' : '말하세요';
  }

  function startListening() {
    if (!speechRecognitionAvailable()) {
      setWarn('이 브라우저에서는 음성 인식을 쓸 수 없어요. 크롬(Chrome) 앱에서 열어 주세요. 아래 입력창에 직접 적어도 돼요.');
      toast('아래 입력창에 직접 입력해 주세요');
      try { $('textInput').focus(); } catch (e) {}
      return;
    }
    if (state.listening && state.recognition) {
      // 다시 누르면 멈추기
      try { state.recognition.stop(); } catch (e) {}
      return;
    }
    try {
      var rec = newSpeechRecognition();
      rec.lang = 'ko-KR';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 5;   // v2.17.19: 후보 5개를 모두 받아 가장 잘 맞는 것을 고른다
      state.recognition = rec;
      state.listening = true;
      state.interimText = '';
      state.lastRecError = '';
      state.gotFinal = false;
      setListeningUI(true);
      setListenHint('듣는 중… 말을 마치면 자동으로 찾아드려요');

      rec.onresult = function (ev) {
        var interim = '', finalText = '';
        var hadFinal = false;
        try {
          for (var i = ev.resultIndex || 0; i < ev.results.length; i++) {
            var r = ev.results[i];
            // v2.17.19: r[0] 만 읽지 않고 후보 5개 중 주소 모드에 가장 맞는 후보를 고른다 + 내비 안내 문구 제거
            var txt = X.pickBestSpeechAlternative(r, 'address');
            if (r.isFinal) { hadFinal = true; if (txt) finalText += (finalText ? ' ' : '') + txt; }
            else if (txt) interim += (interim ? ' ' : '') + txt;
          }
        } catch (e) {}
        if (interim) {
          state.interimText = interim;
          setListenHint((rec.bluetooth ? '🎧 ' : '') + '듣는 중: “' + interim.trim() + '”');   // v2.25.6: 헬멧 마이크(SCO)로 들을 때 표시
        }
        if (finalText && finalText.trim()) {
          state.gotFinal = true;
          state.interimText = finalText;
          try { rec.stop(); } catch (e) {}
          finishListening(finalText);
        } else if (hadFinal) {
          // v2.17.19: 들린 후보가 전부 내비 안내·주변 소음뿐 → 다시 말해 달라고 안내
          state.gotFinal = true;
          state.lastRecError = 'noise-only';
          state.listening = false;
          state.recognition = null;
          setListeningUI(false);
          try { rec.stop(); } catch (e) {}
          setListenHint(X.SPEECH_NOISE_ONLY_TEXT);
          toast(X.SPEECH_NOISE_ONLY_TEXT);
        }
      };

      rec.onerror = function (ev) {
        var err = (ev && ev.error) ? ev.error : 'unknown';
        state.lastRecError = err;
        if (err === 'aborted') return;
        var map = {
          'not-allowed': '마이크 권한이 막혀 있어요. 주소창의 자물쇠/사이트 설정에서 마이크를 “허용”으로 바꿔 주세요.',
          'service-not-allowed': '이 브라우저에서는 음성 인식이 막혀 있어요. 크롬에서 열어 주세요.',
          'no-speech': '잘 안 들렸어요. 다시 눌러서 말해 주세요.',
          'audio-capture': '마이크를 찾을 수 없어요. 마이크가 연결됐는지 확인해 주세요.',
          'network': '인터넷 연결을 확인해 주세요. 음성 인식은 인터넷이 필요해요.',
          'language-not-supported': '한국어 음성 인식을 지원하지 않아요.'
        };
        var msg = map[err] || ('음성 인식 오류: ' + err);
        setWarn(msg);
        setListenHint(msg);
        state.listening = false;
        state.recognition = null;
        setListeningUI(false);
      };

      rec.onend = function () {
        if (state.listening) {
          var pending = (state.interimText || '').trim();
          if (!state.gotFinal && !state.lastRecError && pending.length >= 2) {
            finishListening(pending);
          } else {
            state.listening = false;
            state.recognition = null;
            setListeningUI(false);
            if (!state.lastRecError) setListenHint('잘 안 들렸어요. 다시 눌러서 말해 주세요');
          }
        }
      };

      rec.onstart = function () { setListenHint((rec.bluetooth ? '🎧 헬멧 마이크로 ' : '') + '듣는 중… 말을 마치면 자동으로 찾아드려요'); };
      rec.start();
    } catch (e) {
      state.listening = false;
      state.recognition = null;
      setListeningUI(false);
      setListenHint('마이크를 시작할 수 없어요: ' + ((e && e.message) ? e.message : '알 수 없는 오류'));
    }
  }

  function finishListening(text) {
    state.listening = false;
    state.recognition = null;
    setListeningUI(false);
    setListenHint('정차 후 버튼을 누르고 말하세요');
    var q = String(text || '').trim();
    if (q) {
      $('textInput').value = q;
      handleQuery(q);
    }
  }

  /* ------------------------------------------------------------------ *
   * 답 카드 데이터 만들기
   * ------------------------------------------------------------------ */

  function memoSpeech(m) {
    var parts = [];
    if (m.dong) parts.push(m.dong);
    if (m.building) parts.push(m.building);
    if (m.tag) parts.push(String(m.tag).replace(/,/g, ', '));
    var body = String(m.memo || '').replace(/#/g, ' 샵 ').replace(/\s+/g, ' ').trim();
    if (body) parts.push(body);
    return parts.join('. ') + '.';
  }

  function buildMemoAnswer(m, query, candidateMemos) {
    var warns = X.warningTagsOf(m);
    var isWarning = warns.length > 0;
    var baseSpeech = memoSpeech(m);
    var speech = isWarning ? ('주의! ' + warns.join(', ') + '. ' + baseSpeech) : baseSpeech;
    var metaItems = [];
    if (m.tag) metaItems.push({ text: '태그: ' + m.tag });
    if (m.updated) metaItems.push({ text: '수정: ' + m.updated });
    var badge = isWarning ? ('⚠ 주의 · ' + warns.join(' · ')) : '내 메모';
    return {
      kind: 'memo',
      query: query || '',
      badge: badge,
      source: 'memo',
      isWarning: isWarning,
      warningTags: warns,
      primaryLabel: (m.tag || '메모') + (m.dong ? ' · ' + m.dong : ''),
      primaryValue: m.memo || '',
      secondaryLabel: '',
      secondaryValue: '',
      metaItems: metaItems,
      lines: [],
      memo: clone(m),
      speech: speech,
      candidates: (candidateMemos || []).map(function (mm) {
        return { kind: 'memo', title: mm.building || '', sub: mm.memo || '', data: clone(mm) };
      })
    };
  }

  function buildAddressAnswerData(o) {
    var e = o.entry || {};
    var road = e.roadAddr || '';
    var jibun = e.jibunAddr || '';
    var zip = e.zipNo || '';
    var bdNm = e.bdNm || '';
    var note = e.note || '';
    var isRoadFirst = o.primaryIsRoad !== false;

    var primaryLabel, secondaryLabel, primaryValue, secondaryValue;
    if (isRoadFirst) {
      primaryLabel = '도로명주소 (신주소)';
      secondaryLabel = '지번주소 (구주소)';
      primaryValue = road;
      secondaryValue = jibun;
    } else {
      primaryLabel = '지번주소 (구주소)';
      secondaryLabel = '도로명주소 (신주소)';
      primaryValue = jibun;
      secondaryValue = road;
    }

    var metaItems = [];
    if (zip) metaItems.push({ text: '우편번호 ' + zip, zip: true });
    if (bdNm) metaItems.push({ text: '건물명: ' + bdNm });
    if (note) metaItems.push({ text: '참고: ' + note });

    var speechParts = [];
    if (primaryValue) speechParts.push(primaryLabel.replace(/\s*\(.*\)/, '') + ' ' + primaryValue);
    if (secondaryValue) speechParts.push(secondaryLabel.replace(/\s*\(.*\)/, '') + ' ' + shortAddr(secondaryValue));
    if (zip) speechParts.push('우편번호 ' + zip);
    if (bdNm) speechParts.push(bdNm);
    if (note) speechParts.push(note);

    var lines = [];
    if (o.extraNote) lines.push(o.extraNote);

    var candidates = (o.candidates || []).map(function (c) {
      return {
        kind: 'address',
        title: '도로명: ' + shortAddr(c.roadAddr || ''),
        sub: '지번: ' + shortAddr(c.jibunAddr || '') + (c.zipNo ? ' · ' + c.zipNo : ''),
        data: {
          id: c.id || '',
          roadAddr: c.roadAddr || '',
          jibunAddr: c.jibunAddr || '',
          zipNo: c.zipNo || '',
          bdNm: c.bdNm || '',
          note: c.note || '',
          source: c.source || 'api',
          keyword: c.keyword || o.keyword || ''
        }
      };
    });

    return {
      kind: 'address',
      query: o.query || '',
      badge: o.badge || '',
      source: o.source || 'api',
      entrySource: e.source || o.source || 'api',
      primaryIsRoad: isRoadFirst,
      roadAddr: road,
      jibunAddr: jibun,
      zipNo: zip,
      bdNm: bdNm,
      note: note,
      primaryLabel: primaryLabel,
      primaryValue: primaryValue,
      secondaryLabel: secondaryLabel,
      secondaryValue: secondaryValue,
      metaItems: metaItems,
      lines: lines,
      mapQuery: road || jibun,
      keyword: o.keyword || '',
      candidates: candidates,
      speech: speechParts.join('. ') + '.'
    };
  }

  function makeInfoAnswer(query, title, lines, speech, badge, source) {
    return {
      kind: 'info',
      query: query || '',
      badge: badge || '안내',
      source: source || 'info',
      title: title,
      primaryLabel: '',
      primaryValue: title,
      secondaryLabel: '',
      secondaryValue: '',
      metaItems: [],
      lines: lines || [],
      candidates: [],
      speech: speech || title
    };
  }

  /* ------------------------------------------------------------------ *
   * 답 카드 그리기
   * ------------------------------------------------------------------ */

  function renderAnswer(answer) {
    var card = $('answerCard');
    if (!answer) {
      state.currentAnswer = null;
      $('answerEmpty').hidden = false;
      $('answerBody').hidden = true;
      card.classList.remove('has-answer', 'is-warning');
      return;
    }
    state.currentAnswer = answer;
    $('answerEmpty').hidden = true;
    $('answerBody').hidden = false;
    card.classList.add('has-answer');
    card.classList.toggle('is-warning', !!answer.isWarning);

    var badge = $('answerBadge');
    badge.textContent = answer.badge || '';
    badge.className = 'badge';
    if (answer.isWarning) badge.classList.add('badge-warn');
    else if (answer.source === 'cache') badge.classList.add('badge-cache');
    else if (answer.source === 'api') badge.classList.add('badge-api');
    else if (answer.source === 'memo') badge.classList.add('badge-memo');
    else if (answer.source === 'sample') badge.classList.add('badge-sample');
    else badge.classList.add('badge-info');

    $('answerQuery').textContent = answer.query || '';

    var warnBox = $('answerWarn');
    if (answer.isWarning && answer.warningTags && answer.warningTags.length) {
      warnBox.hidden = false;
      warnBox.textContent = '⚠ 주의! ' + answer.warningTags.join(' · ');
    } else {
      warnBox.hidden = true;
      warnBox.textContent = '';
    }

    var labelEl = $('answerPrimaryLabel');
    labelEl.textContent = answer.primaryLabel || '';
    labelEl.hidden = !answer.primaryLabel;
    $('answerPrimary').textContent = answer.primaryValue || '';

    var secWrap = $('answerSecondaryWrap');
    if (answer.secondaryValue) {
      secWrap.hidden = false;
      $('answerSecondaryLabel').textContent = answer.secondaryLabel || '';
      $('answerSecondary').textContent = answer.secondaryValue;
    } else {
      secWrap.hidden = true;
      $('answerSecondaryLabel').textContent = '';
      $('answerSecondary').textContent = '';
    }

    var aPhotoWrap = $('answerPhotoWrap');
    if (aPhotoWrap) {
      var aPhoto = (answer.kind === 'memo' && answer.memo) ? photoSrcForMemo(answer.memo) : '';
      if (aPhoto) {
        aPhotoWrap.hidden = false;
        $('answerPhotoImg').setAttribute('src', aPhoto);
      } else {
        aPhotoWrap.hidden = true;
        $('answerPhotoImg').removeAttribute('src');
      }
    }

    // 메모·답에 전화번호가 있으면 tel: 링크로 바로 걸게 (v2.9.0)
    renderAnswerCallLinks(answer);

    var meta = $('answerMeta');
    meta.textContent = '';
    var items = answer.metaItems || [];
    if (items.length) {
      var row = document.createElement('div');
      row.className = 'meta-row';
      for (var i = 0; i < items.length; i++) {
        var span = document.createElement('span');
        span.className = 'meta-item' + (items[i].zip ? ' is-zip' : '');
        span.textContent = items[i].text;
        row.appendChild(span);
      }
      meta.appendChild(row);
    }
    var lines = answer.lines || [];
    if (lines.length) {
      var ul = document.createElement('ul');
      ul.className = 'answer-lines';
      for (var k = 0; k < lines.length; k++) {
        var li = document.createElement('li');
        li.textContent = lines[k];
        ul.appendChild(li);
      }
      meta.appendChild(ul);
    }

    var candBox = $('answerCandidates');
    candBox.textContent = '';
    var cands = answer.candidates || [];
    if (cands.length) {
      candBox.hidden = false;
      for (var c = 0; c < cands.length; c++) {
        (function (cand, idx) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'cand-btn';
          var n = document.createElement('span');
          n.className = 'cand-num';
          n.textContent = '후보 ' + (idx + 1);
          var m = document.createElement('span');
          m.className = 'cand-main';
          m.textContent = cand.title || '';
          var s = document.createElement('span');
          s.className = 'cand-sub';
          s.textContent = cand.sub || '';
          b.appendChild(n); b.appendChild(m); b.appendChild(s);
          b.addEventListener('click', function () { selectCandidate(cand); });
          candBox.appendChild(b);
        })(cands[c], c);
      }
    } else {
      candBox.hidden = true;
    }

    // 주소 전환/지도 버튼
    var isMultiAddress = answer.kind === 'address' && !!answer.roadAddr && !!answer.jibunAddr;
    $('flipBtn').hidden = !isMultiAddress;

    var mapBox = $('mapLinks');
    var links = (answer.kind === 'address' && answer.mapQuery) ? X.mapLinks(answer.mapQuery) : null;
    if (links) {
      mapBox.hidden = false;
      $('mapNaver').href = links.naver;
      $('mapKakao').href = links.kakao;
      $('mapTmap').href = links.tmapApp || links.tmap;
      state.currentMapQuery = links.query;
      // v2.17.11: 사장님 제보("주소 안내 멘트가 끝나기 전에 내비가 연결돼 버려서 안내 음성을 다 들을 수가 없어") —
      //           바로 카운트다운하지 않고 '안내 음성이 끝나면 자동 이동' 대기 상태로 둔다.
      //           showAnswer / flipAnswer 등에서 speak() 의 onDone 이 오면 그때부터 카운트다운 시작.
      prepareAutoMapWait(links);
    } else {
      mapBox.hidden = true;
      state.currentMapQuery = '';
      cancelAutoMapCountdown();
    }
  }

  var _autoMapTimer = null;
  var _autoMapSec = 0;
  var _autoMapTarget = null;
  var _autoMapLinks = null;      // v2.17.11: 주소 결과로 자동 이동할 링크(음성 대기·카운트다운 공용)
  var _autoMapWaiting = false;   // v2.17.11: 주소 안내 음성이 끝나기를 기다리는 중
  var _autoMapToken = 0;         // v2.17.11: 취소·새 결과마다 올려서 오래된 onDone 이 뒤늦게 이동시키지 못하게 함
  var AUTO_MAP_COUNTDOWN_SEC = 7;
  var AUTO_MAP_WAIT_TEXT = '🔊 안내 음성을 듣고 있어요. 끝나면 티맵으로 이동';

  function cancelAutoMapCountdown() {
    if (_autoMapTimer) { clearInterval(_autoMapTimer); _autoMapTimer = null; }
    _autoMapSec = 0;
    _autoMapTarget = null;
    _autoMapLinks = null;
    _autoMapWaiting = false;
    _autoMapToken += 1;   // v2.17.11: 대기 중이던 onDone 예약 무효화(뒤늦게 와도 무시)
    var bar = $('autoMapBar');
    if (bar) bar.hidden = true;
  }

  function openAutoMapTarget(links) {
    if (!links) return;
    if (navigator.clipboard && navigator.clipboard.writeText && links.query) {
      navigator.clipboard.writeText(links.query).then(function () {}, function () {});
    }
    var href = links.tmapApp || links.tmap || links.naver;
    toast('티맵으로 길 안내를 열어요');
    try { window.location.href = href; } catch (e) {}
  }

  // v2.17.11: 주소 결과가 그려지면 카운트다운 전에 '안내 음성 끝나면 이동' 대기 상태로 둔다.
  //           (사장님 제보 2026-12-24 12:04: "안내 멘트가 끝나기 전에 내비가 연결돼 버려서 안내 음성을 다 들을 수가 없어")
  function prepareAutoMapWait(links) {
    cancelAutoMapCountdown();
    if (!links) return;
    var bar = $('autoMapBar');
    var txt = $('autoMapText');
    if (!bar || !txt) return;
    _autoMapLinks = links;
    _autoMapTarget = links;
    _autoMapWaiting = true;
    bar.hidden = false;
    txt.textContent = AUTO_MAP_WAIT_TEXT;
  }

  // v2.17.11: 안내 음성이 끝났을 때(speak onDone) 그때부터 7초 카운트다운을 시작한다.
  //           그 사이 새 질문·취소 등으로 토큰이 바뀌었거나 대기 상태가 아니면 아무것도 하지 않는다.
  function finishAutoMapSpeechWait(token) {
    if (!_autoMapWaiting || token !== _autoMapToken) return;
    var links = _autoMapLinks || _autoMapTarget;
    if (!links) { cancelAutoMapCountdown(); return; }
    startAutoMapCountdown(links);
  }

  function startAutoMapCountdown(links) {
    cancelAutoMapCountdown();
    if (!links) return;
    var bar = $('autoMapBar');
    var txt = $('autoMapText');
    if (!bar || !txt) return;
    _autoMapTarget = links;
    _autoMapLinks = links;
    _autoMapSec = AUTO_MAP_COUNTDOWN_SEC;
    bar.hidden = false;
    txt.textContent = '🧭 ' + _autoMapSec + '초 뒤 티맵 길 안내로 이동';
    var token = _autoMapToken;
    _autoMapTimer = setInterval(function () {
      if (token !== _autoMapToken) return;
      _autoMapSec -= 1;
      if (_autoMapSec <= 0) {
        var target = _autoMapTarget;
        cancelAutoMapCountdown();
        openAutoMapTarget(target);
      } else {
        txt.textContent = '🧭 ' + _autoMapSec + '초 뒤 티맵 길 안내로 이동';
      }
    }, 1000);
  }

  // v2.17.11: 답을 읽어 주면서, 주소 대기 상태면 음성이 끝난 뒤에만 자동 이동 카운트다운을 시작한다.
  //           speak() 가 false(발화 안 함: autoSpeak 꺼짐·TTS 미지원 등)면 예전처럼 바로 카운트다운.
  function speakAnswerForAutoMap(answer, opts) {
    opts = opts || {};
    var pendingToken = _autoMapWaiting ? _autoMapToken : 0;
    var started = speak(answer && answer.speech, {
      force: !!opts.force,
      onDone: pendingToken ? function () { finishAutoMapSpeechWait(pendingToken); } : undefined
    });
    if (pendingToken && !started) finishAutoMapSpeechWait(pendingToken);
    return started;
  }

  function copyText(answer) {
    if (!answer) return '';
    var lines = [];
    if (answer.primaryValue) lines.push((answer.primaryLabel ? answer.primaryLabel + ': ' : '') + answer.primaryValue);
    if (answer.secondaryValue) lines.push((answer.secondaryLabel ? answer.secondaryLabel + ': ' : '') + answer.secondaryValue);
    var items = answer.metaItems || [];
    for (var i = 0; i < items.length; i++) lines.push(items[i].text);
    var extra = answer.lines || [];
    for (var j = 0; j < extra.length; j++) lines.push(extra[j]);
    return lines.join('\n');
  }

  function copyToClipboard(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('복사했어요'); }, function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      toast('복사했어요');
    } catch (e) {
      toast('복사가 안 돼요. 길게 눌러 선택해 주세요.');
    }
  }

  /* v2.16.1 💌 친구 초대 — 네이티브 공유 시트 → 미지원/실패 시 클립보드 복사 */
  function inviteFullText() {
    return INVITE_TEXT + '\n' + INVITE_URL;
  }

  function fallbackCopyInvite(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok === false) { toast('복사가 안 돼요. 길게 눌러 선택해 주세요.'); return; }
      toast(INVITE_COPY_TOAST);
    } catch (e) {
      toast('복사가 안 돼요. 길게 눌러 선택해 주세요.');
    }
  }

  function copyInviteText() {
    var text = inviteFullText();
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        var p = navigator.clipboard.writeText(text);
        if (p && typeof p.then === 'function') {
          p.then(function () { toast(INVITE_COPY_TOAST); }, function () { fallbackCopyInvite(text); });
          return;
        }
        toast(INVITE_COPY_TOAST);
        return;
      } catch (e) {}
    }
    fallbackCopyInvite(text);
  }

  function shareInviteWeb(data) {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        var p = navigator.share(data);
        if (p && typeof p.then === 'function') {
          return p.then(function () {}, function (err) {
            if (err && err.name === 'AbortError') return;   // 사용자가 공유창을 닫음 → 조용히 무시
            copyInviteText();                               // 거부 외 실패 → 클립보드 복사
          });
        }
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    copyInviteText();
  }

  function shareInvite() {
    // v2.17.9: 안드로이드 카톡은 share 의 url 필드를 빼거나 글씨로만 붙이는 경우가 있어 링크가 빠졌다.
    // → text 안에 주소까지 넣은 inviteFullText() 하나만 넘긴다(url 필드는 두지 않아 안드로이드 크롬의 text+url 합치기로 주소가 두 번 붙는 것도 막음).
    var data = { title: INVITE_TITLE, text: inviteFullText() };
    // v2.25.4: 안드로이드 APK 에서는 네이티브 공유창(ACTION_SEND · 카톡 바로 선택)을 먼저 띄우고 실패 시에만 클립보드 복사로 넘어간다
    var nativePlugin = riderNativePlugin();
    if (nativePlugin && typeof nativePlugin.shareText === 'function') {
      try {
        var rp = riderNativeCall('shareText', { title: INVITE_TITLE, text: data.text });
        if (rp && typeof rp.then === 'function') {
          return rp.then(function (res) {
            if (res && res.shared) return;
            shareInviteWeb(data);
          }, function () { shareInviteWeb(data); });
        }
      } catch (e) {}
    }
    return shareInviteWeb(data);
  }

  /* v2.16.1 📲 홈 화면에 설치 띠 — beforeinstallprompt 를 잠가 두었다가 `설치` 한 번으로 설치
   *   · 이미 앱 모드(standalone)이거나 × 로 닫은 적이 있으면 안 보임
   *   · 보안상 무동의 자동 설치는 불가 → 브라우저 설치 프롬프트를 그대로 띄운다 */
  function isStandaloneApp() {
    try {
      if (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (e) {}
    try { if (typeof navigator !== 'undefined' && navigator.standalone === true) return true; } catch (e) {}
    return false;
  }

  function isInstallBarDismissed() {
    try { return localStorage.getItem(INSTALL_DISMISS_KEY) === '1'; } catch (e) { return false; }
  }

  function hideInstallBar() {
    var el = $('installBar');
    if (el) el.hidden = true;
  }

  function showInstallBar() {
    if (!deferredInstallPrompt) return;
    if (isStandaloneApp() || isInstallBarDismissed()) return;
    var el = $('installBar');
    if (el) el.hidden = false;
  }

  function dismissInstallBar() {
    hideInstallBar();
    try { localStorage.setItem(INSTALL_DISMISS_KEY, '1'); } catch (e) {}
  }

  function promptInstallApp() {
    if (!deferredInstallPrompt) { hideInstallBar(); return; }
    var ev = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      if (typeof ev.prompt === 'function') ev.prompt();
      if (ev.userChoice && typeof ev.userChoice.then === 'function') {
        ev.userChoice.then(function (choice) {
          hideInstallBar();
          if (choice && choice.outcome === 'accepted') toast('홈 화면에 설치했어요');
        }, function () { hideInstallBar(); });
      } else {
        hideInstallBar();
      }
    } catch (e) {
      hideInstallBar();
    }
  }

  function initInstallPrompt() {
    hideInstallBar();
    if (isStandaloneApp() || isInstallBarDismissed()) return;
    try {
      window.addEventListener('beforeinstallprompt', function (ev) {
        try { if (ev && typeof ev.preventDefault === 'function') ev.preventDefault(); } catch (e) {}
        deferredInstallPrompt = ev;
        showInstallBar();
      });
      window.addEventListener('appinstalled', function () {
        deferredInstallPrompt = null;
        hideInstallBar();
        try { localStorage.setItem(INSTALL_DISMISS_KEY, '1'); } catch (e) {}
      });
    } catch (e) {}
    if (deferredInstallPrompt) showInstallBar();
  }

  /* v2.16.2 💬 카카오톡 인앱 브라우저 안내 — 카톡에서는 PWA 설치(beforeinstallprompt)가 막혀 있어서
   *   설치 화면(크롬 등 외부 브라우저)으로 한 번에 넘긴다.
   *   · KAKAOTALK 이고 앱 모드(standalone)가 아니고 × 로 닫은 적이 없을 때만 표시
   *   · 안드로이드: `📲 설치 화면으로 열기` → kakaotalk://web/openExternal?url=<현재 주소>
   *   · 아이폰: `아래 ↗ → Safari로 열기 → 공유 → 홈 화면에 추가` 1줄 안내 (버튼·힌트 숨김) */
  function isKakaoInApp() {
    return IS_KAKAO && !isStandaloneApp();
  }

  function isIosDevice() {
    return /iphone|ipad|ipod/i.test(USER_AGENT);
  }

  function isKakaoBarDismissed() {
    try { return localStorage.getItem(KAKAO_DISMISS_KEY) === '1'; } catch (e) { return false; }
  }

  function hideKakaoOpenBar() {
    var el = $('kakaoOpenBar');
    if (el) el.hidden = true;
  }

  function showKakaoOpenBar() {
    if (!isKakaoInApp() || isKakaoBarDismissed()) return;
    var el = $('kakaoOpenBar');
    if (!el) return;
    var ios = isIosDevice();
    var txt = $('kakaoOpenText');
    var btn = $('kakaoOpenBtn');
    var hint = $('kakaoOpenHint');
    if (txt) txt.textContent = ios ? '아래 ↗ → Safari로 열기 → 공유 → 홈 화면에 추가' : '카카오톡에서는 바로 설치가 안 돼요';
    if (btn) btn.hidden = ios;
    if (hint) hint.hidden = ios;
    el.hidden = false;
  }

  function dismissKakaoOpenBar() {
    hideKakaoOpenBar();
    try { localStorage.setItem(KAKAO_DISMISS_KEY, '1'); } catch (e) {}
  }

  function openKakaoExternal() {
    var href = '';
    try { href = String((window.location && window.location.href) || ''); } catch (e) {}
    if (!/^https?:/i.test(href)) return;   // 이미 카톡 주소로 바뀐 뒤 두 번 눌러도 그대로 둠
    try { window.location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(href); } catch (e) {}
  }

  function initKakaoOpenBar() {
    hideKakaoOpenBar();
    if (!isKakaoInApp() || isKakaoBarDismissed()) return;
    showKakaoOpenBar();
  }

  function pushHistory(answer) {
    var rec = {
      id: 'h' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      ts: Date.now(),
      answer: clone(answer)
    };
    state.history.unshift(rec);
    if (state.history.length > HISTORY_LIMIT) state.history = state.history.slice(0, HISTORY_LIMIT);
    saveHistory();
    renderHistory();
  }

  function showAnswer(answer, opts) {
    opts = opts || {};
    renderAnswer(answer);
    if (opts.pushHistory !== false) pushHistory(answer);
    if (!opts.silent) speakAnswerForAutoMap(answer, { force: !!opts.forceSpeak });
    else if (_autoMapWaiting) finishAutoMapSpeechWait(_autoMapToken);  // 소리 없이 보여줄 때는 기다리지 않고 바로
  }

  function selectCandidate(cand) {
    if (!cand || !cand.data) return;
    var prev = state.currentAnswer || {};
    if (cand.kind === 'address') {
      var d = cand.data;
      var entry = {
        id: d.id || '',
        roadAddr: d.roadAddr || '',
        jibunAddr: d.jibunAddr || '',
        zipNo: d.zipNo || '',
        bdNm: d.bdNm || '',
        note: d.note || '',
        source: d.source || 'api'
      };
      if (d.source === 'api' && d.keyword) {
        var ce = P.buildCacheEntry(entry, d.keyword, state.settings.city);
        state.cache = P.upsertCache(state.cache, ce);
        saveCache();
        renderCacheList();
      }
      var ans = buildAddressAnswerData({
        entry: entry,
        query: prev.query || '',
        badge: prev.badge || '행안부 API',
        source: prev.source || 'api',
        primaryIsRoad: prev.primaryIsRoad !== false,
        keyword: d.keyword || prev.keyword || '',
        candidates: (prev.candidates || []).map(function (c) { return c.data ? Object.assign({ keyword: c.data.keyword }, c.data) : c; }),
        extraNote: (prev.lines || [])[0]
      });
      showAnswer(ans, { pushHistory: false, forceSpeak: true });
    } else if (cand.kind === 'memo') {
      var m = cand.data;
      var ma = buildMemoAnswer(m, prev.query || '', []);
      showAnswer(ma, { pushHistory: false, forceSpeak: true });
    }
  }

  function flipAnswer() {
    var a = state.currentAnswer;
    if (!a || a.kind !== 'address') return;
    if (!a.roadAddr || !a.jibunAddr) return;
    var flipped = buildAddressAnswerData({
      entry: { roadAddr: a.roadAddr, jibunAddr: a.jibunAddr, zipNo: a.zipNo, bdNm: a.bdNm, note: a.note, source: a.entrySource || a.source },
      query: a.query,
      badge: a.badge,
      source: a.source,
      primaryIsRoad: !a.primaryIsRoad,
      keyword: a.keyword,
      candidates: (a.candidates || []).map(function (c) { return c.data; }),
      extraNote: (a.lines || [])[0]
    });
    renderAnswer(flipped);
    speakAnswerForAutoMap(flipped, { force: true });  // v2.17.11: 주소 전환도 안내 음성이 끝난 뒤 자동 이동
    toast((flipped.primaryIsRoad ? '도로명주소' : '지번주소') + ' 먼저 보여드려요');
  }

  /* ------------------------------------------------------------------ *
   * 질의 처리: 메모 → 캐시(양방향) → 행안부 API → 샘플
   * ------------------------------------------------------------------ */

  function hasJusoApi() {
    return !!(String(state.settings.proxyUrl || '').trim() || String(state.settings.confmKey || '').trim());
  }

  // 같은 주소의 기본 프록시(Netlify Function) 경로. config.js 에 jusoProxyUrl 을 적으면 그 주소를 먼저 쓴다.
  var DEFAULT_JUSO_PATH = '/.netlify/functions/juso';

  function isHttpPage() {
    try {
      var proto = String((window.location && window.location.protocol) || '').toLowerCase();
      return proto === 'http:' || proto === 'https:';
    } catch (e) { return false; }
  }

  function configJusoProxyUrl() {
    try {
      var cfg = window.RIDER_CONFIG || {};
      var v = String(cfg.jusoProxyUrl || '').trim().replace(/\/+$/, '');
      if (v && /^https?:\/\/[^\s<>"']+$/i.test(v)) return v;
    } catch (e) {}
    return '';
  }

  function pageOrigin() {
    try {
      var loc = window.location || {};
      var origin = String(loc.origin || '').replace(/\/+$/, '');
      if (!origin) {
        var m = String(loc.href || '').match(/^(https?:\/\/[^\/?#]+)/i);
        if (m) origin = m[1];
      }
      if (!origin && loc.host) origin = String(loc.protocol || 'https:') + '//' + String(loc.host);
      if (!/^https?:\/\/[^\s<>"']+$/i.test(origin)) return '';
      return origin;
    } catch (e) { return ''; }
  }

  function sameOriginProxyUrl() {
    if (!isHttpPage()) return '';
    var origin = pageOrigin();
    return origin ? (origin + DEFAULT_JUSO_PATH) : '';
  }

  // 우선순위: [설정] 개인 승인키 → [설정] 프록시 주소 → config.js 기본 프록시 → 같은 주소 Netlify Function
  function jusoRoute() {
    var key = String(state.settings.confmKey || '').trim();
    if (key) return { kind: 'key', url: '' };
    var proxy = String(state.settings.proxyUrl || '').trim();
    if (proxy) return { kind: 'proxy', url: proxy };
    var preset = configJusoProxyUrl();
    if (preset) return { kind: 'config', url: preset };
    var same = sameOriginProxyUrl();
    if (same) return { kind: 'auto', url: same };
    return { kind: 'none', url: '' };
  }

  function buildProxyUrl(base, keyword) {
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'keyword=' + encodeURIComponent(keyword) + '&currentPage=1&countPerPage=5&resultType=json';
  }

  function jusoErrorText(res) {
    if (!res) return '알 수 없는 오류가 났어요.';
    if (res.reason === 'http') return '주소 서버 응답 오류 (' + (res.message || '') + ')';
    if (res.reason === 'unavailable') return '주소 검색 프록시를 아직 쓸 수 없어요. (' + (res.message || '') + ')';
    if (res.reason === 'api') return '행안부 API 오류: ' + (res.message || '잠시 뒤 다시 시도해 주세요.');
    if (res.reason === 'network') return '인터넷 연결을 확인해 주세요. (' + (res.message || '') + ')';
    return '주소를 찾지 못했어요.';
  }

  function setBusy(on) {
    var btn = $('askBtn');
    if (!btn) return;
    btn.disabled = !!on;
    btn.textContent = on ? '찾는 중…' : '찾기';
  }

  async function fetchJuso(keyword, route) {
    route = route || jusoRoute();
    var url;
    if (route.kind === 'key') {
      var key = String(state.settings.confmKey || '').trim();
      url = 'https://business.juso.go.kr/addrlink/addrLinkApi.do?confmKey=' + encodeURIComponent(key) +
        '&currentPage=1&countPerPage=5&keyword=' + encodeURIComponent(keyword) + '&resultType=json';
    } else if (route.url) {
      url = buildProxyUrl(route.url, keyword);
    } else {
      return { ok: false, reason: 'unavailable', message: '프록시 주소 없음' };
    }
    var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 6000);
    try {
      var res = await fetch(url, {
        method: 'GET',
        signal: controller ? controller.signal : undefined,
        credentials: 'omit',
        cache: 'no-store'
      });
      if (res.status === 404 || res.status === 503) {
        return { ok: false, reason: 'unavailable', message: 'HTTP ' + res.status };
      }
      if (!res.ok) return { ok: false, reason: 'http', message: 'HTTP ' + res.status };
      var data = await res.json();
      // 우리 프록시의 오류 JSON ({ error: 'not_configured' | ... }) — 승인키가 아직 없는 경우
      if (data && data.error && !data.results) {
        var code = String(data.error || '');
        if (code === 'not_configured' || code === 'no_key' || code === 'proxy_not_configured' || code === 'missing_api_key') {
          return { ok: false, reason: 'unavailable', message: 'no-key' };
        }
        return { ok: false, reason: 'http', message: String(data.message || code) };
      }
      var results = (data && data.results && typeof data.results === 'object') ? data.results : null;
      if (!results) return { ok: false, reason: 'unavailable', message: 'invalid response' };
      var common = results.common || {};
      if (String(common.errorCode || '0') !== '0') {
        return { ok: false, reason: 'api', message: common.errorMessage || ('API 오류 코드 ' + common.errorCode) };
      }
      var juso = Array.isArray(results.juso) ? results.juso : [];
      var items = [];
      for (var i = 0; i < juso.length; i++) {
        var j = juso[i] || {};
        if (!j.roadAddr && !j.jibunAddr) continue;
        items.push({
          roadAddr: j.roadAddr || '',
          jibunAddr: j.jibunAddr || '',
          zipNo: j.zipNo || '',
          bdNm: j.bdNm || '',
          note: '',
          source: 'api'
        });
      }
      return { ok: true, items: items };
    } catch (e) {
      return { ok: false, reason: 'network', message: (e && e.name === 'AbortError') ? '시간 초과' : ((e && e.message) || '네트워크 오류') };
    } finally {
      clearTimeout(timer);
    }
  }

  function showSample(sample, query, wantRoad, keyword, extraNote) {
    var ans = buildAddressAnswerData({
      entry: sample,
      query: query,
      badge: '샘플 예시(오프라인)',
      source: 'sample',
      primaryIsRoad: wantRoad,
      keyword: keyword,
      extraNote: extraNote
    });
    showAnswer(ans, {});
    return ans;
  }

  async function handleQuery(rawText) {
    var text = String(rawText == null ? '' : rawText).trim();
    if (!text) { toast('말하거나 입력해 주세요'); return null; }
    // ── 0. 전화 걸기 요청 ("엄마한테 전화" · "010 1234 5678로 전화") — v2.9.0
    if (X.looksLikeCallQuery(text)) return handleCallQuery(text);
    var seq = ++state.querySeq;
    var t0 = nowMs();
    var parsed = P.parseQuery(text, { defaultCity: state.settings.city, memos: state.memos });
    var queryEcho = text;

    // ── 1. 메모 (공동현관 비밀번호 · 주의 태그 · 쉼터)
    if (parsed.intent === 'memo') {
      var matches = parsed.memoMatches || [];
      if (matches.length) {
        var top = matches[0];
        var tie = matches.length > 1 && ((top.score - matches[1].score) < 20);
        var candMemos = tie ? matches.slice(0, 3).map(function (x) { return x.memo; }) : [];
        var ansM = buildMemoAnswer(top.memo, queryEcho, candMemos);
        if (tie) ansM.speech = '후보가 여러 개예요. ' + ansM.speech;
        showAnswer(ansM, {});
        return ansM;
      }
      var ansInfo = makeInfoAnswer(queryEcho, '메모를 못 찾았어요',
        ['메모 탭에서 건물 이름을 확인해 주세요.', '예: “엘타워 1차 비밀번호”'],
        '그 건물 메모를 못 찾았어요. 메모 탭에서 확인해 주세요.', '안내', 'info');
      showAnswer(ansInfo, {});
      return ansInfo;
    }

    var keyword = parsed.keyword;
    if (!keyword) {
      var ansEmpty = makeInfoAnswer(queryEcho, '질문을 이해하지 못했어요',
        ['예: “거두리 1046-2 신주소” 또는 “외솔길19번길 68 구주소”'],
        '주소를 이해하지 못했어요. 다시 말해 주세요.', '안내', 'info');
      showAnswer(ansEmpty, {});
      return ansEmpty;
    }

    // 양방향 규칙: want==='road' → 도로명주소(신주소)를 크게/먼저, want==='jibun' → 지번주소(구주소)를 크게/먼저
    var wantRoad = parsed.want !== 'jibun';

    // ── 2. 로컬 캐시 (지번↔도로명 양방향 키)
    var cached = P.findInCache(state.cache, keyword, state.settings.city);
    if (cached) {
      var elapsed = (nowMs() - t0) / 1000;
      var badge = '캐시 ' + (elapsed < 0.05 ? '0.01' : elapsed.toFixed(2)) + '초';
      var ansC = buildAddressAnswerData({
        entry: cached,
        query: queryEcho,
        badge: badge,
        source: 'cache',
        primaryIsRoad: wantRoad,
        keyword: keyword
      });
      if (seq === state.querySeq) showAnswer(ansC, {});
      return ansC;
    }

    // ── 3. 행안부 도로명주소 API
    //    개인 승인키(설정) → 프록시 주소(설정) → config.js 기본 프록시 → 같은 주소 Netlify Function(자동)
    var route = jusoRoute();
    if (route.kind !== 'none') {
      setBusy(true);
      var res = await fetchJuso(keyword, route);
      if (seq !== state.querySeq) { setBusy(false); return null; }
      setBusy(false);

      if (res.ok && res.items.length) {
        var items = res.items;
        var topItem = items[0];
        var entry = P.buildCacheEntry(topItem, keyword, state.settings.city);
        state.cache = P.upsertCache(state.cache, entry);
        saveCache();
        renderCacheList();
        var cands = [];
        if (items.length > 1) {
          var lim = Math.min(items.length, 3);
          for (var ci = 0; ci < lim; ci++) {
            var it = items[ci];
            cands.push({
              roadAddr: it.roadAddr, jibunAddr: it.jibunAddr, zipNo: it.zipNo,
              bdNm: it.bdNm || '', note: it.note || '', source: 'api', keyword: keyword
            });
          }
        }
        var ansA = buildAddressAnswerData({
          entry: entry,
          query: queryEcho,
          badge: items.length > 1 ? ('행안부 API · 후보 ' + Math.min(items.length, 3) + '개') : '행안부 API',
          source: 'api',
          primaryIsRoad: wantRoad,
          keyword: keyword,
          candidates: cands
        });
        showAnswer(ansA, {});
        return ansA;
      }

      if (res.ok && !res.items.length) {
        var sampleEmpty = P.findSample(keyword, state.settings.city);
        if (sampleEmpty) return showSample(sampleEmpty, queryEcho, wantRoad, keyword, '검색 결과가 없어 내장 예시를 보여드려요.');
        var ansNone = makeInfoAnswer(queryEcho, '검색 결과가 없어요',
          ['주소를 조금 더 자세히 말해 보세요. 예: “거두리 1046-2”', '동 이름이나 건물 번호를 확인해 주세요.'],
          '그 주소는 검색 결과가 없어요. 다시 말해 주세요.', '안내', 'info');
        showAnswer(ansNone, {});
        return ansNone;
      }

      // 자동 프록시(같은 주소 Netlify Function 또는 config.js 기본 프록시)가 아직 없거나
      // 승인키가 등록되지 않았으면(404/503/no-key) 조용히 아래 4번 샘플·안내 흐름으로 넘어간다.
      var autoRoute = (route.kind === 'auto' || route.kind === 'config');
      var autoFallback = autoRoute && (res.reason === 'unavailable' || res.reason === 'network');
      if (!autoFallback) {
        var sampleFail = P.findSample(keyword, state.settings.city);
        if (sampleFail) {
          return showSample(sampleFail, queryEcho, wantRoad, keyword, 'API 연결이 안 돼 내장 예시를 보여드려요. (' + (res.message || res.reason || '오류') + ')');
        }
        var ansErr = makeInfoAnswer(queryEcho, '주소를 찾지 못했어요',
          [jusoErrorText(res), '인터넷 연결을 확인해 주세요.'],
          '주소를 찾지 못했어요. 인터넷 연결을 확인해 주세요.', '안내', 'info');
        showAnswer(ansErr, {});
        return ansErr;
      }
    }

    // ── 4. 주소 검색 서버에 연결하지 못함 → 내장 샘플(오프라인 예시)
    //    v2.17.18: 승인키 카드 숨김에 맞춰 일반 라이더가 헷갈리지 않는 안내로 다듬음(승인키 문구 제거)
    var sample = P.findSample(keyword, state.settings.city);
    if (sample) {
      return showSample(sample, queryEcho, wantRoad, keyword,
        '주소 검색 서버에 잠시 연결하지 못해 내장 예시로 보여드려요. 잠시 뒤 다시 말씀해 주세요.');
    }

    var ansKey = makeInfoAnswer(queryEcho, '잠시 연결하지 못했어요',
      ['주소 검색 서버에 잠시 연결하지 못했어요. 잠시 뒤 다시 말씀해 주세요.', '지금은 예시 주소로 시험할 수 있어요: “거두리 1046-2 신주소”'],
      '주소 검색 서버에 잠시 연결하지 못했어요. 잠시 뒤 다시 말씀해 주세요. 지금은 거두리 1046-2 같은 예시만 볼 수 있어요.', '안내', 'info');
    showAnswer(ansKey, {});
    return ansKey;
  }

  /* ------------------------------------------------------------------ *
   * 기록 · 주소 캐시 목록
   * ------------------------------------------------------------------ */

  function sourceLabel(source) {
    if (source === 'cache') return '캐시';
    if (source === 'api') return '행안부 API';
    if (source === 'sample') return '샘플 예시';
    if (source === 'memo') return '내 메모';
    return '안내';
  }

  function formatClock(ts) {
    try {
      var d = new Date(ts);
      return X.pad2(d.getHours()) + ':' + X.pad2(d.getMinutes());
    } catch (e) { return ''; }
  }

  function formatRelative(ts) {
    var diff = Date.now() - Number(ts || 0);
    if (diff < 60000) return '방금';
    if (diff < 3600000) return Math.floor(diff / 60000) + '분 전';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '시간 전';
    try {
      var d = new Date(ts);
      return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + formatClock(ts);
    } catch (e) { return ''; }
  }

  function renderHistory() {
    var list = state.history || [];
    $('historyCount').textContent = list.length ? '(' + list.length + ')' : '';
    var box = $('historyList');
    box.textContent = '';
    for (var i = 0; i < list.length; i++) box.appendChild(buildHistoryItem(list[i]));
    $('historyEmpty').hidden = list.length > 0;
  }

  function buildHistoryItem(rec) {
    var ans = rec.answer || {};
    var item = document.createElement('div');
    item.className = 'history-item';
    item.setAttribute('data-id', rec.id);

    var main = document.createElement('button');
    main.type = 'button';
    main.className = 'history-main';
    main.setAttribute('aria-label', '기록 다시 듣기: ' + (ans.query || ''));

    var q = document.createElement('span');
    q.className = 'history-q';
    q.textContent = ans.query || '(질문 없음)';
    var a = document.createElement('span');
    a.className = 'history-a';
    a.textContent = ans.primaryValue || ans.title || '';
    var meta = document.createElement('span');
    meta.className = 'history-meta';
    meta.textContent = formatRelative(rec.ts) + ' · ' + sourceLabel(ans.source) + (ans.isWarning ? ' · ⚠ 주의' : '');
    main.appendChild(q); main.appendChild(a); main.appendChild(meta);
    main.addEventListener('click', function () { replayHistory(rec); });

    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'history-del';
    del.setAttribute('aria-label', '기록 삭제');
    del.textContent = '✕';
    del.addEventListener('click', function () { deleteHistory(rec.id); });

    item.appendChild(main);
    item.appendChild(del);
    return item;
  }

  function deleteHistory(id) {
    state.history = state.history.filter(function (h) { return h.id !== id; });
    saveHistory();
    renderHistory();
    toast('기록 한 건을 지웠어요');
  }

  function replayHistory(rec) {
    if (!rec || !rec.answer) return;
    var ans = clone(rec.answer);
    if (ans.kind === 'address') { ans.badge = '캐시 0.01초'; ans.source = 'cache'; }
    else if (ans.kind === 'memo') {
      ans.badge = ans.isWarning ? ('⚠ 주의 · ' + (ans.warningTags || []).join(' · ')) : '내 메모';
      ans.source = 'memo';
    }
    switchTab('voice');
    renderAnswer(ans);
    speakAnswerForAutoMap(ans, { force: true });  // v2.17.11: 기록에서 불러온 주소도 음성이 끝난 뒤 자동 이동
    toast('기록에서 바로 불러왔어요 (0.01초)');
  }

  function renderCacheList() {
    var entries = (state.cache && state.cache.entries) || [];
    $('cacheCount').textContent = entries.length ? '(' + entries.length + '쌍)' : '';
    var box = $('cacheList');
    box.textContent = '';
    for (var i = 0; i < entries.length; i++) {
      (function (e) {
        var item = document.createElement('div');
        item.className = 'cache-item';
        item.setAttribute('data-id', e.id || '');

        var main = document.createElement('button');
        main.type = 'button';
        main.className = 'cache-main';
        main.setAttribute('aria-label', '저장된 주소 다시 보기');
        var l1 = document.createElement('span');
        l1.className = 'cache-line is-road';
        l1.textContent = '도로명 ' + (e.roadAddr || '-');
        var l2 = document.createElement('span');
        l2.className = 'cache-line is-jibun';
        l2.textContent = '지번 ' + (e.jibunAddr || '-');
        main.appendChild(l1); main.appendChild(l2);
        main.addEventListener('click', function () {
          var ans = buildAddressAnswerData({
            entry: { id: e.id, roadAddr: e.roadAddr, jibunAddr: e.jibunAddr, zipNo: e.zipNo, bdNm: e.bdNm, note: e.note, source: e.source || 'api' },
            query: e.jibunAddr || e.roadAddr || '',
            badge: '캐시 0.01초',
            source: 'cache',
            primaryIsRoad: true
          });
          switchTab('voice');
          renderAnswer(ans);
          speakAnswerForAutoMap(ans, { force: true });  // v2.17.11: 저장된 주소도 음성이 끝난 뒤 자동 이동
        });

        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'history-del';
        del.setAttribute('aria-label', '캐시 삭제');
        del.textContent = '✕';
        del.addEventListener('click', function () { deleteCacheEntry(e.id); });

        item.appendChild(main);
        item.appendChild(del);
        box.appendChild(item);
      })(entries[i]);
    }
    $('cacheEmpty').hidden = entries.length > 0;
  }

  function deleteCacheEntry(id) {
    state.cache = { v: 1, entries: (state.cache.entries || []).filter(function (e) { return e.id !== id; }) };
    saveCache();
    renderCacheList();
    toast('저장된 주소를 지웠어요');
  }

  /* ------------------------------------------------------------------ *
   * 메모 탭
   * ------------------------------------------------------------------ */

  function renderMemoTagChips() {
    var box = $('memoTagChips');
    if (!box) return;
    box.textContent = '';
    for (var i = 0; i < X.TAG_PRESETS.length; i++) {
      var tag = X.TAG_PRESETS[i];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip tag-chip';
      b.setAttribute('data-tag', tag);
      if (X.WARNING_TAGS.indexOf(tag) >= 0) b.classList.add('is-warn');
      b.textContent = tag;
      b.addEventListener('click', function () {
        var input = $('memoTag');
        input.value = X.toggleTag(input.value, this.getAttribute('data-tag'));
        updateTagChipStates();
      });
      box.appendChild(b);
    }
  }

  function updateTagChipStates() {
    var current = X.splitTags($('memoTag').value || '');
    var chips = document.querySelectorAll('#memoTagChips .tag-chip');
    for (var i = 0; i < chips.length; i++) {
      var on = current.indexOf(chips[i].getAttribute('data-tag')) >= 0;
      chips[i].classList.toggle('is-active', on);
    }
  }

  function renderMemos() {
    var q = P.memoNorm($('memoSearch').value || '');
    var list = X.filterMemos(state.memos, state.memoFilter);
    if (q) {
      list = list.filter(function (m) {
        var hay = P.memoNorm([m.dong, m.building, m.tag, m.memo].join(' '));
        return hay.indexOf(q) >= 0;
      });
    }
    $('memoCount').textContent = '전체 ' + state.memos.length + '개' + ((state.memoFilter !== 'all' || q) ? ' · 보이는 메모 ' + list.length + '개' : '');
    var box = $('memoList');
    box.textContent = '';
    for (var i = 0; i < list.length; i++) box.appendChild(buildMemoCard(list[i]));

    var empty = $('memoEmpty');
    if (list.length === 0) {
      empty.hidden = false;
      if (state.memos.length === 0) {
        empty.textContent = '메모가 없어요. ＋ 새 메모를 눌러 추가해 보세요.';
      } else if (state.memoFilter === 'night') {
        empty.textContent = '아직 등록한 화장실·쉼터·주유소 메모가 없어요. 밤에 직접 확인한 곳만 ＋ 새 메모로 추가해 보세요. (태그: 야간쉼터 · 24시화장실 · 24시주유소)';
      } else if (state.memoFilter === 'warn') {
        empty.textContent = '주의 태그(주차단속·개조심·일방통행·진입주의)가 붙은 메모가 없어요. ＋ 새 메모에서 태그를 골라 보세요.';
      } else if (state.memoFilter === 'door') {
        empty.textContent = '공동현관 메모가 없어요. ＋ 새 메모에서 태그를 “공동현관”으로 넣어 보세요.';
      } else {
        empty.textContent = '찾는 메모가 없어요. 검색어를 바꿔 보세요.';
      }
    } else {
      empty.hidden = true;
    }
  }

  function buildMemoCard(m) {
    var card = document.createElement('div');
    card.className = 'memo-card' + (X.hasWarning(m) ? ' is-warning' : '');
    card.setAttribute('data-id', m.id || '');

    var main = document.createElement('button');
    main.type = 'button';
    main.className = 'memo-main memo-read';
    main.setAttribute('aria-label', (m.building || '메모') + ' 읽어 듣기');

    var head = document.createElement('span');
    head.className = 'memo-head';
    if (m.dong) {
      var d = document.createElement('span');
      d.className = 'memo-dong';
      d.textContent = m.dong;
      head.appendChild(d);
    }
    var tags = X.memoTags(m);
    for (var i = 0; i < tags.length; i++) {
      var tg = document.createElement('span');
      tg.className = 'memo-tag' + (X.WARNING_TAGS.indexOf(tags[i]) >= 0 ? ' is-warn' : '');
      tg.textContent = tags[i];
      head.appendChild(tg);
    }

    var b = document.createElement('span');
    b.className = 'memo-building';
    b.textContent = m.building || '';
    var tx = document.createElement('span');
    tx.className = 'memo-text';
    tx.textContent = m.memo || '';
    var upd = document.createElement('span');
    upd.className = 'memo-updated';
    upd.textContent = '수정 ' + (m.updated || '-') + ' · 눌러서 듣기';

    main.appendChild(head); main.appendChild(b); main.appendChild(tx); main.appendChild(upd);
    main.addEventListener('click', function () { speakMemo(m); });

    var actions = document.createElement('div');
    actions.className = 'memo-actions';
    var edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'btn btn-ghost memo-edit';
    edit.textContent = '수정';
    edit.addEventListener('click', function () { openMemoDialog(m); });
    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-danger memo-delete';
    del.textContent = '삭제';
    del.addEventListener('click', function () { deleteMemo(m); });
    actions.appendChild(edit); actions.appendChild(del);

    card.appendChild(main);
    // 메모 글에 전화번호가 있으면 아래에 큰 tel: 링크 버튼으로 (v2.9.0)
    var memoPhones = X.extractPhoneNumbersFromText(m.memo || '');
    if (memoPhones.length) {
      var callRow = document.createElement('div');
      callRow.className = 'memo-call-row';
      for (var ci = 0; ci < memoPhones.length; ci++) {
        var ca = document.createElement('a');
        ca.className = 'btn btn-primary memo-call-btn';
        ca.setAttribute('href', memoPhones[ci].tel);
        ca.textContent = '📞 ' + memoPhones[ci].formatted + ' 로 전화';
        callRow.appendChild(ca);
      }
      card.appendChild(callRow);
    }
    var mPhoto = photoSrcForMemo(m);
    if (mPhoto) {
      var pb = document.createElement('button');
      pb.type = 'button';
      pb.className = 'photo-thumb-btn memo-photo-btn';
      pb.setAttribute('aria-label', (m.building || '메모') + ' 사진 크게 보기');
      var pim = document.createElement('img');
      pim.className = 'photo-thumb';
      pim.setAttribute('alt', '');
      pim.setAttribute('src', mPhoto);
      pb.appendChild(pim);
      pb.addEventListener('click', function () { openPhotoModal(mPhoto, (m.building || '메모') + ' 사진'); });
      card.appendChild(pb);
    }
    card.appendChild(actions);
    return card;
  }

  function speakMemo(m) {
    var warns = X.warningTagsOf(m);
    var text = (warns.length ? ('주의! ' + warns.join(', ') + '. ') : '') + memoSpeech(m);
    speak(text, { force: true });
    toast('읽어드려요: ' + (m.building || ''));
  }

  function openMemoDialog(memo) {
    $('memoDialogTitle').textContent = memo ? '메모 수정' : '새 메모';
    $('memoEditId').value = memo ? (memo.id || '') : '';
    $('memoBuilding').value = memo ? (memo.building || '') : '';
    $('memoDong').value = memo ? (memo.dong || '') : '';
    $('memoTag').value = memo ? (memo.tag || '') : '';
    $('memoText').value = memo ? (memo.memo || '') : '';
    state.memoPhotoOldId = memo ? (memo.photoId || '') : '';
    state.memoPhotoId = memo ? (memo.photoId || '') : '';
    state.memoPhotoNew = false;
    state.memoPhotoDataUrl = state.memoPhotoId ? photoSrcForId(state.memoPhotoId) : '';
    $('memoPhotoNote').textContent = state.memoPhotoId ? '이 메모에 사진이 붙어 있어요.' : '';
    try { $('memoPhotoInput').value = ''; } catch (e) {}
    updateMemoPhotoDraftUI();
    updateTagChipStates();
    $('memoDialog').hidden = false;
    setTimeout(function () { try { $('memoBuilding').focus(); } catch (e) {} }, 40);
  }

  function closeMemoDialog() {
    // 저장하지 않고 닫을 때: 이번에 새로 붙인 사진은 사진첩에 남기지 않는다.
    if (state.memoPhotoNew && state.memoPhotoId) {
      var orphan = state.memoPhotoId;
      Ph.remove(orphan).then(refreshPhotos, function () {});
    }
    state.memoPhotoNew = false;
    state.memoPhotoId = '';
    state.memoPhotoOldId = '';
    state.memoPhotoDataUrl = '';
    updateMemoPhotoDraftUI();
    $('memoDialog').hidden = true;
  }

  function saveMemoForm(ev) {
    if (ev) ev.preventDefault();
    var id = $('memoEditId').value;
    var building = A.cleanLine($('memoBuilding').value, 40);
    var memoText = A.cleanLine($('memoText').value, 200);
    if (!building) { toast('건물·가게명을 적어 주세요'); try { $('memoBuilding').focus(); } catch (e) {} return; }
    if (!memoText) { toast('비밀번호·메모를 적어 주세요'); try { $('memoText').focus(); } catch (e) {} return; }
    var dong = A.cleanLine($('memoDong').value, 30);
    var tag = A.cleanLine($('memoTag').value, 60);
    var todayS = X.todayStr();

    var prevMemos = state.memos.slice();
    var photoId = photoRefOk(state.memoPhotoId);
    var newMemoId = id || ('m' + Date.now() + '_' + Math.floor(Math.random() * 1000));
    if (id) {
      state.memos = state.memos.map(function (m) {
        if (m.id !== id) return m;
        return { id: m.id, dong: dong, building: building, tag: tag, memo: memoText, photoId: photoId, updated: todayS };
      });
    } else {
      state.memos.unshift({
        id: newMemoId,
        dong: dong, building: building, tag: tag, memo: memoText, photoId: photoId, updated: todayS
      });
    }
    if (!saveMemos()) {
      state.memos = prevMemos;
      toast('저장 공간이 부족해 메모를 저장하지 못했어요. 사진첩에서 오래된 사진을 지워 주세요.');
      return;
    }
    // 사진 저장소 연결 정보 갱신 (새 사진 → 메모 id, 뺀 옛 사진 → 삭제)
    var oldId = state.memoPhotoOldId;
    var pickedId = photoId;
    var pickedNew = state.memoPhotoNew;
    state.memoPhotoNew = false;
    state.memoPhotoOldId = '';
    state.memoPhotoId = '';
    state.memoPhotoDataUrl = '';
    $('memoDialog').hidden = true;
    if (pickedId && pickedNew) {
      Ph.update(pickedId, { source: 'memo', refId: newMemoId, label: building, area: dong }).then(refreshPhotos, function () {});
    }
    if (oldId && oldId !== pickedId) {
      Ph.remove(oldId).then(refreshPhotos, function () {});
    }
    renderMemos();
    renderStatusLine();
    toast(id ? '메모를 수정했어요' : '메모를 저장했어요');
  }

  function deleteMemo(m) {
    if (!window.confirm('「' + (m.building || '메모') + '」를 삭제할까요?')) return;
    state.memos = state.memos.filter(function (x) { return x.id !== m.id; });
    saveMemos();
    if (m.photoId) Ph.remove(m.photoId).then(refreshPhotos, function () {});
    renderMemos();
    renderStatusLine();
    toast('메모를 삭제했어요');
  }

  /* ------------------------------------------------------------------ *
   * 정산 (기록 탭 안)
   * ------------------------------------------------------------------ */

  function todayInputVal(id) {
    var el = $(id);
    return el ? String(el.value || '') : '';
  }

  function readEarnForm() {
    return {
      date: todayInputVal('earnDate') || X.todayStr(),
      vehicle: state.earnVehicle,
      hours: todayInputVal('earnHours'),
      orders: todayInputVal('earnOrders'),
      revenue: todayInputVal('earnRevenue'),
      cost: todayInputVal('earnCost'),
      memo: todayInputVal('earnMemo')
    };
  }

  function updateEarnPreview() {
    var f = readEarnForm();
    var net = $('earnNetPreview');
    var ph = $('earnPerHourPreview');
    var po = $('earnPerOrderPreview');
    if (String(f.revenue).trim() === '') {
      net.textContent = '-'; ph.textContent = '-'; po.textContent = '-';
      return;
    }
    var calc = X.calcEarnings({ revenue: Number(f.revenue) || 0, cost: Number(f.cost) || 0, hours: Number(f.hours) || 0, orders: Number(f.orders) || 0 });
    net.textContent = X.formatWon(calc.net);
    ph.textContent = (Number(f.hours) > 0) ? X.formatWon(calc.perHour) : '-';
    po.textContent = (Number(f.orders) > 0) ? X.formatWon(calc.perOrder) : '-';
  }

  function updateEarnVehicleUI() {
    var btns = document.querySelectorAll('#earnVehicleSeg .seg-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('is-active', btns[i].getAttribute('data-vehicle') === state.earnVehicle);
    }
  }

  function renderEarn() {
    var today = X.todayStr();
    var ym = today.slice(0, 7);
    var total = X.monthTotal(state.earnings, ym);
    $('earnMonthLabel').textContent = '(' + ym.replace('-', '. ') + ')';
    $('earnMonthNet').textContent = X.formatWon(total.net);
    $('earnMonthRevenue').textContent = X.formatWon(total.revenue);
    $('earnMonthCost').textContent = X.formatWon(total.cost);
    $('earnMonthOrders').textContent = total.orders + '건';
    $('earnMonthHours').textContent = X.formatHours(total.hours);
    $('earnMonthPerHour').textContent = total.perHour ? X.formatWon(total.perHour) : '-';

    var list = X.sortEarnings(state.earnings);
    var monthCount = X.filterByMonth(state.earnings, ym).length;
    $('earnCount').textContent = state.earnings.length ? ('(이번 달 ' + monthCount + '건 · 전체 ' + state.earnings.length + '건)') : '';

    var box = $('earnList');
    box.textContent = '';
    for (var i = 0; i < list.length; i++) box.appendChild(buildEarnItem(list[i]));
    $('earnEmpty').hidden = list.length > 0;

    if ($('earnDate') && !$('earnDate').value) $('earnDate').value = today;
    updateEarnVehicleUI();
    updateEarnPreview();
    renderEarnDeliveries();
  }

  function buildEarnItem(e) {
    var calc = X.calcEarnings(e);
    var card = document.createElement('div');
    card.className = 'earn-item';
    card.setAttribute('data-id', e.id || '');

    var top = document.createElement('div');
    top.className = 'earn-top';
    var dateEl = document.createElement('span');
    dateEl.className = 'earn-date';
    dateEl.textContent = e.date || '';
    var veh = document.createElement('span');
    veh.className = 'earn-veh';
    veh.textContent = e.vehicle || '오토바이';
    top.appendChild(dateEl); top.appendChild(veh);

    var netEl = document.createElement('div');
    netEl.className = 'earn-net';
    netEl.textContent = '순수익 ' + X.formatWon(calc.net);

    var grid = document.createElement('div');
    grid.className = 'earn-grid';
    var cells = [
      ['총수익', X.formatWon(e.revenue)],
      ['기름·비용', X.formatWon(e.cost)],
      ['운행', X.formatHours(e.hours)],
      ['건수', (Number(e.orders) || 0) + '건'],
      ['시간당', calc.perHour ? X.formatWon(calc.perHour) : '-'],
      ['건당', calc.perOrder ? X.formatWon(calc.perOrder) : '-']
    ];
    for (var i = 0; i < cells.length; i++) {
      var cell = document.createElement('div');
      cell.className = 'earn-mini';
      var k = document.createElement('span'); k.className = 'earn-k'; k.textContent = cells[i][0];
      var v = document.createElement('span'); v.className = 'earn-mini-v'; v.textContent = cells[i][1];
      cell.appendChild(k); cell.appendChild(v);
      grid.appendChild(cell);
    }

    card.appendChild(top);
    card.appendChild(netEl);
    card.appendChild(grid);
    if (e.memo) {
      var memoEl = document.createElement('p');
      memoEl.className = 'earn-memo';
      memoEl.textContent = e.memo;
      card.appendChild(memoEl);
    }

    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-danger btn-small earn-del';
    del.textContent = '삭제';
    del.addEventListener('click', function () { deleteEarnEntry(e.id); });
    card.appendChild(del);
    return card;
  }

  function submitEarnForm(ev) {
    if (ev) ev.preventDefault();
    var errEl = $('earnErr');
    var f = readEarnForm();
    var r = X.addEarningsEntry(state.earnings, f, X.todayStr());
    if (!r.ok) {
      var keys = Object.keys(r.errors || {});
      var msg = keys.length ? r.errors[keys[0]] : '입력값을 확인해 주세요.';
      errEl.textContent = msg;
      errEl.hidden = false;
      toast(msg);
      return;
    }
    errEl.hidden = true;
    state.earnings = r.list;
    saveEarnings();
    renderEarn();
    $('earnHours').value = '';
    $('earnOrders').value = '';
    $('earnRevenue').value = '';
    $('earnCost').value = '';
    $('earnMemo').value = '';
    updateEarnPreview();
    var calc = X.calcEarnings(r.entry);
    toast('정산을 저장했어요 · 순수익 ' + X.formatWon(calc.net));
  }

  function deleteEarnEntry(id) {
    if (!window.confirm('이 정산 기록을 삭제할까요?')) return;
    state.earnings = X.removeEarningsEntry(state.earnings, id);
    saveEarnings();
    renderEarn();
    toast('정산 기록을 삭제했어요');
  }

  /* ------------------------------------------------------------------ *
   * 오늘의 배달 (v2.7.0 · 음성/빠른 수익 기록 · 플랫폼별 합계 · 되돌리기)
   * ------------------------------------------------------------------ */

  function deliveryPlatformClass(platform) {
    if (platform === '쿠팡이츠') return ' is-coupang';
    if (platform === '배민') return ' is-baemin';
    return ' is-etc';
  }

  function deliveryClock(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      var h = d.getHours(), m = d.getMinutes();
      return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
    } catch (e) { return ''; }
  }

  function buildDeliveryPlatformRow(platform, count, amount) {
    var li = document.createElement('li');
    li.className = 'delivery-platform-row';
    var badge = document.createElement('span');
    badge.className = 'delivery-platform-badge' + deliveryPlatformClass(platform);
    badge.textContent = X.deliveryPlatformLabel(platform) + ' ';
    var txt = document.createElement('span');
    txt.className = 'delivery-platform-text';
    txt.textContent = count + '건 · ' + X.formatWon(amount);
    li.appendChild(badge);
    li.appendChild(txt);
    return li;
  }

  function renderDeliveryPlatforms(ul, summary) {
    if (!ul) return 0;
    ul.textContent = '';
    var shown = 0;
    for (var i = 0; i < X.DELIVERY_PLATFORMS.length; i++) {
      var p = X.DELIVERY_PLATFORMS[i];
      var st = summary.platforms[p];
      if (!st || st.count <= 0) continue;
      ul.appendChild(buildDeliveryPlatformRow(p, st.count, st.amount));
      shown++;
    }
    return shown;
  }

  function renderHomeDelivery() {
    if (!$('homeDeliveryCard')) return;
    var today = X.todayStr();
    var summary = X.deliverySummary(state.deliveries, today);
    $('homeDeliveryDate').textContent = X.formatKoreanDate(today);
    $('homeDeliveryCount').textContent = summary.count + '건';
    $('homeDeliveryTotal').textContent = X.formatWon(summary.total);
    $('homeDeliveryAvg').textContent = summary.count > 0 ? X.formatWon(summary.perOrder) : '0원';
    renderDeliveryPlatforms($('homeDeliveryPlatforms'), summary);
    $('homeDeliveryEmpty').hidden = summary.count > 0;

    var undo = $('homeDeliveryUndo');
    var last = state.lastDeliveryId ? X.findDeliveryEntry(state.deliveries, state.lastDeliveryId) : null;
    if (last) {
      $('homeDeliveryUndoText').textContent = '방금 추가: ' + X.deliveryPlatformLabel(last.platform) + ' ' + ((Number(last.count) || 1) > 1 ? ((Number(last.count)) + '건 · ') : '') + X.formatWon(last.amount);
      undo.hidden = false;
    } else {
      state.lastDeliveryId = '';
      $('homeDeliveryUndoText').textContent = '';
      undo.hidden = true;
    }
    renderHomeDeliveryTrackBtn();
  }

  function buildDeliveryItem(e) {
    var li = document.createElement('li');
    li.className = 'delivery-item';
    li.setAttribute('data-id', e.id || '');
    var badge = document.createElement('span');
    badge.className = 'delivery-platform-badge' + deliveryPlatformClass(e.platform);
    badge.textContent = X.deliveryPlatformLabel(e.platform || '기타');
    var amt = document.createElement('span');
    amt.className = 'delivery-item-amount';
    amt.textContent = X.formatWon(e.amount);
    var meta = document.createElement('span');
    meta.className = 'delivery-item-meta';
    var srcLabel = e.source === 'voice' ? '음성' : (e.source === 'ocr' ? '사진' : '직접');
    var itemCount = Number(e.count) || 1;
    meta.textContent = deliveryClock(e.createdAt) + ' · ' + srcLabel + (itemCount > 1 ? ' · ' + itemCount + '건 합계' : '');
    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-danger btn-small delivery-item-del';
    del.textContent = '삭제';
    del.addEventListener('click', function () { deleteDeliveryEntry(e.id); });
    li.appendChild(badge);
    li.appendChild(amt);
    li.appendChild(meta);
    li.appendChild(del);
    return li;
  }

  function renderEarnDeliveries() {
    if (!$('earnDeliveryCard')) return;
    var today = X.todayStr();
    var summary = X.deliverySummary(state.deliveries, today);
    $('earnDeliveryDate').textContent = X.formatKoreanDate(today);
    $('earnDeliveryCount').textContent = summary.count + '건';
    $('earnDeliveryTotal').textContent = X.formatWon(summary.total);
    $('earnDeliveryAvg').textContent = summary.count > 0 ? X.formatWon(summary.perOrder) : '0원';
    renderDeliveryPlatforms($('earnDeliveryPlatforms'), summary);

    var list = $('earnDeliveryList');
    list.textContent = '';
    var items = X.sortDeliveries(X.todayDeliveries(state.deliveries, today));
    for (var i = 0; i < items.length; i++) list.appendChild(buildDeliveryItem(items[i]));
    $('earnDeliveryEmpty').hidden = items.length > 0;
    if ($('earnDeliveryFillBtn')) $('earnDeliveryFillBtn').disabled = items.length === 0;
  }

  function addDeliveryFromParsed(parsed, source) {
    var today = X.todayStr();
    var r = X.addDeliveryEntry(state.deliveries, {
      date: today,
      platform: parsed.platform,
      amount: parsed.amount,
      source: source
    }, today);
    if (!r.ok) {
      var keys = Object.keys(r.errors || {});
      toast(keys.length ? r.errors[keys[0]] : '금액을 확인해 주세요');
      return null;
    }
    state.deliveries = r.list;
    saveDeliveries();
    state.lastDeliveryId = r.entry.id;
    renderHomeDelivery();
    renderEarnDeliveries();
    return r.entry;
  }

  function deleteDeliveryEntry(id) {
    if (!window.confirm('이 배달 기록을 삭제할까요?')) return;
    state.deliveries = X.removeDeliveryEntry(state.deliveries, id);
    if (state.lastDeliveryId === id) state.lastDeliveryId = '';
    saveDeliveries();
    renderHomeDelivery();
    renderEarnDeliveries();
    toast('배달 기록을 지웠어요');
  }

  function undoLastDelivery() {
    var id = state.lastDeliveryId;
    if (!id) return;
    var entry = X.findDeliveryEntry(state.deliveries, id);
    state.deliveries = X.removeDeliveryEntry(state.deliveries, id);
    state.lastDeliveryId = '';
    saveDeliveries();
    renderHomeDelivery();
    renderEarnDeliveries();
    toast(entry ? ('방금 추가한 ' + entry.platform + ' ' + X.formatWon(entry.amount) + '을 되돌렸어요') : '방금 추가한 배달을 되돌렸어요');
  }

  function setDeliveryQuickPlatform(platform) {
    if (X.DELIVERY_PLATFORMS.indexOf(platform) < 0) return;
    state.deliveryQuickPlatform = platform;
    var btns = document.querySelectorAll('#homeDeliveryPlatformSeg .seg-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('is-active', btns[i].getAttribute('data-platform') === platform);
    }
  }

  function openDeliveryQuickForm(focus) {
    var form = $('homeDeliveryQuickForm');
    if (!form) return;
    form.hidden = false;
    var btn = $('homeDeliveryQuickBtn');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    if (focus) { try { $('homeDeliveryAmount').focus(); } catch (e) {} }
  }

  function closeDeliveryQuickForm() {
    var form = $('homeDeliveryQuickForm');
    if (!form) return;
    form.hidden = true;
    var btn = $('homeDeliveryQuickBtn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function submitDeliveryQuickForm(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var input = $('homeDeliveryAmount');
    var raw = String(input.value || '').replace(/[, ]/g, '').trim();
    var amount = Number(raw);
    if (!raw || !isFinite(amount) || amount <= 0 || Math.floor(amount) !== amount) {
      toast('금액을 원 단위 숫자로 적어 주세요');
      try { input.focus(); } catch (e) {}
      return;
    }
    var entry = addDeliveryFromParsed({ platform: state.deliveryQuickPlatform, amount: amount }, 'manual');
    if (!entry) return;
    input.value = '';
    closeDeliveryQuickForm();
    $('homeDeliveryVoiceHint').textContent = '';
    var summary = X.deliverySummary(state.deliveries, X.todayStr());
    toast(entry.platform + ' ' + X.formatWon(entry.amount) + ' 추가 · 오늘 ' + summary.count + '건');
  }

  function setDeliveryVoiceUI(on) {
    var b = $('homeDeliveryVoiceBtn');
    if (!b) return;
    b.classList.toggle('is-listening', on);
    b.textContent = on ? '🎤 듣는 중… (눌러서 멈추기)' : '🎤 말로 수익 추가';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function startDeliveryVoice() {
    var hint = $('homeDeliveryVoiceHint');
    if (!speechRecognitionAvailable()) {
      hint.textContent = '이 브라우저에서는 음성 인식을 쓸 수 없어요. “＋ 직접 입력”에 금액을 적어 주세요.';
      toast('금액 칸에 직접 입력해 주세요');
      openDeliveryQuickForm(true);
      return;
    }
    if (state.deliveryVoiceListening && state.deliveryRec) {
      try { state.deliveryRec.stop(); } catch (e) {}
      return;
    }
    try {
      var rec = newSpeechRecognition();
      rec.lang = 'ko-KR';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 5;   // v2.17.19: 후보 5개 스마트 선택
      rec.onresult = function (ev) {
        var interim = '', finalText = '';
        var hadFinal = false;
        try {
          for (var i = 0; i < ev.results.length; i++) {
            var r = ev.results[i];
            var t = X.pickBestSpeechAlternative(r, 'delivery');
            if (r.isFinal) { hadFinal = true; if (t) finalText += (finalText ? ' ' : '') + t.trim(); }
            else if (t) interim += (interim ? ' ' : '') + t;
          }
        } catch (e) {}
        var combined = (finalText + (interim ? ' ' + interim.trim() : '')).trim();
        if (interim && hint) hint.textContent = '듣는 중: “' + interim.trim() + '”';
        if (finalText && finalText.trim()) {
          state.deliveryGotFinal = true;
          state.deliveryInterim = combined;
          try { rec.stop(); } catch (e) {}
          finishDeliveryVoice(combined);
        } else if (hadFinal) {
          state.deliveryVoiceListening = false;
          state.deliveryRec = null;
          setDeliveryVoiceUI(false);
          try { rec.stop(); } catch (e) {}
          if (hint) hint.textContent = X.SPEECH_NOISE_ONLY_TEXT;
          toast(X.SPEECH_NOISE_ONLY_TEXT);
        }
      };
      rec.onerror = function (ev) {
        var err = (ev && ev.error) ? ev.error : 'unknown';
        if (err === 'aborted') return;
        var pending = (state.deliveryInterim || '').trim();
        if (err === 'no-speech' && pending.length >= 2) {
          state.deliveryGotFinal = true;
          finishDeliveryVoice(pending);
          return;
        }
        var msg = communityRecErrorText(err);
        state.deliveryVoiceListening = false;
        state.deliveryRec = null;
        setDeliveryVoiceUI(false);
        if (hint) hint.textContent = msg;
      };
      rec.onend = function () {
        if (state.deliveryVoiceListening) {
          var pending = (state.deliveryInterim || '').trim();
          if (!state.deliveryGotFinal && pending.length >= 2) {
            state.deliveryGotFinal = true;
            finishDeliveryVoice(pending);
          } else {
            state.deliveryVoiceListening = false;
            state.deliveryRec = null;
            setDeliveryVoiceUI(false);
          }
        }
      };
      rec.onstart = function () {
        if (hint) hint.textContent = '듣는 중… 예) “쿠팡 3,143원” · “배민 사천오백원”';
      };
      state.deliveryRec = rec;
      state.deliveryVoiceListening = true;
      state.deliveryGotFinal = false;
      state.deliveryInterim = '';
      setDeliveryVoiceUI(true);
      if (hint) hint.textContent = '듣는 중… 예) “쿠팡 3,143원” · “배민 사천오백원”';
      rec.start();
    } catch (e) {
      state.deliveryVoiceListening = false;
      state.deliveryRec = null;
      setDeliveryVoiceUI(false);
      if (hint) hint.textContent = '마이크를 시작할 수 없어요: ' + ((e && e.message) ? e.message : '알 수 없는 오류');
    }
  }

  function finishDeliveryVoice(text) {
    state.deliveryVoiceListening = false;
    state.deliveryRec = null;
    setDeliveryVoiceUI(false);
    var hint = $('homeDeliveryVoiceHint');
    var said = String(text || '').trim();
    var parsed = X.parseDeliverySpeech(said);
    if (!parsed.ok) {
      if (hint) hint.textContent = '금액을 못 들었어요. 예) “쿠팡 3,143원” · “배민 사천오백원” · “오천원 배민”';
      toast('금액을 못 들었어요. 다시 말하거나 직접 입력해 주세요');
      return;
    }
    var entry = addDeliveryFromParsed(parsed, 'voice');
    if (!entry) return;
    if (hint) {
      hint.textContent = '“' + said + '” → ' + X.deliveryPlatformLabel(entry.platform) + ' ' + X.formatWon(entry.amount) + ' 추가됨'
        + (parsed.platformMatched ? '' : ' (플랫폼을 말하면 쿠팡이츠·배민으로 들어가요)');
    }
    var summary = X.deliverySummary(state.deliveries, X.todayStr());
    toast(entry.platform + ' ' + X.formatWon(entry.amount) + ' 추가 · 오늘 ' + summary.count + '건');
  }

  function fillEarnFormFromDeliveries() {
    var summary = X.deliverySummary(state.deliveries, X.todayStr());
    if (!summary.count) { toast('오늘 기록한 배달이 없어요'); return; }
    $('earnRevenue').value = String(summary.total);
    $('earnOrders').value = String(summary.count);
    updateEarnPreview();
    toast('오늘 배달 ' + summary.count + '건 · ' + X.formatWon(summary.total) + '을 정산 폼에 채웠어요');
  }

  /* ------------------------------------------------------------------ *
   * 정산 사진 OCR (v2.8.0 · 브라우저 내 Tesseract.js lazy load · 사진·글자 미저장)
   *  - 사진은 브라우저 안에서만 읽고, 결과 숫자만 확인 카드에 보여 준다.
   *  - 원본 이미지·원본 글자는 저장하거나 보내지 않는다. ObjectURL 은 처리 직후 해지.
   * ------------------------------------------------------------------ */

  function ocrShareImageUrl() {
    try {
      var href = String((window.location && window.location.href) || '');
      var base = href.split(/[?#]/)[0] || '';
      var dir = base.replace(/[^\/]*$/, '');
      return dir + '__share_image__';
    } catch (e) { return './__share_image__'; }
  }

  function setOcrStatus(text, isError) {
    var el = $('ocrStatus');
    if (!el) return;
    el.textContent = String(text || '');
    el.classList.toggle('is-error', !!isError);
  }

  function setOcrPlatform(platform) {
    if (X.DELIVERY_PLATFORMS.indexOf(platform) < 0) platform = '기타';
    state.ocrPlatform = platform;
    var btns = document.querySelectorAll('#ocrPlatformSeg .seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-platform') === platform;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function setOcrFormBusy(busy) {
    state.ocrBusy = !!busy;
    var ids = ['ocrDate', 'ocrAmount', 'ocrCount', 'ocrSaveBtn'];
    for (var i = 0; i < ids.length; i++) {
      var el = $(ids[i]);
      if (el) el.disabled = !!busy;
    }
    var btns = document.querySelectorAll('#ocrPlatformSeg .seg-btn');
    for (var j = 0; j < btns.length; j++) btns[j].disabled = !!busy;
  }

  function updateOcrAvgPreview() {
    var aEl = $('ocrAmount');
    var cEl = $('ocrCount');
    var out = $('ocrAvgPreview');
    if (!aEl || !cEl || !out) return;
    var amount = Number(String(aEl.value || '').replace(/[^0-9]/g, ''));
    var count = Number(String(cEl.value || '').replace(/[^0-9]/g, ''));
    var avg = (amount > 0 && count > 0) ? Math.round(amount / count) : 0;
    out.textContent = avg > 0 ? X.formatWon(avg) : '-';
  }

  /** 확인 카드 칸을 채운다. 파싱 결과에서 숫자·플랫폼·날짜만 사용 (원본 글자 표시 안 함) */
  function fillOcrConfirm(parsed) {
    var p = parsed || {};
    var platform = (p.platform && X.DELIVERY_PLATFORMS.indexOf(p.platform) >= 0) ? p.platform : '쿠팡이츠';
    setOcrPlatform(platform);
    var dateEl = $('ocrDate');
    if (dateEl) dateEl.value = X.isValidDateStr(p.date) ? p.date : X.todayStr();
    var amount = Number(p.amount) || 0;
    var count = Number(p.count) || 0;
    if ($('ocrAmount')) $('ocrAmount').value = amount > 0 ? String(amount) : '';
    if ($('ocrCount')) $('ocrCount').value = count > 0 ? String(count) : '';
    state.ocrPoints = Number(p.points) || 0;
    var note = $('ocrPointsNote');
    if (note) {
      note.textContent = state.ocrPoints > 0 ? (state.ocrPoints + '포인트 인식 (저장 안 함)') : '';
      note.hidden = state.ocrPoints <= 0;
    }
    updateOcrAvgPreview();
  }

  function ocrResultStatus(parsed) {
    if (!parsed || !parsed.ok) return '사진에서 금액을 읽지 못했어요. 아래 칸에 숫자를 직접 적어 주세요.';
    var platform = (parsed.platform && X.DELIVERY_PLATFORMS.indexOf(parsed.platform) >= 0) ? parsed.platform : '기타';
    var label = platform === '기타' ? '정산' : X.deliveryPlatformLabel(platform) + ' 정산';
    var parts = [label + '으로 읽었어요', X.formatWon(parsed.amount)];
    if (parsed.count > 0) parts.push(parsed.count + '건');
    if (parsed.points > 0) parts.push(parsed.points + '포인트');
    if (parsed.date && X.isValidDateStr(parsed.date)) parts.push(X.formatKoreanDate(parsed.date));
    return parts.join(' · ') + '. 숫자가 다르면 아래에서 고쳐 주세요.';
  }

  function ocrProgressText(m) {
    if (!m) return OCR_STATUS_LOADING;
    var pct = (typeof m.progress === 'number' && isFinite(m.progress)) ? Math.round(m.progress * 100) : -1;
    if (m.status === 'recognizing text') {
      return pct >= 0 ? ('글자를 읽는 중… ' + pct + '%') : OCR_STATUS_LOADING;
    }
    if (pct > 0) return '글자 읽기 준비 중… ' + pct + '% · 처음 1회는 모델 로딩으로 수 초 걸려요';
    return OCR_STATUS_LOADING;
  }

  function loadOcrLibrary() {
    if (window.Tesseract && typeof window.Tesseract.recognize === 'function') return Promise.resolve(window.Tesseract);
    if (state.ocrLibPromise) return state.ocrLibPromise;
    state.ocrLibPromise = new Promise(function (resolve, reject) {
      try {
        var s = document.createElement('script');
        s.src = OCR_LIB_URL;
        s.async = true;
        // v2.20.0: 정확한 버전(5.1.1) + SRI(sha384) + CORS — CDN 변조·버전 자동 변경 차단
        try { s.integrity = OCR_LIB_INTEGRITY; } catch (e0) {}
        try { s.crossOrigin = 'anonymous'; } catch (e0b) {}
        try { s.referrerPolicy = 'no-referrer'; } catch (e0c) {}
        s.onload = function () {
          if (window.Tesseract && typeof window.Tesseract.recognize === 'function') resolve(window.Tesseract);
          else { state.ocrLibPromise = null; reject(new Error('ocr library unavailable')); }
        };
        s.onerror = function () { state.ocrLibPromise = null; reject(new Error('ocr library load failed')); };
        (document.head || document.body).appendChild(s);
      } catch (e) {
        state.ocrLibPromise = null;
        reject(e);
      }
    });
    return state.ocrLibPromise;
  }

  function openOcrConfirm() {
    var card = $('ocrConfirmCard');
    if (!card) return;
    card.hidden = false;
  }

  function closeOcrConfirm() {
    var card = $('ocrConfirmCard');
    if (!card) return;
    card.hidden = true;
    state.ocrSeq++;
    state.ocrBusy = false;
    var err = $('ocrErr');
    if (err) { err.hidden = true; err.textContent = ''; }
  }

  function handleOcrImageFile(file) {
    if (!file) return;
    if (state.ocrBusy) return;
    state.ocrSeq++;
    var seq = state.ocrSeq;
    openOcrConfirm();
    var errEl = $('ocrErr');
    if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    fillOcrConfirm(null);
    setOcrFormBusy(true);
    setOcrStatus(OCR_STATUS_LOADING, false);

    var objUrl = null;
    try {
      if (window.URL && typeof window.URL.createObjectURL === 'function') objUrl = window.URL.createObjectURL(file);
    } catch (e) { objUrl = null; }
    var offline = (typeof navigator !== 'undefined' && navigator.onLine === false);
    var imgInput = objUrl || file;

    var p;
    if (offline) {
      p = Promise.reject(new Error('offline'));
    } else {
      p = loadOcrLibrary().then(function (T) {
        if (seq !== state.ocrSeq) throw new Error('cancelled');
        return T.recognize(imgInput, OCR_LANGS, {
          logger: function (m) {
            if (seq !== state.ocrSeq) return;
            var t = ocrProgressText(m);
            if (t) setOcrStatus(t, false);
          }
        });
      }).then(function (res) {
        return (res && res.data && typeof res.data.text === 'string') ? res.data.text : '';
      });
    }

    p.then(function (text) {
      if (seq !== state.ocrSeq) return;
      var parsed = X.parseSettlementOcrText(text, X.todayStr());
      fillOcrConfirm(parsed);
      setOcrFormBusy(false);
      setOcrStatus(ocrResultStatus(parsed), !parsed.ok);
    }, function (err) {
      if (seq !== state.ocrSeq) return;
      setOcrFormBusy(false);
      var isOffline = offline || (err && /offline|network|fetch/i.test(String((err && err.message) || err)));
      var msg = isOffline
        ? '지금 오프라인이라 글자를 읽지 못했어요. 아래 칸에 숫자를 직접 적어 주세요.'
        : '사진 글자를 읽지 못했어요. 아래 칸에 숫자를 직접 적어 주세요.';
      setOcrStatus(msg, true);
      updateOcrAvgPreview();
    }).then(function () {
      if (objUrl) {
        try { window.URL.revokeObjectURL(objUrl); } catch (e) {}
      }
      if (seq === state.ocrSeq) state.ocrBusy = false;
    });
  }

  function submitOcrConfirm() {
    var errEl = $('ocrErr');
    if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    if (state.ocrBusy) { toast('사진 글자를 읽는 중이에요. 잠시만 기다려 주세요'); return; }
    var platform = state.ocrPlatform;
    if (X.DELIVERY_PLATFORMS.indexOf(platform) < 0) platform = '기타';
    var date = String(($('ocrDate') && $('ocrDate').value) || '').trim();
    var amountRaw = String(($('ocrAmount') && $('ocrAmount').value) || '').replace(/[^0-9]/g, '');
    var countRaw = String(($('ocrCount') && $('ocrCount').value) || '').replace(/[^0-9]/g, '');
    var amount = amountRaw ? Number(amountRaw) : NaN;
    var count = countRaw ? Number(countRaw) : 1;
    var r = X.addDeliveryEntry(state.deliveries, {
      date: date,
      platform: platform,
      amount: amount,
      count: count,
      source: 'ocr'
    }, X.todayStr());
    if (!r.ok) {
      var keys = Object.keys(r.errors || {});
      var msg = keys.length ? r.errors[keys[0]] : '입력값을 확인해 주세요';
      if (errEl) { errEl.textContent = msg; errEl.hidden = false; }
      toast(msg);
      return;
    }
    state.deliveries = r.list;
    saveDeliveries();
    state.lastDeliveryId = r.entry.id;
    renderHomeDelivery();
    renderEarnDeliveries();
    closeOcrConfirm();
    toast(r.entry.platform + ' ' + (r.entry.count > 1 ? r.entry.count + '건 · ' : '') + X.formatWon(r.entry.amount) + ' 저장');
  }

  /** Web Share Target(?share=1)으로 들어온 사진을 임시 캐시에서 꺼내 읽고 즉시 삭제한다. */
  function consumeShareTargetIfAny() {
    var search = String((window.location && window.location.search) || '');
    if (!/(?:^|[?&])share=1(?:&|$)/.test(search)) return;
    try {
      if (window.history && typeof window.history.replaceState === 'function' && window.location) {
        var clean = String(window.location.pathname || '/') + String(window.location.hash || '');
        window.history.replaceState(null, '', clean);
      }
    } catch (e) {}
    if (typeof caches === 'undefined' || !caches || typeof caches.open !== 'function') return;
    var url = ocrShareImageUrl();
    caches.open(SHARE_CACHE_NAME).then(function (cache) {
      return cache.match(url).then(function (res) {
        if (!res) return null;
        return cache.delete(url).then(function () { return res.blob(); }, function () { return res.blob(); });
      });
    }).then(function (blob) {
      if (blob && (typeof blob.size !== 'number' || blob.size > 0)) handleOcrImageFile(blob);
      else toast('공유한 사진을 찾지 못했어요. 📷 정산 사진 읽기로 다시 골라 주세요');
    }).catch(function () {});
  }

  /* ------------------------------------------------------------------ *
   * 광고: 체험 모드 + Supabase
   * ------------------------------------------------------------------ */

  function configDefaults() {
    return (typeof window !== 'undefined' && window.RIDER_CONFIG && typeof window.RIDER_CONFIG === 'object') ? window.RIDER_CONFIG : {};
  }

  function cloudConfig() {
    var cfg = configDefaults();
    var s = state.settings;
    var url = String(s.supaUrl || '').trim() || String(cfg.supabaseUrl || '').trim();
    var key = String(s.supaAnonKey || '').trim() || String(cfg.supabaseAnonKey || '').trim();
    return { url: url, anonKey: key };
  }

  function cloudConfigured() {
    return C.isConfigured(cloudConfig());
  }

  function hasBuiltInCloudConfig() {
    var cfg = configDefaults();
    return C.isConfigured({ url: cfg.supabaseUrl, anonKey: cfg.supabaseAnonKey });
  }

  async function supaFetch(reqObj) {
    if (!reqObj) return { ok: false, status: 0, json: null, text: '' };
    try {
      var res = await fetch(reqObj.url, reqObj.options);
      var text = '';
      try { text = await res.text(); } catch (e) {}
      var json = null;
      if (text) { try { json = JSON.parse(text); } catch (e) {} }
      return { ok: res.ok, status: res.status, json: json, text: text };
    } catch (e) {
      return { ok: false, status: 0, json: null, text: '', error: (e && e.message) || '네트워크 오류' };
    }
  }

  async function refreshBannerAds() {
    var regionTag = P.cityTagOf(state.settings.city);
    var today = A.todayStr();
    var ads = [];
    if (cloudConfigured()) {
      var res = await supaFetch(C.publicAdsRequest(cloudConfig()));
      if (res.ok) ads = A.filterActiveAds(C.parseAds(res.json), { regionTag: regionTag, today: today });
    } else {
      ads = A.filterActiveAds((state.demoAds && state.demoAds.ads) || [], { regionTag: regionTag, today: today });
    }
    state.bannerAds = ads;
    if (state.bannerIndex >= ads.length || state.bannerIndex < 0) state.bannerIndex = 0;
    renderAdSlot();
    flushAdBarPending();
  }

  function renderAdSlot() {
    var slot = $('adSlot');
    var on = !!state.settings.showAdSlot;
    slot.hidden = !on;
    document.body.classList.toggle('ad-visible', on);
    slot.textContent = '';
    slot.classList.remove('is-placeholder');
    if (!on) return;

    var badge = document.createElement('span');
    badge.className = 'ad-badge';
    badge.textContent = '광고';

    var ads = state.bannerAds || [];
    if (ads.length) {
      var idx = ((state.bannerIndex % ads.length) + ads.length) % ads.length;
      var ad = ads[idx];
      slot.appendChild(badge);
      var main = document.createElement('button');
      main.type = 'button';
      main.className = 'ad-main';
      main.setAttribute('aria-label', '광고: ' + ad.shop_name + '. ' + ad.message + '. 자세히 보기');
      var shop = document.createElement('strong');
      shop.className = 'ad-shop';
      shop.textContent = ad.shop_name || '';
      var msg = document.createElement('span');
      msg.className = 'ad-msg';
      msg.textContent = ad.message || '';
      main.appendChild(shop); main.appendChild(msg);
      main.addEventListener('click', function () { openAdDetail(ad); });
      slot.appendChild(main);
      if (ads.length > 1) {
        var pg = document.createElement('span');
        pg.className = 'ad-page';
        pg.textContent = (idx + 1) + '/' + ads.length;
        slot.appendChild(pg);
      }
      return;
    }

    // 승인 광고 없음 → 설정한 지역 협찬 문구 미리보기
    var sponsorText = A.cleanLine(state.settings.adSponsorText, 60);
    var sponsorUrl = A.sanitizeUrl(state.settings.adSponsorUrl || '');
    if (sponsorText) {
      slot.appendChild(badge);
      if (sponsorUrl) {
        var a = document.createElement('a');
        a.className = 'ad-main ad-link';
        a.href = sponsorUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = sponsorText;
        slot.appendChild(a);
      } else {
        var sp = document.createElement('span');
        sp.className = 'ad-msg';
        sp.textContent = sponsorText;
        slot.appendChild(sp);
      }
      var applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'ad-apply-btn';
      applyBtn.textContent = '신청';
      applyBtn.addEventListener('click', openAdSubmit);
      slot.appendChild(applyBtn);
      return;
    }

    // 완전 빈 자리 표시 + 살짝 신청 링크
    slot.classList.add('is-placeholder');
    slot.appendChild(badge);
    var ph = document.createElement('span');
    ph.className = 'ad-placeholder';
    ph.textContent = '광고·제휴 배너 영역 (예: 동네 오토바이 정비·식당 협찬)';
    slot.appendChild(ph);
    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'ad-apply-btn';
    go.textContent = '신청 →';
    go.addEventListener('click', openAdSubmit);
    slot.appendChild(go);
  }

  function openAdDetail(ad) {
    $('adDetailTitle').textContent = ad.shop_name || '';
    $('adDetailMessage').textContent = ad.message || '';
    var meta = [];
    if (ad.region) meta.push('지역: ' + ad.region);
    if (ad.start_date && ad.end_date) meta.push('기간: ' + ad.start_date + ' ~ ' + ad.end_date);
    $('adDetailMeta').textContent = meta.join(' · ');

    var contact = $('adDetailContact');
    if (ad.contact && ad.contact_public) {
      contact.hidden = false;
      contact.textContent = '연락처: ' + ad.contact;
    } else {
      contact.hidden = true;
      contact.textContent = '';
    }

    var link = $('adDetailLink');
    var safe = A.sanitizeUrl(ad.link_url || '');
    if (safe) { link.hidden = false; link.href = safe; }
    else { link.hidden = true; link.removeAttribute('href'); }

    $('adDetailDialog').hidden = false;
  }

  function closeAdDetail() { $('adDetailDialog').hidden = true; }

  /* ------------------------------------------------------------------ *
   * 하단 광고 바 (v2.12.0)
   *  - 화면 맨 아래(탭 바 바로 위) 가로 바. 평소 숨김 → 15~30초 간격마다
   *    위로 슬라이드해 8~12초 보였다가 내려간다.
   *  - 내용은 기존 bannerAds(승인 광고) 와 A.pickRotatingAd 회전 로직을 그대로 쓰고,
   *    승인 광고가 없으면 설정한 지역 협찬 문구(기존 방식)만 보여 준다.
   *  - TTS 읽는 중 · 후면 단속카메라 알림 띠 · 시작 화면 중에는 표시하지 않는다.
   *  - 바를 탭하면 기존 광고 상세(또는 링크), ×를 누르면 그 회차는 바로 사라진다.
   * ------------------------------------------------------------------ */

  var AD_BAR_GAP_MIN_MS = 15000;
  var AD_BAR_GAP_MAX_MS = 30000;
  var AD_BAR_SHOW_MIN_MS = 8000;
  var AD_BAR_SHOW_MAX_MS = 12000;
  var AD_BAR_SLIDE_MS = 260;
  var adBar = {
    showTimer: null,
    autoTimer: null,
    exitTimer: null,
    urgentTimer: null,
    visible: false,
    pending: false,
    tick: 0,
    mode: 'ad',          // v2.13.0: 'ad' 광고 | 'urgent' 🚨 긴급 단속 알림 (같은 자리, 같은 바)
    urgentPost: null
  };

  function adBarEnabled() { return state.settings.showAdBar !== false; }
  function splashVisible() { var sp = $('splash'); return !!(sp && !sp.hidden); }
  function rearAlertVisible() { var ov = $('rearAlertOverlay'); return !!(ov && !ov.hidden && ov.classList.contains('is-show')); }
  function urgentBarActive() { return !!adBar.urgentPost; }
  function adBarSponsorText() { return A.cleanLine(state.settings.adSponsorText, 60); }
  function adBarHasContent() { return !!((state.bannerAds && state.bannerAds.length) || adBarSponsorText()); }
  function adBarGapMs() { return AD_BAR_GAP_MIN_MS + Math.floor(Math.random() * (AD_BAR_GAP_MAX_MS - AD_BAR_GAP_MIN_MS + 1)); }
  function adBarShowMs() { return AD_BAR_SHOW_MIN_MS + Math.floor(Math.random() * (AD_BAR_SHOW_MAX_MS - AD_BAR_SHOW_MIN_MS + 1)); }

  function clearAdBarGapTimer() {
    if (adBar.showTimer) { try { clearTimeout(adBar.showTimer); } catch (e) {} adBar.showTimer = null; }
  }

  function appendAdBarClose(el) {
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'ad-bar-close';
    close.setAttribute('aria-label', '이 광고 닫기');
    close.textContent = '×';
    close.addEventListener('click', function () { hideAdBar(); });
    el.appendChild(close);
  }

  // 기존 광고 풀(state.bannerAds)에서 회전 순서대로 하나 골라 바를 그린다. 보여 줄 내용이 없으면 false.
  function renderAdBar() {
    var el = $('adBar');
    if (!el) return false;
    el.textContent = '';

    var badge = document.createElement('span');
    badge.className = 'ad-badge';
    badge.textContent = '광고';

    var ads = state.bannerAds || [];
    if (ads.length) {
      var idx = ((adBar.tick % ads.length) + ads.length) % ads.length;
      adBar.tick += 1;
      var ad = A.pickRotatingAd(ads, idx);
      if (!ad) return false;
      el.appendChild(badge);
      var main = document.createElement('button');
      main.type = 'button';
      main.className = 'ad-main ad-bar-main';
      main.setAttribute('aria-label', '광고: ' + ad.shop_name + '. ' + ad.message + '. 자세히 보기');
      var shop = document.createElement('strong');
      shop.className = 'ad-shop';
      shop.textContent = ad.shop_name || '';
      var msg = document.createElement('span');
      msg.className = 'ad-msg';
      msg.textContent = ad.message || '';
      main.appendChild(shop); main.appendChild(msg);
      main.addEventListener('click', function () { openAdDetail(ad); });
      el.appendChild(main);
      if (ads.length > 1) {
        var pg = document.createElement('span');
        pg.className = 'ad-page';
        pg.textContent = (idx + 1) + '/' + ads.length;
        el.appendChild(pg);
      }
      appendAdBarClose(el);
      return true;
    }

    // 승인된 광고가 없으면 설정한 지역 협찬 문구만 (기존 광고 표시 방식과 동일)
    var sponsorText = adBarSponsorText();
    if (sponsorText) {
      el.appendChild(badge);
      var sponsorUrl = A.sanitizeUrl(state.settings.adSponsorUrl || '');
      if (sponsorUrl) {
        var a = document.createElement('a');
        a.className = 'ad-main ad-link ad-bar-main';
        a.href = sponsorUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = sponsorText;
        el.appendChild(a);
      } else {
        var sp = document.createElement('span');
        sp.className = 'ad-msg';
        sp.textContent = sponsorText;
        el.appendChild(sp);
      }
      appendAdBarClose(el);
      return true;
    }
    return false;
  }

  function showAdBar() {
    var el = $('adBar');
    if (!el || adBar.visible) return;
    if (adBar.urgentPost) return;   // v2.13.0: 긴급 바가 떠 있으면 광고 바는 나중에
    if (!adBarEnabled()) return;
    if (!renderAdBar()) return;
    adBar.mode = 'ad';
    el.classList.remove('is-urgent');
    adBar.visible = true;
    if (adBar.exitTimer) { try { clearTimeout(adBar.exitTimer); } catch (e) {} adBar.exitTimer = null; }
    el.hidden = false;
    el.setAttribute('aria-hidden', 'false');
    try { void el.offsetWidth; } catch (e) {}
    el.classList.add('is-show');
    document.body.classList.add('ad-bar-visible');
    if (adBar.autoTimer) { try { clearTimeout(adBar.autoTimer); } catch (e) {} }
    adBar.autoTimer = setTimeout(function () {
      adBar.autoTimer = null;
      hideAdBar();
    }, adBarShowMs());
  }

  function hideAdBar() {
    var el = $('adBar');
    if (!el || !adBar.visible) return;
    if (adBar.mode === 'urgent') return;   // 긴급 바는 dismissUrgentAlert() 로만 내린다
    adBar.visible = false;
    if (adBar.autoTimer) { try { clearTimeout(adBar.autoTimer); } catch (e) {} adBar.autoTimer = null; }
    el.classList.remove('is-show');
    el.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('ad-bar-visible');
    if (adBar.exitTimer) { try { clearTimeout(adBar.exitTimer); } catch (e) {} }
    adBar.exitTimer = setTimeout(function () {
      adBar.exitTimer = null;
      if (!adBar.visible) el.hidden = true;
    }, AD_BAR_SLIDE_MS);
    scheduleAdBarGap();
  }

  function scheduleAdBarGap() {
    if (adBar.showTimer) return;
    if (!adBarEnabled()) return;
    adBar.showTimer = setTimeout(function () {
      adBar.showTimer = null;
      adBarDue();
    }, adBarGapMs());
  }

  function adBarDue() {
    if (!adBarEnabled()) return;
    if (adBar.visible) { scheduleAdBarGap(); return; }
    if (adBar.urgentPost) { scheduleAdBarGap(); return; }
    if (splashVisible()) { scheduleAdBarGap(); return; }
    if (ttsIsSpeaking() || rearAlertVisible()) { adBar.pending = true; return; }
    if (!adBarHasContent()) { scheduleAdBarGap(); return; }
    showAdBar();
    if (!adBar.visible) scheduleAdBarGap();
  }

  function flushAdBarPending() {
    flushUrgentSpeechPending();
    if (!adBar.pending) return;
    if (!adBarEnabled()) { adBar.pending = false; return; }
    if (adBar.visible) { adBar.pending = false; return; }
    if (adBar.urgentPost) { adBar.pending = false; return; }
    if (splashVisible()) return;
    if (ttsIsSpeaking() || rearAlertVisible()) return;
    adBar.pending = false;
    if (!adBarHasContent()) { scheduleAdBarGap(); return; }
    showAdBar();
  }

  function onTtsFinished() { flushAdBarPending(); }

  function updateAdBarToggleUI() {
    var el = $('toggleAdBar');
    if (!el) return;
    var on = adBarEnabled();
    el.classList.toggle('is-on', on);
    el.setAttribute('aria-checked', on ? 'true' : 'false');
  }

  /* ------------------------------------------------------------------ *
   * 🚨 긴급 단속 알림 (v2.13.0)
   *  - 정보방 글에 urgent=true 가 붙으면 다른 라이더 풀에서 큰 소리로 알린다.
   *  - 하단 바(#adBar)를 광고와 긴급이 같이 쓴다: 긴급이 오면 광고 바는 잠시 내려가고
   *    같은 자리에 빨간 긴급 바가 약 10초(v2.17.10 URGENT_BAR_SHOW_MS = 10000) 올라오고, 큰 소리 TTS·진동·
   *    알림음이 울린다. 확인(또는 바 탭) → 그 글이 있는 정보방 상세로 이동, 10초 뒤 자동으로 내려간다.
   *    화면이 꺼져 있거나 다른 앱을 보는 중에는 내리지 않고, 화면이 다시 보이는 순간부터 10초 보여 준다.
   *  - 화면 오른쪽 아래 빨간 🚨 버튼: 어느 화면에서나 항상 보이고(시작 비밀번호 화면만 숨김),
   *    한 번 누르고 말하면 확인을 거져 바로 긴급 글을 올린다.
   *  - 같은 글은 한 번만 알린다(localStorage). 30분 지나면 자동 만료, 30초에 1번만 올리기(v2.17.22: 2분 → 30초).
   * ------------------------------------------------------------------ */

  var urgent = {
    pendingAfterSplash: false,
    listening: false,
    rec: null,
    gotFinal: false,
    finalBuf: '',
    interim: '',
    draft: '',
    draftInfo: null,
    ownPending: null,
    speechPendingText: '',
    speaking: false,
    speakingSince: 0,           // v2.17.4: 긴급 음성 재생 시작 시각 — 15초 넘으면 고착으로 보고 자동 해제
    rearReplayText: '',
    submitting: false,          // v2.16.4: 올리는 중 중복 탭 방지
    step: '',                   // v2.17.10: 현재 시트 단계(listening·input·confirm) — 쿨다운 안내 표시 판단
    lastOpenAt: 0,              // v2.16.4: 시트를 연 시각 — 여는 탭의 뒤따르는 click 이 곧바로 백드롭을 닫지 않게
    ghostClickUntil: 0,         // v2.16.4: pointerdown 으로 시트를 연 탭이 띈 뒤따르는 click 이 시트 버튼(취소 등)을 누르지 않게 삼킴 (v2.17.25: 🚨 버튼 자신의 click 은 삼키지 않는다)
    openBtn: null,              // v2.17.25: pointerdown 으로 시트를 연 🚨 버튼(#urgentQuickBtn·#splashUrgentBtn) — 이 버튼의 click 에서 마이크를 켠다
    openPending: false,         // v2.17.25: pointerdown 으로 시트를 열고 click(또는 400ms 폴백)을 기다리는 중
    openGestureAt: 0,           // v2.17.25: pointerdown 시각 — 같은 탭의 click 인지 확인
    diag: null,                 // v2.17.25: #urgentQuickDiag 진단 기록 (트리거·onstart·경과·오류·결과건수·원문·재시도)
    confirmListening: false,    // v2.17.19: “올릴까요?” 말로 확인 대답을 듣는 중
    confirmRec: null,           // v2.17.19: 확인 대답용 SpeechRecognition
    confirmToken: 0,            // v2.17.19: 확인 묻기·듣기 취소 가드 (늦게 오는 onDone/onresult/onend 무시)
    confirmRetried: false,      // v2.17.21: 확인 듣기 조기 실패 자동 재시도 1회 가드
    confirmStartedAt: 0,        // v2.17.21: 확인 듣기 시작 시각 — 1.2초 안의 실패를 조기 실패로 판단
    listenRetryCount: 0,        // v2.17.28: 긴급 처음 말하기 자동 재시도 횟수 (최대 URGENT_LISTEN_RETRY_MAX = 2 · 무한 루프 금지 · v2.17.21 의 1회 가드 listenRetried 를 횟수로)
    listenStoppedByTimer: false,// v2.17.28: 침묵·최대 시간 타이머가 직접 멈춘 세션이면 빈 종료여도 자동 재시도하지 않는다
    listenStartedAt: 0,         // v2.17.21: 긴급 처음 말하기 시작 시각 — 이번 시도의 경과를 잰다 (조기 실패·늦은 빈 실패 재시도 창 판단)
    noiseOnly: false,           // v2.17.19: 이번 인식이 내비 안내·주변 소음뿐이었는지
    // v2.17.30: 작은 소리·원거리 발화 보강 — SpeechRecognition 내장 이벤트(audiostart/soundstart/speechstart)로 "들리는지" 실시간 확인
    listenStage: '',            // '' | 'prep' | 'sound' | 'speech' | 'quiet' — #urgentListenStage 실시간 단계
    heardAudio: false,          // 이번 시도 onaudiostart — 마이크 캡처 시작됨
    heardSound: false,          // 이번 시도 onsoundstart — 어떤 소리든 감지됨 (작은 소리 포함)
    heardSpeech: false,         // 이번 시도 onspeechstart — 음성으로 감지됨
    heardSoundAny: false,       // 이번 시트 세션(재시도 포함)에서 소리가 한 번이라도 감지됐나
    heardSpeechAny: false,      // 이번 시트 세션에서 음성이 한 번이라도 감지됐나
    lastSoundAt: 0,             // 마지막 onsoundstart 시각 — 최대 듣기 연장 판단
    lastSpeechAt: 0,            // 마지막 onspeechstart 시각 — 최대 듣기 연장 판단
    smallVoice: false,          // 소리는 들렸는데 글자가 안 잡힌 시도 — "소리는 들렸는데 작았어요" 안내·재시도용
    listenCarry: '',            // 1글자라도 들린 말을 재시도 사이에 미리보기로 유지
    listenFirstAt: 0,           // v2.17.30: 이번에 사용자가 누른 듣기(재시도 포함)의 맨 첫 시작 시각 — 전체 재시도 시간 상한 판단
    // v2.25.5: 🚨 15자쯤에서 끊기는 speechFinal 덩어리를 이어 붙이는 '자동 이어 듣기' 누적 루프
    accumText: '',              // 확정된 앞 덩어리들의 누적 문장 (speechFinal 마다 mergeUrgentTranscript 로 이어 붙임)
    accumChunks: 0,             // 누적한 확정 덩어리 수 (최대 URGENT_ACCUM_MAX_SEGMENTS = 6 · 무한 루프 금지)
    silenceAt: 0,               // v2.25.5: JS 실제 침묵 타이머 만료 예정 시각 — 이어 듣기 재시작 사이에도 유지
    continueToken: 0,           // v2.25.5: 자동 이어 듣기 재시작 예약 무효화 토큰 (취소·닫기·새 듣기 때 +1)
    bluetoothMic: false         // v2.25.6: 🎧 헬멧 블루투스 마이크(SCO)로 듣는 중인지 — 상태 문구·힌트 표시
  };
  var _urgSilenceTimer = null;
  var _urgMaxTimer = null;
  var _urgContinueTimer = null;   // v2.25.5: 자동 이어 듣기 재시작 예약 (220ms)
  var _urgListenContinue = false; // v2.25.5: 다음 startUrgentQuickListen 이 '이어 듣기 재시작'인지 (누적 유지)
  var _urgCooldownTimer = null;   // v2.17.10: 시트가 열려 있는 동안 1초마다 확인 버튼 카운트다운 갱신
  var _urgConfirmAskTimer = null; // v2.17.19: “올릴까요?” 묻기 예약(380ms)
  var _urgConfirmHandoffTimer = null; // v2.17.21: TTS 끝난 뒤 확인 듣기 시작까지 350ms 대기
  var _urgConfirmRetryTimer = null;   // v2.17.21: 확인 듣기 조기 실패 자동 재시도 300ms 예약
  var _urgConfirmMaxTimer = null; // v2.17.19: 확인 대답 최대 듣기(4500ms) 타이머
  var _urgListenRetryTimer = null; // v2.17.28: 긴급 처음 말하기 자동 재시도 예약 (650ms · network 1200ms)
  var _urgListenRestartTimer = null; // v2.17.28: 이전 인식기를 멈춘 뒤 새 인식기 시작까지의 여유(겹침 방지) 예약
  var _urgListenAutoRetry = false; // v2.17.21: 자동 재시도 호출 표시 (listenRetryCount 유지)
  var _urgOpenFallbackTimer = null; // v2.17.25: 🚨 버튼 pointerdown 뒤 click 미도달 대비 400ms 폴백
  // v2.17.25: 🚨 버튼 pointerdown → click 전환 — pointerdown 은 시트만 즉시 열고(0ms) 실제 마이크는 click(공식 user gesture)에서
  var URGENT_OPEN_FALLBACK_MS = 400;
  var URGENT_OPEN_PENDING_STATUS = '🎤 마이크 켜는 중…';
  // v2.17.8: 🚨 긴급 버튼 반응·음성 인식 개선 — 조용해지면 자동 완료 · 최대 듣기 유지
  // v2.25.4: 2026-12-26 14:30 제보 "긴급 버튼 누르고 말을 하면 너무 빨리 끊어져 더 말을 해야 되는데 금방 바로 끊어지네. 조금 시간을 좀 두지. 그래야 할 말을 더 하지."
  //   → 침묵 대기 2초 → 5초 (숨 고르기·동네 이름 떠올리는 시간을 준다) · 1글자만 들렸을 땐 5.5초 · 최대 듣기 25초 → 35초
  var URGENT_SILENCE_MS = 5000;
  // v2.25.5: 자동 이어 듣기 누적 루프 — 한 덩어리(speechFinal) 뒤 220ms 짧은 텀으로 인식기를 다시 켜 이어 듣는다
  var URGENT_CONTINUE_GAP_MS = 220;           // 이어 듣기 재시작까지 짧은 텀
  var URGENT_ACCUM_MAX_SEGMENTS = 6;          // 누적 최대 6덩어리 (무한 루프 금지)
  var URGENT_LISTEN_CONTINUE_STATUS = '🗣️ 이어서 듣는 중… 계속 말씀하시면 더 받아요 (5초 조용하면 자동 완료)';
  // v2.25.6: 🎧 헬멧 블루투스 마이크(SCO)로 듣고 있을 때 상태 문구 — 연결돼 있으면 네이티브가 자동으로 헬멧 마이크로 듣는다(설정 스위치 없음)
  var URGENT_LISTEN_BT_STATUS = '🎧 헬멧 마이크로 듣는 중… 바로 말씀하세요';
  var URGENT_LISTEN_BT_CAPTURE_STATUS = '🎧 헬멧 마이크로 듣는 중… (5초 조용하면 자동 완료)';
  var URGENT_LISTEN_BT_CONTINUE_STATUS = '🎧 헬멧 마이크로 이어서 듣는 중… 계속 말씀하시면 더 받아요 (5초 조용하면 자동 완료)';
  function urgentListenBtStatus(rec, fallback) { return (rec && rec.bluetooth) ? URGENT_LISTEN_BT_STATUS : fallback; }
  function urgentListenBtContinueStatus(bt) { return bt ? URGENT_LISTEN_BT_CONTINUE_STATUS : URGENT_LISTEN_CONTINUE_STATUS; }
  var URGENT_DONE_BTN_LABEL = '✅ 다 말했어요';
  var URGENT_NEED_CONTENT_STATUS = '긴급하게 알릴 내용을 말씀해 주세요';   // v2.25.5: '단속 중'을 강요하지 않는다
  var URGENT_MAX_LISTEN_MS = 25000;
  // v2.17.28: 진단 한 줄에 오류 코드와 함께 쉬운 말을 붙인다 — 예: no-speech(말 못 들음) · network(인터넷 연결)
  var URGENT_ERR_LABELS = {
    'no-speech': '말 못 들음',
    'network': '인터넷 연결',
    'aborted': '중단됨',
    'audio-capture': '마이크 점유',
    'not-allowed': '마이크 권한 거부',
    'service-not-allowed': '음성 인식 차단',
    'language-not-supported': '언어 미지원',
    'ended': '빈 종료',
    'start-failed': '시작 실패'
  };
  // v2.17.21: 긴급 처음 말하기 조기 실패 자동 재시도 — pointerdown 직후 마이크가 씹히는 안드로이드 크롬 대응
  var URGENT_LISTEN_EARLY_FAIL_MS = 3500;  // v2.17.22: 1.5초 → 3.5초 (핸들 거치대처럼 멀리서 첫 음성이 늦게 들어와도 재시도)
  // v2.17.28: "될 때도 있고 안 될 때도" 간헐 실패를 줄이기 위해 재시도를 더 세밀하게
  var URGENT_LISTEN_RETRY_WINDOW_MS = 12000;  // v2.17.28: 조용히 늦게 말을 시작해 생긴 빈 실패(no-speech·빈 onend·aborted)도 이 시간 안이면 자동 재시도
  var URGENT_LISTEN_RETRY_MS = 650;        // v2.17.28: 250 → 650ms — 안드로이드 크롬이 이전 마이크 세션을 놓아 주기까지 여유(500~800ms)
  var URGENT_LISTEN_NETWORK_RETRY_MS = 1200; // v2.17.28: network 일시 통신 끊김은 조금 더 길게 기다렸다가 재시도
  var URGENT_LISTEN_RETRY_MAX = 2;         // v2.17.28: 1회 → 2회 (처음 1 + 자동 재시도 2 = 최대 3번 · 무한 루프 금지)
  var URGENT_LISTEN_RESTART_GAP_MS = 400;  // v2.17.28: 이전 인식기를 멈춘 직후 새 rec.start() 겹침 방지 여유
  // v2.17.30: 작은 소리·원거리 발화 보강 — 마이크 점유 충돌 없이 SpeechRecognition 내장 신호만 쓴다 (getUserMedia 동시 오픈 금지)
  var URGENT_SILENCE_SHORT_MS = 5500;         // v2.25.4: 1글자만 들렸을 때는 말이 이어질 시간을 더 준다 (3.5초 → 5.5초)
  var URGENT_MAX_LISTEN_EXTENDED_MS = 35000;  // v2.25.4: 말이 이어지면 최대 듣기 25초 → 35초까지 연장
  var URGENT_MAX_LISTEN_EXTEND_MS = 5000;     // 연장 단위 5초
  var URGENT_VOICE_ACTIVE_MS = 4000;          // 소리·음성 이벤트가 이 시간 안이면 아직 말하는 중으로 본다
  var URGENT_LISTEN_VOICE_RETRY_MAX = 4;      // 소리·음성은 들렸는데 글자가 안 잡힌 경우 최대 재시도 4회 (처음 1 + 4 = 최대 5번 시도)
  var URGENT_LISTEN_TOTAL_MAX_MS = 45000;     // v2.25.5: 자동 이어 듣기 포함 전체 상한 35초 → 45초
  var URGENT_MAX_ALTERNATIVES = 8;            // 후보 수 상향 (속성 설정이 안 되면 5로 폴백 · 안드로이드 크롬 서버는 5개만 반환)
  var URGENT_MAX_ALTERNATIVES_FALLBACK = 5;
  var URGENT_STAGE_PREP = '🎤 마이크 준비 중…';
  var URGENT_STAGE_SOUND = '👂 소리 들림! 말씀해 주세요';
  var URGENT_STAGE_SPEECH = '🗣️ 말 알아듣는 중… 계속 말씀해 주세요';
  var URGENT_STAGE_QUIET = '🎤 잠시 조용해졌어요 — 계속 말씀하시면 다시 들려요';
  var URGENT_LISTEN_RETRY_SMALL_STATUS = '🎤 다시 듣는 중… 조금만 더 또렷하게 말씀해 주세요';
  var URGENT_LISTEN_SMALL_WAIT_STATUS = '소리는 들렸는데 작았어요 — 조금만 더 또렷하게 말씀해 주세요';
  var URGENT_RETRY_SMALL_STATUS = '소리는 들렸는데 작았어요 — 조금만 더 또렷하게 말씀해 주세요. “다시 말하기”를 눌러 주세요.';
  var URGENT_LISTEN_RETRYING_STATUS = '🎤 마이크를 다시 켜는 중…';
  var URGENT_LISTEN_RETRY_STATUS = '🎤 다시 듣는 중… 다시 한번 말씀해 주세요';   // v2.17.28: 자동 재시도로 듣고 있을 때 — 방금 말을 못 들었음을 알린다
  var URGENT_EMPTY_CONFIRM_STATUS = '먼저 “다시 말하기”를 눌러 다시 말씀해 주세요.';
  // v2.17.19 🎤 “올릴까요?” 말로 확인 — 음성이 끝나면 짧게 듣고 “올려/응/네” → 자동 올리기 · “취소/아니” → 취소 · “다시” → 다시 말하기
  var URGENT_CONFIRM_ASK_DELAY_MS = 380;   // 말하기가 끝나고 확인 시트가 뜬 뒤 잠깐 쉬었다가 묻는다 (TTS·마이크 충돌 방지)
  var URGENT_CONFIRM_HANDOFF_MS = 350;     // v2.17.21: TTS onDone 뒤 마이크를 켜기까지 대기 — 안드로이드 크롬 오디오 포커스 충돌 방지
  var URGENT_CONFIRM_RETRY_MS = 300;       // v2.17.21: 확인 듣기 조기 실패 시 1회 자동 재시도 전 대기
  var URGENT_CONFIRM_EARLY_FAIL_MS = 2000;// v2.17.22: 1.2초 → 2.0초 — 시작 직후 이 시간 안의 오류·빈 onend 는 1회 자동 재시도
  var URGENT_CONFIRM_LISTEN_MS = 6500;     // v2.17.22: 확인 대답 최대 6.5초 (4.5초 → 6.5초 · 먼 거리에서 말 시작이 늦어도)
  var URGENT_CONFIRM_STARTING_STATUS = '🎤 마이크를 켜는 중… “올려 / 올리기 / 확인” 또는 “취소”라고 말씀하세요';
  var URGENT_CONFIRM_LISTEN_STATUS = '🎤 듣고 있어요! “올려 / 올리기 / 확인” 또는 “취소”';
  // v2.17.24: 확인 버튼이 없어졌으므로 확인 단계 안내에서 '확인 버튼' 언급 제거
  var URGENT_CONFIRM_NO_TTS_STATUS = '말로 “올려 / 올리기 / 확인” 또는 “취소”라고 말씀하세요';
  var URGENT_CONFIRM_NO_RESPONSE_STATUS = '말씀이 안 들렸어요. “다시 말하기”를 누르시거나 “올려”라고 다시 말씀해 주세요.';
  var URGENT_CONFIRM_MIC_BLOCKED_STATUS = '🎤 마이크를 쓸 수 없어요. “다시 말하기”를 눌러 다시 말씀해 주세요.';
  var URGENT_CONFIRM_RETRYING_STATUS = '🎤 마이크를 다시 켜는 중…';
  // v2.17.14: 🚨 긴급 버튼 사용 설명서 — '🔊 들어 보기'(#urgentGuideSpeak) 를 누를 때만 speak() 로 읽는 멘트 (자동재생 없음)
  var URGENT_GUIDE_SPEECH = '긴급 버튼 사용 설명서입니다. ' +
    '긴급 버튼은 화면 오른쪽 아래에 있는 빨간색 긴급 버튼이에요. 시작 비밀번호 화면에서는 키패드 칠 아래, 영 왼쪽에 있어요. ' +
    '긴급 버튼을 누르면 긴급하게 알릴 내용을 말씀해 주세요 하고 나오고 마이크가 켜집니다. 온의동 사거리 단속 중처럼 말씀하시면 되고, 말하지 않은 단속 중이라는 말은 절대 붙이지 않아요. 말이 십오 자쯤에서 잠깐 끊겨도 확인 단계로 끝내지 않고 이어서 계속 들으며 앞에 하신 말에 차곡차곡 이어 붙여 미리보기에 보여 드립니다. 다시 말해야 하면 다시 말하기 버튼이나 시트 가운데 동그란 말하기 버튼을 누르면 돼요. ' +
    '진짜 오 초 동안 조용하시거나, 초록색 다 말했어요 버튼을 누르시거나, 사십오 초가 지나면 지금까지 누적한 전체 문장으로 올라가고, 온의동 사거리 단속 중, 올렸습니다 하고 알려 드립니다. 확인 버튼은 없습니다. ' +
    '올리면 같은 지역, 설정의 기본 지역 라이더들의 폰으로 전달됩니다. 예를 들어 기본 지역이 춘천이면 춘천 지역 라이더에게 갑니다. 받는 폰에서는 띵동 소리 뒤에, 말씀하신 내용만 그대로 큰 소리로 읽어 주고, 진동이 울리고, 화면 맨 위에 빨간 긴급 바에 말씀하신 내용만 큼직하게 뜹니다. 받은 알림은 알림함에도 남습니다. ' +
    '앱이 백그라운드에 있어도 띵동 소리와 음성 멘트가 바로 나옵니다. 앱이 꺼져 있을 때는 설정에서 꺼져 있을 때도 긴급 알림 받기를 켜 둔 폰에 폰 상단 알림창으로 옵니다. 알림창을 누르거나 듣기를 누르면 앱이 열리면서 바로 큰 소리로 읽어 줍니다. ' +
    '긴급 알림은 삼십 분이 지나면 자동으로 만료되고, 한 기기에서는 십 초에 한 번만 올릴 수 있습니다. 같은 곳에서 같은 내용은 삼십 초 안에 두 번 올릴 수 없습니다. 제한 시간이 남아 있으면 화면에 남은 시간이 일 초마다 표시됩니다. ' +
    '운전 중에는 누르지 말고 꼭 정차한 뒤에, 실제로 필요한 긴급 소식만, 장소를 넣어서 올려 주세요. 거짓이나 장난으로 올리면 같은 지역 라이더들에게 피해가 갑니다. ' +
    '받으려면 설정에서 꺼져 있을 때도 긴급 알림 받기를 한 번만 켜 두면 됩니다.';
  // v2.17.24: 쿨다운이 0초로 끝난 뒤 상태 문구 복원 (v2.17.26: 직접 입력 칸 제거 — 말로만 다시)
  var URGENT_REST_STATUS = '지금 바로 말씀해 주세요.';
  var URGENT_LISTEN_STATUS = '듣는 중… 바로 말씀하세요';
  var URGENT_RETRY_STATUS = '잘 안 들렸어요 — “다시 말하기”를 눌러 다시 말씀해 주세요.';
  // v2.17.26: 직접 입력 칸 제거 — 음성 인식을 쓸 수 없는 환경 안내 (아래 칸에 적으라는 말 걷어냄)
  var URGENT_NO_STT_STATUS = '이 브라우저에서는 음성 인식을 쓸 수 없어요. 크롬(Chrome) 앱에서 열어 주세요.';
  var URGENT_MIC_START_FAIL_STATUS = '마이크를 시작할 수 없어요. “다시 말하기”를 눌러 다시 말씀해 주세요.';
  // v2.17.8: 좁은 어절 보정 표 — 사용자가 말한 곳을 바꿔치지 않도록 '정확히 이 묶음일 때만' 고친다.
  // (춘천 지명 낱말 보정은 parser.js 의 오인식 표·끝음절 혼동 규칙을 그대로 재사용한다: 석사기→석사동, 온이동→온의동, 후펑동→후평동, 동네면→동내면 …)
  var URGENT_PLACE_PHRASE_FIXES = {
    '석사 사거리': '석사동 사거리',
    '석싸 사거리': '석사동 사거리',
    '석사사거리': '석사동 사거리',
    '석사동사거리': '석사동 사거리',
    '행촌 삼거리': '행촌삼거리',
    '행천 삼거리': '행촌삼거리',
    '남춘천 역': '남춘천역'
  };
  var URGENT_PLACE_PARTICLES = ['에서', '으로', '근처', '부근', '에', '은', '는', '이', '가', '도', '로', '쪽'];
  var lastRearAlertPhrase = '';
  var URGENT_GENERIC_PLACE = { '지금': 1, '여기': 1, '이쪽': 1, '저쪽': 1, '어디': 1, '긴급': 1, '단속': 1, '알림': 1, '공지': 1 };
  // v2.25.5: 장소 단서 — '사거리·동·로·길' 같은 지명 꼬리가 있는 앞부분만 장소로 봅니다.
  //   '빙판길·눈길·도로' 같은 일반 낱말은 장소로 오인하지 않는다 ("오늘 빙판길 다들 조심하세요" → 장소 없음).
  var URGENT_PLACE_CUE_RE = /(사거리|삼거리|오거리|교차로|대로|로|길|동|읍|면|가|역|터널|IC|JC)$/;
  var URGENT_PLACE_CUE_BLOCK = { '빙판길': 1, '눈길': 1, '골목길': 1, '뒷길': 1, '앞길': 1, '큰길': 1, '작은길': 1, '고갯길': 1, '오르막길': 1, '내리막길': 1, '좁은길': 1, '자갈길': 1, '흙길': 1, '공사길': 1, '도로': 1, '번화가': 1 };
  function urgentPlaceCueToken(bare) {
    if (!bare) return false;
    if (URGENT_PLACE_CUE_BLOCK[bare]) return false;
    return URGENT_PLACE_CUE_RE.test(bare);
  }
  function urgentPostHasEnforcement(post) {
    var b = cleanRepeatedPhrase(communitySpeechBody(post));
    return b.indexOf('단속') >= 0;
  }

  function urgentIsActive(post, now) {
    if (!post || post.urgent !== true) return false;
    var t = postTimeMs(post.created_at);
    return ((now || Date.now()) - t) < URGENT_TTL_MS;
  }

  function urgentSoundEnabled() { return state.settings.urgentSound !== false; }

  // v2.19.1 🔔 알림 받기 / 🔕 알림 끄기 — 상단 헤더 원형 🔔 버튼(#inboxBtn)이 "다른 라이더·일반인이 보내는 알림"의 전원 스위치.
  //  켜짐(alertsOn !== false)이 기본. 꺼짐이면 긴급 단속 알림·동네 심부름 알림·새 글 상단 배너/OS 알림·Web Push·네이티브 감시 서비스가 조용해진다.
  //  알림함 기록은 계속 쌓이고, 후면 단속카메라 알림(홈 카드 #rearToggleBtn)은 별도 토글로 독립 동작한다.
  function alertsOn() { return state.settings.alertsOn !== false; }

  /* ------------------------------------------------------------------ *
   * 📍 v2.17.15 지역별 긴급 알림 — 공용 지역 범위 키 (앱 · sw.js · 서버 send-urgent-push/index.ts 와 같은 규칙)
   *  · 특별시·광역시·특별자치시는 항상 짧은 광역 이름으로 통일 (서울 강남구 / 서울특별시 / 서울시 송파구 / 서울 · 강남역 → 서울)
   *  · 그 밖의 시·군은 도 이름과 '시/군' 접미사를 떼고 시·군 이름만 (강원특별자치도 춘천시 / 춘천시 / 춘천 온의동 사거리 → 춘천 · 경기도 수원시 영통구 → 수원)
   *  · 광역/시/군 단서가 전혀 없는 문자열('온의동 사거리', '')은 '' — 추측해서 잘못 차단하지 않는다
   *  · sameUrgentRegion: 둘 다 비어 있지 않을 때만 비교해 같아야 전달. 하나라도 비면 전달(기본 지역 미설정 · 옛 글 · 표기 없음).
   * ------------------------------------------------------------------ */
  var REGION_WIDE = [
    ['서울', ['서울특별시', '서울시', '서울']],
    ['부산', ['부산광역시', '부산시', '부산']],
    ['대구', ['대구광역시', '대구시', '대구']],
    ['인천', ['인천광역시', '인천시', '인천']],
    ['광주', ['광주광역시', '광주시', '광주']],
    ['대전', ['대전광역시', '대전시', '대전']],
    ['울산', ['울산광역시', '울산시', '울산']],
    ['세종', ['세종특별자치시', '세종시', '세종']],
    ['제주', ['제주특별자치도', '제주도', '제주시', '제주']]
  ];
  var REGION_PROVINCES = ['강원특별자치도', '강원도', '강원', '경기도', '경기', '충청북도', '충북', '충청남도', '충남', '전북특별자치도', '전라북도', '전북', '전라남도', '전남', '경상북도', '경북', '경상남도', '경남'];
  var REGION_CITY_NAMES = ('춘천 원주 강릉 동해 태백 속초 삼척 홍천 횡성 영월 평창 정선 철원 화천 양구 인제 고성 양양 ' +
    '수원 고양 용인 성남 부천 화성 안산 남양주 안양 평택 시흥 파주 의정부 김포 광주 하남 오산 이천 안성 구리 포천 의왕 여주 양평 동두천 과천 가평 연천 ' +
    '청주 충주 제천 보은 옥천 영동 증평 진천 괴산 음성 단양 ' +
    '천안 공주 보령 아산 서산 논산 계룡 당진 금산 부여 서천 청양 홍성 예산 태안 ' +
    '전주 군산 익산 정읍 남원 김제 완주 진안 무주 장수 임실 순창 고창 부안 ' +
    '목포 여수 순천 나주 광양 담양 곡성 구례 고흥 보성 화순 장흥 강진 해남 영암 무안 함평 영광 장성 완도 진도 신안 ' +
    '포항 경주 김천 안동 구미 영주 영천 상주 문경 경산 군위 의성 청송 영양 영덕 청도 고령 성주 칠곡 예천 봉화 울진 울릉 ' +
    '창원 진주 통영 사천 김해 밀양 거제 양산 의령 함안 창녕 남해 하동 산청 함양 거창 합천 ' +
    '서귀포').split(' ');
  var REGION_CITIES = (function () {
    var m = {};
    for (var i = 0; i < REGION_CITY_NAMES.length; i++) m[REGION_CITY_NAMES[i]] = true;
    return m;
  })();
  var REGION_DONG_RE = /(동|읍|면|가)$/;

  function regionWideOf(s) {
    var first = String(s || '').split(' ')[0] || '';
    if (!first) return '';
    for (var i = 0; i < REGION_WIDE.length; i++) {
      var aliases = REGION_WIDE[i][1];
      if (first === aliases[2] || first === aliases[0] || first === aliases[1]) return REGION_WIDE[i][0];
      for (var j = 0; j < aliases.length; j++) {
        // 긴 공식 이름(서울특별시 · 부산광역시 · 세종특별자치시 · 제주특별자치도 …)은 붙여 쓴 '서울특별시강남구' 도 인정
        if (aliases[j].length >= 3 && first.indexOf(aliases[j]) === 0) return REGION_WIDE[i][0];
      }
    }
    return '';
  }

  function regionScopeOf(raw) {
    var s = String(raw == null ? '' : raw).replace(/[·•・,，\/|()\[\]]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var wide = regionWideOf(s);
    if (wide) return wide;
    var rest = s;
    for (var i = 0; i < REGION_PROVINCES.length; i++) {
      var pv = REGION_PROVINCES[i];
      if (rest.indexOf(pv) === 0) {
        var tail = rest.slice(pv.length);
        // '경기' 처럼 짧은 도 이름이 다른 단어 앞에 붙은 경우는 건너뛴다 ('경기장' 등)
        if (pv.length >= 2 && (tail === '' || /^\s/.test(tail) || /^[가-힣]+(시|군)/.test(tail))) { rest = tail.replace(/^\s+/, ''); break; }
      }
    }
    if (!rest) return '';
    var tokens = rest.split(' ');
    var first = tokens[0] || '';
    if (first.length >= 2 && (first.charAt(first.length - 1) === '시' || first.charAt(first.length - 1) === '군')) {
      return first.slice(0, -1);
    }
    if (REGION_CITIES[first]) return first;   // '춘천' · '춘천 온의동 사거리'
    // 목록에 없는 시·군 이름이라도 뒤에 동네 이름(…동/읍/면/가)이 오면 시·군으로 본다 ('○○ 온의동')
    if (tokens.length >= 2 && first.length >= 2 && !REGION_DONG_RE.test(first) && REGION_DONG_RE.test(tokens[1]) && tokens[1].length >= 2) return first;
    return '';
  }

  function sameUrgentRegion(postScope, viewerScope) {
    var a = String(postScope == null ? '' : postScope).trim();
    var b = String(viewerScope == null ? '' : viewerScope).trim();
    if (!a || !b) return true;
    return a === b;
  }

  function viewerRegionScope() { return regionScopeOf(state.settings.city); }

  function urgentScopeOf(post) {
    if (!post) return '';
    return regionScopeOf(urgentPlaceOf(post));
  }

  // 올릴 때 region 앞에 내 기본 지역 범위를 붙인다: '온의동 사거리' → '춘천 온의동 사거리' · '강남역' → '서울 강남역' (20자 제한)
  function urgentRegionWithScope(place) {
    var p = A.cleanLine(place, 20);
    var scope = viewerRegionScope();
    if (!scope) return p;
    if (p && (regionScopeOf(p) === scope || p.indexOf(scope) === 0)) return p;
    var out = p ? (scope + ' ' + p) : scope;
    if (out.length > 20) {
      var cut = out.slice(0, 20);
      var sp = cut.lastIndexOf(' ');
      out = (sp > scope.length) ? cut.slice(0, sp) : cut;
    }
    return out.replace(/\s+$/, '');
  }

  // v2.17.4: 긴급 음성 재생이 끝나지 않은 채 urgent.speaking = true 로 고착되어
  // 후면 카메라 '띵동!'·음성을 영구 차단하던 버그 방지.
  //  · 진짜 긴급 음성이 재생 중(ttsIsSpeaking() === true + 시작 후 15초 이내)일 때만 true 를 반환한다.
  //  · 고착(ttsIsSpeaking() === false 또는 15초 초과 또는 시작 시각 없음)이면 urgent.speaking 을 바로 false 로 풀고 false 를 반환.
  var URGENT_SPEAKING_MAX_MS = 15000;
  function urgentSpeechBlocking(now) {
    if (!urgent.speaking) return false;
    var t = Number(now) || Date.now();
    var since = Number(urgent.speakingSince) || 0;
    if (!since || (t - since) > URGENT_SPEAKING_MAX_MS || !ttsIsSpeaking()) {
      urgent.speaking = false;
      urgent.speakingSince = 0;
      return false;
    }
    return true;
  }

  // v2.17.3 🚨 긴급 STT 중복 정리 — 안드로이드 크롬 SpeechRecognition 이 같은 결과를 누적·재전송해도
  //  "스무숲 스무숲 스무숲 스무숲 사거리 스무숲 사거리" → "스무숲 사거리", "후평사거리 후평사거리" → "후평사거리", "부평 부평 부평 사거리" → "부평 사거리"
  function cleanRepeatedPhrase(text) {
    var s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var tokens = s.split(' ');
    // 1) 붙어서 반복된 같은 토큰(예: "후평사거리후평사거리")을 한 번으로
    for (var ti = 0; ti < tokens.length; ti++) {
      var w = tokens[ti];
      if (w.length >= 4 && w.length % 2 === 0) {
        var half = w.slice(0, w.length / 2);
        if (half.length >= 2 && half + half === w) tokens[ti] = half;
      }
    }
    // 2) 바로 이어서 반복되는 1~4어절 묶음을 1번만 남김 (긴 묶음부터 확인)
    var changed = true;
    while (changed) {
      changed = false;
      for (var n = 4; n >= 1 && !changed; n--) {
        for (var i = 0; i + n * 2 <= tokens.length; i++) {
          var same = true;
          for (var j = 0; j < n; j++) {
            if (tokens[i + j] !== tokens[i + n + j]) { same = false; break; }
          }
          if (same) {
            tokens.splice(i + n, n);
            changed = true;
            break;
          }
        }
      }
    }
    return tokens.join(' ').trim();
  }

  // isFinal 세그먼트를 앞쪽 누적 문자열(base)에 합친다 — 같거나 겹치는 결과는 한 번만 남긴다
  function mergeUrgentTranscript(base, incoming) {
    var prev = cleanRepeatedPhrase(base);
    var seg = cleanRepeatedPhrase(incoming);
    if (!seg) return prev;
    if (!prev) return seg;
    if (prev === seg) return prev;
    if (prev.indexOf(seg) === 0) return prev;          // 앞 문자열이 더 길고 새 세그먼트로 시작 → 유지
    if (seg.indexOf(prev) === 0) return seg;           // 새 세그먼트가 앞 문자열을 포함해 더 길다 → 교체(긴 쪽 유지)
    if (prev.slice(-seg.length) === seg) return prev;  // 앞 문자열이 새 세그먼트로 끝난다 → 스킵
    return cleanRepeatedPhrase(prev + ' ' + seg);
  }

  // isFinal 세그먼트 배열·문자열을 한 번에 정리
  function dedupeUrgentTranscript(parts) {
    var arr = Array.isArray(parts) ? parts : String(parts == null ? '' : parts).split(/\s*\|\|\s*/);
    var out = '';
    for (var i = 0; i < arr.length; i++) out = mergeUrgentTranscript(out, arr[i]);
    return out;
  }

  // v2.17.8: 말한 문장의 '단속' 표현을 통일한다 — "속도위반·신호위반·카메라·단속중" → "단속 중"
  // (단속이라는 말이 이미 있으면 그대로 두고 '단속중' 띄어쓰기만 정리. 사용자가 말한 장소는 건드리지 않는다)
  function urgentNormalizeEnforcement(text) {
    var s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!s) return '';
    s = s.replace(/단속\s*중/g, '단속 중');
    if (s.indexOf('단속') < 0) {
      var replaced = s.replace(/(단속\s*카메라|속도\s*위반|과속|신호\s*위반|카메라|단속\s*해(?:\s*요)?)/, '단속 중');
      if (replaced !== s) s = replaced;
    }
    return s.replace(/\s+/g, ' ').trim();
  }

  // v2.17.8: 춘천 지명·단속 표현 오인식 보정 — 정밀 매칭일 때만 고치고, 바뀐 경우에만 changed=true 와 원문(from)을 돌려준다.
  //  "석사 사거리" → "석사동 사거리", "온이동 사거리" → "온의동 사거리", "후펑동 사거리" → "후평동 사거리", "동네면" → "동내면"
  //  "부평 사거리"처럼 표에 없는 말은 그대로 둔다(추측해서 바꾸지 않는다).
  function urgentCorrectPlaceText(text) {
    var orig = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!orig) return { text: '', changed: false, from: '' };
    var s = orig;
    for (var phrase in URGENT_PLACE_PHRASE_FIXES) {
      if (!Object.prototype.hasOwnProperty.call(URGENT_PLACE_PHRASE_FIXES, phrase)) continue;
      var to = URGENT_PLACE_PHRASE_FIXES[phrase];
      if (to !== phrase && s.indexOf(phrase) >= 0) s = s.split(phrase).join(to);
    }
    var tokens = s.split(' ');
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (!tk) continue;
      var fixed = P.correctRegionToken(tk);
      if (fixed === tk) {
        // "온이동에서"처럼 조사가 붙어 있으면 조사를 떼고 낱말만 정밀 보정한 뒤 다시 붙인다
        for (var pi = 0; pi < URGENT_PLACE_PARTICLES.length; pi++) {
          var p = URGENT_PLACE_PARTICLES[pi];
          if (tk.length > p.length + 1 && tk.slice(-p.length) === p) {
            var stem = tk.slice(0, -p.length);
            var fs = P.correctRegionToken(stem);
            if (fs !== stem) { fixed = fs + p; break; }
          }
        }
      }
      if (fixed !== tk) tokens[i] = fixed;
    }
    s = tokens.join(' ').replace(/\s+/g, ' ').trim();
    return { text: s, changed: s !== orig, from: orig };
  }

  // 말한 문장에서 '어디서(장소)'를 뽑아낸다. "온의동 사거리 단속 중" → "온의동 사거리"
  // v2.25.5: 앞부분에서 장소 단서(사거리·동·로·길…)가 붙은 낱말만 장소로 본다 — "퇴계동 사거리 사고 났어요 조심하세요" → "퇴계동 사거리"
  //   "오늘 빙판길 다들 조심하세요"처럼 장소가 없는 일반 긴급 공지는 '' (억지로 문장 전체를 장소로 만들지 않는다)
  function urgentExtractPlace(text) {
    var s = cleanRepeatedPhrase(A.cleanLine(text, COMMUNITY_MAX_BODY));
    if (!s) return '';
    var idx = s.indexOf('단속');
    var head = idx >= 0 ? s.slice(0, idx) : s;
    head = head.replace(/긴급|알림|공지|제보|여기|지금|어디|이쪽|저쪽/g, ' ');
    head = head.replace(/(에서|에|근처|부근|쪽|으로|로)\s*$/, '');
    head = cleanRepeatedPhrase(head.replace(/[\s.,!?~]+$/g, '').replace(/^[\s.,!?~]+/g, '').replace(/\s+/g, ' '));
    if (head.length < 2) return '';
    head = urgentCorrectPlaceText(head).text;   // v2.17.8: 정밀 매칭일 때만 지명 보정
    if (head.length < 2) return '';
    if (URGENT_GENERIC_PLACE[head]) return '';
    var tokens = head.split(' ');
    var out = [];
    for (var i = 0; i < tokens.length && i < 3 && out.length < 3; i++) {
      var bare = tokens[i].replace(/(에서|으로|근처|부근|에|은|는|이|가|도|쪽)$/, '');
      if (!bare) continue;
      if (urgentPlaceCueToken(bare)) {
        out.push(bare);
        if (/사거리|삼거리|오거리|교차로|역|터널|IC|JC$/.test(bare)) break;
        continue;
      }
      // '스무숲 사거리'·'춘천 온의동 사거리'처럼 앞 낱말(고유 이름·시 이름)이 장소 단서 낱말 바로 앞에 오면 함께 묶는다
      if (out.length === 0 && i + 1 < tokens.length) {
        var nextBare = tokens[i + 1].replace(/(에서|으로|근처|부근|에|은|는|이|가|도|쪽)$/, '');
        if (urgentPlaceCueToken(nextBare)) { out.push(bare); continue; }
      }
      break;
    }
    if (!out.length) return '';
    return out.join(' ').slice(0, 20);
  }

  // 말한 문장을 긴급 글 본문·장소·TTS 문구로 다듬는다 (v2.25.5: 말하지 않은 '단속 중'을 절대 붙이지 않는다).
  //  "온의동 사거리 단속 중" → { ok:true, place:'온의동 사거리', body:'온의동 사거리 단속 중', speech:'긴급 단속 알림! 온의동 사거리에서 단속 중입니다. 지금 확인하세요.' }
  //  "퇴계동 사거리 사고 났어요 조심하세요" → { ok:true, place:'퇴계동 사거리', body:'퇴계동 사거리 사고 났어요 조심하세요' } ('단속' 0회)
  //  "오늘 저녁 눈길 빙판 주의하세요" → { ok:true, place:'', body:'오늘 저녁 눈길 빙판 주의하세요' } (행정동 없는 일반 긴급 공지도 통과)
  //  "단속", "긴급", "네", "응", "1" 같은 1~3자·잡음 → { ok:false, needPlace:true }
  function urgentParseSpeech(text) {
    var heard = cleanRepeatedPhrase(A.cleanLine(text, COMMUNITY_MAX_BODY));
    if (!heard) return { ok: false, needPlace: true, place: '', body: '', speech: '' };
    // v2.17.8: '속도위반·신호위반·카메라·단속중' → '단속 중' 으로 통일 (실제 단속 표현 정규화만 유지 · v2.25.5: 필수 꼬리말 ' 단속 중' 자동 추가 삭제)
    var s = urgentNormalizeEnforcement(heard);
    var corr = urgentCorrectPlaceText(s);   // v2.17.8: 정밀 매칭일 때만 지명 보정 ("석사 사거리" → "석사동 사거리")
    s = corr.text;
    // v2.25.5: 말한 내용이 4자 이상이면 행정동·장소가 없어도 정상 통과 — 1~3자·일반 낱말뿐인 잡음만 막는다
    var compact = String(s).replace(/\s+/g, '');
    if (compact.length < 4) return { ok: false, needPlace: true, place: '', body: s, speech: '' };
    var onlyTokens = String(s).split(/\s+/);
    var allGeneric = true;
    for (var gi = 0; gi < onlyTokens.length; gi++) { if (!URGENT_GENERIC_PLACE[onlyTokens[gi]]) { allGeneric = false; break; } }
    if (onlyTokens.length && allGeneric) return { ok: false, needPlace: true, place: '', body: s, speech: '' };
    var place = urgentExtractPlace(s);
    // v2.25.9: speech 도 본문(s)만 그대로 — 자동 앞/뒤 문구 없음
    return { ok: true, needPlace: false, place: place, body: s, speech: urgentAlertSpeech({ body: s, region: place }), corrected: !!corr.changed, heard: corr.changed ? heard : '' };
  }

  function urgentPlaceOf(post) {
    var region = A.cleanLine(cleanRepeatedPhrase(post && post.region), 20);
    if (region) return region;
    var body = cleanRepeatedPhrase(communitySpeechBody(post));
    if (!body) return '';
    return urgentExtractPlace(body);   // v2.25.5: ' 단속 중' 덧붙임 삭제 — 본문 그대로에서 장소 단서만 뽑는다
  }

  // 받는 기기에서 읽어 줄 문구 (v2.25.9)
  //  · 사장님이 불러 준 본문(body)만 그대로 읽는다 — "긴급 알림!"·"긴급 단속 알림!"·"○○에서 단속 중입니다."·"지금 확인하세요." 같은
  //    자동 앞/뒤 문구를 절대 붙이지 않는다 (2026-12-27 사장님: "긴급 알림에 내 멘트만 넣어. 내가 불러 주는 것만.")
  function urgentAlertSpeech(post) {
    return cleanRepeatedPhrase(communitySpeechBody(post));
  }

  function markUrgentRead(id) {
    var key = String(id || '');
    if (!key || state.urgentRead[key]) return;
    state.urgentRead[key] = true;
    saveUrgentRead();
    // v2.18.0: APK — WebView JS 가 읽은 긴급 글은 전경 서비스가 다시 울리지 않게 알려 준다 (이중 울림 방지)
    if (riderNativePlugin()) { try { riderNativeCall('markUrgentSeen', { id: key }); } catch (e) {} }
  }

  // v2.17.7: 같은 글(postId)을 10초 안에 또 읽지 않도록 기억한다 (웹훅 + 앱 직접 호출로 푸시가 두 번 오거나, 폴링과 푸시가 겹칠 때)
  function urgentSpeakRecentlyDone(id, now) {
    var key = String(id || '');
    if (!key || key === 'push') return false;
    var t = Number(now || Date.now());
    return urgentLastSpoken.id === key && (t - urgentLastSpoken.at) < URGENT_PUSH_DEDUPE_MS;
  }

  function markUrgentSpoken(id, now) {
    var key = String(id || '');
    if (!key || key === 'push') return;
    urgentLastSpoken.id = key;
    urgentLastSpoken.at = Number(now || Date.now());
  }

  function urgentLastPostedAt() {
    var v = readJSON(KEYS.urgentCooldown, 0);
    var n = Number(v);
    return (n > 0 && isFinite(n)) ? n : 0;
  }
  function urgentCooldownRemainingMs() {
    var at = urgentLastPostedAt();
    if (!at) return 0;
    var left = URGENT_COOLDOWN_MS - (Date.now() - at);
    return left > 0 ? left : 0;
  }
  function urgentCooldownMessage(ms) {
    // v2.18.1: 10초 쿨다운 — 남은 시간을 초 단위로 안내 (v2.17.10: "긴급 알림은 30초에 1번만 올릴 수 있어요 (약 45초 뒤에 다시)" · v2.17.22: 2분 → 30초 → v2.18.1: 10초)
    var sec = Math.max(1, Math.ceil(ms / 1000));
    return '긴급 알림은 10초에 1번만 올릴 수 있어요 (약 ' + sec + '초 뒤에 다시)';
  }
  // v2.18.1: 같은 지역 + 같은 문구(공백 정리 기준) 는 30초 안에 두 번 올릴 수 없다 — 다른 곳이나 다른 문구는 10초 만에 바로 전송
  function urgentDedupeText(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  }
  function urgentDuplicateRemainingMs(region, body) {
    if (!urgentLastPostedAt()) return 0;   // 이 기기에 기록된 긴급 글이 없으면(처음·초기화) 중복 검사 생략
    var d = readJSON(KEYS.urgentDedupe, null);
    if (!d || typeof d !== 'object') return 0;
    var at = Number(d.at || 0);
    if (!at || !isFinite(at)) return 0;
    var left = URGENT_DUPLICATE_WINDOW_MS - (Date.now() - at);
    if (left <= 0) return 0;
    if (urgentDedupeText(d.region) !== urgentDedupeText(region)) return 0;
    if (urgentDedupeText(d.body) !== urgentDedupeText(body)) return 0;
    return left;
  }
  function urgentDuplicateMessage(ms) {
    var sec = Math.max(1, Math.ceil(ms / 1000));
    return '같은 긴급 알림을 방금 올렸어요. 약 ' + sec + '초 뒤에 다시 올릴 수 있어요';
  }
  // v2.17.10: 확인 버튼 안 실시간 카운트다운 문구 — 60초 이상 "1분 12초" · 60초 미만 "45초 남음"
  function urgentCooldownLabel(ms) {
    var sec = Math.max(1, Math.ceil(ms / 1000));
    if (sec >= 60) {
      var m = Math.floor(sec / 60);
      var s = sec % 60;
      return s > 0 ? (m + '분 ' + s + '초') : (m + '분');
    }
    return sec + '초 남음';
  }
  function recordUrgentPosted(place, body) {
    var now = Date.now();
    writeJSON(KEYS.urgentCooldown, now);
    // v2.18.1: 같은 지역 + 같은 문구 30초 중복 방지용 마지막 긴급 글 기록 (높·냥이 없으면 기존처럼 시각만 기록)
    if (place !== undefined || body !== undefined) {
      writeJSON(KEYS.urgentDedupe, { region: urgentDedupeText(place), body: urgentDedupeText(body), at: now });
    }
  }

  function isOwnUrgentPending(p) {
    var so = urgent.ownPending;
    if (!so) return false;
    if (Date.now() - so.at > 120000) { urgent.ownPending = null; return false; }
    return String((p && p.body) || '') === so.body && postNickname(p) === so.nickname;
  }

  /* ── v2.25.13 🔇 보낸 폰 자기 긴급 알림 재울림 차단 ──
   *  · 긴급 글을 올리면 INSERT 응답 row id 를 '내가 방금 올린 긴급 글'로 기억한다 (localStorage urgentOwn · 10분 · 최신 10건).
   *  · 인앱(maybeAlertUrgentPost) · 웹푸시(handleUrgentPushPayload) · 서비스워커(sw.js SET_OWN_URGENT + IndexedDB) ·
   *    네이티브 감시 서비스(RiderNative.markOwnUrgentPost → RiderMonitorService.pollUrgentOnce)가 모두 그 id 를 건너뛰고
   *    조용히 seen(읽음)만 기록한다 — 알림·소리·진동·오버레이 0. 다른 폰의 글은 그대로 알린다. */
  function loadOwnUrgentIds() {
    var arr = readJSON(KEYS.urgentOwn, []);
    var now = Date.now();
    var out = [];
    if (!Array.isArray(arr)) return out;
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (!it) continue;
      if (typeof it === 'string') it = { id: it, at: now };
      var id = String(it.id || '').trim();
      var at = Number(it.at || 0) || now;
      if (!id) continue;
      if (now - at > URGENT_OWN_TTL_MS) continue;
      out.push({ id: id, at: at });
    }
    return out.slice(-URGENT_OWN_MAX);
  }
  function saveOwnUrgentIds(list) {
    try { writeJSON(KEYS.urgentOwn, (list || []).slice(-URGENT_OWN_MAX)); } catch (e) {}
  }
  function isOwnUrgentId(id, now) {
    var key = String(id || '').trim();
    if (!key || key === 'push') return false;
    var t = Number(now || Date.now());
    var list = loadOwnUrgentIds();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === key) return (t - list[i].at) <= URGENT_OWN_TTL_MS;
    }
    return false;
  }
  // 웹푸시 payload 에 postId 가 없을 때(post.id === 'push')도 본문으로 내 긴급 글인지 확인한다
  function isOwnUrgentPayload(post) {
    var pid = String((post && post.id) || '');
    if (pid && pid !== 'push' && isOwnUrgentId(pid)) return true;
    var so = urgent.ownPending;
    if (!so) return false;
    if (Date.now() - so.at > 120000) { urgent.ownPending = null; return false; }
    return String((post && post.body) || '') === String(so.body || '');
  }
  // 서비스워커(sw.js)와 같은 IndexedDB(rider_voice_sw_kv_v1/kv 'ownUrgentIds')에 적어 둔다 — push 핸들러가 읽는다
  function writeSwOwnUrgentIds(ids) {
    try {
      if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') return;
      var req = indexedDB.open(SW_KV_DB, 1);
      req.onupgradeneeded = function () { try { var db = req.result; if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv'); } catch (e) {} };
      req.onerror = function () {};
      req.onsuccess = function () {
        try {
          var db = req.result;
          if (!db.objectStoreNames.contains('kv')) { try { db.close(); } catch (e) {} return; }
          var tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(ids || [], 'ownUrgentIds');
          tx.oncomplete = function () { try { db.close(); } catch (e) {} };
          tx.onerror = function () { try { db.close(); } catch (e) {} };
        } catch (e) { try { req.result.close(); } catch (e2) {} }
      };
    } catch (e) {}
  }
  function notifySwOwnUrgent(list) {
    try {
      var ids = (list || loadOwnUrgentIds()).map(function (it) { return String(it.id || ''); });
      writeSwOwnUrgentIds(ids);
      if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;
      var send = function (reg) {
        try { if (reg && reg.active && typeof reg.active.postMessage === 'function') reg.active.postMessage({ type: 'SET_OWN_URGENT', ids: ids }); } catch (e) {}
      };
      if (navigator.serviceWorker.ready && typeof navigator.serviceWorker.ready.then === 'function') {
        navigator.serviceWorker.ready.then(function (reg) { send(reg); }, function () {});
      }
    } catch (e) {}
  }
  function rememberOwnUrgentId(id) {
    var key = String(id || '').trim();
    if (!key || key === 'push') return false;
    var list = loadOwnUrgentIds();
    var out = [];
    for (var i = 0; i < list.length; i++) { if (list[i].id !== key) out.push(list[i]); }
    out.push({ id: key, at: Date.now() });
    saveOwnUrgentIds(out);
    // APK: 전경 서비스(RiderMonitorService.pollUrgentOnce)도 자기 글 id 를 건너뛴다
    if (riderNativePlugin()) { try { riderNativeCall('markOwnUrgentPost', { id: key }); } catch (e) {} }
    // Web Push 서비스워커(sw.js)도 push 핸들러에서 그 글을 건너뛴다
    notifySwOwnUrgent(out);
    return true;
  }

  function cloudCommunityErrorMessage(res) {
    try {
      var j = res && res.json;
      if (!j) return '';
      return String(j.message || j.error_description || j.hint || j.details || j.error || '');
    } catch (e) { return ''; }
  }
  // 서버에 urgent 컬럼이 아직 없을 때(PostgREST 400 · "Could not find the 'urgent' column...") → true
  function isMissingUrgentColumn(res) {
    return /urgent/i.test(cloudCommunityErrorMessage(res));
  }
  function isServerUrgentRateLimited(res) {
    var msg = cloudCommunityErrorMessage(res);
    // v2.17.22: 서버 문구가 30초든 구버전 2분·10분이든 같은 안내 문구면 제한으로 인식
    // v2.18.1: 서버 10초 쿨다운 + 같은 내용 30초 중복 방지 예외('같은 내용의 긴급 알림은 30초 안에 다시 올릴 수 없어요')도 제한으로 인식
    return /1번만 올릴 수 있어요/.test(msg) || /urgent_rate/i.test(msg) ||
      /같은 내용의 긴급 알림|30초 안에 다시 올릴 수 없어요/.test(msg);
  }

  // 하단 빨간 긴급 바 그리기 (광고 바 #adBar 를 같은 자리에서 모드만 바꿔 쓴다)
  function urgentWhoWhen(post) {
    var diff = Date.now() - postTimeMs(post && post.created_at);
    if (diff < 60000) return '방금';
    return Math.max(1, Math.floor(diff / 60000)) + '분 전';
  }

  function renderUrgentBar(post) {
    var el = $('adBar');
    if (!el) return false;
    el.textContent = '';
    var badge = document.createElement('span');
    badge.className = 'urgent-bar-badge';
    badge.textContent = '긴급 알림';   // v2.25.12: 사장님 "그냥 긴급 알림, 이렇게만 넣으라고" (🚨 긴급 → 긴급 알림)
    el.appendChild(badge);

    var main = document.createElement('button');
    main.type = 'button';
    main.className = 'urgent-bar-main';
    // v2.25.9: 사장님 멘트(본문)만 표시 — '춘천' 같은 지역(장소) 강조 줄을 붙이지 않는다
    var mainBody = cleanRepeatedPhrase(post.body || '') || post.body || '';
    main.setAttribute('aria-label', mainBody + '. 눌러서 정보방에서 보기');
    // v2.17.31: 확인·×·본문 탭이 뒤 비밀번호 키패드(0 등)로 새지 않게 preventDefault + stopPropagation + 키패드 가드
    main.addEventListener('click', function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (ev && ev.stopPropagation) ev.stopPropagation();
      armSplashKeypadGuard();
      confirmUrgentAlert(post);
    });
    var body = document.createElement('span');
    body.className = 'urgent-bar-body';
    body.textContent = mainBody;
    main.appendChild(body);
    var who = document.createElement('span');
    who.className = 'urgent-bar-who';
    who.textContent = postNickname(post) + '님이 ' + urgentWhoWhen(post) + ' 올림';
    main.appendChild(who);
    el.appendChild(main);

    var ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'urgent-bar-confirm';
    ok.textContent = '확인';
    ok.addEventListener('click', function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (ev && ev.stopPropagation) ev.stopPropagation();
      armSplashKeypadGuard();
      confirmUrgentAlert(post);
    });
    el.appendChild(ok);

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'ad-bar-close urgent-bar-close';
    close.setAttribute('aria-label', '긴급 알림 닫기');
    close.textContent = '×';
    close.addEventListener('click', function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (ev && ev.stopPropagation) ev.stopPropagation();
      armSplashKeypadGuard();
      dismissUrgentAlert();
    });
    el.appendChild(close);
    // v2.17.31: 바 영역 터치가 뒤 키패드로 내려가지 않게 버블 차단(바가 보일 때만 pointer-events: auto)
    el.onpointerdown = function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); };
    return true;
  }

  function showUrgentBar(post) {
    var el = $('adBar');
    inboxRecordPost(post);   // v2.16.5: 받은 긴급 알림을 🔔 알림함에 자동 기록 (postId 중복 방지 · 푸시 딥링크도 여기로)
    if (!el) return;
    if (adBar.visible && adBar.mode !== 'urgent') hideAdBar();   // 광고 바는 잠시 내리고 같은 자리에
    if (adBar.showTimer) { try { clearTimeout(adBar.showTimer); } catch (e) {} adBar.showTimer = null; }
    if (adBar.autoTimer) { try { clearTimeout(adBar.autoTimer); } catch (e) {} adBar.autoTimer = null; }
    if (adBar.exitTimer) { try { clearTimeout(adBar.exitTimer); } catch (e) {} adBar.exitTimer = null; }
    if (adBar.urgentTimer) { try { clearTimeout(adBar.urgentTimer); } catch (e) {} adBar.urgentTimer = null; }
    if (push.dismissTimer) { try { clearTimeout(push.dismissTimer); } catch (e) {} push.dismissTimer = null; }   // v2.17.10: 앞선 푸시의 10초 닫힘 예약이 새 긴급 바를 일찍 내리지 않게
    adBar.mode = 'urgent';
    adBar.urgentPost = post;
    adBar.visible = true;
    adBar.pending = false;
    renderUrgentBar(post);
    el.hidden = false;
    el.setAttribute('aria-hidden', 'false');
    el.classList.add('is-urgent');
    el.classList.toggle('is-over-splash', splashVisible());   // v2.15.0: 잠금 화면 위에서도 보이게
    try { void el.offsetWidth; } catch (e) {}
    el.classList.add('is-show');
    document.body.classList.add('ad-bar-visible');
    document.body.classList.add('urgent-bar-visible');   // v2.16.4: 긴급 바 실제 높이만큼 🚨 버튼을 위로(겹침 0)
    scheduleUrgentBarAutoDismiss(URGENT_BAR_SHOW_MS);
  }

  // v2.17.10: 긴급 바 자동 닫힘 예약 — 화면이 꺼져 있거나 다른 앱을 보는 중(document.hidden)이면 내리지 않고 기다린다.
  //  다른 폰에서 "신호음만 듣고 화면을 봤는데 글자가 없다"는 제보: 백그라운드에서 타이머가 다 돌아 바가 사라진 뒤
  //  화면을 켜는 경우를 막는다. 화면이 다시 보이면 visibilitychange → resumeUrgentBarOnVisible 이 그때부터 10초 다시 잡는다.
  function scheduleUrgentBarAutoDismiss(ms) {
    if (adBar.urgentTimer) { try { clearTimeout(adBar.urgentTimer); } catch (e) {} adBar.urgentTimer = null; }
    adBar.urgentTimer = setTimeout(function () {
      adBar.urgentTimer = null;
      var hiddenNow = false;
      try { hiddenNow = !!document.hidden; } catch (e) {}
      if (hiddenNow && adBar.urgentPost) return;   // 아직 화면을 안 봤다 — 화면이 보일 때 다시 10초 타이머
      // v2.25.0: 자동 닫힘은 화면 안의 빨간 긴급 바만 내린다 — OS 상단 알림창은 사용자가 직접 확인·×·알림 탭을 누를 때까지 지우지 않는다
      dismissUrgentAlert({ auto: true, keepOsNotification: true });
    }, ms);
  }

  function resumeUrgentBarOnVisible() {
    if (!adBar.urgentPost || adBar.mode !== 'urgent' || !adBar.visible) return false;
    // v2.25.0: 화면이 보일 때부터 10초를 꽉 채운다 — 화면이 안 보이던 동안 숨겨졌던 바도 다시 보이게 보장
    var el = $('adBar');
    if (el) {
      if (el.hidden) el.hidden = false;
      el.setAttribute('aria-hidden', 'false');
      el.classList.add('is-urgent', 'is-show');
      el.classList.toggle('is-over-splash', splashVisible());
      document.body.classList.add('ad-bar-visible');
      document.body.classList.add('urgent-bar-visible');
    }
    if (push.dismissTimer) { try { clearTimeout(push.dismissTimer); } catch (e) {} push.dismissTimer = null; }
    scheduleUrgentBarAutoDismiss(URGENT_BAR_SHOW_MS);
    return true;
  }

  // opts.keepOsNotification === true (v2.25.0): 화면 안의 빨간 긴급 바만 내리고 OS 상단 알림창(showNotification)은 남긴다.
  //   자동 닫힘 타이머는 이 옵션으로 부르고, 사용자가 직접 확인·×를 누른 경우에만 OS 알림창을 닫는다.
  function dismissUrgentAlert(opts) {
    var el = $('adBar');
    if (!el) return;
    if (adBar.urgentTimer) { try { clearTimeout(adBar.urgentTimer); } catch (e) {} adBar.urgentTimer = null; }
    if (push.dismissTimer) { try { clearTimeout(push.dismissTimer); } catch (e) {} push.dismissTimer = null; }
    if (!adBar.urgentPost && adBar.mode !== 'urgent') return;
    armSplashKeypadGuard();   // v2.17.31: 바가 닫힌 직후 터치가 뒤 비밀번호 키패드(0 등)로 새지 않게 450ms 가드
    if (adBar.autoTimer) { try { clearTimeout(adBar.autoTimer); } catch (e) {} adBar.autoTimer = null; }
    adBar.urgentPost = null;
    adBar.mode = 'ad';
    adBar.visible = false;
    var wasOverSplash = !!(el.classList && el.classList.contains('is-over-splash'));   // v2.17.31: 잠금 화면 위 바는 위로 미끄러져 나가는 동안 is-over-splash 유지
    el.classList.remove('is-show');
    if (!wasOverSplash) el.classList.remove('is-over-splash');
    el.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('ad-bar-visible');
    document.body.classList.remove('urgent-bar-visible');
    if (adBar.exitTimer) { try { clearTimeout(adBar.exitTimer); } catch (e) {} }
    adBar.exitTimer = setTimeout(function () {
      adBar.exitTimer = null;
      if (!adBar.visible) { el.hidden = true; el.classList.remove('is-urgent', 'is-over-splash'); }
    }, AD_BAR_SLIDE_MS);
    // v2.25.0: 잠금 화면 위에서 미리 뜨면서 앞서 생긴 광고 바 간격 타이머가 남아 있을 수 있다 — 긴급 바가 내려간 뒤부터 새 간격을 센다
    if (adBar.showTimer) { try { clearTimeout(adBar.showTimer); } catch (e) {} adBar.showTimer = null; }
    scheduleAdBarGap();   // 원래의 광고 바 회전으로 돌아간다
    // v2.25.0: 자동 닫힘(opts.keepOsNotification)이면 OS 상단 알림창을 남긴다 — 사용자가 직접 확인·×·알림 탭을 누를 때만 닫는다
    if (!(opts && opts.keepOsNotification)) closeUrgentNotifications();
    maybeAlertUrgentPost();
  }

  function confirmUrgentAlert(post) {
    var id = String((post && post.id) || '');
    dismissUrgentAlert();
    revealCommunityPost(post, id);
  }

  function revealCommunityPost(post, id) {
    id = String(id || (post && post.id) || '');
    switchTab('community');
    if (post && post.category && state.communityFilter !== COMMUNITY_FEED_ALL && state.communityFilter !== post.category) {
      state.communityFilter = COMMUNITY_FEED_ALL;
    }
    if (id && id !== '__own__') state.communityOpenComments[id] = true;
    renderCommunity();
    var scrollToCard = function () {
      var cards = document.querySelectorAll('#communityList .community-card');
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].getAttribute('data-id') === id) {
          cards[i].classList.add('is-urgent-focus');
          try { cards[i].scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
          return true;
        }
      }
      return false;
    };
    if (!scrollToCard()) setTimeout(scrollToCard, 400);
  }

  // 새로 올라온(아직 안 읽은) 긴급 글을 찾아 큰 소리로 알린다.
  // v2.25.0: PIN 잠금 화면(#splash) 위에서도 막지 않는다 — 예전 `if (splashVisible()) return;` 때문에
  //          잠금 화면이 떠 있는 동안 새 긴급 글이 와도 빨간 긴급 바조차 띄우지 않았다.
  //          showUrgentBar() 는 .is-over-splash 로 잠금 화면 위에 바로 뜨고, markUrgentRead 로 잠금 해제 후 중복 울림도 없다.
  function maybeAlertUrgentPost() {
    if (adBar.urgentPost) return;
    // v2.25.12: APK 에서 앱이 뒤로 가기·홈·화면 꺼짐으로 백그라운드면(push.nativeForeground === false) WebView JS 는 긴급 알림을 내지 않는다.
    //  · 배경 WebView 가 먼저 새 긴급 글을 보고 markUrgentRead → markUrgentSeen 으로 서비스 알림을 가로채는 경합을 막는다
    //  · 이때는 전경 서비스(RiderMonitorService.pollUrgentOnce)가 알림·소리·진동·맨 위 상단 팝업을 직접 낸다 (앱을 다시 열면 이 플래그가 true 로 돌아와 정상 동작)
    if (riderNativePlugin() && push.nativeForeground === false) return;
    var vis = visibleCommunityPosts();
    var now = Date.now();
    var best = null;
    for (var i = 0; i < vis.length; i++) {
      var p = vis[i];
      if (!urgentIsActive(p, now)) continue;
      if (!sameUrgentRegion(urgentScopeOf(p), viewerRegionScope())) continue;   // v2.17.15: 다른 지역 긴급 글은 알리지 않는다
      var id = String(p.id || '');
      if (!id) continue;
      if (state.urgentRead[id]) continue;
      if (isOwnUrgentId(id)) { markUrgentRead(id); continue; }   // v2.25.13: 내가 올린 긴급 글 id — 보낸 폰에서 다시 울리지 않는다
      if (isOwnUrgentPending(p)) { markUrgentRead(id); urgent.ownPending = null; continue; }
      if (!best || postTimeMs(p.created_at) > postTimeMs(best.created_at)) best = p;
    }
    if (!best) return;
    showUrgentAlert(best);
  }

  function showUrgentAlert(post) {
    if (!post) return;
    var id = String(post.id || '');
    markUrgentRead(id);        // 같은 글은 한 번만 — 앱을 다시 열어도 다시 안 알린다
    urgent.pendingAfterSplash = false;
    if (!alertsOn()) { inboxRecordPost(post); return; }   // v2.19.1: 🔕 알림 끄기 — 알림함 기록만 (띵동·진동·음성·빨간 긴급 바 없음)
    showUrgentBar(post);
    if (!urgentSoundEnabled()) return;   // 끄면 빨간 긴급 바만 뜨고 소리·진동은 안 낸다
    try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) {}
    markUrgentSpoken(id);   // v2.17.7: 이 글은 방금 읽음 — 같은 글 푸시가 곧바로 와도 두 번 읽지 않는다
    push.bannerPost = post;   // v2.25.9: 사용자가 #urgentPushBanner(🔊 듣기)를 직접 누르면 이 글을 다시 재생할 수 있게
    // v2.25.9: PIN 잠금 화면(#splash) 위에서는 네이티브 감시 서비스(RiderMonitorService)가 TTS 로 직접 읽는다 —
    //          WebView 는 빨간 긴급 바 + 알림함 기록 + markUrgentSpoken 만 하고 중복 speak()/playUrgentBeep() 를 생략한다.
    //          (사용자가 #urgentPushBanner 를 직접 눌렀을 때는 onUrgentPushBannerSpeak → speakUrgentPushAlert 가 그대로 재생한다)
    if (nativeServiceSpeaksUrgent()) return;
    // v2.25.0: 잠금 화면 위에서도 띵동! → 음성 낭독을 그대로 시도한다. 자동재생이 막혀 1.2초 안에 말이 시작되지 않으면
    //          큰 🔊 듣기 배너(#urgentPushBanner)로 안내해 한 번 누르면 읽어 준다 (잠금 화면 위에서만 · 평소 화면은 기존 그대로).
    var overSplash = splashVisible();
    announceUrgentAlertSpeech(post, function (p) {
      if (push.startTimer) { try { clearTimeout(push.startTimer); } catch (e) {} push.startTimer = null; }
      var started = false;
      var okSpeak = startUrgentSpeech(p, function () {
        started = true;
        if (push.startTimer) { try { clearTimeout(push.startTimer); } catch (e) {} push.startTimer = null; }
      });
      if (!okSpeak) { if (overSplash) showUrgentPushBanner(p); return; }
      if (!overSplash) return;
      push.startTimer = setTimeout(function () {
        push.startTimer = null;
        if (started) return;
        if (urgent.speechPendingText) return;   // 다른 안내 뒤 순서를 기다리는 중
        showUrgentPushBanner(p);
      }, PUSH_SPEECH_START_TIMEOUT_MS);
    });
  }

  // v2.25.9: PIN 잠금 화면(#splash) + 앱 안(APK) + 배달 중 감시 켜짐 → 서비스(RiderMonitorService.pollUrgentOnce)가 TTS 로 직접 읽는다.
  //  같은 순간 WebView JS 가 또 읽으면 이중 낭독이 되므로 showUrgentAlert 는 소리 없이 빨간 긴급 바만 띄운다.
  function nativeServiceSpeaksUrgent() {
    return !!(riderNativePlugin() && push.nativeOn && splashVisible());
  }

  // v2.17.3 🔔 긴급 알림도 '띵동!' 예고음 → 0.45초 뒤 최대 음량(1.0) 음성 순서로 통일.
  //  · Web Audio 가 없거나 막혀 있으면 곧바로 음성을 시작해 음성 안내가 절대 막히지 않는다.
  //  · 앱 열린 알림(showUrgentAlert)·시험 버튼(testUrgentSound)·푸시(handleUrgentPushPayload)가 모두 이 함수를 쓴다.
  var URGENT_DING_SPEECH_DELAY_MS = 450;
  var urgentDingTimer = null;
  var urgentDingSeq = 0;

  function cancelUrgentDingSpeech() {
    urgentDingSeq++;
    if (urgentDingTimer) { try { clearTimeout(urgentDingTimer); } catch (e) {} urgentDingTimer = null; }
  }

  function announceUrgentAlertSpeech(post, speakFn) {
    cancelUrgentDingSpeech();
    var seq = urgentDingSeq;
    var speakNow = function () {
      if (seq !== urgentDingSeq) return;
      if (!post) return;
      if (typeof speakFn === 'function') speakFn(post);
    };
    if (!playUrgentBeep()) { speakNow(); return; }   // Web Audio 없음·막힘 → 음성 안내가 막히지 않게 즉시
    urgentDingTimer = setTimeout(function () {
      urgentDingTimer = null;
      speakNow();
    }, URGENT_DING_SPEECH_DELAY_MS);
  }

  // v2.17.3: 예고음은 후면 카메라와 같은 공용 '띵동!' — playDingDongSound (C6 1046Hz → G5 784Hz · sine+triangle · gain 1.0 · DynamicsCompressor · 공용 AudioContext 재사용)
  function playUrgentBeep() { return playDingDongSound(); }

  // 지금 읽는 음성 안내(TTS)가 있으면 끝난 뒤에 긴급을 읽는다.
  // 후면 단속카메라 알림 중이면 긴급이 우선: 카메라 안내를 끊고 긴급을 먼저 읽은 뒤 카메라 안내를 다시 읽는다.
  // v2.25.0: onStart(선택) — 실제로 말이 시작된 순간을 호출부에 알려 준다 (자동재생 차단 판정용).
  function startUrgentSpeech(post, onStart) {
    var text = urgentAlertSpeech(post);
    if (!text || !ttsSupported) return false;
    urgent.speechPendingText = '';
    var startCb = function () { if (typeof onStart === 'function') { try { onStart(); } catch (e0) {} } };
    if (rearAlertVisible() && lastRearAlertPhrase) {
      cancelRearAlertSpeech();   // v2.16.7: '띵동!' 뒤 대기 중이던 카메라 안내는 긴급이 끝난 뒤에 다시 읽는다
      urgent.rearReplayText = lastRearAlertPhrase;
      urgent.speaking = true;
      urgent.speakingSince = Date.now();
      var okRear = speak(text, { force: true, urgent: true, onStart: startCb, onDone: urgentAfterSpeechDone });
      if (!okRear) { urgent.speaking = false; urgent.speakingSince = 0; }   // v2.17.4: 실패 시 고착 방지
      return okRear;
    }
    urgent.rearReplayText = '';
    if (ttsIsSpeaking()) {
      urgent.speechPendingText = text;
      return true;
    }
    urgent.speaking = true;
    urgent.speakingSince = Date.now();
    var ok = speak(text, { force: true, urgent: true, onStart: startCb, onDone: urgentAfterSpeechDone });
    if (!ok) { urgent.speaking = false; urgent.speakingSince = 0; }   // v2.17.4: speak() 실패 시 즉시 해제
    return ok;
  }

  function flushUrgentSpeechPending() {
    if (!urgent.speechPendingText) return;
    if (ttsIsSpeaking()) return;
    var text = urgent.speechPendingText;
    urgent.speechPendingText = '';
    urgent.rearReplayText = (rearAlertVisible() && lastRearAlertPhrase) ? lastRearAlertPhrase : '';
    urgent.speaking = true;
    urgent.speakingSince = Date.now();
    var okPending = speak(text, { force: true, urgent: true, onDone: urgentAfterSpeechDone });
    if (!okPending) { urgent.speaking = false; urgent.speakingSince = 0; }   // v2.17.4: 실패 시 고착 방지
  }

  function urgentAfterSpeechDone() {
    urgent.speaking = false;
    urgent.speakingSince = 0;
    if (urgent.speechPendingText) { flushUrgentSpeechPending(); return; }
    var replay = urgent.rearReplayText;
    urgent.rearReplayText = '';
    if (replay && rearAlertVisible()) speakRearPhrase(replay);   // v2.17.26: 재생도 같은 문구·속도 0.9배·최대 음량(1.0)
  }

  /* ------------------------------------------------------------------ *
   * 🔔 알림함 (v2.16.5)
   *  - 사장님 요청: "알림 받는 것도 어디 있었으면 좋겠어? … 나중에 삭제도 시키고 볼 수도 있고."
   *                + "거기에 뭐, 공지사항 올릴 수도 있잖아."
   *  - 받은 알림을 긴급(빨간 배지) · 공지(파란 배지)로 나눠 모아 두고, 다시 듣기 · 개별 삭제 · 🗑️ 전체 삭제(v2.17.12 한 번에 바로).
   *  - 저장: localStorage rider_voice_alert_inbox_v1 · 최대 100건 · 최신순 · 백업/복원 JSON에 포함.
   *  - 수집: ① showUrgentBar(앱 실행 중 새 긴급 · 푸시 딥링크 ?urgent_speak= / URGENT_SPEAK) → 자동 기록(postId 중복 방지)
   *          ② 정보방(loadCommunity)에서 불러온 긴급 글(urgent: true) · 공지 글(category '공지' 또는 본문이 [공지]로 시작) 동기화
   *            — 사용자가 지운 글(deletedIds)은 다시 살아나지 않는다.
   *  - 미읽음 개수 배지(헤더 🔔 · 채팅방 🔔) · 열면 읽음 처리 · 필터 전체/긴급/공지.
   * ------------------------------------------------------------------ */

  var inbox = { filter: 'all' };

  // 글 종류: urgent(긴급) | notice(공지) | '' 그 외
  function inboxKindOfPost(post) {
    if (!post) return '';
    if (post.urgent === true) return 'urgent';
    if (String(post.category || '').trim() === '공지') return 'notice';
    var body = String(post.body || '').replace(/^\s+/, '');
    if (body.indexOf('[공지]') === 0) return 'notice';
    return '';
  }

  function inboxHash(s) {
    var h = 5381;
    s = String(s || '');
    for (var i = 0; i < s.length; i++) h = ((h * 33) + s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  function inboxNormalizeItem(it) {
    if (!it || typeof it !== 'object') return null;
    var kind = (it.kind === 'notice' || it.category === '공지') ? 'notice' : ((it.kind === 'urgent' || it.urgent === true) ? 'urgent' : '');
    if (!kind) return null;
    var body = A.cleanLine(it.body, COMMUNITY_MAX_BODY);
    if (!body) return null;
    var postId = String(it.postId || '').trim();
    var id = String(it.id || postId || '').trim();
    if (!id) return null;
    var createdAt = String(it.createdAt || it.created_at || '');
    if (!createdAt || isNaN(Date.parse(createdAt))) createdAt = new Date().toISOString();
    return {
      id: id,
      postId: postId,
      kind: kind,
      region: A.cleanLine(it.region, 20),
      body: body,
      nickname: A.cleanLine(it.nickname, COMMUNITY_MAX_NICK) || '라이더',
      createdAt: createdAt,
      addedAt: Number(it.addedAt) > 0 ? Number(it.addedAt) : postTimeMs(createdAt),
      read: !!it.read
    };
  }

  function inboxDeletedIds() {
    var out = [];
    for (var k in state.inboxDeleted) {
      if (Object.prototype.hasOwnProperty.call(state.inboxDeleted, k) && state.inboxDeleted[k]) out.push(k);
    }
    return out;
  }

  function inboxTrimDeleted() {
    var ids = inboxDeletedIds();
    if (ids.length <= INBOX_DELETED_MAX) return;
    state.inboxDeleted = {};
    for (var i = ids.length - INBOX_DELETED_MAX; i < ids.length; i++) state.inboxDeleted[ids[i]] = true;
  }

  function saveInbox() {
    return writeJSON(KEYS.alertInbox, { v: 1, items: state.inboxItems.slice(0, INBOX_MAX), deletedIds: inboxDeletedIds().slice(-INBOX_DELETED_MAX) });
  }

  function inboxSort() {
    state.inboxItems.sort(function (a, b) { return postTimeMs(b.createdAt) - postTimeMs(a.createdAt); });
  }

  function inboxSheetOpen() { var el = $('inboxSheet'); return !!(el && !el.hidden); }

  function inboxCounts() {
    var c = { total: 0, urgent: 0, notice: 0, unread: 0 };
    for (var i = 0; i < state.inboxItems.length; i++) {
      var it = state.inboxItems[i];
      c.total++;
      if (it.kind === 'notice') c.notice++; else c.urgent++;
      if (!it.read) c.unread++;
    }
    return c;
  }

  function updateInboxUI() {
    var c = inboxCounts();
    var label = c.unread > 99 ? '99+' : String(c.unread);
    var badge = $('inboxBadge');
    if (badge) { badge.hidden = c.unread <= 0; badge.textContent = label; }
    var cb = $('communityInboxBadge');
    if (cb) { cb.hidden = c.unread <= 0; cb.textContent = label; }
    var ibtn = $('inboxBtn');
    if (ibtn) ibtn.setAttribute('data-unread', c.unread ? String(c.unread) : '');
    updateAlertsSwitchUI();
    var sum = $('inboxSummary');
    if (sum) {
      sum.textContent = c.total
        ? ('모두 ' + c.total + '건 · 🚨 긴급 ' + c.urgent + ' · 📢 공지 ' + c.notice + (c.unread ? ' · 새 알림 ' + c.unread : ''))
        : '받은 알림이 없어요.';
    }
    var clearBtn = $('inboxClearAll');
    if (clearBtn) {
      clearBtn.hidden = c.total <= 0;
      clearBtn.textContent = '🗑️ 전체 삭제';
    }
  }

  // v2.19.1 🔔 알림 받기 / 🔕 알림 끄기 — 상단 헤더 원형 🔔 버튼(#inboxBtn)을 전원 스위치로 바꿈
  //  한 번 탭 = 켜기/끄기 토글 · 길게 누르기(600ms) = 🔔 알림함 열기 · 채팅방 🔔(#communityInboxBtn) · 설정 🔔 알림함(#settingsInboxBtn) 도 그대로.
  function updateAlertsSwitchUI() {
    var on = alertsOn();
    var btn = $('inboxBtn');
    if (btn) {
      btn.classList.toggle('is-on', on);
      btn.classList.toggle('is-off', !on);
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on
        ? '알림 받기 켜짐 — 한 번 탭하면 알림 끄기, 길게 누르면 알림함'
        : '알림 끄기 꺼짐 — 한 번 탭하면 알림 받기, 길게 누르면 알림함');
    }
    var ic = $('inboxBtnIcon');
    if (ic) ic.textContent = on ? '🔔' : '🔕';
    var lb = $('inboxBtnLabel');
    if (lb) lb.textContent = on ? '알림 받기' : '알림 끄기';
  }

  // 서비스워커(sw.js push)가 읽을 수 있는 IndexedDB 에 알림 켜짐/꺼짐을 써 둔다 (SW 는 localStorage 를 못 읽는다)
  var SW_KV_DB = 'rider_voice_sw_kv_v1';
  function writeSwAlertsSetting(on) {
    try {
      if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') return;
      var req = indexedDB.open(SW_KV_DB, 1);
      req.onupgradeneeded = function () { try { var db = req.result; if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv'); } catch (e) {} };
      req.onerror = function () {};
      req.onsuccess = function () {
        try {
          var db = req.result;
          if (!db.objectStoreNames.contains('kv')) { try { db.close(); } catch (e) {} return; }
          var tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(on !== false, 'alertsOn');
          tx.oncomplete = function () { try { db.close(); } catch (e) {} };
          tx.onerror = function () { try { db.close(); } catch (e) {} };
        } catch (e) { try { req.result.close(); } catch (e2) {} }
      };
    } catch (e) {}
  }

  function notifySwAlertsSetting() {
    try {
      writeSwAlertsSetting(alertsOn());
      if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;
      var on = alertsOn();
      var send = function (reg) {
        try { if (reg && reg.active && typeof reg.active.postMessage === 'function') reg.active.postMessage({ type: 'SET_ALERTS', on: on }); } catch (e) {}
      };
      if (navigator.serviceWorker.ready && typeof navigator.serviceWorker.ready.then === 'function') {
        navigator.serviceWorker.ready.then(function (reg) { send(reg); }, function () {});
      }
    } catch (e) {}
  }

  function syncAlertsToBackground() {
    notifySwAlertsSetting();
    try { syncNativeMonitorConfig(); } catch (e) {}   // v2.19.1: 네이티브 감시 서비스(RiderMonitorService)에도 알림 켜짐/꺼짐 전달
  }

  var inboxBtnPressTimer = null;
  var inboxBtnLongFired = false;
  function bindInboxSwitchButton() {
    var btn = $('inboxBtn');
    if (!btn) return;
    btn.addEventListener('click', function (ev) {
      if (inboxBtnLongFired) { inboxBtnLongFired = false; if (ev && ev.preventDefault) ev.preventDefault(); return; }
      toggleAlertsMaster();
    });
    try {
      btn.addEventListener('pointerdown', function () {
        inboxBtnLongFired = false;
        if (inboxBtnPressTimer) { try { clearTimeout(inboxBtnPressTimer); } catch (e) {} }
        inboxBtnPressTimer = setTimeout(function () {
          inboxBtnPressTimer = null;
          inboxBtnLongFired = true;
          openInbox();
        }, 600);
      });
      var cancelPress = function () { if (inboxBtnPressTimer) { try { clearTimeout(inboxBtnPressTimer); } catch (e) {} inboxBtnPressTimer = null; } };
      btn.addEventListener('pointerup', cancelPress);
      btn.addEventListener('pointercancel', cancelPress);
      btn.addEventListener('pointerleave', cancelPress);
    } catch (e) {}
  }

  function toggleAlertsMaster() {
    state.settings.alertsOn = !alertsOn();
    saveSettings();
    updateAlertsSwitchUI();
    syncAlertsToBackground();
    var msg = alertsOn() ? '알림을 켰어요' : '알림을 껐어요';
    if (!alertsOn()) { try { dismissUrgentAlert(); } catch (e) {} }
    toast(msg);
    try { speak(msg, { force: true }); } catch (e) {}
  }

  // 새 긴급·공지 알림을 알림함에 기록한다 (id/postId 중복 방지 · 최신순 · 최대 100건)
  function inboxRecordPost(post) {
    var kind = inboxKindOfPost(post);
    if (!kind) return null;
    var body = A.cleanLine(post && post.body, COMMUNITY_MAX_BODY);
    if (!body) return null;
    var postId = String((post && post.id) || '').trim();
    if (postId === 'push') postId = '';   // postId 없는 푸시는 본문 서명으로 중복 방지
    if (postId && state.inboxDeleted[postId]) return null;
    var region = A.cleanLine(post && post.region, 20);
    if (!region && kind === 'urgent') region = urgentPlaceOf(post);
    var id = postId || (kind + '-sig-' + inboxHash(kind + '|' + region + '|' + body));
    if (state.inboxDeleted[id]) return null;
    var existing = null;
    for (var i = 0; i < state.inboxItems.length; i++) {
      var cur = state.inboxItems[i];
      if (cur.id === id || (postId && cur.postId === postId)) { existing = cur; break; }
    }
    if (existing) {
      if (body && existing.body !== body) existing.body = body;
      if (region && !existing.region) existing.region = region;
      return existing;
    }
    var createdAt = String((post && post.created_at) || '');
    if (!createdAt || isNaN(Date.parse(createdAt))) createdAt = new Date().toISOString();
    var item = {
      id: id, postId: postId, kind: kind, region: region, body: body,
      nickname: postNickname(post), createdAt: createdAt, addedAt: Date.now(), read: false
    };
    state.inboxItems.push(item);
    inboxSort();
    if (state.inboxItems.length > INBOX_MAX) state.inboxItems = state.inboxItems.slice(0, INBOX_MAX);
    saveInbox();
    renderInbox();
    return item;
  }

  // 정보방에서 불러온 긴급 글(최근 24시간) · 공지 글을 알림함에 동기화 — 앱 꺼져 있을 때 온 알림도 앱을 열면 보인다
  function inboxSyncFromFeed() {
    var list = getCommunityPosts();
    if (!list || !list.length) return 0;
    var now = Date.now();
    var added = 0;
    var viewerScope = viewerRegionScope();   // v2.17.15: 내 기본 지역과 다른 지역 긴급 글은 알림함에 넣지 않는다
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p || p.hidden) continue;
      var postId = String(p.id || '').trim();
      if (!postId || state.inboxDeleted[postId]) continue;
      var kind = inboxKindOfPost(p);
      if (!kind) continue;
      if (kind === 'urgent' && (now - postTimeMs(p.created_at)) > INBOX_URGENT_SYNC_MS) continue;
      if (kind === 'urgent' && !sameUrgentRegion(urgentScopeOf(p), viewerScope)) continue;
      var before = state.inboxItems.length;
      inboxRecordPost(p);
      if (state.inboxItems.length > before) added++;
    }
    return added;
  }

  function inboxFilteredItems() {
    var f = inbox.filter || 'all';
    var out = [];
    for (var i = 0; i < state.inboxItems.length; i++) {
      var it = state.inboxItems[i];
      if (f !== 'all' && it.kind !== f) continue;
      out.push(it);
    }
    return out;
  }

  function inboxTimeText(it) {
    var ts = postTimeMs(it.createdAt);
    var rel = formatRelative(ts);
    var clk = formatClock(ts);
    return clk ? (rel + ' · ' + clk) : rel;
  }

  function buildInboxItem(it) {
    var card = document.createElement('article');
    card.className = 'inbox-item is-' + it.kind + (it.read ? '' : ' is-unread');
    card.setAttribute('data-id', it.id);
    card.setAttribute('data-kind', it.kind);

    var top = document.createElement('div');
    top.className = 'inbox-item-top';
    var kind = document.createElement('span');
    kind.className = 'inbox-kind is-' + it.kind;
    kind.textContent = it.kind === 'notice' ? '📢 공지' : '🚨 긴급';
    top.appendChild(kind);
    var time = document.createElement('span');
    time.className = 'inbox-time';
    time.textContent = inboxTimeText(it);
    top.appendChild(time);
    card.appendChild(top);

    // v2.25.9: 긴급 항목은 사장님 멘트(본문)만 — '춘천' 같은 지역(장소) 줄(inbox-place)을 표시하지 않는다 (공지 항목은 기존 유지)
    if (it.region && it.kind !== 'urgent') {
      var place = document.createElement('strong');
      place.className = 'inbox-place';
      place.textContent = it.region;
      card.appendChild(place);
    }
    var body = document.createElement('p');
    body.className = 'inbox-body';
    body.textContent = it.body;
    card.appendChild(body);

    var who = document.createElement('span');
    who.className = 'inbox-who';
    who.textContent = it.nickname + '님';
    card.appendChild(who);

    var actions = document.createElement('div');
    actions.className = 'inbox-item-actions';
    var replay = document.createElement('button');
    replay.type = 'button';
    replay.className = 'btn btn-ghost btn-small inbox-replay';
    replay.textContent = '🔊 다시 듣기';
    replay.addEventListener('click', function () { inboxReplayItem(it); });
    actions.appendChild(replay);
    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-danger btn-small inbox-delete';
    del.textContent = '삭제';
    del.addEventListener('click', function () { inboxDeleteItem(it.id); });
    actions.appendChild(del);
    card.appendChild(actions);
    return card;
  }

  function renderInbox() {
    var box = $('inboxList');
    if (!box) return;
    box.textContent = '';
    var items = inboxFilteredItems();
    for (var i = 0; i < items.length; i++) box.appendChild(buildInboxItem(items[i]));
    var c = inboxCounts();
    var empty = $('inboxEmpty');
    if (empty) {
      empty.hidden = items.length > 0;
      if (!items.length) {
        if (!c.total) empty.textContent = '아직 받은 긴급 알림이 없어요.';
        else if (inbox.filter === 'notice') empty.textContent = '아직 받은 공지가 없어요.';
        else empty.textContent = '아직 받은 긴급 알림이 없어요.';
      }
    }
    var chips = document.querySelectorAll('#inboxFilters .chip');
    for (var j = 0; j < chips.length; j++) {
      var on = chips[j].getAttribute('data-inboxfilter') === (inbox.filter || 'all');
      chips[j].classList.toggle('is-active', on);
      chips[j].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    updateInboxUI();
  }

  function inboxMarkAllRead() {
    var changed = false;
    for (var i = 0; i < state.inboxItems.length; i++) {
      if (!state.inboxItems[i].read) { state.inboxItems[i].read = true; changed = true; }
    }
    if (changed) saveInbox();
  }

  function openInbox() {
    var sheet = $('inboxSheet');
    if (!sheet) return;
    sheet.hidden = false;
    inboxMarkAllRead();
    renderInbox();
  }

  function closeInbox() {
    var sheet = $('inboxSheet');
    if (!sheet) return;
    sheet.hidden = true;
    updateInboxUI();
  }

  function setInboxFilter(f) {
    inbox.filter = (f === 'urgent' || f === 'notice') ? f : 'all';
    renderInbox();
  }

  function inboxReplayItem(item) {
    if (!item) return false;
    var text = '';
    if (item.kind === 'urgent') {
      text = urgentAlertSpeech({ id: item.postId, urgent: true, category: '단속 주의', region: item.region, body: item.body, nickname: item.nickname, created_at: item.createdAt });
    } else {
      text = '공지사항! ' + communitySpeechBody({ body: item.body }) + '.';
    }
    var ok = speak(text, { force: true, urgent: item.kind === 'urgent' });
    toast(ok ? (item.kind === 'notice' ? '공지를 읽어 드려요' : '긴급 알림을 다시 읽어 드려요') : '읽어 드리지 못했어요. 화면 글씨를 봐 주세요.');
    return ok;
  }

  function inboxDeleteItem(id) {
    id = String(id || '');
    if (!id) return false;
    var removed = null;
    for (var i = 0; i < state.inboxItems.length; i++) {
      if (state.inboxItems[i].id === id) { removed = state.inboxItems.splice(i, 1)[0]; break; }
    }
    if (!removed) return false;
    if (removed.postId) state.inboxDeleted[removed.postId] = true;
    state.inboxDeleted[removed.id] = true;
    inboxTrimDeleted();
    saveInbox();
    renderInbox();
    toast('알림을 지웠어요');
    return true;
  }

  // v2.17.12: 🗑️ 전체 삭제 — 한 번 누르면 바로 모든 알림을 지운다(2단계 확인 없음).
  //   삭제한 id/postId 는 state.inboxDeleted 에 기억해 정보방 재동기화에도 다시 살아나지 않는다.
  //   폰 위쪽 알림창에 남은 라이더 보이스 긴급 푸시 알림도 closeUrgentNotifications() 로 함께 닫는다.
  //   (웹앱 권한상 다른 앱 알림이나 안드로이드 시스템 알림 전체는 지울 수 없다 — 우리 앱이 띄운 알림만 닫음)
  function inboxClearAll() {
    if (!state.inboxItems.length) return false;
    var items = state.inboxItems.slice();
    for (var i = 0; i < items.length; i++) {
      if (items[i].postId) state.inboxDeleted[items[i].postId] = true;
      state.inboxDeleted[items[i].id] = true;
    }
    state.inboxItems = [];
    inboxTrimDeleted();
    saveInbox();
    renderInbox();
    try { closeUrgentNotifications(); } catch (e) {}   // 폰 상단 알림창의 라이더 보이스 긴급 알림도 함께 닫기
    toast('알림 ' + items.length + '건을 모두 삭제했어요');
    return true;
  }

  /* ── 🚨 버튼: 한 번 눌러 말해서(또는 직접 적어서) 바로 긴급 글 올리기 ── */

  function urgentQuickSetStatus(msg) {
    var el = $('urgentQuickStatus');
    if (el) el.textContent = String(msg || '');
  }

  // v2.25.6: 🎧 헬멧 블루투스 마이크로 듣고 있을 때만 보이는 한 줄 힌트 (#urgentBtHint)
  function urgentBtHintSet(on) {
    var el = $('urgentBtHint');
    if (!el) return;
    el.hidden = !on;
  }

  // v2.17.21: 확인 듣기 중 실시간으로 들린 말을 보여 준다 — '들린 말: “…”' (#urgentQuickHeard)
  function urgentQuickSetHeard(msg) {
    var el = $('urgentQuickHeard');
    if (!el) return;
    var s = String(msg || '');
    el.textContent = s;
    el.hidden = !s;
  }

  // v2.17.30: 긴급 마이크 실시간 단계 한 줄 (#urgentListenStage) — getUserMedia 없이 SpeechRecognition 내장 이벤트만으로 "들리는지"를 보여 준다
  //   prep(마이크 준비 중) → sound(소리 들림!) → speech(말 알아듣는 중…) → quiet(잠시 조용해짐). 평소 듣는 중이 아니면 hidden.
  function urgentStageSet(kind) {
    urgent.listenStage = kind || '';
    var el = $('urgentListenStage');
    if (!el) return;
    var text = '';
    if (kind === 'prep') text = URGENT_STAGE_PREP;
    else if (kind === 'sound') text = URGENT_STAGE_SOUND;
    else if (kind === 'speech') text = URGENT_STAGE_SPEECH;
    else if (kind === 'quiet') text = URGENT_STAGE_QUIET;
    el.textContent = text;
    el.hidden = !text;
    if (el.classList) {
      el.classList.toggle('is-prep', kind === 'prep');
      el.classList.toggle('is-sound', kind === 'sound');
      el.classList.toggle('is-speech', kind === 'speech');
      el.classList.toggle('is-quiet', kind === 'quiet');
    }
  }

  // v2.17.30: 자동 재시도로 듣고 있을 때 상태 문구 — 소리는 들렸는데 글자가 안 잡힌 경우엔 원인을 짚어 주는 문구를 쓴다
  function urgentListenRetryStatusText(retryAttempt) {
    if (!retryAttempt) return URGENT_LISTEN_STATUS;
    return urgent.smallVoice ? URGENT_LISTEN_RETRY_SMALL_STATUS : URGENT_LISTEN_RETRY_STATUS;
  }

  // v2.17.30: maxAlternatives 상향(5 → 8) — 속성 설정이 실패하거나 값이 반영되지 않는 브라우저는 5로 폴백
  function urgentApplyMaxAlternatives(rec) {
    try {
      rec.maxAlternatives = URGENT_MAX_ALTERNATIVES;
      if (rec.maxAlternatives !== URGENT_MAX_ALTERNATIVES) rec.maxAlternatives = URGENT_MAX_ALTERNATIVES_FALLBACK;
    } catch (e) {
      try { rec.maxAlternatives = URGENT_MAX_ALTERNATIVES_FALLBACK; } catch (e2) {}
    }
    return rec.maxAlternatives;
  }

  // v2.17.30: 최대 듣기 타이머 — 말이 이어지고 있으면(1글자 이상 들렸거나 소리·음성 감지가 최근) 20초 → 30초까지 5초씩 연장한다
  function urgentArmMaxTimer(ms) {
    if (_urgMaxTimer) { try { clearTimeout(_urgMaxTimer); } catch (e0) {} _urgMaxTimer = null; }
    _urgMaxTimer = setTimeout(function () {
      _urgMaxTimer = null;
      var nowT = Date.now();
      // v2.25.5: 자동 이어 듣기 — 전체 상한(45초)에 닿으면 누적 전체 문장으로 마무리
      if (urgent.accumText && urgent.listenFirstAt > 0 && (nowT - urgent.listenFirstAt) >= URGENT_LISTEN_TOTAL_MAX_MS) {
        finishUrgentQuickListen(urgentListenPendingText());
        return;
      }
      if (!(urgent.listening && urgent.rec)) return;
      var now = nowT;
      var pendingLen = urgentListenHeardLen(urgentListenPendingText());
      var elapsed = urgent.listenStartedAt > 0 ? (now - urgent.listenStartedAt) : URGENT_MAX_LISTEN_MS;
      if (elapsed < 0) elapsed = 0;
      var speaking = (urgent.lastSpeechAt > 0 && (now - urgent.lastSpeechAt) < URGENT_VOICE_ACTIVE_MS) ||
                     (urgent.lastSoundAt > 0 && (now - urgent.lastSoundAt) < URGENT_VOICE_ACTIVE_MS);
      if ((pendingLen >= 1 || speaking) && elapsed < URGENT_MAX_LISTEN_EXTENDED_MS) {
        urgentArmMaxTimer(Math.min(URGENT_MAX_LISTEN_EXTEND_MS, URGENT_MAX_LISTEN_EXTENDED_MS - elapsed));
        return;
      }
      urgent.listenStoppedByTimer = true;
      try { urgent.rec.stop(); } catch (e3) {}
    }, ms);
  }

  /* ── v2.17.25 🩺 긴급 인식 실패 원인 확정용 한 줄 진단 (#urgentQuickDiag) ──
   *  상태 문구 바로 아래 아주 작고 연한 회색 한 줄. '잘 안 들렸어요' / 오류 / '내비 소리' 상태일 때만 보인다.
   *  예: 진단: click · onstart 예 · 2.4초 · no-speech · 결과 0건 · 원문없음 · 재시도 1회
   *  트리거(click/pointerdown폴백/retry) · onstart 예/아니오 · 경과 X.X초 · onerror 코드(없으면 없음) ·
   *  onresult 호출 횟수(결과 N건) · 마지막 r[0].transcript(원문없음 또는 앞 12자) · 자동 재시도 횟수(첫 시도 요약 포함). */
  function urgentQuickSetDiag(msg) {
    var el = $('urgentQuickDiag');
    if (!el) return;
    var s = String(msg || '');
    el.textContent = s;
    el.hidden = !s;
  }

  function urgentDiagReset() {
    urgent.diag = null;
    urgentQuickSetDiag('');
  }

  // v2.17.28: 진단용 오류 코드를 쉬운 말과 함께 표시 (코드 그대로 + 괄호 설명)
  function urgentErrLabel(err) {
    var k = String(err == null ? '' : err);
    if (!k) return '없음';
    var ko = URGENT_ERR_LABELS[k];
    return ko ? (k + '(' + ko + ')') : k;
  }

  function urgentDiagBegin(trigger, isAutoRetry) {
    var prev = urgent.diag;
    var first = null, retried = 0, attempts = [];
    if (isAutoRetry && prev) {
      attempts = Array.isArray(prev.attempts) ? prev.attempts.slice() : [];
      var prevSummary = {
        err: prev.lastError || '',
        elapsedMs: (prev.elapsedMs != null ? prev.elapsedMs : Math.max(0, Date.now() - prev.startedAt)),
        onstart: !!prev.onstart,
        results: prev.onresultCount || 0,
        transcript: prev.lastTranscript || ''
      };
      attempts.push(prevSummary);
      first = attempts[0];   // v2.17.28: 2차·3차 재시도에서도 맨 처음 시도 요약을 그대로 보존
      retried = (prev.retried || 0) + 1;
    }
    urgent.diag = {
      trigger: (isAutoRetry && prev) ? prev.trigger : (trigger || 'click'),
      retried: retried,
      first: first,
      attempts: attempts,
      startedAt: Date.now(),
      elapsedMs: null,
      onstart: false,
      onresultCount: 0,
      lastTranscript: '',
      lastError: '',
      // v2.17.30: 마이크 내장 이벤트(오디오/소리/음성 감지) — 작은 소리 원인 확정용
      audio: false,
      sound: false,
      speech: false
    };
    urgentQuickSetDiag('');   // 평소 듣는 중에는 숨김
  }

  function urgentDiagNoteError(err) {
    if (!urgent.diag) return;
    urgent.diag.lastError = String(err || '');
    urgent.diag.elapsedMs = Math.max(0, Date.now() - urgent.diag.startedAt);
  }

  function urgentDiagLine(d) {
    if (!d) return '';
    var ms = d.elapsedMs != null ? d.elapsedMs : Math.max(0, Date.now() - d.startedAt);
    var sec = (Math.max(0, ms) / 1000).toFixed(1) + '초';
    var tr = String(d.lastTranscript || '').replace(/\s+/g, ' ').trim();
    var trText = tr ? ('“' + tr.slice(0, 12) + (tr.length > 12 ? '…' : '') + '”') : '원문없음';
    var errText = urgentErrLabel(d.lastError);
    // v2.17.30: 마이크 내장 이벤트가 하나라도 있었으면 오디오/소리/음성 감지 여부를 붙인다 (없으면 기존 문구 그대로)
    var soundText = '';
    if (d.audio || d.sound || d.speech) {
      soundText = ' · 오디오 ' + (d.audio ? '예' : '아니오') + ' · 소리 ' + (d.sound ? '예' : '아니오') + ' · 음성 ' + (d.speech ? '예' : '아니오');
    }
    var retryText;
    if (d.retried > 0) {
      var f = d.first || {};
      retryText = '재시도 ' + d.retried + '회(첫: ' + urgentErrLabel(f.err) + ' · ' + ((f.elapsedMs != null ? f.elapsedMs : 0) / 1000).toFixed(1) + '초 · onstart ' + (f.onstart ? '예' : '아니오') + ')';
      // v2.17.28: 시도 횟수와 각 시도의 오류 코드·걸린 시간을 순서대로 보여 준다
      var all = Array.isArray(d.attempts) ? d.attempts.slice() : [];
      all.push({ err: d.lastError || '', elapsedMs: ms });
      var seq = [];
      for (var i = 0; i < all.length; i++) {
        var ae = all[i] && all[i].err ? String(all[i].err) : '없음';
        var ams = (all[i] && all[i].elapsedMs != null) ? all[i].elapsedMs : 0;
        seq.push((i + 1) + '차 ' + ae + ' ' + (Math.max(0, ams) / 1000).toFixed(1) + '초');
      }
      retryText += ' [총 ' + (d.retried + 1) + '회: ' + seq.join(' → ') + ']';
    } else {
      retryText = '재시도 0회';
    }
    return '진단: ' + (d.trigger || 'click') +
      ' · onstart ' + (d.onstart ? '예' : '아니오') +
      ' · ' + sec +
      ' · ' + errText +
      ' · 결과 ' + (d.onresultCount || 0) + '건' +
      ' · ' + trText +
      soundText +
      ' · ' + retryText;
  }

  function urgentDiagShow() {
    var d = urgent.diag;
    if (!d) return;
    if (d.elapsedMs == null) d.elapsedMs = Math.max(0, Date.now() - d.startedAt);
    urgentQuickSetDiag(urgentDiagLine(d));
  }

  // v2.17.10: ⏱️ 긴급 2분 쿨다운 카운트다운 — 확인 버튼에 남은 시간을 보여 주고 0초가 되면 '확인'으로 되살린다
  function urgentCooldownReadyStatus() {
    if (urgent.draftInfo && urgent.draftInfo.corrected && urgent.draftInfo.heard) {
      return '이렇게 올릴까요? (들린 말: “' + urgent.draftInfo.heard + '”)';
    }
    return '이렇게 올릴까요?';
  }

  // v2.17.24: 확인 버튼(#urgentQuickConfirm)은 화면에서 제거됐다 — 버튼이 없어도 안전하게 지나간다(if (btn) 가드)
  function refreshUrgentConfirmButton() {
    var confirm = $('urgentQuickConfirm');
    if (!confirm) return;
    // 올리는 중에는 기존 "올리는 중…" 문구 유지
    if (urgent.submitting) {
      confirm.disabled = true;
      confirm.textContent = '올리는 중…';
      return;
    }
    var wait = urgentCooldownRemainingMs();
    if (wait > 0) {
      confirm.disabled = true;
      confirm.textContent = urgentCooldownLabel(wait);
    } else {
      confirm.disabled = false;
      confirm.textContent = '확인';
    }
  }

  function stopUrgentCooldownTimer() {
    if (_urgCooldownTimer) {
      try { clearInterval(_urgCooldownTimer); } catch (e) {}
      _urgCooldownTimer = null;
    }
  }

  function startUrgentCooldownTimer() {
    if (_urgCooldownTimer) return;
    if (urgentCooldownRemainingMs() <= 0) return;
    _urgCooldownTimer = setInterval(urgentCooldownTick, 1000);
  }

  // v2.17.24: 확인 버튼이 없어졌으므로 쿨다운 동안 상태 문구(#urgentQuickStatus)에 남은 시간을 1초마다 실시간 갱신한다.
  //   0초가 되면 '지금 바로 말씀하시거나 아래 칸에 적어 주세요.'(URGENT_REST_STATUS)로 자연 복원.
  function urgentCooldownTick() {
    var sheet = $('urgentSheet');
    if (!sheet || sheet.hidden) { stopUrgentCooldownTimer(); return; }
    var wait = urgentCooldownRemainingMs();
    refreshUrgentConfirmButton();
    if (wait > 0) {
      if (!urgent.submitting && (urgent.step === 'input' || urgent.step === 'confirm')) {
        urgentQuickSetStatus(urgentCooldownMessage(wait));
      }
      return;
    }
    stopUrgentCooldownTimer();
    if (!urgent.submitting) {
      if (urgent.step === 'confirm' && urgent.draft) {
        urgentQuickSetStatus(urgentCooldownReadyStatus());
        // 말로 자동 게시 안전 조건이 안 맞아 확인 단계에 멈춘 경우에만 쓰이는 안전망
        scheduleUrgentConfirmAsk();
      } else if (urgent.step === 'input' || urgent.step === '') {
        urgentQuickSetStatus(URGENT_REST_STATUS);
      }
    }
  }

  // v2.16.4: 🚨 버튼 한 번 톡 — 짧은 진동 피드백 (지원 기기만 · 막혀도 조용히 지나감)
  function urgentTapHaptic(pattern) {
    try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pattern || 12); } catch (e) {}
  }

  // v2.16.4: 🚨 버튼을 누르는 순간(:pointerdown) 바로 눌린 모습을 보여 준다 — click 을 기다리지 않는다
  function urgentBtnPressFeedback(btn) {
    if (!btn || !btn.classList) return;
    btn.classList.add('is-pressed');
    setTimeout(function () { try { btn.classList.remove('is-pressed'); } catch (e) {} }, 180);
  }

  function urgentQuickShowStep(step) {
    urgent.step = step;
    var preview = $('urgentQuickPreview');
    var retry = $('urgentQuickRetry');
    var confirm = $('urgentQuickConfirm');
    var ex = $('urgentQuickExample');
    var speakBtn = $('urgentQuickSpeakBtn');   // v2.17.26: 직접 입력 칸 자리에 들어간 동그란 🎤 말하기 버튼
    var doneBtn = $('urgentQuickDone');   // v2.25.5: 듣는 중 초록 [✅ 다 말했어요] — 누르면 지금까지 누적한 말로 바로 확정
    urgentQuickSetHeard('');   // v2.17.21: 단계가 바뀌면 지난 확인 듣기 중간 말은 숨긴다
    if (step !== 'listening') urgentStageSet('');   // v2.17.30: 듣는 중이 아니면 실시간 단계 줄 숨김
    if (step !== 'listening') urgentBtHintSet(false);   // v2.25.6: 듣는 중이 아니면 헬멧 마이크 힌트도 숨김
    if (ex) ex.hidden = !(step === 'listening' || step === 'input');
    if (retry) retry.hidden = !speechRecognitionAvailable() || step === 'listening';
    if (doneBtn) doneBtn.hidden = !(step === 'listening' && speechRecognitionAvailable());
    // v2.17.26: 🎤 말하기 버튼 — 듣는 중이면 파란색·‘듣는 중…’, 평소엔 ‘말하기’ (버튼은 항상 보임)
    if (speakBtn) {
      var listeningNow = (step === 'listening');
      if (speakBtn.classList) speakBtn.classList.toggle('is-listening', listeningNow);
      if (speakBtn.setAttribute) speakBtn.setAttribute('aria-pressed', listeningNow ? 'true' : 'false');
    }
    var speakLbl = $('urgentQuickSpeakLabel');
    if (speakLbl) speakLbl.textContent = (step === 'listening') ? '듣는 중…' : '말하기';
    if (preview) {
      if (step === 'confirm' && urgent.draft) {
        preview.textContent = '\u201c' + urgent.draft + '\u201d';
        preview.hidden = false;
      } else if (step === 'listening' && urgent.interim) {
        preview.textContent = urgent.interim;
        preview.hidden = false;
      } else {
        preview.textContent = '';
        preview.hidden = true;
      }
    }
    // v2.17.24: 확인 버튼(#urgentQuickConfirm)은 화면에서 제거 — 버튼이 있을 때만 갱신한다
    if (confirm) refreshUrgentConfirmButton();
    // v2.17.10: 직접 입력·확인 단계에서 2분 쿨다운 중이면 남은 시간 안내 + 1초 카운트다운 타이머 시작
    if ((step === 'input' || step === 'confirm') && !urgent.submitting && urgentCooldownRemainingMs() > 0) {
      urgentQuickSetStatus(urgentCooldownMessage(urgentCooldownRemainingMs()));
      startUrgentCooldownTimer();
    }
  }

  function clearUrgentTimers() {
    if (_urgSilenceTimer) { try { clearTimeout(_urgSilenceTimer); } catch (e) {} _urgSilenceTimer = null; }
    if (_urgMaxTimer) { try { clearTimeout(_urgMaxTimer); } catch (e) {} _urgMaxTimer = null; }
    if (_urgListenRetryTimer) { try { clearTimeout(_urgListenRetryTimer); } catch (e2) {} _urgListenRetryTimer = null; }
    // v2.17.28: 이전 인식기를 멈춘 뒤 새 인식기를 켜기까지 기다리는 예약도 함께 정리
    if (_urgListenRestartTimer) { try { clearTimeout(_urgListenRestartTimer); } catch (e4) {} _urgListenRestartTimer = null; }
    // v2.25.5: 자동 이어 듣기 재시작 예약도 함께 정리
    if (_urgContinueTimer) { try { clearTimeout(_urgContinueTimer); } catch (e5) {} _urgContinueTimer = null; }
  }

  // v2.17.28: 인식기를 즉시 놓아 준다 — abort() 가 있으면 abort(), 없으면 stop().
  //   실패한 세션을 다시 시작하기 전에 마이크를 빨리 놓아 주기 위함(안드로이드 크롬 마이크 겹침 방지).
  function urgentAbortRec(rec) {
    if (!rec) return;
    try {
      if (typeof rec.abort === 'function') { rec.abort(); return; }
      if (typeof rec.stop === 'function') rec.stop();
    } catch (e) {}
  }

  function stopUrgentQuickListen() {
    // v2.25.5: 예약된 자동 이어 듣기 재시작을 즉시 무효화 — 취소·닫기·시트 이탈 뒤 백그라운드에서 마이크가 다시 켜지지 않는다
    urgent.continueToken = (urgent.continueToken || 0) + 1;
    _urgListenContinue = false;
    clearUrgentTimers();
    urgent.listening = false;
    var rec = urgent.rec;
    urgent.rec = null;
    urgentAbortRec(rec);
  }

  // v2.17.25: pointerdown 으로 열린 시트가 click(또는 400ms 폴백)을 기다리던 상태를 정리한다
  function cancelUrgentOpenPending() {
    if (_urgOpenFallbackTimer) { try { clearTimeout(_urgOpenFallbackTimer); } catch (e) {} _urgOpenFallbackTimer = null; }
    urgent.openPending = false;
    urgent.openBtn = null;
    urgent.ghostClickUntil = 0;
  }

  // opts.deferListen = true (v2.17.25: pointerdown) — 시트만 즉시 열고 '🎤 마이크 켜는 중…' 상태 · rec.start() 는 click 핸들러에서
  function openUrgentSheet(opts) {
    var deferListen = !!(opts && opts.deferListen === true);
    var trigger = (opts && opts.trigger) ? String(opts.trigger) : 'click';
    var sheet = $('urgentSheet');
    if (!sheet) return false;
    // v2.16.4: pointerdown 에서 먼저 열면 뒤따르는 click 은 여기서 그냥 지나간다 (두 번 시작·초기화 방지)
    if (!sheet.hidden) return false;
    urgent.lastOpenAt = Date.now();   // v2.16.4: 여는 탭의 click 이 백드롭을 눌러 곧바로 닫히지 않게
    cancelUrgentConfirmFlow();        // v2.17.19: 지난 “올릴까요?” 묻기·확인 듣기 정리
    urgent.draft = '';
    urgent.draftInfo = null;
    urgent.interim = '';
    urgent.finalBuf = '';
    urgent.gotFinal = false;
    urgent.noiseOnly = false;
    urgentDiagReset();                // v2.17.25: 시트를 새로 열면 진단 한 줄 숨김·초기화
    urgent.listenRetryCount = 0;      // v2.17.28: 새로 여는 시트는 자동 재시도 횟수 0부터
    urgent.listenStoppedByTimer = false;
    urgent.smallVoice = false;        // v2.17.30: 새로 여는 시트는 작은 소리 재시도 상태 초기화
    urgent.heardSoundAny = false;
    urgent.heardSpeechAny = false;
    urgent.listenCarry = '';
    urgent.listenFirstAt = 0;
    // v2.25.5: 자동 이어 듣기 누적 상태 초기화
    urgent.accumText = '';
    urgent.accumChunks = 0;
    urgent.silenceAt = 0;
    urgentStageSet('');
    // v2.13.1: 시작(잠금) 화면에서 열었으면 시작 화면보다 위(z-index 260)에 띄운다
    var overSplash = splashVisible();
    if (sheet.classList) sheet.classList.toggle('is-over-splash', overSplash);
    sheet.hidden = false;
    var wait = urgentCooldownRemainingMs();
    if (wait > 0) {
      urgent.openPending = false;   // v2.17.25: 쿨다운 중에는 click 이 와도 마이크를 켜지 않는다
      urgentQuickSetStatus(urgentCooldownMessage(wait));
      urgentQuickShowStep('input');
      startUrgentCooldownTimer();
      toast(urgentCooldownMessage(wait));
      return true;
    }
    if (deferListen) {
      // v2.17.25: pointerdown — 시트 즉시 열기(0ms) + '🎤 마이크 켜는 중…' 까지만. 실제 rec.start() 는 click 핸들러에서
      urgent.openPending = true;
      urgentQuickSetStatus(URGENT_OPEN_PENDING_STATUS);
      urgentQuickShowStep('listening');
      return true;
    }
    urgent.openPending = false;
    // v2.17.8: 제스처 핸들러 안에서 rec.start() 를 최대한 먼저 — DOM 갱신(urgentQuickShowStep·상태문구)은 startUrgentQuickListen 안에서 그 뒤에
    startUrgentQuickListen(trigger);
    return true;
  }

  function closeUrgentSheet() {
    stopUrgentCooldownTimer();   // v2.17.10: 시트를 닫으면 카운트다운 1초 타이머 정리
    stopUrgentQuickListen();
    cancelUrgentConfirmFlow();   // v2.17.19: 진행 중인 “올릴까요?” 묻기·확인 듣기 즉시 중단
    cancelUrgentOpenPending();   // v2.17.25: click 을 기다리던 400ms 폴백 타이머 정리
    urgentDiagReset();           // v2.17.25: 닫으면 진단 한 줄 숨김·초기화
    urgentQuickSetHeard('');
    urgentStageSet('');          // v2.17.30: 실시간 단계 줄도 숨김·초기화
    urgentBtHintSet(false);      // v2.25.6: 헬멧 마이크 힌트 숨김
    var sheet = $('urgentSheet');
    if (!sheet) return;
    var overSplash = !!(sheet.classList && sheet.classList.contains('is-over-splash'));
    if (overSplash) armSplashKeypadGuard();   // v2.17.31: 잠금 화면 위에서 시트를 닫은 직후 터치가 키패드(0 등)로 새지 않게
    sheet.hidden = true;
    if (sheet.classList) sheet.classList.remove('is-over-splash');
    // v2.13.1: 잠금 화면에서 열었던 시트를 닫으면 잠금 상태 그대로 그 화면으로 돌아간다
    if (overSplash) {
      var btn = $('splashUrgentBtn');
      if (btn && !btn.hidden) { try { btn.focus(); } catch (e) {} }
    }
  }

  /* ── v2.17.14 🚨 긴급 버튼 사용 설명서 (#urgentGuideSheet) ── */
  function urgentGuideSheetOpen() {
    var el = $('urgentGuideSheet');
    return !!(el && !el.hidden);
  }

  // 긴급 시트 `❓ 사용 방법` · 설정 카드 `📖 긴급 버튼 사용 설명서` 두 입구에서 모두 연다
  function openUrgentGuide() {
    var sheet = $('urgentGuideSheet');
    if (!sheet) return;
    // 긴급 시트에서 열었으면 마이크·쿨다운 타이머를 먼저 멈춘다 (읽는 동안 마이크가 켜져 있지 않게)
    var usheet = $('urgentSheet');
    if (usheet && !usheet.hidden) closeUrgentSheet();
    var overSplash = splashVisible();
    if (sheet.classList) sheet.classList.toggle('is-over-splash', overSplash);
    sheet.hidden = false;
  }

  function closeUrgentGuide() {
    var sheet = $('urgentGuideSheet');
    if (!sheet) return;
    var overSplash = !!(sheet.classList && sheet.classList.contains('is-over-splash'));
    sheet.hidden = true;
    if (sheet.classList) sheet.classList.remove('is-over-splash');
    // 시작 화면 위에서 열었던 설명서를 닫으면 잠금 상태 그대로 그 화면으로 돌아간다
    if (overSplash) {
      var btn = $('splashUrgentBtn');
      if (btn && !btn.hidden) { try { btn.focus(); } catch (e) {} }
    }
  }

  // 🔊 들어 보기 — 누를 때만 읽는다(자동재생 없음). 자동 읽어 주기 설정과 상관없이 눌러서 듣는 것이므로 force: true
  function speakUrgentGuide() {
    var ok = speak(URGENT_GUIDE_SPEECH, { force: true });
    if (!ok) toast('이 브라우저에서는 읽어 주기가 안 돼요. 화면 글씨를 봐 주세요.');
    return ok;
  }

  // 바깥 화면(시작 화면 포함)에서 Esc 로 닫기 — 시작 화면 위에서는 onSplashKeydown 이 먼저 처리한다
  function onUrgentGuideKeydown(ev) {
    if (!ev || ev.key !== 'Escape') return;
    if (!urgentGuideSheetOpen()) return;
    if (ev.preventDefault) ev.preventDefault();
    closeUrgentGuide();
  }

  // v2.17.21: 긴급 인식 결과 한 건 → 문자열. 후보 5개 스마트 선택 결과가 비어도
  //   후보 0 원문이 내비 안내가 아닌 짧은 제보(2자 이상: '단속' · '석사동' · '퇴계동 단속')면 버리지 않는다.
  function urgentPickResultText(r) {
    if (!r) return '';
    var t = '';
    try { t = X.pickBestSpeechAlternative(r, 'urgent'); } catch (e) { t = ''; }
    if (t) return t;
    try {
      var raw = (r[0] && r[0].transcript != null) ? String(r[0].transcript) : '';
      raw = raw.replace(/\s+/g, ' ').trim();
      if (raw && raw.replace(/\s+/g, '').length >= 2 && !X.looksLikeNavAnnouncement(raw)) return raw;
    } catch (e2) {}
    return '';
  }

  // v2.17.21: 긴급 처음 말하기(startUrgentQuickListen) — 안드로이드 크롬은 pointerdown 직후 마이크가 씹혀
  //   시작 3.5초(URGENT_LISTEN_EARLY_FAIL_MS) 안에 no-speech·빈 onend 를 내는 경우가 있다.
  // v2.17.22: 듣고 있는 동안 모인 말 — finalBuf 가 비었거나 1자여도 interim 에 2자 이상 들린 말이 있으면
  //   끝날 때 버리지 않고 pending 으로 넘긴다(urgent.interim 은 onresult 에서 finalBuf + interim 을 합쳐 둔 값).
  // v2.17.28: "될 때도 있고 안 될 때도" 간헐 실패를 줄이는 세밀 재시도:
  //   ㉠ 아무 말도 못 들었을 때(2자 미만 — 1글자 잡음 포함) 자동 재시도 최대 2회(처음 1 + 재시도 2 = 최대 3번 · 무한 루프 금지).
  //   ㉡ 안드로이드 크롬이 이전 마이크 세션을 놓아 줄 시간을 주도록 250ms → 650ms 뒤 재시도, network 는 1200ms 뒤.
  //   ㉢ 조용히 늦게 말을 시작해 생긴 빈 실패(no-speech·빈 onend·aborted)는 12초 창(URGENT_LISTEN_RETRY_WINDOW_MS) 안이면 조기에 끝났든 늦게 끝났든 재시도.
  //   ㉣ not-allowed·service-not-allowed·audio-capture·language-not-supported 권한/환경 차단 오류는 재시도하지 않는다.
  //   ㉤ 우리 타이머(침묵·20초 최대)가 멈춘 세션의 빈 종료는 재시도하지 않는다(listenStoppedByTimer).
  function urgentListenPendingText() {
    var a = String(urgent.interim || '').trim();
    var b = String(urgent.finalBuf || '').trim();
    var cur = '';
    if (a && b) cur = a.indexOf(b) >= 0 ? a : mergeUrgentTranscript(b, a);
    else cur = a || b;
    // v2.25.5: 자동 이어 듣기로 확정된 앞 덩어리(accumText)를 현재 세션 말과 합친 전체 문장
    var acc = String(urgent.accumText || '').trim();
    if (acc && cur) return cur.indexOf(acc) === 0 ? cur : mergeUrgentTranscript(acc, cur);
    return cur || acc;
  }

  // v2.25.5: 🚨 자동 이어 듣기 — JS 실제 침묵 타이머(URGENT_SILENCE_MS = 5000ms).
  //   이어 듣기 재시작 사이(220ms)에도 이 타이머는 살아 있다(urgent.silenceAt 으로 만료 시각을 기억).
  function scheduleUrgentSilence(waitMs) {
    if (_urgSilenceTimer) { try { clearTimeout(_urgSilenceTimer); } catch (e0) {} _urgSilenceTimer = null; }
    var w = Math.max(50, Number(waitMs) || URGENT_SILENCE_MS);
    urgent.silenceAt = Date.now() + w;
    _urgSilenceTimer = setTimeout(function () {
      _urgSilenceTimer = null;
      urgent.silenceAt = 0;
      urgentSilenceFired();
    }, w);
  }

  function urgentSilenceFired() {
    var full = urgentListenPendingText();
    // v2.25.5: 누적된 말이 있으면 진짜 5초 동안 새 음성이 없던 것 — 누적 전체 문장으로 확인/게시 단계로 이동
    if (urgentListenHeardLen(full) >= 2) {
      finishUrgentQuickListen(full);
      return;
    }
    // 아직 아무 말도 못 들었으면 기존처럼 멈춰서 재시도/안내 흐름으로
    var rec = urgent.rec;
    if (urgent.listening && rec) {
      urgent.listenStoppedByTimer = true;
      try { rec.stop(); } catch (e2) {}
    }
  }

  // v2.25.5: 자동 이어 듣기를 계속할 수 있는지 — 상한(45초) · 최대 6덩어리 · 시트 열림 · 쿨다운 0
  function urgentAccumCanContinue() {
    if (!urgent.accumText || urgentListenHeardLen(urgent.accumText) < 2) return false;
    if ((urgent.accumChunks || 0) >= URGENT_ACCUM_MAX_SEGMENTS) return false;
    if (urgent.listenFirstAt > 0 && (Date.now() - urgent.listenFirstAt) >= URGENT_LISTEN_TOTAL_MAX_MS) return false;
    if (urgent.submitting) return false;
    if (urgentCooldownRemainingMs() > 0) return false;
    var sheet = $('urgentSheet');
    if (!sheet || sheet.hidden) return false;
    return true;
  }

  // v2.25.5: 한 덩어리(speechFinal)가 끝나면 220ms 짧은 텀 뒤 자동으로 인식기를 다시 켠다 — 누적 문장은 그대로 유지·미리보기 계속
  function scheduleUrgentContinue() {
    if (_urgContinueTimer) { try { clearTimeout(_urgContinueTimer); } catch (e0) {} _urgContinueTimer = null; }
    urgent.continueToken = (urgent.continueToken || 0) + 1;
    var token = urgent.continueToken;
    urgentQuickShowStep('listening');
    urgentQuickSetStatus(urgentListenBtContinueStatus(urgent.bluetoothMic));
    _urgContinueTimer = setTimeout(function () {
      _urgContinueTimer = null;
      if (token !== urgent.continueToken) return;
      var sheet = $('urgentSheet');
      if (!sheet || sheet.hidden) return;
      if (urgent.step !== 'listening') return;
      if (urgent.submitting) return;
      if (urgent.listening || urgent.rec) return;
      if (!urgentAccumCanContinue()) {
        finishUrgentQuickListen(urgentListenPendingText());
        return;
      }
      _urgListenContinue = true;
      startUrgentQuickListen('continue');
    }, URGENT_CONTINUE_GAP_MS);
  }

  // v2.25.5: 초록 [✅ 다 말했어요] 버튼 핸들러는 onUrgentQuickSpeakBtnClick 아래(onUrgentQuickDoneClick)에 있다

  // v2.17.28: 장소로 쓸 수 있는 말이 들렸는지 — 공백을 빼고 2자 이상이면 '들린 것'으로 본다(1자 잡음은 못 들은 것으로 보고 재시도)
  function urgentListenHeardLen(text) {
    return String(text == null ? '' : text).replace(/\s+/g, '').length;
  }

  // v2.17.30: 소리·음성은 들렸는데 글자가 안 잡힌 경우는 더 참고 재시도한다 (최대 4회 = 처음 1 + 4 = 5번 시도). 그 밖에는 v2.17.28 그대로 2회.
  function urgentListenRetryLimit() {
    if (urgent.heardSoundAny || urgent.heardSpeechAny) return URGENT_LISTEN_VOICE_RETRY_MAX;
    return URGENT_LISTEN_RETRY_MAX;
  }

  function urgentListenCanRetry(err, pending) {
    var len = urgentListenHeardLen(pending);
    if (len >= 2) return false;          // 들린 말이 2자 이상이면 재시도 대신 그 결과로 처리
    if ((urgent.listenRetryCount || 0) >= urgentListenRetryLimit()) return false;   // 무한 루프 금지 (보통 2회 · 소리/음성 감지 시 4회)
    if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture' || err === 'language-not-supported') return false;
    if (urgent.listenStoppedByTimer) return len >= 1;   // v2.17.28: 타이머가 멈춘 빈 종료는 재시도 안 함 · v2.17.30: 1글자라도 들렸으면 포기하지 않고 한 번 더 듣는다
    if (err === 'network') return true;                            // v2.17.28: 일시 통신 끊김 가능성 — 더 길게 기다렸다가 재시도
    if (err !== 'no-speech' && err !== 'aborted' && err !== 'ended') return false;
    if (urgent.heardSound || urgent.heardSpeech) return true;       // v2.17.30: 소리·음성은 감지됐는데 글자가 안 잡힘 — 작은 소리 원인, 시간과 무관하게 재시도
    var elapsed = urgent.listenStartedAt > 0 ? (Date.now() - urgent.listenStartedAt) : 0;
    if (elapsed < 0) elapsed = 0;
    if (elapsed < URGENT_LISTEN_EARLY_FAIL_MS) return true;        // 조기 실패 — 마이크가 씹힘
    if (elapsed < URGENT_LISTEN_RETRY_WINDOW_MS) return true;      // v2.17.28: 늦게 끝난 빈 실패도 재시도 창 안이면 한 번 더
    return false;
  }

  function urgentListenTryRetry(err) {
    var pending = urgentListenPendingText();
    var plen = urgentListenHeardLen(pending);
    urgentDiagNoteError(err === 'ended' ? 'ended' : err);   // v2.17.25/28: 실패 원인은 재시도 여부와 상관없이 진단에 남긴다(재시도에서 첫 시도로 보존)
    // v2.17.30: 1글자라도 들린 말은 다음 시도 미리보기에 그대로 이어 보여 준다(포기하지 않기)
    if (plen >= 1 && plen < 2) urgent.listenCarry = String(pending).trim();
    // v2.17.30: 소리·음성은 들렸는데 글자가 하나도 안 잡힌 실패 — 원인을 짚어 주는 안내로 바꿔 준다
    var soundOnly = plen < 1 && (urgent.heardSound || urgent.heardSpeech);
    if (plen >= 1) urgent.smallVoice = false;
    if (soundOnly) urgent.smallVoice = true;
    // v2.17.30: 재시도를 포함한 전체 시간이 상한을 넘었으면 더 붙잡지 않는다
    if (urgent.listenFirstAt > 0 && (Date.now() - urgent.listenFirstAt) > URGENT_LISTEN_TOTAL_MAX_MS) return false;
    if (!urgentListenCanRetry(err, pending)) return false;
    urgent.listenRetryCount = (urgent.listenRetryCount || 0) + 1;   // 보통 2회까지 · 소리/음성 감지 시 4회까지
    clearUrgentTimers();
    urgent.listening = false;
    var recOld = urgent.rec;
    urgent.rec = null;
    urgentAbortRec(recOld);   // v2.17.28: 실패한 세션을 abort() 로 바로 놓아 준다 — 다음 세션과 겹침 방지
    urgentStageSet('');       // v2.17.30: 재시도 사이에는 단계 줄 숨김
    urgentQuickSetStatus(soundOnly ? URGENT_LISTEN_SMALL_WAIT_STATUS : URGENT_LISTEN_RETRYING_STATUS);
    var wait = (err === 'network') ? URGENT_LISTEN_NETWORK_RETRY_MS : URGENT_LISTEN_RETRY_MS;
    _urgListenRetryTimer = setTimeout(function () {
      _urgListenRetryTimer = null;
      var sheet = $('urgentSheet');
      if (!sheet || sheet.hidden) return;
      if (urgent.listening || urgent.rec) return;   // 중복 시작 금지
      if (urgentCooldownRemainingMs() > 0) return;
      _urgListenAutoRetry = true;
      startUrgentQuickListen();
    }, wait);
    return true;
  }

  // v2.17.28: 이전 인식기를 멈춘 뒤 잠깐 여유를 두고 새 듣기를 시작한다(확인 듣기 stop 직후 새 rec.start() 겹침 방지)
  function urgentListenStartAfterGap(trigger, ms) {
    if (_urgListenRestartTimer) { try { clearTimeout(_urgListenRestartTimer); } catch (e0) {} _urgListenRestartTimer = null; }
    var wait = Math.max(0, Number(ms) || 0);
    urgentQuickShowStep('listening');
    urgentStageSet('');   // v2.17.30: 새 듣기 전 단계 줄 초기화
    urgentQuickSetStatus(URGENT_LISTEN_RETRYING_STATUS);
    _urgListenRestartTimer = setTimeout(function () {
      _urgListenRestartTimer = null;
      var sheet = $('urgentSheet');
      if (!sheet || sheet.hidden) return;
      if (urgent.listening || urgent.rec) return;
      if (urgentCooldownRemainingMs() > 0) return;
      startUrgentQuickListen(trigger || 'retry');
    }, wait);
  }

  // v2.17.21: “다시 말하기” 버튼 — 확인 단계에서는 장소를 다시 받지 않고 “올려/취소” 대답을 다시 묻고 듣는다
  function onUrgentQuickRetryClick() {
    if (urgent.step === 'confirm' && urgent.draft && !urgent.submitting) {
      urgentQuickSetHeard('');
      urgentQuickSetStatus(urgentCooldownReadyStatus());
      scheduleUrgentConfirmAsk();
      return;
    }
    if (urgent.listening) return;   // v2.17.28: 이미 듣는 중이면 중복 시작 금지
    startUrgentQuickListen('retry');   // v2.17.25: 진단 트리거 'retry'
  }

  function startUrgentQuickListen(trigger) {
    var isContinuation = _urgListenContinue;   // v2.25.5: 자동 이어 듣기 재시작이면 누적(accumText) 유지
    _urgListenContinue = false;
    var isAutoRetry = _urgListenAutoRetry || isContinuation;   // v2.17.21: 자동 재시도면 listenRetryCount 유지
    _urgListenAutoRetry = false;
    var trig = trigger || (isContinuation ? 'continue' : 'click');   // v2.17.25: 진단 트리거 — click · pointerdown폴백 · retry · continue
    if (!speechRecognitionAvailable()) {
      urgent.listening = false;
      urgentQuickSetStatus(URGENT_NO_STT_STATUS);   // v2.17.26: 직접 입력 칸 제거 — 말로만 다시
      urgentQuickShowStep('input');
      return;
    }
    if (urgent.rec) {
      // v2.17.28: 이전 인식기가 아직 살아 있으면 바로 새 rec.start() 를 겹쳐 부르지 않는다 — 먼저 멈추고 여유(URGENT_LISTEN_RESTART_GAP_MS) 뒤 시작
      stopUrgentQuickListen();
      cancelUrgentConfirmFlow();
      _urgListenAutoRetry = isAutoRetry;   // 자동 재시도 호출이면 여유 뒤 시작에서도 그대로 유지
      if (isContinuation) _urgListenContinue = true;   // v2.25.5: 이어 듣기 재시작 표시 유지
      urgentListenStartAfterGap(trig, URGENT_LISTEN_RESTART_GAP_MS);
      return;
    }
    stopUrgentQuickListen();
    cancelUrgentConfirmFlow();   // v2.17.19: 예약된 “올릴까요?” 묻기·확인 듣기가 있으면 취소
    urgentDiagBegin(trig, isAutoRetry);   // v2.17.25: 이번 시도 진단 기록 시작(재시도면 첫 시도 요약 보존 · 진단 줄 숨김)
    if (!isAutoRetry) {
      urgent.listenRetryCount = 0;   // v2.17.28: 새로 누른 듣기는 자동 재시도 횟수를 새로 허용
      // v2.17.30: 새로 누른 듣기는 작은 소리 재시도 상태·이어 듣기 글자를 초기화
      urgent.smallVoice = false;
      urgent.heardSoundAny = false;
      urgent.heardSpeechAny = false;
      urgent.listenCarry = '';
      urgent.listenFirstAt = Date.now();   // v2.17.30: 전체 재시도 시간 상한의 기준 시각
      // v2.25.5: 새로 누른 듣기는 누적 문장·덩어리 수를 새로 시작
      urgent.accumText = '';
      urgent.accumChunks = 0;
      urgent.silenceAt = 0;
      urgent.bluetoothMic = false;   // v2.25.6: 새 듣기는 헬멧 마이크 표시 초기화(onstart 에서 다시 판단)
    }
    urgent.listenStoppedByTimer = false;
    urgent.heardAudio = false;   // v2.17.30: 이번 시도 마이크 이벤트(오디오/소리/음성) 초기화
    urgent.heardSound = false;
    urgent.heardSpeech = false;
    urgent.lastSoundAt = 0;
    urgent.lastSpeechAt = 0;
    var retryAttempt = !!isAutoRetry && !isContinuation;   // v2.17.28: 자동 재시도로 듣는 중이면 상태 문구를 따로 보여 준다
    var rec = null;
    try {
      clearUrgentTimers();
      rec = newSpeechRecognition();
      rec.lang = 'ko-KR';
      rec.interimResults = true;
      // v2.17.21: startListening()(메인 주소 찾기 — 안정적)과 같은 continuous = false 로 통일.
      //   안드로이드 크롬에서 continuous = true + maxAlternatives = 5 조합은 빈 결과/no-speech 로 바로 죽는 경우가 있다.
      rec.continuous = false;
      rec.silenceMs = URGENT_SILENCE_MS;   // v2.25.4: 긴급 말하기만 5초 조용해야 끝낸다 — 네이티브 SpeechRecognizer(앱 APK) 에도 그대로 전달 · 웹 SpeechRecognition 은 모르는 속성이라 무시
      urgentApplyMaxAlternatives(rec);   // v2.17.30: 5 → 8 상향(미지원 시 5 폴백) · v2.17.19 후보 여러 개 스마트 선택
      urgent.rec = rec;
      urgent.listening = true;   // v2.17.8: rec.onstart 전에도 바로 true — 버튼 누른 순간부터 '듣는 중'
      urgent.gotFinal = false;
      urgent.finalBuf = '';
      urgent.interim = isContinuation ? (urgent.accumText || '') : '';   // v2.25.5: 이어 듣기 재시작이면 누적 문장을 미리보기에 그대로
      if (isAutoRetry && urgent.listenCarry && !urgent.accumText) urgent.interim = urgent.listenCarry;   // v2.17.30: 1글자라도 들린 말을 다음 시도 미리보기에 이어 보여 준다 · v2.25.6: 누적 문장이 있으면 덮지 않는다
      urgent.noiseOnly = false;
      // v2.25.5: 이어 듣기 재시작이면 침묵 타이머를 남은 시간만큼 다시 건다 (진짜 5초 동안 새 음성이 없을 때만 종료)
      if (isContinuation) {
        var remainSilence = urgent.silenceAt ? (urgent.silenceAt - Date.now()) : URGENT_SILENCE_MS;
        scheduleUrgentSilence(Math.max(80, remainSilence));
      }
      // v2.25.5: 이번 인식기 세션에서 확정 덩어리(speechFinal)를 받았는지
      var segGotFinal = false;
      // v2.17.8: 말이 끝나고 조용해지면 자동 종료 (v2.25.4: 2초 → 5초)
      // v2.17.30: 1글자만 들렸으면 말이 이어질 시간을 더 준다 (v2.25.4: URGENT_SILENCE_SHORT_MS 5.5초)
      function scheduleSilenceStop() {
        var waitMs = URGENT_SILENCE_MS;
        if (urgentListenHeardLen(urgentListenPendingText()) <= 1) waitMs = URGENT_SILENCE_SHORT_MS;
        scheduleUrgentSilence(waitMs);
      }
      rec.onresult = function (ev) {
        if (urgent.rec !== rec) return;
        // v2.17.25: 진단 — onresult 호출 횟수 + 마지막 r[0].transcript 앞부분(최대 40자)
        if (urgent.diag) {
          urgent.diag.onresultCount = (urgent.diag.onresultCount || 0) + 1;
          try {
            var dRes = (ev && ev.results) || [];
            for (var dI = 0; dI < dRes.length; dI++) {
              var dAlt = dRes[dI] && dRes[dI][0];
              var dRaw = (dAlt && dAlt.transcript != null) ? String(dAlt.transcript).replace(/\s+/g, ' ').trim() : '';
              if (dRaw) urgent.diag.lastTranscript = dRaw.slice(0, 40);
            }
          } catch (eDg) {}
        }
        urgentQuickSetDiag('');   // v2.17.25: 말이 들리기 시작하면 진단 줄은 숨긴다
        var interim = '', finalAll = '';
        try {
          var results = (ev && ev.results) || [];
          var rStart = (ev && typeof ev.resultIndex === 'number' && ev.resultIndex >= 0) ? ev.resultIndex : 0;
          for (var i = 0; i < results.length; i++) {
            var r = null;
            try { r = results[i]; } catch (eR) { r = null; }
            if (!r) continue;   // v2.17.21: 안드로이드 크롬이 빈 항목을 섞어 주는 경우 방어
            // v2.17.19: 후보 5개 중 긴급 모드(지명·사거리·단속…)에 가장 맞는 후보 + 내비 안내 문구 제거
            // v2.17.21: resultIndex 이전/이후 모두 안전 처리 + r[0] 원문이 짧은 실제 제보면 버리지 않는 폴백
            var t = urgentPickResultText(r);
            if (r.isFinal) {
              if (t) finalAll = mergeUrgentTranscript(finalAll, t);
              else if (X.speechAlternativeCount(r)) urgent.noiseOnly = true;
            } else if (i >= rStart && t) interim = mergeUrgentTranscript(interim, t);
          }
        } catch (e) {}
        // v2.17.3: 안드로이드 크롬이 같은 isFinal 결과를 누적·재전송해도 한 번만 남긴다
        // v2.25.5: speechFinal 한 덩어리는 확인 단계로 끝내지 않고 accumText 에 이어 붙인다 (자동 이어 듣기 누적 루프)
        if (finalAll) {
          var beforeAcc = urgent.accumText || '';
          var mergedAcc = mergeUrgentTranscript(beforeAcc, finalAll);
          if (mergedAcc !== beforeAcc) urgent.accumChunks = (urgent.accumChunks || 0) + 1;
          urgent.accumText = mergedAcc;
          urgent.finalBuf = '';
          segGotFinal = true;
        }
        var interimClean = cleanRepeatedPhrase(interim);
        var combined = urgent.accumText || '';
        if (interimClean) combined = mergeUrgentTranscript(combined, interimClean);
        urgent.interim = combined;
        if (combined) {
          urgent.smallVoice = false;   // v2.17.30: 글자가 잡히면 작은 소리 안내 상태 해제
          if (urgentListenHeardLen(combined) >= 2) urgent.listenCarry = '';   // v2.17.30: 2자 이상 들리면 이어 듣기 글자 정리
          if (urgent.listenStage !== 'speech') urgentStageSet('speech');   // v2.17.30: 말 알아듣는 중 표시
          urgentQuickShowStep('listening');
          urgent.bluetoothMic = !!rec.bluetooth;   // v2.25.6: 🎧 헬멧 마이크로 듣는 중인지
          urgentBtHintSet(urgent.bluetoothMic);
          urgentQuickSetStatus(segGotFinal ? urgentListenBtContinueStatus(urgent.bluetoothMic) : (urgent.bluetoothMic ? URGENT_LISTEN_BT_CAPTURE_STATUS : '듣는 중… (5초 조용하면 자동 완료)'));
          scheduleSilenceStop();
        }
        if (finalAll) {
          // 최대 6덩어리 · 전체 상한 45초에 닿으면 누적 전체 문장으로 확정
          if ((urgent.accumChunks || 0) >= URGENT_ACCUM_MAX_SEGMENTS ||
              (urgent.listenFirstAt > 0 && (Date.now() - urgent.listenFirstAt) >= URGENT_LISTEN_TOTAL_MAX_MS)) {
            finishUrgentQuickListen(urgentListenPendingText());
            return;
          }
        }
      };
      rec.onerror = function (ev) {
        if (urgent.rec !== rec) return;
        var err = (ev && ev.error) ? ev.error : 'unknown';
        urgentDiagNoteError(err);   // v2.17.25: 진단 — onerror 코드·경과 기록 (자동 재시도면 첫 시도 기록으로 보존)
        var pending = urgentListenPendingText();
        // v2.25.5: 자동 이어 듣기 중 — 이어 듣기 세션의 오류·빈 종료가 앞말을 날리거나 멈추지 않게 보호
        if (segGotFinal || (urgent.accumText && urgentListenHeardLen(urgent.accumText) >= 2)) {
          var softErr = (err === 'no-speech' || err === 'aborted' || err === 'network' || err === 'ended');
          // 침묵 타이머가 아직 안 끝났으면(5초 전) 다시 이어 듣기, 아니면 누적 전체 문장으로 확정
          if (softErr && !segGotFinal && urgentAccumCanContinue() && urgent.silenceAt && (urgent.silenceAt - Date.now()) > 200) {
            urgent.listening = false;
            urgent.rec = null;
            urgentAbortRec(rec);
            scheduleUrgentContinue();
            return;
          }
          clearUrgentTimers();
          urgent.listening = false;
          urgent.rec = null;
          urgent.gotFinal = true;
          urgentAbortRec(rec);
          finishUrgentQuickListen(pending);
          return;
        }
        // v2.17.28: 들린 말(2자 이상)이 있으면 no-speech·aborted·network 오류가 와도 버리지 않고 그 말로 진행
        // v2.25.6: audio-capture(마이크 점유)라도 이미 2자 이상 들렸으면 그 말을 잃지 않고 진행
        if ((err === 'no-speech' || err === 'aborted' || err === 'network' || err === 'audio-capture') && urgentListenHeardLen(pending) >= 2) {
          clearUrgentTimers();
          urgent.listening = false;
          urgent.rec = null;
          urgent.gotFinal = true;
          urgentAbortRec(rec);
          finishUrgentQuickListen(pending);
          return;
        }
        // v2.17.28: 조기 실패·늦은 빈 실패·일시 network 는 최대 2회 자동 재시도 (not-allowed 등은 재시도 안 함)
        if (urgentListenTryRetry(err)) return;
        if (err === 'aborted') return;
        clearUrgentTimers();
        urgent.listening = false;
        urgent.rec = null;
        if (err === 'no-speech') {
          // v2.17.8: 아무 말도 못 들었으면 '다시 말하기' 버튼을 바로 누를 수 있게 직접 입력 단계로 (재시도 표시)
          // v2.17.19: 내비 안내·잡음뿐이었으면 그에 맞는 안내
          // v2.17.30: 소리는 들렸는데 글자가 안 잡혔으면 그 원인을 짚어 준다
          if (urgent.noiseOnly) urgentQuickSetStatus(X.SPEECH_NOISE_ONLY_TEXT);
          else if (urgent.smallVoice) urgentQuickSetStatus(URGENT_RETRY_SMALL_STATUS);
          else urgentQuickSetStatus(URGENT_RETRY_STATUS);
          urgentQuickShowStep('input');
          urgentDiagShow();   // v2.17.25: '잘 안 들렸어요' / '내비 소리' 상태 — 원인 진단 한 줄 표시
          return;
        }
        urgentQuickSetStatus(communityRecErrorText(err));
        urgentQuickShowStep('input');
        urgentDiagShow();   // v2.17.25: 오류 상태 — 원인 진단 한 줄 표시
      };
      rec.onend = function () {
        if (urgent.rec !== rec) return;
        if (urgent.listening) {
          var pending = urgentListenPendingText();
          urgent.listening = false;
          urgent.rec = null;
          // v2.25.5: 이번 세션에서 덩어리가 확정됐으면 확인 단계로 끝내지 않고 220ms 뒤 자동으로 이어 듣기 (침묵 타이머는 그대로 살려 둔다)
          if (segGotFinal && urgentListenHeardLen(pending) >= 2) {
            urgent.gotFinal = true;
            if (urgentAccumCanContinue()) { scheduleUrgentContinue(); return; }
            clearUrgentTimers();
            finishUrgentQuickListen(pending);
            return;
          }
          if (segGotFinal) {
            // 1글자 잡음만 확정됨 — 누적을 비우고 아래 기존 재시도 흐름(2자 미만 → 보통 재시도)으로
            urgent.accumText = '';
            urgent.accumChunks = 0;
            urgent.gotFinal = false;
          }
          // v2.25.5: 이어 듣기 세션이 새 말 없이 끝났는데 앞 덩어리가 있으면 앞말을 버리지 않는다
          if (urgent.accumText && urgentListenHeardLen(urgent.accumText) >= 2) {
            urgent.gotFinal = true;
            if (urgentAccumCanContinue() && urgent.silenceAt && (urgent.silenceAt - Date.now()) > 200) { scheduleUrgentContinue(); return; }
            clearUrgentTimers();
            finishUrgentQuickListen(pending);
            return;
          }
          clearUrgentTimers();
          if (!urgent.gotFinal && urgentListenHeardLen(pending) >= 2) {
            urgent.gotFinal = true;
            finishUrgentQuickListen(pending);
          } else if (urgentListenTryRetry((urgent.diag && urgent.diag.lastError) ? urgent.diag.lastError : 'ended')) {
            return;   // v2.17.28: 말 없이 끝난 빈 onend 도 재시도 — 650ms 뒤 최대 2회 (직전 오류 코드가 있으면 그 코드 유지)
          } else {
            // v2.17.8: 너무 짧거나(2자 미만) 못 들었으면 '다시 말하기' 를 바로 누를 수 있게
            // v2.17.19: 내비 안내·잡음뿐이었으면 그에 맞는 안내
            // v2.17.30: 소리는 들렸는데 글자가 안 잡혔으면 그 원인을 짚어 준다
            if (urgent.noiseOnly) urgentQuickSetStatus(X.SPEECH_NOISE_ONLY_TEXT);
            else if (urgent.smallVoice) urgentQuickSetStatus(URGENT_RETRY_SMALL_STATUS);
            else urgentQuickSetStatus(URGENT_RETRY_STATUS);
            urgentQuickShowStep('input');
            urgentDiagShow();   // v2.17.25: 빈 onend 실패 상태 — 원인 진단 한 줄 표시
          }
        }
      };
      rec.onstart = function () {
        if (urgent.rec !== rec) return;
        urgent.listenStartedAt = Date.now();   // 실제 마이크가 켜진 순간부터 이번 시도의 경과를 센다
        if (urgent.diag) urgent.diag.onstart = true;   // v2.17.25: 진단 — onstart 발생 여부
        // v2.25.6: 🎧 네이티브가 헬멧 블루투스 마이크(SCO)로 듣고 있으면 상태 문구·힌트 표시
        urgent.bluetoothMic = !!(rec && rec.bluetooth);
        urgentBtHintSet(urgent.bluetoothMic);
        urgentQuickSetStatus(isContinuation ? urgentListenBtContinueStatus(urgent.bluetoothMic) : urgentListenBtStatus(rec, urgentListenRetryStatusText(retryAttempt)));
      };
      // v2.17.30: 마이크 내장 이벤트 — getUserMedia 없이 "들리는지"를 실시간으로 보여 준다(마이크 점유 충돌 0)
      rec.onaudiostart = function () {
        if (urgent.rec !== rec) return;
        urgent.heardAudio = true;
        if (urgent.diag) urgent.diag.audio = true;
        if (!urgent.listenStage) urgentStageSet('prep');
      };
      rec.onsoundstart = function () {
        if (urgent.rec !== rec) return;
        urgent.heardSound = true;
        urgent.heardSoundAny = true;
        urgent.lastSoundAt = Date.now();
        if (urgent.diag) urgent.diag.sound = true;
        if (urgent.listenStage !== 'speech') urgentStageSet('sound');
      };
      rec.onspeechstart = function () {
        if (urgent.rec !== rec) return;
        urgent.heardSpeech = true;
        urgent.heardSpeechAny = true;
        urgent.lastSpeechAt = Date.now();
        if (urgent.diag) urgent.diag.speech = true;
        urgentStageSet('speech');
        if (urgent.accumText) scheduleUrgentSilence(URGENT_SILENCE_MS);   // v2.25.5: 이어 듣기 중 새 음성이 들리면 침묵 타이머를 다시 건다
      };
      rec.onspeechend = function () {
        if (urgent.rec !== rec) return;
        urgent.lastSpeechAt = Date.now();
      };
      rec.onsoundend = function () {
        if (urgent.rec !== rec) return;
        if (urgent.listenStage === 'sound') urgentStageSet('quiet');   // 소리만 들리다 멈춤 — 아직 듣고 있음을 알린다
      };
      rec.onaudioend = function () {
        if (urgent.rec !== rec) return;
      };
      urgent.listenStartedAt = Date.now();
      // v2.17.8: 제스처 핸들러 안에서 rec.start() 를 최대한 먼저 부른다 — DOM 갱신·타이머 등록은 그 뒤
      rec.start();
    } catch (e) {
      urgent.listening = false;
      urgent.rec = null;
      urgentDiagNoteError('start-failed');   // v2.17.25: rec.start() 예외도 진단에 남긴다
      urgentQuickSetStatus(URGENT_MIC_START_FAIL_STATUS);   // v2.17.26: 말로만 다시
      urgentQuickShowStep('input');
      urgentDiagShow();
      return;
    }
    var maxWait = URGENT_MAX_LISTEN_MS;
    if (urgent.listenFirstAt > 0) {
      var leftTotal = URGENT_LISTEN_TOTAL_MAX_MS - (Date.now() - urgent.listenFirstAt);
      if (leftTotal < maxWait) maxWait = Math.max(1000, leftTotal);   // v2.25.5: 자동 이어 듣기 전체 상한(45초)까지만
    }
    urgentArmMaxTimer(maxWait);   // v2.17.30: 말이 이어지면 20초 → 30초까지 5초씩 연장
    urgentQuickShowStep('listening');
    urgentQuickSetStatus(isContinuation ? urgentListenBtContinueStatus(urgent.bluetoothMic) : urgentListenBtStatus(rec, urgentListenRetryStatusText(retryAttempt)));
    urgentStageSet('prep');   // v2.17.30: 마이크 준비 중… → 소리 들림 → 말 알아듣는 중
  }

  // v2.17.23: 말로 들은 결과(finishUrgentQuickListen)는 autoSubmit: true — 안전 조건이 모두 맞으면 묻지 않고 바로 게시한다.
  // v2.17.24: voice: true 를 함께 넘겨 성공 시 "○○ 단속 중, 올렸습니다." 음성 안내를 낸다.
  // v2.17.25: 성공(들은 결과 처리) 시 진단 한 줄은 숨김·초기화
  function finishUrgentQuickListen(text) {
    urgent.listening = false;
    var recOld = urgent.rec;
    urgent.rec = null;
    urgent.continueToken = (urgent.continueToken || 0) + 1;   // v2.25.5: 남은 이어 듣기 재시작 예약 무효화
    _urgListenContinue = false;
    if (recOld) urgentAbortRec(recOld);   // v2.25.5: 확정 시 듣고 있던 마이크를 반드시 끈다
    clearUrgentTimers();
    urgent.silenceAt = 0;
    urgentDiagReset();
    urgentStageSet('');   // v2.17.30: 실시간 단계 줄 숨김
    urgentBtHintSet(false);   // v2.25.6: 헬멧 마이크 힌트 숨김
    setUrgentQuickDraft(text, { autoSubmit: true, voice: true });
  }

  // v2.17.23: 말로 자동 게시 안전 조건 — 하나라도 어긋나면 확인/입력 단계에 멈추고 절대 자동 게시하지 않는다.
  //   ① 초안 파싱 ok + 본문 4자 이상 ② 30초 쿨다운 0 ③ 올리는 중 아님 ④ #urgentSheet 열림 ⑤ 잡음만 아님 + 내비 안내 상투어 아님
  //   v2.25.5: 장소 2자 강제 조건 삭제 — 행정동 없는 일반 긴급 공시도 4자 이상이면 자동 게시
  function urgentCanAutoSubmit(clean) {
    if (urgent.noiseOnly) return false;
    if (!clean || X.looksLikeNavAnnouncement(clean)) return false;
    if (!urgent.draftInfo || urgent.draftInfo.ok !== true) return false;
    if (String(urgent.draftInfo.body || '').replace(/\s+/g, '').length < 4) return false;
    if (urgentCooldownRemainingMs() > 0) return false;
    if (urgent.submitting) return false;
    var sheet = $('urgentSheet');
    if (!sheet || sheet.hidden) return false;
    return true;
  }

  // v2.17.24: 확인 버튼 제거 — 말로 들은 결과(voice)도, 예전 직접 입력도 장소가 맞고 쿨다운 0이면 즉시 게시한다.
  //   · 쿨다운 중이면 올리지 않고 상태 문구에 남은 시간을 1초마다 갱신
  //   · v2.17.26: 직접 입력 칸·'이대로' 제거 — 이제 말로 들은 결과(voice)만 들어온다
  //   · 말로 들은 결과가 자동 게시 안전 조건(urgentCanAutoSubmit)을 못 갖추면 기존 확인/입력 단계에 멈춘다
  function setUrgentQuickDraft(text, opts) {
    var autoSubmit = !!(opts && opts.autoSubmit === true);
    var fromVoice = !!(opts && opts.voice === true);
    var clean = dedupeUrgentTranscript(A.cleanLine(text, COMMUNITY_MAX_BODY));
    urgent.draft = clean;
    urgent.draftInfo = urgentParseSpeech(clean);
    if (!clean || !urgent.draftInfo.ok) {
      urgentQuickSetStatus(URGENT_NEED_CONTENT_STATUS);   // v2.25.5: '단속 중'을 강요하지 않는다
      urgentQuickShowStep('input');
      return;
    }
    // 다듬은 본문(말한 그대로 · v2.25.5: '단속 중' 자동 추가 없음)을 미리보기·저장에 쓴다
    urgent.draft = urgent.draftInfo.body;
    // v2.17.24: 쿨다운 중 — 확인 버튼이 없으므로 상태 문구에 남은 시간을 1초마다 갱신
    if (urgentCooldownRemainingMs() > 0) {
      urgentQuickSetStatus(urgentCooldownMessage(urgentCooldownRemainingMs()));
      urgentQuickShowStep('input');
      startUrgentCooldownTimer();
      return;
    }
    // v2.17.8: 지명 보정은 정밀 매칭일 때만 하고, 보정한 경우에만 상태문구에 들린 원문을 살짝 남겨 확인할 수 있게 한다
    urgentQuickSetStatus(urgentCooldownReadyStatus());
    urgentQuickShowStep('confirm');
    // v2.17.23: 말로 들은 결과가 안전 조건을 모두 갖추면 “올릴까요?” 묻기·확인 듣기 없이 즉시 게시
    if (autoSubmit && fromVoice) {
      if (urgentCanAutoSubmit(clean)) {
        urgentQuickConfirmClick({ autoSubmit: true });
        return;
      }
      scheduleUrgentConfirmAsk();   // 안전 조건이 안 맞을 때만 남는 안전망: “○○ 단속 중, 올릴까요? 올려 또는 취소라고 말씀하세요.”
      return;
    }
    scheduleUrgentConfirmAsk();
  }

  // v2.17.26: 🎤 눌러서 말하기 (긴급 시트 가운데 동그란 버튼) — click(user gesture) 안에서 말하기 시작
  //   · 이미 듣는 중이면 중복 시작하지 않는다 · 확인 단계(안오는 안전망)에서는 “다시 말하기”와 같이 확인을 다시 묻는다
  function onUrgentQuickSpeakBtnClick() {
    if (urgent.submitting) return;
    if (urgent.step === 'confirm' && urgent.draft) {
      urgentQuickSetHeard('');
      urgentQuickSetStatus(urgentCooldownReadyStatus());
      scheduleUrgentConfirmAsk();
      return;
    }
    if (urgent.listening) return;
    startUrgentQuickListen('speakBtn');
  }

  // v2.25.5: 초록 [✅ 다 말했어요] 버튼 — 누르는 즉시 지금까지 누적한 말로 확정 (재시작 예약·타이머 전부 무효화)
  function onUrgentQuickDoneClick() {
    if (urgent.submitting || urgent.step !== 'listening') return;
    var full = urgentListenPendingText();
    if (urgentListenHeardLen(full) >= 2) {
      finishUrgentQuickListen(full);
      return;
    }
    stopUrgentQuickListen();
    urgentQuickSetStatus(URGENT_RETRY_STATUS);
    urgentQuickShowStep('input');
    urgentDiagShow();
  }

  /* ── v2.17.19 🎤 긴급 “올릴까요?” 말로 확인 — 손 안 대고 “올려/취소” ──
   *  · 확인 시트가 뜨면(쿨다운 0) 잠깐 뒤 speak() 로 “○○ 단속 중, 올릴까요? 올려 또는 취소라고 말씀하세요.”
   *  · 말이 끝나면(onDone) 최대 URGENT_CONFIRM_LISTEN_MS = 6.5초(확인 대답) 확인 대답을 듣는다.
   *    - 긍정(응·어·네·예·올려·보내·확인·맞아·그래·고·전송) → 기존 urgentQuickConfirmClick() 그대로 실행
   *      (30초 쿨다운 · 지역 범위 접두 · 푸시 발송 경로 100% 동일)
   *    - 부정(아니·취소·그만·닫아·하지마·말고) → 시트 닫기 + “취소했어요.”
   *    - “다시” → 다시 말하기(startUrgentQuickListen)
   *    - 무응답·인식 실패 → 자동으로 올리거나 닫지 않고 확인 시트에 그대로 멈춰 손으로 누를 수 있게 안전 대기
   *  · 쿨다운 중에는 묻지 않는다 · 확인/다시 말하기/취소 버튼을 누르면 진행 중인 듣기를 즉시 멈춘다(_urgentConfirmToken 가드)
   */

  function urgentConfirmAskPhrase() {
    var body = String(urgent.draft || '').trim();
    return (body ? body + ', ' : '') + '올릴까요? 올려 또는 취소라고 말씀하세요.';
  }

  function clearUrgentConfirmTimers() {
    if (_urgConfirmAskTimer) { try { clearTimeout(_urgConfirmAskTimer); } catch (e) {} _urgConfirmAskTimer = null; }
    if (_urgConfirmHandoffTimer) { try { clearTimeout(_urgConfirmHandoffTimer); } catch (e1) {} _urgConfirmHandoffTimer = null; }
    if (_urgConfirmRetryTimer) { try { clearTimeout(_urgConfirmRetryTimer); } catch (e2) {} _urgConfirmRetryTimer = null; }
    if (_urgConfirmMaxTimer) { try { clearTimeout(_urgConfirmMaxTimer); } catch (e3) {} _urgConfirmMaxTimer = null; }
  }

  function stopUrgentConfirmListen() {
    urgent.confirmListening = false;
    var rec = urgent.confirmRec;
    urgent.confirmRec = null;
    if (rec) { try { if (rec.stop) rec.stop(); } catch (e) {} }
  }

  // 진행 중인 확인 묻기·듣기를 모두 취소하고 토큰을 올려 늦게 오는 onDone/onresult/onend 를 무시한다
  function cancelUrgentConfirmFlow() {
    urgent.confirmToken = (urgent.confirmToken || 0) + 1;
    clearUrgentConfirmTimers();
    stopUrgentConfirmListen();
    urgent.confirmRetried = false;   // v2.17.21: 새로 묻는 확인은 자동 재시도 1회 다시 허용
    urgent.confirmStartedAt = 0;
  }

  // 무응답·인식 실패: 자동으로 올리거나 닫지 않는다 — 확인 시트에 그대로 멈춰 손으로 누를 수 있게 안내만 바꾼다
  // v2.17.21: err 가 not-allowed(마이크 권한 차단) 등이면 다른 안내를 보여 준다 (인자 하나로도 동작)
  function urgentConfirmNoResponse(token, err) {
    if (token !== urgent.confirmToken) return;
    clearUrgentConfirmTimers();
    urgent.confirmListening = false;
    var rec = urgent.confirmRec;
    urgent.confirmRec = null;
    if (rec) { try { if (rec.stop) rec.stop(); } catch (e) {} }
    urgentQuickSetHeard('');
    var sheet = $('urgentSheet');
    if (!sheet || sheet.hidden) return;
    if (urgent.step !== 'confirm' || urgent.submitting) return;
    if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture' || err === 'language-not-supported') {
      urgentQuickSetStatus(URGENT_CONFIRM_MIC_BLOCKED_STATUS);
      return;
    }
    urgentQuickSetStatus(URGENT_CONFIRM_NO_RESPONSE_STATUS);
  }

  // v2.17.21: 확인 듣기 시작 1.2초 안의 일시 오류·빈 onend 는 300ms 뒤 딱 1회 자동 재시도(confirmRetried 가드).
  //   not-allowed·service-not-allowed·audio-capture·language-not-supported 는 재시도하지 않고 명확한 안내로 안전 대기.
  function urgentConfirmFailed(token, err) {
    if (token !== urgent.confirmToken) return;
    var rec = urgent.confirmRec;
    var early = urgent.confirmStartedAt > 0 && (Date.now() - urgent.confirmStartedAt) < URGENT_CONFIRM_EARLY_FAIL_MS;
    var hardBlock = (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture' || err === 'language-not-supported');
    if (early && !hardBlock && !urgent.confirmRetried) {
      urgent.confirmRetried = true;
      clearUrgentConfirmTimers();
      urgent.confirmListening = false;
      urgent.confirmRec = null;
      if (rec) { try { if (rec.stop) rec.stop(); } catch (e) {} }
      urgentQuickSetStatus(URGENT_CONFIRM_RETRYING_STATUS);
      _urgConfirmRetryTimer = setTimeout(function () {
        _urgConfirmRetryTimer = null;
        if (token !== urgent.confirmToken) return;
        startUrgentConfirmListen(token);
      }, URGENT_CONFIRM_RETRY_MS);
      return;
    }
    urgentConfirmNoResponse(token, err);
  }

  function urgentConfirmVerdictOfResult(result, allowShort) {
    if (!result) return '';
    var len = X.speechAlternativeCount(result);
    for (var i = 0; i < len; i++) {
      var alt = null;
      try { alt = result[i]; } catch (e2) { alt = null; }
      if (!alt) continue;
      var v = X.classifyUrgentConfirm(alt.transcript, { allowShort: allowShort });
      if (v) return v;
    }
    return '';
  }

  function urgentConfirmHeardText(result) {
    if (!result) return '';
    try {
      var best = X.pickBestSpeechAlternative(result, 'urgent');
      if (best) return best;
    } catch (e) {}
    try {
      var raw = (result[0] && result[0].transcript != null) ? String(result[0].transcript) : '';
      return raw.replace(/\s+/g, ' ').trim();
    } catch (e2) { return ''; }
  }

  function urgentHandleConfirmVerdict(verdict, token) {
    if (token !== urgent.confirmToken) return;
    if (!verdict) return;
    urgent.confirmToken = (urgent.confirmToken || 0) + 1;   // 뒤늦게 오는 onend/onresult 무시
    clearUrgentConfirmTimers();
    urgent.confirmListening = false;
    var rec = urgent.confirmRec;
    urgent.confirmRec = null;
    if (rec) { try { if (rec.stop) rec.stop(); } catch (e) {} }
    if (verdict === 'yes') {
      urgentQuickConfirmClick({ autoSubmit: true });   // 기존 등록 경로 100% 재사용 (30초 쿨다운 · 지역 접두 · 푸시) · 성공 "○○ 단속 중, 올렸습니다." 안내
    } else if (verdict === 'retry') {
      // v2.17.28: 확인 듣기를 막 멈춘 직후 새 인식기를 바로 겹쳐 켜지 않도록 여유(400ms)를 둔 뒤 시작한다
      urgentListenStartAfterGap('retry', URGENT_LISTEN_RESTART_GAP_MS);
    } else if (verdict === 'no') {
      closeUrgentSheet();
      toast('취소했어요.');
    }
  }

  function startUrgentConfirmListen(token) {
    if (token !== urgent.confirmToken) return;
    var sheet = $('urgentSheet');
    if (!sheet || sheet.hidden) return;
    if (urgent.step !== 'confirm' || !urgent.draft || urgent.submitting) return;
    if (urgentCooldownRemainingMs() > 0) return;
    if (!speechRecognitionAvailable()) return;
    stopUrgentConfirmListen();
    var rec = null;
    try {
      rec = newSpeechRecognition();
      rec.lang = 'ko-KR';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 5;   // v2.17.19: 확인 대답도 후보 5개 중에서
      rec.silenceMs = 2200;   // v2.25.4: 확인 대답(올려/취소)은 짧은 대답이라 2.2초 그대로 유지
      urgent.confirmRec = rec;
      urgent.confirmListening = true;
      urgent.confirmStartedAt = Date.now();
      urgentQuickSetHeard('');
      urgentQuickSetStatus(URGENT_CONFIRM_STARTING_STATUS);
      rec.onstart = function () {
        if (token !== urgent.confirmToken || urgent.confirmRec !== rec) return;
        urgent.confirmStartedAt = Date.now();   // 실제 마이크가 켜진 순간부터 조기 실패를 센다
        urgentQuickSetStatus(URGENT_CONFIRM_LISTEN_STATUS);
      };
      rec.onresult = function (ev) {
        if (token !== urgent.confirmToken || urgent.confirmRec !== rec) return;
        try {
          var list = (ev && ev.results) || [];
          var start = (ev && typeof ev.resultIndex === 'number' && ev.resultIndex >= 0) ? ev.resultIndex : 0;
          var heard = '';
          for (var i = 0; i < list.length; i++) {
            var r = null;
            try { r = list[i]; } catch (eR) { r = null; }
            if (!r) continue;
            var h = urgentConfirmHeardText(r);
            if (h && !heard) heard = h;
            if (i < start) continue;   // v2.17.21: resultIndex 이전 결과는 들린 말 표시에만 쓰고 판정은 반복하지 않는다
            // final 이면 한 글자 긍정(응·어·네·예·고·ㄱ·해)도 받아들이고, interim 은 확실한 말(올려·올리기·취소…)만 먼저 처리
            var verdict = urgentConfirmVerdictOfResult(r, !!r.isFinal);
            if (verdict) {
              if (h) urgentQuickSetHeard('들린 말: “' + h + '”');
              urgentHandleConfirmVerdict(verdict, token);
              return;
            }
          }
          // v2.17.21: 듣는 중간 말도 실시간으로 보여 준다 — 아직 판정이 안 난 말('올…', '올려주…')도 화면에 표시
          if (heard) urgentQuickSetHeard('들린 말: “' + heard + '”');
        } catch (e) {}
      };
      rec.onerror = function (ev) {
        if (token !== urgent.confirmToken || urgent.confirmRec !== rec) return;
        var err = (ev && ev.error) ? ev.error : 'unknown';
        urgentConfirmFailed(token, err);
      };
      rec.onend = function () {
        if (token !== urgent.confirmToken || urgent.confirmRec !== rec) return;
        if (urgent.confirmListening) urgentConfirmFailed(token, 'ended');
      };
      rec.start();
    } catch (e) {
      urgentConfirmFailed(token, 'start-failed');
      return;
    }
    _urgConfirmMaxTimer = setTimeout(function () {
      urgentConfirmNoResponse(token);
    }, URGENT_CONFIRM_LISTEN_MS);
  }

  function scheduleUrgentConfirmAsk() {
    cancelUrgentConfirmFlow();
    if (!speechRecognitionAvailable()) return;   // 음성 인식을 못 쓰는 기기에서는 손으로 확인
    var token = urgent.confirmToken;
    _urgConfirmAskTimer = setTimeout(function () {
      _urgConfirmAskTimer = null;
      if (token !== urgent.confirmToken) return;
      var sheet = $('urgentSheet');
      if (!sheet || sheet.hidden) return;
      if (urgent.step !== 'confirm' || !urgent.draft || urgent.submitting) return;
      if (urgentCooldownRemainingMs() > 0) return;
      var startHandoff = function () {
        // v2.17.21: TTS 스피커 꼬리·오디오 포커스가 풀릴 시간을 주고 350ms 뒤 마이크를 켠다 (안드로이드 크롬 충돌 방지)
        if (_urgConfirmHandoffTimer) { try { clearTimeout(_urgConfirmHandoffTimer); } catch (e0) {} _urgConfirmHandoffTimer = null; }
        _urgConfirmHandoffTimer = setTimeout(function () {
          _urgConfirmHandoffTimer = null;
          if (token !== urgent.confirmToken) return;
          startUrgentConfirmListen(token);
        }, URGENT_CONFIRM_HANDOFF_MS);
      };
      var spoke = speak(urgentConfirmAskPhrase(), {
        onDone: function () {
          if (token !== urgent.confirmToken) return;
          startHandoff();
        }
      });
      if (!spoke) {
        // v2.17.21: autoSpeak 꺼짐·TTS 미지원으로 묻는 소리가 없어도 확인 화면이 블랙박스가 되지 않게
        //   지금 무엇을 하면 되는지 솔직히 보여 주고, 말로 확인 듣기는 시도한다.
        urgentQuickSetStatus(URGENT_CONFIRM_NO_TTS_STATUS);
        startHandoff();
      }
    }, URGENT_CONFIRM_ASK_DELAY_MS);
  }

  // 긴급 글 저장 (체험 모드 / Supabase). 성공하면 { ok:true, urgentSaved } 를 돌려준다.
  async function postUrgentPost(opts) {
    var body = dedupeUrgentTranscript(A.cleanLine(opts && opts.body, COMMUNITY_MAX_BODY));
    var place = dedupeUrgentTranscript(A.cleanLine(opts && opts.place, 20));
    var nickname = currentCommunityNickname() || '라이더';
    var info = urgentParseSpeech(body);
    if (!info.ok) return { ok: false, needPlace: true, message: '긴급하게 알릴 내용을 4자 이상 적어 주세요' };
    body = info.body;
    if (!place) place = info.place;
    place = urgentRegionWithScope(place);   // v2.17.15: 올리는 사람의 기본 지역 범위를 앞에 붙인다
    if (urgentCooldownRemainingMs() > 0) return { ok: false, message: urgentCooldownMessage(urgentCooldownRemainingMs()) };
    // v2.18.1: 같은 지역 + 같은 문구는 30초 안에 두 번 올릴 수 없다 (10초 쿨다운보다 길게 중복 방지 · 다른 장소·다른 문구는 10초 만에 바로)
    var dupMs = urgentDuplicateRemainingMs(place, body);
    if (dupMs > 0) return { ok: false, message: urgentDuplicateMessage(dupMs) };

    if (cloudConfigured()) {
      place = urgentRegionWithScope(place);   // v2.17.15: 내 기본 지역 범위를 앞에 붙여 저장 ('온의동 사거리' → '춘천 온의동 사거리')
    var senderScope = viewerRegionScope();
    var payload = { category: '단속 주의', region: place, body: body, nickname: nickname, photo_url: '', urgent: true, urgent_token: communityDeviceToken() };
      var res = await supaFetch(C.insertCommunityPostRequest(cloudConfig(), payload));
      var urgentSaved = true;
      if (!res.ok && isServerUrgentRateLimited(res)) {
        if (/같은 내용의 긴급 알림|30초 안에 다시 올릴 수 없어요/.test(cloudCommunityErrorMessage(res))) {
          return { ok: false, message: cloudCommunityErrorMessage(res) };
        }
        return { ok: false, message: '긴급 알림은 10초에 1번만 올릴 수 있어요' };
      }
      if (!res.ok && isMissingUrgentColumn(res)) {
        // 서버에 urgent 컬럼이 아직 없으면: 긴급 표시를 버리고 일반 글로라도 올린다 (앱이 죽지 않게)
        state.urgentColumnMissing = true;
        urgentSaved = false;
        var plain = { category: '단속 주의', region: place, body: body, nickname: nickname, photo_url: '' };
        res = await supaFetch(C.insertCommunityPostRequest(cloudConfig(), plain));
      }
      if (!res.ok) return { ok: false, message: '올리지 못했어요: ' + C.apiErrorMessage(res.status, res.json) };
      recordUrgentPosted(place, body);
      urgent.ownPending = { body: body, nickname: nickname, at: Date.now() };
      // v2.25.13: 🔇 이 기기에서 올린 긴급 글 id 를 기억 — 보낸 폰(인앱·웹푸시·서비스워커·전경 서비스)에서 다시 울리지 않는다
      var ownUrgentRow = null; try { ownUrgentRow = C.parseInsertedRow(res && res.json); } catch (eOwn) { ownUrgentRow = null; }
      if (ownUrgentRow && ownUrgentRow.id) rememberOwnUrgentId(ownUrgentRow.id);
      // v2.16.3: Database Webhook 이 안 불리는 경우를 대비해 앱에서도 send-urgent-push 직접 호출 (fire-and-forget)
      if (urgentSaved) sendUrgentPushDirect(urgentPushRecordFromInsert(res, payload, { region: place, body: body, nickname: nickname, scope: senderScope }));
      await loadCommunity({ silent: true });
      return { ok: true, urgentSaved: urgentSaved, message: urgentSaved ? '' : '지금 서버에 긴급 기능이 아직 준비되지 않아 일반 글로 올렸어요.' };
    }

    // 체험 모드 (이 기기에만 저장)
    var post = normalizeDemoPost({
      id: 'demo-post-' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      category: '단속 주의', region: place, body: body, nickname: nickname,
      photoId: '', likes_count: 0, comments: [], report_count: 0, hidden: false,
      urgent: true, created_at: new Date().toISOString(), demo: true
    });
    if (!post) return { ok: false, message: '내용을 확인해 주세요' };
    if (!state.community || !Array.isArray(state.community.posts)) state.community = communitySeed();
    var prev = state.community.posts.slice();
    state.community.posts.unshift(post);
    if (state.community.posts.length > 100) state.community.posts = state.community.posts.slice(0, 100);
    if (!saveCommunityDemo()) {
      state.community.posts = prev;
      return { ok: false, message: '저장 공간이 부족해 올리지 못했어요' };
    }
    state.communitySource = 'demo';
    state.communityLastTopId = post.id;
    recordUrgentPosted(place, body);
    urgent.ownPending = { body: body, nickname: nickname, at: Date.now() };
    rememberOwnUrgentId(post.id);   // v2.25.13: 🔇 내가 올린 긴급 글 id — 보낸 폰에서 다시 울리지 않는다
    renderCommunity();
    maybeAlertUrgentPost();   // 내가 올린 글이므로 소리 없이 읽음 처리만 된다
    return { ok: true, urgentSaved: true, message: '' };
  }

  async function urgentQuickConfirmClick(opts) {
    if (urgent.submitting) return;   // v2.16.4: 올리는 중 두 번 눌러도 한 번만
    var autoSubmit = !!(opts && opts.autoSubmit === true);   // v2.17.23: 말로 자동 게시 · v2.17.24: 직접 입력('이대로') 즉시 게시도 true (성공 음성 안내)
    cancelUrgentConfirmFlow();       // v2.17.19: 말로 확인 듣는 중에 손으로 눌러도 즉시 중단
    var btn = $('urgentQuickConfirm');   // v2.17.24: 화면에서 제거된 버튼 — 아래 갱신은 모두 if (btn) 로 안전 처리
    // v2.16.4: 아직 "듣는 중"이면 누르는 즉시 듣기를 멈추고, 지금까지 들린 말로 바로 올린다.
    // (기존에는 듣는 동안 확인 버튼이 disabled 라 아무리 두들겨도 안 눌렸다)
    if (urgent.listening) {
      var heard = urgentListenPendingText();
      stopUrgentQuickListen();
      if (heard) {
        var heardInfo = urgentParseSpeech(heard);
        if (heardInfo.ok) {
          urgent.draft = heardInfo.body;
          urgent.draftInfo = heardInfo;
        }
      }
    }
    var text = urgent.draft || '';   // v2.17.26: 직접 입력 칸 제거 — 말로 들은 초안(urgent.draft)만 쓴다
    var info = urgentParseSpeech(text);
    if (!info.ok) {
      var emptyAll = !String(text || '').trim() && !(urgent.draft || '').trim();
      urgent.draft = A.cleanLine(text, COMMUNITY_MAX_BODY);
      if (emptyAll && urgent.step === 'input') {
        // v2.17.21: 장소가 비어 있는데 확인을 누른 경우 — 무엇을 해야 하는지 분명히 안내 + 가벼운 진동
        urgentQuickSetStatus(URGENT_EMPTY_CONFIRM_STATUS);
        urgentQuickShowStep('input');
        urgentTapHaptic(24);
        return;
      }
      urgentQuickSetStatus(URGENT_NEED_CONTENT_STATUS);   // v2.25.5
      urgentQuickShowStep('input');
      return;
    }
    var wait = urgentCooldownRemainingMs();
    if (wait > 0) {
      urgentQuickSetStatus(urgentCooldownMessage(wait));
      toast(urgentCooldownMessage(wait));
      refreshUrgentConfirmButton();
      startUrgentCooldownTimer();
      return;
    }
    urgent.submitting = true;
    if (btn) { btn.disabled = true; btn.textContent = '올리는 중…'; }
    urgentQuickSetStatus('올리는 중…');
    try {
      var res = await postUrgentPost({ place: info.place, body: info.body, source: 'quick' });
      if (!res.ok) {
        // v2.17.24: 확인 버튼이 없으므로 실패하면 입력 단계로 돌아간다 (v2.17.26: 직접 입력 칸 제거 — “다시 말하기”·🎤 말하기로만)
        urgentQuickSetStatus(res.message || '올리지 못했어요');
        urgentQuickShowStep('input');
        return;
      }
      closeUrgentSheet();
      // v2.17.24: 성공 안내 통일 — 토스트·음성 모두 "○○ 단속 중, 올렸습니다." (뒤 부연 없음 · 예: "석사동 사거리 단속 중, 올렸습니다.")
      var okMsg = info.body + ', 올렸습니다.';
      toast(res.urgentSaved === false ? res.message : okMsg);
      if (res.urgentSaved !== false) speak(okMsg, { force: true });
    } finally {
      urgent.submitting = false;
      if (btn) refreshUrgentConfirmButton();
    }
  }

  function updateCommunityUrgentUI() {
    var btn = $('communityUrgentToggle');
    if (!btn) return;
    var on = !!state.communityUrgent;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
    var st = $('communityUrgentState');
    if (st) st.textContent = on ? '켜짐' : '꺼짐';
    var hint = $('communityUrgentHint');
    if (hint) {
      var keepNote = ' ※ 받는 알림은 [꺼져 있을 때도 긴급 알림 받기]에서 한 번만 켜 두면 계속 유지돼요.';
      hint.textContent = (on
        ? '🚨 긴급 켜짐 — 다른 라이더 폰에서 큰 소리로 알려드려요. 내용은 4자 이상 — 장소(사거리·동)나 단속 중이라는 말을 그대로 적으면 그대로 전해져요. 30분 뒤 자동 만료 · 10초에 1번.'
        : '켜면 다른 라이더 폰에서 큰 소리로 알려드려요. 30분 뒤 자동 만료 · 10초에 1번만 올릴 수 있어요. 내용은 4자 이상 — 장소(사거리·동)를 넣으면 더 잘 전해져요.') + keepNote;
    }
  }

  function setCommunityUrgent(on) {
    state.communityUrgent = !!on;
    if (state.communityUrgent) {
      state.communityCat = '단속 주의';
      var chips = document.querySelectorAll('#communityCats .chip');
      for (var i = 0; i < chips.length; i++) {
        chips[i].classList.toggle('is-active', chips[i].getAttribute('data-cat') === '단속 주의');
      }
    }
    updateCommunityUrgentUI();
  }

  function updateUrgentSoundUI() {
    var el = $('toggleUrgentSound');
    if (!el) return;
    var on = urgentSoundEnabled();
    el.classList.toggle('is-on', on);
    el.setAttribute('aria-checked', on ? 'true' : 'false');
  }

  function updateUrgentFab() {
    var fab = $('urgentQuickBtn');
    if (!fab) return;
    fab.hidden = splashVisible();   // 시작 비밀번호 화면에서만 숨긴다 (모든 화면에서 항상 보임)
  }

  function testUrgentSound() {
    var post = { id: '', urgent: true, category: '단속 주의', region: '온의동 사거리', body: '온의동 사거리 단속 중', nickname: '라이더', created_at: new Date().toISOString() };
    try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) {}
    announceUrgentAlertSpeech(post, startUrgentSpeech);
    toast('긴급 알림 소리를 시험해 봤어요');
  }

  /* ------------------------------------------------------------------ *
   * 📲 꺼져 있을 때도 긴급 알림 받기 — 무료 Web Push (v2.15.0)
   *  - 사장님 요청: 앱이 꺼져 있거나 쿠팡 화면이 떠 있어도 카톡처럼 폰 상단에 알림창이
   *    계속 남아 있고(requireInteraction: true · sw.js push), 🔊 듣기 버튼을 누르면
   *    앱이 열리면서 바로 큰 목소리로 낭독한다.
   *  - 사장님 추가 지시: 알림창은 누르기 전에는 안 사라지고, 누르면 바로 닫힌 뒤
   *    낭독이 끝나면(또는 7초 기준) 빨간 긴급 바도 자동으로 사라진다.
   *  - VAPID 공개 키가 config.js 에 비어 있으면 "푸시 서버 준비 중" 안내만 하고 오류 없음.
   * ------------------------------------------------------------------ */

  var push = {
    subscribed: false,
    ownEndpoint: '',            // v2.25.13: 이 기기의 웹푸시 구독 endpoint — 긴급 글 올릴 때 서버에 excludeEndpoint 로 넘겨 보낸 폰 재울림 0
    busy: false,
    bannerPost: null,
    startTimer: null,
    dismissTimer: null,
    // v2.18.0: 안드로이드 APK — RiderNative 전경 서비스(RiderMonitorService) '배달 중 감시' 상태
    nativeOn: false,
    nativeStatus: null,
    nativeReviveTried: false,   // v2.25.4: 절전 등으로 죽어 있던 감시 서비스를 포그라운드에서 1회만 자동 재기동 (무한 루프 방지)
    nativeForeground: true,     // v2.25.12: 앱이 화면 앞인지 — MainActivity.onPause/onStop 이 __rvNativeAppState(false) 로 내리고, 그때는 WebView 가 긴급 알림을 가로채지 않는다
    batteryAsked: false
  };
  var swReg = null;

  function pushSupported() {
    return typeof navigator !== 'undefined' && ('serviceWorker' in navigator) &&
      (typeof window !== 'undefined' && 'PushManager' in window && 'Notification' in window);
  }

  function notificationPermission() {
    try {
      return (typeof Notification !== 'undefined' && Notification.permission) ? String(Notification.permission) : 'default';
    } catch (e) { return 'default'; }
  }

  function pushVapidKey() {
    var cfg = configDefaults();
    return String((cfg && cfg.vapidPublicKey) || '').trim();
  }

  function pushStateInfo() {
    // v2.18.0: 안드로이드 앱(APK) — Web Push 미지원 대신 RiderMonitorService '배달 중 감시' 로 동작
    if (riderNativePlugin()) {
      if (push.nativeOn) {
        return { key: 'native-on', on: true, state: '켜짐 · 화면 꺼져도 긴급·후면 알림', hint: '켜짐 — 화면이 꺼져도 같은 지역 긴급 단속 알림과 후면 카메라 알림을 폰 알림·진동·음성으로 받아요. 삼성 절전으로 멈추면 [🔋 배터리 제한 없음]을 한 번 눌러 주세요.' };
      }
      return { key: 'native-off', on: false, state: '꺼짐', hint: '켜면 화면이 꺼져도 긴급 단속 알림과 후면 카메라 알림을 폰 알림·진동·음성으로 받아요. 배달 시작 전에 한 번 켜 두세요.' };
    }
    if (!pushSupported()) {
      return { key: 'unsupported', on: false, state: '미지원', hint: '이 브라우저는 꺼져 있을 때 알림(Web Push)을 지원하지 않아요. 안드로이드 크롬(또는 홈 화면에 추가한 앱)에서 열어 주세요.' };
    }
    if (!pushVapidKey()) {
      return { key: 'pending', on: false, state: '준비 중', hint: '푸시 서버 준비 중이에요 — 관리자가 무료 푸시 키(VAPID)를 넣으면 바로 켤 수 있어요.' };
    }
    if (!cloudConfigured()) {
      return { key: 'nocloud', on: false, state: '꺼짐', hint: '서버 연결 후에 켤 수 있어요. 설정 → Supabase 연결을 확인해 주세요.' };
    }
    if (push.subscribed) {
      return { key: 'on', on: true, state: '켜짐', hint: '켜짐 — 앱이 꺼져 있거나 다른 앱을 보고 있어도 긴급 단속 알림이 오면 폰 상단에 알림창이 계속 떠 있어요. 🔊 듣기를 누르면 바로 큰 소리로 읽어 드리고, 읽고 나면 알림창과 빨간 긴급 바가 사라져요.' };
    }
    return { key: 'off', on: false, state: '꺼짐', hint: '켜면 앱이 꺼져 있거나 쿠팡 화면을 보고 있어도 긴급 단속 알림을 폰 상단 알림창으로 받아요. 🔊 듣기를 누르면 앱이 열리며 바로 큰 소리로 읽어 드려요.' };
  }

  function updatePushUI() {
    var info = pushStateInfo();
    var nat = !!riderNativePlugin();
    var pairs = [['pushToggleBtn', 'pushState'], ['settingsPushToggleBtn', 'settingsPushState']];
    for (var i = 0; i < pairs.length; i++) {
      var btn = $(pairs[i][0]);
      if (btn) {
        btn.classList.toggle('is-on', info.on);
        btn.setAttribute('aria-checked', info.on ? 'true' : 'false');
      }
      var st = $(pairs[i][1]);
      if (st) st.textContent = info.state;
    }
    // v2.18.0: APK 안에서는 토글 이름을 '배달 중 감시 (화면 꺼져도 알림)' 로 바꾸고 배터리 제한 해제 버튼을 보여 준다
    var label = nat ? '배달 중 감시 (화면 꺼져도 알림)' : '꺼져 있을 때도 긴급 알림 받기';
    var l1 = $('pushToggleText');
    if (l1) l1.textContent = label;
    var l2 = $('settingsPushToggleText');
    if (l2) l2.textContent = label;
    var b1 = $('nativeBatteryBtn');
    if (b1) b1.hidden = !nat;
    var b2 = $('settingsNativeBatteryBtn');
    if (b2) b2.hidden = !nat;
    var hint = $('pushHint');
    if (hint) hint.textContent = info.hint;
    var shint = $('settingsPushHint');
    if (shint) shint.textContent = info.hint;
    updateOverlayPermUI();   // v2.25.6: APK 전용 — 다른 앱 위 상단 10초 긴급 팝업 권한 카드
  }

  /* ── v2.25.3 🚨 맨 위 상단 10초 오버레이 — 다른 앱 위에 표시(SYSTEM_ALERT_WINDOW) 권한 카드 ──
   *  · APK(네이티브 브리지)에서만 #overlayPermCard 표시
   *  · 상태: `다른 앱 위 팝업: 켜짐 ✅` / `다른 앱 위 팝업: 꺼짐 (캐시워크·티맵 위 10초 표시용)`
   *  · 버튼 `상단 팝업 권한 켜기` → riderNativeCall('openOverlaySettings') → 폰 설정의 '다른 앱 위에 표시' 화면
   *  · 앱으로 돌아오면(visibilitychange) canDrawOverlays 로 다시 확인해 문구를 갱신한다. */
  function overlayPermissionGranted() {
    return !!(push.nativeStatus && push.nativeStatus.overlayGranted);
  }

  function updateOverlayPermUI() {
    var nat = !!riderNativePlugin();
    var card = $('overlayPermCard');
    if (card) card.hidden = !nat;
    if (!nat) return;
    var granted = overlayPermissionGranted();
    var st = $('overlayPermStatus');
    if (st) {
      st.textContent = granted ? '다른 앱 위 팝업: 켜짐 ✅' : '다른 앱 위 팝업: 꺼짐 (캐시워크·티맵 위 10초 표시용)';
      if (st.classList) st.classList.toggle('overlay-perm-on', granted);
    }
    var btn = $('overlayPermBtn');
    if (btn) {
      btn.textContent = granted ? '상단 팝업 권한 켜짐 ✅' : '상단 팝업 권한 켜기';
      btn.disabled = false;
    }
  }

  function refreshOverlayPermission() {
    if (!riderNativePlugin()) return Promise.resolve(null);
    return riderNativeCall('canDrawOverlays', {}).then(function (r) {
      var granted = !!(r && r.granted);
      if (push.nativeStatus) push.nativeStatus.overlayGranted = granted;
      else push.nativeStatus = { overlayGranted: granted };
      updateOverlayPermUI();
      return granted;
    }, function () { return null; });
  }

  async function onOverlayPermBtnClick() {
    if (!riderNativePlugin()) return;
    var granted = overlayPermissionGranted();
    if (granted) { toast('다른 앱 위 팝업이 이미 켜져 있어요 ✅'); return; }
    try {
      var r = await riderNativeCall('openOverlaySettings', {});
      if (r && r.opened) toast('열린 화면에서 [다른 앱 위에 표시]를 켜 주세요');
      else toast('폰 설정 → 앱 → 라이더 보이스 → 다른 앱 위에 표시를 켜 주세요');
    } catch (e) {
      toast('폰 설정 → 앱 → 라이더 보이스 → 다른 앱 위에 표시를 켜 주세요');
    }
  }

  /* ── v2.18.0: APK 전경 서비스(RiderMonitorService) 제어 — 네이티브 브리지가 있을 때만 동작 ── */
  function nativeMonitorConfig() {
    var cc = cloudConfig();
    return {
      supabaseUrl: String((cc && cc.url) || '').trim(),
      supabaseAnonKey: String((cc && cc.anonKey) || '').trim(),
      rearEnabled: !!state.settings.rearAlert,
      urgentEnabled: true,
      alertsEnabled: alertsOn(),   // v2.19.1: 🔔 알림 받기/끄기 마스터 — 꺼짐이면 네이티브 감시 서비스는 긴급·심부름 알림(헤드업·진동·TTS)을 안 내고 본 것만 기록 (후면 카메라 알림은 별도 토글 그대로)
      region: String(state.settings.city || ''),
      radiusM: Number(X.REAR_DEFAULT_RADIUS) || 300   // v2.18.0: 300m 고정
    };
  }

  function refreshNativeMonitorStatus() {
    if (!riderNativePlugin()) return Promise.resolve(null);
    return riderNativeCall('getMonitorStatus', {}).then(function (st) {
      if (st) {
        var wasOn = !!push.nativeOn;   // v2.25.4: 이번 갱신 전에 켜져 있던 것으로 알고 있었는지
        push.nativeOn = !!st.running;   // v2.25.4: running 은 실제 서비스 생존 여부(isServiceRunning)
        push.nativeStatus = st;
        // v2.25.12: 백그라운드 서비스가 이미 알린 긴급 글은 앱을 열었을 때 또 울리지 않는다(같은 글 중복 낭독 방지) — 알림함 기록은 정보방 동기화로 유지
        try {
          var laid = String(st.lastUrgentAlertId || '');
          var lat = Number(st.lastUrgentAlertAt || 0);
          if (laid && lat && (Date.now() - lat) < (30 * 60 * 1000) && !state.urgentRead[laid]) {
            state.urgentRead[laid] = true;
            saveUrgentRead();
          }
        } catch (eSync) {}
        // v2.25.4: 절전·OS 강제 종료로 서비스가 죽었는데 저장값(prefRunning)만 켜져 있으면 포그라운드 복귀 때 조용히 1회만 다시 켠다
        // v2.25.12: 한 번도 직접 끈 적이 없고(monitorUserStopped !== true) 🔔 알림 받기 켜짐 + 위치·알림 권한이 이미 있으면
        //           앱을 열 때 자동으로 감시를 시작한다 — "뒤로 가기만 해 둔 상태에서도 긴급 팝업" 이 토글을 몰라도 동작하게.
        var reviveWanted = (st.prefRunning === true && (wasOn || !!state.settings.rearAlert)) || (st.prefRunning === true && st.monitorUserStopped !== true);
        var autoWanted = (st.prefRunning !== true && st.monitorUserStopped !== true && alertsOn()
          && st.hasLocationPermission === true && st.hasNotificationPermission === true);
        if (!st.running && (reviveWanted || autoWanted) && !push.nativeReviveTried) {
          push.nativeReviveTried = true;
          riderNativeCall('startMonitor', nativeMonitorConfig()).then(function (res) {
            if (res && res.running) { push.nativeOn = true; push.nativeStatus = res; }
            updatePushUI();
            try { updateTrackRecordingUI(); } catch (e0) {}
            try { refreshTrackViews(); } catch (e1) {}
          }, function () {});
        }
      }
      updatePushUI();
      // v2.25.3: getMonitorStatus().overlayGranted 로 다른 앱 위 10초 긴급 팝업 권한 문구도 맞춘다
      updateOverlayPermUI();
      // v2.20.0: 감시 켜짐/꺼짐에 따라 오늘 동선 안내(#trackBgNote · #trackStatusLine)를 맞춘다
      try { updateTrackRecordingUI(); } catch (e) {}
      try { refreshTrackViews(); } catch (e2) {}
      return st;
    }, function () { return null; });
  }

  function syncNativeMonitorConfig() {
    if (!riderNativePlugin() || !push.nativeOn) return;
    try { riderNativeCall('updateMonitorConfig', nativeMonitorConfig()).catch(function () {}); } catch (e) {}
  }

  async function toggleNativeMonitor() {
    if (push.busy) return;
    if (!cloudConfigured()) { toast('서버 연결 후에 켤 수 있어요.'); updatePushUI(); return; }
    push.busy = true;
    try {
      if (push.nativeOn) {
        var offRes = await riderNativeCall('stopMonitor', {});
        push.nativeOn = false;
        push.nativeStatus = offRes || null;
        updatePushUI();
        toast('배달 중 감시를 껐어요');
      } else {
        var res = await riderNativeCall('startMonitor', nativeMonitorConfig());
        if (res && res.running) {
          push.nativeOn = true;
          push.nativeStatus = res;
          push.nativeReviveTried = false;   // v2.25.6: 손으로 다시 켰으니 다음에 또 죽으면 한 번 더 자동 재기동 허용
          updatePushUI();
          toast('이제 화면이 꺼져도 긴급·후면 알림을 받아요');
          if (res.ignoringBatteryOptimizations === false && !push.batteryAsked) {
            push.batteryAsked = true;
            toast('삼성 절전에서도 계속 받으려면 [🔋 배터리 제한 없음]을 한 번 눌러 주세요');
          }
        } else {
          push.nativeOn = false;
          push.nativeStatus = res || null;
          var reason = (res && res.reason) || '';
          if (reason === 'permission_location') toast('위치 권한을 허용해야 화면 꺼짐 감시를 켤 수 있어요. 한 번 더 눌러 권한을 허용해 주세요.');
          else if (reason === 'permission_notifications') toast('알림 권한을 허용해야 긴급 알림을 받을 수 있어요.');
          else toast('배달 중 감시를 켜지 못했어요. 잠시 뒤 다시 시도해 주세요.');
        }
      }
    } catch (e) {
      toast('감시 상태를 바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    } finally {
      push.busy = false;
      updatePushUI();
    }
  }

  async function onNativeBatteryBtnClick() {
    if (!riderNativePlugin()) return;
    try {
      var r = await riderNativeCall('requestIgnoreBatteryOptimizations', {});
      if (r && r.ignoring) toast('이미 배터리 제한이 없어요 — 화면이 꺼져도 계속 감시해요');
      else if (r && r.requested) toast('열린 화면에서 [허용]을 누르면 삼성 절전에서도 계속 받아요');
      else toast('폰 설정 → 배터리 → 백그라운드 사용 제한에서 라이더 보이스를 [제한 없음]으로 바꿔 주세요');
    } catch (e) {
      toast('배터리 설정 화면을 열지 못했어요');
    }
  }

  function urlBase64ToUint8Array(base64String) {
    try {
      var s = String(base64String || '');
      var padding = '='.repeat((4 - s.length % 4) % 4);
      var base64 = (s + padding).replace(/-/g, '+').replace(/_/g, '/');
      var rawData = atob(base64);
      var output = new Uint8Array(rawData.length);
      for (var i = 0; i < rawData.length; i++) output[i] = rawData.charCodeAt(i);
      return output;
    } catch (e) { return null; }
  }

  function ensureServiceWorker() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return Promise.resolve(null);
    if (swReg) return Promise.resolve(swReg);
    if (navigator.serviceWorker.ready && typeof navigator.serviceWorker.ready.then === 'function') {
      return navigator.serviceWorker.ready.then(function (reg) { try { swReg = reg; } catch (e) {} return reg; }).catch(function () { return null; });
    }
    if (typeof navigator.serviceWorker.getRegistration === 'function') {
      return navigator.serviceWorker.getRegistration().then(function (reg) { try { swReg = reg; } catch (e) {} return reg || null; }).catch(function () { return null; });
    }
    return Promise.resolve(null);
  }

  // 같은 태그(rider-voice-urgent)로 남아 있는 폰 상단 알림을 확실히 닫는다 (v2.15.0)
  // v2.16.3: 푸시 알림 태그가 글마다 'urgent-<postId>' 로 바뀌어서, 예전 공통 태그(PUSH_TAG)와
  //          새 접두 태그(PUSH_TAG_PREFIX) 알림을 둘 다 닫는다.
  function closeUrgentNotifications() {
    try {
      if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return Promise.resolve(0);
      return ensureServiceWorker().then(function (reg) {
        if (!reg || typeof reg.getNotifications !== 'function') return 0;
        var closeList = function (list) {
          var n = 0;
          if (list) {
            for (var i = 0; i < list.length; i++) {
              try { if (list[i] && typeof list[i].close === 'function') { list[i].close(); n++; } } catch (e) {}
            }
          }
          return n;
        };
        var pOld = reg.getNotifications({ tag: PUSH_TAG }).then(closeList, function () { return 0; });
        var pNew = reg.getNotifications().then(function (list) {
          var hit = [];
          if (list) {
            for (var i = 0; i < list.length; i++) {
              var t = String((list[i] && list[i].tag) || '');
              if (t.indexOf(PUSH_TAG_PREFIX) === 0) hit.push(list[i]);
            }
          }
          return closeList(hit);
        }, function () { return 0; });
        return Promise.all([pOld, pNew]).then(function (rs) { return (rs[0] || 0) + (rs[1] || 0); });
      }).catch(function () { return 0; });
    } catch (e) { return Promise.resolve(0); }
  }

  /* ── v2.16.3 🚨 긴급 글 INSERT 성공 직후 send-urgent-push Edge Function 직접 호출 ──
   *  Database Webhook 이 안 불리는 경우를 대비해 앱에서도 한 번 더 발송한다.
   *  · fire-and-forget: 실패해도 글 올리기는 이미 성공 · console.warn 만 (throw 금지).
   *  · INSERT 응답(긴급 글은 Prefer: return=representation)에서 만든 행을 꺼내 그대로 넘기고,
   *    응답 행이 없으면 올린 내용으로 대신 만든다 (Edge Function 은 record.urgent === true 이면 발송). */
  function urgentPushWarn(detail) {
    try {
      if (typeof console !== 'undefined' && console.warn) console.warn('[라이더 보이스] 긴급 푸시 직접 발송 실패: ' + detail);
    } catch (e) {}
  }

  function urgentPushRecordFromInsert(res, payload, fallback) {
    var row = null;
    try { row = C.parseInsertedRow(res && res.json); } catch (e) { row = null; }
    var f = fallback || {};
    var p = payload || {};
    return {
      id: (row && row.id) ? String(row.id) : '',
      category: '단속 주의',
      region: (row && row.region) || p.region || f.region || '',
      scope: String(f.scope || (p && p.scope) || ''),   // v2.17.15: 기본 지역 범위 — 서버가 같은 지역 구독자에게만 발송
      body: (row && row.body) || p.body || f.body || '',
      nickname: (row && row.nickname) || p.nickname || f.nickname || '',
      urgent: true,
      // v2.25.13: 내 크롬 웹푸시 구독(endpoint)이 있으면 서버(send-urgent-push)가 그 구독에는 보내지 않는다 — 보낸 폰 재울림 0
      excludeEndpoint: String(push.ownEndpoint || ''),
      created_at: (row && row.created_at) || new Date().toISOString()
    };
  }

  function sendUrgentPushDirect(createdRow) {
    try {
      var req = C.sendUrgentPushRequest(cloudConfig(), createdRow);
      if (!req || !req.url) return null;
      return fetch(req.url, req.options).then(function (r) {
        if (r && r.ok === false) urgentPushWarn('응답 오류 HTTP ' + r.status);
        return r;
      }, function (err) {
        urgentPushWarn((err && err.message) || String(err));
        return null;
      });
    } catch (e) {
      urgentPushWarn((e && e.message) || String(e));
      return null;
    }
  }

  async function registerPushSubscription(sub) {
    if (!cloudConfigured()) return { ok: false, message: '서버에 연결한 뒤 푸시 알림을 켤 수 있어요.' };
    var region = state.settings.city || '';
    // v2.16.1 긴급 수정: 실제 브라우저 PushSubscription 은 .keys 가 없고 toJSON() 에서 keys 를 꺼낸다.
    //   cloud.js pushSubscriptionBody 도 toJSON() 을 읽지만, 호출부에서도 안전하게 평탄화해 넘긴다.
    var subData = sub;
    try { if (sub && typeof sub.toJSON === 'function') subData = sub.toJSON() || sub; } catch (e) { subData = sub; }
    var req = C.insertPushSubscriptionRequest(cloudConfig(), subData, region);
    if (!req) return { ok: false, message: '알림 구독 정보를 만들지 못했어요.' };
    var res = await supaFetch(req);
    if (res.ok) return { ok: true };
    if (res.status === 409 || /duplicate|already exists|23505/i.test(String(res.text || ''))) {
      var upd = C.updatePushSubscriptionRequest(cloudConfig(), subData, region);
      if (upd) {
        var res2 = await supaFetch(upd);
        if (res2.ok) return { ok: true };
        res = res2;
      }
    }
    var errText = String(res.text || '') + ' ' + String(cloudCommunityErrorMessage(res) || '');
    if (/push_subscriptions|PGRST205|42P01|schema cache/i.test(errText)) {
      return { ok: false, message: '푸시 서버 준비 중이에요 — 관리자가 Supabase SQL(push_subscriptions)을 실행하면 켜져요.' };
    }
    return { ok: false, message: '푸시 등록에 실패했어요: ' + C.apiErrorMessage(res.status, res.json) };
  }

  async function unregisterPushSubscription(endpoint) {
    if (!endpoint || !cloudConfigured()) return;
    var req = C.deletePushSubscriptionRequest(cloudConfig(), endpoint);
    if (req) { try { await supaFetch(req); } catch (e) {} }
  }

  async function togglePushNotifications() {
    if (push.busy) return;
    if (riderNativePlugin()) { return toggleNativeMonitor(); }   // v2.18.0: APK 네이티브 전경 서비스 토글
    if (!pushSupported()) {
      toast(pushStateInfo().hint);
      updatePushUI();
      return;
    }
    if (!pushVapidKey()) {
      toast(pushStateInfo().hint);
      updatePushUI();
      return;
    }
    var reg = await ensureServiceWorker();
    if (!reg || !reg.pushManager) {
      toast('서비스 워커를 준비하는 중이에요. 잠시 뒤 다시 눌러 주세요.');
      return;
    }
    if (push.subscribed) {
      push.busy = true;
      try {
        var cur = await reg.pushManager.getSubscription();
        if (cur) {
          var ep = cur.endpoint;
          try { await cur.unsubscribe(); } catch (e) {}
          await unregisterPushSubscription(ep);
        }
        push.subscribed = false;
        push.ownEndpoint = '';
        updatePushUI();
        toast('꺼져 있을 때도 긴급 알림을 껐어요');
      } catch (e) {
        toast('알림을 끄지 못했어요. 잠시 뒤 다시 시도해 주세요.');
      } finally {
        push.busy = false;
        updatePushUI();
      }
      return;
    }
    push.busy = true;
    try {
      var perm = notificationPermission();
      if (perm !== 'granted') {
        try { perm = await Notification.requestPermission(); } catch (e) {}
      }
      if (perm !== 'granted') {
        toast('알림 권한이 꺼져 있어요. 폰 설정 → 알림 → 크롬에서 알림을 허용으로 바꿔 주세요.');
        updatePushUI();
        return;
      }
      var keyBytes = urlBase64ToUint8Array(pushVapidKey());
      if (!keyBytes) { toast('푸시 키가 올바르지 않아요. 관리자에게 알려 주세요.'); return; }
      var sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes });
      var result = await registerPushSubscription(sub);
      if (!result.ok) {
        try { await sub.unsubscribe(); } catch (e) {}
        toast(result.message);
        updatePushUI();
        return;
      }
      push.subscribed = true;
      push.ownEndpoint = String((sub && sub.endpoint) || '');
      updatePushUI();
      toast('이제 꺼져 있을 때도 긴급 단속 알림을 받아요. 상단 알림의 🔊 듣기를 누르면 바로 읽어 드려요.');
    } catch (e) {
      var msg = String((e && e.message) || e || '');
      if (/denied|not allowed|permission/i.test(msg)) toast('알림 권한이 필요해요. 폰 설정에서 알림을 허용으로 바꿔 주세요.');
      else toast('푸시 알림을 켜지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    } finally {
      push.busy = false;
      updatePushUI();
    }
  }

  function onServiceWorkerMessage(ev) {
    var d = ev && ev.data;
    if (!d) return;
    // v2.17.7: 알림을 직접 누른 경우(force: true)는 10초 중복 가드와 상관없이 다시 읽어 준다
    if (d.type === 'URGENT_SPEAK') handleUrgentPushPayload(d.payload || d, { force: !!d.force });
  }

  function initPushState() {
    updatePushUI();
    if (riderNativePlugin()) {
      // v2.18.0: APK — 지금 켜져 있는지(RiderMonitorService) 상태를 받아 오고, 화면으로 돌아오면 다시 확인
      refreshNativeMonitorStatus();
      // v2.20.0: 앱 실행 시 — 서비스가 화면 꺼짐 동안 모아 둔 오늘 동선을 받아 합치고 비운다
      try { drainNativeTrackPoints(); } catch (e) {}
      try {
        if (typeof document !== 'undefined' && document.addEventListener) {
          document.addEventListener('visibilitychange', function () {
            try {
              if (!document.hidden) {
                refreshNativeMonitorStatus();
                refreshOverlayPermission();   // v2.25.6: 폰 설정에서 돌아오면 '다른 앱 위에 표시' 권한을 다시 확인해 문구 갱신
                drainNativeTrackPoints();   // v2.20.0: 포그라운드 복귀 시 백그라운드 동선 받기
              }
            } catch (e) {}
          });
        }
      } catch (e) {}
      try {
        if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('focus', function () { try { drainNativeTrackPoints(); } catch (e) {} });
      } catch (e2) {}
    }
    if (!pushSupported()) return;
    try {
      if (navigator.serviceWorker && typeof navigator.serviceWorker.addEventListener === 'function') {
        navigator.serviceWorker.addEventListener('message', onServiceWorkerMessage);
      }
    } catch (e) {}
    ensureServiceWorker().then(function (reg) {
      if (!reg || !reg.pushManager || typeof reg.pushManager.getSubscription !== 'function') { updatePushUI(); return; }
      return reg.pushManager.getSubscription().then(function (sub) {
        push.subscribed = !!(sub && sub.endpoint);
        push.ownEndpoint = (sub && sub.endpoint) ? String(sub.endpoint) : '';
        updatePushUI();
      });
    }).catch(function () {});
  }

  /* ── 딥링크(?urgent_speak=...) · postMessage(URGENT_SPEAK) → 큰 소리 낭독 ── */

  function parseUrgentSpeakParam() {
    var search = String((typeof window !== 'undefined' && window.location && window.location.search) || '');
    var m = search.match(/(?:^|[?&])urgent_speak=([^&]*)/);
    if (!m) return null;
    var raw = '';
    try { raw = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { raw = m[1]; }
    if (!raw) return null;
    var data = null;
    try { data = JSON.parse(raw); } catch (e) { data = { body: raw }; }
    return (data && typeof data === 'object') ? data : { body: raw };
  }

  function cleanUrgentSpeakParam() {
    try {
      if (window.history && typeof window.history.replaceState === 'function' && window.location) {
        var clean = String(window.location.pathname || '/') + String(window.location.hash || '');
        window.history.replaceState(null, '', clean);
      }
    } catch (e) {}
  }

  function consumeUrgentSpeakIfAny() {
    var payload = parseUrgentSpeakParam();
    if (!payload) return false;
    cleanUrgentSpeakParam();
    handleUrgentPushPayload(payload);
    return true;
  }

  // v2.25.12: 구서버(send-urgent-push 구버전)가 빈 본문에 붙이던 자동 문구는 사장님 멘트가 아니므로 빈값으로 —
  //  '긴급 알림이에요' · '긴급 단속 알림이 도착했어요' · '🚨 긴급 단속 알림'(제목만) 같은 자동 문구를 본문으로 쓰지 않는다.
  //  사장님이 불러 준 실제 본문('온의동 사거리 단속 중' 등)은 그대로 둔다.
  function cleanUrgentAutoBody(text) {
    var s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var plain = s.replace(/^🚨\s*/, '').trim();
    if (/^(긴급\s*)?(단속\s*)?알림이에요\.?$/.test(plain)) return '';
    if (/^(긴급\s*)?(단속\s*)?알림이?\s*도착했어요\.?$/.test(plain)) return '';
    if (/^(긴급\s*)?(단속\s*)?알림$/.test(plain)) return '';
    return s;
  }

  function pushPostFromPayload(payload) {
    payload = payload || {};
    // v2.25.9: 푸시 payload 에서는 본문(body)만 쓴다 — 예전 제목('🚨 긴급 단속 알림 · 춘천 …')을 본문으로 쓰지 않고,
    //          본문이 비면 '' 그대로 둔다 (지역·긴급 자동 문구 없음)
    // v2.25.12: 구서버가 붙인 자동 문구는 cleanUrgentAutoBody 로 걷어낸다
    var body = dedupeUrgentTranscript(A.cleanLine(cleanUrgentAutoBody(payload.body || ''), COMMUNITY_MAX_BODY));
    var region = dedupeUrgentTranscript(A.cleanLine(payload.region || '', 20));
    var id = String(payload.postId || payload.post_id || '');
    return {
      id: id || 'push',
      urgent: true,
      category: '단속 주의',
      region: region,
      scope: String(payload.scope || '').trim(),
      body: body,
      nickname: '라이더',
      created_at: new Date().toISOString()
    };
  }

  function handleUrgentPushPayload(payload, opts) {
    var post = pushPostFromPayload(payload);
    // v2.25.13: 🔇 내가 방금 올린 긴급 글(보낸 폰)이면 웹푸시 경로에서도 다시 울리지 않는다 — 조용히 읽음(seen)만 기록
    if (isOwnUrgentPayload(post)) { if (post.id && post.id !== 'push') markUrgentRead(post.id); return post; }
    // v2.17.15: 푸시 payload 의 scope/region 이 내 기본 지역과 다르면 표시·낭독·배너·알림함 모두 하지 않는다 (클라이언트 이중 방어)
    var payloadScope = String((payload && payload.scope) || '').trim();
    var pushSenderScope = payloadScope ? regionScopeOf(payloadScope) : regionScopeOf(post.region);
    if (!sameUrgentRegion(pushSenderScope, viewerRegionScope())) return post;
    // v2.17.7: 같은 글(postId) 푸시가 10초 안에 두 번 오면(웹훅 + 앱 직접 호출 · 또는 폴링과 겹침) 한 번만 읽는다.
    //  앱이 백그라운드(document.hidden === true)여도 이 경로는 막지 않고 그대로 '띵동!' + 낭독을 시도한다.
    //  알림을 사용자가 직접 누른 경우(opts.force · notificationclick)는 예외로 항상 읽어 준다.
    var pid = String(post.id || '');
    var nowMs = Date.now();
    var forceSpeak = !!(opts && opts.force);
    if (!forceSpeak && urgentSpeakRecentlyDone(pid, nowMs)) return post;
    if (post.id && post.id !== 'push') markUrgentRead(post.id);
    // v2.19.1: 🔕 알림 끄기 — 알림함 기록만 하고 띵동·진동·음성·빨간 긴급 바는 내지 않는다 (사용자가 직접 "🔊 듣기"를 누른 force 는 예외)
    if (!alertsOn() && !forceSpeak) { inboxRecordPost(post); urgent.pendingAfterSplash = false; return post; }
    push.bannerPost = post;
    showUrgentBar(post);
    // v2.17.3: 잠금 화면 위에서도 showUrgentBar 는 이미 is-over-splash 로 보인다.
    //  urgent.pendingAfterSplash 로 막지 않고 '띵동!' → 0.45초 뒤 낭독을 바로 시도한다.
    //  (자동재생이 막히면 speakUrgentPushAlert 의 기존 showUrgentPushBanner 폴백)
    //  ※ OS 가 앱을 완전히 닫은 상태에서 띄우는 Web Push 상단 알림창 자체는 브라우저 보안상 TTS 자동 재생이 불가능하다.
    //    사용자가 알림을 탭하거나 🔊 듣기를 누를 때(이 함수가 불리는 시점) 띵동! → 음성으로 읽어 준다.
    urgent.pendingAfterSplash = false;
    if (urgentSoundEnabled()) {
      try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) {}
      markUrgentSpoken(pid, nowMs);
      announceUrgentAlertSpeech(post, speakUrgentPushAlert);
    }
    return post;
  }

  function clearPushSpeechTimers() {
    if (push.startTimer) { try { clearTimeout(push.startTimer); } catch (e) {} push.startTimer = null; }
    if (push.dismissTimer) { try { clearTimeout(push.dismissTimer); } catch (e) {} push.dismissTimer = null; }
  }

  function speakUrgentPushAlert(post) {
    if (!post) return false;
    clearPushSpeechTimers();
    hideUrgentPushBanner();
    if (!ttsSupported) { showUrgentPushBanner(post); return false; }
    var started = false;
    var finished = false;
    var onDone = function (ev) {
      if (finished) return;
      finished = true;
      clearPushSpeechTimers();
      if (ev && ev.error && ev.error !== 'interrupted' && ev.error !== 'canceled') {
        showUrgentPushBanner(post);   // 소리가 막혔으면 한 번만 더 눌러 달라는 큰 🔊 듣기 배너
        return;
      }
      onUrgentPushSpeechDone();
    };
    var ok = speak(urgentAlertSpeech(post), {
      force: true, urgent: true,
      onStart: function () {
        started = true;
        if (push.startTimer) { try { clearTimeout(push.startTimer); } catch (e) {} push.startTimer = null; }
      },
      onDone: onDone
    });
    if (!ok) { showUrgentPushBanner(post); return false; }
    push.startTimer = setTimeout(function () {
      push.startTimer = null;
      if (started || finished) return;
      showUrgentPushBanner(post);
    }, PUSH_SPEECH_START_TIMEOUT_MS);
    return true;
  }

  function onUrgentPushSpeechDone() {
    urgent.speaking = false;
    urgent.speakingSince = 0;
    clearPushSpeechTimers();
    // v2.25.0: 여기서 closeUrgentNotifications() 를 바로 부르지 않는다! (2026-12-26 02:29 사장님 제보)
    //   백그라운드·잠금 탭에서는 speechSynthesis 가 0ms 만에 onend(무음 종료/취소)로 끝나는 경우가 많아,
    //   그 순간 OS 상단 알림창(showNotification)을 지워 버려 "띵동 소리만 나고 알림창이 안 뜨는" 현상이 됐다.
    //   OS 알림창은 사용자가 직접 알림을 누르거나(notificationclick) 앱의 확인·× 를 누를 때만 닫힌다.
    push.dismissTimer = setTimeout(function () {
      push.dismissTimer = null;
      var hiddenNow = false;
      try { hiddenNow = !!document.hidden; } catch (e) {}
      // v2.17.10: 화면을 아직 안 봤으면(백그라운드) 바를 내리지 않고 기다린다 — 화면이 보이면 그때부터 10초 보여 준다
      if (hiddenNow && adBar.urgentPost) return;
      // v2.25.0: 화면 안의 빨간 긴급 바만 10초 뒤 내린다(keepOsNotification) — OS 상단 알림창은 그대로 남긴다
      dismissUrgentAlert({ auto: true, keepOsNotification: true });
    }, PUSH_BAR_LINGER_MS);
  }

  function showUrgentPushBanner(post) {
    var el = $('urgentPushBanner');
    if (!el) return;
    push.bannerPost = post;
    var t = $('urgentPushBannerText');
    if (t) t.textContent = '🔊 큰 소리로 읽어 드릴게요 — 듣기 버튼을 한 번 눌러 주세요';
    el.hidden = false;
    el.classList.add('is-show');
  }

  function hideUrgentPushBanner() {
    var el = $('urgentPushBanner');
    if (!el) return;
    el.hidden = true;
    el.classList.remove('is-show');
  }

  function onUrgentPushBannerSpeak() {
    var post = push.bannerPost;
    hideUrgentPushBanner();
    if (post) speakUrgentPushAlert(post);
  }

  /* ------------------------------------------------------------------ *
   * 🔄 최신 버전 업데이트 (v2.15.0)
   *  - 사장님 요청: 화면을 위아래로 밀지 않고 버튼 하나만 누르면 바로 자동 업데이트.
   *  - 서비스워커 update() → waiting 워커에 SKIP_WAITING → 앱 캐시(rider-voice-app-*)만 삭제
   *    → 새로고침. 공유 임시 캐시(rider-voice-share-v1) · localStorage(메모·PIN·정산·번호부)
   *    · IndexedDB(사진)는 절대 건드리지 않는다.
   * ------------------------------------------------------------------ */

  var updateState = { busy: false, waiting: false, version: '', askingVersion: false };
  // v2.25.10: navigator.serviceWorker 'controllerchange' 리스너 중복 등록 방지(웹/PWA 에서 새 워커가 이미 활성화되면 배지 정리)
  var swControllerChangeBound = false;

  // v2.17.13 🔊 새 버전 안내 음성
  //  · 새 버전이 다르면 반드시 한 번은 읽는다 · 같은 버전은 같은 날 다시 읽지 않고, 날짜가 바뀌면 하루 한 번까지 다시 읽는다.
  //  · PIN 화면 뒤(터치 전)면 '대기 중인 멘트'로 두었다가 PIN 을 풀고 들어오는 순간 읽는다.
  var UPDATE_VOICE_MSG = '새 버전이 있어요. 화면 위 업데이트 버튼을 누르면 바로 새 버전으로 바뀌어요.';
  var UPDATE_VOICE_KEY = 'rider_voice_update_voice_v1';
  var UPDATE_VOICE_RETRY_MS = 2000;
  var UPDATE_VOICE_RETRY_MAX = 15;
  var updateVoice = { pending: false, version: '', timer: null, tries: 0 };

  function updateVoiceDateKey() {
    try {
      var d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    } catch (e) { return ''; }
  }

  function readUpdateVoiceRecord() {
    var rec = readJSON(UPDATE_VOICE_KEY, null);
    if (!rec || typeof rec !== 'object') return null;
    var version = String(rec.version || '').trim();
    if (!version) return null;
    return { version: version, date: String(rec.date || ''), at: String(rec.at || '') };
  }

  // 새 버전이 다르면 → 다시 안내 · 같은 버전이면 날짜가 바뀌었을 때만(하루 한 번) 다시 안내
  function shouldAnnounceUpdateVoice(version) {
    var v = String(version || '').trim();
    if (!v) return false;
    var rec = readUpdateVoiceRecord();
    if (!rec) return true;
    if (rec.version !== v) return true;
    return rec.date !== updateVoiceDateKey();
  }

  function saveUpdateVoiceAnnounced(version) {
    return writeJSON(UPDATE_VOICE_KEY, {
      version: String(version || '').trim(),
      date: updateVoiceDateKey(),
      at: new Date().toISOString()
    });
  }

  function updateVoiceFallbackVersion() {
    return 'next-after-' + APP_VERSION;
  }

  // 새 서비스워커에게 버전을 물어본다(GET_VERSION → SW_VERSION). 대답이 없으면 실행 중 버전 기준 이름으로 대신한다.
  function askServiceWorkerVersion(worker, cb) {
    var done = false;
    var finish = function (v) { if (done) return; done = true; cb(String(v || '').trim()); };
    try {
      if (!worker || typeof worker.postMessage !== 'function' || typeof MessageChannel === 'undefined') { finish(''); return; }
      var ch = new MessageChannel();
      ch.port1.onmessage = function (ev) {
        var d = ev && ev.data;
        if (d && d.type === 'SW_VERSION' && d.version) finish(d.version);
      };
      worker.postMessage({ type: 'GET_VERSION' }, [ch.port2]);
      setTimeout(function () { finish(''); }, 800);
    } catch (e) { finish(''); }
  }

  function isUpdateVoiceCovered() {
    var sp = $('splash');
    if (!sp) return false;
    try { return !sp.hidden && !sp.classList.contains('is-leaving'); } catch (e) { return false; }
  }

  function clearUpdateVoiceRetry() {
    if (updateVoice.timer) { try { clearTimeout(updateVoice.timer); } catch (e) {} updateVoice.timer = null; }
  }

  function scheduleUpdateVoiceRetry() {
    if (updateVoice.timer) return;
    if (updateVoice.tries >= UPDATE_VOICE_RETRY_MAX) { updateVoice.pending = false; updateVoice.tries = 0; return; }
    updateVoice.tries += 1;
    updateVoice.timer = setTimeout(function () {
      updateVoice.timer = null;
      flushUpdateVoicePending();
    }, UPDATE_VOICE_RETRY_MS);
  }

  // PIN 화면 뒤(터치 전)면 대기만 해 두고, 앱에 들어와 오디오가 풀린 뒤 flushUpdateVoicePending() 이 읽는다.
  function queueUpdateVoice(version) {
    // v2.25.10: APK 에서는 서비스워커 새 버전 음성 안내('새 버전이 있어요…')를 절대 재생하지 않는다
    if (isApkUpdateMode()) { updateVoice.pending = false; clearUpdateVoiceRetry(); updateVoice.tries = 0; return false; }
    var v = String(version || '').trim() || updateVoiceFallbackVersion();
    updateVoice.version = v;
    if (!shouldAnnounceUpdateVoice(v)) { updateVoice.pending = false; return false; }
    updateVoice.pending = true;
    updateVoice.tries = 0;
    if (isUpdateVoiceCovered()) return true;
    return flushUpdateVoicePending();
  }

  function flushUpdateVoicePending() {
    // v2.25.10: APK 는 SW 새 버전 음성 안내 대상이 아니다 — 대기·재시도만 정리하고 끝
    if (isApkUpdateMode()) { updateVoice.pending = false; clearUpdateVoiceRetry(); updateVoice.tries = 0; return false; }
    if (!updateVoice.pending) return false;
    if (isUpdateVoiceCovered()) return false;   // PIN 화면이 아직 덮고 있으면 PIN 입장 뒤로 미룬다
    // 긴급 단속 알림(말하는 중 · 띵동! 예고음 대기 중 · 끝나고 읽을 긴급 멘트가 남아 있음)이 있으면 끊지 않고 양보한다
    if ((typeof urgentSpeechBlocking === 'function' && urgentSpeechBlocking()) || urgent.speechPendingText || urgentDingTimer) {
      scheduleUpdateVoiceRetry();
      return false;
    }
    if (ttsIsSpeaking()) { scheduleUpdateVoiceRetry(); return false; }   // 다른 안내가 말하는 중이어도 끊지 않는다
    var v = updateVoice.version || updateVoiceFallbackVersion();
    if (!shouldAnnounceUpdateVoice(v)) { updateVoice.pending = false; updateVoice.tries = 0; return false; }
    clearUpdateVoiceRetry();
    var ok = speak(UPDATE_VOICE_MSG, { force: false });   // '자동 읽어 주기' 설정(autoSpeak)은 그대로 따른다
    if (!ok) { updateVoice.pending = false; updateVoice.tries = 0; return false; }
    updateVoice.pending = false;
    updateVoice.tries = 0;
    saveUpdateVoiceAnnounced(v);
    return true;
  }

  function noteUpdateReadyVersion(worker) {
    if (isApkUpdateMode()) { updateVoice.pending = false; clearUpdateVoiceRetry(); updateVoice.tries = 0; return; }   // v2.25.10: APK 에서는 버전 묻기·음성 안내 없음
    if (updateState.version) { queueUpdateVoice(updateState.version); return; }
    if (updateState.askingVersion) return;
    updateState.askingVersion = true;
    askServiceWorkerVersion(worker, function (ver) {
      if (updateState.version) return;
      updateState.askingVersion = false;
      updateState.version = ver || updateVoiceFallbackVersion();
      queueUpdateVoice(updateState.version);
    });
  }

  function updateAppStatus(msg) {
    var el = $('appUpdateStatus');
    if (el) el.textContent = String(msg || '');
  }

  function showUpdateBadge(show) {
    var el = $('updateBadge');
    // v2.25.10: APK 에서는 서비스워커 새 버전 배지(#updateBadge)를 절대 띄우지 않는다 — 설정의 '📲 새 버전 확인' 안내만 사용
    if (isApkUpdateMode()) { if (el) el.hidden = true; return; }
    if (el) el.hidden = !show;
  }

  function markUpdateReady(worker) {
    // v2.25.10: APK(WebView 번들)는 서비스워커 새로고침으로 앱을 바꿀 수 없다 → 배지·문구·음성 안내 없이
    //          새 번들 워커만 조용히 바로 활성화(SKIP_WAITING)해 둔다. 화면 위 파란 '새 버전 있음' 배지 헛뜸 원천 차단.
    if (isApkUpdateMode()) {
      updateState.waiting = false;
      showUpdateBadge(false);
      updateVoice.pending = false;
      clearUpdateVoiceRetry();
      updateVoice.tries = 0;
      updateAppStatus(APK_UPDATE_NOTE);   // 설정 상태 문구는 APK 안내 그대로 유지
      if (worker && typeof worker.postMessage === 'function') {
        try { worker.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
      }
      return;
    }
    updateState.waiting = true;
    showUpdateBadge(true);
    updateAppStatus('새 버전이 준비됐어요 — 업데이트 버튼을 누르면 바로 새 버전으로 바뀌어요.');
    noteUpdateReadyVersion(worker);   // v2.17.13: 새 버전이면 음성으로도 한 번 안내
  }

  function watchServiceWorkerUpdates(reg) {
    if (!reg || typeof reg.addEventListener !== 'function') return;
    try {
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw || typeof nw.addEventListener !== 'function') return;
        try {
          nw.addEventListener('statechange', function () {
            var hasController = false;
            try { hasController = !!(navigator.serviceWorker && navigator.serviceWorker.controller); } catch (e) {}
            if (nw.state === 'installed' && hasController) {
              if (isApkUpdateMode()) {
                // v2.25.10: APK 는 배지·음성 안내 없이 새 워커만 조용히 활성화
                updateState.waiting = false;
                updateVoice.pending = false;
                clearUpdateVoiceRetry();
                updateVoice.tries = 0;
                try { if (typeof nw.postMessage === 'function') nw.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
                return;
              }
              markUpdateReady(nw);
            }
          });
        } catch (e) {}
      });
    } catch (e) {}
  }

  async function applyAppUpdate() {
    if (updateState.busy) return;
    updateState.busy = true;
    var btn = $('appUpdateBtn');
    if (btn) btn.disabled = true;
    updateAppStatus('확인 중…');
    try {
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        try {
          var reg = swReg;
          if (typeof navigator.serviceWorker.getRegistration === 'function') {
            var r2 = await navigator.serviceWorker.getRegistration();
            if (r2) reg = r2;
          }
          if (!reg && navigator.serviceWorker.ready) { try { reg = await navigator.serviceWorker.ready; } catch (e) {} }
          if (reg) {
            swReg = reg;
            try { if (typeof reg.update === 'function') await reg.update(); } catch (e) {}
            var waiting = reg.waiting || ((reg.installing && reg.installing.state === 'installed') ? reg.installing : null);
            if (waiting && typeof waiting.postMessage === 'function') {
              try { waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
            }
          }
        } catch (e) {}
      }
      // 앱 캐시(rider-voice-app-*)만 삭제 — 공유 임시 캐시·localStorage·IndexedDB(사진)는 유지
      try {
        if (typeof caches !== 'undefined' && caches && typeof caches.keys === 'function') {
          var keys = await caches.keys();
          for (var i = 0; i < (keys || []).length; i++) {
            var k = String(keys[i] || '');
            if (k.indexOf(APP_CACHE_PREFIX) === 0) { try { await caches.delete(k); } catch (e) {} }
          }
        }
      } catch (e) {}
      updateAppStatus('최신 버전으로 새로고침합니다');
      toast('최신 버전으로 새로고침합니다');
      updateState.waiting = false;
      showUpdateBadge(false);
      updateVoice.pending = false;   // v2.17.13: 새 버전으로 넘어가므로 대기 멘트·재시도 타이머만 정리(안내한 버전 기록은 남긴다)
      clearUpdateVoiceRetry();
      updateVoice.tries = 0;
      try {
        if (window.location && typeof window.location.reload === 'function') window.location.reload();
        else if (window.location && typeof window.location.replace === 'function') window.location.replace(window.location.href);
      } catch (e) {}
    } finally {
      updateState.busy = false;
      if (btn) btn.disabled = false;
    }
  }

  /* ── v2.20.0 📲 APK 최신 버전 업데이트 버튼 혼선 정리 ──
   *  · 안드로이드 APK(WebView 번들)에서는 서비스워커 새로고침으로 앱을 바꿀 수 없으므로
   *    버튼을 '📲 새 버전 확인 · 다운로드' 로 바꿔 공식 다운로드 페이지를 연다.
   *  · 웹/PWA 에서는 기존 applyAppUpdate(캐시 비우고 새로고침) 100% 그대로. */
  // v2.25.6: 설정의 📲 새 버전 확인 · 다운로드 버튼도 초대와 같은 Cloudflare /get 설치 페이지로 연다 (?v=2256 캐시 무효화)
  var APK_UPDATE_URL = 'https://steep-disk-8d9a.psy851400.workers.dev/get?v=22514';
  var APK_UPDATE_NOTE = '앱 버전은 스토어 또는 공식 다운로드 링크로 업데이트돼요';
  var apkUpdateOpened = 0;

  function isApkUpdateMode() { return !!riderNativePlugin(); }

  function setupUpdateCardForApk() {
    if (!isApkUpdateMode()) return false;
    var card = $('updateCard');
    if (card && card.classList) card.classList.add('is-apk-update');
    var title = $('updateCardTitle');
    if (title) title.textContent = '📲 새 버전 확인';
    var desc = $('updateCardDesc');
    if (desc) desc.textContent = APK_UPDATE_NOTE + ' — 지금 설치한 앱의 버전은 아래에 보여요.';
    var btn = $('appUpdateBtn');
    if (btn) btn.textContent = '📲 새 버전 확인 · 다운로드';
    updateAppStatus(APK_UPDATE_NOTE);
    showUpdateBadge(false);   // APK 에서는 SW 새 버전 배지로 헷갈리지 않게 숨김
    return true;
  }

  function openApkUpdatePage() {
    apkUpdateOpened += 1;
    updateAppStatus(APK_UPDATE_NOTE);
    toast('공식 다운로드 페이지를 열어요');
    try {
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        var w = window.open(APK_UPDATE_URL, '_blank');
        if (w) return;
      }
    } catch (e) {}
    try {
      if (window.location && typeof window.location.assign === 'function') window.location.assign(APK_UPDATE_URL);
      else if (window.location) window.location.href = APK_UPDATE_URL;
    } catch (e2) {}
  }

  function onAppUpdateClick(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (isApkUpdateMode()) { openApkUpdatePage(); return; }
    applyAppUpdate();
  }

  /* ── v2.20.0 📜 개인정보처리방침 · 이용약관 열기 ── */
  var PRIVACY_PAGE_URL = './privacy.html';
  var privacyOpened = 0;
  function openPrivacyPage(anchor) {
    var url = PRIVACY_PAGE_URL + (anchor ? ('#' + String(anchor)) : '');
    privacyOpened += 1;
    try {
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        var w = window.open(url, '_blank');
        if (w) return;
      }
    } catch (e) {}
    try {
      if (window.location && typeof window.location.assign === 'function') window.location.assign(url);
      else if (window.location) window.location.href = url;
    } catch (e2) {}
  }


  /* ── 사장님 등록 폼 ── */

  var AD_ERR_FIELDS = {
    shop_name: 'adShopErr',
    message: 'adMessageErr',
    region: 'adRegionErr',
    contact: 'adContactErr',
    link_url: 'adLinkErr',
    start_date: 'adStartErr',
    end_date: 'adEndErr'
  };

  function clearAdFormErrors() {
    for (var f in AD_ERR_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(AD_ERR_FIELDS, f)) continue;
      var el = $(AD_ERR_FIELDS[f]);
      if (el) { el.hidden = true; el.textContent = ''; }
    }
  }

  function showAdFormErrors(errors) {
    var first = null;
    for (var f in AD_ERR_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(AD_ERR_FIELDS, f)) continue;
      var el = $(AD_ERR_FIELDS[f]);
      if (!el) continue;
      if (errors && errors[f]) {
        el.textContent = errors[f];
        el.hidden = false;
        if (!first) first = el;
      } else {
        el.hidden = true;
        el.textContent = '';
      }
    }
    if (first) {
      try { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
    }
  }

  function setAdFormDefaults() {
    var today = A.todayStr();
    $('adRegion').value = P.cityTagOf(state.settings.city) || '';
    $('adStart').value = today;
    $('adEnd').value = A.addDaysStr(today, 30);
  }

  function resetAdForm(keepNote) {
    $('adShop').value = '';
    $('adMessage').value = '';
    $('adContact').value = '';
    $('adContactPublic').checked = false;
    $('adLink').value = '';
    $('adMessageCount').textContent = '0/60';
    clearAdFormErrors();
    setAdFormDefaults();
    if (!keepNote) {
      var note = $('adFormNote');
      note.hidden = true;
      note.textContent = '';
      note.className = 'form-note';
    }
  }

  async function submitAdForm(ev) {
    if (ev) ev.preventDefault();
    clearAdFormErrors();
    var note = $('adFormNote');
    var input = {
      shop_name: $('adShop').value,
      message: $('adMessage').value,
      region: $('adRegion').value || P.cityTagOf(state.settings.city) || '',
      contact: $('adContact').value,
      contact_public: $('adContactPublic').checked,
      link_url: $('adLink').value,
      start_date: $('adStart').value,
      end_date: $('adEnd').value
    };
    var v = A.validateAdForm(input, A.todayStr());
    if (!v.ok) {
      showAdFormErrors(v.errors);
      var firstKey = Object.keys(v.errors)[0];
      if (firstKey) toast(v.errors[firstKey]);
      return;
    }

    var btn = $('adSubmitBtn');
    btn.disabled = true;
    try {
      if (cloudConfigured()) {
        var res = await supaFetch(C.insertAdRequest(cloudConfig(), v.data));
        if (!res.ok) {
          note.hidden = false;
          note.className = 'form-note is-error';
          note.textContent = '신청을 보내지 못했어요: ' + C.apiErrorMessage(res.status, res.json);
          return;
        }
        note.hidden = false;
        note.className = 'form-note is-ok';
        note.textContent = '등록 신청 완료! 관리자 승인 후 모든 라이더의 하단 배너에 노출됩니다. 담당자가 연락처로 무통장 입금을 안내드려요.';
        resetAdForm(true);
        await refreshAdminList();
        await refreshBannerAds();
      } else {
        var r = A.demoSubmit(state.demoAds, v.data, A.todayStr());
        if (!r.ok) { showAdFormErrors(r.errors || {}); return; }
        state.demoAds = r.demo;
        saveDemoAds();
        note.hidden = false;
        note.className = 'form-note is-ok';
        note.textContent = '등록 신청 완료! (체험 모드 · 이 기기에만 저장) — [관리자 승인] 탭에서 승인하면 하단 배너에 바로 노출돼요.';
        resetAdForm(true);
        renderAdMode();
        await refreshAdminList();
        await refreshBannerAds();
      }
    } finally {
      btn.disabled = false;
    }
  }

  /* ── 관리자 승인 ── */

  function renderAdMode() {
    var cloud = cloudConfigured();
    var badge = $('adModeBadge');
    badge.textContent = cloud ? '서버 연결됨 · Supabase' : '체험 모드 (이 기기에만 저장)';
    badge.className = 'pill ' + (cloud ? 'pill-good' : 'pill-quiet');

    $('adminDemoNotice').hidden = cloud;
    var loggedIn = !!(state.adminSession && state.adminSession.accessToken);
    $('adminLoginForm').hidden = !cloud || loggedIn;
    $('adminSessionBar').hidden = !cloud || !loggedIn;
    $('adminWho').textContent = loggedIn ? ('관리자: ' + (state.adminSession.email || '')) : '';
    $('adminRefreshRow').hidden = cloud && !loggedIn;
    renderAdminList();
  }

  function renderAdminList() {
    var box = $('adminList');
    box.textContent = '';
    var cloud = cloudConfigured();
    var loggedIn = !!(state.adminSession && state.adminSession.accessToken);
    if (cloud && !loggedIn) {
      $('adminEmpty').hidden = true;
      return;
    }
    var ads = (state.adminAds || []).slice();
    var order = { pending: 0, approved: 1, paused: 2, rejected: 3 };
    ads.sort(function (a, b) {
      var oa = (order[a.status] === undefined) ? 9 : order[a.status];
      var ob = (order[b.status] === undefined) ? 9 : order[b.status];
      var o = oa - ob;
      return o !== 0 ? o : String(b.created_at || '').localeCompare(String(a.created_at || ''));
    });
    for (var i = 0; i < ads.length; i++) box.appendChild(buildAdminCard(ads[i]));
    $('adminEmpty').hidden = ads.length > 0;
    $('adminEmpty').textContent = '신청된 광고가 없어요.';
  }

  function makeAdminBtn(label, cls, handler) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ' + cls;
    b.textContent = label;
    b.addEventListener('click', handler);
    return b;
  }

  function buildAdminCard(ad) {
    var card = document.createElement('div');
    card.className = 'admin-card is-' + ad.status;
    card.setAttribute('data-id', ad.id || '');

    var top = document.createElement('div');
    top.className = 'admin-card-top';
    var shop = document.createElement('span');
    shop.className = 'admin-shop';
    shop.textContent = ad.shop_name || '';
    var pill = document.createElement('span');
    pill.className = 'status-pill status-' + ad.status;
    pill.textContent = A.statusLabel(ad.status);
    top.appendChild(shop); top.appendChild(pill);

    var msg = document.createElement('p');
    msg.className = 'admin-msg';
    msg.textContent = ad.message || '';

    var meta = document.createElement('p');
    meta.className = 'admin-meta';
    var bits = [];
    if (ad.region) bits.push('지역: ' + ad.region);
    if (ad.start_date || ad.end_date) bits.push('기간: ' + (ad.start_date || '?') + ' ~ ' + (ad.end_date || '?'));
    if (ad.contact) bits.push('연락처: ' + ad.contact + (ad.contact_public ? ' (공개)' : ' (관리자만)'));
    if (ad.link_url) bits.push('링크: ' + ad.link_url);
    if (ad.id) bits.push('ID: ' + String(ad.id).slice(0, 18));
    meta.textContent = bits.join(' · ');

    card.appendChild(top);
    card.appendChild(msg);
    card.appendChild(meta);

    var actions = document.createElement('div');
    actions.className = 'admin-actions';
    if (A.canTransition(ad.status, 'approved')) {
      actions.appendChild(makeAdminBtn(ad.status === 'paused' ? '다시 노출' : '승인', 'btn-primary', function () { changeAdStatus(ad, 'approved'); }));
    }
    if (A.canTransition(ad.status, 'paused')) {
      actions.appendChild(makeAdminBtn('중지', 'btn-ghost', function () { changeAdStatus(ad, 'paused'); }));
    }
    if (A.canTransition(ad.status, 'rejected')) {
      actions.appendChild(makeAdminBtn('반려', 'btn-danger', function () { changeAdStatus(ad, 'rejected'); }));
    }
    actions.appendChild(makeAdminBtn('삭제', 'btn-danger', function () { deleteAd(ad); }));
    card.appendChild(actions);
    return card;
  }

  function saveAdminSession() {
    try {
      if (state.adminSession) window.sessionStorage.setItem(KEYS.adminSession, JSON.stringify(state.adminSession));
      else window.sessionStorage.removeItem(KEYS.adminSession);
    } catch (e) {}
  }

  async function adminRefresh() {
    if (!state.adminSession || !state.adminSession.refreshToken) return false;
    var r = await supaFetch(C.refreshRequest(cloudConfig(), state.adminSession.refreshToken));
    if (!r.ok) return false;
    var parsed = C.parseAuthResponse(r.json);
    if (!parsed.ok) return false;
    var merged = Object.assign({}, state.adminSession, parsed.session);
    merged.email = parsed.session.email || state.adminSession.email || '';
    state.adminSession = merged;
    saveAdminSession();
    return true;
  }

  async function adminCall(builder) {
    if (!state.adminSession || !state.adminSession.accessToken) return { ok: false, status: 401, json: null, text: '' };
    if (state.adminSession.expiresAt && state.adminSession.expiresAt < Date.now() + 30000) {
      await adminRefresh();
    }
    var reqObj = builder(state.adminSession.accessToken);
    if (!reqObj) return { ok: false, status: 0, json: { message: '잘못된 요청이에요.' }, text: '' };
    var res = await supaFetch(reqObj);
    if (res.status === 401 && state.adminSession.refreshToken) {
      var ok = await adminRefresh();
      if (ok) {
        var req2 = builder(state.adminSession.accessToken);
        if (req2) res = await supaFetch(req2);
      }
    }
    return res;
  }

  async function refreshAdminList() {
    if (!cloudConfigured()) {
      state.adminAds = ((state.demoAds && state.demoAds.ads) || []).slice();
      renderAdMode();
      return;
    }
    if (!state.adminSession || !state.adminSession.accessToken) {
      state.adminAds = [];
      renderAdMode();
      return;
    }
    var res = await adminCall(function (token) { return C.adminAdsRequest(cloudConfig(), token); });
    if (res.status === 401) {
      state.adminSession = null;
      clearAdminSession();
      state.adminAds = [];
      renderAdMode();
      toast('로그인이 만료됐어요. 다시 로그인해 주세요.');
      return;
    }
    if (res.ok) state.adminAds = C.parseAds(res.json);
    else if (res.status !== 0) toast(C.apiErrorMessage(res.status, res.json));
    renderAdMode();
    renderCommunityMode();
    renderCommunity();
  }

  async function handleAdminLogin(ev) {
    if (ev) ev.preventDefault();
    var note = $('adminLoginNote');
    var email = $('adminEmail').value.trim();
    var pw = $('adminPassword').value;
    if (!email || !pw) {
      note.hidden = false;
      note.className = 'form-note is-error';
      note.textContent = '이메일과 비밀번호를 모두 적어 주세요.';
      return;
    }
    var btn = $('adminLoginBtn');
    btn.disabled = true;
    try {
      var r = await supaFetch(C.signInRequest(cloudConfig(), email, pw));
      var parsed = C.parseAuthResponse(r.json);
      if (!r.ok || !parsed.ok) {
        note.hidden = false;
        note.className = 'form-note is-error';
        note.textContent = (parsed && parsed.message) || C.apiErrorMessage(r.status, r.json);
        return;
      }
      state.adminSession = parsed.session;
      state.adminSession.email = parsed.session.email || email;
      saveAdminSession();
      $('adminPassword').value = '';
      note.hidden = true;
      renderAdMode();
      renderCommunityMode();
      renderCommunity();
      await refreshAdminList();
      toast('관리자로 로그인했어요');
    } finally {
      btn.disabled = false;
    }
  }

  function handleAdminLogout() {
    state.adminSession = null;
    state.adminAds = [];
    clearAdminSession();
    renderAdMode();
    renderCommunityMode();
    renderCommunity();
    toast('로그아웃했어요');
  }

  async function changeAdStatus(ad, status) {
    if (status === 'rejected' && !window.confirm('「' + ad.shop_name + '」 광고를 반려할까요?')) return;
    if (!cloudConfigured()) {
      var r = A.demoSetStatus(state.demoAds, ad.id, status);
      if (!r.ok) { toast(r.error || '상태를 바꾸지 못했어요'); return; }
      state.demoAds = r.demo;
      saveDemoAds();
      await refreshAdminList();
      await refreshBannerAds();
      toast('“' + ad.shop_name + '” → ' + A.statusLabel(status));
      return;
    }
    var res = await adminCall(function (token) { return C.updateStatusRequest(cloudConfig(), token, ad.id, status); });
    if (!res.ok || res.status >= 400) { toast(C.apiErrorMessage(res.status, res.json)); return; }
    await refreshAdminList();
    await refreshBannerAds();
    toast('“' + ad.shop_name + '” → ' + A.statusLabel(status));
  }

  async function deleteAd(ad) {
    if (!window.confirm('「' + ad.shop_name + '」 광고를 완전히 삭제할까요?')) return;
    if (!cloudConfigured()) {
      var r = A.demoDelete(state.demoAds, ad.id);
      if (!r.ok) { toast(r.error || '삭제하지 못했어요'); return; }
      state.demoAds = r.demo;
      saveDemoAds();
      await refreshAdminList();
      await refreshBannerAds();
      toast('광고를 삭제했어요');
      return;
    }
    var res = await adminCall(function (token) { return C.deleteAdRequest(cloudConfig(), token, ad.id); });
    if (!res.ok || res.status >= 400) { toast(C.apiErrorMessage(res.status, res.json)); return; }
    await refreshAdminList();
    await refreshBannerAds();
    toast('광고를 삭제했어요');
  }

  /* ------------------------------------------------------------------ *
   * 사진 (카메라/첨부 → 640px JPEG 압축 → IndexedDB 사진 저장소) + 사진첩
   * ------------------------------------------------------------------ */

  var PHOTO_MAX_SIDE = 640;
  var PHOTO_JPEG_QUALITY = 0.65;
  var PHOTO_SOURCE_LABEL = { memo: '메모', community: '정보방', album: '사진첩' };

  function photoRefOk(id) {
    var s = String(id == null ? '' : id);
    return /^[a-zA-Z0-9_\-]{1,80}$/.test(s) ? s : '';
  }

  function photoSrcForId(id) {
    var sid = photoRefOk(id);
    if (!sid) return '';
    var it = state.photoMap[sid];
    return it ? Ph.safePhotoSrc(it.dataUrl) : '';
  }

  function photoSrcForMemo(m) {
    return (m && m.photoId) ? photoSrcForId(m.photoId) : '';
  }

  function photoSrcForPost(p) {
    if (!p) return '';
    if (p.photoId) {
      var local = photoSrcForId(p.photoId);
      if (local) return local;
    }
    return p.photo ? Ph.safePhotoSrc(p.photo) : '';
  }

  /** 파일 → 640px 이하 JPEG(품질 0.65) data URL 로 줄인다. (canvas 미지원 환경은 안내만) */
  function compressImageFile(file) {
    return new Promise(function (resolve) {
      if (!file) { resolve({ ok: false, error: '사진 파일이 없어요.' }); return; }
      if (!/^image\//i.test(String(file.type || ''))) {
        resolve({ ok: false, error: '사진(이미지) 파일만 첨부할 수 있어요.' });
        return;
      }
      if (typeof window.FileReader === 'undefined' || typeof window.Image === 'undefined' || typeof document === 'undefined' || !document.createElement) {
        resolve({ ok: false, error: '이 브라우저에서는 사진을 줄일 수 없어요. 크롬에서 열어 주세요.' });
        return;
      }
      var reader;
      try { reader = new window.FileReader(); } catch (e) { resolve({ ok: false, error: '사진을 읽을 수 없어요.' }); return; }
      reader.onerror = function () { resolve({ ok: false, error: '사진을 읽지 못했어요.' }); };
      reader.onload = function () {
        var img;
        try { img = new window.Image(); } catch (e) { resolve({ ok: false, error: '사진을 열 수 없어요.' }); return; }
        img.onerror = function () { resolve({ ok: false, error: '사진을 열지 못했어요. 다른 사진으로 해 주세요.' }); };
        img.onload = function () {
          try {
            var w0 = Number(img.naturalWidth || img.width) || PHOTO_MAX_SIDE;
            var h0 = Number(img.naturalHeight || img.height) || PHOTO_MAX_SIDE;
            var scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(w0, h0));
            var w = Math.max(1, Math.round(w0 * scale));
            var h = Math.max(1, Math.round(h0 * scale));
            var canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            var ctx = canvas.getContext && canvas.getContext('2d');
            if (!ctx) { resolve({ ok: false, error: '이 브라우저에서는 사진을 줄일 수 없어요.' }); return; }
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            var dataUrl = canvas.toDataURL('image/jpeg', PHOTO_JPEG_QUALITY);
            var safe = Ph.safePhotoDataUrl(dataUrl);
            if (!safe) { resolve({ ok: false, error: '사진을 JPEG 로 바꾸지 못했어요. 다시 시도해 주세요.' }); return; }
            resolve({ ok: true, dataUrl: safe, bytes: Ph.dataUrlBytes(safe), width: w, height: h });
          } catch (e) {
            resolve({ ok: false, error: '사진을 줄이지 못했어요. 다시 시도해 주세요.' });
          }
        };
        try { img.src = String(reader.result || ''); } catch (e) { resolve({ ok: false, error: '사진을 열지 못했어요.' }); }
      };
      try { reader.readAsDataURL(file); } catch (e) { resolve({ ok: false, error: '사진을 읽지 못했어요.' }); }
    });
  }

  function refreshPhotos() {
    return Ph.init().then(function () { return Ph.list(); }).then(function (items) {
      state.photos = items || [];
      state.photoMap = {};
      for (var i = 0; i < state.photos.length; i++) state.photoMap[state.photos[i].id] = state.photos[i];
      state.photoMode = Ph.mode();
      renderPhotoAlbum();
      renderMemos();
      renderCommunity();
      if (state.currentAnswer && state.currentAnswer.kind === 'memo') renderAnswer(state.currentAnswer);
      return state.photos;
    }).catch(function () {
      state.photos = [];
      state.photoMap = {};
      renderPhotoAlbum();
      return state.photos;
    });
  }

  function openPhotoModal(src, title) {
    var safe = Ph.safePhotoSrc(src);
    if (!safe) { toast('사진을 열 수 없어요'); return; }
    $('photoDialogTitle').textContent = String(title || '사진');
    $('photoDialogImg').setAttribute('src', safe);
    $('photoDialog').hidden = false;
  }

  function closePhotoModal() {
    $('photoDialog').hidden = true;
    $('photoDialogImg').removeAttribute('src');
  }

  function formatPhotoDate(iso) {
    try {
      var d = new Date(iso);
      return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + X.pad2(d.getHours()) + ':' + X.pad2(d.getMinutes());
    } catch (e) { return ''; }
  }

  function renderPhotoAlbum() {
    var stats = Ph.stats();
    var stEl = $('photoAlbumStats');
    if (stEl) {
      stEl.textContent = stats.count
        ? '(' + stats.count + '장 · 약 ' + Ph.formatBytes(stats.bytes) + (state.photoMode === 'idb' ? '' : (state.photoMode === 'local' ? ' · 임시 저장' : ' · 메모리만')) + ')'
        : '';
    }
    var grid = $('photoAlbumGrid');
    if (!grid) return;
    grid.textContent = '';
    var items = state.photos || [];
    for (var i = 0; i < items.length; i++) grid.appendChild(buildAlbumCard(items[i]));
    var empty = $('photoAlbumEmpty');
    if (empty) empty.hidden = items.length > 0;
    var badge = $('homePhotoCount');
    if (badge) {
      badge.hidden = items.length === 0;
      badge.textContent = items.length + '장';
    }
  }

  function buildAlbumCard(it) {
    var card = document.createElement('div');
    card.className = 'photo-card';
    card.setAttribute('data-id', String(it.id || ''));

    var thumbBtn = document.createElement('button');
    thumbBtn.type = 'button';
    thumbBtn.className = 'photo-thumb-btn album-thumb';
    thumbBtn.setAttribute('aria-label', '사진 크게 보기: ' + (it.label || '사진'));
    var img = document.createElement('img');
    img.className = 'photo-thumb';
    img.setAttribute('alt', it.label || '사진첩 사진');
    img.setAttribute('src', Ph.safePhotoSrc(it.dataUrl));
    thumbBtn.appendChild(img);
    thumbBtn.addEventListener('click', function () {
      openPhotoModal(it.dataUrl, (it.label || PHOTO_SOURCE_LABEL[it.source] || '사진') + ' · ' + formatPhotoDate(it.createdAt));
    });

    var badge = document.createElement('span');
    badge.className = 'photo-badge is-' + (it.source || 'album');
    badge.textContent = PHOTO_SOURCE_LABEL[it.source] || '사진첩';

    var meta = document.createElement('div');
    meta.className = 'photo-meta';
    var label = document.createElement('span');
    label.className = 'photo-label';
    label.textContent = it.label || '(이름 없음)';
    var size = document.createElement('span');
    size.className = 'photo-size';
    size.textContent = Ph.formatBytes(it.bytes) + ' · ' + formatPhotoDate(it.createdAt);
    meta.appendChild(label);
    meta.appendChild(size);

    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-danger btn-small photo-del';
    del.textContent = '삭제';
    del.addEventListener('click', function () { deletePhotoFromAlbum(it); });

    card.appendChild(thumbBtn);
    card.appendChild(badge);
    card.appendChild(meta);
    card.appendChild(del);
    return card;
  }

  function clearPhotoLinks(item) {
    if (!item) return;
    var refId = String(item.refId || '');
    if (item.source === 'memo') {
      var memos = state.memos || [];
      var changed = false;
      for (var i = 0; i < memos.length; i++) {
        if (memos[i].photoId === item.id || (refId && memos[i].id === refId && memos[i].photoId)) {
          memos[i] = Object.assign({}, memos[i]);
          memos[i].photoId = '';
          changed = true;
        }
      }
      if (changed) { saveMemos(); renderMemos(); }
    } else if (item.source === 'community') {
      var posts = (state.community && state.community.posts) || [];
      var changed2 = false;
      for (var j = 0; j < posts.length; j++) {
        if (posts[j].photoId === item.id || (refId && posts[j].id === refId && posts[j].photoId)) {
          posts[j].photoId = '';
          changed2 = true;
        }
      }
      if (changed2 && state.communitySource === 'demo') { saveCommunityDemo(); renderCommunity(); }
    }
  }

  async function deletePhotoFromAlbum(item) {
    if (!item) return;
    if (!window.confirm('이 사진을 사진첩에서 삭제할까요? (연결된 메모의 사진도 함께 빠져요)')) return;
    var res = await Ph.remove(item.id);
    if (!res || !res.ok) { toast((res && res.error) || '사진을 삭제하지 못했어요'); return; }
    clearPhotoLinks(item);
    await refreshPhotos();
    toast('사진을 삭제했어요');
  }

  async function handleAlbumPhotoFile(file) {
    var note = $('photoAlbumNote');
    note.textContent = '사진을 줄이는 중…';
    var comp = await compressImageFile(file);
    if (!comp.ok) { note.textContent = comp.error; toast(comp.error); return; }
    var label = A.cleanLine($('photoAlbumLabel').value, 30);
    var res = await Ph.add({ source: 'album', refId: '', label: label, note: '', area: '', dataUrl: comp.dataUrl });
    if (!res || !res.ok) {
      var msg = (res && res.error) || '사진을 저장하지 못했어요.';
      note.textContent = msg;
      toast(msg);
      return;
    }
    $('photoAlbumLabel').value = '';
    note.textContent = '사진첩에 저장했어요 (' + Ph.formatBytes(res.item.bytes) + ')';
    await refreshPhotos();
    toast('사진첩에 저장했어요');
  }

  /* ── 메모 사진 초안 ── */

  function updateMemoPhotoDraftUI() {
    var src = Ph.safePhotoSrc(state.memoPhotoDataUrl);
    var preview = $('memoPhotoPreview');
    if (src) {
      preview.hidden = false;
      $('memoPhotoImg').setAttribute('src', src);
      $('memoPhotoRemoveBtn').hidden = false;
      $('memoPhotoBtn').textContent = '📷 다른 사진으로 바꾸기';
    } else {
      preview.hidden = true;
      $('memoPhotoImg').removeAttribute('src');
      $('memoPhotoRemoveBtn').hidden = true;
      $('memoPhotoBtn').textContent = '📷 사진 찍기 / 첨부';
    }
  }

  async function handleMemoPhotoFile(file) {
    var note = $('memoPhotoNote');
    note.textContent = '사진을 줄이는 중…';
    var comp = await compressImageFile(file);
    if (!comp.ok) { note.textContent = comp.error; toast(comp.error); return; }
    if (state.memoPhotoNew && state.memoPhotoId) {
      await Ph.remove(state.memoPhotoId);
      state.memoPhotoId = '';
      state.memoPhotoNew = false;
    }
    var res = await Ph.add({
      source: 'memo', refId: '',
      label: A.cleanLine($('memoBuilding').value, 30),
      note: '',
      area: A.cleanLine($('memoDong').value, 30),
      dataUrl: comp.dataUrl
    });
    if (!res || !res.ok) {
      var msg = (res && res.error) || '사진을 저장하지 못했어요.';
      note.textContent = msg;
      toast(msg);
      return;
    }
    state.memoPhotoId = res.item.id;
    state.memoPhotoNew = true;
    state.memoPhotoDataUrl = res.item.dataUrl;
    note.textContent = '사진을 첨부했어요 (' + Ph.formatBytes(res.item.bytes) + ' · 메모를 저장하면 함께 연결돼요)';
    updateMemoPhotoDraftUI();
  }

  async function removeMemoPhotoDraft() {
    if (state.memoPhotoNew && state.memoPhotoId) {
      await Ph.remove(state.memoPhotoId);
      await refreshPhotos();
    }
    state.memoPhotoId = '';
    state.memoPhotoNew = false;
    state.memoPhotoDataUrl = '';
    $('memoPhotoNote').textContent = '사진을 뺐어요. (메모 저장 시 연결이 풀려요)';
    updateMemoPhotoDraftUI();
  }

  /* ── 정보방 사진 초안 ── */

  function updateCommunityPhotoDraftUI() {
    var src = Ph.safePhotoSrc(state.communityPhotoDataUrl);
    var preview = $('communityPhotoPreview');
    if (src) {
      preview.hidden = false;
      $('communityPhotoImg').setAttribute('src', src);
      $('communityPhotoRemoveBtn').hidden = false;
      $('communityPhotoBtn').textContent = '📷 다른 사진으로 바꾸기';
    } else {
      preview.hidden = true;
      $('communityPhotoImg').removeAttribute('src');
      $('communityPhotoRemoveBtn').hidden = true;
      $('communityPhotoBtn').textContent = '📷 사진 찍기 / 첨부';
    }
  }

  async function handleCommunityPhotoFile(file) {
    if (cloudConfigured()) {
      $('communityPhotoNote').textContent = '사진 공유는 Supabase Storage 버킷(community-photos) 연결 후 켜져요. 지금은 체험 모드에서 사진을 붙여 볼 수 있어요.';
      toast('사진은 체험 모드에서 먼저 붙여 볼 수 있어요');
      return;
    }
    var note = $('communityPhotoNote');
    note.textContent = '사진을 줄이는 중…';
    var comp = await compressImageFile(file);
    if (!comp.ok) { note.textContent = comp.error; toast(comp.error); return; }
    if (state.communityPhotoId) {
      await Ph.remove(state.communityPhotoId);
      state.communityPhotoId = '';
    }
    var res = await Ph.add({
      source: 'community', refId: '',
      label: state.communityCat || '정보방',
      note: '',
      area: A.cleanLine($('communityRegion').value, 20) || P.cityTagOf(state.settings.city) || '',
      dataUrl: comp.dataUrl
    });
    if (!res || !res.ok) {
      var msg = (res && res.error) || '사진을 저장하지 못했어요.';
      note.textContent = msg;
      toast(msg);
      return;
    }
    state.communityPhotoId = res.item.id;
    state.communityPhotoDataUrl = res.item.dataUrl;
    note.textContent = '사진을 첨부했어요 (' + Ph.formatBytes(res.item.bytes) + ' · “올리기”를 누르면 글이랑 같이 연결돼요)';
    updateCommunityPhotoDraftUI();
  }

  async function removeCommunityPhotoDraft() {
    if (state.communityPhotoId) {
      await Ph.remove(state.communityPhotoId);
      await refreshPhotos();
    }
    state.communityPhotoId = '';
    state.communityPhotoDataUrl = '';
    $('communityPhotoNote').textContent = '사진을 뺐어요.';
    updateCommunityPhotoDraftUI();
  }

  /* ------------------------------------------------------------------ *
   * 동네 정보방 (커뮤니티) — 체험 모드 / Supabase
   * ------------------------------------------------------------------ */

  function communitySeed() {
    var now = Date.now();
    return {
      v: 1,
      posts: [
        {
          id: 'demo-post-2', category: '단속 주의', region: '', nickname: '라이더',
          body: '(체험 예시) 큰길 교차로에서 오후에 단속이 잦아요. 정차 후 확인하세요.',
          likes_count: 0, comments: [], report_count: 0, hidden: false,
          created_at: new Date(now - 6 * 60 * 1000).toISOString(), demo: true, sample: true
        },
        {
          id: 'demo-post-1', category: '콜 많음', region: '', nickname: '라이더',
          body: '(체험 예시) 저녁 6시부터 9시까지 콜이 많이 들어와요.',
          likes_count: 0, comments: [], report_count: 0, hidden: false,
          created_at: new Date(now - 34 * 60 * 1000).toISOString(), demo: true, sample: true
        }
      ]
    };
  }

  function normalizeDemoComment(c) {
    if (!c || typeof c !== 'object') return null;
    var body = A.cleanLine(c.body, COMMUNITY_COMMENT_MAX);
    if (!body) return null;
    return {
      id: String(c.id || ('demo-comment-' + Date.now() + '_' + Math.floor(Math.random() * 1000))),
      nickname: A.cleanLine(c.nickname, COMMUNITY_MAX_NICK) || '라이더',
      body: body,
      created_at: String(c.created_at || new Date().toISOString()),
      mine: !!c.mine
    };
  }

  function normalizeDemoComments(list) {
    var out = [];
    if (!Array.isArray(list)) return out;
    for (var i = 0; i < list.length; i++) {
      var c = normalizeDemoComment(list[i]);
      if (c) out.push(c);
    }
    return out.slice(0, 50);
  }

  function normalizeDemoPost(p) {
    if (!p || typeof p !== 'object') return null;
    // v2.16.5: '공지' 카테고리도 보존 (알림함에서 공지로 분류 · 기존 9종 외 나머지는 기타)
    var rawCat = String(p.category || '');
    var cat = (rawCat === '공지' || COMMUNITY_CATEGORIES.indexOf(rawCat) >= 0) ? rawCat : '기타';
    var body = A.cleanLine(p.body, COMMUNITY_MAX_BODY);
    if (!body) return null;
    var rc = Number(p.report_count) || 0;
    var lc = Number(p.likes_count) || 0;
    return {
      id: String(p.id || ('demo-post-' + Date.now() + '_' + Math.floor(Math.random() * 1000))),
      category: cat,
      region: A.cleanLine(p.region, 20),
      body: body,
      nickname: A.cleanLine(p.nickname, COMMUNITY_MAX_NICK) || '',
      photoId: photoRefOk(p.photoId),
      likes_count: lc > 0 ? Math.floor(lc) : 0,
      comments: normalizeDemoComments(p.comments),
      report_count: rc > 0 ? Math.floor(rc) : 0,
      hidden: !!p.hidden,
      urgent: !!p.urgent,   // v2.13.0 🚨 긴급 단속 알림
      created_at: String(p.created_at || new Date().toISOString()),
      demo: true,
      sample: !!p.sample
    };
  }

  function catClass(cat) {
    if (cat === '콜 많음') return 'call';
    if (cat === '도로 막힘') return 'road';
    if (cat === '단속 주의') return 'trap';
    if (cat === '노면 미끄러움') return 'slip';
    if (cat === '배민') return 'baemin';
    if (cat === '쿠팡') return 'coupang';
    if (cat === '장비') return 'gear';
    if (cat === '사고·보험') return 'safety';
    return 'etc';
  }

  function getCommunityPosts() {
    if (state.communitySource === 'cloud') return state.cloudPosts || [];
    return (state.community && state.community.posts) || [];
  }

  function visibleCommunityPosts() {
    var list = getCommunityPosts();
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p || p.hidden) continue;
      if (isCommunityPostHidden(p.id)) continue;   // v2.17.16: 내 폰 화면에서 지운 글
      if (state.communityReported[String(p.id)]) continue;
      out.push(p);
    }
    out.sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); });
    return out.slice(0, 20);
  }

  function postNickname(p) {
    var n = A.cleanLine(p && p.nickname, COMMUNITY_MAX_NICK);
    return n || '라이더';
  }

  function nicknameInitial(nick) {
    var s = String(nick || '라이더');
    if (typeof Array.from === 'function') {
      try { var a = Array.from(s); return a.length ? a[0] : '라'; } catch (e) {}
    }
    return s.charAt(0) || '라';
  }

  function nicknameHue(nick) {
    var s = String(nick || '');
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
    return h;
  }

  function avatarColor(nick) {
    // v2.16.0 점검: 흰 글씨와의 대비 4.5:1 이상(가장 밝은 노랑 계열도 4.9:1) — 44% → 30%
    return 'hsl(' + nicknameHue(nick) + ', 52%, 30%)';
  }

  function postLikes(p) {
    var n = Number(p && p.likes_count);
    return (n > 0) ? Math.floor(n) : 0;
  }

  function postCommentList(p) {
    return (p && Array.isArray(p.comments)) ? p.comments : [];
  }

  function postCommentCount(p) { return postCommentList(p).length; }

  function postScore(p) { return postLikes(p) + postCommentCount(p) * 2; }

  function findDemoPost(id) {
    var posts = (state.community && state.community.posts) || [];
    for (var i = 0; i < posts.length; i++) {
      if (String(posts[i].id) === String(id)) return posts[i];
    }
    return null;
  }

  function currentCommunityNickname() {
    var el = $('communityNickname');
    var raw = el ? el.value : state.communityNickname;
    var clean = A.cleanLine(raw, COMMUNITY_MAX_NICK);
    if (clean !== state.communityNickname) {
      state.communityNickname = clean;
      saveCommunityNickname();
    }
    return clean;
  }

  function feedCommunityPosts(vis) {
    var base = (vis && vis.length !== undefined) ? vis.slice() : visibleCommunityPosts();
    var filter = state.communityFilter || COMMUNITY_FEED_ALL;
    if (filter !== COMMUNITY_FEED_ALL) {
      base = base.filter(function (p) { return p && p.category === filter; });
    }
    if (state.communitySort === 'popular') {
      base.sort(function (a, b) {
        var sa = postScore(a), sb = postScore(b);
        if (sb !== sa) return sb - sa;
        return String(b.created_at || '').localeCompare(String(a.created_at || ''));
      });
    } else {
      base.sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); });
    }
    // v2.13.0: 아직 만료되지 않은 긴급 글은 목록 맨 위에 고정한다
    var now = Date.now();
    var hot = [], rest = [];
    for (var i = 0; i < base.length; i++) {
      if (urgentIsActive(base[i], now)) hot.push(base[i]);
      else rest.push(base[i]);
    }
    return hot.length ? hot.concat(rest) : base;
  }

  function renderCommunityFeedUI() {
    var sortBtns = document.querySelectorAll('#communityFeedBar .feed-sort-btn');
    for (var i = 0; i < sortBtns.length; i++) {
      var on = sortBtns[i].getAttribute('data-sort') === state.communitySort;
      sortBtns[i].classList.toggle('is-active', on);
      sortBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var chips = document.querySelectorAll('#communityFeedCats .chip');
    var filter = state.communityFilter || COMMUNITY_FEED_ALL;
    for (var j = 0; j < chips.length; j++) {
      var onf = chips[j].getAttribute('data-filtercat') === filter;
      chips[j].classList.toggle('is-active', onf);
      chips[j].setAttribute('aria-pressed', onf ? 'true' : 'false');
    }
  }

  function isCommunityAdmin() {
    if (cloudConfigured()) return !!(state.adminSession && state.adminSession.accessToken);
    return !!state.communityAdminLocal;
  }

  function renderCommunityMode() {
    var cloud = cloudConfigured();
    var badge = $('communityModeBadge');
    if (badge) {
      badge.textContent = cloud ? '서버 연결됨 · Supabase' : '체험 모드 (이 기기에만 저장)';
      badge.className = 'pill ' + (cloud ? 'pill-good' : 'pill-quiet');
    }
    var admin = isCommunityAdmin();
    var toggle = $('communityAdminToggle');
    if (toggle) {
      toggle.textContent = cloud ? (admin ? '관리자 로그인됨' : '관리자 로그인 필요') : (state.communityAdminLocal ? '관리자 모드 끄기' : '관리자 모드');
      toggle.setAttribute('aria-pressed', admin ? 'true' : 'false');
      toggle.classList.toggle('is-on', admin);
    }
    var pBtn = $('communityPhotoBtn');
    if (pBtn) {
      if (cloud) {
        pBtn.disabled = true;
        $('communityPhotoNote').textContent = '사진 공유는 Supabase Storage 버킷(community-photos) 연결 후 켜져요. 사진은 [메모·기록 → 사진첩]에 저장해 두세요.';
      } else {
        pBtn.disabled = false;
        if (!state.communityPhotoId) $('communityPhotoNote').textContent = '';
      }
    }
    var bar = $('communityAdminBar');
    if (bar) {
      bar.hidden = false;
      if (cloud) {
        bar.textContent = admin
          ? ('관리자 모드: ' + (state.adminSession.email || '관리자') + ' — 글마다 삭제 버튼이 보여요.')
          : '각자 삭제·전체 삭제는 내 폰 화면에서만 지워져요 (다른 라이더 폰에는 그대로 있어요). · 관리자 서버 삭제는 [광고 → 관리자 승인]에서 로그인';
      } else {
        bar.textContent = admin
          ? '관리자 모드 켜짐 (체험 모드) — 글마다 삭제 버튼이 보여요.'
          : '체험 모드 관리자 삭제: “관리자 모드” 버튼을 켜면 글마다 삭제 버튼이 보여요.';
      }
    }
  }

  async function loadCommunity(opts) {
    opts = opts || {};
    var prevSource = state.communitySource;
    if (cloudConfigured()) {
      var includeUrgent = !state.urgentColumnMissing;
      var req = C.publicCommunityPostsRequest(cloudConfig(), { includeUrgent: includeUrgent });
      var res = await supaFetch(req);
      if (!res.ok && includeUrgent && isMissingUrgentColumn(res)) {
        // v2.13.0: 서버에 urgent 컬럼이 아직 없으면 urgent 없이 다시 조회 (일반 글로 동작)
        state.urgentColumnMissing = true;
        res = await supaFetch(C.publicCommunityPostsRequest(cloudConfig()));
      }
      if (res.ok) {
        state.communitySource = 'cloud';
        state.cloudPosts = C.parseCommunityPosts(res.json);
        await loadCloudCommunityComments();
      } else if (!opts.silent) {
        toast('정보방을 불러오지 못했어요: ' + C.apiErrorMessage(res.status, res.json));
      }
    } else {
      state.communitySource = 'demo';
    }
    if (prevSource !== state.communitySource) state.communityLastTopId = '';
    state.communityLoaded = true;
    inboxSyncFromFeed();   // v2.16.5: 앱 꺼져 있을 때 온 긴급 글·공지도 정보방에서 알림함으로 동기화 (지운 글 제외)
    renderCommunityMode();
    renderCommunity();
    if (opts.watch) checkNewCommunityPosts();
    maybeAlertUrgentPost();
  }

  async function loadCloudCommunityComments() {
    var posts = state.cloudPosts || [];
    var ids = [];
    for (var i = 0; i < posts.length && ids.length < 20; i++) {
      var sid = String((posts[i] && posts[i].id) || '');
      if (/^[a-zA-Z0-9_-]{1,80}$/.test(sid)) ids.push(sid);
    }
    if (!ids.length) return;
    var reqObj = C.publicCommunityCommentsRequest(cloudConfig(), ids);
    if (!reqObj) return;
    var res = await supaFetch(reqObj);
    if (!res.ok) return;
    var grouped = C.parseCommunityComments(res.json);
    for (var j = 0; j < posts.length; j++) {
      var key = String(posts[j].id || '');
      var list = grouped[key] || [];
      for (var k = 0; k < list.length; k++) {
        if (state.communityMyComments[String(list[k].id)]) list[k].mine = true;
      }
      posts[j].comments = list;
    }
  }

  function checkNewCommunityPosts() {
    var vis = visibleCommunityPosts();
    var top = vis.length ? vis[0] : null;
    if (!top) return;
    var id = String(top.id || '');
    if (!state.communityLastTopId) { state.communityLastTopId = id; return; }
    if (id !== state.communityLastTopId) {
      state.communityLastTopId = id;
      // v2.13.0: 새 글이 긴급 단속 알림이면 작은 상단 알림 대신 아래 긴급 바·큰 소리로 알린다
      var topIsUrgent = urgentIsActive(top) && !state.urgentRead[id];
      if (!topIsUrgent && state.communityMineId !== id && state.settings.notifyBanner !== false && alertsOn()) {
        showTopNotification(top, { source: 'poll' });
      }
    }
  }

  function renderHomeLatestPost(vis) {
    var btn = $('homeLatestPost');
    if (!btn) return;
    if (!vis || !vis.length) {
      btn.hidden = true;
      return;
    }
    var p = vis[0];
    var catEl = $('homeLatestCat');
    var bodyEl = $('homeLatestBody');
    var metaEl = $('homeLatestMeta');
    if (catEl) catEl.textContent = '📣 ' + (p.category || '제보');
    if (bodyEl) bodyEl.textContent = (p.sample ? '(예시) ' : '') + (p.body || '');
    if (metaEl) {
      var parts = [];
      if (p.region) parts.push(p.region);
      parts.push(formatRelative(postTimeMs(p.created_at)));
      metaEl.textContent = parts.join(' · ');
    }
    btn.hidden = false;
  }

  function renderCommunity() {
    var vis = visibleCommunityPosts();
    renderHomeLatestPost(vis);
    var feed = feedCommunityPosts(vis);
    $('communityCount').textContent = feed.length ? '(' + feed.length + ')' : '';
    var clearMine = $('communityClearMineBtn');
    if (clearMine) {
      clearMine.hidden = vis.length <= 0;
      clearMine.textContent = '🗑️ 전체 삭제';
    }
    var box = $('communityList');
    box.textContent = '';
    for (var i = 0; i < feed.length; i++) box.appendChild(buildCommunityCard(feed[i]));
    var empty = $('communityEmpty');
    empty.hidden = feed.length > 0;
    if (!feed.length) {
      if (vis.length) {
        empty.textContent = '“' + (state.communityFilter || COMMUNITY_FEED_ALL) + '” 카테고리에는 아직 글이 없어요. 다른 카테고리를 골라 보세요.';
      } else if (getCommunityPosts().length > 0) {
        empty.textContent = '내 화면에서 지우거나 신고한 글이에요. 다른 정보가 올라오면 여기에 보여요.';
      } else {
        empty.textContent = '아직 올라온 동네 정보가 없어요. 첫 정보를 올려 보세요.';
      }
    }
    renderCommunityFeedUI();
  }

  function buildCommunityCard(p) {
    var pid = String(p.id || '');
    var urgentHot = urgentIsActive(p);
    var urgentExpired = (p.urgent === true) && !urgentHot;
    var card = document.createElement('article');
    card.className = 'community-card is-' + catClass(p.category) + (urgentHot ? ' is-urgent' : '');
    card.setAttribute('data-id', pid);

    var head = document.createElement('div');
    head.className = 'feed-head';

    var nick = postNickname(p);
    var avatar = document.createElement('span');
    avatar.className = 'feed-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = nicknameInitial(nick);
    avatar.style.background = avatarColor(nick);
    head.appendChild(avatar);

    var who = document.createElement('div');
    who.className = 'feed-who';
    if (urgentHot || urgentExpired) {
      var ub = document.createElement('span');
      ub.className = 'community-urgent-badge' + (urgentHot ? '' : ' is-expired');
      ub.textContent = urgentHot ? '긴급' : '긴급 만료';
      who.appendChild(ub);
    }
    var nickEl = document.createElement('span');
    nickEl.className = 'feed-nick';
    nickEl.textContent = nick;
    who.appendChild(nickEl);
    var cat = document.createElement('span');
    cat.className = 'community-cat is-' + catClass(p.category);
    cat.textContent = p.category || '기타';
    who.appendChild(cat);
    head.appendChild(who);

    var time = document.createElement('span');
    time.className = 'feed-time';
    time.textContent = formatRelative(postTimeMs(p.created_at));
    head.appendChild(time);
    card.appendChild(head);

    var pSrc = photoSrcForPost(p);
    if (pSrc) {
      var pbtn = document.createElement('button');
      pbtn.type = 'button';
      pbtn.className = 'photo-thumb-btn community-photo-btn';
      pbtn.setAttribute('aria-label', (p.category || '정보') + ' 사진 크게 보기');
      var pimg = document.createElement('img');
      pimg.className = 'photo-thumb';
      pimg.setAttribute('alt', (p.category || '동네 정보') + ' 사진');
      pimg.setAttribute('src', pSrc);
      pbtn.appendChild(pimg);
      pbtn.addEventListener('click', function () {
        openPhotoModal(pSrc, (p.category || '동네 정보') + (p.region ? ' · ' + p.region : ''));
      });
      card.appendChild(pbtn);
    }

    var body = document.createElement('p');
    body.className = 'community-body';
    body.textContent = p.body || '';
    card.appendChild(body);

    if (p.region || p.sample) {
      var meta = document.createElement('div');
      meta.className = 'feed-meta';
      if (p.region) {
        var region = document.createElement('span');
        region.className = 'community-region';
        region.textContent = p.region;
        meta.appendChild(region);
      }
      if (p.sample) {
        var samplePill = document.createElement('span');
        samplePill.className = 'community-sample';
        samplePill.textContent = '(체험 예시)';
        meta.appendChild(samplePill);
      }
      card.appendChild(meta);
    }

    var actions = document.createElement('div');
    actions.className = 'community-actions feed-actions';

    var liked = !!state.communityLiked[pid];
    var likeBtn = document.createElement('button');
    likeBtn.type = 'button';
    likeBtn.className = 'feed-act feed-like' + (liked ? ' is-liked' : '');
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    likeBtn.setAttribute('aria-label', '좋아요 ' + postLikes(p) + '개');
    likeBtn.textContent = (liked ? '♥' : '♡') + ' 좋아요 ' + postLikes(p);
    likeBtn.addEventListener('click', function () { toggleCommunityLike(p); });
    actions.appendChild(likeBtn);

    var open = !!state.communityOpenComments[pid];
    var cBtn = document.createElement('button');
    cBtn.type = 'button';
    cBtn.className = 'feed-act feed-comment-toggle' + (open ? ' is-open' : '');
    cBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    cBtn.textContent = '💬 댓글 ' + postCommentCount(p);
    cBtn.addEventListener('click', function () { toggleCommunityComments(p); });
    actions.appendChild(cBtn);

    var rep = document.createElement('button');
    rep.type = 'button';
    rep.className = 'btn btn-ghost btn-small community-report';
    rep.textContent = '신고';
    rep.addEventListener('click', function () { reportCommunityPost(p); });
    actions.appendChild(rep);

    if (isCommunityAdmin()) {
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn-danger btn-small community-delete';
      del.textContent = '삭제';
      del.addEventListener('click', function () { deleteCommunityPost(p); });
      actions.appendChild(del);
    } else {
      // v2.17.16 🗑️ 내 폰 화면에서만 이 글 삭제 — 한 번 누르면 바로(서버 호출 없음)
      var hideBtn = document.createElement('button');
      hideBtn.type = 'button';
      hideBtn.className = 'btn btn-ghost btn-small community-hide-btn';
      hideBtn.setAttribute('aria-label', '내 화면에서 이 글 삭제');
      hideBtn.textContent = '삭제';
      hideBtn.addEventListener('click', function () { hideCommunityPostFromView(p); });
      actions.appendChild(hideBtn);
    }
    card.appendChild(actions);

    if (open) card.appendChild(buildCommunityComments(p));
    return card;
  }

  function buildCommunityCommentRow(p, c) {
    var row = document.createElement('div');
    row.className = 'feed-comment';
    row.setAttribute('data-cid', String(c.id || ''));
    var top = document.createElement('div');
    top.className = 'feed-comment-top';
    var nk = document.createElement('span');
    nk.className = 'feed-comment-nick';
    nk.textContent = postNickname(c);
    top.appendChild(nk);
    var tm = document.createElement('span');
    tm.className = 'feed-comment-time';
    tm.textContent = formatRelative(postTimeMs(c.created_at));
    top.appendChild(tm);
    if (c.mine || isCommunityAdmin()) {
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'feed-comment-del';
      del.textContent = '삭제';
      del.addEventListener('click', function () { deleteCommunityComment(p, c); });
      top.appendChild(del);
    }
    row.appendChild(top);
    var b = document.createElement('p');
    b.className = 'feed-comment-body';
    b.textContent = c.body || '';
    row.appendChild(b);
    return row;
  }

  function buildCommunityComments(p) {
    var pid = String(p.id || '');
    var comments = postCommentList(p);
    var panel = document.createElement('div');
    panel.className = 'feed-comments';
    var list = document.createElement('div');
    list.className = 'feed-comment-list';
    if (!comments.length) {
      var none = document.createElement('p');
      none.className = 'feed-comment-empty';
      none.textContent = '아직 댓글이 없어요. 첫 댓글을 남겨 보세요.';
      list.appendChild(none);
    }
    for (var i = 0; i < comments.length; i++) list.appendChild(buildCommunityCommentRow(p, comments[i]));
    panel.appendChild(list);

    var form = document.createElement('div');
    form.className = 'feed-comment-form';
    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'text-input feed-comment-input';
    input.setAttribute('maxlength', String(COMMUNITY_COMMENT_MAX));
    input.setAttribute('placeholder', '댓글 달기 (최대 ' + COMMUNITY_COMMENT_MAX + '자)');
    input.setAttribute('aria-label', '댓글 입력');
    input.value = state.communityCommentDrafts[pid] || '';
    input.addEventListener('input', function () { state.communityCommentDrafts[pid] = String(input.value || ''); });
    form.appendChild(input);
    var send = document.createElement('button');
    send.type = 'button';
    send.className = 'btn btn-primary btn-small feed-comment-send';
    send.textContent = '등록';
    send.addEventListener('click', function () { submitCommunityComment(p, input.value); });
    form.appendChild(send);
    panel.appendChild(form);
    return panel;
  }

  function setCommunityLikeLocal(p, delta) {
    var cur = Number(p && p.likes_count) || 0;
    var next = cur + delta;
    if (next < 0) next = 0;
    if (p) p.likes_count = next;
  }

  function toggleCommunityLike(p) {
    if (!p) return;
    var id = String(p.id || '');
    if (!id) return;
    var wasLiked = !!state.communityLiked[id];
    var delta = wasLiked ? -1 : 1;

    if (state.communitySource === 'cloud' && cloudConfigured()) {
      var reqObj = C.bumpCommunityLikeRequest(cloudConfig(), id, delta);
      if (!reqObj) { toast('좋아요를 누를 수 없어요'); return; }
      setCommunityLikeLocal(p, delta);
      if (delta > 0) state.communityLiked[id] = true; else delete state.communityLiked[id];
      saveCommunityLiked();
      renderCommunity();
      supaFetch(reqObj).then(function (res) {
        if (res.ok) return;
        setCommunityLikeLocal(p, -delta);
        if (wasLiked) state.communityLiked[id] = true; else delete state.communityLiked[id];
        saveCommunityLiked();
        renderCommunity();
        toast('좋아요를 저장하지 못했어요: ' + C.apiErrorMessage(res.status, res.json));
      });
      return;
    }

    var target = findDemoPost(id) || p;
    setCommunityLikeLocal(target, delta);
    if (delta > 0) state.communityLiked[id] = true; else delete state.communityLiked[id];
    if (!saveCommunityDemo()) {
      setCommunityLikeLocal(target, -delta);
      if (wasLiked) state.communityLiked[id] = true; else delete state.communityLiked[id];
      toast('저장 공간이 부족해 좋아요를 저장하지 못했어요');
      renderCommunity();
      return;
    }
    saveCommunityLiked();
    renderCommunity();
  }

  function toggleCommunityComments(p) {
    if (!p) return;
    var id = String(p.id || '');
    if (!id) return;
    if (state.communityOpenComments[id]) delete state.communityOpenComments[id];
    else state.communityOpenComments[id] = true;
    renderCommunity();
  }

  async function submitCommunityComment(p, rawValue) {
    if (!p) return;
    var id = String(p.id || '');
    if (!id) return;
    var body = A.cleanLine(rawValue, COMMUNITY_COMMENT_MAX);
    if (!body) { toast('댓글을 적어 주세요'); return; }
    var nick = currentCommunityNickname() || '라이더';

    if (state.communitySource === 'cloud' && cloudConfigured()) {
      var reqObj = C.insertCommunityCommentRequest(cloudConfig(), {
        post_id: id, nickname: nick, body: body, client_token: communityDeviceToken()
      });
      if (!reqObj) { toast('이 글에는 댓글을 달 수 없어요'); return; }
      var res = await supaFetch(reqObj);
      if (!res.ok) {
        toast('댓글을 올리지 못했어요: ' + C.apiErrorMessage(res.status, res.json));
        return;
      }
      state.communityCommentDrafts[id] = '';
      state.communityOpenComments[id] = true;
      try {
        var created = Array.isArray(res.json) ? res.json[0] : res.json;
        var newCid = String((created && created.id) || '');
        if (/^[a-zA-Z0-9_-]{1,80}$/.test(newCid)) {
          state.communityMyComments[newCid] = true;
          saveCommunityMyComments();
        }
      } catch (e) {}
      await loadCommunity({ silent: true });
      toast('댓글을 달았어요');
      return;
    }

    var post = findDemoPost(id);
    if (!post) return;
    if (!Array.isArray(post.comments)) post.comments = [];
    post.comments.push({
      id: 'demo-comment-' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      nickname: nick,
      body: body,
      created_at: new Date().toISOString(),
      mine: true
    });
    if (!saveCommunityDemo()) {
      post.comments.pop();
      toast('저장 공간이 부족해 댓글을 달지 못했어요');
      return;
    }
    state.communityCommentDrafts[id] = '';
    state.communityOpenComments[id] = true;
    renderCommunity();
    toast('댓글을 달았어요');
  }

  async function deleteCommunityComment(p, c) {
    if (!p || !c) return;
    var pid = String(p.id || '');
    var cid = String(c.id || '');
    if (!cid) return;
    if (!(c.mine || isCommunityAdmin())) { toast('내 댓글만 삭제할 수 있어요'); return; }
    if (!window.confirm('이 댓글을 삭제할까요?')) return;

    if (state.communitySource === 'cloud' && cloudConfigured()) {
      if (isCommunityAdmin()) {
        var res = await adminCall(function (token) { return C.deleteCommunityCommentRequest(cloudConfig(), token, cid); });
        if (!res.ok || res.status >= 400) { toast(C.apiErrorMessage(res.status, res.json)); return; }
        await loadCommunity({ silent: true });
        toast('댓글을 삭제했어요');
        return;
      }
      var rpc = C.deleteCommunityCommentRpcRequest(cloudConfig(), cid, communityDeviceToken());
      if (!rpc) return;
      var rr = await supaFetch(rpc);
      if (!rr.ok) { toast('댓글을 삭제하지 못했어요: ' + C.apiErrorMessage(rr.status, rr.json)); return; }
      if (state.communityMyComments[cid]) { delete state.communityMyComments[cid]; saveCommunityMyComments(); }
      await loadCommunity({ silent: true });
      toast('댓글을 삭제했어요');
      return;
    }

    var post = findDemoPost(pid);
    if (!post || !Array.isArray(post.comments)) return;
    var prev = post.comments.slice();
    post.comments = post.comments.filter(function (x) { return String(x.id) !== cid; });
    if (!saveCommunityDemo()) {
      post.comments = prev;
      toast('댓글을 삭제하지 못했어요');
      return;
    }
    renderCommunity();
    toast('댓글을 삭제했어요');
  }

  function postTimeMs(createdAt) {
    var t = 0;
    try { t = Date.parse(String(createdAt || '')); } catch (e) { t = 0; }
    if (!t || isNaN(t)) {
      try { t = new Date(createdAt).getTime(); } catch (e2) { t = 0; }
    }
    return (t && !isNaN(t)) ? t : Date.now();
  }

  function updateCommunityCount() {
    var n = String($('communityNote').value || '').length;
    $('communityNoteCount').textContent = n + '/' + COMMUNITY_MAX_BODY;
  }

  function setCommunityVoiceUI(on) {
    var b = $('communityVoiceBtn');
    b.classList.toggle('is-listening', on);
    b.textContent = on ? '🎤 듣는 중… (눌러서 멈추기)' : '🎤 말해서 올리기';
    $('communityVoiceHint').textContent = on
      ? '듣는 중… 말을 마치면 메모 칸에 적어드려요'
      : '버튼을 누르고 말하면 메모 칸에 자동으로 적혀요. 확인한 뒤 “올리기”를 누르세요.';
  }

  function communityRecErrorText(err) {
    var map = {
      'not-allowed': '마이크 권한이 막혀 있어요. 주소창의 자물쇠/사이트 설정에서 마이크를 “허용”으로 바꿔 주세요.',
      'service-not-allowed': '이 브라우저에서는 음성 인식이 막혀 있어요. 크롬에서 열어 주세요.',
      'no-speech': '잘 안 들렸어요. 다시 눌러서 말해 주세요.',
      'audio-capture': '마이크를 찾을 수 없어요. 마이크가 연결됐는지 확인해 주세요.',
      'network': '인터넷 연결을 확인해 주세요. 음성 인식은 인터넷이 필요해요.',
      'language-not-supported': '한국어 음성 인식을 지원하지 않아요.'
    };
    return map[err] || ('음성 인식 오류: ' + err);
  }

  var _commSilenceTimer = null;
  var _commMaxTimer = null;
  function clearCommTimers() {
    if (_commSilenceTimer) { clearTimeout(_commSilenceTimer); _commSilenceTimer = null; }
    if (_commMaxTimer) { clearTimeout(_commMaxTimer); _commMaxTimer = null; }
  }

  function startCommunityVoice() {
    if (!speechRecognitionAvailable()) {
      $('communityVoiceHint').textContent = '이 브라우저에서는 음성 인식을 쓸 수 없어요. 아래 메모 칸에 직접 적어 주세요.';
      toast('메모 칸에 직접 적어 주세요');
      try { $('communityNote').focus(); } catch (e) {}
      return;
    }
    if (state.communityListening && state.communityRec) {
      clearCommTimers();
      try { state.communityRec.stop(); } catch (e) {}
      return;
    }
    try {
      clearCommTimers();
      var rec = newSpeechRecognition();
      rec.lang = 'ko-KR';
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 5;   // v2.17.19: 후보 5개 스마트 선택
      state.communityRec = rec;
      state.communityListening = true;
      state.communityGotFinal = false;
      state.communityInterim = '';
      state.communityFinalBuf = '';
      setCommunityVoiceUI(true);
      $('communityVoiceHint').textContent = '듣는 중… 천천히 말씀하세요 (4초 조용하면 자동 완료 · 최대 30초)';
      function scheduleSilenceStop() {
        if (_commSilenceTimer) clearTimeout(_commSilenceTimer);
        _commSilenceTimer = setTimeout(function () {
          if (state.communityListening && state.communityRec) {
            try { state.communityRec.stop(); } catch (e) {}
          }
        }, 4000);
      }
      _commMaxTimer = setTimeout(function () {
        if (state.communityListening && state.communityRec) {
          try { state.communityRec.stop(); } catch (e) {}
        }
      }, 30000);
      rec.onresult = function (ev) {
        var interim = '', finalAll = '';
        var hadFinal = false;
        try {
          for (var i = 0; i < ev.results.length; i++) {
            var r = ev.results[i];
            var t = X.pickBestSpeechAlternative(r, 'community');
            if (r.isFinal) { hadFinal = true; if (t) finalAll += (finalAll ? ' ' : '') + t.trim(); }
            else if (t) interim += (interim ? ' ' : '') + t;
          }
        } catch (e) {}
        if (finalAll) state.communityFinalBuf = finalAll;
        var combined = (finalAll + (interim ? ' ' + interim.trim() : '')).trim();
        state.communityInterim = combined;
        if (combined) {
          $('communityNote').value = combined;
          updateCommunityCount();
          $('communityVoiceHint').textContent = '듣는 중… (4초 조용하면 자동 완료 · 눌러서 바로 멈추기)';
          scheduleSilenceStop();
        } else if (hadFinal) {
          clearCommTimers();
          state.communityListening = false;
          state.communityRec = null;
          setCommunityVoiceUI(false);
          try { rec.stop(); } catch (e) {}
          $('communityVoiceHint').textContent = X.SPEECH_NOISE_ONLY_TEXT;
          toast(X.SPEECH_NOISE_ONLY_TEXT);
        }
      };
      rec.onerror = function (ev) {
        var err = (ev && ev.error) ? ev.error : 'unknown';
        if (err === 'aborted') return;
        var pending = (state.communityFinalBuf || state.communityInterim || '').trim();
        if (err === 'no-speech' && pending.length >= 2) {
          clearCommTimers();
          state.communityGotFinal = true;
          finishCommunityVoice(pending);
          return;
        }
        clearCommTimers();
        var msg = communityRecErrorText(err);
        state.communityListening = false;
        state.communityRec = null;
        setCommunityVoiceUI(false);
        $('communityVoiceHint').textContent = msg;
      };
      rec.onend = function () {
        clearCommTimers();
        if (state.communityListening) {
          var pending = (state.communityFinalBuf || state.communityInterim || '').trim();
          if (!state.communityGotFinal && pending.length >= 2) {
            state.communityGotFinal = true;
            finishCommunityVoice(pending);
          } else {
            state.communityListening = false;
            state.communityRec = null;
            setCommunityVoiceUI(false);
          }
        }
      };
      rec.onstart = function () { $('communityVoiceHint').textContent = '듣는 중… 말을 마치면 메모 칸에 적어드려요'; };
      rec.start();
    } catch (e) {
      state.communityListening = false;
      state.communityRec = null;
      setCommunityVoiceUI(false);
      $('communityVoiceHint').textContent = '마이크를 시작할 수 없어요: ' + ((e && e.message) ? e.message : '알 수 없는 오류');
    }
  }

  function finishCommunityVoice(text) {
    state.communityListening = false;
    state.communityRec = null;
    setCommunityVoiceUI(false);
    var clean = A.cleanLine(text, COMMUNITY_MAX_BODY);
    if (clean) {
      $('communityNote').value = clean;
      updateCommunityCount();
      $('communityVoiceHint').textContent = '메모 칸에 적었어요. 확인한 뒤 “올리기”를 눌러 주세요.';
      toast('메모 칸에 적었어요');
    }
  }

  async function submitCommunityPost() {
    var note = $('communityFormNote');
    var urgentPost = !!state.communityUrgent;
    var category = COMMUNITY_CATEGORIES.indexOf(state.communityCat) >= 0 ? state.communityCat : '기타';
    var rawRegion = A.cleanLine($('communityRegion').value, 20);
    var region = rawRegion || P.cityTagOf(state.settings.city) || '';
    var body = A.cleanLine($('communityNote').value, COMMUNITY_MAX_BODY);
    var nickname = currentCommunityNickname() || '라이더';
    if (!body) {
      $('communityVoiceHint').textContent = '한 줄 메모를 적거나 “말해서 올리기”를 먼저 눌러 주세요.';
      toast('한 줄 메모를 적어 주세요');
      try { $('communityNote').focus(); } catch (e) {}
      return;
    }
    var urgentInfo = null;
    if (urgentPost) {
      category = '단속 주의';
      urgentInfo = urgentParseSpeech(body);
      // v2.25.5: 긴급 글은 말한 내용이 4자 이상이면 행정동·장소가 없어도 올라간다 (1~3자·잡음만 막는다)
      if (!rawRegion && !urgentInfo.ok) {
        note.hidden = false;
        note.className = 'form-note is-error';
        note.textContent = '긴급하게 알릴 내용을 4자 이상 적어 주세요';
        $('communityVoiceHint').textContent = '긴급하게 알릴 내용을 4자 이상 적어 주세요';
        toast('긴급하게 알릴 내용을 4자 이상 적어 주세요');
        try { $('communityNote').focus(); } catch (e) {}
        return;
      }
      if (!rawRegion && urgentInfo.ok) region = urgentInfo.place;
      region = urgentRegionWithScope(region);   // v2.17.15: 내 기본 지역 범위를 앞에 붙여 저장
      var waitMs = urgentCooldownRemainingMs();
      if (waitMs > 0) {
        note.hidden = false;
        note.className = 'form-note is-error';
        note.textContent = urgentCooldownMessage(waitMs);
        toast(urgentCooldownMessage(waitMs));
        return;
      }
      // v2.18.1: 같은 지역 + 같은 문구는 30초 안에 두 번 올릴 수 없다 (10초 쿨다운 · 다른 곳·다른 문구는 10초 만에 바로)
      var dupBody = (urgentInfo && urgentInfo.ok) ? urgentInfo.body : body;
      var dupMsForm = urgentDuplicateRemainingMs(region, dupBody);
      if (dupMsForm > 0) {
        note.hidden = false;
        note.className = 'form-note is-error';
        note.textContent = urgentDuplicateMessage(dupMsForm);
        toast(urgentDuplicateMessage(dupMsForm));
        return;
      }
    }
    var btn = $('communityPostBtn');
    btn.disabled = true;
    try {
      if (cloudConfigured()) {
        var cloudPhoto = ''; // 서버 사진 공유는 Storage 버킷 연결 후 https 주소로만 (지금은 미전송)
        var payload = { category: category, region: region, body: body, nickname: nickname, photo_url: cloudPhoto };
        if (urgentPost) { payload.urgent = true; payload.urgent_token = communityDeviceToken(); }
        var res = await supaFetch(C.insertCommunityPostRequest(cloudConfig(), payload));
        if (!res.ok && urgentPost && isServerUrgentRateLimited(res)) {
          note.hidden = false;
          note.className = 'form-note is-error';
          note.textContent = /같은 내용의 긴급 알림|30초 안에 다시 올릴 수 없어요/.test(cloudCommunityErrorMessage(res))
            ? cloudCommunityErrorMessage(res)
            : '긴급 알림은 10초에 1번만 올릴 수 있어요';
          return;
        }
        var urgentSaved = urgentPost;
        if (!res.ok && urgentPost && isMissingUrgentColumn(res)) {
          // 서버에 urgent 컬럼이 아직 없으면: 긴급 표시 없이 일반 글로라도 올린다
          state.urgentColumnMissing = true;
          urgentSaved = false;
          res = await supaFetch(C.insertCommunityPostRequest(cloudConfig(), { category: category, region: region, body: body, nickname: nickname, photo_url: cloudPhoto }));
        }
        if (!res.ok) {
          note.hidden = false;
          note.className = 'form-note is-error';
          note.textContent = '올리지 못했어요: ' + C.apiErrorMessage(res.status, res.json);
          return;
        }
        if (urgentPost && urgentSaved) {
          recordUrgentPosted(region, dupBody);
          urgent.ownPending = { body: body, nickname: nickname, at: Date.now() };
          state.communityUrgent = false;
          updateCommunityUrgentUI();
          // v2.25.13: 🔇 이 기기에서 올린 긴급 글 id 를 기억 — 보낸 폰에서 다시 울리지 않는다
          var ownUrgentRow2 = null; try { ownUrgentRow2 = C.parseInsertedRow(res && res.json); } catch (eOwn2) { ownUrgentRow2 = null; }
          if (ownUrgentRow2 && ownUrgentRow2.id) rememberOwnUrgentId(ownUrgentRow2.id);
          // v2.16.3: Database Webhook 이 안 불리는 경우를 대비해 앱에서도 send-urgent-push 직접 호출 (fire-and-forget)
          sendUrgentPushDirect(urgentPushRecordFromInsert(res, payload, { region: region, body: body, nickname: nickname, scope: viewerRegionScope() }));
        }
        note.hidden = urgentPost && urgentSaved ? false : true;
        if (urgentPost && urgentSaved) {
          note.className = 'form-note is-ok';
          note.textContent = '긴급 알림을 올렸어요. 근처 기사님들께 큰 소리로 알려 드려요.';
        } else if (urgentPost && !urgentSaved) {
          note.hidden = false;
          note.className = 'form-note is-error';
          note.textContent = '지금 서버에 긴급 기능이 아직 준비되지 않아 일반 글로 올렸어요.';
        }
        $('communityNote').value = '';
        updateCommunityCount();
        state.communityMineId = '__own__';
        await loadCommunity({ silent: true });
        state.communityMineId = '';
        toast(urgentPost ? (urgentSaved ? '긴급 알림을 올렸어요. 근처 기사님들께 큰 소리로 알려 드려요.' : '긴급 기능이 아직 준비되지 않아 일반 글로 올렸어요') : '동네 정보방에 올렸어요');
        return;
      }
      var post = normalizeDemoPost({
        id: 'demo-post-' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        category: category,
        region: region,
        body: body,
        nickname: nickname,
        photoId: state.communityPhotoId,
        likes_count: 0,
        comments: [],
        report_count: 0,
        hidden: false,
        urgent: urgentPost,
        created_at: new Date().toISOString(),
        demo: true
      });
      if (!post) { toast('내용을 확인해 주세요'); return; }
      if (!state.community || !Array.isArray(state.community.posts)) state.community = communitySeed();
      var prevPosts = state.community.posts.slice();
      state.community.posts.unshift(post);
      if (state.community.posts.length > 100) state.community.posts = state.community.posts.slice(0, 100);
      if (!saveCommunityDemo()) {
        state.community.posts = prevPosts;
        toast('저장 공간이 부족해 올리지 못했어요. 사진첩에서 오래된 사진을 지워 주세요.');
        return;
      }
      state.communitySource = 'demo';
      state.communityLastTopId = post.id;
      if (urgentPost) {
        recordUrgentPosted(region, dupBody);
        urgent.ownPending = { body: body, nickname: nickname, at: Date.now() };
        rememberOwnUrgentId(post.id);   // v2.25.13: 🔇 내가 올린 긴급 글 id — 보낸 폰에서 다시 울리지 않는다
        state.communityUrgent = false;
        updateCommunityUrgentUI();
      }
      $('communityNote').value = '';
      updateCommunityCount();
      var attachedPhotoId = state.communityPhotoId;
      state.communityPhotoId = '';
      state.communityPhotoDataUrl = '';
      $('communityPhotoNote').textContent = '';
      updateCommunityPhotoDraftUI();
      if (attachedPhotoId) {
        Ph.update(attachedPhotoId, { source: 'community', refId: post.id, label: category, area: region }).then(refreshPhotos, function () {});
      }
      note.hidden = false;
      note.className = 'form-note is-ok';
      note.textContent = urgentPost ? '긴급 알림을 올렸어요. (체험 모드 · 이 기기에만 저장)' : '올렸어요. (체험 모드 · 이 기기에만 저장)';
      renderCommunity();
      if (urgentPost) maybeAlertUrgentPost();
      toast(urgentPost ? '긴급 알림을 올렸어요. 근처 기사님들께 큰 소리로 알려 드려요.' : '동네 정보방에 올렸어요');
    } finally {
      btn.disabled = false;
    }
  }

  async function reportCommunityPost(post) {
    if (!post) return;
    var id = String(post.id || '');
    if (state.communityReported[id]) { toast('이미 신고한 정보예요'); return; }
    if (!window.confirm('이 정보를 신고할까요?\n신고한 정보는 내 화면에서 숨겨지고 운영자에게 전달돼요.')) return;
    state.communityReported[id] = true;
    saveCommunityReported();
    if (cloudConfigured()) {
      var reqObj = C.reportCommunityPostRequest(cloudConfig(), id);
      var res = reqObj ? await supaFetch(reqObj) : { ok: false, status: 0, json: null };
      if (!res.ok) {
        delete state.communityReported[id];
        saveCommunityReported();
        renderCommunity();
        toast('신고를 보내지 못했어요: ' + C.apiErrorMessage(res.status, res.json));
        return;
      }
      renderCommunity();
      await loadCommunity({ silent: true });
      toast('신고했어요. 이 기기에서 숨겼어요.');
      return;
    }
    var posts = (state.community && state.community.posts) || [];
    for (var i = 0; i < posts.length; i++) {
      if (String(posts[i].id) === id) {
        posts[i].report_count = (Number(posts[i].report_count) || 0) + 1;
        if (posts[i].report_count >= 3) posts[i].hidden = true;
      }
    }
    saveCommunityDemo();
    renderCommunity();
    toast('신고했어요. 이 기기에서 숨겼어요.');
  }

  // v2.17.16 🗑️ 내 화면에서만 글 삭제 — 서버 community_posts 는 건드리지 않는다 (다른 라이더 폰에는 그대로)
  function hideCommunityPostFromView(post) {
    var pid = String((post && post.id) || '').trim();
    if (!pid) return false;
    hideCommunityPostLocal(pid);
    delete state.communityOpenComments[pid];
    delete state.communityCommentDrafts[pid];
    var rest = visibleCommunityPosts();
    state.communityLastTopId = rest.length ? String(rest[0].id || '') : '';
    renderCommunity();
    toast('내 화면에서 삭제했어요');
    return true;
  }

  // v2.17.16 🗑️ 전체 삭제 — 한 번 누르면 바로 현재 보이는 모든 글을 내 폰 화면에서만 숨긴다
  function clearMyCommunityPosts() {
    var vis = visibleCommunityPosts();
    if (!vis.length) return false;
    var n = hideAllCommunityPostsLocal(vis);
    for (var i = 0; i < vis.length; i++) {
      var pid = String((vis[i] && vis[i].id) || '').trim();
      if (!pid) continue;
      delete state.communityOpenComments[pid];
      delete state.communityCommentDrafts[pid];
    }
    var rest = visibleCommunityPosts();
    state.communityLastTopId = rest.length ? String(rest[0].id || '') : '';
    renderCommunity();
    toast('내 화면에서 글 ' + n + '건을 삭제했어요');
    return n > 0;
  }

  async function deleteCommunityPost(post) {
    if (!post) return;
    if (!isCommunityAdmin()) { toast('관리자만 삭제할 수 있어요'); return; }
    if (!window.confirm('이 동네 정보를 삭제할까요?')) return;
    var id = String(post.id || '');
    if (cloudConfigured()) {
      var res = await adminCall(function (token) { return C.deleteCommunityPostRequest(cloudConfig(), token, id); });
      if (!res.ok || res.status >= 400) { toast(C.apiErrorMessage(res.status, res.json)); return; }
      await loadCommunity({ silent: true });
      toast('정보를 삭제했어요');
      return;
    }
    if (state.community && Array.isArray(state.community.posts)) {
      state.community.posts = state.community.posts.filter(function (x) { return String(x.id) !== id; });
      saveCommunityDemo();
    }
    delete state.communityOpenComments[id];
    delete state.communityCommentDrafts[id];
    if (state.communityLiked[id]) { delete state.communityLiked[id]; saveCommunityLiked(); }
    if (post.photoId) {
      Ph.remove(post.photoId).then(refreshPhotos, function () {});
    }
    renderCommunity();
    toast('정보를 삭제했어요');
  }

  function spokenRelative(createdAt) {
    var t = postTimeMs(createdAt);
    var diff = Date.now() - t;
    if (diff < 60000) return '방금 전';
    if (diff < 3600000) return Math.max(1, Math.floor(diff / 60000)) + '분 전';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '시간 전';
    try {
      var d = new Date(t);
      return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    } catch (e) { return '조금 전'; }
  }

  function communitySpeechBody(p) {
    return String((p && p.body) || '')
      .replace(/\(체험 예시\)/g, '체험 예시')
      .replace(/#/g, ' 샵 ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function communityReadoutText(posts) {
    var vis = posts || visibleCommunityPosts();
    var top = vis.slice(0, 5);
    if (!top.length) return '아직 올라온 동네 정보가 없어요.';
    var parts = ['최근 동네 정보 ' + top.length + '건을 알려드려요.'];
    for (var i = 0; i < top.length; i++) {
      var p = top[i];
      var seg = spokenRelative(p.created_at) + ', ' + (p.category || '기타') + '. ';
      if (p.region) seg += p.region + ', ';
      seg += communitySpeechBody(p) + '.';
      parts.push(seg);
    }
    return parts.join(' ');
  }

  function readCommunityAloud() {
    var vis = visibleCommunityPosts();
    var text = communityReadoutText(vis);
    speak(text, { force: true });
    toast(vis.length ? ('최근 정보 ' + Math.min(vis.length, 5) + '건을 읽어드려요') : '읽어드릴 정보가 없어요');
  }

  /* ------------------------------------------------------------------ *
   * 상단 알림 배너 + OS 알림 (Web Notification)
   * ------------------------------------------------------------------ */

  function hideTopNotification() {
    var el = $('topNotifyBanner');
    if (!el) return;
    el.classList.remove('is-show');
    el.hidden = true;
  }

  function showTopNotification(post, opts) {
    opts = opts || {};
    if (!alertsOn() && !opts.test) return;   // v2.19.1: 🔕 알림 끄기 — 새 글 상단 배너·OS 알림·낭독 없음
    var el = $('topNotifyBanner');
    if (!el) return;
    var kind = opts.kind ? String(opts.kind) : 'community';   // v2.19.2: 'errand' 면 배너 탭 시 심부름 시트로
    var cat = (post && post.category) ? String(post.category) : '동네 정보';
    var body = (post && post.body) ? String(post.body) : '새 정보가 올라왔어요.';
    var region = (post && post.region) ? String(post.region) : '';
    $('topNotifyBadge').textContent = cat;
    $('topNotifyBody').textContent = (region ? region + ' · ' : '') + body;
    // v2.25.8: 🙋 심부름 배너는 둘째 줄에 할 일(body)을 한 줄 더 넣어 조금 더 크게(긴급 바와 구별 · 다른 배너는 그대로)
    var sub = $('topNotifySub');
    if (sub) {
      if (kind === 'errand' && opts.errandBody) {
        sub.textContent = '📝 ' + String(opts.errandBody);
        sub.hidden = false;
      } else {
        sub.textContent = '';
        sub.hidden = true;
      }
    }
    el.setAttribute('data-kind', kind);
    el.classList.toggle('is-errand', kind === 'errand');
    el.classList.toggle('is-errand-car', kind === 'errand' && !!opts.errandCar);
    el.hidden = false;
    el.classList.add('is-show');
    if (notifyTimer) clearTimeout(notifyTimer);
    notifyTimer = setTimeout(hideTopNotification, TOP_NOTIFY_MS);   // v2.19.2: 10초 유지

    if (state.settings.notifyTts !== false && !rearAlertSpeechSpeaking()) {   // v2.17.26: 후면 카메라 안내가 말하는 중이면 끊지 않고 양보
      // v2.19.2: opts.speechText 가 있으면 그 문구로 정확히 1회만 발화 (동네 심부름 = errandAlertSpeech · opts.skipTts 면 생략)
      if (!opts.skipTts) {
        var ttsText = opts.speechText ? String(opts.speechText) : ((region ? region + '. ' : '') + cat + '. ' + communitySpeechBody(post));
        speak(ttsText, { force: true });
      }
    }
    try {
      if (state.settings.osNotify && typeof window.Notification !== 'undefined' && window.Notification && window.Notification.permission === 'granted') {
        new window.Notification('라이더 보이스 · ' + cat, {
          body: (region ? region + ' · ' : '') + body,
          icon: './icon-192.png',
          tag: opts.osTag || 'rider-voice-community'
        });
      }
    } catch (e) {}
  }

  function testTopNotification() {
    showTopNotification({ category: '단속 주의', region: '알림 시험', body: '(시험) 새 동네 정보가 올라오면 이렇게 위에 알려드려요.' }, { test: true });
    toast('상단 알림을 시험해 봤어요');
  }

  function osNotificationSupported() {
    return (typeof window !== 'undefined' && typeof window.Notification !== 'undefined' && !!window.Notification);
  }

  function updateNotifyUI() {
    var on1 = state.settings.notifyBanner !== false;
    var t1 = $('toggleTopBanner');
    if (t1) {
      t1.classList.toggle('is-on', on1);
      t1.setAttribute('aria-checked', on1 ? 'true' : 'false');
    }
    var on2 = state.settings.notifyTts !== false;
    var t2 = $('toggleNotifyTts');
    if (t2) {
      t2.classList.toggle('is-on', on2);
      t2.setAttribute('aria-checked', on2 ? 'true' : 'false');
    }
    var os = $('osNotifyBtn');
    var st = $('osNotifyStatus');
    if (!osNotificationSupported()) {
      os.textContent = 'OS 알림 미지원 브라우저';
      st.textContent = '이 브라우저에서는 OS 상단 알림을 쓸 수 없어요. (앱 안 상단 배너 알림은 위에서 켜고 끌 수 있어요)';
      return;
    }
    var perm = window.Notification.permission;
    if (perm === 'granted' && state.settings.osNotify) {
      os.textContent = 'OS 상단 알림 끄기';
      st.textContent = 'OS 상단 알림: 켜짐 (권한 허용됨). 앱이 화면에 떠 있을 때 새 글이 오면 OS 알림도 함께 띄워요.';
    } else if (perm === 'denied') {
      os.textContent = 'OS 알림 권한 막힘';
      st.textContent = '브라우저 사이트 설정에서 알림을 “허용”으로 바꾼 뒤 다시 눌러 주세요.';
    } else {
      os.textContent = 'OS 상단 알림 받기';
      st.textContent = '아직 OS 알림 권한이 없어요. 버튼을 누르면 권한을 물어봐요.';
    }
  }

  async function toggleOsNotify() {
    if (!osNotificationSupported()) { toast('이 브라우저에서는 OS 알림을 쓸 수 없어요'); return; }
    if (state.settings.osNotify && window.Notification.permission === 'granted') {
      state.settings.osNotify = false;
      saveSettings();
      updateNotifyUI();
      toast('OS 상단 알림을 껐어요');
      return;
    }
    var perm = '';
    try {
      var p = window.Notification.requestPermission();
      perm = (p && typeof p.then === 'function') ? await p : p;
    } catch (e) { perm = ''; }
    if (perm === 'granted') {
      state.settings.osNotify = true;
      saveSettings();
      updateNotifyUI();
      toast('OS 상단 알림을 켰어요');
    } else {
      state.settings.osNotify = false;
      saveSettings();
      updateNotifyUI();
      toast('알림 권한이 허용되지 않았어요. 브라우저 사이트 설정에서 허용해 주세요.');
    }
  }

  /* ------------------------------------------------------------------ *
   * 설정 탭
   * ------------------------------------------------------------------ */

  function updateSpeakUI() {
    var el = $('toggleSpeak');
    var on = !!state.settings.autoSpeak;
    el.classList.toggle('is-on', on);
    el.setAttribute('aria-checked', on ? 'true' : 'false');
  }

  function updateRateUI() {
    var btns = document.querySelectorAll('#rateSeg .seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = Math.abs(Number(btns[i].getAttribute('data-rate')) - Number(state.settings.rate)) < 0.001;
      btns[i].classList.toggle('is-active', on);
    }
  }

  function updateAdSlotToggleUI() {
    var el = $('toggleAdSlot');
    var on = !!state.settings.showAdSlot;
    el.classList.toggle('is-on', on);
    el.setAttribute('aria-checked', on ? 'true' : 'false');
  }

  function renderSettings() {
    $('setCity').value = state.settings.city || '';
    updateCityChipsUI();   // v2.18.1: 현재 기본 지역 칩 주황 강조
    $('setKey').value = state.settings.confmKey || '';
    $('setProxy').value = state.settings.proxyUrl || '';
    updateSpeakUI();
    updateRateUI();
    updateAdSlotToggleUI();
    updateAdBarToggleUI();
    updateKeepScreenUI();   // v2.17.6: 화면 켜짐 유지(Wake Lock) 스위치·배지·상태 줄
    $('adSponsorText').value = state.settings.adSponsorText || '';
    $('adSponsorUrl').value = state.settings.adSponsorUrl || '';

    var cfg = configDefaults();
    $('setSupaUrl').value = state.settings.supaUrl || cfg.supabaseUrl || '';
    $('setSupaKey').value = state.settings.supaAnonKey || cfg.supabaseAnonKey || '';
    var clearSupaBtn = $('clearSupaBtn');
    if (clearSupaBtn) clearSupaBtn.textContent = hasBuiltInCloudConfig() ? '이 기기 설정 지우기' : '체험 모드로 되돌리기';

    var cloud = cloudConfigured();
    var sb = $('supaStatusBadge');
    sb.textContent = cloud ? '서버 연결됨 · Supabase' : '체험 모드 (이 기기에만 저장)';
    sb.className = 'pill ' + (cloud ? 'pill-good' : 'pill-quiet');
    updateNotifyUI();
    updatePushUI();
    renderRearSource();
    renderPinSettings();
    updateRiderInfoUI();   // v2.24.0 🏍️ 내 이름·전화 입력칸·상태
  }

  function renderPinSettings() {
    var note = $('pinStatusNote');
    var btn = $('pinChangeBtn');
    if (!note || !btn) return;
    if (readPinRecord()) {
      note.textContent = '비밀번호가 정해져 있어요. 바꾸려면 아래 버튼을 누르세요.';
      btn.textContent = '비밀번호 바꾸기';
    } else {
      note.textContent = '아직 비밀번호가 없어요. 아래 버튼으로 정할 수 있어요.';
      btn.textContent = '비밀번호 정하기';
    }
  }

  function saveCitySetting() {
    var v = A.cleanLine($('setCity').value, 60);
    if (!v) {
      state.settings.city = '';
      saveSettings();
      renderStatusLine();
      refreshBannerAds();
      syncRegionScopeAfterCityChange();   // v2.17.15: 서비스워커 지역 범위 + 켜 둔 푸시 구독 region 갱신
      updateCityChipsUI();                // v2.18.1: '전국' 칩 강조
      toast('기본 지역을 비웠어요 (전국 주소 그대로 검색)');
      return;
    }
    state.settings.city = v;
    saveSettings();
    renderStatusLine();
    refreshBannerAds();
    syncRegionScopeAfterCityChange();   // v2.17.15: 서비스워커 지역 범위 + 켜 둔 푸시 구독 region 갱신
    updateCityChipsUI();                // v2.18.1: 저장된 지역 칩 강조
    toast('기본 지역을 저장했어요: ' + v);
  }

  /* ───────────────────────── v2.24.0 🏍️ 내 이름·전화 (심부름 수락 때 요청자 화면에만 보임) ─────────────────────────
   *  사장님 지시: "앱에 자기 번호를 저장해서 수락할 때 자동으로 그 전화번호가 뜨게 … 누가 어떤 사람이 그 수락을 했는지는
   *  알아야 될 거 아니야." + "사용자 이름하고 핸드폰 번호, 이렇게 뜨게." + "그 대신 요청자 화면에만 떠야 돼."
   *  · 설정(#setRiderName · #setRiderPhone · #saveRiderInfoBtn)에 한 번 저장 → 수락 확인 상자에 자동으로 채워진다.
   *  · 저장값이 없을 때만 수락 확인 상자에서 한 번 묻고, 그때 적은 이름·번호를 저장해 다음부터 자동으로 채운다.
   *  · 서버에는 accept_errand_request(p_rider_name · p_rider_phone)로만 보내고, 공개 목록에는 절대 안 보인다.
   */
  function riderNameClean(raw) {
    var s = String(raw == null ? '' : raw).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
    return s.length > 30 ? s.slice(0, 30) : s;
  }

  function riderPhoneClean(raw) {
    var s = String(raw == null ? '' : raw).trim();
    var digits = s.replace(/[^0-9]/g, '');
    if (digits.length < 9 || digits.length > 15) return '';
    return X.formatPhone(digits);
  }

  function myRiderName() { return riderNameClean((state.settings && state.settings.myName) || ''); }
  function myRiderPhone() { return riderPhoneClean((state.settings && state.settings.myPhone) || ''); }

  function updateRiderInfoUI() {
    var nm = $('setRiderName'), ph = $('setRiderPhone'), st = $('riderInfoStatus');
    var name = myRiderName(), phone = myRiderPhone();
    if (nm) nm.value = name;
    if (ph) ph.value = phone;
    if (st) {
      if (name || phone) st.textContent = '저장됨: ' + (name || '(이름 없음)') + (phone ? ' · ' + phone : '') + ' — 심부름 수락 때 요청자 화면에만 자동으로 보여요.';
      else st.textContent = '아직 저장된 내 정보가 없어요. 수락할 때 한 번 적으면 여기에 저장돼요.';
    }
  }

  function saveRiderInfoSetting() {
    var nmIn = $('setRiderName'), phIn = $('setRiderPhone');
    var name = riderNameClean(nmIn ? nmIn.value : '');
    var rawPhone = phIn ? String(phIn.value || '').trim() : '';
    var phone = rawPhone ? riderPhoneClean(rawPhone) : '';
    if (rawPhone && !phone) { toast('전화번호를 다시 확인해 주세요 (예: 010-1234-5678)'); return false; }
    state.settings.myName = name;
    state.settings.myPhone = phone;
    saveSettings();
    updateRiderInfoUI();
    toast((name || phone) ? '내 이름·전화번호를 저장했어요' : '내 이름·전화번호를 비웠어요');
    return true;
  }

  /* ───────────────────────── v2.18.1: 설정 기본 지역 원탭 버튼 · 📍 내 위치로 자동 맞추기 ─────────────────────────
   *  사장님 제보(2026-12-25 11:33~11:34): "지역 저장하는 난에 춘천시 이렇게 글씨 쓰니까 잘 안 먹혀."
   *    → "글자 안 치고 위에처럼 원주시 강릉시 전국버튼 이렇게 해 주면 더 좋겠다."
   *  · .city-chip(data-city) 한 번 탭 → #setCity.value 반영 → saveCitySetting() (헤더·서비스워커·푸시 구독·
   *    네이티브 전경 서비스 updateMonitorConfig 까지 즉시 동기화 + 토스트)
   *  · 현재 저장된 지역과 같은 칩을 is-active(주황) 로 강조 — '춘천' 이나 '강원특별자치도 춘천시' 를
   *    직접 입력해도 '춘천시' 칩이 켜지도록 regionScopeOf 로 느슨하게 비교한다.
   *  · 📍 내 위치로 자동 맞추기(#detectCityBtn) → GPS(getCurrentPosition, 8초) → Nominatim 역지오코딩
   *    (HTTPS · accept-language=ko · 8초 타임아웃) → '강원특별자치도 춘천시' 에서 '춘천시' 만 깔끔히 추출
   *    → #setCity 에 넣고 saveCitySetting() → 실패하면 솔직한 토스트 안내.
   *  · #setCity 에서 키보드 Enter → 저장 + blur() (키보드 내림).
   */
  var CITY_GEOCODE_TIMEOUT_MS = 8000;
  var cityDetect = { busy: false };

  function cityChipIsActive(chipValue, city) {
    var cv = String(chipValue == null ? '' : chipValue).trim();
    var v = String(city == null ? '' : city).trim();
    if (!cv) return !v;                        // '전국' 칩 — 기본 지역이 비었을 때만
    if (!v) return false;
    if (v === cv) return true;
    var cs = regionScopeOf(cv);
    var vs = regionScopeOf(v);
    if (cs && vs && cs === vs) return true;    // '춘천시' ↔ '춘천' · '서울' ↔ '서울특별시 강남구' → 같은 범위
    if (cv.length >= 2 && v.indexOf(cv) === 0) return true;   // '경기도' ↔ '경기도 수원시'
    if (cv.length >= 2 && cv !== '경기도' && v.indexOf(cv.slice(0, -1)) === 0) return true;  // '춘천시' ↔ '춘천 온의동'
    return false;
  }

  function updateCityChipsUI() {
    var chips = (typeof document !== 'undefined' && document.querySelectorAll) ? document.querySelectorAll('.city-chip') : [];
    if (!chips || !chips.length) return;
    var city = (state.settings && state.settings.city) || '';
    for (var i = 0; i < chips.length; i++) {
      var on = cityChipIsActive(chips[i].getAttribute('data-city'), city);
      chips[i].classList.toggle('is-active', on);
      chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function selectCityChip(chip) {
    if (!chip) return;
    var v = String(chip.getAttribute('data-city') || '');
    var input = $('setCity');
    if (input) input.value = v;
    saveCitySetting();
    if (input && typeof input.blur === 'function') { try { input.blur(); } catch (e) {} }
  }

  // Nominatim(OpenStreetMap) 역지오코딩 응답의 address 에서 시·군·구 이름 하나를 뽑는다.
  //  '강원특별자치도 춘천시' → '춘천시' · '강원특별자치도 화천군' → '화천군' · '서울특별시 강남구' → '서울' · '부산광역시 해운대구' → '부산'
  function cityFromReverseGeocode(data) {
    var a = (data && data.address) || {};
    var stateName = String(a.state || a.province || a.region || '').trim();
    var city = String(a.city || a.municipality || a.county || '').trim();
    var district = String(a.district || a.borough || a.city_district || '').trim();
    var wide = regionWideOf(stateName) || regionWideOf(city) || '';
    if (wide) return wide;                // 광역시·특별시·제주특별자치도는 칩 이름과 같은 짧은 이름('서울'·'부산'·'제주')
    var pick = city || district;
    if (pick) {
      var tokens = pick.replace(/\s+/g, ' ').trim().split(' ');
      for (var i = 0; i < tokens.length; i++) {
        if (/(시|군)$/.test(tokens[i]) && tokens[i].length >= 2) return tokens[i];
      }
      if (tokens.length) return tokens[0];
    }
    if (stateName) return stateName;      // 그 밖에는 도 이름이라도 채워 둔다 ('경기도' 등)
    return '';
  }

  function reverseGeocodeCity(lat, lng) {
    if (!isFinite(lat) || !isFinite(lng)) return Promise.resolve({ ok: false });
    var url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=10&accept-language=ko&lat=' +
      encodeURIComponent(String(lat)) + '&lon=' + encodeURIComponent(String(lng));
    var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) { try { controller.abort(); } catch (e) {} } }, CITY_GEOCODE_TIMEOUT_MS);
    return fetch(url, {
      method: 'GET',
      signal: controller ? controller.signal : undefined,
      credentials: 'omit',
      cache: 'no-store',
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (!res || !res.ok) return null;
      return res.json();
    }).then(function (data) {
      clearTimeout(timer);
      if (!data) return { ok: false };
      return { ok: true, city: cityFromReverseGeocode(data), displayName: String(data.display_name || '') };
    }, function () {
      clearTimeout(timer);
      return { ok: false };
    });
  }

  function setCityDetectStatus(msg) {
    var el = $('detectCityStatus');
    if (el) el.textContent = String(msg || '');
  }

  function setCityDetectBusy(on) {
    cityDetect.busy = !!on;
    var btn = $('detectCityBtn');
    if (!btn) return;
    btn.disabled = !!on;
    btn.textContent = on ? '📍 내 위치 찾는 중…' : '📍 내 위치로 자동 맞추기';
  }

  function detectCityByLocation() {
    if (cityDetect.busy) return;
    var geo = (typeof navigator !== 'undefined' && navigator.geolocation) ? navigator.geolocation : null;
    if (!geo || typeof geo.getCurrentPosition !== 'function') {
      toast('이 기기에서는 위치를 가져올 수 없어요. 위 지역 버튼에서 골라 주세요.');
      return;
    }
    setCityDetectBusy(true);
    setCityDetectStatus('📍 현재 위치로 동네를 찾는 중이에요…');
    toast('📍 현재 위치로 동네를 찾는 중이에요…');
    geo.getCurrentPosition(function (pos) {
      var c = (pos && pos.coords) || {};
      reverseGeocodeCity(Number(c.latitude), Number(c.longitude)).then(function (r) {
        setCityDetectBusy(false);
        if (!r || !r.ok) {
          setCityDetectStatus('');
          toast('위치는 찾았는데 동네 이름을 못 가져왔어요. 잠시 뒤 다시 눌러 주세요.');
          return;
        }
        if (!r.city) {
          setCityDetectStatus('');
          toast('현재 위치의 시·군 이름을 찾지 못했어요. 위 지역 버튼에서 골라 주세요.');
          return;
        }
        $('setCity').value = r.city;
        saveCitySetting();
        setCityDetectStatus('📍 내 위치 기준: ' + r.city);
        toast('📍 내 위치로 기본 지역을 맞췄어요: ' + r.city);
      });
    }, function (err) {
      setCityDetectBusy(false);
      setCityDetectStatus('');
      var code = err && err.code;
      if (code === 1) toast('위치 권한이 꺼져 있어요. 위치를 허용하시거나 위 지역 버튼에서 골라 주세요.');
      else if (code === 3) toast('위치를 잡지 못했어요. 잠시 뒤 다시 눌러 주세요.');
      else toast('위치를 가져오지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 });
  }

  // v2.17.15: 설정의 기본 지역이 바뀌면 ① 서비스워커에 지역 범위를 알리고(SET_REGION · sw.js 푸시 이중 방어)
  //  ② 이미 켜 둔 푸시 구독의 push_subscriptions.region 을 새 기본 지역으로 즉시 갱신한다 (실패는 조용히 콘솔 경고만)
  function notifySwRegionScope() {
    try {
      if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;
      var scope = viewerRegionScope();
      var send = function (reg) {
        try {
          if (reg && reg.active && typeof reg.active.postMessage === 'function') reg.active.postMessage({ type: 'SET_REGION', scope: scope });
        } catch (e) {}
      };
      if (navigator.serviceWorker.ready && typeof navigator.serviceWorker.ready.then === 'function') {
        navigator.serviceWorker.ready.then(function (reg) { send(reg); }, function () {});
      }
    } catch (e) {}
  }

  function refreshPushSubscriptionRegion() {
    try {
      if (!pushSupported() || !push.subscribed || !cloudConfigured()) return;
      ensureServiceWorker().then(function (reg) {
        if (!reg || !reg.pushManager || typeof reg.pushManager.getSubscription !== 'function') return null;
        return reg.pushManager.getSubscription().then(function (sub) {
          if (!sub) return null;
          push.ownEndpoint = String(sub.endpoint || '');
          return registerPushSubscription(sub).then(function (r) {
            if (r && r.ok === false) {
              try { if (typeof console !== 'undefined' && console.warn) console.warn('[라이더 보이스] 기본 지역 변경 — 푸시 구독 지역 갱신 실패: ' + (r.message || '알 수 없음')); } catch (e) {}
            }
          }, function (e) {
            try { if (typeof console !== 'undefined' && console.warn) console.warn('[라이더 보이스] 기본 지역 변경 — 푸시 구독 지역 갱신 실패: ' + ((e && e.message) || String(e))); } catch (e2) {}
          });
        }, function () { return null; });
      }).catch(function (e) {
        try { if (typeof console !== 'undefined' && console.warn) console.warn('[라이더 보이스] 기본 지역 변경 — 푸시 구독 지역 갱신 실패: ' + ((e && e.message) || String(e))); } catch (e2) {}
      });
    } catch (e) {
      try { if (typeof console !== 'undefined' && console.warn) console.warn('[라이더 보이스] 기본 지역 변경 — 푸시 구독 지역 갱신 실패: ' + ((e && e.message) || String(e))); } catch (e2) {}
    }
  }

  function syncRegionScopeAfterCityChange() {
    notifySwRegionScope();
    refreshPushSubscriptionRegion();
    syncNativeMonitorConfig();   // v2.18.0: APK 전경 서비스의 긴급 지역 범위 즉시 동기화
  }

  function saveKeySetting() {
    state.settings.confmKey = String($('setKey').value || '').trim();
    saveSettings();
    renderStatusLine();
    toast(state.settings.confmKey ? '승인키를 저장했어요' : '승인키를 비웠어요');
  }

  function saveProxySetting() {
    var v = String($('setProxy').value || '').trim().replace(/\/+$/, '');
    if (v && !/^https?:\/\/[^\s<>"']+$/i.test(v)) { toast('프록시 주소는 https:// 로 시작해야 해요'); return; }
    state.settings.proxyUrl = v;
    saveSettings();
    renderStatusLine();
    toast(v ? '프록시 주소를 저장했어요' : '프록시 주소를 비웠어요');
  }

  function saveAdSponsorSetting() {
    var text = A.cleanLine($('adSponsorText').value, 60);
    var rawUrl = String($('adSponsorUrl').value || '').trim();
    var url = A.sanitizeUrl(rawUrl);
    if (rawUrl && !url) { toast('링크는 https:// 로 시작하는 주소만 넣을 수 있어요'); return; }
    state.settings.adSponsorText = text;
    state.settings.adSponsorUrl = url;
    saveSettings();
    renderAdSlot();
    toast(text ? '배너 문구를 저장했어요' : '배너 문구를 비웠어요');
  }

  function saveSupabaseSetting() {
    var rawUrl = String($('setSupaUrl').value || '').trim();
    var url = C.normalizeBaseUrl(rawUrl);
    var key = C.cleanAnonKey($('setSupaKey').value);
    if (rawUrl && !url) { toast('Project URL은 https://xxxx.supabase.co 형식이어야 해요'); return; }
    if (url && key.length < 20) { toast('Anon Key를 붙여넣어 주세요'); return; }
    state.settings.supaUrl = url;
    state.settings.supaAnonKey = url ? key : '';
    saveSettings();
    renderSettings();
    renderStatusLine();
    renderAdMode();
    refreshBannerAds();
    if (state.adMode === 'admin') refreshAdminList();
    loadCommunity({ silent: true });
    toast(url ? 'Supabase 설정을 저장했어요' : '체험 모드로 돌아갔어요');
  }

  function clearSupabaseSetting() {
    var builtIn = hasBuiltInCloudConfig();
    state.settings.supaUrl = '';
    state.settings.supaAnonKey = '';
    state.adminSession = null;
    clearAdminSession();
    saveSettings();
    renderSettings();
    renderStatusLine();
    renderAdMode();
    refreshBannerAds();
    if (builtIn) {
      // v2.14.0: config.js 에 기본 서버가 내장돼 있으면 이 기기 설정만 지우고 기본 서버 연결을 유지한다.
      renderCommunityMode();
      loadCommunity({ silent: true });
      toast('이 기기 설정을 지웠어요. 기본 서버에 연결됩니다');
      return;
    }
    state.communitySource = 'demo';
    state.cloudPosts = [];
    state.communityLastTopId = '';
    renderCommunityMode();
    renderCommunity();
    toast('체험 모드로 되돌렸어요 (이 기기에만 저장)');
  }

  /* ── 메모·정산 백업 ── */

  /* ------------------------------------------------------------------ *
   * 📞 전화 걸기 · 전화번호부 (v2.9.0)
   *  - 브라우저는 사용자 손지 없이 자동으로 전화를 걸지 못한다.
   *    → 정확히 일치하는 이름이면 location.href='tel:...' 를 한 번 시도하고,
   *      막히거나 에매하면 큰 확인 버튼 카드를 띄워 한 번만 누르면 걸리게 한다.
   * ------------------------------------------------------------------ */

  function renderAnswerCallLinks(answer) {
    var wrap = $('answerCallWrap');
    var box = $('answerCallLinks');
    if (!wrap || !box) return;
    box.textContent = '';
    var nums = [];
    function collect(s) {
      var found = X.extractPhoneNumbersFromText(s || '');
      for (var i = 0; i < found.length; i++) nums.push(found[i]);
    }
    if (answer) {
      if (answer.memo && answer.memo.memo) collect(answer.memo.memo);
      collect(answer.primaryValue);
      collect(answer.secondaryValue);
      var lines = answer.lines || [];
      for (var l = 0; l < lines.length; l++) collect(lines[l]);
      var items = answer.metaItems || [];
      for (var k = 0; k < items.length; k++) collect(items[k].text);
    }
    var seen = {};
    var uniq = [];
    for (var j = 0; j < nums.length; j++) {
      if (seen[nums[j].digits]) continue;
      seen[nums[j].digits] = true;
      uniq.push(nums[j]);
    }
    if (!uniq.length) { wrap.hidden = true; return; }
    wrap.hidden = false;
    for (var u = 0; u < uniq.length; u++) {
      var a = document.createElement('a');
      a.className = 'btn btn-primary btn-block btn-call-big answer-call-link';
      a.setAttribute('href', uniq[u].tel);
      a.textContent = '📞 ' + uniq[u].formatted + ' 로 전화 걸기';
      box.appendChild(a);
    }
  }

  function dialTel(digits) {
    var href = X.telHref(digits);
    if (!href) return false;
    state.lastCallHref = href;
    try { window.location.href = href; } catch (e) {}
    return true;
  }

  function showCallConfirm(res) {
    var card = $('callConfirmCard');
    if (!card || !res) return;
    state.callPending = res;
    var candBox = $('callCandidates');
    var link = $('callConfirmLink');
    var title = $('callConfirmTitle');
    var nameEl = $('callConfirmName');
    var numEl = $('callConfirmNumber');
    candBox.textContent = '';
    if (res.ambiguous && res.contacts && res.contacts.length > 1) {
      if (title) title.textContent = '📞 어느 분에게 걸까요?';
      if (nameEl) nameEl.textContent = '“' + (res.name || '') + '” 로 ' + res.contacts.length + '명을 찾았어요';
      if (numEl) numEl.textContent = '아래에서 골라 누르면 바로 걸려요';
      link.hidden = true;
      link.setAttribute('href', 'tel:');
      candBox.hidden = false;
      for (var i = 0; i < res.contacts.length; i++) {
        (function (c) {
          var a = document.createElement('a');
          a.className = 'btn btn-primary btn-block btn-call-big call-cand-link';
          a.setAttribute('href', X.telHref(c.phone));
          a.textContent = c.name + ' · ' + X.formatPhone(c.phone);
          candBox.appendChild(a);
        })(res.contacts[i]);
      }
    } else {
      if (title) title.textContent = res.kind === 'contact' ? ('📞 ' + (res.contact ? res.contact.name : res.name) + '에게 전화') : '📞 전화 걸기';
      if (nameEl) nameEl.textContent = res.kind === 'contact' ? (res.contact ? res.contact.name : res.name) : '';
      if (numEl) numEl.textContent = res.formatted || '';
      link.hidden = false;
      link.setAttribute('href', X.telHref(res.digits));
      link.textContent = '📞 ' + (res.kind === 'contact' ? (res.contact ? res.contact.name : res.name) + ' ' : '') + res.formatted + ' 로 전화 걸기';
      candBox.hidden = true;
    }
    card.hidden = false;
  }

  function hideCallConfirm() {
    var card = $('callConfirmCard');
    if (card) card.hidden = true;
    state.callPending = null;
  }

  function handleCallQuery(text) {
    var res = X.parseCallSpeech(text, state.phones);
    if (!res.ok) {
      var msg = res.reason === 'not_found'
        ? ('“' + (res.name || text) + '”은(는) 번호부에 없어요.')
        : '누구에게 걸까요? 예) “엄마한테 전화” · “010 1234 5678로 전화”';
      var infoLines = res.reason === 'not_found'
        ? [msg, '메모 탭 → 전화번호부에서 이름과 번호를 먼저 저장해 주세요.']
        : [msg];
      var ansInfo = makeInfoAnswer(text, res.reason === 'not_found' ? '번호부에 없어요' : '전화 걸기 도움말',
        infoLines, msg + ' 메모 탭 전화번호부에서 번호를 저장해 주세요.', '안내', 'info');
      showAnswer(ansInfo, {});
      return ansInfo;
    }
    var metaItems = [];
    if (res.ambiguous) {
      for (var i = 0; i < res.contacts.length; i++) {
        metaItems.push({ text: res.contacts[i].name + ' · ' + X.formatPhone(res.contacts[i].phone) });
      }
    } else if (res.kind === 'contact') {
      metaItems.push({ text: '번호부 · ' + (res.contact ? res.contact.name : res.name) + (res.exact ? '' : ' (비슷한 이름)') });
    } else {
      metaItems.push({ text: '직접 말한 번호' });
    }
    var ans = {
      kind: 'call',
      query: text,
      badge: res.ambiguous ? '후보 여러 명' : '전화',
      source: 'call',
      primaryLabel: res.ambiguous ? '어느 분인가요?' : (res.kind === 'contact' ? '전화 · ' + (res.contact ? res.contact.name : res.name) : '전화번호'),
      primaryValue: res.ambiguous ? '아래에서 골라 주세요' : res.formatted,
      secondaryLabel: '',
      secondaryValue: '',
      metaItems: metaItems,
      lines: [],
      candidates: [],
      speech: res.ambiguous ? '여러 명이 찾았어요. 아래에서 골라 주세요.' : ((res.kind === 'contact' ? (res.contact ? res.contact.name : res.name) : res.formatted) + '. 전화 걸기를 누르세요.'),
      callResult: res
    };
    showAnswer(ans, {});
    showCallConfirm(res);
    if (res.kind === 'contact' && res.exact) dialTel(res.digits);
    return ans;
  }

  function setCallVoiceUI(on) {
    var b = $('callMicBtn');
    if (!b) return;
    b.classList.toggle('is-listening', on);
    b.textContent = on ? '🎤 듣는 중… (눌러서 멈추기)' : '🎤 말로 전화 걸기';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function processCallRequest(text, opts) {
    var raw = String(text == null ? '' : text).trim();
    var hint = $('callHint');
    if (!raw) {
      if (hint) hint.textContent = '누구에게 걸까요? 예) “엄마한테 전화” · “010 1234 5678로 전화”';
      return null;
    }
    var res = X.parseCallSpeech(raw, state.phones);
    if (!res.ok) {
      var msg = res.reason === 'not_found'
        ? ('“' + (res.name || raw) + '”은(는) 번호부에 없어요. 메모 탭 → 전화번호부에 먼저 저장해 주세요.')
        : '누구에게 걸까요? 예) “엄마한테 전화” · “010 1234 5678로 전화”';
      if (hint) hint.textContent = msg;
      toast(msg);
      return res;
    }
    if (res.ambiguous) {
      if (hint) hint.textContent = '“' + raw + '” → ' + res.contacts.length + '명을 찾았어요. 아래에서 골라 주세요.';
      showCallConfirm(res);
      return res;
    }
    if (hint) hint.textContent = '“' + raw + '” → ' + (res.kind === 'contact' ? (res.contact ? res.contact.name : res.name) + ' ' : '') + res.formatted;
    showCallConfirm(res);
    if (opts && opts.auto && res.kind === 'contact' && res.exact) dialTel(res.digits);
    return res;
  }

  function finishCallVoice(text) {
    state.callListening = false;
    state.callRec = null;
    state.callGotFinal = false;
    setCallVoiceUI(false);
    var said = String(text || '').trim();
    if ($('callInput')) $('callInput').value = said;
    return processCallRequest(said, { auto: true });
  }

  function startCallVoice() {
    var hint = $('callHint');
    if (!speechRecognitionAvailable()) {
      if (hint) hint.textContent = '이 브라우저에서는 음성 인식을 쓸 수 없어요. 아래 칸에 “엄마한테 전화”처럼 직접 적어 주세요.';
      toast('아래 칸에 직접 입력해 주세요');
      try { $('callInput').focus(); } catch (e) {}
      return;
    }
    if (state.callListening && state.callRec) {
      try { state.callRec.stop(); } catch (e) {}
      return;
    }
    try {
      var rec = newSpeechRecognition();
      rec.lang = 'ko-KR';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 5;   // v2.17.19: 후보 5개 스마트 선택
      rec.onresult = function (ev) {
        var interim = '', finalText = '';
        var hadFinal = false;
        try {
          for (var i = ev.resultIndex || 0; i < ev.results.length; i++) {
            var r = ev.results[i];
            var t = X.pickBestSpeechAlternative(r, 'call', { contacts: state.phones });
            if (r.isFinal) { hadFinal = true; if (t) finalText += (finalText ? ' ' : '') + t.trim(); }
            else if (t) interim += (interim ? ' ' : '') + t;
          }
        } catch (e) {}
        var combined = (finalText + (interim ? ' ' + interim.trim() : '')).trim();
        if (interim && hint) hint.textContent = '듣는 중: “' + interim.trim() + '”';
        if (finalText && finalText.trim()) {
          state.callGotFinal = true;
          state.callInterim = combined;
          try { rec.stop(); } catch (e) {}
          finishCallVoice(combined);
        } else if (hadFinal) {
          state.callListening = false;
          state.callRec = null;
          setCallVoiceUI(false);
          try { rec.stop(); } catch (e) {}
          if (hint) hint.textContent = X.SPEECH_NOISE_ONLY_TEXT;
          toast(X.SPEECH_NOISE_ONLY_TEXT);
        }
      };
      rec.onerror = function (ev) {
        var err = (ev && ev.error) ? ev.error : 'unknown';
        if (err === 'aborted') return;
        var pending = (state.callInterim || '').trim();
        if (err === 'no-speech' && pending.length >= 2) {
          state.callGotFinal = true;
          finishCallVoice(pending);
          return;
        }
        var map = {
          'not-allowed': '마이크 권한이 막혀 있어요. 주소창의 자물쇠/사이트 설정에서 마이크를 “허용”으로 바꿔 주세요.',
          'service-not-allowed': '이 브라우저에서는 음성 인식이 막혀 있어요. 크롬에서 열어 주세요.',
          'no-speech': '잘 안 들렸어요. 다시 눌러서 말해 주세요.',
          'audio-capture': '마이크를 찾을 수 없어요.',
          'network': '인터넷 연결을 확인해 주세요. 음성 인식은 인터넷이 필요해요.',
          'language-not-supported': '한국어 음성 인식을 지원하지 않아요.'
        };
        var msg = map[err] || ('음성 인식 오류: ' + err);
        state.callListening = false;
        state.callRec = null;
        setCallVoiceUI(false);
        if (hint) hint.textContent = msg;
      };
      rec.onend = function () {
        if (state.callListening) {
          var pending = (state.callInterim || '').trim();
          if (!state.callGotFinal && pending.length >= 2) {
            state.callGotFinal = true;
            finishCallVoice(pending);
          } else {
            state.callListening = false;
            state.callRec = null;
            setCallVoiceUI(false);
          }
        }
      };
      rec.onstart = function () {
        if (hint) hint.textContent = '듣는 중… 예) “엄마한테 전화” · “홍윤표 전화” · “010 1234 5678로 전화”';
      };
      state.callRec = rec;
      state.callListening = true;
      state.callGotFinal = false;
      state.callInterim = '';
      setCallVoiceUI(true);
      if (hint) hint.textContent = '듣는 중… 예) “엄마한테 전화” · “홍윤표 전화” · “010 1234 5678로 전화”';
      rec.start();
    } catch (e) {
      state.callListening = false;
      state.callRec = null;
      setCallVoiceUI(false);
      if (hint) hint.textContent = '마이크를 시작할 수 없어요: ' + ((e && e.message) ? e.message : '알 수 없는 오류');
    }
  }

  /* ── v2.17.0 🤖 AI 전화 하기 ───────────────────────────────────────
   *  · 홈 #aiCallBtn → insertAiCallRequest(cloudConfig()) 로 ai_call_requests 에
   *    status='pending' INSERT (개인정보 없음)
   *  · 똘이(메인 에이전트)의 5분 예약 점검(check.sh)이 claim_ai_call_requests() 로
   *    요청을 가져가 사장님 휴대폰(+82 10-8957-5431)으로 직접 전화한다.
   *  · 60초 쿨다운 — localStorage rider_voice_ai_call_at_v1 에 마지막 요청 시각
   *  · 실패해도 앱이 죽지 않고 안내 문구만 남긴다 (테이블이 아직 없어도 조용히 실패) */

  function aiCallLastAt() {
    try { return Number(localStorage.getItem(AI_CALL_AT_KEY)) || 0; } catch (e) { return 0; }
  }

  function setAiCallHint(msg) {
    var hint = $('callHint');
    if (hint) hint.textContent = msg;
  }

  function setAiCallBusy(on) {
    var b = $('aiCallBtn');
    if (b) {
      b.disabled = !!on;
      if (b.classList) b.classList.toggle('is-busy', !!on);
      b.setAttribute('aria-busy', on ? 'true' : 'false');
      b.textContent = on ? '🤖 전화 부탁 보내는 중…' : '🤖 AI 전화 하기';
    }
  }

  async function requestAiCall() {
    if (aiCallBusy) return;
    var now = Date.now();
    var last = aiCallLastAt();
    if (last && now - last < AI_CALL_COOLDOWN_MS) {
      setAiCallHint(AI_CALL_WAIT_MSG);
      toast(AI_CALL_WAIT_MSG);
      return;
    }
    if (!cloudConfigured()) {
      setAiCallHint(AI_CALL_FAIL_MSG);
      toast(AI_CALL_FAIL_MSG);
      return;
    }
    aiCallBusy = true;
    setAiCallBusy(true);
    var res = await supaFetch(C.insertAiCallRequest(cloudConfig()));
    aiCallBusy = false;
    setAiCallBusy(false);
    if (res && res.ok) {
      try { localStorage.setItem(AI_CALL_AT_KEY, String(Date.now())); } catch (e) {}
      setAiCallHint(AI_CALL_OK_MSG);
      toast(AI_CALL_OK_MSG);
      speak(AI_CALL_OK_MSG);
    } else {
      // 네트워크 오류·테이블 없음(404) 등 — 조용히 실패 안내만 (앱이 죽지 않게)
      setAiCallHint(AI_CALL_FAIL_MSG);
      toast(AI_CALL_FAIL_MSG);
    }
  }

  /* ── 전화번호부 UI ── */

  function renderHomeCallList() {
    var box = $('homeCallList');
    if (!box) return;
    box.textContent = '';
    var arr = state.phones || [];
    for (var i = 0; i < arr.length; i++) {
      var c = arr[i];
      var a = document.createElement('a');
      a.className = 'call-chip';
      a.setAttribute('href', X.telHref(c.phone));
      var nm = document.createElement('span');
      nm.className = 'call-chip-name';
      nm.textContent = c.name;
      var num = document.createElement('strong');
      num.className = 'call-chip-num';
      num.textContent = X.formatPhone(c.phone);
      a.appendChild(nm);
      a.appendChild(num);
      box.appendChild(a);
    }
    var emp = $('homeCallEmpty');
    if (emp) emp.hidden = arr.length !== 0;
  }

  function buildPhoneItem(c) {
    var row = document.createElement('div');
    row.className = 'phone-item';
    row.setAttribute('data-id', c.id);
    var info = document.createElement('div');
    info.className = 'phone-info';
    var nm = document.createElement('strong');
    nm.className = 'phone-name';
    nm.textContent = c.name;
    var tel = document.createElement('a');
    tel.className = 'phone-number';
    tel.setAttribute('href', X.telHref(c.phone));
    tel.textContent = '📞 ' + X.formatPhone(c.phone);
    info.appendChild(nm);
    info.appendChild(tel);
    var actions = document.createElement('div');
    actions.className = 'phone-actions';
    var ed = document.createElement('button');
    ed.type = 'button';
    ed.className = 'btn btn-ghost btn-small phone-edit';
    ed.textContent = '수정';
    ed.addEventListener('click', function () { editContact(c.id); });
    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-danger btn-small phone-delete';
    del.textContent = '삭제';
    del.addEventListener('click', function () { deleteContact(c.id); });
    actions.appendChild(ed);
    actions.appendChild(del);
    row.appendChild(info);
    row.appendChild(actions);
    return row;
  }

  function renderPhoneBook() {
    var box = $('phoneList');
    if (!box) return;
    box.textContent = '';
    var arr = state.phones || [];
    for (var i = 0; i < arr.length; i++) box.appendChild(buildPhoneItem(arr[i]));
    var cnt = $('phoneCount');
    if (cnt) cnt.textContent = arr.length ? ('저장 ' + arr.length + '개 · 번호를 누르면 바로 걸려요') : '';
    var emp = $('phoneEmpty');
    if (emp) emp.hidden = arr.length !== 0;
    renderHomeCallList();
  }

  function resetPhoneForm() {
    state.phoneEditId = '';
    if ($('phoneEditId')) $('phoneEditId').value = '';
    if ($('phoneName')) $('phoneName').value = '';
    if ($('phoneNumber')) $('phoneNumber').value = '';
    if ($('phoneSaveBtn')) $('phoneSaveBtn').textContent = '번호부에 저장';
    if ($('phoneCancelBtn')) $('phoneCancelBtn').hidden = true;
    if ($('phoneErr')) { $('phoneErr').hidden = true; $('phoneErr').textContent = ''; }
  }

  function submitPhoneForm(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var id = state.phoneEditId || ($('phoneEditId') ? $('phoneEditId').value : '') || '';
    var input = { name: $('phoneName').value, number: $('phoneNumber').value };
    var res = id ? X.updateContact(state.phones, id, input, X.todayStr()) : X.addContact(state.phones, input, X.todayStr());
    var errEl = $('phoneErr');
    if (!res.ok) {
      var msg = res.errors.name || res.errors.number || '번호를 확인해 주세요.';
      if (errEl) { errEl.textContent = msg; errEl.hidden = false; }
      toast(msg);
      return res;
    }
    state.phones = res.list;
    savePhones();
    resetPhoneForm();
    renderPhoneBook();
    toast(id ? ('“' + res.contact.name + '” 번호를 고쳤어요') : ('“' + res.contact.name + '” 번호를 저장했어요'));
    return res;
  }

  function editContact(id) {
    var arr = state.phones || [];
    var c = null;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) c = arr[i];
    if (!c) return;
    state.phoneEditId = id;
    $('phoneEditId').value = id;
    $('phoneName').value = c.name;
    $('phoneNumber').value = X.formatPhone(c.phone);
    $('phoneSaveBtn').textContent = '수정 저장';
    $('phoneCancelBtn').hidden = false;
    $('phoneErr').hidden = true;
    try { $('phoneBookSection').scrollIntoView(); $('phoneName').focus(); } catch (e) {}
  }

  function cancelPhoneEdit() { resetPhoneForm(); }

  function deleteContact(id) {
    var arr = state.phones || [];
    var c = null;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) c = arr[i];
    if (!c) return;
    if (!window.confirm('“' + c.name + '” 번호를 번호부에서 지울까요?')) return;
    state.phones = X.removeContact(state.phones, id);
    savePhones();
    if (state.phoneEditId === id) resetPhoneForm();
    renderPhoneBook();
    toast('번호를 지웠어요');
  }

  function goPhoneBook() {
    state.memoSub = 'memo';
    switchTab('memo');
    try { $('phoneBookSection').scrollIntoView(); $('phoneName').focus(); } catch (e) {}
  }

  /* ── 🛵 오토바이 정비 일지 UI ── */

  function buildMaintNextItem(s) {
    var row = document.createElement('div');
    row.className = 'maint-next-item maint-status-' + s.status;
    var head = document.createElement('div');
    head.className = 'maint-next-head';
    var nm = document.createElement('strong');
    nm.className = 'maint-next-name';
    nm.textContent = s.item;
    var iv = document.createElement('span');
    iv.className = 'maint-next-interval';
    iv.textContent = '주기 ' + X.formatKm(s.interval);
    head.appendChild(nm);
    head.appendChild(iv);
    var detail = document.createElement('div');
    detail.className = 'maint-next-detail';
    if (s.status === 'none') detail.textContent = '정비 기록 없음 · 첫 정비를 기록하면 남은 거리를 계산해요';
    else detail.textContent = '지난 정비 ' + X.formatKm(s.lastOdometer) + ' (' + s.lastDate + ') → 다음 ' + X.formatKm(s.nextOdometer);
    var rem = document.createElement('div');
    rem.className = 'maint-next-remain';
    if (s.status === 'none') rem.textContent = '남은 거리 -';
    else if (s.status === 'over') rem.textContent = '⚠ 정비 시기 지남 · ' + X.formatKm(-s.remaining) + ' 초과';
    else if (s.status === 'soon') rem.textContent = '🔔 곧 정비 · 남은 ' + X.formatKm(s.remaining);
    else rem.textContent = '남은 ' + X.formatKm(s.remaining);
    row.appendChild(head);
    row.appendChild(detail);
    row.appendChild(rem);
    return row;
  }

  function buildMaintItem(rec) {
    var row = document.createElement('div');
    row.className = 'maint-item';
    row.setAttribute('data-id', rec.id);
    var top = document.createElement('div');
    top.className = 'maint-item-top';
    var item = document.createElement('strong');
    item.className = 'maint-item-name';
    item.textContent = rec.item || '정비';
    var odo = document.createElement('span');
    odo.className = 'maint-item-odo';
    odo.textContent = X.formatKm(rec.odometer);
    top.appendChild(item);
    top.appendChild(odo);
    var info = document.createElement('div');
    info.className = 'maint-item-info';
    info.textContent = (rec.date || '') + ' · ' + X.formatWon(rec.cost) + (rec.memo ? ' · ' + rec.memo : '');
    var actions = document.createElement('div');
    actions.className = 'maint-item-actions';
    var ed = document.createElement('button');
    ed.type = 'button';
    ed.className = 'btn btn-ghost btn-small maint-edit';
    ed.textContent = '수정';
    ed.addEventListener('click', function () { editMaintRecord(rec.id); });
    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-danger btn-small maint-delete';
    del.textContent = '삭제';
    del.addEventListener('click', function () { deleteMaintRecord(rec.id); });
    actions.appendChild(ed);
    actions.appendChild(del);
    row.appendChild(top);
    row.appendChild(info);
    row.appendChild(actions);
    return row;
  }

  function renderMaintIntervals() {
    var box = $('maintIntervalsForm');
    if (!box) return;
    box.textContent = '';
    var m = state.maintenance || X.defaultMaintenance();
    var items = X.MAINT_INTERVAL_ITEMS;   // v2.13.1: km 주기 항목은 기존 6종(주유 제외)
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var wrap = document.createElement('label');
      wrap.className = 'maint-int-item';
      var sp = document.createElement('span');
      sp.className = 'field-label';
      sp.textContent = item;
      var inp = document.createElement('input');
      inp.className = 'text-input maint-int-input';
      inp.setAttribute('type', 'number');
      inp.setAttribute('data-item', item);
      inp.setAttribute('min', '0');
      inp.setAttribute('max', '100000');
      inp.setAttribute('step', '100');
      inp.value = String((m.intervals && m.intervals[item] != null) ? m.intervals[item] : '');
      wrap.appendChild(sp);
      wrap.appendChild(inp);
      box.appendChild(wrap);
    }
  }

  function renderMaintenance() {
    var m = state.maintenance || X.defaultMaintenance();
    var odoInput = $('maintOdometer');
    if (odoInput) odoInput.value = m.odometer ? String(m.odometer) : '';
    var sum = X.maintenanceSummary(m, X.todayStr());
    var totalEl = $('maintTotalCost');
    if (totalEl) totalEl.textContent = X.formatWon(sum.totalCost);
    var yearEl = $('maintYearCost');
    if (yearEl) yearEl.textContent = X.formatWon(sum.yearCost);
    var monthEl = $('maintMonthCost');
    if (monthEl) monthEl.textContent = X.formatWon(sum.monthCost);
    var todayStrVal = X.todayStr();
    var yearLabel = $('maintYearLabel');
    if (yearLabel) yearLabel.textContent = '· ' + todayStrVal.slice(0, 4) + '년 ' + sum.yearCount + '건';
    var monthLabel = $('maintMonthLabel');
    if (monthLabel) monthLabel.textContent = '· ' + Number(todayStrVal.slice(5, 7)) + '월 ' + sum.monthCount + '건';
    var nextBox = $('maintNextList');
    if (nextBox) {
      nextBox.textContent = '';
      if (!sum.statuses.length) {
        var none = document.createElement('p');
        none.className = 'hint maint-next-empty';
        none.textContent = '정비 주기가 0이라 알림이 꺼져 있어요. 아래 “정비 주기 바꾸기”에서 켤 수 있어요.';
        nextBox.appendChild(none);
      } else {
        for (var i = 0; i < sum.statuses.length; i++) nextBox.appendChild(buildMaintNextItem(sum.statuses[i]));
      }
    }
    var badge = $('maintDueBadge');
    if (badge) {
      if (sum.due.length) {
        var top = sum.due[0];
        badge.hidden = false;
        badge.textContent = top.status === 'over'
          ? ('🔔 ' + top.item + ' 정비 시기 지남' + (sum.due.length > 1 ? ' 외 ' + (sum.due.length - 1) + '개' : ''))
          : ('🔔 ' + top.item + ' 정비 임박 · ' + X.formatKm(top.remaining) + ' 남음' + (sum.due.length > 1 ? ' 외 ' + (sum.due.length - 1) + '개' : ''));
        badge.classList.add('is-due');
      } else {
        badge.hidden = true;
        badge.textContent = '';
        badge.classList.remove('is-due');
      }
    }
    var listBox = $('maintList');
    if (listBox) {
      listBox.textContent = '';
      var recs = m.records || [];
      for (var r = 0; r < recs.length; r++) listBox.appendChild(buildMaintItem(recs[r]));
      var cnt = $('maintCount');
      if (cnt) cnt.textContent = recs.length ? ('총 ' + recs.length + '건 · 누적 정비비 ' + X.formatWon(sum.totalCost)) : '';
      var emp = $('maintEmpty');
      if (emp) emp.hidden = recs.length !== 0;
    }
    renderMaintIntervals();
  }

  function resetMaintForm() {
    state.maintEditId = '';
    if ($('maintEditId')) $('maintEditId').value = '';
    if ($('maintDate')) $('maintDate').value = X.todayStr();
    if ($('maintOdo')) $('maintOdo').value = '';
    if ($('maintItem')) $('maintItem').value = '엔진오일';
    if ($('maintCost')) $('maintCost').value = '';
    if ($('maintMemo')) $('maintMemo').value = '';
    if ($('maintFormTitle')) $('maintFormTitle').textContent = '정비 기록 추가';
    if ($('maintSaveBtn')) $('maintSaveBtn').textContent = '정비 기록 저장';
    if ($('maintCancelBtn')) $('maintCancelBtn').hidden = true;
    if ($('maintErr')) { $('maintErr').hidden = true; $('maintErr').textContent = ''; }
  }

  function submitMaintForm(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var id = state.maintEditId || ($('maintEditId') ? $('maintEditId').value : '') || '';
    var input = {
      date: $('maintDate').value,
      odometer: $('maintOdo').value,
      item: $('maintItem').value || '엔진오일',
      cost: $('maintCost').value,
      memo: $('maintMemo').value
    };
    var res = id
      ? X.updateMaintenanceRecord(state.maintenance, id, input, X.todayStr())
      : X.addMaintenanceRecord(state.maintenance, input, X.todayStr());
    var errEl = $('maintErr');
    if (!res.ok) {
      var msg = res.errors.date || res.errors.odometer || res.errors.cost || res.errors.id || '정비 기록을 확인해 주세요.';
      if (errEl) { errEl.textContent = msg; errEl.hidden = false; }
      toast(msg);
      return res;
    }
    state.maintenance = res.maint;
    saveMaintenance();
    resetMaintForm();
    renderMaintenance();
    var due = X.maintenanceDueList(state.maintenance);
    var tmsg = (id ? '정비 기록을 고쳤어요' : '정비 기록을 저장했어요') + ' · ' + res.record.item + ' ' + X.formatKm(res.record.odometer);
    if (due.length) tmsg += ' · 🔔 ' + due[0].item + (due[0].status === 'over' ? ' 정비 시기 지남' : ' ' + X.formatKm(due[0].remaining) + ' 남음');
    toast(tmsg);
    return res;
  }

  function editMaintRecord(id) {
    var m = state.maintenance || X.defaultMaintenance();
    var rec = null;
    var recs = m.records || [];
    for (var i = 0; i < recs.length; i++) if (recs[i].id === id) rec = recs[i];
    if (!rec) return;
    state.maintEditId = id;
    $('maintEditId').value = id;
    $('maintDate').value = rec.date || X.todayStr();
    $('maintOdo').value = String(rec.odometer || '');
    $('maintItem').value = rec.item || '엔진오일';
    $('maintCost').value = rec.cost ? String(rec.cost) : '';
    $('maintMemo').value = rec.memo || '';
    $('maintFormTitle').textContent = '정비 기록 수정';
    $('maintSaveBtn').textContent = '수정 저장';
    $('maintCancelBtn').hidden = false;
    $('maintErr').hidden = true;
    try { $('maintForm').scrollIntoView(); } catch (e) {}
  }

  function cancelMaintEdit() { resetMaintForm(); }

  function deleteMaintRecord(id) {
    var m = state.maintenance || X.defaultMaintenance();
    var rec = null;
    var recs = m.records || [];
    for (var i = 0; i < recs.length; i++) if (recs[i].id === id) rec = recs[i];
    if (!rec) return;
    if (!window.confirm((rec.item || '정비') + ' ' + X.formatKm(rec.odometer) + ' 기록을 지울까요?')) return;
    state.maintenance = X.removeMaintenanceRecord(state.maintenance, id);
    saveMaintenance();
    if (state.maintEditId === id) resetMaintForm();
    renderMaintenance();
    toast('정비 기록을 지웠어요');
  }

  function saveMaintOdometer() {
    var res = X.setMaintenanceOdometer(state.maintenance, $('maintOdometer').value);
    if (!res.ok) { toast(res.error); return res; }
    state.maintenance = res.maint;
    saveMaintenance();
    renderMaintenance();
    toast('현재 주행거리 ' + X.formatKm(res.maint.odometer) + ' 저장');
    return res;
  }

  function saveMaintIntervals() {
    var inputs = document.querySelectorAll('#maintIntervalsForm .maint-int-input');
    var m = state.maintenance || X.defaultMaintenance();
    for (var i = 0; i < inputs.length; i++) {
      var item = inputs[i].getAttribute('data-item');
      var res = X.setMaintenanceInterval(m, item, inputs[i].value);
      if (!res.ok) { toast(res.error); return res; }
      m = res.maint;
    }
    state.maintenance = m;
    saveMaintenance();
    renderMaintenance();
    toast('정비 주기를 저장했어요');
    return { ok: true, error: '', maint: m };
  }

  /* ── 🎤 말로 정비·주유 추가 (v2.13.1) ── */

  function setMaintVoiceUI(on) {
    var b = $('maintVoiceBtn');
    if (!b) return;
    b.classList.toggle('is-listening', on);
    b.textContent = on ? '🎤 듣는 중… (눌러서 멈추기)' : '🎤 말로 정비·주유 추가';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function startMaintVoice() {
    var hint = $('maintVoiceNote');
    if (!speechRecognitionAvailable()) {
      if (hint) hint.textContent = '이 브라우저에서는 음성 인식을 쓸 수 없어요. 아래 정비 기록 폼에 직접 적어 주세요.';
      toast('정비 기록 폼에 직접 입력해 주세요');
      try { if ($('maintForm')) $('maintForm').scrollIntoView(); if ($('maintMemo')) $('maintMemo').focus(); } catch (e) {}
      return;
    }
    if (state.maintVoiceListening && state.maintRec) {
      try { state.maintRec.stop(); } catch (e) {}
      return;
    }
    try {
      var rec = newSpeechRecognition();
      rec.lang = 'ko-KR';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 5;   // v2.17.19: 후보 5개 스마트 선택
      rec.onresult = function (ev) {
        var interim = '', finalText = '';
        var hadFinal = false;
        try {
          for (var i = 0; i < ev.results.length; i++) {
            var r = ev.results[i];
            var t = X.pickBestSpeechAlternative(r, 'maint');
            if (r.isFinal) { hadFinal = true; if (t) finalText += (finalText ? ' ' : '') + t.trim(); }
            else if (t) interim += (interim ? ' ' : '') + t;
          }
        } catch (e) {}
        var combined = (finalText + (interim ? ' ' + interim.trim() : '')).trim();
        if (interim && hint) hint.textContent = '듣는 중: “' + interim.trim() + '”';
        if (finalText && finalText.trim()) {
          state.maintGotFinal = true;
          state.maintInterim = combined;
          try { rec.stop(); } catch (e) {}
          finishMaintVoice(combined);
        } else if (hadFinal) {
          state.maintVoiceListening = false;
          state.maintRec = null;
          setMaintVoiceUI(false);
          try { rec.stop(); } catch (e) {}
          if (hint) hint.textContent = X.SPEECH_NOISE_ONLY_TEXT;
          toast(X.SPEECH_NOISE_ONLY_TEXT);
        }
      };
      rec.onerror = function (ev) {
        var err = (ev && ev.error) ? ev.error : 'unknown';
        if (err === 'aborted') return;
        var pending = (state.maintInterim || '').trim();
        if (err === 'no-speech' && pending.length >= 2) {
          state.maintGotFinal = true;
          finishMaintVoice(pending);
          return;
        }
        var msg = communityRecErrorText(err);
        state.maintVoiceListening = false;
        state.maintRec = null;
        setMaintVoiceUI(false);
        if (hint) hint.textContent = msg;
      };
      rec.onend = function () {
        if (state.maintVoiceListening) {
          var pending = (state.maintInterim || '').trim();
          if (!state.maintGotFinal && pending.length >= 2) {
            state.maintGotFinal = true;
            finishMaintVoice(pending);
          } else {
            state.maintVoiceListening = false;
            state.maintRec = null;
            setMaintVoiceUI(false);
          }
        }
      };
      rec.onstart = function () {
        if (hint) hint.textContent = '듣는 중… 예) “엔진오일 교환 3만 원” · “주유 2만 원”';
      };
      state.maintRec = rec;
      state.maintVoiceListening = true;
      state.maintGotFinal = false;
      state.maintInterim = '';
      setMaintVoiceUI(true);
      if (hint) hint.textContent = '듣는 중… 예) “엔진오일 교환 3만 원” · “주유 2만 원”';
      rec.start();
    } catch (e) {
      state.maintVoiceListening = false;
      state.maintRec = null;
      setMaintVoiceUI(false);
      if (hint) hint.textContent = '마이크를 시작할 수 없어요: ' + ((e && e.message) ? e.message : '알 수 없는 오류');
    }
  }

  function finishMaintVoice(text) {
    state.maintVoiceListening = false;
    state.maintRec = null;
    setMaintVoiceUI(false);
    var hint = $('maintVoiceNote');
    var said = String(text || '').trim();
    var today = X.todayStr();
    var parsed = X.parseMaintenanceSpeech(said, today);
    if (!parsed.ok) {
      if (hint) hint.textContent = parsed.error;
      toast('정비·주유 내용을 못 들었어요. 다시 말하거나 폼에 직접 적어 주세요');
      return;
    }
    var m = state.maintenance || X.defaultMaintenance();
    var odo = Number(m.odometer) || 0;
    if (!(odo > 0)) {
      // 주행거리를 아직 안 넣었으면 저장 대신 말한 내용을 폼에 채워 두고 주행거리만 받는다.
      if (state.maintEditId) resetMaintForm();
      if ($('maintDate')) $('maintDate').value = parsed.date;
      if ($('maintItem')) $('maintItem').value = parsed.item;
      if ($('maintCost')) $('maintCost').value = String(parsed.cost);
      if ($('maintMemo')) $('maintMemo').value = parsed.memo;
      if ($('maintErr')) { $('maintErr').hidden = true; $('maintErr').textContent = ''; }
      if (hint) hint.textContent = '주행거리(km)만 넣고 “정비 기록 저장”을 누르면 돼요 — 나머지는 말한 대로 채웠어요 (' + parsed.item + ' · ' + X.formatWon(parsed.cost) + ')';
      toast('주행거리(km)만 넣으면 저장돼요');
      try { if ($('maintForm')) $('maintForm').scrollIntoView(); if ($('maintOdo')) $('maintOdo').focus(); } catch (e) {}
      return;
    }
    var res = X.addMaintenanceRecord(m, {
      date: parsed.date, odometer: odo, item: parsed.item, cost: parsed.cost, memo: parsed.memo
    }, today);
    if (!res.ok) {
      var msg = res.errors.date || res.errors.odometer || res.errors.cost || '정비 기록을 확인해 주세요.';
      if (hint) hint.textContent = msg;
      toast(msg);
      return;
    }
    state.maintenance = res.maint;
    saveMaintenance();
    resetMaintForm();
    renderMaintenance();
    if (hint) hint.textContent = '“' + said + '” → 정비 일지에 저장: ' + res.record.item + ' · ' + X.formatWon(res.record.cost) + ' · ' + res.record.date + ' · ' + X.formatKm(res.record.odometer);
    var due = X.maintenanceDueList(state.maintenance);
    var tmsg = '정비 일지에 추가 · ' + res.record.item + ' ' + X.formatWon(res.record.cost);
    if (due.length) tmsg += ' · 🔔 ' + due[0].item + (due[0].status === 'over' ? ' 정비 시기 지남' : ' ' + X.formatKm(due[0].remaining) + ' 남음');
    toast(tmsg);
  }

  function exportBackup() {
    var payload = {
      app: 'rider-voice-app',
      version: 2,
      exportedAt: new Date().toISOString(),
      city: state.settings.city,
      memos: state.memos,
      earnings: state.earnings,
      deliveries: state.deliveries,
      phones: state.phones,
      maintenance: state.maintenance,
      alertInbox: { items: state.inboxItems, deletedIds: inboxDeletedIds() }   // v2.16.5: 🔔 알림함도 백업/복원
    };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = '라이더_백업_' + X.todayStr().replace(/-/g, '') + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 1500);
      toast('메모 ' + state.memos.length + '개 · 정산 ' + state.earnings.length + '건을 내보냈어요');
    } catch (e) {
      toast('내보내기가 안 돼요: ' + ((e && e.message) || '오류'));
    }
  }

  function handleImportFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result || ''));
        var memos = Array.isArray(data) ? data : (data && Array.isArray(data.memos) ? data.memos : null);
        var earningsRaw = (!Array.isArray(data) && data && Array.isArray(data.earnings)) ? data.earnings : null;
        var deliveriesRaw = (!Array.isArray(data) && data && Array.isArray(data.deliveries)) ? data.deliveries : null;
        var phonesRaw = (!Array.isArray(data) && data && Array.isArray(data.phones)) ? data.phones : null;
        var maintRaw = (!Array.isArray(data) && data && data.maintenance && typeof data.maintenance === 'object') ? data.maintenance : null;
        var inboxRawImport = (!Array.isArray(data) && data && data.alertInbox && Array.isArray(data.alertInbox.items)) ? data.alertInbox : null;
        if (!memos && !earningsRaw && !deliveriesRaw && !phonesRaw && !maintRaw && !inboxRawImport) throw new Error('메모나 정산 목록이 없어요');

        if (memos) {
          var clean = [];
          for (var i = 0; i < memos.length; i++) {
            var m = memos[i];
            if (!m || typeof m !== 'object') continue;
            var building = A.cleanLine(m.building, 40);
            var memo = A.cleanLine(m.memo, 200);
            if (!building || !memo) continue;
            clean.push({
              id: String(m.id || ('m' + Date.now() + '_' + clean.length)),
              dong: A.cleanLine(m.dong, 30),
              building: building,
              tag: A.cleanLine(m.tag, 60),
              memo: memo,
              photoId: photoRefOk(m.photoId),
              updated: String(m.updated || X.todayStr())
            });
          }
          if (clean.length) {
            var replace = window.confirm('메모 ' + clean.length + '개를 불러왔어요.\n\n[확인] 지금 메모를 덮어쓰기\n[취소] 지금 메모에 추가하기');
            if (replace) {
              state.memos = clean;
            } else {
              var seen = {};
              for (var s = 0; s < state.memos.length; s++) {
                var cur = state.memos[s];
                seen[P.memoNorm(cur.dong + '|' + cur.building + '|' + cur.memo)] = true;
              }
              for (var c = 0; c < clean.length; c++) {
                var key = P.memoNorm(clean[c].dong + '|' + clean[c].building + '|' + clean[c].memo);
                if (!seen[key]) { seen[key] = true; state.memos.push(clean[c]); }
              }
            }
            saveMemos();
            renderMemos();
          }
        }

        if (earningsRaw) {
          var earnClean = [];
          for (var e = 0; e < earningsRaw.length; e++) {
            var it = earningsRaw[e];
            if (!it || typeof it !== 'object') continue;
            var ve = X.validateEarnings({
              date: it.date, vehicle: it.vehicle, hours: it.hours, orders: it.orders,
              revenue: it.revenue, cost: it.cost, memo: it.memo
            }, X.todayStr());
            if (!ve.ok) continue;
            var entry = Object.assign({ id: String(it.id || ('e' + Date.now() + '_' + earnClean.length)), createdAt: String(it.createdAt || new Date().toISOString()) }, ve.data);
            earnClean.push(entry);
          }
          if (earnClean.length) {
            var replaceEarn = window.confirm('정산 기록 ' + earnClean.length + '건도 불러왔어요.\n\n[확인] 지금 정산 기록을 덮어쓰기\n[취소] 지금 기록에 추가하기');
            if (replaceEarn) {
              state.earnings = X.sortEarnings(earnClean);
            } else {
              var ids = {};
              for (var x = 0; x < state.earnings.length; x++) ids[state.earnings[x].id] = true;
              var merged = state.earnings.slice();
              for (var y = 0; y < earnClean.length; y++) if (!ids[earnClean[y].id]) { ids[earnClean[y].id] = true; merged.push(earnClean[y]); }
              state.earnings = X.sortEarnings(merged);
            }
            saveEarnings();
            renderEarn();
          }
        }

        if (deliveriesRaw) {
          var delivClean = [];
          for (var dd = 0; dd < deliveriesRaw.length; dd++) {
            var dit = deliveriesRaw[dd];
            if (!dit || typeof dit !== 'object') continue;
            var vd = X.validateDelivery({ date: dit.date, platform: dit.platform, amount: dit.amount, count: dit.count, source: dit.source }, X.todayStr());
            if (!vd.ok) continue;
            delivClean.push(Object.assign({
              id: String(dit.id || ('d' + Date.now() + '_' + delivClean.length)),
              createdAt: String(dit.createdAt || new Date().toISOString())
            }, vd.data));
          }
          if (delivClean.length) {
            var dIds = {};
            for (var dz = 0; dz < state.deliveries.length; dz++) dIds[state.deliveries[dz].id] = true;
            var dMerged = state.deliveries.slice();
            for (var dy = 0; dy < delivClean.length; dy++) {
              if (!dIds[delivClean[dy].id]) { dIds[delivClean[dy].id] = true; dMerged.push(delivClean[dy]); }
            }
            state.deliveries = X.sortDeliveries(dMerged);
            saveDeliveries();
            renderHomeDelivery();
            renderEarnDeliveries();
          }
        }

        if (phonesRaw) {
          var incomingPhones = X.normalizeContacts(phonesRaw);
          if (incomingPhones.length) {
            var seenPh = {};
            for (var p0 = 0; p0 < state.phones.length; p0++) {
              seenPh[X.normalizeNameKey(state.phones[p0].name) + '|' + state.phones[p0].phone] = true;
            }
            for (var p1 = 0; p1 < incomingPhones.length; p1++) {
              var pk = X.normalizeNameKey(incomingPhones[p1].name) + '|' + incomingPhones[p1].phone;
              if (!seenPh[pk]) { seenPh[pk] = true; state.phones.push(incomingPhones[p1]); }
            }
            savePhones();
            renderPhoneBook();
          }
        }

        if (maintRaw) {
          var incomingMaint = X.normalizeMaintenance(maintRaw);
          var curMaint = X.normalizeMaintenance(state.maintenance);
          var seenMt = {};
          var merged = curMaint.records.slice();
          for (var m0 = 0; m0 < merged.length; m0++) seenMt[merged[m0].id] = true;
          for (var m1 = 0; m1 < incomingMaint.records.length; m1++) {
            if (!seenMt[incomingMaint.records[m1].id]) { seenMt[incomingMaint.records[m1].id] = true; merged.push(incomingMaint.records[m1]); }
          }
          curMaint.records = merged;
          if (incomingMaint.odometer > curMaint.odometer) curMaint.odometer = incomingMaint.odometer;
          var mIntervals = incomingMaint.intervals || {};
          for (var mi = 0; mi < X.MAINT_INTERVAL_ITEMS.length; mi++) {
            var mitem = X.MAINT_INTERVAL_ITEMS[mi];
            if (Object.prototype.hasOwnProperty.call(mIntervals, mitem)) curMaint.intervals[mitem] = mIntervals[mitem];
          }
          state.maintenance = X.normalizeMaintenance(curMaint);
          saveMaintenance();
          renderMaintenance();
        }

        // v2.16.5: 🔔 알림함 백업 복원 (id 중복은 건너뛰고 · deletedIds 도 합침)
        if (inboxRawImport) {
          var seenIb = {};
          for (var i0 = 0; i0 < state.inboxItems.length; i0++) seenIb[state.inboxItems[i0].id] = true;
          for (var i1 = 0; i1 < inboxRawImport.items.length; i1++) {
            var nitem = inboxNormalizeItem(inboxRawImport.items[i1]);
            if (!nitem || seenIb[nitem.id]) continue;
            seenIb[nitem.id] = true;
            state.inboxItems.push(nitem);
          }
          inboxSort();
          if (state.inboxItems.length > INBOX_MAX) state.inboxItems = state.inboxItems.slice(0, INBOX_MAX);
          var delsIn = Array.isArray(inboxRawImport.deletedIds) ? inboxRawImport.deletedIds : [];
          for (var i2 = 0; i2 < delsIn.length; i2++) {
            var dk2 = String(delsIn[i2] || '').trim();
            if (dk2) state.inboxDeleted[dk2] = true;
          }
          inboxTrimDeleted();
          saveInbox();
          renderInbox();
        }

        renderStatusLine();
        toast('가져왔어요: 메모 ' + state.memos.length + '개 · 정산 ' + state.earnings.length + '건');
      } catch (err) {
        toast('가져오기 실패: ' + ((err && err.message) || '파일을 확인해 주세요'));
      }
      try { $('importFile').value = ''; } catch (e) {}
    };
    reader.readAsText(file, 'utf-8');
  }

  /* ------------------------------------------------------------------ *
   * 이벤트 연결
   * ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ *
   * 📷 후면 단속카메라 GPS 근접 알림 (v2.10.0)
   *  - 기본 꺼짐. 홈 화면 큰 버튼을 누르면 navigator.geolocation.watchPosition 로 위치 추적
   *  - 반경(기본 250m) 안에 들어가면 큰 알림 띠 + 한국어 음성 + 진동(지원 시) 1회
   *  - 같은 카메라는 3분 동안, 또는 500m 이상 벗어나기 전까지 다시 울리지 않는다
   *  - 데이터: rear_cameras.json (강원경찰청의 ‘후면·양방향 단속 장비’ 표시 고정식 카메라) + 라이더가 추가한 카메라
   * ------------------------------------------------------------------ */

  var REAR_CAMERAS_URL = './rear_cameras.json';
  var REAR_ALERT_SHOW_MS = 12000;
  var rearOverlayTimer = null;

  function rearAllCameras() {
    // v2.17.18: 직접 추가한 카메라 기능 제거 — 내장 공식 54곳(state.rearCameras)만 알림 대상으로 쓴다
    return state.rearCameras || [];
  }

  function rearGeoSupported() {
    return !!(typeof navigator !== 'undefined' && navigator.geolocation && typeof navigator.geolocation.watchPosition === 'function');
  }

  function rearGeoErrorMessage(err) {
    var code = err && err.code;
    if (code === 1) return '위치 권한이 막혀 있어요. 브라우저 주소창의 사이트 설정에서 위치를 “허용”으로 바꿔 주세요.';
    if (code === 2) return '지금은 위치를 찾을 수 없어요. 하늘이 보이는 곳에서 다시 시도해 주세요.';
    if (code === 3) return '위치를 찾는 데 시간이 걸려요. 잠시 뒤 다시 시도해 주세요.';
    return '위치를 받지 못했어요. 위치 권한(GPS)을 확인해 주세요.';
  }

  function loadRearCameras() {
    if (typeof fetch !== 'function') { renderRearCard(); return; }
    try {
      fetch(REAR_CAMERAS_URL, { cache: 'no-store' }).then(function (res) {
        if (!res || !res.ok) throw new Error('load failed');
        return res.json();
      }).then(function (data) {
        var v = X.validateRearCameraData(data);
        if (!v.ok) { renderRearCard(); return; }
        state.rearCameras = X.normalizeRearCameras(data.cameras, 'builtin');
        state.rearCameraMeta = data.meta || null;
        renderRearCard();
        if (state.settings.rearAlert && state.rearLastPos) {
          evaluateRearPosition(state.rearLastPos.lat, state.rearLastPos.lng);
        }
      }).catch(function () { renderRearCard(); });
    } catch (e) { renderRearCard(); }
  }

  function rearSourceText() {
    var meta = state.rearCameraMeta;
    if (!meta) {
      return '내장 목록: 아직 불러오지 못했어요 (인터넷이 없으면 불러오지 못할 수 있어요)';
    }
    var n = (state.rearCameras || []).length;
    var s = '내장 후면 카메라 ' + n + '곳 · ' + (meta.region || '강원특별자치도') + ' · 기준일 ' + (meta.asOf || '-') + ' (출처: ' + (meta.sourceName || '강원경찰청') + ')';
    if (meta.excludedNoCoord) s += ' · 좌표를 확인하지 못해 뺀 곳 ' + meta.excludedNoCoord + '곳';
    return s;
  }

  // v2.17.20: 홈 카드의 긴 출처·한계 설명 두 문단(#rearSourceLine · .rear-limit) 제거 — 출처는 설정 탭 #rearSourceNote 에만 표시
  function renderRearSource() {
    var text = rearSourceText();
    var note = $('rearSourceNote');
    if (note) note.textContent = text;
  }

  function updateRearToggleUI() {
    var on = !!state.settings.rearAlert;
    var btn = $('rearToggleBtn');
    if (btn) {
      btn.textContent = on ? '📷 후면 카메라 알림 끄기' : '📷 후면 카메라 알림 켜기';
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      btn.classList.toggle('is-on', on);
    }
    var badge = $('rearStateBadge');
    if (badge) {
      badge.textContent = on ? '켜짐 · 위치 추적' : '꺼짐';
      badge.className = 'pill ' + (on ? 'pill-good' : 'pill-quiet');
    }
  }

  // v2.17.5: 후면 카메라 카드에 현재 진행 방향(° )을 작게 보여준다 — 실주행 때 방향 필터 확인용
  // v2.17.29: 어느 값인지 함께 표시 — `🧭 내 진행 방향: 31° (GPS 31° · 실제이동 31°)`
  function updateRearHeadingLine() {
    var hl = $('rearHeadingLine');
    if (!hl) return;
    var deg = state.settings.rearAlert ? rearCurrentHeadingDeg(Date.now()) : null;
    if (deg === null || deg === undefined) { hl.textContent = ''; hl.hidden = true; return; }
    var info = state.rearLastHeadingInfo;
    var extra = [];
    if (info && info.source) extra.push(X.rearHeadingSourceLabel(info.source) + ' ' + Math.round(deg) + '°');
    if (info && info.travel !== null && info.travel !== undefined) extra.push('실제이동 ' + Math.round(info.travel) + '°');
    hl.textContent = '🧭 내 진행 방향: ' + Math.round(deg) + '°' + (extra.length ? ' (' + extra.join(' · ') + ')' : '');
    hl.hidden = false;
  }

  function updateRearStatus() {
    updateRearHeadingLine();
    var el = $('rearStatusLine');
    if (!el) return;
    var radius = Number(state.settings.rearRadius) || X.REAR_DEFAULT_RADIUS;
    if (state.rearGeoError) {
      el.textContent = state.rearGeoError;
      el.className = 'rear-status is-warn';
      return;
    }
    if (!state.settings.rearAlert) {
      el.textContent = '꺼져 있어요. 켜면 위치를 따라가다가 후면 단속카메라 ' + radius + 'm 안에서 소리로 알려드려요.';
      el.className = 'rear-status';
      return;
    }
    if (!state.rearLastPos) {
      el.textContent = '위치를 찾는 중… (위치 권한을 허용해 주세요)';
      el.className = 'rear-status';
      return;
    }
    if (state.rearNearest) {
      var d = state.rearNearest.distance;
      var cam = state.rearNearest.cam;
      var near = d <= radius;
      el.textContent = '위치 추적 중 · 가장 가까운 후면 카메라 약 ' + X.formatDistance(d) + (cam && cam.name ? ' (' + cam.name + ')' : '') + (near ? ' · 반경 안!' : '');
      el.className = 'rear-status is-tracking' + (near ? ' is-near' : '');
    } else {
      el.textContent = '위치 추적 중 · 주변에 등록된 후면 카메라가 없어요';
      el.className = 'rear-status is-tracking';
    }
  }

  function renderRearCard() {
    updateRearToggleUI();
    var radius = Number(state.settings.rearRadius) || X.REAR_DEFAULT_RADIUS;
    var rbtns = document.querySelectorAll('#rearRadiusSeg .seg-btn');
    for (var i = 0; i < rbtns.length; i++) {
      var onR = Number(rbtns[i].getAttribute('data-radius')) === radius;
      rbtns[i].classList.toggle('is-active', onR);
      rbtns[i].setAttribute('aria-pressed', onR ? 'true' : 'false');
    }
    updateRearStatus();
    renderRearSource();
    renderRearAlertLog();
  }

  /* ── v2.17.29 📋 최근 후면 카메라 알림 기록 — 재발 확정 진단 장치 ────────────────────
   * 후면 카메라 알림이 울릴 때마다 { time, camId, camName, kind, dist, camBearing, effHeading, headingSource,
   * gpsHeading, moveHeading, travelHeading, accuracy, speed, lat, lng, geomDiff } 를 localStorage 에 최대 20건 남긴다.
   * 홈 후면 카메라 카드 안 접힌 보기(<details id="rearLogDetails">)에만 표시 — 평소 홈 화면은 그대로 깔끔하다.
   * ─────────────────────────────────────────────────────────────────────────── */
  function renderRearAlertLog() {
    var sum = $('rearLogSummary');
    var listEl = $('rearLogList');
    var log = state.rearAlertLog || [];
    if (sum) sum.textContent = '📋 최근 알림 기록' + (log.length ? ' (' + log.length + '건)' : '');
    if (!listEl) return;
    listEl.textContent = '';
    if (!log.length) {
      listEl.textContent = '아직 기록이 없어요. 후면 카메라 알림이 울리면 여기에 남아요.';
      return;
    }
    for (var i = 0; i < log.length; i++) {
      var line = document.createElement('div');
      line.className = 'rear-log-item';
      line.textContent = X.formatRearAlertLogEntry(log[i]);
      listEl.appendChild(line);
    }
  }

  function recordRearAlert(cam, dist, effHeading, headingSource, moveHeadingDeg, travelDeg, singleHold, lat, lng) {
    var g = state.rearLastGps || {};
    var geomDiff = null;
    if (cam && cam.kind !== '양방향' && cam.bearingDeg !== null && cam.bearingDeg !== undefined) {
      var toCam = X.computeBearing(lat, lng, cam.lat, cam.lng);
      geomDiff = X.bearingDiffDeg(toCam, cam.bearingDeg);
    }
    var entry = {
      time: Date.now(),
      camId: cam && cam.id ? cam.id : '',
      camName: cam && cam.name ? cam.name : '',
      kind: cam && cam.kind === '양방향' ? '양방향' : '후면',
      dist: (typeof dist === 'number' && isFinite(dist)) ? Math.round(dist * 10) / 10 : null,
      camBearing: cam ? cam.bearingDeg : null,
      effHeading: (effHeading === undefined) ? null : effHeading,
      headingSource: headingSource || null,
      gpsHeading: (g.heading === undefined) ? null : g.heading,
      moveHeading: (moveHeadingDeg === undefined) ? null : moveHeadingDeg,
      travelHeading: (travelDeg === undefined) ? null : travelDeg,
      accuracy: (g.accuracy === undefined) ? null : g.accuracy,
      speed: (g.speed === undefined) ? null : g.speed,
      lat: lat, lng: lng, geomDiff: geomDiff
    };
    state.rearAlertLog = X.appendRearAlertLog(state.rearAlertLog, entry);
    writeJSON(KEYS.rearAlertLog, state.rearAlertLog);
    renderRearAlertLog();
  }

  function copyRearAlertLog() {
    var log = state.rearAlertLog || [];
    if (!log.length) { toast('복사할 알림 기록이 없어요'); return; }
    var lines = [];
    for (var i = 0; i < log.length; i++) lines.push(X.formatRearAlertLogEntry(log[i]));
    copyToClipboard(lines.join('\n'));
  }

  function clearRearAlertLog() {
    state.rearAlertLog = [];
    try { window.localStorage.removeItem(KEYS.rearAlertLog); } catch (e) {}
    renderRearAlertLog();
    toast('최근 알림 기록을 지웠어요');
  }

  function hideRearAlert() {
    var ov = $('rearAlertOverlay');
    if (!ov) return;
    ov.classList.remove('is-show');
    ov.hidden = true;
    flushAdBarPending();
  }

  /* ── v2.17.6 📱 화면 켜짐 유지(Screen Wake Lock) ──────────────────────────
   * 사장님 요청: "화면이 꺼져도, 어플이 꺼져 있어도 알림 표시도 되고 띵동 소리도 나고 멘트도 나와야지."
   *  · 웹앱 한계상 화면이 꺼지거나 앱이 완전 종료되면 위치 추적·후면 카메라 지오펜스는 불가능.
   *    그래서 앱이 화면에 떠 있는 동안(비밀번호 풀고 홈이 보일 때) navigator.wakeLock.request('screen') 으로
   *    화면이 저절로 꺼지지 않게 한다 → GPS·AudioContext·speechSynthesis 가 계속 살아 있어
   *    주행 중 후면 카메라 '띵동!' + 음성 멘트 + 빨간 알림 띠가 끊기지 않는다.
   *  · 화면이 꺼지거나 다른 앱으로 가면(visibilitychange · document.hidden) 해제하고, 돌아오면 재요청.
   *  · 설정 탭 '📱 화면 켜짐 유지(배달 중 화면 꺼짐 방지)' 스위치(#toggleKeepScreen)로 끄고 켤 수 있다(기본 켜짐).
   *  · 지원하지 않는 브라우저(구형·일부 삼성)는 조용히 넘어간다(예외 없음).
   * ─────────────────────────────────────────────────────────────────── */
  var wakeLock = {
    sentinel: null,
    requesting: false
  };

  function wakeLockSupported() {
    try {
      return typeof navigator !== 'undefined' && !!navigator.wakeLock && typeof navigator.wakeLock.request === 'function';
    } catch (e) { return false; }
  }

  function keepScreenOnEnabled() {
    return state.settings.keepScreenOn !== false;
  }

  function updateKeepScreenBadge() {
    var badge = $('wakeBadge');
    if (badge) badge.hidden = !wakeLock.sentinel;
    updateKeepScreenStatus();
  }

  function updateKeepScreenStatus() {
    var st = $('keepScreenStatus');
    if (!st) return;
    if (!wakeLockSupported()) st.textContent = '이 브라우저는 화면 켜짐 유지를 지원하지 않아요.';
    else if (!keepScreenOnEnabled()) st.textContent = '꺼짐 — 화면이 저절로 꺼질 수 있어요.';
    else if (wakeLock.sentinel) st.textContent = '지금 화면 유지 중이에요. 화면이 저절로 꺼지지 않아요.';
    else if (splashVisible()) st.textContent = '비밀번호를 풀면 화면 유지를 시작해요.';
    else st.textContent = '화면 유지를 준비하고 있어요…';
  }

  function onWakeLockReleased() {
    // 브라우저가 화면 전환·배터리 절약 등으로 잠금을 스스로 풀면 참조만 지우고 보이면 다시 요청한다
    wakeLock.sentinel = null;
    wakeLock.requesting = false;
    updateKeepScreenBadge();
  }

  function releaseWakeLock() {
    var s = wakeLock.sentinel;
    wakeLock.sentinel = null;
    wakeLock.requesting = false;
    if (s) {
      try { if (typeof s.removeEventListener === 'function') s.removeEventListener('release', onWakeLockReleased); } catch (e) {}
      try {
        var pr = (typeof s.release === 'function') ? s.release() : null;
        if (pr && typeof pr.catch === 'function') pr.catch(function () {});
      } catch (e) {}
    }
    updateKeepScreenBadge();
  }

  function requestWakeLock() {
    if (!keepScreenOnEnabled()) { updateKeepScreenBadge(); return; }
    if (!wakeLockSupported()) { updateKeepScreenBadge(); return; }
    try { if (document && document.hidden) return; } catch (e) {}
    if (splashVisible()) { updateKeepScreenStatus(); return; }   // 비밀번호 화면이 내려가고 홈이 보일 때 요청
    if (wakeLock.sentinel) {
      if (wakeLock.sentinel.released !== true) return;
      wakeLock.sentinel = null;
    }
    if (wakeLock.requesting) return;
    wakeLock.requesting = true;
    var p = null;
    try {
      p = navigator.wakeLock.request('screen');
    } catch (e) {
      wakeLock.requesting = false;
      updateKeepScreenBadge();
      return;
    }
    if (!p || typeof p.then !== 'function') { wakeLock.requesting = false; updateKeepScreenBadge(); return; }
    p.then(function (sentinel) {
      wakeLock.requesting = false;
      // 그사이 다른 요청이 먼저 잠금을 받았으면 이 오래된 잠금은 바로 해제한다
      if (wakeLock.sentinel && wakeLock.sentinel !== sentinel) {
        try { if (sentinel && typeof sentinel.release === 'function') sentinel.release(); } catch (e) {}
        updateKeepScreenBadge();
        return;
      }
      wakeLock.sentinel = sentinel || null;
      if (sentinel && typeof sentinel.addEventListener === 'function') {
        try { sentinel.addEventListener('release', onWakeLockReleased); } catch (e) {}
      }
      // 기다리는 사이에 설정을 꺼 두었거나 화면이 숨었다면 방금 받은 잠금도 바로 해제한다.
      var hide = false;
      try { hide = !!(document && document.hidden); } catch (e2) {}
      if (!keepScreenOnEnabled() || hide || !sentinel) releaseWakeLock();
      else updateKeepScreenBadge();
    }, function () {
      // 배터리 절약 모드 등으로 거부돼도 조용히 넘어간다(예외 없음)
      wakeLock.requesting = false;
      wakeLock.sentinel = null;
      updateKeepScreenBadge();
    });
  }

  function updateKeepScreenUI() {
    var el = $('toggleKeepScreen');
    var on = keepScreenOnEnabled();
    if (el) {
      el.classList.toggle('is-on', on);
      el.setAttribute('aria-checked', on ? 'true' : 'false');
    }
    updateKeepScreenBadge();
  }

  /* ── v2.16.7 🔔 후면 카메라 알림 예고음 '띵동!' ──────────────────────────
   * 사장님 요청: "알림 울리기 전에 250m쯤에서 띵동 한 번 울려 주고 그다음에 전방에 후면 카메라 이런 식으로"
   *  ① 진동·알림 띠는 즉시 → ② 맑은 2음 '띵동!'(C6 1046Hz 0.16초 → 살짝 쉼 → G5 784Hz 0.24초) →
   *  ③ 0.45초 뒤 "후면 카메라 단속 중입니다. 안전 운전하세요." 음성(최대 음량 1.0 · 0.9배 또박또박 · v2.17.26 문구).
   *  · 소리도 좀 크게(사장님 추가 요청): gain 1.0 · sine+triangle 배음 2겹 · 부드러운 감쇠 엔벨로프 · DynamicsCompressor.
   *  · Web Audio 가 없거나 막혀 오류가 나면 false → 호출부가 곧바로 speak() 로 넘어가 음성 안내가 절대 막히지 않는다.
   * ─────────────────────────────────────────────────────────────────── */
  var REAR_DING_SPEECH_DELAY_MS = 450;   // '띵동!' 2음(0.16 + 쉼 0.06 + 0.24 = 0.42초)이 끝난 직후
  // v2.17.26: 후면 카메라 안내는 설정 말하기 속도(0.9/1.0/1.15x)와 상관없이 0.9배로 또박또박 읽는다.
  //           말이 끝나기 전에 ttsBusy 가 풀려 다른 음성이 끼어들지 않게 가드 시간도 넉넉히 잡는다.
  var REAR_ALERT_SPEECH_RATE = 0.9;
  var REAR_ALERT_SPEECH_GUARD_MS = 15000;
  var rearSpeechTimer = null;
  var rearSpeechSeq = 0;
  // v2.17.3: 공용 AudioContext — 후면 카메라·긴급 알림 '띵동!' 이 같은 컨텍스트를 재사용한다.
  //  매번 new AudioContext() 를 만들면 모바일 크롬에서 suspended 로 막히거나 비프음과 TTS 가 겹쳐 음성이 씹혔다.
  var sharedDingAudioCtx = null;
  var sharedDingAudioLocked = false;   // v2.17.5: 마지막 띵동! 시도 때 공용 AudioContext 가 running 이 아니어서 잠겨 있었는지
  var sharedDingSpeechWarmed = false;  // v2.17.5: 첫 터치에서 speechSynthesis 워밍업을 했는지

  function getSharedDingAudioContext() {
    try {
      // v2.17.4: closed 된 컨텍스트는 재사용하지 않고 새로 만든다 (한 번 닫히면 띵동! 이 조용히 죽던 문제 방지)
      if (sharedDingAudioCtx && sharedDingAudioCtx.state !== 'closed') return sharedDingAudioCtx;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { sharedDingAudioCtx = null; return null; }
      sharedDingAudioCtx = new AC();
      return sharedDingAudioCtx;
    } catch (e) { sharedDingAudioCtx = null; return null; }
  }

  // 첫 사용자 터치(비밀번호 입력·#splash 탭·버튼 클릭·키 입력)에서 공용 AudioContext 를 한 번 resume() 해 둔다.
  // 그러면 나중에 25초 폴링으로 긴급 알림이 자동 도착해도 '띵동!' 이 모바일 크롬 자동재생 정책에 막히지 않는다.
  function resumeSharedDingAudioContext() {
    var ctx = getSharedDingAudioContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended' && ctx.resume) {
        var pr = ctx.resume();
        if (pr && pr.catch) pr.catch(function () {});
      }
      if (ctx.state === 'running') sharedDingAudioLocked = false;
      return true;
    } catch (e) { return false; }
  }

  // v2.17.5: 공용 AudioContext 가 지금 잠겨 있는지 — 터치 전 자동재생 정책으로 suspended 면 true
  function isSharedDingAudioLocked() {
    if (sharedDingAudioLocked) return true;
    try {
      return !!(sharedDingAudioCtx && sharedDingAudioCtx.state !== 'running' && sharedDingAudioCtx.state !== 'closed');
    } catch (e) { return false; }
  }

  // v2.17.5: 첫 사용자 터치에서 speechSynthesis 잠금도 함께 풀어 둔다(안드로이드 크롬 자동재생 정책).
  //  빈 문장을 volume 0 · ko-KR 로 한 번 불러 엔진만 깨우므로 실제 안내의 speaking/pending 상태에 기대지 않는다.
  function warmUpSpeechSynthesis() {
    if (sharedDingSpeechWarmed) return true;
    if (!ttsSupported) return false;
    try {
      var ss = window.speechSynthesis;
      if (!ss || typeof ss.speak !== 'function') return false;
      try { if (ss.paused && ss.resume) ss.resume(); } catch (ePause) {}
      var u = new window.SpeechSynthesisUtterance('');
      u.lang = 'ko-KR';
      u.rate = 1.0;
      u.pitch = 1.0;
      u.volume = 0;
      ss.speak(u);
      sharedDingSpeechWarmed = true;
      return true;
    } catch (e) { return false; }
  }

  function initSharedDingAudioUnlock() {
    var unlock = function () {
      resumeSharedDingAudioContext();
      warmUpSpeechSynthesis();     // v2.17.5: 첫 터치에서 말하기(speechSynthesis)도 함께 깨운다
      try { flushUpdateVoicePending(); } catch (eU) {}   // v2.17.13: 대기 중인 새 버전 안내가 있으면 터치로 오디오가 풀린 뒤 시도
      if (sharedDingAudioCtx && sharedDingAudioCtx.state === 'running') {
        sharedDingAudioLocked = false;
        setRearAlertSoundHint(false);   // 터치로 풀리면 알림 띠의 '터치하면 소리가 켜져요' 안내 줄을 숨긴다
      }
    };
    try {
      if (document && document.addEventListener) {
        document.addEventListener('pointerdown', unlock, { passive: true });
        document.addEventListener('touchstart', unlock, { passive: true });
        document.addEventListener('click', unlock, { passive: true });
        document.addEventListener('keydown', unlock, { passive: true });
      }
    } catch (e) {
      try { if (document && document.addEventListener) document.addEventListener('click', unlock); } catch (e2) {}
    }
  }

  function cancelRearAlertSpeech() {
    rearSpeechSeq++;
    rearSpeechActive = false;   // v2.17.26: 예약·재생 중인 후면 안내를 취소하면 양보 상태도 함께 푼다
    if (rearSpeechTimer) { try { clearTimeout(rearSpeechTimer); } catch (e) {} rearSpeechTimer = null; }
  }

  // v2.17.26: 다른 자동 음성(새 버전 안내·동네 정보 상단 알림 낭독)이 "후면 카메라 안내가 말하는 중"인지 물어볼 때 쓴다
  function rearAlertSpeechSpeaking() { return !!rearSpeechActive; }

  // v2.17.26: 후면 카메라 안내를 ‘또박또박 끝까지’ 읽는 공용 함수 — 속도 0.9배 고정 · 최대 음량 · 넉넉한 가드 · 양보 플래그
  function speakRearPhrase(phrase) {
    if (!phrase) return false;
    var ok = speak(phrase, {
      force: true, volume: 1.0, rate: REAR_ALERT_SPEECH_RATE, guardMs: REAR_ALERT_SPEECH_GUARD_MS,
      priority: 'rear',   // v2.18.0: 네이티브 TTS 에서도 후면 안내가 일반 안내에 끊기지 않게 보호
      onDone: function () { rearSpeechActive = false; }
    });
    rearSpeechActive = !!ok;
    return ok;
  }

  function playDingDongSound() {
    try {
      var ctx = getSharedDingAudioContext();
      if (!ctx) { sharedDingAudioLocked = false; return false; }
      if (ctx.state === 'closed') return false;   // v2.17.4: 닫힌 컨텍스트면 소리 없이 성공한 척하지 않는다
      if (ctx.state === 'suspended' && ctx.resume) {
        // v2.17.4: suspended 여도 resume() 을 보장하고 예약한 음은 컨텍스트가 풀리는 즉시 난다 (예외 없이 true/false 반환)
        try { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
      }
      // v2.17.5: resume() 을 불러도 아직 running 이 아니면(터치 전 자동재생 잠금) 예약음은 영영 안 울린다.
      //          이때는 true(성공)를 보고하지 않고 false 로 넘겨 호출부가 즉시 음성 안내를 시도하게 한다.
      if (ctx.state !== 'running') {
        sharedDingAudioLocked = true;
        return false;
      }
      sharedDingAudioLocked = false;
      var now = (ctx.currentTime || 0) + 0.02;
      var master = ctx.createGain();
      master.gain.value = 1.0;               // 앱에서 낼 수 있는 최대 음량
      var dest = ctx.destination;
      if (typeof ctx.createDynamicsCompressor === 'function') {
        try {
          var comp = ctx.createDynamicsCompressor();
          if (comp.threshold) comp.threshold.value = -6;
          if (comp.knee) comp.knee.value = 12;
          if (comp.ratio) comp.ratio.value = 6;
          if (comp.attack) comp.attack.value = 0.003;
          if (comp.release) comp.release.value = 0.12;
          master.connect(comp);
          comp.connect(dest);
        } catch (e) { master.connect(dest); }
      } else {
        master.connect(dest);
      }
      var tones = [
        { freq: 1046, at: 0, len: 0.16 },    // 첫 음 '띵' — 높은 C6
        { freq: 784, at: 0.22, len: 0.24 }   // 둘째 음 '동' — G5
      ];
      var layers = [
        { type: 'sine', level: 1.0 },        // 맑은 기본음
        { type: 'triangle', level: 0.4 }     // 배음 — 헬멧·바람 소리 속에서도 또렷하게
      ];
      for (var i = 0; i < tones.length; i++) {
        var t = tones[i];
        var when = now + t.at;
        var end = when + t.len;
        var gain = ctx.createGain();         // 음 하나의 부드러운 감쇠 엔벨로프 (최대 1.0)
        gain.gain.value = 1.0;
        if (gain.gain.setValueAtTime && gain.gain.exponentialRampToValueAtTime) {
          try {
            gain.gain.setValueAtTime(0.0001, when);
            gain.gain.exponentialRampToValueAtTime(1.0, when + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, end);
          } catch (e) { gain.gain.value = 1.0; }
        }
        gain.connect(master);
        for (var k = 0; k < layers.length; k++) {
          var osc = ctx.createOscillator();
          osc.type = layers[k].type;
          osc.frequency.value = t.freq;
          if (layers[k].level < 1.0) {
            var lg = ctx.createGain();
            lg.gain.value = layers[k].level;
            osc.connect(lg);
            lg.connect(gain);
          } else {
            osc.connect(gain);
          }
          osc.start(when);
          osc.stop(end + 0.02);
        }
      }
      return true;
    } catch (e) { return false; }
  }

  function playRearDingDong() { return playDingDongSound(); }

  // v2.17.5: 후면 알림 띠 안의 '🔊 화면을 한 번 터치하면 소리가 켜져요' 안내 줄 (잠김일 때만 표시 · 정상이면 숨김)
  function setRearAlertSoundHint(on) {
    var el = $('rearAlertSoundHint');
    if (!el) return;
    el.hidden = !on;
  }

  // v2.16.7: '띵동!' → 0.45초 뒤 "후면 카메라 단속 중입니다. 안전 운전하세요." 음성 (최대 음량 1.0 · v2.17.26 문구)
  function announceRearAlert(phrase) {
    cancelRearAlertSpeech();
    // v2.17.4: urgent.speaking 이 실제 긴급 음성 재생 중(ttsIsSpeaking() + 15초 이내)일 때만 미루고,
    // 고착(ttsIsSpeaking() === false · 15초 초과)이면 바로 풀어 '띵동!' + 음성 안내를 정상 실행한다.
    if (urgentSpeechBlocking()) {
      // v2.13.0: 긴급 단속 알림을 읽는 중이면 그게 끝난 뒤에 카메라 안내를 다시 읽는다
      urgent.rearReplayText = phrase;
      return;
    }
    var seq = rearSpeechSeq;
    var speakNow = function () {
      if (seq !== rearSpeechSeq) return;
      if (urgentSpeechBlocking()) { urgent.rearReplayText = phrase; return; }
      speakRearPhrase(phrase);   // v2.17.26: 속도 0.9배 고정 · 끊김 방지
    };
    if (!playRearDingDong()) {
      // v2.17.5: 오디오가 잠겨 있으면(터치 전) 0.45초를 기다리지 않고 바로 음성 안내를 시도하고,
      //          알림 띠 안에 '화면을 한 번 터치하면 소리가 켜져요' 안내 줄을 띄운다.
      setRearAlertSoundHint(isSharedDingAudioLocked());
      speakNow();
      return;
    }
    setRearAlertSoundHint(false);   // v2.17.5: 오디오가 정상이면 안내 줄을 숨긴다
    rearSpeechTimer = setTimeout(function () {
      rearSpeechTimer = null;
      speakNow();
    }, REAR_DING_SPEECH_DELAY_MS);
  }

  // v2.19.1 🔇 후면 단속카메라 안내 단일 화자(話者) — APK 에서 네이티브 감시 서비스(RiderMonitorService)가 켜져 있고
  //  ('배달 중 감시' push.nativeOn) 후면 카메라 알림(state.settings.rearAlert)이 켜져 있으면, 알림·진동·TTS 는 서비스가 맡는다.
  //  웹(WebView JS)은 화면 알림 띠(#rearAlertOverlay)와 기록만 갱신해 두 음성이 겹쳐 들리지 않게 한다.
  //  네이티브 감시가 꺼져 있거나 웹(브라우저)이면 기존처럼 웹이 직접 알린다.
  function nativeRearAlertSpeaker() {
    if (!riderNativePlugin()) return false;
    if (!push.nativeOn) return false;
    if (!state.settings.rearAlert) return false;
    return true;
  }

  function fireRearAlert(cam, dist) {
    // 후면 단속카메라 알림 띠가 뜨면 하단 광고 바는 잠시 숨기고, 띠가 사라지면 이어서 보여 준다.
    if (adBar.visible) { adBar.pending = true; hideAdBar(); }
    var nativeSpeaker = nativeRearAlertSpeaker();
    // v2.18.0: APK — 같은 카메라 쿨다운을 전경 서비스와 공유 (화면이 꺼진 뒤 이어받아도 3분 안에 다시 울리지 않음)
    // v2.19.1: 네이티브 서비스가 화자일 때는 notifyRearFromWeb 을 부르지 않는다 — 부르면 서비스가 alertedFromWebSince 로 건너뛰어
    //          아무도 안 울리게 된다. 서비스는 자기 GPS fix 에서 직접 알리고 쿨다운을 기록한다.
    if (!nativeSpeaker && riderNativePlugin() && cam && cam.id) { try { riderNativeCall('notifyRearFromWeb', { camId: String(cam.id) }); } catch (e) {} }
    var phrase = X.rearAlertPhrase(cam, dist);
    lastRearAlertPhrase = phrase;
    var label = (cam && cam.kind === '양방향') ? '양방향 단속카메라' : '후면 단속카메라';
    var title = '📷 ' + X.formatDistance(dist) + ' 앞 ' + label + (cam && cam.name ? ' · ' + cam.name : '');
    var ov = $('rearAlertOverlay');
    if (ov) {
      var t = $('rearAlertTitle');
      if (t) t.textContent = title;
      var nm = $('rearAlertName');
      if (nm) nm.textContent = (cam && cam.addr ? shortAddr(cam.addr) + ' · ' : '') + phrase;
      ov.hidden = false;
      ov.classList.add('is-show');
      if (rearOverlayTimer) clearTimeout(rearOverlayTimer);
      rearOverlayTimer = setTimeout(hideRearAlert, REAR_ALERT_SHOW_MS);
    }
    setRearAlertSoundHint(false);   // v2.17.5: 새 알림을 띄울 때는 안내 줄을 일단 숨기고, 잠겨 있을 때만 announceRearAlert 가 다시 켠다
    if (nativeSpeaker) return;   // v2.19.1: 알림·진동·음성은 네이티브 감시 서비스가 낸다 (웹은 화면 띠·기록만 — 겹침 0)
    try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate([250, 120, 250]); } catch (e) {}
    try {
      if (state.settings.osNotify && typeof window.Notification !== 'undefined' && window.Notification && window.Notification.permission === 'granted') {
        new window.Notification('라이더 보이스 · ' + label, {
          body: title.replace(/^📷 /, '') + ' — ' + phrase,
          icon: './icon-192.png',
          tag: 'rider-voice-rear-cam'
        });
      }
    } catch (e) {}
    // v2.16.7: 진동·알림 띠는 즉시, 음성은 '띵동!' 예고음 직후 0.45초 뒤에 (최대 음량 1.0)
    announceRearAlert(phrase);
  }

  // v2.16.6 / v2.17.27: 마지막으로 확인한 유효 주행 방향(25초 이내)을 꺼내 온다. 없으면 null.
  function rearCurrentHeadingDeg(nowMs) {
    var lh = state.rearLastHeading;
    if (!lh) return null;
    var deg = X.normalizeHeadingDeg(lh.deg);
    if (deg === null) return null;
    var now = Number(nowMs);
    if (!isFinite(now)) now = Date.now();
    if (now - Number(lh.at || 0) > X.REAR_HEADING_MEMORY_MS) return null;
    return deg;
  }

  function evaluateRearPosition(lat, lng, headingDeg, moveHeadingDeg, headingSource, travelDeg, singleHold) {
    var radius = X.REAR_DEFAULT_RADIUS;   // v2.18.0: 후면 카메라 알림 거리 300m 고정
    // v2.16.6 / v2.17.27: headingDeg 를 안 넘기면(반경 변경·카메라 목록 재로드 재평가) 오래된 기억 방향을 재사용하지 않고
    //          방향 미상(null)으로 본다 → 단방향 카메라는 알리지 않는다 (양방향만 반경만으로 알림).
    //          실제 주행 평가(onRearGeoPosition)는 항상 tracked.headingDeg 를 명시적으로 넘긴다.
    var heading = (headingDeg === undefined) ? null : headingDeg;
    // v2.17.27: 이동 기준점에서 20m 이상 이동한 실제 이동 방위각 — GPS heading 이 stale 일 때만 이 방향을 우선한다
    var moveDeg = (moveHeadingDeg === undefined) ? null : moveHeadingDeg;
    var hSrc = headingSource === undefined ? null : headingSource;
    // v2.17.29: 40m 실제 이동 방위(FixB veto) · 리셋 뒤 12m 단방향 보류(FixC)
    var trDeg = (travelDeg === undefined) ? null : travelDeg;
    var hold = !!singleHold;
    var res = X.processRearPosition(rearAllCameras(), lat, lng, radius, state.rearAlerted, Date.now(), { headingDeg: heading, moveHeadingDeg: moveDeg, headingSource: hSrc, travelDeg: trDeg, singleHold: hold });
    state.rearAlerted = res.alerted;
    state.rearHeadingDeg = res.headingDeg;
    state.rearNearest = res.nearest ? { cam: res.nearest, distance: res.nearestDistance } : null;
    if (res.trigger) {
      recordRearAlert(res.trigger, res.triggerDistance, res.headingDeg, hSrc, moveDeg, trDeg, hold, lat, lng);
      fireRearAlert(res.trigger, res.triggerDistance);
    }
    return res;
  }

  function onRearGeoPosition(pos) {
    if (!pos || !pos.coords) return;
    var now = Date.now();
    // v2.16.0: GPS 튐(순간이동)·정확도 나쁜 좌표는 버린다 (이동거리 과대 측정 방지)
    var fix = acceptGpsFix(pos.coords, now);
    if (!fix.ok) {
      updateRearStatus();
      return;
    }
    var lat = fix.lat, lng = fix.lng;
    // v2.17.27: 같은 fix(lat/lng 변화 0 반복)는 무시 — anchor/방위각 오염 방지.
    //          timestamp 가 같아도 좌표가 다르면 새 fix 로 본다(같은 좌표를 같은·다른 시각에 또 받은 경우만 반복).
    //          단 정지 시간은 계속 재도록 repeatFix 로 넘겨 10초 이상 정지 시 기억 방향을 리셋한다.
    var fixTs = (typeof pos.timestamp === 'number' && isFinite(pos.timestamp)) ? pos.timestamp : null;
    var lastFix = state.rearLastFix;
    var samePos = !!(lastFix && lastFix.lat === lat && lastFix.lng === lng);
    var repeatFix = samePos;
    if (!repeatFix) state.rearLastFix = { lat: lat, lng: lng, ts: fixTs, at: now };
    // v2.16.6 / v2.17.27: 진행 방향 추적 — GPS heading(속도 1.5m/s 이상) 우선, 없으면 기준점(rearAnchorPos)에서 25m 이상
    //          이동한 두 점으로 방위각 계산. 25m 미만(저속·신호 대기)이면 기준점은 그대로 두고 직전 유효 방향(25초 이내)을 재사용.
    //          정확도 > 25m 좌표는 anchor/heading 갱신에서 제외 · 10초 이상 정지면 기억 방향 리셋 · 45° 이상 변화는 2틱 확인.
    var tracked = X.trackRiderHeading(pos.coords, state.rearAnchorPos, state.rearLastHeading, lat, lng, now, {
      pendingHeading: state.rearPendingHeading,
      stillSince: state.rearStillSince,
      repeatFix: repeatFix
    });
    state.rearAnchorPos = tracked.anchorPos;
    state.rearLastHeading = tracked.lastHeading;
    state.rearPendingHeading = tracked.pendingHeading;
    state.rearStillSince = tracked.stillSince;
    var headingDeg = tracked.headingDeg;
    var headingSource = tracked.source || null;   // v2.17.27: 'gps' | 'anchor' | 'memory' | null
    state.rearLastPos = { lat: lat, lng: lng, accuracy: fix.accuracy, at: now };
    // v2.17.29: 최근 알림 기록용 — 이번 fix 의 원본 GPS heading·speed·accuracy
    var gpsH = null, gpsS = null;
    try {
      if (pos.coords.heading !== undefined && pos.coords.heading !== null && pos.coords.heading !== '') {
        var hn = Number(pos.coords.heading);
        if (isFinite(hn)) gpsH = X.normalizeHeadingDeg(hn);
      }
      if (pos.coords.speed !== undefined && pos.coords.speed !== null && pos.coords.speed !== '') {
        var sn = Number(pos.coords.speed);
        if (isFinite(sn) && sn >= 0) gpsS = sn;
      }
    } catch (eG) {}
    state.rearLastGps = { heading: gpsH, speed: gpsS, accuracy: fix.accuracy };
    state.rearGeoError = '';
    if (repeatFix) { updateRearStatus(); return; }   // v2.17.27: 같은 좌표 반복은 알림 재평가·동선 저장을 하지 않는다
    // v2.17.29(FixC): (재)시작·리셋 뒤 첫 기준점에서 12m 이상 실제로 이동하기 전에는 단방향 알림 보류
    if (!state.rearResetPos) state.rearResetPos = { lat: lat, lng: lng };
    if (!state.rearResetHoldDone && X.haversineM(state.rearResetPos.lat, state.rearResetPos.lng, lat, lng) >= X.REAR_RESET_HOLD_DIST_M) {
      state.rearResetHoldDone = true;
    }
    var singleHold = !state.rearResetHoldDone;
    // v2.17.27: 실제 이동 방위각 — 이동 기준점(rearMoveRef)에서 20m 이상 이동할 때마다 다시 잡는다 (stale heading 방어)
    //          순간이동(초속 45m 초과)·시각 정보 없음이면 이동 방위각을 쓰지 않고 기준점만 새로 잡는다
    var moveHeadingDeg = null;
    if (!state.rearMoveRef) state.rearMoveRef = { lat: lat, lng: lng, at: now };
    else {
      var mvDist = X.haversineM(state.rearMoveRef.lat, state.rearMoveRef.lng, lat, lng);
      if (mvDist >= X.REAR_MOVE_HEADING_MIN_M) {
        var mvDt = (now - Number(state.rearMoveRef.at || 0)) / 1000;
        if (!(mvDt > 0) || mvDist / mvDt > 45) {
          state.rearMoveHeading = null;
        } else {
          state.rearMoveHeading = { deg: X.computeBearing(state.rearMoveRef.lat, state.rearMoveRef.lng, lat, lng), at: now };
        }
        state.rearMoveRef = { lat: lat, lng: lng, at: now };
      }
    }
    if (state.rearMoveHeading && now - Number(state.rearMoveHeading.at || 0) <= 15000) moveHeadingDeg = state.rearMoveHeading.deg;
    // v2.17.29(FixB): 40m 실제 이동 방위 — 기준점에서 40m 이상 이동할 때마다 두 점 방위각을 잡는다(속도 35m/s 이하만 채택 · 20초 유효)
    //          headingSource 와 무관하게, 실제 이동 방향이 카메라 bearingDeg 와 60° 초과로 다르면 단방향 알림을 veto 한다.
    if (!state.rearTravelRef) state.rearTravelRef = { lat: lat, lng: lng, at: now };
    else {
      var trDist = X.haversineM(state.rearTravelRef.lat, state.rearTravelRef.lng, lat, lng);
      if (trDist >= X.REAR_TRAVEL_MIN_M) {
        var trDt = (now - Number(state.rearTravelRef.at || 0)) / 1000;
        if (trDt > 0 && trDist / trDt <= X.REAR_TRAVEL_MAX_SPEED_MPS) {
          state.rearTravelHeading = { deg: X.computeBearing(state.rearTravelRef.lat, state.rearTravelRef.lng, lat, lng), at: now };
        }
        state.rearTravelRef = { lat: lat, lng: lng, at: now };
      }
    }
    var travelDeg = null;
    if (state.rearTravelHeading && now - Number(state.rearTravelHeading.at || 0) <= X.REAR_TRAVEL_MEMORY_MS) travelDeg = state.rearTravelHeading.deg;
    state.rearLastHeadingInfo = { source: headingSource, travel: travelDeg };
    if (state.settings.rearAlert) evaluateRearPosition(lat, lng, headingDeg, moveHeadingDeg, headingSource, travelDeg, singleHold);
    updateRearStatus();
    // v2.16.0: 오늘 동선 기록 (후면 카메라 알림이 켜져 있거나 “동선 기록 시작”을 누른 동안)
    if (trackRecordingActive()) recordTrackPoint(lat, lng, now);
  }

  function onRearGeoError(err) {
    state.rearGeoError = rearGeoErrorMessage(err);
    if (err && err.code === 1) {
      if (state.rearWatchId !== null && rearGeoSupported() && typeof navigator.geolocation.clearWatch === 'function') {
        try { navigator.geolocation.clearWatch(state.rearWatchId); } catch (e) {}
      }
      state.rearWatchId = null;
      state.settings.rearAlert = false;
      saveSettings();
      toast('위치 권한을 허용해야 후면 카메라 알림을 쓸 수 있어요');
    }
    renderRearCard();
  }

  function startRearAlert(silent) {
    if (!rearGeoSupported()) {
      state.rearGeoError = '이 브라우저에서는 위치 알림을 쓸 수 없어요.';
      renderRearCard();
      toast(state.rearGeoError);
      return;
    }
    if (state.rearWatchId !== null) {
      try { navigator.geolocation.clearWatch(state.rearWatchId); } catch (e) {}
      state.rearWatchId = null;
    }
    state.rearAlerted = {};
    state.rearLastPos = null;
    state.rearAnchorPos = null;
    state.rearLastHeading = null;
    state.rearPendingHeading = null;
    state.rearStillSince = 0;
    state.rearLastFix = null;
    state.rearMoveRef = null;
    state.rearMoveHeading = null;
    state.rearTravelRef = null;
    state.rearTravelHeading = null;
    state.rearResetPos = null;
    state.rearResetHoldDone = false;
    state.rearLastGps = null;
    state.rearLastHeadingInfo = null;
    state.rearNearest = null;
    state.rearGeoError = '';
    state.settings.rearAlert = true;
    saveSettings();
    try {
      // v2.17.27: maximumAge 10000 → 2500ms — 오래된 캐시 좌표가 섞여 방위각이 오염되는 것을 줄인다
      state.rearWatchId = navigator.geolocation.watchPosition(onRearGeoPosition, onRearGeoError, {
        enableHighAccuracy: true, maximumAge: 2500, timeout: 20000
      });
    } catch (e) {
      state.rearWatchId = null;
      state.settings.rearAlert = false;
      state.rearGeoError = '위치 추적을 시작하지 못했어요.';
      saveSettings();
    }
    renderRearCard();
    ensureTrackWatch();
    updateTrackRecordingUI();
    syncNativeMonitorConfig();   // v2.18.0: APK 전경 서비스와 후면 카메라 알림 설정 즉시 동기화
    if (!silent) toast(state.settings.rearAlert ? '후면 카메라 알림을 켰어요' : '위치 추적을 시작하지 못했어요');
  }

  function stopRearAlert() {
    if (state.rearWatchId !== null && rearGeoSupported() && typeof navigator.geolocation.clearWatch === 'function') {
      try { navigator.geolocation.clearWatch(state.rearWatchId); } catch (e) {}
    }
    state.rearWatchId = null;
    state.rearAlerted = {};
    state.rearLastPos = null;
    state.rearAnchorPos = null;
    state.rearLastHeading = null;
    state.rearPendingHeading = null;
    state.rearStillSince = 0;
    state.rearLastFix = null;
    state.rearMoveRef = null;
    state.rearMoveHeading = null;
    state.rearTravelRef = null;
    state.rearTravelHeading = null;
    state.rearResetPos = null;
    state.rearResetHoldDone = false;
    state.rearLastGps = null;
    state.rearLastHeadingInfo = null;
    state.rearNearest = null;
    state.rearGeoError = '';
    state.settings.rearAlert = false;
    saveSettings();
    cancelRearAlertSpeech();     // v2.16.7: 끄면 아직 남은 '띵동!' 뒤 카메라 안내 예약도 취소
    hideRearAlert();
    renderRearCard();
    ensureTrackWatch();          // v2.16.0: 동선 기록을 눌러 둔 상태면 동선용 watch 로 이어서 기록
    updateTrackRecordingUI();
    syncNativeMonitorConfig();   // v2.18.0: APK 전경 서비스와 후면 카메라 알림 설정 즉시 동기화
  }

  function toggleRearAlert() {
    if (state.settings.rearAlert) {
      stopRearAlert();
      toast('후면 카메라 알림을 껐어요');
      return;
    }
    startRearAlert(false);
  }

  function setRearRadius(v) {
    // v2.18.0: 사장님 지시 — 알림 거리는 300m 고정 (선택 UI 삭제 · 어떤 값이 와도 300 으로 맞춤)
    var r = X.REAR_DEFAULT_RADIUS;
    state.settings.rearRadius = r;
    saveSettings();
    renderRearCard();
    if (state.settings.rearAlert && state.rearLastPos) evaluateRearPosition(state.rearLastPos.lat, state.rearLastPos.lng);
    updateRearStatus();
    syncNativeMonitorConfig();   // v2.18.0: APK 전경 서비스 알림 반경 즉시 동기화
    toast('후면 카메라 알림 거리를 ' + r + 'm로 바꿨어요');
  }

  function testRearAlertSound() {
    var cam = (state.rearNearest && state.rearNearest.cam) ? state.rearNearest.cam : { kind: '후면', name: '시험용', addr: '' };
    fireRearAlert(cam, 150);
    toast('후면 카메라 알림 소리를 시험해 봤어요');
  }

  /* ------------------------------------------------------------------ *
   * 🛰️ GPS 튐(순간이동) 필터 · 🗺️ 하루 동선 기록 (v2.16.0)
   *  - watchPosition 좌표를 validateGpsFix 로 검사(정확도 나쁜 점 · 비정상 속도 점 무시)
   *  - 후면 카메라 알림이 켜져 있거나 “동선 기록 시작”을 누른 동안 오늘 좌표를
   *    localStorage(rider_voice_tracks_v1)에 날짜별로 저장(점 상한 TRACK_MAX_POINTS_PER_DAY)
   *  - “동선 보기” 시트: 외부 지도 키 없이 <canvas> 로 경로 · ▶ 재생 · 📸 PNG 저장 · 오늘 동선 지우기
   * ------------------------------------------------------------------ */

  function acceptGpsFix(coords, nowMs) {
    if (!state.gpsFilter) state.gpsFilter = X.createGpsFilter();
    var res = state.gpsFilter.accept({
      lat: Number(coords && coords.latitude),
      lng: Number(coords && coords.longitude),
      accuracy: Number(coords && coords.accuracy) || 0
    }, nowMs || Date.now());
    state.gpsLastReject = res.ok ? '' : (res.reason || '');
    return res;
  }

  function trackRecordingActive() {
    return !!(state.settings.rearAlert || state.trackRecording);
  }

  function saveTracks() { return writeJSON(KEYS.tracks, state.tracks || X.emptyTracks()); }

  function recordTrackPoint(lat, lng, nowMs) {
    if (!state.tracks) state.tracks = X.emptyTracks();
    var t = nowMs || Date.now();
    var r = X.addTrackPoint(state.tracks, X.todayStr(new Date(t)), { lat: lat, lng: lng, t: t });
    state.tracks = r.data;
    if (r.added) {
      saveTracks();
      refreshTrackViews();
    }
    return r;
  }

  function ensureTrackWatch() {
    if (!rearGeoSupported()) return;
    if (state.rearWatchId !== null) return;   // 후면 카메라 watch 가 좌표를 같이 넘겨준다
    if (trackRecordingActive()) {
      if (state.trackWatchId === null) {
        try {
          // v2.17.27: maximumAge 5000 → 2500ms (후면 카메라 watch 와 같은 기준 — 오래된 캐시 좌표 차단)
          state.trackWatchId = navigator.geolocation.watchPosition(onRearGeoPosition, onTrackGeoError, {
            enableHighAccuracy: true, maximumAge: 2500, timeout: 20000
          });
        } catch (e) { state.trackWatchId = null; }
      }
    } else if (state.trackWatchId !== null) {
      try { navigator.geolocation.clearWatch(state.trackWatchId); } catch (e) {}
      state.trackWatchId = null;
    }
  }

  function onTrackGeoError(err) {
    if (err && err.code === 1) {
      state.trackRecording = false;
      if (state.trackWatchId !== null && rearGeoSupported() && typeof navigator.geolocation.clearWatch === 'function') {
        try { navigator.geolocation.clearWatch(state.trackWatchId); } catch (e) {}
      }
      state.trackWatchId = null;
      toast('위치 권한을 허용해야 동선을 기록할 수 있어요');
    } else {
      toast(rearGeoErrorMessage(err));
    }
    updateTrackRecordingUI();
  }

  function startTrackRecording() {
    if (!rearGeoSupported()) { toast('이 브라우저에서는 동선을 기록할 수 없어요'); return; }
    state.trackRecording = true;
    ensureTrackWatch();
    updateTrackRecordingUI();
    refreshTrackViews();
    toast('🗺️ 오늘 동선 기록을 시작했어요');
  }

  function stopTrackRecording(silent) {
    state.trackRecording = false;
    ensureTrackWatch();
    updateTrackRecordingUI();
    refreshTrackViews();
    if (!silent) toast('동선 기록을 멈췄어요');
  }

  function toggleTrackRecording() {
    if (state.settings.rearAlert) {
      toast('후면 카메라 알림이 켜져 있어 오늘 동선이 자동으로 기록돼요');
      return;
    }
    if (state.trackRecording) stopTrackRecording(false);
    else startTrackRecording();
  }

  /* v2.25.4: 오늘 동선 상태 한 줄 — 0m 일 때 이유를 바로 알 수 있게 (실제 서비스 생존·정확한 위치·최근 GPS 수신 시각) */
  function trackClockHM(ms) {
    var t = Number(ms);
    if (!isFinite(t) || t <= 0) return '';
    try {
      var d = new Date(t);
      var hh = d.getHours(), mm = d.getMinutes();
      return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    } catch (e) { return ''; }
  }

  function trackNativeStatusText(st) {
    if (!st) return '🟢 화면이 꺼져도 기록 중 · 아직 GPS 수신 없음';
    if (st.locationIssue === 'coarse_only' || (st.hasFineLocationPermission === false && st.hasLocationPermission !== false)) {
      return '⚠️ 정확한 위치가 꺼져 있어 동선이 안 쌓여요 — 설정에서 정확한 위치를 켜 주세요';
    }
    if (st.locationIssue === 'no_permission' || st.startFailedReason === 'permission_location') {
      return '⚠️ 위치 권한이 없어 동선이 안 쌓여요 — 설정에서 위치 권한을 허용해 주세요';
    }
    if (st.lastLocationAt > 0) {
      var hm = trackClockHM(st.lastLocationAt);
      return '🟢 화면이 꺼져도 기록 중 · 최근 GPS 수신 ' + (hm || '방금');
    }
    return '🟢 화면이 꺼져도 기록 중 · 아직 GPS 수신 없음';
  }

  function updateTrackRecordingUI() {
    var btn = $('trackRecordBtn');
    var statusEl = $('trackStatusLine');
    var auto = !!state.settings.rearAlert;
    var nat = !!riderNativePlugin();
    // v2.20.0: APK 에서 '배달 중 감시'(RiderMonitorService)가 켜져 있으면 화면이 꺼져 있어도 백그라운드로 동선이 쌓인다.
    var nativeOn = !!(nat && push.nativeOn);
    if (btn) {
      if (auto && !state.trackRecording) {
        btn.textContent = '📷 후면 카메라 알림 켜짐 · 자동 기록';
        btn.setAttribute('aria-pressed', 'true');
        btn.disabled = true;
      } else {
        btn.textContent = state.trackRecording ? '⏹ 동선 기록 정지' : '▶ 동선 기록 시작';
        btn.setAttribute('aria-pressed', state.trackRecording ? 'true' : 'false');
        btn.disabled = !rearGeoSupported();
      }
    }
    if (statusEl) {
      // v2.25.4: APK 감시 중에는 실제 진단 한 줄(최근 GPS 수신 HH:MM · 아직 GPS 수신 없음 · 정확한 위치 꺼짐 · 위치 권한 없음) · 감시가 깜이면 꺼짐 안내
      if (nativeOn) statusEl.textContent = trackNativeStatusText(push.nativeStatus);
      else if (state.trackRecording) statusEl.textContent = '🟢 동선 기록 중 — 앱이 화면에 떠 있는 동안 위치가 바뀌면 오늘 동선에 자동으로 쌓여요.';
      else if (nat) statusEl.textContent = '⚪ 배달 중 감시 꺼짐 — 켜면 화면이 꺼져 있어도 오늘 동선이 쌓여요.';
      else if (auto) statusEl.textContent = '🟢 후면 카메라 알림이 켜져 있어 오늘 동선이 자동으로 기록돼요.';
      else statusEl.textContent = '⚪ 동선 기록이 꺼져 있어요. “▶ 동선 기록 시작”을 누르면 오늘 길을 모아 드려요.';
    }
    var bgNote = $('trackBgNote');
    if (bgNote) {
      // v2.25.4: #trackStatusLine 과 같은 문구를 두 번 보이던 중복 제거 — 여기는 기록 조건만 한 줄
      bgNote.hidden = !nativeOn;
      bgNote.textContent = nativeOn ? '15m 이상 움직이거나 30초마다 자동 기록해요.' : '';
    }
  }

  function trackTodayPoints() {
    return X.trackPointsFor(state.tracks, X.todayStr());
  }

  function formatTrackDistance(m) {
    var d = Number(m) || 0;
    if (d >= 1000) return (Math.round(d / 100) / 10) + 'km';
    return Math.round(d) + 'm';
  }

  /* v2.20.0 🗺️ 동선 보기 실제 도로 지도 — OpenStreetMap 무료 타일(© OpenStreetMap contributors)
   *  · 외부 라이브러리(Leaflet)·API 키 없이 <canvas> 에 Web Mercator 타일을 직접 그린다
   *  · 타일은 z/x/y 키로 메모리 캐시(trackTileCache)에 담아 ▶ 재생 프레임마다 다시 받지 않는다
   *  · 타일이 안 받아지면(오프라인·차단·zoom 19 미지원) 하위 줌(상위 타일)을 잘라 확대해 그리고, 그것도 없으면 격자 배경 위에 경로만 그린다
   *  · trackZoomOverride(null=자동 맞춤) + trackPan(화면 픽셀 오프셋)으로 확대·패닝을 조절한다
   *  · v2.20.0: 최대 줌 19 · 두 손가락 핀치 확대/축소 · 한 손가락 드래그 패닝 · 더블 탭 확대 · PC 휠/드래그 · ⛶ 크게 보기(전체 화면) · 배속 1x·2x·5x · 스크럽 막대 · 현재 시각/누적 거리/진행 지점 표시 */
  var trackTileCache = {};
  var trackZoomOverride = null;
  var trackPan = { x: 0, y: 0 };
  var trackView = { zoom: 0, cx: 0, cy: 0, W: 0, H: 0, auto: true };
  var trackRedrawQueued = false;
  var trackPlaySpeed = 1;
  var trackFullscreen = false;
  var trackCanvasDpr = 1;   // v2.24.0: 캔버스 픽셀에 반영한 devicePixelRatio (1 = CSS px 그대로 · 모바일 dpr 2~3 → 선명)
  var TRACK_CANVAS_W = 640, TRACK_CANVAS_H = 440;
  var TRACK_DOUBLE_TAP_MS = 320;
  var TRACK_DOUBLE_TAP_DIST = 32;
  var TRACK_PLAY_HINT_TEXT = '2개 이상 기록되면 재생할 수 있어요 — 배달 출발하시면 자동으로 쌓여요';
  var trackNativeDrainBusy = false;
  var trackNativeDrainCount = 0;   // v2.20.0: 마지막 drainTrackPoints 병합에서 새로 더해진 점 수

  function trackWorldSize(z) { return X.TRACK_TILE_SIZE * Math.pow(2, Number(z) || 0); }

  function resetTrackView() {
    trackZoomOverride = null;
    trackPan = { x: 0, y: 0 };
  }

  /* ── v2.24.0 🗺️ 지도 캔버스 크기 — CSS 표시 크기 × devicePixelRatio ──
     · 예전(setTrackFullscreen)에는 wrap.clientHeight(캔버스 자기 비율에서 나온 높이)를 그대로 읽어
       크게 보기를 켜도 캔버스가 640:440 작은 상자에 머물렀고, 픽셀도 CSS px 그대로라 흐릿했다.
     · 이제 CSS 가 크게 보기에서 지도 상자의 높이(100dvh − 머리·아래 버튼)를 정하고,
       여기서는 layout(clientWidth × clientHeight)을 읽어 devicePixelRatio 를 곱한 픽셀을 잡는다.
       그리기는 CSS 논리 픽셀 좌표(W,H) + ctx.setTransform(dpr) 으로 해서 선·글씨 크기는 그대로. */
  function trackDevicePixelRatio() {
    var d = 1;
    try { d = Number(typeof window !== 'undefined' && window.devicePixelRatio) || 1; } catch (e) { d = 1; }
    if (!isFinite(d) || d < 1) d = 1;
    if (d > 3) d = 3;   // 메모리 보호 상한
    return d;
  }

  /** 캔버스의 논리(CSS px) 크기 — 그리기·제스처·타일 계산이 모두 이 W,H 를 쓴다. */
  function trackCanvasSize() {
    var cv = $('trackCanvas');
    var dpr = trackCanvasDpr || 1;
    if (!cv) return { W: TRACK_CANVAS_W, H: TRACK_CANVAS_H, dpr: dpr };
    var pw = Number(cv.width), ph = Number(cv.height);
    var W = (pw > 0) ? pw / dpr : TRACK_CANVAS_W;
    var H = (ph > 0) ? ph / dpr : TRACK_CANVAS_H;
    return { W: W, H: H, dpr: dpr };
  }

  /** 레이아웃에서 보이는 캔버스 상자(CSS px)를 재서 캔버스 픽셀(width/height 속성)을 맞춘다.
      @returns 바뀐 경우 true */
  function sizeTrackCanvas(force) {
    var cv = $('trackCanvas');
    if (!cv) return false;
    var wrap = cv.parentNode;
    var dpr = trackDevicePixelRatio();
    var cw = wrap ? Number(wrap.clientWidth) : 0;
    var ch = wrap ? Number(wrap.clientHeight) : 0;
    var W = 0, H = 0;
    if (cw > 0) {
      W = cw;
      if (trackFullscreen && ch > 0) H = ch;                                         // 크게 보기: 상자 전체
      else H = Math.max(1, Math.round(W * TRACK_CANVAS_H / TRACK_CANVAS_W));           // 일반: 640:440 비율(CSS aspect-ratio 와 일치)
    } else {
      W = TRACK_CANVAS_W; H = TRACK_CANVAS_H;   // 레이아웃을 잴 수 없을 때(가짜 DOM 테스트 등)
    }
    var pw = Math.max(1, Math.round(W * dpr));
    var ph = Math.max(1, Math.round(H * dpr));
    var changed = Number(cv.width) !== pw || Number(cv.height) !== ph || trackCanvasDpr !== dpr;
    if (changed || force) {
      cv.width = pw;
      cv.height = ph;
      trackCanvasDpr = dpr;
    }
    return changed;
  }

  /** 크게 보기에서 지도를 덮는 시트 카드는 `#trackSheet > .sheet.track-sheet` 다.
      (예전 코드는 바깥 백드롭 #trackSheet 에 is-track-full 을 붙여 CSS 가 하나도 적용되지 않았다 — v2.24.0 수리) */
  function trackSheetCardEl() {
    var sh = $('trackSheet');
    if (!sh) return null;
    if (sh.classList && sh.classList.contains('track-sheet')) return sh;
    if (typeof document !== 'undefined' && document.querySelectorAll) {
      var cards = document.querySelectorAll('#trackSheet .track-sheet');
      if (cards && cards.length) return cards[0];
    }
    return sh;
  }

  function setTrackLowerOpen(open) {
    var card = trackSheetCardEl();
    var want = !!open;
    var tg = $('trackLowerToggle');
    if (card && card.classList) card.classList.toggle('is-track-lower-open', want && trackFullscreen);
    if (tg) {
      tg.setAttribute('aria-expanded', (want && trackFullscreen) ? 'true' : 'false');
      tg.textContent = (want && trackFullscreen) ? '▴ 재생·통계 접기' : '▾ 재생·통계 펼치기';
    }
    sizeTrackCanvas(false);
    var pts = trackTodayPoints();
    if (pts.length) drawTrackCanvas(pts, state.trackPlayIndex >= 0 ? state.trackPlayIndex : undefined);
  }

  function toggleTrackLower() {
    var card = trackSheetCardEl();
    var nowOpen = !!(card && card.classList && card.classList.contains('is-track-lower-open'));
    setTrackLowerOpen(!nowOpen);
  }

  /** 화면 회전·창 크기 변경·큰 글씨 변경 때 캔버스를 다시 잡고 타일·경로를 다시 그린다. */
  function onTrackViewportResize() {
    var sh = $('trackSheet');
    if (!sh || sh.hidden) return;
    var changed = sizeTrackCanvas(false);
    if (!changed) return;
    var pts = trackTodayPoints();
    if (pts.length || trackFullscreen) drawTrackCanvas(pts, state.trackPlayIndex >= 0 ? state.trackPlayIndex : undefined);
  }

  function clearFailedTrackTiles() {
    for (var k in trackTileCache) {
      if (Object.prototype.hasOwnProperty.call(trackTileCache, k) && trackTileCache[k] && trackTileCache[k].state === 'error') delete trackTileCache[k];
    }
  }

  function computeTrackRouteCenter(pts, z) {
    // 경로 전체를 감싸는 월드 픽셀(z) 중심
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (!p) continue;
      var w = X.trackWorldPx(p.lat, p.lng, z);
      if (!isFinite(w.x) || !isFinite(w.y)) continue;
      if (w.x < minX) minX = w.x;
      if (w.x > maxX) maxX = w.x;
      if (w.y < minY) minY = w.y;
      if (w.y > maxY) maxY = w.y;
    }
    if (!isFinite(minX)) { var c0 = X.trackWorldPx(37.8473, 127.7453, z); minX = maxX = c0.x; minY = maxY = c0.y; }
    return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, minX: minX, maxX: maxX, minY: minY, maxY: maxY };
  }

  function computeTrackView(pts, W, H) {
    var autoZ = X.trackAutoZoom(pts, W, H);
    var z = (trackZoomOverride === null || trackZoomOverride === undefined) ? autoZ : Number(trackZoomOverride);
    if (!isFinite(z)) z = autoZ;
    z = Math.max(X.TRACK_TILE_MIN_ZOOM, Math.min(X.TRACK_TILE_MAX_ZOOM, Math.round(z)));
    var base = computeTrackRouteCenter(pts, z);
    var world = trackWorldSize(z);
    var cx = base.cx + (Number(trackPan.x) || 0);
    var cy = base.cy + (Number(trackPan.y) || 0);
    cx = Math.max(0, Math.min(world, cx));
    cy = Math.max(0, Math.min(world, cy));
    return { zoom: z, autoZoom: autoZ, cx: cx, cy: cy, baseCx: base.cx, baseCy: base.cy, W: W, H: H, auto: (trackZoomOverride === null || trackZoomOverride === undefined) };
  }

  function trackTileIsNeeded(key, z) {
    var cv = $('trackCanvas');
    if (!cv) return false;
    var tsz = trackCanvasSize();
    var W = tsz.W, H = tsz.H;
    var pts = trackTodayPoints();
    if (!pts.length) return false;
    var view = computeTrackView(pts, W, H);
    if (view.zoom !== z) return false;
    var tiles = X.trackTileGrid(view.zoom, view.cx, view.cy, W, H);
    for (var i = 0; i < tiles.length; i++) {
      if ((tiles[i].z + '/' + tiles[i].x + '/' + tiles[i].y) === key) return true;
    }
    return false;
  }

  function scheduleTrackRedraw() {
    if (trackRedrawQueued) return;
    trackRedrawQueued = true;
    try {
      setTimeout(function () {
        trackRedrawQueued = false;
        var sh = $('trackSheet');
        if (!sh || sh.hidden) return;
        var pts = trackTodayPoints();
        if (!pts.length) return;
        drawTrackCanvas(pts, state.trackPlayIndex >= 0 ? state.trackPlayIndex : undefined);
      }, 0);
    } catch (e) { trackRedrawQueued = false; }
  }

  function ensureTrackTile(t) {
    var key = t.z + '/' + t.x + '/' + t.y;
    var ent = trackTileCache[key];
    if (ent) return ent;
    ent = { state: 'loading', img: null };
    trackTileCache[key] = ent;
    try {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      ent.img = img;
      img.onload = (function (entry, k, zz) {
        return function () {
          entry.state = 'ok';
          try { if (trackTileIsNeeded(k, zz)) scheduleTrackRedraw(); } catch (e) {}
        };
      })(ent, key, t.z);
      img.onerror = (function (entry, k, zz) {
        return function () {
          entry.state = 'error';
          try { if (trackTileIsNeeded(k, zz)) scheduleTrackRedraw(); } catch (e) {}
        };
      })(ent, key, t.z);
      img.src = X.trackTileUrl(t.z, t.x, t.y);
    } catch (e) { ent.state = 'error'; }
    return ent;
  }

  // v2.20.0: zoom 19 타일이 없을 때(미지원·실패) 하위 줌 타일을 잘라 확대해 그리는 폴백. 상위 타일이 없으면 받아 둔다(다음 그리기에서 사용).
  function trackTileFallbackAt(t) {
    for (var drop = 1; drop <= 4; drop++) {
      var rect = X.trackTileFallbackRect(t.z, t.x, t.y, drop);
      if (!rect || rect.z < X.TRACK_TILE_MIN_ZOOM) break;
      var pkey = rect.z + '/' + rect.x + '/' + rect.y;
      var pent = trackTileCache[pkey];
      if (pent && pent.state === 'ok' && pent.img) return { rect: rect, img: pent.img };
      if (!pent) ensureTrackTile({ z: rect.z, x: rect.x, y: rect.y });
    }
    return null;
  }

  function drawTrackTileLayer(ctx, view) {
    var tiles = X.trackTileGrid(view.zoom, view.cx, view.cy, view.W, view.H);
    var drawn = 0;
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      var key = t.z + '/' + t.x + '/' + t.y;
      var ent = trackTileCache[key];
      if (!ent) ent = ensureTrackTile(t);
      var dx = view.W / 2 + (t.x * X.TRACK_TILE_SIZE - view.cx);
      var dy = view.H / 2 + (t.y * X.TRACK_TILE_SIZE - view.cy);
      if (ent.state === 'ok' && ent.img) {
        try { ctx.drawImage(ent.img, dx, dy, X.TRACK_TILE_SIZE, X.TRACK_TILE_SIZE); drawn++; } catch (e) {}
      } else if (ent.state === 'error') {
        var fb = trackTileFallbackAt(t);
        if (fb) {
          try { ctx.drawImage(fb.img, fb.rect.sx, fb.rect.sy, fb.rect.sw, fb.rect.sh, dx, dy, X.TRACK_TILE_SIZE, X.TRACK_TILE_SIZE); drawn++; } catch (e2) {}
        }
      }
    }
    return drawn;
  }

  function drawTrackLabel(ctx, text, x, y, color) {
    ctx.font = 'bold 18px "Pretendard", "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (typeof ctx.strokeText === 'function') {
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  // v2.20.0: 경로 진행 방향 화살표 — 흰 바탕 + 진한 주황 삼각형
  function drawTrackArrow(ctx, x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (!(len > 0.5)) return;
    var ux = dx / len, uy = dy / len;
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var size = 10;
    ctx.beginPath();
    ctx.moveTo(mx + ux * size, my + uy * size);
    ctx.lineTo(mx - ux * size * 0.6 - uy * size * 0.66, my - uy * size * 0.6 + ux * size * 0.66);
    ctx.lineTo(mx - ux * size * 0.6 + uy * size * 0.66, my - uy * size * 0.6 - ux * size * 0.66);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(mx + ux * (size - 3), my + uy * (size - 3));
    ctx.lineTo(mx - ux * size * 0.4 - uy * size * 0.46, my - uy * size * 0.4 + ux * size * 0.46);
    ctx.lineTo(mx - ux * size * 0.4 + uy * size * 0.46, my - uy * size * 0.4 - ux * size * 0.46);
    ctx.closePath();
    ctx.fillStyle = '#c2410c';
    ctx.fill();
  }

  function drawTrackAttribution(ctx, W, H) {
    var text = X.TRACK_MAP_ATTRIBUTION;   // '© OpenStreetMap contributors'
    var fontPx = 14;
    ctx.font = 'bold ' + fontPx + 'px "Pretendard", "Noto Sans KR", sans-serif';
    var tw = text.length * 8;
    try { if (typeof ctx.measureText === 'function') { var m = ctx.measureText(text); if (m && isFinite(m.width)) tw = m.width; } } catch (e) {}
    var padX = 6, bw = tw + padX * 2, bh = fontPx + 8;
    var bx = W - bw - 6, by = H - bh - 6;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#374151';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, W - 6 - padX, by + bh / 2 + 0.5);
  }

  function updateTrackZoomUI(zoom, hasPts) {
    var auto = (trackZoomOverride === null || trackZoomOverride === undefined);
    if ($('trackZoomLabel')) $('trackZoomLabel').textContent = !hasPts ? '지도' : (auto ? '지도 자동 맞춤' : ('지도 줌 ' + zoom));
    if ($('trackZoomIn')) $('trackZoomIn').disabled = !hasPts || zoom >= X.TRACK_TILE_MAX_ZOOM;
    if ($('trackZoomOut')) $('trackZoomOut').disabled = !hasPts || zoom <= X.TRACK_TILE_MIN_ZOOM;
    if ($('trackZoomFit')) $('trackZoomFit').disabled = !hasPts || (auto && Math.abs(Number(trackPan.x) || 0) < 1 && Math.abs(Number(trackPan.y) || 0) < 1);
  }

  // v2.20.0: 재생/스크럽 정보 — "HH:MM · 누적 거리 · N / 전체"
  function updateTrackPlayInfo(pts, upto) {
    var info = X.trackPlaybackInfo(pts, (upto === undefined || upto === null) ? -1 : upto);
    var el = $('trackPlayInfo');
    if (el) {
      if (!pts.length) el.textContent = '기록된 동선이 없어요';
      else el.textContent = info.timeText + ' · ' + info.distanceText + ' · ' + (info.index + 1) + ' / ' + info.total;
    }
    var sc = $('trackScrub');
    if (sc) {
      sc.max = String(Math.max(0, pts.length - 1));
      sc.value = String(pts.length ? Math.max(0, Math.min(pts.length - 1, info.index)) : 0);
    }
  }

  function drawTrackCanvas(points, upto) {
    var cv = $('trackCanvas');
    if (!cv || typeof cv.getContext !== 'function') return;
    var ctx = null;
    try { ctx = cv.getContext('2d'); } catch (e) { ctx = null; }
    if (!ctx || typeof ctx.beginPath !== 'function') return;   // 테스트 가짜 DOM 등 캔버스 미지원
    var sz = trackCanvasSize();   // v2.24.0: 논리(CSS px) 크기 — 픽셀은 devicePixelRatio 만큼 더 높다
    var W = sz.W, H = sz.H;
    if (typeof ctx.setTransform === 'function') { try { ctx.setTransform(sz.dpr, 0, 0, sz.dpr, 0, 0); } catch (e) {} }
    var pts = Array.isArray(points) ? points : [];
    // 바탕: 밝은 흰색 + 옅은 격자 (지도 타일이 안 받아질 때의 폴백 배경)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#e4e9f2';
    ctx.lineWidth = 1;
    var g;
    for (g = 40; g < W; g += 40) { ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, H); ctx.stroke(); }
    for (g = 40; g < H; g += 40) { ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(W, g); ctx.stroke(); }
    if (!pts.length) {
      trackView = { zoom: 0, cx: 0, cy: 0, W: W, H: H, auto: true };
      updateTrackZoomUI(0, false);
      updateTrackPlayInfo(pts, -1);
      ctx.fillStyle = '#6b7280';
      ctx.font = 'bold 20px "Pretendard", "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('아직 기록된 동선이 없어요', W / 2, H / 2);
      return;
    }
    var view = computeTrackView(pts, W, H);
    trackView = view;
    // 1) 실제 도로 지도 타일 (OpenStreetMap · 받은 타일만 그림 · 실패는 하위 줌 타일 확대 폴백 · 그것도 없으면 조용히 격자 배경)
    drawTrackTileLayer(ctx, view);
    // 2) 경로 좌표 → 화면 픽셀 (Web Mercator)
    var toPx = function (lat, lng) {
      var w = X.trackWorldPx(lat, lng, view.zoom);
      return [W / 2 + (w.x - view.cx), H / 2 + (w.y - view.cy)];
    };
    var last = pts.length - 1;
    if (upto !== undefined && upto !== null && isFinite(upto)) last = Math.max(0, Math.min(last, Math.floor(upto)));
    var xy = [];
    var i, p;
    for (i = 0; i <= last; i++) {
      p = pts[i];
      if (!p) continue;
      xy.push(toPx(p.lat, p.lng));
    }
    // 경로: 흰 테두리(halo) + 진한 주황 선 — 지도 위에서도 한눈에 띄게
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (xy.length > 1) {
      ctx.beginPath();
      ctx.moveTo(xy[0][0], xy[0][1]);
      for (i = 1; i < xy.length; i++) ctx.lineTo(xy[i][0], xy[i][1]);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 5.5;
      ctx.stroke();
      // v2.20.0: 진행 방향 화살표 — 구간을 8등분한 자리마다
      var arrowEvery = Math.max(1, Math.ceil((xy.length - 1) / 8));
      for (i = arrowEvery; i < xy.length; i += arrowEvery) {
        drawTrackArrow(ctx, xy[i - 1][0], xy[i - 1][1], xy[i][0], xy[i][1]);
      }
    }
    var s0 = xy[0], e0 = xy[xy.length - 1];
    var playing = upto !== undefined && upto !== null && upto < pts.length - 1;
    // 출발점(초록) · 현재/도착(빨강)
    ctx.beginPath(); ctx.arc(s0[0], s0[1], 10, 0, Math.PI * 2); ctx.fillStyle = '#059669'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.beginPath(); ctx.arc(e0[0], e0[1], 11, 0, Math.PI * 2); ctx.fillStyle = '#dc2626'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    drawTrackLabel(ctx, '출발', s0[0], s0[1] + (s0[1] > 40 ? -26 : 28), '#047857');
    drawTrackLabel(ctx, playing ? '재생 중' : '현재', e0[0], e0[1] + (e0[1] < H - 40 ? 28 : -26), '#b91c1c');
    // 3) 출처 표기 (OSM 라이선스 · PNG 저장에도 함께 담긴다)
    drawTrackAttribution(ctx, W, H);
    updateTrackZoomUI(view.zoom, true);
    updateTrackPlayInfo(pts, playing ? Math.floor(upto) : undefined);
  }

  /** v2.20.0: 화면의 (anchorX, anchorY) 지점을 고정한 채 newZoom 으로 확대/축소한다. anchor 가 없으면 화면 중심 유지. */
  function applyTrackZoomAt(newZoom, anchorX, anchorY) {
    var cv = $('trackCanvas');
    var sz = trackCanvasSize();
    var W = sz.W, H = sz.H;
    var pts = trackTodayPoints();
    if (!pts.length) return false;
    var curView = (trackView && trackView.zoom) ? trackView : computeTrackView(pts, W, H);
    var oldZ = curView.zoom;
    var next = Math.round(Number(newZoom));
    if (!isFinite(next)) return false;
    next = Math.max(X.TRACK_TILE_MIN_ZOOM, Math.min(X.TRACK_TILE_MAX_ZOOM, next));
    if (next === oldZ) return false;
    var ax = (anchorX === undefined || anchorX === null || !isFinite(anchorX)) ? W / 2 : Number(anchorX);
    var ay = (anchorY === undefined || anchorY === null || !isFinite(anchorY)) ? H / 2 : Number(anchorY);
    // 지금 화면에서 anchor 밑의 세계 좌표(현재 zoom 월드 픽셀) → 새 zoom 월드 픽셀
    var wx = curView.cx + (ax - W / 2);
    var wy = curView.cy + (ay - H / 2);
    var scale = Math.pow(2, next - oldZ);
    var wx2 = wx * scale, wy2 = wy * scale;
    var base = computeTrackRouteCenter(pts, next);
    trackZoomOverride = next;
    trackPan = { x: wx2 - base.cx, y: wy2 - base.cy };
    drawTrackCanvas(pts, state.trackPlayIndex >= 0 ? state.trackPlayIndex : undefined);
    return true;
  }

  function zoomTrackBy(delta) {
    var cv = $('trackCanvas');
    var sz = trackCanvasSize();
    var W = sz.W, H = sz.H;
    var pts = trackTodayPoints();
    if (!pts.length) return;
    var cur = (trackView && trackView.zoom) ? trackView.zoom : X.trackAutoZoom(pts, W, H);
    applyTrackZoomAt(cur + delta, W / 2, H / 2);   // v2.20.0: 줌 버튼도 현재 중심 유지
  }

  /** v2.20.0: 화면 픽셀만큼 지도를 끌어 옮긴다(패닝).
   *  v2.25.7: 손가락(마우스)을 민 방향으로 지도 내용이 따라 움직이게 부호를 뒤집는다 — 표준 지도 앱 감각.
   *  그리기 좌표는 screenX = W/2 + (worldX - cx) 라서, 손가락을 오른쪽(+dx)으로 밀면 cx 가 dx 만큼 줄어야
   *  지도 내용이 +dx 픽셀만큼 오른쪽으로 간다(예전에는 cx + dx 여서 지도가 손가락 반대로 움직였다). */
  function panTrackBy(dx, dy) {
    var pts = trackTodayPoints();
    if (!pts.length) return;
    var cv = $('trackCanvas');
    var sz = trackCanvasSize();
    var W = sz.W, H = sz.H;
    var view = computeTrackView(pts, W, H);
    var world = trackWorldSize(view.zoom);
    var nx = view.cx - (Number(dx) || 0), ny = view.cy - (Number(dy) || 0);   // v2.25.7: 민 방향으로 지도가 따라오게(중심은 반대로)
    nx = Math.max(0, Math.min(world, nx));
    ny = Math.max(0, Math.min(world, ny));
    trackPan = { x: nx - view.baseCx, y: ny - view.baseCy };
    if (trackZoomOverride === null || trackZoomOverride === undefined) trackZoomOverride = view.zoom;   // 손으로 옮기면 그 자리를 유지
    drawTrackCanvas(pts, state.trackPlayIndex >= 0 ? state.trackPlayIndex : undefined);
  }

  function fitTrackZoom() {
    var pts = trackTodayPoints();
    if (!pts.length) return;
    resetTrackView();
    drawTrackCanvas(pts, state.trackPlayIndex >= 0 ? state.trackPlayIndex : undefined);
  }

  function setTrackFullscreen(on) {
    var card = trackSheetCardEl();
    var cv = $('trackCanvas');
    var want = !!on;
    trackFullscreen = want;
    if (card && card.classList) {
      card.classList.toggle('is-track-full', want);
      if (!want) card.classList.remove('is-track-lower-open');   // 나올 때는 재생·통계 접힘으로 되돌림
    }
    var b = $('trackFullBtn');
    if (b) { b.textContent = want ? '⤢ 원래대로' : '⛶ 크게 보기'; b.setAttribute('aria-pressed', want ? 'true' : 'false'); }
    var tg = $('trackLowerToggle');
    if (tg) {
      tg.hidden = !want;
      tg.setAttribute('aria-expanded', 'false');
      tg.textContent = '▾ 재생·통계 펼치기';
    }
    if (want) { trackPan = { x: 0, y: 0 }; } else { resetTrackView(); }
    sizeTrackCanvas(true);   // v2.24.0: 바뀐 레이아웃에서 캔버스 픽셀을 다시 잡는다(전에는 자기 높이를 읽어 제자리걸음)
    var pts = trackTodayPoints();
    if (cv) cv.hidden = pts.length === 0 && !want;   // 크게 보기에선 점 0개여도 안내 그림을 화면 가득 보여 준다
    if ($('trackEmpty')) $('trackEmpty').hidden = pts.length > 0 || want;
    if (pts.length || want) drawTrackCanvas(pts, state.trackPlayIndex >= 0 ? state.trackPlayIndex : undefined);
  }

  function toggleTrackFullscreen() { setTrackFullscreen(!trackFullscreen); }

  /* v2.20.0 🗺️ 동선 지도 제스처 — 핀치 확대/축소 · 한 손가락 드래그 패닝 · 더블 탭 확대 · PC 휠/드래그 */
  function bindTrackGestures() {
    var cv = $('trackCanvas');
    if (!cv || typeof cv.addEventListener !== 'function') return;
    var pointers = {};
    var pointerOrder = [];
    var drag = null;
    var pinch = null;
    var lastTap = { at: 0, x: 0, y: 0 };
    function canvasPoint(ev) {
      var x = Number(ev && (ev.clientX !== undefined ? ev.clientX : ev.x));
      var y = Number(ev && (ev.clientY !== undefined ? ev.clientY : ev.y));
      if (!isFinite(x)) x = 0;
      if (!isFinite(y)) y = 0;
      var rect = null;
      try { if (typeof cv.getBoundingClientRect === 'function') rect = cv.getBoundingClientRect(); } catch (e) { rect = null; }
      var W = (trackView && trackView.W) || TRACK_CANVAS_W;
      var H = (trackView && trackView.H) || TRACK_CANVAS_H;
      if (rect && rect.width > 0 && rect.height > 0) {
        x = (x - rect.left) * (W / rect.width);
        y = (y - rect.top) * (H / rect.height);
      }
      return { x: x, y: y };
    }
    function startPinchFromPointers() {
      if (pointerOrder.length < 2) return;
      var a = pointers[pointerOrder[0]], b = pointers[pointerOrder[1]];
      if (!a || !b) return;
      pinch = {
        dist: Math.max(1, Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2))),
        zoom: (trackView && trackView.zoom) || 0,
        mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2
      };
    }
    cv.addEventListener('pointerdown', function (ev) {
      if (!ev) return;
      var id = (ev.pointerId !== undefined && ev.pointerId !== null) ? ev.pointerId : 1;
      var pt = canvasPoint(ev);
      pointers[id] = { x: pt.x, y: pt.y };
      if (pointerOrder.indexOf(id) < 0) pointerOrder.push(id);
      try { if (typeof cv.setPointerCapture === 'function') cv.setPointerCapture(id); } catch (e) {}
      if (pointerOrder.length === 1) { drag = { id: id, x: pt.x, y: pt.y, moved: false, at: Date.now(), sx: pt.x, sy: pt.y }; pinch = null; }
      else if (pointerOrder.length === 2) { drag = null; startPinchFromPointers(); }
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!ev) return;
      var id = (ev.pointerId !== undefined && ev.pointerId !== null) ? ev.pointerId : 1;
      if (!pointers[id]) return;
      var pt = canvasPoint(ev);
      pointers[id] = { x: pt.x, y: pt.y };
      if (pointerOrder.length >= 2 && pinch) {
        var a = pointers[pointerOrder[0]], b = pointers[pointerOrder[1]];
        if (!a || !b) return;
        var dist = Math.max(1, Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2)));
        var ratio = dist / pinch.dist;
        if (!isFinite(ratio) || ratio <= 0) return;
        var steps = Math.round(Math.log(ratio) / Math.LN2);
        var midX = (a.x + b.x) / 2, midY = (a.y + b.y) / 2;
        if (steps !== 0) {
          var baseZ = pinch.zoom || (trackView && trackView.zoom) || X.TRACK_TILE_MIN_ZOOM;
          var target = Math.max(X.TRACK_TILE_MIN_ZOOM, Math.min(X.TRACK_TILE_MAX_ZOOM, Math.round(baseZ + steps)));
          var curZ = (trackView && trackView.zoom) || baseZ;
          if (target !== curZ) applyTrackZoomAt(target, midX, midY);
          pinch.dist = dist; pinch.mx = midX; pinch.my = midY; pinch.zoom = (trackView && trackView.zoom) || target;
        } else if (Math.abs(midX - pinch.mx) > 1 || Math.abs(midY - pinch.my) > 1) {
          panTrackBy(midX - pinch.mx, midY - pinch.my);   // 두 손가락 중점 이동 = 패닝
          pinch.mx = midX; pinch.my = midY;
        }
        try { if (ev.preventDefault) ev.preventDefault(); } catch (e) {}
        return;
      }
      if (drag && drag.id === id) {
        var dx = pt.x - drag.x, dy = pt.y - drag.y;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) drag.moved = true;
        if (drag.moved) {
          panTrackBy(dx, dy);
          drag.x = pt.x; drag.y = pt.y;
        }
        try { if (ev.preventDefault) ev.preventDefault(); } catch (e) {}
      }
    });
    function endPointer(ev, cancelled) {
      if (!ev) return;
      var id = (ev.pointerId !== undefined && ev.pointerId !== null) ? ev.pointerId : 1;
      var was = pointers[id];
      delete pointers[id];
      var k = pointerOrder.indexOf(id);
      if (k >= 0) pointerOrder.splice(k, 1);
      try { if (typeof cv.releasePointerCapture === 'function') cv.releasePointerCapture(id); } catch (e) {}
      if (pointerOrder.length === 1 && pinch) {
        // 핀치에서 한 손가락을 떼면 남은 손가락으로 이어서 패닝
        var rem = pointers[pointerOrder[0]];
        drag = rem ? { id: pointerOrder[0], x: rem.x, y: rem.y, moved: true } : null;
        pinch = null;
        return;
      }
      if (pointerOrder.length >= 2) { startPinchFromPointers(); return; }
      if (drag && drag.id === id) {
        var wasTap = !cancelled && !drag.moved && (Date.now() - drag.at) < 400;
        drag = null;
        if (wasTap && was) {
          var now = Date.now();
          if (now - lastTap.at <= TRACK_DOUBLE_TAP_MS && Math.sqrt(Math.pow(was.x - lastTap.x, 2) + Math.pow(was.y - lastTap.y, 2)) <= TRACK_DOUBLE_TAP_DIST) {
            // 더블 탭 → 그 지점 기준 한 단계 확대
            var cur = (trackView && trackView.zoom) || 0;
            if (cur > 0) applyTrackZoomAt(cur + 1, was.x, was.y);
            lastTap = { at: 0, x: 0, y: 0 };
          } else {
            lastTap = { at: now, x: was.x, y: was.y };
          }
        }
      }
    }
    cv.addEventListener('pointerup', function (ev) { endPointer(ev, false); });
    cv.addEventListener('pointercancel', function (ev) { endPointer(ev, true); });
    cv.addEventListener('wheel', function (ev) {
      if (!ev) return;
      try { if (ev.preventDefault) ev.preventDefault(); } catch (e) {}
      var dy = Number(ev.deltaY) || 0;
      if (dy === 0) return;
      var pt = canvasPoint(ev);
      var cur = (trackView && trackView.zoom) || 0;
      if (cur > 0) applyTrackZoomAt(cur + (dy < 0 ? 1 : -1), pt.x, pt.y);
    }, { passive: false });
  }

  function setTrackSpeed(speed) {
    var s = Number(speed);
    if (X.TRACK_PLAY_SPEEDS.indexOf(s) < 0) s = 1;
    trackPlaySpeed = s;
    var btns = document.querySelectorAll('#trackSpeedSeg .seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = Number(btns[i].getAttribute('data-speed')) === s;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function onTrackScrubInput() {
    var sc = $('trackScrub');
    if (!sc) return;
    var pts = trackTodayPoints();
    if (pts.length < 2) return;
    var idx = Math.max(0, Math.min(pts.length - 1, Math.floor(Number(sc.value) || 0)));
    if (state.trackPlaying) stopTrackPlayback();
    state.trackPlayIndex = idx;
    var btn = $('trackPlayBtn');
    if (btn) btn.textContent = (idx >= pts.length - 1) ? '▶ 다시 재생' : '▶ 재생';
    drawTrackCanvas(pts, idx);
  }

  function stopTrackPlayback() {
    if (state.trackPlayTimer) { clearInterval(state.trackPlayTimer); state.trackPlayTimer = null; }
    state.trackPlaying = false;
    var btn = $('trackPlayBtn');
    if (btn) btn.textContent = '▶ 재생';
  }

  function playTrack() {
    var pts = trackTodayPoints();
    if (pts.length < 2) {
      var hint = $('trackPlayHint');
      if (hint) { hint.hidden = false; hint.textContent = TRACK_PLAY_HINT_TEXT; }
      toast(TRACK_PLAY_HINT_TEXT);
      return;
    }
    if (state.trackPlaying) {
      stopTrackPlayback();
      state.trackPlayIndex = -1;
      drawTrackCanvas(pts, undefined);
      return;
    }
    stopTrackPlayback();
    state.trackPlaying = true;
    if (!(state.trackPlayIndex >= 0 && state.trackPlayIndex < pts.length - 1)) state.trackPlayIndex = 0;
    var btn = $('trackPlayBtn');
    if (btn) btn.textContent = '⏸ 멈춤';
    drawTrackCanvas(pts, state.trackPlayIndex);
    state.trackPlayTimer = setInterval(function () {
      var baseStep = Math.max(1, Math.ceil(pts.length / 90));
      var step = baseStep * Math.max(1, trackPlaySpeed);   // v2.20.0: 배속 1x·2x·5x
      state.trackPlayIndex = Math.min(pts.length - 1, state.trackPlayIndex + step);
      drawTrackCanvas(pts, state.trackPlayIndex);
      if (state.trackPlayIndex >= pts.length - 1) {
        if (state.trackPlayTimer) { clearInterval(state.trackPlayTimer); state.trackPlayTimer = null; }
        state.trackPlaying = false;
        if (btn) btn.textContent = '▶ 다시 재생';
        updateTrackPlayInfo(pts, pts.length - 1);
      }
    }, 70);
  }

  /* ── v2.20.0 🛰️ APK 백그라운드 동선(rider_monitor_prefs track_points_json) 합치기 ──
   *  v2.25.4: 먼저 꺼내기만 하고(clear:false) → localStorage 저장(saveTracks)이 성공(true)한 뒤에만 ackTrackPoints 로 비운다.
   *           저장 전에 서비스 쪽에서 지워 버려 몇 km 를 달려도 0m 로 남던 동선 유실을 막는다. */
  function drainNativeTrackPoints() {
    var p = riderNativePlugin();
    if (!p || typeof p.drainTrackPoints !== 'function') return Promise.resolve(0);
    if (trackNativeDrainBusy) return Promise.resolve(0);
    trackNativeDrainBusy = true;
    return riderNativeCall('drainTrackPoints', { clear: false }).then(function (res) {
      trackNativeDrainBusy = false;
      var arr = (res && (res.points || res.coordinates || res.trackPoints)) || [];
      if (!Array.isArray(arr) || !arr.length) return 0;
      var incoming = [];
      var maxT = 0;
      for (var i = 0; i < arr.length; i++) {
        var q = arr[i];
        if (!q) continue;
        var pt = null;
        if (Array.isArray(q) || (typeof q === 'object' && q.length >= 3 && q[0] !== undefined && q[1] !== undefined)) {
          pt = { lat: Number(q[0]), lng: Number(q[1]), t: Number(q[2]) };
        } else {
          pt = { lat: Number(q.lat !== undefined ? q.lat : q.latitude), lng: Number(q.lng !== undefined ? q.lng : q.longitude), t: Number(q.t !== undefined ? q.t : q.at) };
        }
        if (!isFinite(pt.lat) || !isFinite(pt.lng) || !isFinite(pt.t) || pt.t <= 0) continue;
        incoming.push(pt);
        if (pt.t > maxT) maxT = pt.t;
      }
      if (!incoming.length) return 0;
      var today = X.todayStr();
      var existing = X.trackPointsFor(state.tracks, today);
      var maxPts = Math.max(X.TRACK_MAX_POINTS_PER_DAY, X.TRACK_BG_MAX_POINTS_PER_DAY || 1500);
      var merged = X.mergeTrackPoints(existing, incoming, { maxPoints: maxPts });
      if (!state.tracks) state.tracks = X.emptyTracks();
      if (!state.tracks.days) state.tracks.days = {};
      if (merged.points.length) state.tracks.days[today] = { points: merged.points };
      trackNativeDrainCount = merged.added;
      var saved = false;
      try { saved = saveTracks(); } catch (eSave) { saved = false; }
      if (saved) {
        try { riderNativeCall('ackTrackPoints', { maxT: maxT }).catch(function () {}); } catch (eAck) {}
      }
      if (merged.added > 0) refreshTrackViews();
      return merged.added;
    }, function () { trackNativeDrainBusy = false; return 0; });
  }

  function saveTrackImage() {
    var cv = $('trackCanvas');
    var pts = trackTodayPoints();
    if (!cv || !pts.length) { toast('저장할 동선이 아직 없어요'); return; }
    if (typeof cv.toDataURL !== 'function') { toast('이 브라우저에서는 이미지 저장을 할 수 없어요'); return; }
    try {
      drawTrackCanvas(pts, undefined);
      var url = cv.toDataURL('image/png');
      if (!url) throw new Error('empty');
      var a = document.createElement('a');
      a.href = url;
      a.download = '라이더보이스_동선_' + X.todayStr() + '.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast('📸 동선을 이미지로 저장했어요');
    } catch (e) {
      // v2.17.17: 지도 타일을 포함한 캔버스가 보안 오류(SecurityError)로 막히면 안전하게 안내
      toast(e && e.name === 'SecurityError' ? '지도 배경 때문에 이미지를 저장할 수 없어요' : '이미지 저장에 실패했어요');
    }
  }

  function clearTodayTrack() {
    var today = X.todayStr();
    if (window.confirm && !window.confirm('오늘 동선을 지울까요? 되돌릴 수 없어요.')) return;
    state.tracks = X.clearTrackDay(state.tracks, today);
    saveTracks();
    stopTrackPlayback();
    state.trackPlayIndex = -1;
    resetTrackView();
    renderTrackModal();
    renderHomeDeliveryTrackBtn();
    toast('오늘 동선을 지웠어요');
  }

  function renderHomeDeliveryTrackBtn() {
    var btn = $('homeDeliveryTrackBtn');
    if (!btn) return;
    var st = X.trackStats(trackTodayPoints());
    btn.textContent = st.count ? ('🗺️ 동선 보기 · ' + formatTrackDistance(st.distanceM)) : '🗺️ 동선 보기';
  }

  function renderTrackModal() {
    if (!$('trackSheet')) return;
    var today = X.todayStr();
    var pts = trackTodayPoints();
    var st = X.trackStats(pts);
    var summary = X.deliverySummary(state.deliveries, today);
    if ($('trackDateLabel')) $('trackDateLabel').textContent = X.formatKoreanDate(today) + ' · 기록 지점 ' + st.count + '개';
    if ($('trackDistance')) $('trackDistance').textContent = formatTrackDistance(st.distanceM);
    if ($('trackDuration')) $('trackDuration').textContent = X.formatTrackDuration(st.durationMs);
    if ($('trackDeliveries')) $('trackDeliveries').textContent = summary.count + '건';
    if ($('trackEmpty')) $('trackEmpty').hidden = pts.length > 0 || trackFullscreen;
    if ($('trackCanvas')) $('trackCanvas').hidden = pts.length === 0 && !trackFullscreen;
    sizeTrackCanvas(false);   // v2.24.0: 열려 있는 시트의 실제 폭으로 캔버스 픽셀(× devicePixelRatio)을 맞춘다
    if ($('trackPlayBtn')) $('trackPlayBtn').disabled = pts.length < 2;
    if ($('trackSaveImgBtn')) $('trackSaveImgBtn').disabled = pts.length === 0;
    if ($('trackClearBtn')) $('trackClearBtn').disabled = pts.length === 0;
    if ($('trackPlayHint')) {
      $('trackPlayHint').hidden = pts.length >= 2;
      $('trackPlayHint').textContent = (pts.length >= 2) ? '' : TRACK_PLAY_HINT_TEXT;
    }
    if ($('trackScrub')) {
      $('trackScrub').disabled = pts.length < 2;
      $('trackScrub').max = String(Math.max(0, pts.length - 1));
    }
    if ($('trackSpeedSeg')) {
      var sbtns = document.querySelectorAll('#trackSpeedSeg .seg-btn');
      for (var si = 0; si < sbtns.length; si++) sbtns[si].disabled = pts.length < 2;
    }
    updateTrackRecordingUI();
    drawTrackCanvas(pts, state.trackPlayIndex >= 0 ? state.trackPlayIndex : undefined);
  }

  function refreshTrackViews() {
    if ($('trackSheet') && !$('trackSheet').hidden) renderTrackModal();
    renderHomeDeliveryTrackBtn();
  }

  function openTrackSheet() {
    var sh = $('trackSheet');
    if (!sh) return;
    stopTrackPlayback();
    state.trackPlayIndex = -1;
    resetTrackView();           // v2.20.0: 열 때마다 자동 맞춤으로 시작(trackPan 도 중앙 리셋)
    clearFailedTrackTiles();    // 오프라인일 때 실패했던 타일은 다시 시도
    sh.hidden = false;
    renderTrackModal();
    if (riderNativePlugin()) {
      try { drainNativeTrackPoints(); } catch (e) {}
      try { refreshNativeMonitorStatus(); } catch (eR) {}   // v2.25.4: 열 때마다 실제 감시 생존·최근 GPS 수신 시각을 다시 받아 상태 한 줄을 갱신
    }
  }

  function closeTrackSheet() {
    var sh = $('trackSheet');
    if (!sh) return;
    stopTrackPlayback();
    state.trackPlayIndex = -1;
    if (trackFullscreen) setTrackFullscreen(false);
    sh.hidden = true;
  }

  function bindEvents() {
    // 하단 탭
    var tabBtns = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener('click', function () { switchTab(this.getAttribute('data-tab')); });
    }

    // 홈 메뉴
    $('homeQuickVoiceBtn').addEventListener('click', function () { switchTab('voice'); });
    if ($('homeQuickSpeakBtn')) {
      $('homeQuickSpeakBtn').addEventListener('click', function () {
        switchTab('community');
        setTimeout(function () {
          var cb = $('communityVoiceBtn');
          if (cb) { cb.focus(); cb.click(); }
        }, 120);
      });
    }
    if ($('autoMapCancelBtn')) {
      $('autoMapCancelBtn').addEventListener('click', function () {
        cancelAutoMapCountdown();
        toast('자동 길 안내를 취소했어요');
      });
    }
    if ($('autoMapNowBtn')) {
      $('autoMapNowBtn').addEventListener('click', function () {
        var target = _autoMapTarget;
        cancelAutoMapCountdown();
        openAutoMapTarget(target || (state.currentMapQuery ? X.mapLinks(state.currentMapQuery) : null));
      });
    }
    var homeMapIds = ['homeMapNaver', 'homeMapKakao', 'homeMapTmap'];
    homeMapIds.forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('click', function () {
        cancelAutoMapCountdown();
        var q = (state.currentMapQuery || '').trim();
        var isTmap = id === 'homeMapTmap';
        if (q) {
          var links = X.mapLinks(q);
          if (id === 'homeMapNaver') el.href = links.naver;
          else if (id === 'homeMapKakao') el.href = links.kakao;
          else el.href = links.tmapApp || links.tmap;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(q).then(function () {}, function () {});
          }
          if (isTmap) toast('티맵을 열어요 (주소 복사됨)');
        } else if (isTmap) {
          var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
          if (/android/i.test(ua)) {
            el.href = 'intent://#Intent;scheme=tmap;package=com.skt.tmap.ku;S.browser_fallback_url=https%3A%2F%2Fwww.tmap.co.kr%2F;end';
          } else if (/iphone|ipad|ipod/i.test(ua)) {
            el.href = 'tmap://';
          }
        }
      });
    });
    $('voiceHomeBtn').addEventListener('click', function () { switchTab('home'); });
    if ($('homeLatestPost')) {
      $('homeLatestPost').addEventListener('click', function () { switchTab('community'); });
    }
    // 오늘의 배달 카드
    if ($('homeDeliveryVoiceBtn')) $('homeDeliveryVoiceBtn').addEventListener('click', startDeliveryVoice);
    if ($('homeDeliveryQuickBtn')) {
      $('homeDeliveryQuickBtn').addEventListener('click', function () {
        var form = $('homeDeliveryQuickForm');
        if (!form) return;
        if (form.hidden) openDeliveryQuickForm(true);
        else closeDeliveryQuickForm();
      });
    }
    if ($('homeDeliveryPlatformSeg')) {
      $('homeDeliveryPlatformSeg').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.classList || !t.classList.contains('seg-btn'))) t = t.parentNode;
        if (!t || t === this) return;
        setDeliveryQuickPlatform(t.getAttribute('data-platform'));
      });
    }
    if ($('homeDeliveryQuickForm')) $('homeDeliveryQuickForm').addEventListener('submit', submitDeliveryQuickForm);
    if ($('homeDeliveryRecordsBtn')) $('homeDeliveryRecordsBtn').addEventListener('click', function () { goHomeTile('memo', 'earn'); });
    // 🗺️ 오늘의 동선 보기 (v2.16.0)
    if ($('homeDeliveryTrackBtn')) $('homeDeliveryTrackBtn').addEventListener('click', openTrackSheet);
    if ($('trackCloseBtn')) $('trackCloseBtn').addEventListener('click', closeTrackSheet);
    if ($('trackSheet')) $('trackSheet').addEventListener('click', function (ev) { if (ev.target === this) closeTrackSheet(); });
    if ($('trackPlayBtn')) $('trackPlayBtn').addEventListener('click', playTrack);
    if ($('trackSaveImgBtn')) $('trackSaveImgBtn').addEventListener('click', saveTrackImage);
    if ($('trackRecordBtn')) $('trackRecordBtn').addEventListener('click', toggleTrackRecording);
    if ($('trackClearBtn')) $('trackClearBtn').addEventListener('click', clearTodayTrack);
    // v2.17.17 🗺️ 실제 도로 지도 확대(+)/축소(−)/맞춤 · v2.20.0 최대 줌 19 · 제스처/크게 보기/배속/스크럽
    if ($('trackZoomIn')) $('trackZoomIn').addEventListener('click', function () { zoomTrackBy(1); });
    if ($('trackZoomOut')) $('trackZoomOut').addEventListener('click', function () { zoomTrackBy(-1); });
    if ($('trackZoomFit')) $('trackZoomFit').addEventListener('click', fitTrackZoom);
    if ($('trackFullBtn')) $('trackFullBtn').addEventListener('click', toggleTrackFullscreen);
    if ($('trackLowerToggle')) $('trackLowerToggle').addEventListener('click', toggleTrackLower);
    // v2.24.0: 화면 회전·창 크기 변경 → 지도 캔버스 크기 다시 잡고 타일·경로 다시 그리기
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', onTrackViewportResize);
      window.addEventListener('orientationchange', onTrackViewportResize);
    }
    if ($('trackSpeedSeg')) $('trackSpeedSeg').addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== this && (!t.classList || !t.classList.contains('seg-btn'))) t = t.parentNode;
      if (!t || t === this) return;
      setTrackSpeed(Number(t.getAttribute('data-speed')) || 1);
    });
    if ($('trackScrub')) $('trackScrub').addEventListener('input', onTrackScrubInput);
    if ($('trackScrub')) $('trackScrub').addEventListener('change', onTrackScrubInput);
    bindTrackGestures();
    if ($('errandConsentView')) $('errandConsentView').addEventListener('click', function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); openPrivacyPage('errand'); });
    if ($('homeDeliveryUndoBtn')) $('homeDeliveryUndoBtn').addEventListener('click', undoLastDelivery);
    if ($('earnDeliveryFillBtn')) $('earnDeliveryFillBtn').addEventListener('click', fillEarnFormFromDeliveries);
    // 📞 전화 걸기 (v2.9.0)
    if ($('callMicBtn')) $('callMicBtn').addEventListener('click', startCallVoice);
    if ($('callForm')) {
      $('callForm').addEventListener('submit', function (ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        processCallRequest($('callInput').value, { auto: false });
        try { $('callInput').blur(); } catch (e) {}
      });
    }
    if ($('homeCallBookBtn')) $('homeCallBookBtn').addEventListener('click', goPhoneBook);
    // 🤖 AI 전화 하기 (v2.17.0) — 홈 전화 걸기 카드 안 버튼 (v2.17.2: 오토바이 그림 우측 하단 hero 버튼 제거)
    if ($('aiCallBtn')) $('aiCallBtn').addEventListener('click', requestAiCall);
    // 📷 후면 단속카메라 알림 (v2.10.0)
    if ($('rearToggleBtn')) $('rearToggleBtn').addEventListener('click', toggleRearAlert);
    if ($('rearRadiusSeg')) {
      $('rearRadiusSeg').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.getAttribute || !t.getAttribute('data-radius'))) t = t.parentNode;
        if (!t || t === this) return;
        setRearRadius(t.getAttribute('data-radius'));
      });
    }
    // v2.17.18: 직접 추가 버튼(#rearAddBtn) 제거 — 🔔 알림 소리 시험만 남김
    // v2.17.19: 🔔 알림 소리 시험 버튼(#rearTestBtn) 제거 — 클릭 리스너 없음 (공용 알림 함수 testRearAlertSound·fireRearAlert·announceRearAlert 는 유지)
    if ($('rearAlertClose')) $('rearAlertClose').addEventListener('click', hideRearAlert);
    // v2.17.29: 📋 최근 알림 기록 — 복사 · 지우기
    if ($('rearLogCopyBtn')) $('rearLogCopyBtn').addEventListener('click', copyRearAlertLog);
    if ($('rearLogClearBtn')) $('rearLogClearBtn').addEventListener('click', clearRearAlertLog);
    if ($('callConfirmClose')) $('callConfirmClose').addEventListener('click', hideCallConfirm);
    if ($('callConfirmCard')) $('callConfirmCard').addEventListener('click', function (ev) { if (ev.target === this) hideCallConfirm(); });
    if ($('callConfirmLink')) $('callConfirmLink').addEventListener('click', function () { state.lastCallHref = this.getAttribute('href') || ''; });
    // 📞 전화번호부 · 🛵 정비 일지 (메모 탭 안)
    if ($('phoneForm')) $('phoneForm').addEventListener('submit', submitPhoneForm);
    if ($('phoneCancelBtn')) $('phoneCancelBtn').addEventListener('click', cancelPhoneEdit);
    if ($('maintOdoSaveBtn')) $('maintOdoSaveBtn').addEventListener('click', saveMaintOdometer);
    if ($('maintVoiceBtn')) $('maintVoiceBtn').addEventListener('click', startMaintVoice);
    if ($('maintForm')) $('maintForm').addEventListener('submit', submitMaintForm);
    if ($('maintCancelBtn')) $('maintCancelBtn').addEventListener('click', cancelMaintEdit);
    if ($('maintIntervalsSaveBtn')) $('maintIntervalsSaveBtn').addEventListener('click', saveMaintIntervals);
    // 정산 사진 OCR (홈 카드 · 정산 탭 공용 파일 입력)
    if ($('homeDeliveryOcrBtn')) $('homeDeliveryOcrBtn').addEventListener('click', function () { if ($('ocrFileInput')) $('ocrFileInput').click(); });
    if ($('earnDeliveryOcrBtn')) $('earnDeliveryOcrBtn').addEventListener('click', function () { if ($('ocrFileInput')) $('ocrFileInput').click(); });
    if ($('ocrFileInput')) {
      $('ocrFileInput').addEventListener('change', function (ev) {
        var f = ev.target.files && ev.target.files[0];
        if (f) handleOcrImageFile(f);
        try { ev.target.value = ''; } catch (e) {}
      });
    }
    if ($('ocrPlatformSeg')) {
      $('ocrPlatformSeg').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.classList || !t.classList.contains('seg-btn'))) t = t.parentNode;
        if (!t || t === this) return;
        setOcrPlatform(t.getAttribute('data-platform'));
      });
    }
    if ($('ocrAmount')) $('ocrAmount').addEventListener('input', updateOcrAvgPreview);
    if ($('ocrCount')) $('ocrCount').addEventListener('input', updateOcrAvgPreview);
    if ($('ocrSaveBtn')) $('ocrSaveBtn').addEventListener('click', submitOcrConfirm);
    if ($('ocrCancelBtn')) $('ocrCancelBtn').addEventListener('click', function () { closeOcrConfirm(); });
    if ($('ocrConfirmCard')) $('ocrConfirmCard').addEventListener('click', function (ev) { if (ev.target === this) closeOcrConfirm(); });
    $('homeMenu').addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== this && (!t.classList || !t.classList.contains('home-tile'))) t = t.parentNode;
      if (!t || t === this) return;
      var goto = t.getAttribute('data-goto');
      if (goto === 'safetyreport' || t.tagName === 'A') return; // 외부 공식 사이트 링크는 새 탭으로 그대로 연다
      goHomeTile(goto, t.getAttribute('data-memosub'));
    });

    // 사진 (메모 · 채팅방 · 사진첩)
    $('memoPhotoBtn').addEventListener('click', function () { $('memoPhotoInput').click(); });
    $('memoPhotoInput').addEventListener('change', function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (f) handleMemoPhotoFile(f);
      try { ev.target.value = ''; } catch (e) {}
    });
    $('memoPhotoRemoveBtn').addEventListener('click', removeMemoPhotoDraft);
    $('communityPhotoBtn').addEventListener('click', function () { if (!cloudConfigured()) $('communityPhotoInput').click(); });
    $('communityPhotoInput').addEventListener('change', function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (f) handleCommunityPhotoFile(f);
      try { ev.target.value = ''; } catch (e) {}
    });
    $('communityPhotoRemoveBtn').addEventListener('click', removeCommunityPhotoDraft);
    $('photoAlbumAddBtn').addEventListener('click', function () { $('photoAlbumInput').click(); });
    $('photoAlbumInput').addEventListener('change', function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (f) handleAlbumPhotoFile(f);
      try { ev.target.value = ''; } catch (e) {}
    });
    $('answerPhotoBtn').addEventListener('click', function () {
      var a = state.currentAnswer;
      if (a && a.kind === 'memo' && a.memo) openPhotoModal(photoSrcForMemo(a.memo), (a.memo.building || '메모') + ' 사진');
    });
    $('photoDialogClose').addEventListener('click', closePhotoModal);
    $('photoDialog').addEventListener('click', function (ev) { if (ev.target === this) closePhotoModal(); });

    // 음성 화면
    $('micBtn').addEventListener('click', startListening);
    $('textForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = String($('textInput').value || '').trim();
      if (!v) { toast('말하거나 입력해 주세요'); return; }
      handleQuery(v);
      try { $('textInput').blur(); } catch (e) {}
    });
    $('chips').addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== this && (!t.classList || !t.classList.contains('chip'))) t = t.parentNode;
      if (!t || t === this) return;
      var q = t.getAttribute('data-query');
      if (!q) return;
      $('textInput').value = q;
      handleQuery(q);
    });
    $('flipBtn').addEventListener('click', flipAnswer);
    $('copyBtn').addEventListener('click', function () { copyToClipboard(copyText(state.currentAnswer)); });
    $('replayBtn').addEventListener('click', function () {
      if (!state.currentAnswer) return;
      // v2.17.11: 다시 듣기는 자동 이동을 새로 예약하지 않는다(이미 카운트다운·취소된 뒤에는 speak 만).
      //           안내 음성을 아직 기다리는 중이면 다시 읽은 음성이 끝났을 때 그 카운트다운이 시작되게만 한다.
      if (_autoMapWaiting) speakAnswerForAutoMap(state.currentAnswer, { force: true });
      else speak(state.currentAnswer.speech, { force: true });
    });
    $('mapTmap').addEventListener('click', function (ev) {
      if (!state.currentMapQuery) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(state.currentMapQuery).then(function () {}, function () {});
      }
      var links = Extras.mapLinks(state.currentMapQuery);
      var ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
      if (/Android/i.test(ua) && links && links.tmapApp) {
        if (ev && ev.preventDefault) ev.preventDefault();
        toast('티맵을 열고 있어요. (주소도 복사했어요)');
        window.location.href = links.tmapApp;
      } else if (/iPhone|iPad|iPod/i.test(ua) && links && links.tmap) {
        if (ev && ev.preventDefault) ev.preventDefault();
        toast('티맵을 열고 있어요. (주소도 복사했어요)');
        window.location.href = links.tmap;
      } else {
        if (ev && ev.preventDefault) ev.preventDefault();
        toast('주소를 복사했어요! PC에선 티맵 앱이 열리지 않아 휴대폰에서 눌러 주세요.');
      }
    });

    // 메모
    $('addMemoBtn').addEventListener('click', function () { openMemoDialog(null); });
    $('memoSearch').addEventListener('input', renderMemos);
    $('memoFilters').addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== this && (!t.classList || !t.classList.contains('chip'))) t = t.parentNode;
      if (!t || t === this) return;
      state.memoFilter = t.getAttribute('data-memofilter') || 'all';
      var chips = this.querySelectorAll('.chip');
      for (var k = 0; k < chips.length; k++) chips[k].classList.toggle('is-active', chips[k] === t);
      renderMemos();
    });
    $('memoTag').addEventListener('input', updateTagChipStates);
    $('memoForm').addEventListener('submit', saveMemoForm);
    $('memoCancelBtn').addEventListener('click', closeMemoDialog);
    $('memoDialog').addEventListener('click', function (ev) { if (ev.target === this) closeMemoDialog(); });

    // 메모 · 기록 · 정산 하위 토글
    $('memoSubSeg').addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== this && (!t.classList || !t.classList.contains('seg-btn'))) t = t.parentNode;
      if (!t || t === this) return;
      setMemoSub(t.getAttribute('data-memosub'));
    });

    // 동네 정보방
    $('communityCats').addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== this && (!t.classList || !t.classList.contains('chip'))) t = t.parentNode;
      if (!t || t === this) return;
      var cat = t.getAttribute('data-cat');
      if (COMMUNITY_CATEGORIES.indexOf(cat) < 0) return;
      state.communityCat = cat;
      // v2.13.0: 긴급 단속 알림은 '단속 주의' 카테고리 전용 — 다른 카테고리를 고르면 긴급 토글은 꺼진다
      if (state.communityUrgent && cat !== '단속 주의') {
        state.communityUrgent = false;
        updateCommunityUrgentUI();
      }
      var chips = this.querySelectorAll('.chip');
      for (var k = 0; k < chips.length; k++) chips[k].classList.toggle('is-active', chips[k] === t);
    });
    // v2.13.0 🚨 긴급 단속 알림 토글 · 🚨 버튼(말로 바로 올리기) · 시트 버튼들
    if ($('communityUrgentToggle')) {
      $('communityUrgentToggle').addEventListener('click', function () {
        setCommunityUrgent(!state.communityUrgent);
        if (state.communityUrgent) toast('긴급 단속 알림을 켰어요 — 다른 기사님들께 큰 소리로 알려드려요');
      });
    }
    if ($('urgentQuickBtn')) {
      $('urgentQuickBtn').addEventListener('click', onUrgentQuickBtnClick);
      // v2.17.8: 캡처 단계(passive) 리스너 — 아이콘·라벨 같은 자식 요소를 누른 순간에도 바로 잡는다
      $('urgentQuickBtn').addEventListener('pointerdown', onUrgentQuickPointerDown, { capture: true, passive: true });
      $('urgentQuickBtn').addEventListener('pointercancel', onUrgentBtnPointerCancel, { capture: true, passive: false });
    }
    if ($('urgentQuickConfirm')) $('urgentQuickConfirm').addEventListener('click', urgentQuickConfirmClick);
    if ($('urgentQuickRetry')) $('urgentQuickRetry').addEventListener('click', onUrgentQuickRetryClick);
    if ($('urgentQuickCancel')) $('urgentQuickCancel').addEventListener('click', closeUrgentSheet);
    // v2.17.26: 직접 입력 칸(#urgentQuickInput)·이대로(#urgentQuickApplyBtn) 제거 — 그 자리에 동그란 🎤 말하기 버튼
    if ($('urgentQuickSpeakBtn')) $('urgentQuickSpeakBtn').addEventListener('click', onUrgentQuickSpeakBtnClick);
    if ($('urgentQuickDone')) $('urgentQuickDone').addEventListener('click', onUrgentQuickDoneClick);   // v2.25.5: 듣는 중 초록 [✅ 다 말했어요] 즉시 확정
    if ($('urgentSheet')) {
      $('urgentSheet').addEventListener('click', function (ev) {
        if (ev.target !== this) return;
        // v2.16.4: pointerdown 으로 시트를 연 그 탭의 뒤따르는 click 이 백드롭을 누른 것으로 처리되어 곧바로 닫히지 않게
        if (Date.now() - urgent.lastOpenAt < 500) return;
        closeUrgentSheet();
      });
    }
    // v2.17.14 🚨 긴급 버튼 사용 설명서 — 긴급 시트 `❓ 사용 방법` · 설정 `📖 긴급 버튼 사용 설명서` · 닫기(×·닫기·바깥 터치) · 🔊 들어 보기
    if ($('urgentQuickGuideBtn')) $('urgentQuickGuideBtn').addEventListener('click', function () { openUrgentGuide(); });
    if ($('urgentGuideOpenBtn')) $('urgentGuideOpenBtn').addEventListener('click', function () { openUrgentGuide(); });
    if ($('urgentGuideClose')) $('urgentGuideClose').addEventListener('click', closeUrgentGuide);
    if ($('urgentGuideDone')) $('urgentGuideDone').addEventListener('click', closeUrgentGuide);
    if ($('urgentGuideSpeak')) $('urgentGuideSpeak').addEventListener('click', speakUrgentGuide);
    if ($('urgentGuideSheet')) {
      $('urgentGuideSheet').addEventListener('click', function (ev) {
        if (ev.target !== this) return;
        closeUrgentGuide();
      });
    }
    if ($('toggleUrgentSound')) {
      $('toggleUrgentSound').addEventListener('click', function () {
        state.settings.urgentSound = !urgentSoundEnabled();
        saveSettings();
        updateUrgentSoundUI();
        toast(urgentSoundEnabled() ? '긴급 단속 알림 소리를 켰어요' : '긴급 단속 알림 소리를 껐어요 (빨간 긴급 바만 보여요)');
      });
    }
    if ($('urgentTestBtn')) $('urgentTestBtn').addEventListener('click', testUrgentSound);
    // v2.16.5 🔔 알림함 — 헤더 🔔 · 채팅방 🔔 · 닫기 · 필터(전체/긴급/공지) · 전체 비우기
    // v2.19.0 🙋 동네 심부름 — 홈 큰 카드 · 시트 · 서브탭 · 요청 올리기 폼 · 목록 위임 클릭
    if ($('homeErrandBtn')) $('homeErrandBtn').addEventListener('click', function () { openErrandSheet('list'); });
    if ($('errandCloseBtn')) $('errandCloseBtn').addEventListener('click', closeErrandSheet);
    if ($('errandSheet')) $('errandSheet').addEventListener('click', function (ev) { if (ev.target === this) closeErrandSheet(); });
    if ($('errandTabList')) $('errandTabList').addEventListener('click', function () { state.errandDetailId = ''; state.errandAcceptConfirmId = ''; setErrandSub('list'); loadErrands({ silent: true }); });
    if ($('errandTabPost')) $('errandTabPost').addEventListener('click', function () { state.errandDetailId = ''; state.errandAcceptConfirmId = ''; setErrandSub('post'); });
    // v2.25.8: 상세 화면 뒤로 가기 · 상세 화면 안의 동작 버튼도 목록과 같은 위임 핸들로 처리한다
    if ($('errandDetailBackBtn')) $('errandDetailBackBtn').addEventListener('click', closeErrandDetail);
    if ($('errandDetailBody')) $('errandDetailBody').addEventListener('click', onErrandListClick);
    if ($('errandRefreshBtn')) $('errandRefreshBtn').addEventListener('click', function () { loadErrands({}); });
    if ($('errandVehicleFilter')) {
      $('errandVehicleFilter').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.getAttribute || t.getAttribute('data-errandfilter') === null)) t = t.parentNode;
        if (!t || t === this) return;
        state.errandFilter = t.getAttribute('data-errandfilter') === 'car' ? 'car' : 'all';
        renderErrandList();
      });
    }
    if ($('errandRegionChips')) {
      $('errandRegionChips').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.getAttribute || t.getAttribute('data-errandregion') === null)) t = t.parentNode;
        if (!t || t === this) return;
        if ($('errandRegion')) $('errandRegion').value = t.getAttribute('data-errandregion') || '';
      });
    }
    if ($('errandFeeQuick')) {
      $('errandFeeQuick').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.getAttribute || t.getAttribute('data-fee') === null)) t = t.parentNode;
        if (!t || t === this) return;
        if ($('errandFee')) $('errandFee').value = t.getAttribute('data-fee') || '';
      });
    }
    if ($('errandVehicleSeg')) {
      $('errandVehicleSeg').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.getAttribute || t.getAttribute('data-vehicle') === null)) t = t.parentNode;
        if (!t || t === this) return;
        state.errandVehicle = C.errandVehicleOf(t.getAttribute('data-vehicle'));
        updateErrandVehicleUI();
      });
    }
    if ($('errandFeeRecommendBtn')) $('errandFeeRecommendBtn').addEventListener('click', recommendErrandFee);
    if ($('errandVoiceBtn')) $('errandVoiceBtn').addEventListener('click', startErrandVoice);
    if ($('errandPostForm')) $('errandPostForm').addEventListener('submit', submitErrandRequest);
    if ($('errandList')) $('errandList').addEventListener('click', onErrandListClick);
    // v2.24.0 🔐 관리자 화면 — 설정 맨 아래 열기 · 비밀번호 확인 · 상태 필터 · 새로고침 · 잠금 · 닫기
    if ($('adminOpenBtn')) $('adminOpenBtn').addEventListener('click', adminOpenSheet);
    if ($('adminCloseBtn')) $('adminCloseBtn').addEventListener('click', adminCloseSheet);
    if ($('adminSheet')) $('adminSheet').addEventListener('click', function (ev) { if (ev.target === this) adminCloseSheet(); });
    if ($('adminPwBtn')) $('adminPwBtn').addEventListener('click', adminUnlock);
    if ($('adminPwInput')) $('adminPwInput').addEventListener('keydown', function (ev) {
      if (!ev || (ev.key !== 'Enter' && ev.keyCode !== 13)) return;
      if (ev.preventDefault) ev.preventDefault();
      adminUnlock();
    });
    if ($('adminRefreshBtn')) $('adminRefreshBtn').addEventListener('click', adminRefresh);
    if ($('adminLockBtn')) $('adminLockBtn').addEventListener('click', adminLockPanel);
    if ($('adminFilter')) {
      $('adminFilter').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.getAttribute || t.getAttribute('data-afilter') === null)) t = t.parentNode;
        if (!t || t === this) return;
        var f = t.getAttribute('data-afilter') || 'all';
        state.adminFilter = ['all', 'open', 'accepted', 'done', 'cancelled'].indexOf(f) >= 0 ? f : 'all';
        adminRenderList();
      });
    }
    // v2.24.0 🏍️ 내 이름·전화 저장 (설정)
    if ($('saveRiderInfoBtn')) $('saveRiderInfoBtn').addEventListener('click', saveRiderInfoSetting);
    if ($('setRiderName')) $('setRiderName').addEventListener('keydown', function (ev) {
      if (!ev || (ev.key !== 'Enter' && ev.keyCode !== 13)) return;
      if (ev.preventDefault) ev.preventDefault();
      saveRiderInfoSetting();
      if (typeof this.blur === 'function') { try { this.blur(); } catch (e) {} }
    });
    if ($('setRiderPhone')) $('setRiderPhone').addEventListener('keydown', function (ev) {
      if (!ev || (ev.key !== 'Enter' && ev.keyCode !== 13)) return;
      if (ev.preventDefault) ev.preventDefault();
      saveRiderInfoSetting();
      if (typeof this.blur === 'function') { try { this.blur(); } catch (e) {} }
    });
    // v2.16.5 🔔 알림함 — 채팅방 🔔 · 닫기 · 필터(전체/긴급/공지) · 전체 비우기
    // v2.19.1: 헤더 원형 🔔(#inboxBtn)은 알림 받기/끄기 전원 스위치 (한 번 탭 = 토글 · 길게 누르기 600ms = 🔔 알림함)
    bindInboxSwitchButton();
    if ($('settingsInboxBtn')) $('settingsInboxBtn').addEventListener('click', openInbox);
    if ($('communityInboxBtn')) $('communityInboxBtn').addEventListener('click', openInbox);
    if ($('inboxCloseBtn')) $('inboxCloseBtn').addEventListener('click', closeInbox);
    if ($('inboxDoneBtn')) $('inboxDoneBtn').addEventListener('click', closeInbox);
    if ($('inboxSheet')) $('inboxSheet').addEventListener('click', function (ev) { if (ev.target === this) closeInbox(); });
    if ($('inboxFilters')) {
      $('inboxFilters').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.classList || !t.classList.contains('chip'))) t = t.parentNode;
        if (!t || t === this) return;
        setInboxFilter(t.getAttribute('data-inboxfilter'));
      });
    }
    if ($('inboxClearAll')) $('inboxClearAll').addEventListener('click', inboxClearAll);
    // v2.17.16 🗑️ 채팅방 전체 삭제(내 폰 화면에서만 · 한 번 누르면 바로)
    if ($('communityClearMineBtn')) $('communityClearMineBtn').addEventListener('click', clearMyCommunityPosts);
    // v2.15.0 📲 꺼져 있을 때도 긴급 알림(Web Push) · 🔊 듣기 배너 · 🔄 최신 버전 업데이트
    if ($('pushToggleBtn')) $('pushToggleBtn').addEventListener('click', togglePushNotifications);
    // v2.18.0: APK — 배터리 최적화 제외(삼성 절전에서도 화면 꺼짐 감시 유지) 버튼
    if ($('nativeBatteryBtn')) $('nativeBatteryBtn').addEventListener('click', onNativeBatteryBtnClick);
    if ($('settingsNativeBatteryBtn')) $('settingsNativeBatteryBtn').addEventListener('click', onNativeBatteryBtnClick);
    // v2.25.3: 다른 앱 위 상단 10초 긴급 팝업 권한 버튼(APK 전용 카드)
    if ($('overlayPermBtn')) $('overlayPermBtn').addEventListener('click', onOverlayPermBtnClick);
    if ($('settingsPushToggleBtn')) $('settingsPushToggleBtn').addEventListener('click', togglePushNotifications);
    if ($('urgentPushSpeakBtn')) $('urgentPushSpeakBtn').addEventListener('click', onUrgentPushBannerSpeak);
    if ($('urgentPushBannerClose')) $('urgentPushBannerClose').addEventListener('click', hideUrgentPushBanner);
    if ($('appUpdateBtn')) $('appUpdateBtn').addEventListener('click', onAppUpdateClick);
    if ($('updateBadge')) $('updateBadge').addEventListener('click', onAppUpdateClick);
    // v2.20.0 📜 개인정보처리방침 · 이용약관
    if ($('privacyBtn')) $('privacyBtn').addEventListener('click', function () { openPrivacyPage(''); });
    // v2.16.1 💌 친구 초대 — 홈·설정의 작은 `초대` 버튼
    if ($('homeInviteBtn')) $('homeInviteBtn').addEventListener('click', shareInvite);
    if ($('settingsInviteBtn')) $('settingsInviteBtn').addEventListener('click', shareInvite);
    // v2.16.1 📲 홈 화면에 설치 띠 — 설치 / × 닫기
    if ($('installBtn')) $('installBtn').addEventListener('click', promptInstallApp);
    if ($('installCloseBtn')) $('installCloseBtn').addEventListener('click', dismissInstallBar);
    // v2.16.2 💬 카카오톡 인앱 브라우저 안내 — 📲 설치 화면으로 열기 / × 닫기
    if ($('kakaoOpenBtn')) $('kakaoOpenBtn').addEventListener('click', openKakaoExternal);
    if ($('kakaoOpenClose')) $('kakaoOpenClose').addEventListener('click', dismissKakaoOpenBar);
    if ($('communityNickname')) {
      var nickInput = $('communityNickname');
      nickInput.value = state.communityNickname || '';
      nickInput.addEventListener('input', function () {
        state.communityNickname = A.cleanLine(nickInput.value, COMMUNITY_MAX_NICK);
        saveCommunityNickname();
      });
    }
    if ($('communityFeedBar')) {
      $('communityFeedBar').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.classList || !t.classList.contains('feed-sort-btn'))) t = t.parentNode;
        if (!t || t === this) return;
        var sort = t.getAttribute('data-sort') === 'popular' ? 'popular' : 'latest';
        if (state.communitySort === sort) return;
        state.communitySort = sort;
        renderCommunity();
      });
    }
    if ($('communityFeedCats')) {
      $('communityFeedCats').addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== this && (!t.classList || !t.classList.contains('chip'))) t = t.parentNode;
        if (!t || t === this) return;
        var fc = t.getAttribute('data-filtercat') || COMMUNITY_FEED_ALL;
        if (fc !== COMMUNITY_FEED_ALL && COMMUNITY_CATEGORIES.indexOf(fc) < 0) return;
        if (state.communityFilter === fc) return;
        state.communityFilter = fc;
        renderCommunity();
      });
    }
    $('communityNote').addEventListener('input', updateCommunityCount);
    $('communityVoiceBtn').addEventListener('click', startCommunityVoice);
    $('communityPostBtn').addEventListener('click', submitCommunityPost);
    $('communityListenBtn').addEventListener('click', readCommunityAloud);
    $('communityRefreshBtn').addEventListener('click', function () {
      loadCommunity({ watch: true });
      toast('정보방을 새로 불러왔어요');
    });
    $('communityTestNotifyBtn').addEventListener('click', testTopNotification);
    $('communityAdminToggle').addEventListener('click', function () {
      if (cloudConfigured()) {
        toast(isCommunityAdmin() ? '관리자로 로그인되어 있어요 (광고 탭에서 로그아웃)' : '광고 탭 → 관리자 승인에서 관리자 로그인을 해 주세요');
        return;
      }
      state.communityAdminLocal = !state.communityAdminLocal;
      renderCommunityMode();
      renderCommunity();
      toast(state.communityAdminLocal ? '관리자 모드를 켰어요 (글마다 삭제 버튼)' : '관리자 모드를 껐어요');
    });

    // 상단 알림
    $('topNotifyClose').addEventListener('click', hideTopNotification);
    $('topNotifyBanner').addEventListener('click', function (ev) {
      if (ev.target === $('topNotifyClose')) return;
      var kind = $('topNotifyBanner').getAttribute('data-kind') || '';
      hideTopNotification();
      // v2.19.2: 동네 심부름 배너를 누르면 #errandSheet('🙋 심부름 보기' 탭) 바로 열기 · 동네 정보 배너는 기존대로 정보방 탭
      if (kind === 'errand') { openErrandSheet('list'); return; }
      switchTab('community');
    });
    $('toggleTopBanner').addEventListener('click', function () {
      state.settings.notifyBanner = state.settings.notifyBanner === false;
      saveSettings();
      updateNotifyUI();
      toast(state.settings.notifyBanner ? '상단 알림 배너를 켰어요' : '상단 알림 배너를 껐어요');
    });
    $('toggleNotifyTts').addEventListener('click', function () {
      state.settings.notifyTts = state.settings.notifyTts === false;
      saveSettings();
      updateNotifyUI();
      toast(state.settings.notifyTts ? '새 정보 읽어 주기를 켰어요' : '새 정보 읽어 주기를 껐어요');
    });
    $('osNotifyBtn').addEventListener('click', toggleOsNotify);
    $('testNotifyBtn').addEventListener('click', testTopNotification);
    $('clearHistoryBtn').addEventListener('click', function () {
      if (!state.history.length) { toast('지울 기록이 없어요'); return; }
      if (!window.confirm('최근 질문 기록을 모두 지울까요? (저장된 주소 캐시는 그대로 남아요)')) return;
      state.history = [];
      saveHistory();
      renderHistory();
      toast('기록을 모두 지웠어요');
    });
    $('earnVehicleSeg').addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== this && (!t.classList || !t.classList.contains('seg-btn'))) t = t.parentNode;
      if (!t || t === this) return;
      state.earnVehicle = t.getAttribute('data-vehicle') === '자동차' ? '자동차' : '오토바이';
      updateEarnVehicleUI();
    });
    var prevInputs = ['earnHours', 'earnOrders', 'earnRevenue', 'earnCost'];
    for (var pi = 0; pi < prevInputs.length; pi++) {
      $(prevInputs[pi]).addEventListener('input', updateEarnPreview);
    }
    $('earnForm').addEventListener('submit', submitEarnForm);

    // 광고
    $('adModeSeg').addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== this && (!t.classList || !t.classList.contains('seg-btn'))) t = t.parentNode;
      if (!t || t === this) return;
      setAdMode(t.getAttribute('data-admode'));
    });
    $('adForm').addEventListener('submit', submitAdForm);
    $('adMessage').addEventListener('input', function () {
      $('adMessageCount').textContent = String($('adMessage').value || '').length + '/60';
    });
    $('adminLoginForm').addEventListener('submit', handleAdminLogin);
    $('adminLogoutBtn').addEventListener('click', handleAdminLogout);
    $('adminRefreshBtn').addEventListener('click', function () {
      refreshAdminList();
      toast('목록을 새로 불러왔어요');
    });
    $('adDetailClose').addEventListener('click', closeAdDetail);
    $('adDetailDialog').addEventListener('click', function (ev) { if (ev.target === this) closeAdDetail(); });

    // 설정
    $('saveCityBtn').addEventListener('click', saveCitySetting);
    // v2.18.1: 원탭 지역 버튼 — 한 번 탭하면 바로 저장(이벤트 위임: .city-chip -> selectCityChip)
    var cityChipWrap = $('cityChips');
    var cityChipWrapWide = $('cityChipsWide');
    var onCityChipsClick = function (ev) {
      var t = ev && ev.target ? ev.target : this;
      while (t && t !== this && (!t.classList || !t.classList.contains('city-chip'))) t = t.parentNode;
      if (!t || t === this || !t.classList || !t.classList.contains('city-chip')) return;
      selectCityChip(t);
    };
    if (cityChipWrap) cityChipWrap.addEventListener('click', onCityChipsClick);
    if (cityChipWrapWide) cityChipWrapWide.addEventListener('click', onCityChipsClick);
    // v2.18.1: #setCity 에서 키보드 Enter → 저장 + 키보드 내림(blur)
    $('setCity').addEventListener('keydown', function (ev) {
      if (!ev || (ev.key !== 'Enter' && ev.keyCode !== 13)) return;
      if (ev.preventDefault) ev.preventDefault();
      saveCitySetting();
      if (typeof this.blur === 'function') { try { this.blur(); } catch (e) {} }
    });
    // v2.18.1: 📍 내 위치로 자동 맞추기(GPS → Nominatim 역지오코딩)
    if ($('detectCityBtn')) $('detectCityBtn').addEventListener('click', detectCityByLocation);
    $('saveKeyBtn').addEventListener('click', saveKeySetting);
    $('toggleKeyBtn').addEventListener('click', function () {
      var input = $('setKey');
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      this.textContent = show ? '숨기기' : '보기';
    });
    $('saveProxyBtn').addEventListener('click', saveProxySetting);
    $('toggleSpeak').addEventListener('click', function () {
      state.settings.autoSpeak = !state.settings.autoSpeak;
      saveSettings();
      updateSpeakUI();
      toast(state.settings.autoSpeak ? '자동 읽어 주기를 켰어요' : '자동 읽어 주기를 껐어요');
    });
    $('rateSeg').addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== this && (!t.classList || !t.classList.contains('seg-btn'))) t = t.parentNode;
      if (!t || t === this) return;
      state.settings.rate = Number(t.getAttribute('data-rate')) || 1.0;
      saveSettings();
      updateRateUI();
      speak('이 속도로 읽어드려요.', { force: true });
      toast('말하기 속도: ' + state.settings.rate + '배');
    });
    $('testSpeakBtn').addEventListener('click', function () {
      speak('라이더 보이스입니다. 도로명주소와 지번주소를 읽어드려요.', { force: true });
    });
    if ($('supportCopyBtn')) {
      $('supportCopyBtn').addEventListener('click', function () {
        copyToClipboard('010-8957-5431');
      });
    }
    if ($('supportCopyMailBtn')) {
      $('supportCopyMailBtn').addEventListener('click', function () {
        copyToClipboard('psy851400@gmail.com');
      });
    }
    $('exportBtn').addEventListener('click', exportBackup);
    $('importBtn').addEventListener('click', function () { $('importFile').click(); });
    $('importFile').addEventListener('change', function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (f) handleImportFile(f);
    });
    $('toggleAdSlot').addEventListener('click', function () {
      state.settings.showAdSlot = !state.settings.showAdSlot;
      saveSettings();
      updateAdSlotToggleUI();
      renderAdSlot();
      if (state.settings.showAdSlot) refreshBannerAds();
      toast(state.settings.showAdSlot ? '하단 배너 자리를 켰어요' : '하단 배너 자리를 껐어요');
    });
    if ($('toggleAdBar')) $('toggleAdBar').addEventListener('click', function () {
      state.settings.showAdBar = !adBarEnabled();
      saveSettings();
      updateAdBarToggleUI();
      if (adBarEnabled()) {
        adBar.pending = false;
        scheduleAdBarGap();
        toast('하단 광고 바를 켰어요');
      } else {
        adBar.pending = false;
        clearAdBarGapTimer();
        if (adBar.autoTimer) { try { clearTimeout(adBar.autoTimer); } catch (e) {} adBar.autoTimer = null; }
        if (adBar.visible) hideAdBar();
        toast('하단 광고 바를 껐어요');
      }
    });
    $('saveAdBtn').addEventListener('click', saveAdSponsorSetting);
    $('saveSupaBtn').addEventListener('click', saveSupabaseSetting);
    $('clearSupaBtn').addEventListener('click', clearSupabaseSetting);

    // 🖼️ 시작 화면 · 4자리 비밀번호 (v2.11.0)
    if ($('splashKeypad')) $('splashKeypad').addEventListener('click', onSplashKeypadClick);
    if ($('splashUrgentBtn')) $('splashUrgentBtn').addEventListener('click', onSplashUrgentClick);
    // v2.17.8: 캡처 단계(passive) — 시작 화면 7 아래 🚨 버튼도 자식 요소(아이콘·라벨)를 눌러도 즉시
    if ($('splashUrgentBtn')) $('splashUrgentBtn').addEventListener('pointerdown', onSplashUrgentPointerDown, { capture: true, passive: true });
    if ($('splashUrgentBtn')) $('splashUrgentBtn').addEventListener('pointercancel', onUrgentBtnPointerCancel, { capture: true, passive: false });

    // v2.16.4: pointerdown 으로 연 탭이 띈 뒤따르는 click 한 번을 삼킨다 — 시트가 그 자리에 뜨면서 그 밑에 있는
    // 버튼(예: 시작 화면에서는 시트의 `취소`)이 눌리는 사고 방지. 새 pointerdown 이 오면 이전 ghost 는 취소.
    // v2.17.25: 🚨 버튼 자신(#urgentQuickBtn·#splashUrgentBtn)의 click 은 ghost 가 아니다 — 삼키지 않고 통과시켜
    //   그 click 핸들러(공식 user gesture)에서 마이크를 켠다. 시트 백드롭·본문으로 샌 ghost click 만 막는다.
    document.addEventListener('pointerdown', onUrgentGhostPointerDown, true);
    document.addEventListener('click', onUrgentGhostClick, true);
    if ($('splashCancelBtn')) $('splashCancelBtn').addEventListener('click', cancelPinChange);
    if ($('pinChangeBtn')) $('pinChangeBtn').addEventListener('click', openPinChangeDialog);
    // v2.17.14: 긴급 버튼 사용 설명서 Esc 닫기 — onSplashKeydown 보다 먼저 등록해 PIN 키보드(__key)는 그대로 onSplashKeydown 이 받는다
    document.addEventListener('keydown', onUrgentGuideKeydown);
    document.addEventListener('keydown', onSplashKeydown);

    // v2.17.6: 화면이 꺼지거나 다른 앱으로 가면 Wake Lock 해제, 다시 돌아오면 재요청
    document.addEventListener('visibilitychange', function () {
      var hidden = false;
      try { hidden = !!document.hidden; } catch (e) {}
      if (hidden) { releaseWakeLock(); return; }
      requestWakeLock();
    });

    // v2.17.6: 설정 탭 '📱 화면 켜짐 유지(배달 중 화면 꺼짐 방지)' 스위치
    if ($('toggleKeepScreen')) $('toggleKeepScreen').addEventListener('click', function () {
      state.settings.keepScreenOn = state.settings.keepScreenOn === false;
      saveSettings();
      updateKeepScreenUI();
      if (state.settings.keepScreenOn) {
        requestWakeLock();
        toast('화면 켜짐 유지를 켰어요');
      } else {
        releaseWakeLock();
        toast('화면 켜짐 유지를 껐어요');
      }
    });

    // v2.13.0: 화면으로 돌아오자마자 밀렠 덮인 긴급 알림을 바로 확인한다 (숨은 동안 멈춠던 확인을 따라잡기)
    document.addEventListener('visibilitychange', function () {
      try { if (document.hidden) return; } catch (e) { return; }
      resumeUrgentBarOnVisible();   // v2.17.10: 화면이 다시 보이면 아직 남아 있는 긴급 바를 그때부터 10초 보여 준다
      consumeNativeErrandOpen();    // v2.25.8: 상단 심부름 팝업을 탭해 돌아온 앱이면 그 심부름 상세로
      if (!state.communityLoaded) return;
      if (cloudConfigured()) loadCommunity({ silent: true, watch: true });
      else maybeAlertUrgentPost();
    });

    // 온라인/오프라인
    window.addEventListener('online', updateNetBadge);
    window.addEventListener('offline', updateNetBadge);
  }

  /* ------------------------------------------------------------------ *
   * 🖼️ 시작 화면 · 4자리 비밀번호 (v2.11.0)
   *  - 앱을 열 때마다 오토바이 그림 시작 화면이 먼저 뜨고, 비밀번호를 틀면
   *    틀릴수록 잠금이 길어진다. v2.12.0: 4자리를 다 눌러 맞으면 `들어가기` 버튼 없이
   *    바로 페이드아웃되어 홈 화면으로 들어간다.
   *  - 첫 실행: 4자리 비밀번호를 정하고(두 번 확인) SHA-256 해시로만 저장한다.
   *  - 잊었을 때: 사이트 데이터를 지우면 초기화(메모·번호부도 함께 지워짐). 뒷문 없음.
   * ------------------------------------------------------------------ */

  var PIN_LEN = 4;
  var PIN_LOCK5_MS = 30000;
  var PIN_LOCK10_MS = 300000;
  // v2.17.31: 잠금 화면 위 긴급 바의 `확인`/`×` 탭·바 자동 닫힘·긴급 시트 닫힘 직후 터치가 뒤 숫자 키패드(0 등)로 새는 관통(ghost click)을 막는 가드
  var SPLASH_KEYPAD_GUARD_MS = 450;
  var splashKeypadGuardUntil = 0;
  function armSplashKeypadGuard() { splashKeypadGuardUntil = Date.now() + SPLASH_KEYPAD_GUARD_MS; }

  var pin = {
    mode: 'unlock',   // setup · confirm · unlock · unlocked · change-current · change-new · change-confirm
    buffer: '',
    first: '',
    error: '',
    shake: false,
    fromSettings: false
  };
  var pinLockTick = null;
  var splashHideTimer = null;

  // 순수 JS SHA-256 (UTF-8 · hex). crypto.subtle 없이도 동작한다.
  function sha256Hex(input) {
    function rotr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var utf8 = [];
    var str = String(input == null ? '' : input);
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < str.length) {
        var next = str.charCodeAt(i + 1);
        if (next >= 0xDC00 && next <= 0xDFFF) {
          code = 0x10000 + ((code - 0xD800) << 10) + (next - 0xDC00);
          i++;
        }
      }
      if (code < 0x80) utf8.push(code);
      else if (code < 0x800) utf8.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
      else if (code < 0x10000) utf8.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
      else utf8.push(0xF0 | (code >> 18), 0x80 | ((code >> 12) & 0x3F), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
    }
    var bitLen = utf8.length * 8;
    utf8.push(0x80);
    while (utf8.length % 64 !== 56) utf8.push(0);
    utf8.push(0, 0, 0, 0,
      (bitLen >>> 24) & 0xFF, (bitLen >>> 16) & 0xFF, (bitLen >>> 8) & 0xFF, bitLen & 0xFF);
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var W = new Array(64);
    for (var off = 0; off < utf8.length; off += 64) {
      for (var t = 0; t < 16; t++) {
        W[t] = ((utf8[off + t * 4] << 24) | (utf8[off + t * 4 + 1] << 16) | (utf8[off + t * 4 + 2] << 8) | utf8[off + t * 4 + 3]) | 0;
      }
      for (t = 16; t < 64; t++) {
        var s0 = rotr(W[t - 15], 7) ^ rotr(W[t - 15], 18) ^ (W[t - 15] >>> 3);
        var s1 = rotr(W[t - 2], 17) ^ rotr(W[t - 2], 19) ^ (W[t - 2] >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ ((~e) & g);
        var temp1 = (h + S1 + ch + K[t] + W[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0; d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = '';
    for (var k = 0; k < 8; k++) out += ('00000000' + (H[k] >>> 0).toString(16)).slice(-8);
    return out;
  }

  function randomSaltHex() {
    var bytes = [];
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        var arr = new Uint8Array(8);
        window.crypto.getRandomValues(arr);
        for (var i = 0; i < arr.length; i++) bytes.push(arr[i]);
      }
    } catch (e) {}
    if (!bytes.length) {
      for (var j = 0; j < 8; j++) bytes.push(Math.floor(Math.random() * 256));
    }
    var hex = '';
    for (var n = 0; n < bytes.length; n++) hex += ('0' + bytes[n].toString(16)).slice(-2);
    return hex;
  }

  function readPinRecord() {
    var rec = readJSON(KEYS.pin, null);
    if (!rec || typeof rec !== 'object') return null;
    if (rec.algo !== 'SHA-256') return null;
    if (typeof rec.salt !== 'string' || !rec.salt) return null;
    if (typeof rec.hash !== 'string' || rec.hash.length !== 64) return null;
    return rec;
  }

  function pinHash(digits, salt) {
    return sha256Hex(String(salt) + ':' + String(digits));
  }

  // 비밀번호 원문은 저장하지 않는다. 무작위 salt + SHA-256 해시만 남긴다.
  function savePinRecord(digits) {
    var salt = randomSaltHex();
    var rec = { v: 1, algo: 'SHA-256', salt: salt, hash: pinHash(digits, salt), updatedAt: new Date().toISOString() };
    writeJSON(KEYS.pin, rec);
    return rec;
  }

  function readPinGuard() {
    var g = readJSON(KEYS.pinGuard, null);
    if (!g || typeof g !== 'object') return { wrong: 0, lockUntil: 0 };
    var wrong = Number(g.wrong);
    if (!(wrong >= 0)) wrong = 0;
    var lockUntil = Number(g.lockUntil);
    if (!(lockUntil >= 0)) lockUntil = 0;
    return { wrong: Math.floor(wrong), lockUntil: lockUntil };
  }

  function savePinGuard(g) {
    writeJSON(KEYS.pinGuard, { wrong: g.wrong, lockUntil: g.lockUntil });
  }

  function clearPinGuard() {
    savePinGuard({ wrong: 0, lockUntil: 0 });
  }

  function pinLockRemainingMs() {
    var left = readPinGuard().lockUntil - Date.now();
    return left > 0 ? left : 0;
  }

  function pinLockLeftText(ms) {
    var sec = Math.ceil(ms / 1000);
    if (sec >= 60) {
      var m = Math.floor(sec / 60);
      var s = sec % 60;
      return m + '분' + (s ? ' ' + s + '초' : '');
    }
    return sec + '초';
  }

  // 5회 연속 틀리면 30초 잠금, 10회면 5분 잠금(로컬 저장 기준).
  function registerPinFailure() {
    var g = readPinGuard();
    g.wrong += 1;
    if (g.wrong >= 10) {
      g.wrong = 0;
      g.lockUntil = Date.now() + PIN_LOCK10_MS;
    } else if (g.wrong >= 5) {
      g.lockUntil = Date.now() + PIN_LOCK5_MS;
    }
    savePinGuard(g);
    return g;
  }

  function pinNeedsUnlockCheck() {
    return pin.mode === 'unlock' || pin.mode === 'change-current';
  }

  function setPinError(text) {
    var el = $('splashError');
    if (!el) return;
    if (text) { el.textContent = text; el.hidden = false; }
    else { el.textContent = ''; el.hidden = true; }
  }

  function renderPinDots() {
    var dots = $('splashDots');
    if (!dots) return;
    var list = dots.querySelectorAll('.splash-dot');
    for (var i = 0; i < list.length; i++) list[i].classList.toggle('is-on', i < pin.buffer.length);
    dots.classList.toggle('is-error', !!pin.error);
  }

  function refreshSplashPinUI() {
    var hintEl = $('splashHint');
    var locked = pinNeedsUnlockCheck() && pinLockRemainingMs() > 0;
    var hint = '';
    if (pin.mode === 'setup') hint = pin.fromSettings ? '새 4자리 비밀번호를 정해 주세요' : '4자리 비밀번호를 정해 주세요';
    else if (pin.mode === 'confirm') hint = '한 번 더 눌러 주세요';
    else if (pin.mode === 'change-new') hint = '새 4자리 비밀번호를 정해 주세요';
    else if (pin.mode === 'change-confirm') hint = '새 비밀번호를 한 번 더 눌러 주세요';
    else if (pin.mode === 'change-current') hint = locked ? ('잠시 후 다시 눌러 주세요 · ' + pinLockLeftText(pinLockRemainingMs()) + ' 남음') : '지금 쓰는 비밀번호를 눌러 주세요';
    else if (pin.mode === 'unlock') hint = locked ? ('여러 번 틀려서 잠겼어요 · ' + pinLockLeftText(pinLockRemainingMs()) + ' 뒤에 다시 눌러 주세요') : '4자리 비밀번호를 눌러 주세요';
    else if (pin.mode === 'unlocked') hint = '맞아요! 들어갑니다';
    if (hintEl) hintEl.textContent = hint;

    renderPinDots();

    var cancelBtn = $('splashCancelBtn');
    if (cancelBtn) cancelBtn.hidden = !pin.fromSettings;

    // v2.13.1: 7 아래 🚨 긴급 버튼은 잠금(해제) 화면에서만 보인다.
    // 첫 비밀번호 설정(setup·confirm)과 설정 탭의 비밀번호 바꾸기(change-*) 중에는 숨겨 숫자 키패드만 쓰게 한다.
    var urgentBtn = $('splashUrgentBtn');
    if (urgentBtn) urgentBtn.hidden = !splashUrgentAllowed();
  }

  function splashUrgentAllowed() {
    return pin.mode === 'unlock' && !pin.fromSettings;
  }

  function schedulePinLockTick() {
    if (pinLockTick) return;
    pinLockTick = setInterval(function () {
      if (pinLockRemainingMs() > 0) { refreshSplashPinUI(); return; }
      try { clearInterval(pinLockTick); } catch (e) {}
      pinLockTick = null;
      var err = $('splashError');
      if (err && err.textContent && err.textContent.indexOf('틀려서') >= 0) setPinError('');
      refreshSplashPinUI();
    }, 1000);
  }

  function pinFail(message, shake) {
    pin.buffer = '';
    pin.error = message || '';
    setPinError(pin.error);
    if (shake) {
      pin.shake = true;
      var dots = $('splashDots');
      if (dots) {
        dots.classList.remove('is-shake');
        void dots.offsetWidth;
        dots.classList.add('is-shake');
      }
      try { if (navigator.vibrate) navigator.vibrate([90, 60, 90]); } catch (e) {}
      setTimeout(function () {
        var dd = $('splashDots');
        if (dd) dd.classList.remove('is-shake');
        pin.shake = false;
      }, 500);
    }
    renderPinDots();
  }

  function submitPinEntry(entered) {
    var record = readPinRecord();

    if (pin.mode === 'setup') {
      pin.first = entered;
      pin.buffer = '';
      pin.mode = 'confirm';
      pin.error = '';
      setPinError('');
      refreshSplashPinUI();
      return;
    }

    if (pin.mode === 'confirm') {
      if (entered === pin.first) {
        savePinRecord(entered);
        pin.first = '';
        pin.buffer = '';
        pin.error = '';
        setPinError('');
        if (pin.fromSettings) {
          hideSplash(true);
          toast('비밀번호를 정했어요');
          renderPinSettings();
        } else {
          pin.mode = 'unlocked';
          refreshSplashPinUI();
          renderPinSettings();
          hideSplash(false);
          toast('비밀번호를 정했어요');
        }
      } else {
        pin.first = '';
        pin.mode = 'setup';
        pinFail('비밀번호가 서로 달라요. 처음부터 다시 눌러 주세요', true);
        refreshSplashPinUI();
      }
      return;
    }

    if (pin.mode === 'unlock' || pin.mode === 'change-current') {
      if (record && pinHash(entered, record.salt) === record.hash) {
        clearPinGuard();
        pin.buffer = '';
        pin.error = '';
        setPinError('');
        if (pin.mode === 'unlock') {
          // v2.12.0: 한 번 입력으로 바로 입장 (들어가기 버튼 없음)
          pin.mode = 'unlocked';
          refreshSplashPinUI();
          hideSplash(false);
        } else {
          pin.mode = 'change-new';
          refreshSplashPinUI();
        }
      } else {
        var g = registerPinFailure();
        pinFail('비밀번호가 맞지 않아요', true);
        refreshSplashPinUI();
        if (g.lockUntil > Date.now()) schedulePinLockTick();
      }
      return;
    }

    if (pin.mode === 'change-new') {
      pin.first = entered;
      pin.buffer = '';
      pin.mode = 'change-confirm';
      pin.error = '';
      setPinError('');
      refreshSplashPinUI();
      return;
    }

    if (pin.mode === 'change-confirm') {
      if (entered === pin.first) {
        savePinRecord(entered);
        pin.first = '';
        pin.buffer = '';
        pin.error = '';
        setPinError('');
        hideSplash(true);
        toast('비밀번호를 바꿨어요');
        renderPinSettings();
      } else {
        pin.first = '';
        pin.mode = 'change-new';
        pinFail('새 비밀번호가 서로 달라요. 다시 눌러 주세요', true);
        refreshSplashPinUI();
      }
      return;
    }
  }

  function pinKeyPress(key) {
    if (pin.mode === 'unlocked') return;
    if (key === 'del') {
      if (pin.buffer.length) {
        pin.buffer = pin.buffer.slice(0, -1);
        if (pin.error) { pin.error = ''; setPinError(''); }
        refreshSplashPinUI();
      }
      return;
    }
    if (!/^[0-9]$/.test(key)) return;

    if (pinNeedsUnlockCheck() && pinLockRemainingMs() > 0) {
      pin.buffer = '';
      refreshSplashPinUI();
      schedulePinLockTick();
      return;
    }

    if (pin.shake) {
      pin.shake = false;
      var d = $('splashDots');
      if (d) d.classList.remove('is-shake');
    }
    if (pin.error) {
      pin.error = '';
      setPinError('');
    }

    if (pin.buffer.length >= PIN_LEN) return;
    pin.buffer += key;
    renderPinDots();
    if (pin.buffer.length === PIN_LEN) {
      var entered = pin.buffer;
      pin.buffer = '';
      submitPinEntry(entered);
    }
  }

  function onSplashKeypadClick(ev) {
    // v2.17.31: 긴급 바 `확인`·`×`·시트 닫힘 직후 450ms 안의 터치가 비밀번호 숫자(특히 0)로 찍히지 않게 차단
    if (Date.now() < splashKeypadGuardUntil) {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (ev && ev.stopPropagation) ev.stopPropagation();
      return;
    }
    var t = ev.target;
    while (t && t !== this && (!t.getAttribute || !t.getAttribute('data-key'))) t = t.parentNode;
    if (!t || t === this) return;
    pinKeyPress(t.getAttribute('data-key'));
  }

  // v2.17.25: 🚨 버튼 pointerdown — 시트는 즉시(0ms) 열어 반응을 보여 주고, 눌림 모습 + '🎤 마이크 켜는 중…' 까지만.
  //   실제 rec.start()(startUrgentQuickListen)는 버튼의 click 핸들러(메인 #micBtn 과 100% 같은 공식 user gesture)에서 실행한다.
  //   navigator.vibrate(12) 는 제거(pointerdown user activation 미인정 + 진동·마이크 포커스 경합 방지).
  //   click 이 아예 안 오는 환경(일부 테스트·터치 엣지)에만 400ms 폴백으로 1회 시작한다(click 이 오면 타이머 즉시 취소).
  function urgentOpenFromPointer(btnId) {
    var btn = $(btnId);
    var sheet = $('urgentSheet');
    if (!sheet || !sheet.hidden) return;   // 이미 열려 있으면 무시
    urgentBtnPressFeedback(btn);
    urgent.openBtn = btn;
    urgent.openPending = true;
    urgent.openGestureAt = Date.now();
    urgent.ghostClickUntil = Date.now() + 1000;   // 이 탭이 띈 ghost click 이 시트 백드롭·취소 버튼으로 새는 것만 막는다 (버튼 자신의 click 은 통과)
    openUrgentSheet({ deferListen: true });
    if (!urgent.openPending) return;   // 쿨다운 중이면 openUrgentSheet 가 정리 → 폴백 없음
    if (_urgOpenFallbackTimer) { try { clearTimeout(_urgOpenFallbackTimer); } catch (e0) {} _urgOpenFallbackTimer = null; }
    _urgOpenFallbackTimer = setTimeout(function () {
      _urgOpenFallbackTimer = null;
      if (!urgent.openPending) return;
      urgent.openPending = false;
      urgent.openBtn = null;
      urgent.ghostClickUntil = 0;
      var s = $('urgentSheet');
      if (!s || s.hidden) return;
      if (urgentCooldownRemainingMs() > 0) return;
      startUrgentQuickListen('pointerdown폴백');   // click 이 아예 안 오는 환경
    }, URGENT_OPEN_FALLBACK_MS);
  }

  // v2.17.25: 🚨 버튼 자신(#urgentQuickBtn·#splashUrgentBtn 또는 그 안 아이콘)을 누른 click 인지
  function urgentIsOpenBtnTarget(t) {
    if (!t) return false;
    var ids = ['urgentQuickBtn', 'splashUrgentBtn'];
    for (var i = 0; i < ids.length; i++) {
      var b = $(ids[i]);
      if (!b) continue;
      if (t === b) return true;
      try { if (b.contains && b.contains(t)) return true; } catch (e) {}
      var p = t, guard = 0;
      while (p && guard++ < 30) { if (p === b) return true; p = p.parentNode || null; }
    }
    return false;
  }

  function onUrgentGhostPointerDown() {
    urgent.ghostClickUntil = 0;   // 새 터치가 오면 이전 ghost 는 취소
  }

  // v2.17.25: 시트를 연 뒤 같은 탭에서 뒤따르는 click — 버튼 자신의 click 이면 삼키지 않고 통과시켜 버튼 핸들러가 시작하고,
  //   시트 백드롭·본문으로 샌 ghost click 이면 삼키되, 아직 안 켰으면 이 click(공식 user gesture) 안에서 딱 1회 시작한다.
  function onUrgentGhostClick(ev) {
    if (!urgent.ghostClickUntil) return;
    if (Date.now() > urgent.ghostClickUntil) { urgent.ghostClickUntil = 0; return; }
    var t = ev && ev.target;
    if (urgentIsOpenBtnTarget(t)) return;   // 버튼 자신(또는 그 안 아이콘)의 click 은 ghost 가 아니다
    urgent.ghostClickUntil = 0;
    try { if (ev && ev.stopPropagation) ev.stopPropagation(); } catch (e) {}
    try { if (ev && ev.preventDefault) ev.preventDefault(); } catch (e2) {}
    if (urgent.openPending) {
      urgent.openPending = false;
      urgent.openBtn = null;
      if (_urgOpenFallbackTimer) { try { clearTimeout(_urgOpenFallbackTimer); } catch (e3) {} _urgOpenFallbackTimer = null; }
      var sheet = $('urgentSheet');
      if (sheet && !sheet.hidden && urgentCooldownRemainingMs() <= 0) startUrgentQuickListen('click');
    }
  }

  // v2.17.25: 🚨 버튼 click — pointerdown 으로 시트를 연 같은 탭이면 여기(공식 user gesture)에서 정확히 1회 마이크를 켠다.
  //   pointerdown 없이 click 만 온 경우(키보드 Enter·접근성 도구·프로그램 호출)도 이 길로 열고 시작한다.
  function onUrgentOpenBtnClick(btnId) {
    if (_urgOpenFallbackTimer) { try { clearTimeout(_urgOpenFallbackTimer); } catch (e) {} _urgOpenFallbackTimer = null; }
    urgent.ghostClickUntil = 0;   // 버튼 자신의 click — ghost 가 아니므로 정리
    var btn = $(btnId);
    var sheet = $('urgentSheet');
    var samePending = urgent.openPending && urgent.openBtn === btn && (Date.now() - urgent.openGestureAt) < 1500;
    if (samePending) {
      urgent.openPending = false;
      urgent.openBtn = null;
      if (!sheet || sheet.hidden) return;
      if (urgentCooldownRemainingMs() > 0) return;   // 쿨다운 중이면 openUrgentSheet 가 이미 안내 중
      startUrgentQuickListen('click');
      return;
    }
    urgent.openPending = false;
    urgent.openBtn = null;
    if (sheet && !sheet.hidden) return;   // 이미 열림(400ms 폴백으로 이미 시작됐거나 다른 경로로 열림) — 중복 시작 안 함
    openUrgentSheet({ trigger: 'click' });
  }

  // v2.13.1: 시작 화면 키패드 7 아래 🚨 버튼 — 비밀번호를 풀지 않고, 누르는 즉시(클릭 제스처 안에서) 음성 인식 시작
  function onSplashUrgentClick() {
    if (!splashUrgentAllowed()) return;
    onUrgentOpenBtnClick('splashUrgentBtn');   // v2.17.25: click(공식 user gesture)에서 rec.start()
  }

  // v2.16.4: 🚨 버튼 한 번 톡 — pointerdown 에서 바로 열어 0ms 반응(click·300ms 지연 없이) · 눌린 모습
  // v2.17.8: 캡처 단계에서 받고, 손가락이 살짝 흔들려 브라우저가 pointercancel 을 보내도 이미 연 시트·음성 인식을 취소하지 않는다
  // v2.17.25: pointerdown 은 시트 열기·눌림·'마이크 켜는 중…' 까지만 — 진동 제거 · 마이크는 click 에서
  function onUrgentBtnPointerCancel(ev) {
    if (ev && ev.cancelable && ev.preventDefault) { try { ev.preventDefault(); } catch (e) {} }
  }

  function onSplashUrgentPointerDown(ev) {
    if (ev && ev.isPrimary === false) return;   // v2.17.8: 두 번째 손가락 등 비주 포인터는 무시
    if (ev && ev.pointerType === 'mouse' && ev.button !== 0) return;   // 마우스 오른쪽·가운데 클릭 무시
    if (!splashUrgentAllowed()) return;
    urgentOpenFromPointer('splashUrgentBtn');
  }

  function onUrgentQuickPointerDown(ev) {
    if (ev && ev.isPrimary === false) return;   // v2.17.8: 두 번째 손가락 등 비주 포인터는 무시
    if (ev && ev.pointerType === 'mouse' && ev.button !== 0) return;
    urgentOpenFromPointer('urgentQuickBtn');
  }

  function onUrgentQuickBtnClick() {
    onUrgentOpenBtnClick('urgentQuickBtn');
  }

  function setAppCovered(covered) {
    var app = $('app');
    // v2.25.3: 비밀번호 잠금 화면이 떠 있는 동안 body 도 스크롤·흔들림 없이 고정 (styles.css body.is-splash-open)
    if (document.body && document.body.classList) document.body.classList.toggle('is-splash-open', !!covered);
    if (!app) return;
    if (covered) {
      app.setAttribute('aria-hidden', 'true');
      app.setAttribute('inert', '');
    } else {
      app.removeAttribute('aria-hidden');
      app.removeAttribute('inert');
    }
    // v2.13.0: 🚨 긴급 버튼은 시작 비밀번호 화면에서만 숨긴다 (다른 모든 화면에서 항상 보임)
    var fab = $('urgentQuickBtn');
    if (fab) fab.hidden = !!covered;
    // v2.25.0: APK — 지금 PIN 잠금 화면(#splash)이 떠 있는지 네이티브 감시 서비스(RiderMonitorService)에 알려 준다.
    //   잠금 화면이면 WebView 가 보여도 서비스가 긴급 헤드업 알림(OS 알림창)을 함께 띄운다.
    try { if (riderNativePlugin()) riderNativeCall('setSplashVisible', { visible: !!covered }).catch(function () {}); } catch (e) {}
  }

  function hideSplash(instant) {
    var sp = $('splash');
    if (!sp || sp.hidden || sp.classList.contains('is-leaving')) return;
    pin.buffer = '';
    pin.first = '';
    pin.error = '';
    pin.shake = false;
    pin.fromSettings = false;
    setPinError('');
    sp.classList.add('is-leaving');
    sp.setAttribute('aria-hidden', 'true');
    setAppCovered(false);
    var finish = function () {
      sp.hidden = true;
      sp.classList.remove('is-leaving');
      sp.removeAttribute('aria-hidden');
      // v2.17.31: 잠금 화면을 풀면 화면 위에 떠 있던 긴급 바는 원래 하단 자리로 돌아간다
      var ab = $('adBar');
      if (ab && ab.classList) ab.classList.remove('is-over-splash');
      // v2.25.0: 잠금 화면이 내려간 순간부터 빨간 긴급 바 10초를 꽉 채운다 (잠금 화면 위에서 보낸 시간은 세지 않는다)
      resumeUrgentBarOnVisible();
      updateUrgentFab();
      flushAdBarPending();
      scheduleAdBarGap();
      // v2.17.6: 비밀번호를 풀고 홈이 보이기 시작하면 화면 켜짐 유지(Wake Lock)를 요청한다
      requestWakeLock();
      // v2.13.0: 비밀번호 화면 동안 미뤠 둔 긴급 알림이 있으면 들어가자마자 바로 알린다
      maybeAlertUrgentPost();
      // v2.25.8: 상단 심부름 팝업을 탭해 열렸는데 PIN 잠금 화면이라 미뤠 둔 상세 화면이 있으면 지금 연다
      flushPendingErrandOpen();
      // v2.17.13: PIN 을 풀고 들어온 이 순간(첫 터치로 오디오가 풀린 뒤) 새 버전 안내 대기 멘트를 한 번 읽는다
      flushUpdateVoicePending();
    };
    if (instant) { finish(); return; }
    splashHideTimer = setTimeout(finish, 320);
  }

  function cancelPinChange() {
    if (!pin.fromSettings) return;
    pin.mode = readPinRecord() ? 'unlock' : 'setup';
    hideSplash(true);
    renderPinSettings();
    toast('비밀번호는 그대로예요');
  }

  function initSplash() {
    var record = readPinRecord();
    pin.buffer = '';
    pin.first = '';
    pin.error = '';
    pin.shake = false;
    pin.fromSettings = false;
    splashKeypadGuardUntil = 0;   // v2.17.31: 새 잠금 화면은 키패드 가드 없이 시작
    pin.mode = record ? 'unlock' : 'setup';
    var sp = $('splash');
    if (sp) {
      sp.hidden = false;
      sp.classList.remove('is-leaving');
      sp.removeAttribute('aria-hidden');
    }
    setAppCovered(true);
    setPinError('');
    refreshSplashPinUI();
    if (pinLockRemainingMs() > 0) schedulePinLockTick();
    try { if (sp && sp.focus) sp.focus(); } catch (e) {}
  }

  function openPinChangeDialog() {
    var record = readPinRecord();
    // 비밀번호 화면 동안에는 하단 광고 바를 잠시 숨긴다 (닫으면 다시 표시)
    if (adBar.visible) { adBar.pending = true; hideAdBar(); }
    pin.fromSettings = true;
    pin.buffer = '';
    pin.first = '';
    pin.error = '';
    pin.shake = false;
    pin.mode = record ? 'change-current' : 'setup';
    var sp = $('splash');
    if (sp) {
      sp.hidden = false;
      sp.classList.remove('is-leaving');
      sp.removeAttribute('aria-hidden');
    }
    // v2.17.31: 설정에서 잠금 화면을 다시 열 때 떠 있는 긴급 바도 키패드를 가리지 않게 위로
    var abPin = $('adBar');
    if (abPin && abPin.classList && abPin.classList.contains('is-urgent')) abPin.classList.add('is-over-splash');
    setAppCovered(true);
    setPinError('');
    refreshSplashPinUI();
    if (pinLockRemainingMs() > 0) schedulePinLockTick();
    try { if (sp && sp.focus) sp.focus(); } catch (e) {}
  }

  function trapSplashFocus(ev) {
    var sp = $('splash');
    if (!sp) return;
    var buttons = sp.querySelectorAll('button');
    var list = [];
    for (var i = 0; i < buttons.length; i++) {
      if (!buttons[i].hidden && !buttons[i].disabled) list.push(buttons[i]);
    }
    if (!list.length) return;
    var active = document.activeElement;
    var idx = list.indexOf(active);
    if (ev.shiftKey) {
      if (idx <= 0) { if (ev.preventDefault) ev.preventDefault(); list[list.length - 1].focus(); }
    } else if (idx < 0 || idx === list.length - 1) {
      if (ev.preventDefault) ev.preventDefault();
      list[0].focus();
    }
  }

  function onSplashKeydown(ev) {
    var sp = $('splash');
    if (!sp || sp.hidden || !ev) return;
    var k = ev.key;
    // v2.17.14: 잠금 화면 위에 긴급 버튼 사용 설명서가 열려 있으면 숫자 키·백스페이스를 막고 Esc 로 닫는다
    var gsheet = $('urgentGuideSheet');
    if (gsheet && !gsheet.hidden) {
      if (k === 'Escape') { if (ev.preventDefault) ev.preventDefault(); closeUrgentGuide(); }
      return;
    }
    // v2.13.1: 잠금 화면 위에 긴급 시트가 열려 있으면 숫자 키·백스페이스로 비밀번호가 찍히지 않게 막는다 (Esc만 닫기)
    var usheet = $('urgentSheet');
    if (usheet && !usheet.hidden) {
      if (k === 'Escape') { if (ev.preventDefault) ev.preventDefault(); closeUrgentSheet(); }
      return;
    }
    if (k === 'Tab') { trapSplashFocus(ev); return; }
    if (k === 'Escape') {
      if (pin.fromSettings) { if (ev.preventDefault) ev.preventDefault(); cancelPinChange(); }
      return;
    }
    if (k === 'Backspace') {
      if (ev.preventDefault) ev.preventDefault();
      pinKeyPress('del');
      return;
    }
    if (k && k.length === 1 && k >= '0' && k <= '9') pinKeyPress(k);
  }

  /* ------------------------------------------------------------------ *
   * v2.19.0 🙋 동네 심부름 — 요청 올리기 · 같은 지역 목록 · 수락/완료/취소
   *  · 공개 목록(list_errand_requests)에는 연락처·상세 주소가 없다 — has_phone·has_* boolean 만.
   *  · 수락(accept_errand_request)을 성공한 바로 그 라이더의 반환값으로만 phone·pickup_detail·
   *    dropoff_detail 을 받아 이 기기(localStorage)에 저장한다. (재접속해도 유지)
   *  · 요청자는 get_my_errand_contact 로 수락 라이더의 연락처(선택 입력)를 확인한다.
   *  · 결제·수수료 없음 — 앱은 연결만, 수고비는 당사자끼리 직접 거래.
   * ------------------------------------------------------------------ */

  function errandRandomToken(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 8);
  }

  function errandRequesterToken() {
    var t = '';
    try { t = String(window.localStorage.getItem(KEYS.errandRequester) || ''); } catch (e) { t = ''; }
    t = String(t || '').trim();
    if (t.length < 8) {
      t = errandRandomToken('req');
      try { window.localStorage.setItem(KEYS.errandRequester, t); } catch (e) {}
    }
    return t;
  }

  function errandRiderToken() {
    var t = '';
    try { t = String(window.localStorage.getItem(KEYS.errandRider) || ''); } catch (e) { t = ''; }
    t = String(t || '').trim();
    if (t.length < 8) {
      t = errandRandomToken('rid');
      try { window.localStorage.setItem(KEYS.errandRider, t); } catch (e) {}
    }
    return t;
  }

  function loadErrandMine() {
    var raw = readJSON(KEYS.errandMine, null);
    var out = { posted: {}, accepted: {} };
    if (raw && typeof raw === 'object') {
      if (raw.posted && typeof raw.posted === 'object') out.posted = raw.posted;
      if (raw.accepted && typeof raw.accepted === 'object') out.accepted = raw.accepted;
    }
    state.errandMine = out;
    return out;
  }

  function errandMine() {
    if (!state.errandMine) loadErrandMine();
    return state.errandMine;
  }

  function saveErrandMine() {
    writeJSON(KEYS.errandMine, errandMine());
  }

  function errandSeenMap() {
    var raw = readJSON(KEYS.errandSeen, null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) raw = {};
    return raw;
  }

  function saveErrandSeen(map) {
    var keys = [];
    for (var k in map) {
      if (Object.prototype.hasOwnProperty.call(map, k)) keys.push(k);
    }
    keys.sort(function (a, b) { return (Number(map[a]) || 0) - (Number(map[b]) || 0); });
    if (keys.length > ERRAND_SEEN_MAX) {
      var out = {};
      for (var i = keys.length - ERRAND_SEEN_MAX; i < keys.length; i++) out[keys[i]] = map[keys[i]];
      map = out;
    }
    writeJSON(KEYS.errandSeen, map);
  }

  function markErrandSeenId(id, notifyNative) {
    var key = String(id || '').trim();
    if (!key) return false;
    var map = errandSeenMap();
    if (map[key]) return false;
    map[key] = Date.now();
    saveErrandSeen(map);
    if (notifyNative && riderNativePlugin()) {
      try { riderNativeCall('markErrandSeen', { id: key }); } catch (e) {}
    }
    return true;
  }

  function errandInScope(region) {
    var viewer = viewerRegionScope();
    if (!viewer) return true;   // 전국
    var scope = regionScopeOf(region);
    if (!scope) return true;
    return scope === viewer;
  }

  function errandIsActive(e, now) {
    if (!e) return false;
    if (e.status !== 'open' && e.status !== 'accepted') return false;
    var exp = Date.parse(e.expires_at || '');
    if (isFinite(exp) && exp <= (Number(now) || Date.now())) return false;
    return true;
  }

  function errandRemainingText(expiresAt, now) {
    var exp = Date.parse(expiresAt || '');
    var t = Number(now) || Date.now();
    if (!isFinite(exp)) return '';
    var left = exp - t;
    if (left <= 0) return '만료됨';
    var min = Math.ceil(left / 60000);
    if (min >= 60) {
      var h = Math.floor(min / 60), mm = min % 60;
      return '남은 시간 ' + h + '시간' + (mm ? ' ' + mm + '분' : '');
    }
    return '남은 시간 ' + min + '분';
  }

  function errandAgoText(createdAt, now) {
    var t0 = Date.parse(createdAt || '');
    var t = Number(now) || Date.now();
    if (!isFinite(t0)) return '';
    var min = Math.max(0, Math.floor((t - t0) / 60000));
    if (min < 1) return '방금 전';
    if (min < 60) return min + '분 전';
    var h = Math.floor(min / 60);
    if (h < 24) return h + '시간 전';
    return Math.floor(h / 24) + '일 전';
  }

  function errandAlertSpeech(e) {
    if (!e) return '';
    var who = String(e.pickup || e.region || '동네');
    var fee = X.formatWon(e.fee_krw || 0);
    if (e.vehicle_type === 'car') return '딩동! 차량 필요한 심부름이 왔어요! ' + who + '에서 수고비 ' + fee + '.';
    return '딩동! 새 심부름 요청이 왔어요. ' + who + '에서 수고비 ' + fee + '.';
  }

  function errandFindById(id) {
    var key = String(id || '');
    var list = state.errands || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === key) return list[i];
    }
    return null;
  }

  function errandVisibleList() {
    var list = state.errands || [];
    var now = Date.now();
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!errandIsActive(e, now)) continue;
      if (state.errandFilter === 'car' && e.vehicle_type !== 'car') continue;
      out.push(e);
    }
    return out;
  }

  function errandEl(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function errandPhoneDigits(p) {
    return String(p || '').replace(/[^0-9+]/g, '');
  }

  function errandTmapHref(place) {
    var q = String(place || '').trim();
    if (!q) return '#';
    var links = X.mapLinks(q);
    if (!links) return '#';
    var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    if (/android/i.test(ua)) return links.tmapApp || links.tmap;
    if (/iphone|ipad|ipod/i.test(ua)) return links.tmap;
    return links.tmap;
  }

  function errandOpenTmap(place) {
    var q = String(place || '').trim();
    if (!q) { toast('안내할 주소가 없어요.'); return; }
    var href = errandTmapHref(q);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { navigator.clipboard.writeText(q).then(function () {}, function () {}); } catch (e) {}
    }
    toast('티맵으로 길 안내를 열어요');
    try { window.location.href = href; } catch (e2) {}
  }

  function errandAnchor(text, href, cls, tmapKind, id) {
    var a = document.createElement('a');
    a.className = 'btn ' + cls;
    a.setAttribute('href', href || '#');
    a.textContent = text;
    if (tmapKind) a.setAttribute('data-errand-tmap', tmapKind);
    a.setAttribute('data-errand-id', id);
    return a;
  }

  // v2.25.8: 심부름 카드·상세 화면이 함께 쓰는 동작/비공개 정보 묶음 (수락 확인 상자 · 티맵 · 전화 · 문자 · 완료 · 취소)
  //   · 같은 함수를 목록 카드와 상세 화면이 같이 써서 두 화면의 동작이 100% 같다 — 수락·완료·취소 뒤 다시 그리면 양쪽 모두 바로 반영된다.
  function errandStatusNodes(e) {
    var mine = errandMine();
    var mAccepted = mine.accepted[e.id] || null;
    var mPosted = mine.posted[e.id] || null;
    var isMineAccepted = !!mAccepted;
    var isMinePosted = !!mPosted;
    var out = [];

    if (isMineAccepted) {
      // 내가 수락한 심부름 — 비공개 정보(연락처·상세 주소) + 원탭 4종(티맵 2 · 전화 · 문자) + 완료
      var rec = mAccepted;
      var pTarget = rec.pickup_detail || e.pickup;
      var dTarget = rec.dropoff_detail || e.dropoff;
      var box = errandEl('div', 'errand-private errand-accepted-box');
      box.appendChild(errandEl('p', 'errand-private-badge', '🔒 수락했어요 — 수락한 라이더에게만 보여요'));
      box.appendChild(errandEl('p', 'errand-contact', '📞 요청자 연락처: ' + (rec.phone || '없음')));
      box.appendChild(errandEl('p', 'errand-detail-line', '📍 출발: ' + pTarget + (rec.pickup_detail ? '' : ' (상세 주소 없음 · 동 이름으로 안내)')));
      box.appendChild(errandEl('p', 'errand-detail-line', '📍 도착: ' + dTarget + (rec.dropoff_detail ? '' : ' (상세 주소 없음 · 동 이름으로 안내)')));

      var copyBtn = errandEl('button', 'btn btn-ghost btn-small errand-copy-btn', '📋 주소·연락처 복사');
      copyBtn.type = 'button';
      copyBtn.setAttribute('data-errand-copy', e.id);
      box.appendChild(copyBtn);

      var actions = errandEl('div', 'errand-actions');
      actions.appendChild(errandAnchor('🗺️ 출발 티맵', errandTmapHref(pTarget), 'errand-action-btn is-tmap', 'pickup', e.id));
      actions.appendChild(errandAnchor('🗺️ 도착 티맵', errandTmapHref(dTarget), 'errand-action-btn is-tmap', 'dropoff', e.id));
      if (rec.phone) {
        actions.appendChild(errandAnchor('📞 전화 걸기', 'tel:' + errandPhoneDigits(rec.phone), 'errand-action-btn is-call', '', e.id));
        actions.appendChild(errandAnchor('💬 문자', 'sms:' + errandPhoneDigits(rec.phone), 'errand-action-btn is-sms', '', e.id));
      }
      var doneBtn = errandEl('button', 'btn btn-primary errand-action-btn is-done is-accepted-done', '✅ 완료');
      doneBtn.type = 'button';
      doneBtn.setAttribute('data-errand-complete', e.id);
      actions.appendChild(doneBtn);
      box.appendChild(actions);
      out.push(box);
    } else if (isMinePosted) {
      // 내가 올린 심부름 — 취소/완료 + 수락 라이더 연락처(요청자만 확인)
      var prec = mPosted;
      var pbox = errandEl('div', 'errand-private errand-posted-box');
      pbox.appendChild(errandEl('p', 'errand-private-badge', '🔒 내가 올린 심부름 — 수락한 라이더에게만 보여요'));
      if (prec.phone) pbox.appendChild(errandEl('p', 'errand-contact', '📞 내 연락처: ' + prec.phone));
      if (prec.pickup_detail) pbox.appendChild(errandEl('p', 'errand-detail-line', '📍 출발: ' + prec.pickup_detail));
      if (prec.dropoff_detail) pbox.appendChild(errandEl('p', 'errand-detail-line', '📍 도착: ' + prec.dropoff_detail));
      if (e.status === 'accepted' && (prec.rider_name || prec.rider_phone)) {
        // v2.24.0: 요청자 화면에만 보이는 수락 라이더 이름·전화 (이름 없으면 번호만 · 번호 없으면 이름만)
        var riderLine = '🏍️ 수락한 라이더: ';
        if (prec.rider_name) riderLine += prec.rider_name;
        if (prec.rider_name && prec.rider_phone) riderLine += ' · ';
        if (prec.rider_phone) riderLine += prec.rider_phone;
        pbox.appendChild(errandEl('p', 'errand-contact', riderLine));
        if (prec.rider_phone) {
          var ract = errandEl('div', 'errand-actions');
          ract.appendChild(errandAnchor('📞 라이더에게 전화', 'tel:' + errandPhoneDigits(prec.rider_phone), 'errand-action-btn is-call', '', e.id));
          ract.appendChild(errandAnchor('💬 문자', 'sms:' + errandPhoneDigits(prec.rider_phone), 'errand-action-btn is-sms', '', e.id));
          pbox.appendChild(ract);
        }
      } else if (e.status === 'accepted') {
        pbox.appendChild(errandEl('p', 'hint errand-rider-note', '라이더가 수락했어요. 라이더가 이름·연락처를 남기면 여기에 보여요.'));
      }
      var pact = errandEl('div', 'errand-actions');
      var cancelBtn = errandEl('button', 'btn btn-danger errand-action-btn is-cancel', '❌ 요청 취소');
      cancelBtn.type = 'button';
      cancelBtn.setAttribute('data-errand-cancel', e.id);
      pact.appendChild(cancelBtn);
      var pdone = errandEl('button', 'btn btn-primary errand-action-btn is-done', '✅ 완료');
      pdone.type = 'button';
      pdone.setAttribute('data-errand-complete', e.id);
      pact.appendChild(pdone);
      pbox.appendChild(pact);
      out.push(pbox);
    } else if (e.status === 'open') {
      if (state.errandAcceptConfirmId === e.id) {
        var conf = errandEl('div', 'errand-confirm');
        conf.appendChild(errandEl('p', 'errand-confirm-text', '수락하면 요청자 연락처와 상세 주소가 보이고 직접 전화할 수 있어요.'));
        // v2.24.0: 내 이름 · 전화번호 — 저장해 둔 값이 있으면 미리 채워 두고, 없을 때만 여기서 한 번 물어보고 저장한다
        var rn = document.createElement('input');
        rn.id = 'errandRiderNameInput';
        rn.className = 'text-input errand-rider-name';
        rn.type = 'text';
        rn.maxLength = 30;
        rn.setAttribute('maxlength', '30');
        rn.setAttribute('placeholder', '내 이름 (요청자에게 보여요)');
        rn.value = myRiderName();
        state.errandRiderNameEl = rn;
        conf.appendChild(rn);
        var rp = document.createElement('input');
        rp.id = 'errandRiderPhoneInput';
        rp.className = 'text-input errand-rider-phone';
        rp.type = 'tel';
        rp.maxLength = 30;
        rp.setAttribute('maxlength', '30');
        rp.setAttribute('inputmode', 'tel');
        rp.setAttribute('placeholder', '내 연락처 (선택) — 요청자가 확인해요');
        rp.value = myRiderPhone();
        state.errandRiderPhoneEl = rp;
        conf.appendChild(rp);
        var crow = errandEl('div', 'errand-confirm-actions');
        var yes = errandEl('button', 'btn btn-primary errand-action-btn is-accept-yes', '🤝 수락하기');
        yes.type = 'button';
        yes.setAttribute('data-errand-accept-yes', e.id);
        crow.appendChild(yes);
        var no = errandEl('button', 'btn btn-ghost errand-action-btn is-accept-no', '취소');
        no.type = 'button';
        no.setAttribute('data-errand-accept-no', e.id);
        crow.appendChild(no);
        conf.appendChild(crow);
        out.push(conf);
      } else {
        var act = errandEl('div', 'errand-actions');
        var ab = errandEl('button', 'btn btn-primary errand-action-btn is-accept', '🤝 심부름 수락');
        ab.type = 'button';
        ab.setAttribute('data-errand-accept', e.id);
        act.appendChild(ab);
        out.push(act);
      }
    } else if (e.status === 'accepted') {
      out.push(errandEl('p', 'hint errand-taken', '다른 라이더가 수락했어요.'));
    }
    return out;
  }

  function buildErrandCard(e, opts) {
    var now = Date.now();
    var detail = !!(opts && opts.detail);   // v2.25.8: true 면 상세 화면용(카드 탭 안내 없음)
    var card = errandEl(detail ? 'div' : 'article', 'errand-card is-' + e.status + (e.vehicle_type === 'car' ? ' is-car' : '') + (detail ? ' errand-detail-card' : ''));
    card.setAttribute('data-id', e.id);
    if (!detail) {
      // v2.25.8: 카드를 탭하면 그 심부름 상세 화면으로 (버튼·입력칸·링크는 각자 동작)
      card.setAttribute('data-errand-card', e.id);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
    }

    var head = errandEl('div', 'errand-card-head');
    head.appendChild(errandEl('span', 'errand-badge ' + (e.status === 'accepted' ? 'is-accepted' : 'is-open'), e.status === 'accepted' ? '진행 중' : '대기 중'));
    if (e.vehicle_type === 'car') head.appendChild(errandEl('span', 'errand-badge is-vehicle is-car', '🚗 차량 필요'));
    else if (e.vehicle_type === 'bike') head.appendChild(errandEl('span', 'errand-badge is-vehicle', '🏍️ 오토바이'));
    if (e.region) head.appendChild(errandEl('span', 'errand-region', e.region));
    card.appendChild(head);

    card.appendChild(errandEl('strong', 'errand-route', e.pickup + ' → ' + e.dropoff));
    card.appendChild(errandEl('p', 'errand-body', e.body));

    var feeLine = errandEl('div', 'errand-fee-line');
    feeLine.appendChild(errandEl('strong', 'errand-fee', '수고비 ' + X.formatWon(e.fee_krw)));
    if (e.distance_km !== null && e.distance_km !== undefined) {
      feeLine.appendChild(errandEl('span', 'errand-distance', '(실거리 ' + Number(e.distance_km).toFixed(1) + 'km)'));
    }
    card.appendChild(feeLine);

    card.appendChild(errandEl('p', 'hint errand-meta', [errandAgoText(e.created_at, now), errandRemainingText(e.expires_at, now)].filter(Boolean).join(' · ')));

    var nodes = errandStatusNodes(e);
    for (var i = 0; i < nodes.length; i++) card.appendChild(nodes[i]);

    if (!detail) card.appendChild(errandEl('p', 'hint errand-open-detail', '👆 카드를 누르면 자세히 볼 수 있어요 ›'));
    return card;
  }

  function updateErrandBadge() {
    var b = $('homeErrandBadge');
    if (!b) return;
    var list = state.errands || [];
    var now = Date.now();
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].status === 'open' && errandIsActive(list[i], now) && errandInScope(list[i].region)) n++;
    }
    b.hidden = n === 0;
    b.textContent = String(n);
  }

  function renderErrandList() {
    var box = $('errandList');
    var empty = $('errandListEmpty');
    var status = $('errandListStatus');
    var scopeEl = $('errandListScope');
    var rawCity = String(state.settings.city || '').trim();
    if (scopeEl) scopeEl.textContent = rawCity ? ('📍 ' + rawCity + ' · 같은 지역 심부름') : '📍 전국 심부름';
    var list = errandVisibleList();
    if (box) {
      box.textContent = '';
      for (var i = 0; i < list.length; i++) box.appendChild(buildErrandCard(list[i]));
    }
    if (empty) {
      empty.hidden = list.length > 0;
      if (!list.length) {
        if (!cloudConfigured()) empty.textContent = '서버 연결 후에 같은 지역 심부름을 볼 수 있어요.';
        else if (state.errandFilter === 'car') empty.textContent = '🚗 차량이 필요한 심부름이 아직 없어요. [전체]를 눌러 보세요.';
        else empty.textContent = '아직 같은 지역에 올라온 심부름이 없어요. ✍️ 요청 올리기로 첫 요청을 올려 보세요.';
      }
    }
    if (status) status.textContent = state.errandBusy ? '불러오는 중…' : (list.length ? ('심부름 ' + list.length + '건') : '');
    var fchips = document.querySelectorAll('#errandVehicleFilter .chip');
    for (var j = 0; j < fchips.length; j++) {
      var on = fchips[j].getAttribute('data-errandfilter') === (state.errandFilter || 'all');
      fchips[j].classList.toggle('is-active', on);
      fchips[j].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    updateErrandBadge();
    if (state.errandDetailId) renderErrandDetail();   // v2.25.8: 상세 화면도 같은 목록으로 다시 그린다(수락·완료·변경 바로 반영)
  }

  /* ───────────────────────── v2.25.8 🙋 심부름 상세 보기 화면 ─────────────────────────
   *  · 목록 카드(또는 상단 팝업 딥링크)를 탭하면 #errandSheet 안 #errandDetailPanel 이 열리고
   *    그 심부름의 내용 전체(지역 · 출발 → 도착 · 할 일 · 수고비 · 이동수단 · 올라온 시각·남은 시간 · 상태)와
   *    카드와 똑같은 동작(수락 확인 상자 · 티맵 · 전화 · 문자 · 완료 · 취소 · 라이더 이름·전화)이 보인다.
   *  · 닫기(← 목록으로)나 뒤로 가기(__rvHandleBack)는 목록으로 돌아온다. */
  function renderErrandDetail() {
    var panel = $('errandDetailPanel');
    var body = $('errandDetailBody');
    if (!panel || !body) return false;
    var id = state.errandDetailId;
    if (!id || state.errandSub !== 'detail') { panel.hidden = true; return false; }
    var e = errandFindById(id);
    if (!e) {
      // 완료·취소·만료로 목록에서 사라졌으면 목록으로 돌아간다 (남은 상세 내용도 비운다)
      state.errandDetailId = '';
      state.errandAcceptConfirmId = '';
      state.errandRiderNameEl = null;
      state.errandRiderPhoneEl = null;
      body.textContent = '';
      setErrandSub('list');
      return false;
    }
    body.textContent = '';
    body.appendChild(buildErrandCard(e, { detail: true }));
    panel.hidden = false;
    return true;
  }

  function openErrandDetail(id) {
    var key = String(id || '');
    if (!key) return false;
    var e = errandFindById(key);
    if (!e) return false;
    state.errandDetailId = key;
    state.errandAcceptConfirmId = '';
    state.errandRiderNameEl = null;
    state.errandRiderPhoneEl = null;
    var sheet = $('errandSheet');
    if (sheet) sheet.hidden = false;
    setErrandSub('detail');
    return true;
  }

  function closeErrandDetail() {
    state.errandDetailId = '';
    state.errandAcceptConfirmId = '';
    state.errandRiderNameEl = null;
    state.errandRiderPhoneEl = null;
    var body = $('errandDetailBody');
    if (body) body.textContent = '';
    setErrandSub('list');
    renderErrandList();
  }


  function maybeAlertNewErrands(list, opts) {
    var now = Date.now();
    var seen = errandSeenMap();
    var mine = errandMine();
    var fresh = [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!errandIsActive(e, now)) continue;
      if (e.status !== 'open') continue;
      if (!errandInScope(e.region)) continue;
      if (mine.posted[e.id] || mine.accepted[e.id]) continue;
      if (seen[e.id]) continue;
      fresh.push(e);
    }
    if (!state.errandSeenInit) {
      state.errandSeenInit = true;
      for (var a = 0; a < list.length; a++) markErrandSeenId(list[a].id, true);
      return;
    }
    if (!fresh.length) {
      for (var b = 0; b < list.length; b++) markErrandSeenId(list[b].id, true);
      return;
    }
    fresh.sort(function (x, y) { return (Date.parse(y.created_at) || 0) - (Date.parse(x.created_at) || 0); });
    var top = fresh[0];
    for (var c = 0; c < fresh.length; c++) markErrandSeenId(fresh[c].id, true);
    for (var d = 0; d < list.length; d++) markErrandSeenId(list[d].id, true);
    if (opts && opts.noAlert) return;
    if (!alertsOn()) return;   // v2.19.1: 🔕 알림 끄기 — 새 심부름이어도 토스트·TTS 없음 (목록·뱃지는 그대로 갱신)
    var msg = errandAlertSpeech(top);
    // v2.19.2: 하단 토스트 대신 상단 큰 배너(#topNotifyBanner)로 10초 표시 — TTS 는 speechText 로 정확히 1회
    var car = top.vehicle_type === 'car';
    showTopNotification({
      category: car ? '🚗 차량 심부름' : '🙋 동네 심부름',
      region: '',
      body: String(top.pickup || '') + ' → ' + String(top.dropoff || '') + ' · 수고비 ' + X.formatWon(top.fee_krw || 0)
    }, { source: 'errand', kind: 'errand', errandCar: car, errandBody: String(top.body || ''), speechText: msg, osTag: 'rider-voice-errand' });
  }

  async function loadErrands(opts) {
    opts = opts || {};
    if (!cloudConfigured()) {
      state.errands = [];
      state.errandLoaded = true;
      renderErrandList();
      if (!opts.silent) toast('서버 연결 후에 심부름을 볼 수 있어요.');
      return;
    }
    state.errandBusy = true;
    var res = await supaFetch(C.listErrandRequestsRequest(cloudConfig(), 30));
    state.errandBusy = false;
    if (!res.ok) {
      if (!opts.silent) toast('심부름 목록을 불러오지 못했어요: ' + C.apiErrorMessage(res.status, res.json));
      renderErrandList();
      if (state.pendingErrandDetailAfterLoad) settlePendingErrandDetail();
      return;
    }
    var list = C.parseErrandRequests(res.json);
    var now = Date.now();
    var ids = {};
    var inScope = [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      ids[e.id] = true;
      if (errandIsActive(e, now) && errandInScope(e.region)) inScope.push(e);
    }
    var mine = errandMine();
    var changed = false;
    // 6시간 지난 내 기록만 정리 (완료·취소는 completeErrand·cancelErrand 가 바로 지운다 — 목록에 안 보여도 수락 연락처는 유지)
    var pruneBefore = now - 6 * 60 * 60 * 1000;
    for (var pid in mine.posted) {
      if (!Object.prototype.hasOwnProperty.call(mine.posted, pid)) continue;
      var pt = Date.parse((mine.posted[pid] && mine.posted[pid].created_at) || '');
      if (!ids[pid] && isFinite(pt) && pt < pruneBefore) { delete mine.posted[pid]; changed = true; }
    }
    for (var aid in mine.accepted) {
      if (!Object.prototype.hasOwnProperty.call(mine.accepted, aid)) continue;
      var at = Date.parse((mine.accepted[aid] && (mine.accepted[aid].accepted_at || mine.accepted[aid].created_at)) || '');
      if (!ids[aid] && isFinite(at) && at < pruneBefore) { delete mine.accepted[aid]; changed = true; }
    }
    // 내가 올린 심부름이 수락됐고 라이더 연락처가 없으면 요청자 토큰으로 확인 (양방향 연결)
    var contacts = [];
    for (var j = 0; j < list.length && contacts.length < 3; j++) {
      var row = list[j];
      var pr = mine.posted[row.id];
      if (pr && row.status === 'accepted' && !pr.rider_phone && !pr.rider_name) contacts.push(row.id);
    }
    for (var k = 0; k < contacts.length; k++) {
      var cid = contacts[k];
      var prec = mine.posted[cid];
      var creq = C.getMyErrandContactRequest(cloudConfig(), cid, (prec && prec.requester_token) || '');
      if (!creq) continue;
      var cres = await supaFetch(creq);
      if (cres.ok && Array.isArray(cres.json) && cres.json.length) {
        var rphone = String(cres.json[0].rider_phone || '').trim();
        var rname = String(cres.json[0].rider_name || '').trim();   // v2.24.0: 요청자 본인 토큰에만 내려오는 라이더 이름
        if (rphone && prec && !prec.rider_phone) { prec.rider_phone = rphone; changed = true; }
        if (rname && prec && !prec.rider_name) { prec.rider_name = rname; changed = true; }
      }
    }
    if (changed) saveErrandMine();
    state.errands = inScope;
    state.errandLoaded = true;
    renderErrandList();
    maybeAlertNewErrands(inScope, opts);
    settlePendingErrandDetail();   // v2.25.8: 딥링크로 기다리던 심부름이 들어왔으면 상세 화면으로
  }

  // v2.25.8: 상단 팝업 딥링크로 열려고 기다리던 심부름 — 목록 조회가 끝나면 찾아서 상세로 연다 · 없으면 목록에 안내
  function settlePendingErrandDetail() {
    var id = state.pendingErrandDetailAfterLoad;
    if (!id) return false;
    if (errandFindById(id)) {
      state.pendingErrandDetailAfterLoad = '';
      return openErrandDetail(id);
    }
    state.pendingErrandDetailAfterLoad = '';
    setErrandSub('list');
    toast('심부름을 찾지 못했어요 — 목록을 보여드려요');
    return false;
  }

  function findErrandAttrTarget(node, attr) {
    var cur = node;
    for (var i = 0; i < 8 && cur && cur.getAttribute; i++) {
      if (cur.getAttribute(attr) !== null) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  async function acceptErrand(id) {
    var e = errandFindById(id);
    if (!e) return;
    if (!cloudConfigured()) { toast('서버 연결 후에 수락할 수 있어요.'); return; }
    var riderNameEl = state.errandRiderNameEl;
    var riderPhoneEl = state.errandRiderPhoneEl;
    var riderName = riderNameClean(riderNameEl ? riderNameEl.value : '');
    var rawPhone = String((riderPhoneEl && riderPhoneEl.value) || '').trim();
    var riderPhone = rawPhone ? riderPhoneClean(rawPhone) : '';
    if (rawPhone && !riderPhone) { toast('전화번호를 다시 확인해 주세요 (예: 010-1234-5678)'); return; }   // 잘못된 번호면 확인 상자를 그대로 둔다
    state.errandRiderPhoneEl = null;
    state.errandRiderNameEl = null;
    // v2.24.0: 수락 확인 상자에서 처음 적은 이름·번호는 이 기기에 저장해 다음부터 자동으로 채운다
    if ((riderName && riderName !== myRiderName()) || (riderPhone && riderPhone !== myRiderPhone())) {
      state.settings.myName = riderName || myRiderName();
      state.settings.myPhone = riderPhone || myRiderPhone();
      saveSettings();
      updateRiderInfoUI();
    }
    var req = C.acceptErrandRequest(cloudConfig(), id, errandRiderToken(), riderPhone, riderName);
    if (!req) return;
    state.errandAcceptConfirmId = '';
    var res = await supaFetch(req);
    if (!res.ok) {
      var emsg = (res.json && res.json.message) || C.apiErrorMessage(res.status, res.json);
      toast('수락하지 못했어요: ' + emsg);
      renderErrandList();
      return;
    }
    var rows = C.parsePrivateErrandRows(res.json);
    if (!rows.length) {
      toast('이미 다른 라이더가 받았어요!');
      renderErrandList();
      loadErrands({ silent: true });
      return;
    }
    var row = rows[0];
    var mine = errandMine();
    mine.accepted[id] = {
      id: id,
      region: row.region,
      pickup: row.pickup,
      dropoff: row.dropoff,
      pickup_detail: row.pickup_detail,
      dropoff_detail: row.dropoff_detail,
      phone: row.phone,
      body: row.body,
      fee_krw: row.fee_krw,
      distance_km: row.distance_km,
      vehicle_type: row.vehicle_type,
      accepted_at: new Date().toISOString(),
      created_at: row.created_at,
      expires_at: row.expires_at
    };
    saveErrandMine();
    state.errands = (state.errands || []).map(function (x) {
      if (x.id !== id) return x;
      return Object.assign({}, x, { status: 'accepted', has_phone: true, has_pickup_detail: !!row.pickup_detail, has_dropoff_detail: !!row.dropoff_detail });
    });
    markErrandSeenId(id, true);
    renderErrandList();
    toast('🤝 심부름을 수락했어요! 연락처와 상세 주소가 보여요.');
  }

  async function completeErrand(id) {
    var mine = errandMine();
    var token = '';
    if (mine.accepted[id]) token = errandRiderToken();
    else if (mine.posted[id]) token = mine.posted[id].requester_token || errandRequesterToken();
    if (!token) { toast('내가 수락하거나 올린 심부름만 완료할 수 있어요.'); return; }
    if (!cloudConfigured()) { toast('서버 연결 후에 완료할 수 있어요.'); return; }
    var req = C.completeErrandRequest(cloudConfig(), id, token);
    if (!req) return;
    var res = await supaFetch(req);
    if (!res.ok) {
      toast('완료하지 못했어요: ' + C.apiErrorMessage(res.status, res.json));
      return;
    }
    if (res.json !== true) {
      toast('이미 끝났거나 내 심부름이 아니에요.');
      loadErrands({ silent: true });
      return;
    }
    delete mine.accepted[id];
    delete mine.posted[id];
    saveErrandMine();
    state.errands = (state.errands || []).filter(function (x) { return x.id !== id; });
    renderErrandList();
    toast('✅ 심부름을 완료했어요');
  }

  async function cancelErrand(id) {
    var mine = errandMine();
    var rec = mine.posted[id];
    if (!rec) { toast('내가 올린 심부름만 취소할 수 있어요.'); return; }
    if (!cloudConfigured()) { toast('서버 연결 후에 취소할 수 있어요.'); return; }
    var req = C.cancelErrandRequest(cloudConfig(), id, rec.requester_token || errandRequesterToken());
    if (!req) return;
    var res = await supaFetch(req);
    if (!res.ok) {
      toast('취소하지 못했어요: ' + C.apiErrorMessage(res.status, res.json));
      return;
    }
    if (res.json !== true) {
      toast('이미 끝났거나 내 심부름이 아니에요.');
      loadErrands({ silent: true });
      return;
    }
    delete mine.posted[id];
    saveErrandMine();
    state.errands = (state.errands || []).filter(function (x) { return x.id !== id; });
    renderErrandList();
    toast('❌ 심부름 요청을 취소했어요');
  }

  function copyErrandDetails(id) {
    var e = errandFindById(id);
    var rec = errandMine().accepted[id];
    if (!e || !rec) return;
    var lines = [];
    lines.push('🙋 동네 심부름: ' + e.pickup + ' → ' + e.dropoff);
    lines.push('출발: ' + (rec.pickup_detail || e.pickup));
    lines.push('도착: ' + (rec.dropoff_detail || e.dropoff));
    if (rec.phone) lines.push('요청자 연락처: ' + rec.phone);
    copyToClipboard(lines.join('\n'));
    toast('주소와 연락처를 복사했어요');
  }

  function onErrandListClick(ev) {
    var t = ev && ev.target;
    if (!t) return;
    var el;
    el = findErrandAttrTarget(t, 'data-errand-accept');
    if (el) { state.errandAcceptConfirmId = el.getAttribute('data-errand-accept'); renderErrandList(); return; }
    el = findErrandAttrTarget(t, 'data-errand-accept-no');
    if (el) { state.errandAcceptConfirmId = ''; renderErrandList(); return; }
    el = findErrandAttrTarget(t, 'data-errand-accept-yes');
    if (el) { acceptErrand(el.getAttribute('data-errand-accept-yes')); return; }
    el = findErrandAttrTarget(t, 'data-errand-complete');
    if (el) { completeErrand(el.getAttribute('data-errand-complete')); return; }
    el = findErrandAttrTarget(t, 'data-errand-cancel');
    if (el) { cancelErrand(el.getAttribute('data-errand-cancel')); return; }
    el = findErrandAttrTarget(t, 'data-errand-copy');
    if (el) { copyErrandDetails(el.getAttribute('data-errand-copy')); return; }
    el = findErrandAttrTarget(t, 'data-errand-tmap');
    if (el) {
      if (ev.preventDefault) ev.preventDefault();
      var kind = el.getAttribute('data-errand-tmap');
      var id = el.getAttribute('data-errand-id');
      var e = errandFindById(id);
      var rec = errandMine().accepted[id] || {};
      var place = kind === 'pickup' ? (rec.pickup_detail || (e && e.pickup) || '') : (rec.dropoff_detail || (e && e.dropoff) || '');
      errandOpenTmap(place);
      return;
    }
    // v2.25.8: 카드(버튼·입력칸·링크가 아닌 부분)를 탭하면 그 심부름 상세 화면으로
    if (state.errandAcceptConfirmId) return;   // 수락 확인 상자를 보는 중이면 카드 탭으로 넘기지 않는다
    var tag = (t.tagName ? String(t.tagName).toUpperCase() : '');
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'A' || tag === 'BUTTON' || tag === 'LABEL') return;
    el = findErrandAttrTarget(t, 'data-errand-card');
    if (el) { openErrandDetail(el.getAttribute('data-errand-card')); return; }
  }

  /* ───────────────────────── v2.25.8 🙋 상단 팝업 탭 → 그 심부름 상세 화면 직행 (딥링크) ─────────────────────────
   *  · Android: 상단 심부름 팝업 탭 → MainActivity 가 EXTRA_OPEN_ERRAND(id) 를 받아
   *     ① window.__rvOpenErrand(id) 로 바로(앱이 이미 열려 있으면)
   *     ② RiderNativePlugin 대기값 → RiderNative.consumePendingOpen() (콜드 스타트·복귀 때)
   *  · PIN 잠금 화면(#splash)이면 잠금을 푼 순간 바로 연다 · 목록에 아직 없으면 서버 조회 뒤 열고, 못 찾으면 목록에 안내(폴백). */
  function isErrandDeepLinkDuplicate(id) {
    var now = Date.now();
    if (state.lastDeepLinkId === id && (now - state.lastDeepLinkAt) < 3000) return true;
    state.lastDeepLinkId = id;
    state.lastDeepLinkAt = now;
    return false;
  }

  function maybeOpenErrandDeepLink(rawId) {
    var id = String(rawId || '').trim();
    if (!id) return false;
    if (splashVisible()) { state.pendingOpenErrand = id; return true; }   // PIN 잠금 화면이면 풀고 난 뒤에
    if (isErrandDeepLinkDuplicate(id)) return true;
    if (errandFindById(id)) return openErrandDetail(id);
    // 목록에 아직 없음 — #errandSheet 목록을 보여 주고, 서버 조회 뒤 그 심부름이 들어오면 상세로 전환한다
    var sheet = $('errandSheet');
    if (sheet) sheet.hidden = false;
    state.errandDetailId = '';
    state.pendingErrandDetailAfterLoad = id;
    setErrandSub('list');
    renderErrandList();
    if (cloudConfigured()) loadErrands({ silent: true });
    else settlePendingErrandDetail();   // 서버 없음 → 못 찾음 안내 + 목록 폴백
    return true;
  }

  function flushPendingErrandOpen() {
    var id = state.pendingOpenErrand;
    if (!id) return false;
    state.pendingOpenErrand = '';
    return maybeOpenErrandDeepLink(id);
  }

  function consumeNativeErrandOpen() {
    if (!riderNativePlugin()) return;
    riderNativeCall('consumePendingOpen', {}).then(function (res) {
      var id = res && res.errandId ? String(res.errandId) : '';
      if (id) maybeOpenErrandDeepLink(id);
    }, function () {});
  }

  try {
    window.__rvOpenErrand = function (id) {
      try { return maybeOpenErrandDeepLink(id); } catch (e) { return false; }
    };
  } catch (e) {}

  /* ── 실거리 추천 수고비 (Nominatim → OSRM · 요청자가 버튼을 누를 때만) ── */
  function errandPublicPlace(text) {
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    // 동·호수·번지·층 같은 상세 숫자는 지오코딩 질의에서 뺀다 (개인정보 보호)
    s = s.replace(/\s*\d+\s*동(\s*\d+\s*호)?/g, '')
      .replace(/\s*\d+\s*호/g, '')
      .replace(/\s*\d+\s*층/g, '')
      .replace(/\s*\d+\s*번지/g, '')
      .replace(/\s*\d+\s*-\s*\d+/g, '');
    var tokens = s.split(' ').filter(Boolean);
    if (tokens.length > 3) tokens = tokens.slice(0, 3);
    return tokens.join(' ').trim();
  }

  function errandGeocodeQuery(region, place) {
    var p = errandPublicPlace(place);
    var r = String(region || '').trim();
    if (!p) return '';
    if (r && p.indexOf(r) !== 0) return r + ' ' + p;
    return p;
  }

  function fetchJsonWithTimeout(url, opts, timeoutMs) {
    if (!url) return Promise.resolve(null);
    return new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; resolve(null); } }, timeoutMs || ERRAND_GEO_TIMEOUT_MS);
      Promise.resolve().then(function () { return fetch(url, opts); }).then(function (res) {
        if (!res || !res.ok) { if (!done) { done = true; try { clearTimeout(timer); } catch (e) {} resolve(null); } return; }
        return res.json().then(function (j) {
          if (!done) { done = true; try { clearTimeout(timer); } catch (e) {} resolve(j); }
        }, function () {
          if (!done) { done = true; try { clearTimeout(timer); } catch (e) {} resolve(null); }
        });
      }).catch(function () {
        if (!done) { done = true; try { clearTimeout(timer); } catch (e) {} resolve(null); }
      });
    });
  }

  async function recommendErrandFee() {
    var status = $('errandFeeStatus');
    var btn = $('errandFeeRecommendBtn');
    if (btn && btn.disabled) return;
    var region = String(($('errandRegion') && $('errandRegion').value) || '').trim();
    var pickupFull = String(($('errandPickupDetail') && $('errandPickupDetail').value) || '').trim() || String(($('errandPickup') && $('errandPickup').value) || '').trim();
    var dropoffFull = String(($('errandDropoffDetail') && $('errandDropoffDetail').value) || '').trim() || String(($('errandDropoff') && $('errandDropoff').value) || '').trim();
    if (!pickupFull || !dropoffFull) {
      if (status) status.textContent = '출발·도착을 먼저 적어 주세요.';
      toast('출발·도착을 먼저 적어 주세요');
      return;
    }
    var q1 = errandGeocodeQuery(region, pickupFull);
    var q2 = errandGeocodeQuery(region, dropoffFull);
    if (btn) { btn.disabled = true; btn.textContent = '📏 실거리 계산 중…'; }
    if (status) status.textContent = '출발·도착 위치를 찾아 도로 실거리를 재는 중…';
    try {
      var h1 = await fetchJsonWithTimeout(C.errandGeocodeUrl(q1), null, ERRAND_GEO_TIMEOUT_MS);
      var hit1 = C.parseGeocodeHit(h1);
      var h2 = await fetchJsonWithTimeout(C.errandGeocodeUrl(q2), null, ERRAND_GEO_TIMEOUT_MS);
      var hit2 = C.parseGeocodeHit(h2);
      if (!hit1 || !hit2) {
        if (status) status.textContent = '위치를 찾지 못했어요. 수고비를 직접 적어 주세요.';
        toast('위치를 찾지 못했어요 — 수고비를 직접 적어 주세요');
        return;
      }
      var osrm = await fetchJsonWithTimeout(C.errandOsrmUrl(hit1, hit2), null, ERRAND_GEO_TIMEOUT_MS);
      var km = C.parseOsrmKm(osrm);
      if (km === null) {
        if (status) status.textContent = '실거리를 재지 못했어요. 수고비를 직접 적어 주세요.';
        toast('실거리를 재지 못했어요 — 수고비를 직접 적어 주세요');
        return;
      }
      var fee = C.estimateErrandFee(km);
      var feeEl = $('errandFee');
      if (feeEl) feeEl.value = String(fee);
      state.errandDistanceKm = km;
      if (status) status.textContent = '📏 실거리 약 ' + km.toFixed(1) + 'km → 참고용 예상 수고비 ' + X.formatWon(fee) + ' (기본 5,000원 + 2km 초과 1km당 1,000원)';
      toast('📏 참고용 예상 수고비예요: ' + X.formatWon(fee));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '📏 실거리로 수고비 추천'; }
    }
  }

  function setErrandPostStatus(msg) {
    var st = $('errandPostStatus');
    if (st) st.textContent = String(msg || '');
  }

  async function submitErrandRequest(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (state.errandPosting) return;
    var region = A.cleanLine($('errandRegion') && $('errandRegion').value, 20);
    var pickup = A.cleanLine($('errandPickup') && $('errandPickup').value, 60);
    var dropoff = A.cleanLine($('errandDropoff') && $('errandDropoff').value, 60);
    var body = A.cleanLine($('errandBody') && $('errandBody').value, 240);
    var feeRaw = $('errandFee') ? String($('errandFee').value || '').trim() : '';
    var fee = Number(feeRaw);
    var phoneRaw = String(($('errandPhone') && $('errandPhone').value) || '').trim();
    var phone = phoneRaw.replace(/[^0-9+\-]/g, '').slice(0, 30);
    var pickupDetail = A.cleanLine($('errandPickupDetail') && $('errandPickupDetail').value, 120);
    var dropoffDetail = A.cleanLine($('errandDropoffDetail') && $('errandDropoffDetail').value, 120);
    var vehicle = C.errandVehicleOf(state.errandVehicle);

    if (!region) { setErrandPostStatus('지역을 적어 주세요.'); toast('지역을 적어 주세요'); return; }
    if (!pickup || !dropoff) { setErrandPostStatus('출발·도착 동 이름을 적어 주세요.'); toast('출발·도착 동 이름을 적어 주세요'); return; }
    if (body.length < 2) { setErrandPostStatus('할 일 내용을 2자 이상 적어 주세요.'); toast('할 일 내용을 적어 주세요'); return; }
    if (feeRaw === '' || !isFinite(fee) || fee < 0 || fee > 500000) { setErrandPostStatus('수고비를 0~500,000원 사이로 적어 주세요.'); toast('수고비를 적어 주세요'); return; }
    if (phone.length < 4) { setErrandPostStatus('연락처를 적어 주세요 (수락한 라이더에게만 보여요).'); toast('연락처를 적어 주세요'); return; }
    // v2.20.0: 개인정보 수집·이용 및 수락 라이더 제공 동의(필수) — 미체크 시 제출 차단 + 안내 토스트
    var consentEl = $('errandConsent');
    if (!consentEl || !consentEl.checked) {
      setErrandPostStatus('개인정보 수집·이용 및 수락 라이더 제공에 동의해 주세요.');
      toast('개인정보 동의 체크가 필요해요');
      return;
    }
    if (!cloudConfigured()) { setErrandPostStatus('서버 연결 후에 올릴 수 있어요.'); toast('서버 연결 후에 올릴 수 있어요'); return; }

    state.errandPosting = true;
    try {
      var req = C.createErrandRequest(cloudConfig(), {
        region: region, pickup: pickup, dropoff: dropoff, body: body,
        fee_krw: Math.round(fee), distance_km: state.errandDistanceKm,
        phone: phone, requester_token: errandRequesterToken(),
        pickup_detail: pickupDetail, dropoff_detail: dropoffDetail,
        vehicle_type: vehicle
      });
      var res = await supaFetch(req);
      if (!res.ok) {
        var emsg = (res.json && (res.json.message || res.json.hint)) || C.apiErrorMessage(res.status, res.json);
        setErrandPostStatus('올리지 못했어요: ' + emsg);
        toast('심부름 요청을 올리지 못했어요');
        return;
      }
      var created = C.parseErrandRequests(res.json)[0] || null;
      if (created) {
        var mine = errandMine();
        mine.posted[created.id] = {
          requester_token: errandRequesterToken(),
          phone: phone,
          pickup_detail: pickupDetail,
          dropoff_detail: dropoffDetail,
          created_at: created.created_at,
          rider_phone: ''
        };
        saveErrandMine();
        markErrandSeenId(created.id, true);   // 내가 올린 글은 알림 0
      }
      if ($('errandPickup')) $('errandPickup').value = '';
      if ($('errandDropoff')) $('errandDropoff').value = '';
      if ($('errandBody')) $('errandBody').value = '';
      if ($('errandFee')) $('errandFee').value = '';
      if ($('errandPickupDetail')) $('errandPickupDetail').value = '';
      if ($('errandDropoffDetail')) $('errandDropoffDetail').value = '';
      if ($('errandConsent')) $('errandConsent').checked = false;
      state.errandDistanceKm = null;
      state.errandVehicle = 'any';
      updateErrandVehicleUI();
      setErrandPostStatus('요청을 올렸어요! 같은 지역 라이더에게 알림이 가요.');
      toast('🙋 심부름 요청을 올렸어요');
      setErrandSub('list');
      await loadErrands({ silent: true });
    } finally {
      state.errandPosting = false;
    }
  }

  function updateErrandVehicleUI() {
    var btns = document.querySelectorAll('#errandVehicleSeg .seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-vehicle') === state.errandVehicle;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function setErrandSub(sub) {
    var s = (sub === 'post') ? 'post' : (sub === 'detail' ? 'detail' : 'list');   // v2.25.8: detail 상세 화면 추가
    state.errandSub = s;
    var lp = $('errandListPanel');
    var pp = $('errandPostPanel');
    var dp = $('errandDetailPanel');
    if (lp) lp.hidden = (s !== 'list');
    if (pp) pp.hidden = (s !== 'post');
    if (dp) dp.hidden = (s !== 'detail');
    var tl = $('errandTabList');
    var tp = $('errandTabPost');
    if (tl) { tl.classList.toggle('is-active', s === 'list'); tl.setAttribute('aria-selected', s === 'list' ? 'true' : 'false'); }
    if (tp) { tp.classList.toggle('is-active', s === 'post'); tp.setAttribute('aria-selected', s === 'post' ? 'true' : 'false'); }
    if (s === 'post' && $('errandRegion') && !String($('errandRegion').value || '').trim()) {
      $('errandRegion').value = String(state.settings.city || '');
    }
    if (s === 'detail') renderErrandDetail();
  }

  function openErrandSheet(sub) {
    var sheet = $('errandSheet');
    if (!sheet) return;
    sheet.hidden = false;
    state.errandAcceptConfirmId = '';
    state.errandDetailId = '';   // v2.25.8: 목록/요청으로 열 때는 상세 화면을 닫는다
    if (state.errandSub === 'detail') state.errandSub = 'list';
    if ($('errandRegion') && !String($('errandRegion').value || '').trim()) $('errandRegion').value = String(state.settings.city || '');
    updateErrandVehicleUI();
    setErrandSub(sub || state.errandSub || 'list');
    renderErrandList();
    loadErrands({ silent: true });
  }

  function closeErrandSheet() {
    var sheet = $('errandSheet');
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    state.errandAcceptConfirmId = '';
    state.errandDetailId = '';   // v2.25.8: 닫으면 상세 화면도 정리
    if (state.errandSub === 'detail') setErrandSub('list');
    stopErrandVoice();
  }

  /* ───────────────────────── v2.24.0 🔐 관리자 화면 (읽기 전용 심부름 목록) ─────────────────────────
   *  사장님 지시: "그것도 이거 사업성이라면 필요하지 않을까?", "설정에다 만들까?"
   *  · 설정 맨 아래 🔐 관리자 → 비밀번호 입력 → 서버 RPC admin_list_errand_requests(p_admin_secret, p_limit) 로 확인.
   *  · 비밀번호는 앱 코드에 없다. 서버(private_config.admin_secret)가 대조해서 맞으면 목록을, 틀리면 42501 을 돌려준다.
   *  · 비밀번호는 메모리(state.adminSecret)에만 둔다. localStorage·파일 저장 안 함. 닫거나 잠그면 즉시 버린다.
   *  · 읽기 전용 — 상태 변경·삭제 없음. 상태 필터(전체·모집중·수락됨·완료·취소).
   */
  function adminStatusText(st) {
    return st === 'open' ? '모집중' : st === 'accepted' ? '수락됨' : st === 'done' ? '완료' : st === 'cancelled' ? '취소' : String(st || '');
  }

  function adminTimeText(iso) {
    var t = Date.parse(iso || '');
    if (!isFinite(t)) return '';
    var d = new Date(t);
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }

  function adminOpenSheet() {
    var sh = $('adminSheet');
    if (!sh) return;
    sh.hidden = false;
    if ($('adminPwInput')) $('adminPwInput').value = '';
    if ($('adminPwStatus')) $('adminPwStatus').textContent = '';
    if (state.adminUnlocked) {
      if ($('adminAuthBox')) $('adminAuthBox').hidden = true;
      if ($('adminPanel')) $('adminPanel').hidden = false;
      adminRenderList();
    } else {
      if ($('adminAuthBox')) $('adminAuthBox').hidden = false;
      if ($('adminPanel')) $('adminPanel').hidden = true;
    }
  }

  function adminLockPanel() {
    state.adminSecret = '';
    state.adminUnlocked = false;
    state.adminRows = [];
    if ($('adminPwInput')) $('adminPwInput').value = '';
    if ($('adminPwStatus')) $('adminPwStatus').textContent = '';
    if ($('adminAuthBox')) $('adminAuthBox').hidden = false;
    if ($('adminPanel')) $('adminPanel').hidden = true;
    if ($('adminList')) $('adminList').textContent = '';
  }

  function adminCloseSheet() {
    var sh = $('adminSheet');
    if (sh) sh.hidden = true;
    adminLockPanel();   // 닫으면 비밀번호를 버리고 다시 잠근다
  }

  async function adminUnlock() {
    if (state.adminBusy) return;
    var pw = String(($('adminPwInput') && $('adminPwInput').value) || '').trim();
    var st = $('adminPwStatus');
    if (!pw) { if (st) st.textContent = '관리자 비밀번호를 입력해 주세요.'; return; }
    if (!cloudConfigured()) { if (st) st.textContent = '서버 연결 후에 관리자 화면을 열 수 있어요.'; return; }
    var req = C.adminListErrandRequestsRequest(cloudConfig(), pw, 100);
    if (!req) { if (st) st.textContent = '관리자 비밀번호를 입력해 주세요.'; return; }
    state.adminBusy = true;
    if (st) st.textContent = '확인 중…';
    var res = await supaFetch(req);
    state.adminBusy = false;
    if (!res.ok) {
      var code = res.json && (res.json.code || res.json.error_code);
      var denied = res.status === 401 || res.status === 403 || String(code) === '42501';
      if (st) st.textContent = denied ? '관리자 비밀번호가 맞지 않아요' : ('열지 못했어요: ' + ((res.json && res.json.message) || C.apiErrorMessage(res.status, res.json)));
      state.adminSecret = '';
      state.adminUnlocked = false;
      return;
    }
    state.adminSecret = pw;   // 메모리에만 둔다
    state.adminUnlocked = true;
    state.adminRows = C.parseAdminErrandRows(res.json);
    if ($('adminPwInput')) $('adminPwInput').value = '';
    if ($('adminAuthBox')) $('adminAuthBox').hidden = true;
    if ($('adminPanel')) $('adminPanel').hidden = false;
    adminRenderList();
  }

  async function adminRefresh() {
    if (!state.adminUnlocked || !state.adminSecret) return;
    var req = C.adminListErrandRequestsRequest(cloudConfig(), state.adminSecret, 100);
    if (!req) return;
    if ($('adminStatus')) $('adminStatus').textContent = '불러오는 중…';
    var res = await supaFetch(req);
    if (!res.ok) {
      var code = res.json && (res.json.code || res.json.error_code);
      if (res.status === 401 || res.status === 403 || String(code) === '42501') {
        adminLockPanel();
        if ($('adminPwStatus')) $('adminPwStatus').textContent = '관리자 비밀번호가 맞지 않아요';
        return;
      }
      if ($('adminStatus')) $('adminStatus').textContent = '불러오지 못했어요: ' + ((res.json && res.json.message) || C.apiErrorMessage(res.status, res.json));
      return;
    }
    state.adminRows = C.parseAdminErrandRows(res.json);
    adminRenderList();
  }

  function adminFilterRows() {
    var f = state.adminFilter || 'all';
    var all = state.adminRows || [];
    if (f === 'all') return all;
    return all.filter(function (r) { return r && r.status === f; });
  }

  function adminBuildCard(r) {
    var card = errandEl('div', 'card admin-card');
    var head = errandEl('div', 'admin-card-head');
    head.appendChild(errandEl('span', 'admin-badge is-' + (r.status || 'open'), adminStatusText(r.status)));
    head.appendChild(errandEl('strong', 'admin-route', (r.pickup || '?') + ' → ' + (r.dropoff || '?')));
    head.appendChild(errandEl('span', 'admin-fee', X.formatWon(r.fee_krw)));
    card.appendChild(head);
    if (r.body) card.appendChild(errandEl('p', 'admin-body', r.body));
    card.appendChild(errandEl('p', 'hint admin-meta', [r.region, (r.vehicle_type === 'car' ? '🚗 차량' : r.vehicle_type === 'bike' ? '🏍️ 오토바이' : ''), (r.distance_km ? '실거리 ' + Number(r.distance_km).toFixed(1) + 'km' : '')].filter(Boolean).join(' · ')));

    var who = errandEl('div', 'admin-who');
    var reqLine = '🙋 요청자: ';
    if (r.phone) reqLine += r.phone; else reqLine += '(연락처 없음)';
    who.appendChild(errandEl('p', 'admin-line', reqLine));
    if (r.phone) {
      var callA = document.createElement('a');
      callA.className = 'btn btn-ghost btn-small admin-call';
      callA.setAttribute('href', 'tel:' + errandPhoneDigits(r.phone));
      callA.textContent = '📞 요청자에게 전화';
      who.appendChild(callA);
    }
    if (r.pickup_detail) who.appendChild(errandEl('p', 'hint admin-line', '📍 출발: ' + r.pickup_detail));
    if (r.dropoff_detail) who.appendChild(errandEl('p', 'hint admin-line', '📍 도착: ' + r.dropoff_detail));
    card.appendChild(who);

    var rider = errandEl('div', 'admin-who admin-rider');
    if (r.rider_name || r.rider_phone) {
      var rline = '🏍️ 수락 라이더: ' + (r.rider_name || '(이름 없음)') + (r.rider_phone ? ' · ' + r.rider_phone : '');
      rider.appendChild(errandEl('p', 'admin-line', rline));
      if (r.rider_phone) {
        var rcall = document.createElement('a');
        rcall.className = 'btn btn-ghost btn-small admin-call';
        rcall.setAttribute('href', 'tel:' + errandPhoneDigits(r.rider_phone));
        rcall.textContent = '📞 라이더에게 전화';
        rider.appendChild(rcall);
      }
    } else {
      rider.appendChild(errandEl('p', 'hint admin-line', r.status === 'open' ? '아직 수락한 라이더가 없어요' : '수락 라이더 정보 없음'));
    }
    card.appendChild(rider);

    var times = [
      '올림 ' + adminTimeText(r.created_at),
      r.accepted_at ? '수락 ' + adminTimeText(r.accepted_at) : '',
      r.closed_at ? '완료/취소 ' + adminTimeText(r.closed_at) : '',
      r.expires_at ? '만료 ' + adminTimeText(r.expires_at) : ''
    ].filter(Boolean).join(' · ');
    card.appendChild(errandEl('p', 'hint admin-times', times));
    return card;
  }

  function adminRenderList() {
    var box = $('adminList');
    if (!box) return;
    box.textContent = '';
    var rows = adminFilterRows();
    if ($('adminStatus')) $('adminStatus').textContent = rows.length ? ('심부름 ' + rows.length + '건' + ((state.adminFilter && state.adminFilter !== 'all') ? (' · ' + adminStatusText(state.adminFilter)) : '')) : '심부름이 없어요';
    for (var i = 0; i < rows.length; i++) box.appendChild(adminBuildCard(rows[i]));
    var chips = (typeof document !== 'undefined' && document.querySelectorAll) ? document.querySelectorAll('#adminFilter .chip') : [];
    for (var k = 0; k < chips.length; k++) {
      var on = chips[k].getAttribute('data-afilter') === (state.adminFilter || 'all');
      chips[k].classList.toggle('is-active', on);
      chips[k].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  /* ── 🎤 말로 할 일 적기 ── */
  function setErrandVoiceUI(on) {
    var b = $('errandVoiceBtn');
    if (!b) return;
    b.classList.toggle('is-listening', on);
    b.textContent = on ? '🎤 듣는 중… (눌러서 멈추기)' : '🎤 말로 적기';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function stopErrandVoice() {
    if (state.errandRec) { try { state.errandRec.stop(); } catch (e) {} }
    state.errandVoiceListening = false;
    state.errandRec = null;
    setErrandVoiceUI(false);
  }

  function finishErrandVoice(text) {
    var t = A.cleanLine(text, 240);
    state.errandVoiceListening = false;
    state.errandRec = null;
    setErrandVoiceUI(false);
    if (!t) return;
    if ($('errandBody')) $('errandBody').value = t;
    setErrandPostStatus('들린 내용을 할 일 칸에 넣었어요 — 확인하고 고쳐도 돼요.');
  }

  function startErrandVoice() {
    if (!speechRecognitionAvailable()) {
      setErrandPostStatus('이 브라우저에서는 음성 인식을 쓸 수 없어요. 할 일 칸에 직접 적어 주세요.');
      toast('할 일 칸에 직접 적어 주세요');
      return;
    }
    if (state.errandVoiceListening && state.errandRec) {
      try { state.errandRec.stop(); } catch (e) {}
      return;
    }
    try {
      var rec = newSpeechRecognition();
      rec.lang = 'ko-KR';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 5;
      rec.onresult = function (ev) {
        var interim = '', finalText = '', hadFinal = false;
        try {
          for (var i = 0; i < ev.results.length; i++) {
            var r = ev.results[i];
            var t = X.pickBestSpeechAlternative(r, 'community');
            if (r.isFinal) { hadFinal = true; if (t) finalText += (finalText ? ' ' : '') + t.trim(); }
            else if (t) interim += (interim ? ' ' : '') + t;
          }
        } catch (e) {}
        var combined = (finalText + (interim ? ' ' + interim.trim() : '')).trim();
        if (interim) setErrandPostStatus('듣는 중: “' + interim.trim() + '”');
        if (finalText && finalText.trim()) {
          state.errandGotFinal = true;
          state.errandInterim = combined;
          try { rec.stop(); } catch (e) {}
          finishErrandVoice(combined);
        } else if (hadFinal) {
          state.errandVoiceListening = false;
          state.errandRec = null;
          setErrandVoiceUI(false);
          try { rec.stop(); } catch (e) {}
          setErrandPostStatus(X.SPEECH_NOISE_ONLY_TEXT);
          toast(X.SPEECH_NOISE_ONLY_TEXT);
        }
      };
      rec.onerror = function (ev) {
        var err = (ev && ev.error) ? ev.error : 'unknown';
        if (err === 'aborted') return;
        var pending = (state.errandInterim || '').trim();
        if (err === 'no-speech' && pending.length >= 2) {
          state.errandGotFinal = true;
          finishErrandVoice(pending);
          return;
        }
        state.errandVoiceListening = false;
        state.errandRec = null;
        setErrandVoiceUI(false);
        setErrandPostStatus(communityRecErrorText(err));
      };
      rec.onend = function () {
        if (state.errandVoiceListening) {
          var pending = (state.errandInterim || '').trim();
          if (!state.errandGotFinal && pending.length >= 2) {
            state.errandGotFinal = true;
            finishErrandVoice(pending);
          } else {
            state.errandVoiceListening = false;
            state.errandRec = null;
            setErrandVoiceUI(false);
          }
        }
      };
      rec.onstart = function () { setErrandPostStatus('듣는 중… 예) “편의점에서 약 받아서 전달해 주세요”'); };
      state.errandRec = rec;
      state.errandVoiceListening = true;
      state.errandGotFinal = false;
      state.errandInterim = '';
      setErrandVoiceUI(true);
      setErrandPostStatus('듣는 중… 예) “편의점에서 약 받아서 전달해 주세요”');
      rec.start();
    } catch (e) {
      state.errandVoiceListening = false;
      state.errandRec = null;
      setErrandVoiceUI(false);
      setErrandPostStatus('마이크를 시작할 수 없어요: ' + ((e && e.message) ? e.message : '알 수 없는 오류'));
    }
  }

  /* ------------------------------------------------------------------ *
   * v2.17.32 🔙 안드로이드 뒤로 가기 · 하단 바 높이 동기화
   * ------------------------------------------------------------------ */

  // MainActivity 가 Android 뒤로 가기 버튼을 누를 때 호출한다: window.__rvHandleBack()
  //  ① 열려 있는 시트·모달·오버레이가 있으면 그것만 닫고 'closed'
  //  ② 현재 탭이 홈이 아니면 홈 탭으로 옮기고 'home'
  //  ③ 홈이면 'exit' — Android 는 앱을 종료하지 않고 백그라운드로 내린다(moveTaskToBack)
  function rvHandleBack() {
    var sp = $('splash');
    var splashShown = !!(sp && !sp.hidden && !(sp.classList && sp.classList.contains('is-leaving')));
    if (splashShown) {
      // 설정 탭에서 비밀번호 바꾸기로 다시 연 잠금 화면이면 원래대로 되돌린다
      if (pin.fromSettings) { cancelPinChange(); return 'closed'; }
      return 'exit';
    }
    var sheets = [
      ['adminSheet', adminCloseSheet],     // v2.24.0 🔐 관리자 시트 (닫으면 잠금)
      ['errandSheet', closeErrandSheet],   // v2.19.0 🙋 동네 심부름 시트
      ['urgentGuideSheet', closeUrgentGuide],
      ['urgentSheet', closeUrgentSheet],
      ['inboxSheet', closeInbox],
      ['trackSheet', closeTrackSheet],
      ['memoDialog', closeMemoDialog],
      ['adDetailDialog', closeAdDetail],
      ['ocrConfirmCard', closeOcrConfirm],
      ['photoDialog', closePhotoModal],
      ['callConfirmCard', hideCallConfirm]
    ];
    for (var i = 0; i < sheets.length; i++) {
      var el = $(sheets[i][0]);
      if (el && !el.hidden) {
        // v2.25.8: 심부름 상세 화면이 열려 있으면 먼저 목록으로 돌아간다(시트를 통째로 닫지 않음)
        if (sheets[i][0] === 'errandSheet' && state.errandDetailId) { closeErrandDetail(); return 'closed'; }
        try { sheets[i][1](); } catch (e) {}
        return 'closed';
      }
    }
    var rear = $('rearAlertOverlay');
    if (rear && !rear.hidden) { hideRearAlert(); return 'closed'; }
    var topN = $('topNotifyBanner');
    if (topN && !topN.hidden) { hideTopNotification(); return 'closed'; }
    if (state.activeTab !== 'home') { switchTab('home'); return 'home'; }
    return 'exit';
  }
  try { window.__rvHandleBack = rvHandleBack; } catch (e) {}

  // v2.25.12: MainActivity.onResume/onPause·onStop 이 앱이 앞인지 알려 준다 — 뒤로 가기·홈·화면 꺼짐(백그라운드)에서는
  //  WebView JS 가 긴급 알림을 그리거나 markUrgentSeen 으로 서비스의 알림을 가로채지 않고, 전경 서비스가 직접 알림을 낸다.
  function rvNativeAppState(fg) {
    push.nativeForeground = fg !== false;
    if (push.nativeForeground) {
      try { if (state.communityLoaded) maybeAlertUrgentPost(); } catch (e) {}
    }
  }
  try { window.__rvNativeAppState = rvNativeAppState; } catch (e) {}

  // v2.17.32: Android WebView 는 시스템 글자 크기를 textZoom(1.3~1.5)으로 키운다 — 탭 바·하단 바가
  //           내용만큼 높아지면 CSS 변수(--tabbar-h · --adbar-h · --urgentbar-h)를 실제 높이로 맞춰
  //           본문 아래 여백과 🚨 긴급 버튼 위치가 겹치지 않게 한다.
  var _bottomSyncTimer = null;
  function syncBottomBarVars() {
    try {
      var root = document.documentElement;
      if (!root || !root.style || !root.style.setProperty) return;
      if (typeof window === 'undefined' || !window.getComputedStyle) return;
      var top = document.querySelector('.topbar');
      if (top && top.getBoundingClientRect) {
        var topH = Math.round(top.getBoundingClientRect().height);
        if (topH >= 48 && topH <= 260) root.style.setProperty('--topbar-h', topH + 'px');
      }
      var tab = document.querySelector('.tabbar');
      if (tab && tab.getBoundingClientRect) {
        var tcs = window.getComputedStyle(tab);
        var tpb = tcs ? (parseFloat(tcs.paddingBottom) || 0) : 0;
        var th = Math.round(tab.getBoundingClientRect().height - tpb);
        if (th >= 56 && th <= 160) root.style.setProperty('--tabbar-h', th + 'px');
      }
      var bar = $('adBar');
      if (bar && bar.getBoundingClientRect && !bar.hidden) {
        var bcs = window.getComputedStyle(bar);
        var bpb = bcs ? (parseFloat(bcs.paddingBottom) || 0) : 0;
        var bh = Math.round(bar.getBoundingClientRect().height - bpb);
        if (bh >= 40 && bh <= 220) {
          root.style.setProperty('--adbar-h', Math.max(54, bh) + 'px');
          if (bar.classList && bar.classList.contains('is-urgent')) root.style.setProperty('--urgentbar-h', Math.max(84, bh) + 'px');
        }
      }
    } catch (e) {}
  }
  function scheduleBottomBarSync() {
    try {
      if (_bottomSyncTimer) clearTimeout(_bottomSyncTimer);
      _bottomSyncTimer = setTimeout(function () { _bottomSyncTimer = null; syncBottomBarVars(); }, 40);
    } catch (e) {}
  }
  function watchBottomBars() {
    try {
      scheduleBottomBarSync();
      if (window.addEventListener) window.addEventListener('resize', scheduleBottomBarSync);
      if (typeof document !== 'undefined' && document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(scheduleBottomBarSync);
      }
      if (typeof ResizeObserver !== 'undefined') {
        var ro = new ResizeObserver(function () { scheduleBottomBarSync(); });
        var tabEl = document.querySelector('.tabbar');
        if (tabEl) ro.observe(tabEl);
        var topEl = document.querySelector('.topbar');
        if (topEl) ro.observe(topEl);
        if ($('adBar')) ro.observe($('adBar'));
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ *
   * 시작
   * ------------------------------------------------------------------ */

  function init() {
    loadState();
    initSharedDingAudioUnlock();   // v2.17.3: 첫 사용자 터치에서 공용 AudioContext unlock — 자동 도착 긴급 알림 '띵동!' 이 막히지 않게 (bindEvents·onSplashKeydown 보다 먼저 등록해 문서 keydown 순서 유지)
    bindEvents();
    initSplash();

    // 기본 날짜/폼 값
    $('earnDate').value = X.todayStr();
    renderMemoTagChips();
    setAdFormDefaults();

    renderStatusLine();
    renderMemos();
    resetPhoneForm();
    renderPhoneBook();
    resetMaintForm();
    renderMaintenance();
    renderHistory();
    renderCacheList();
    renderEarn();
    renderHomeDelivery();
    renderSettings();
    renderRearCard();
    updateTrackRecordingUI();
    loadRearCameras();
    renderAdMode();
    renderAdSlot();
    renderCommunityMode();
    renderCommunity();
    updateInboxUI();   // v2.16.5: 🔔 알림함 미읽음 배지
    renderInbox();
    updateCommunityCount();
    updateCommunityUrgentUI();
    updateUrgentSoundUI();
    updateUrgentFab();
    updateCommunityPhotoDraftUI();
    checkCapabilities();
    if (ttsSupported) loadVoices();
    updateNetBadge();

    switchTab('home');
    setMemoSub('memo');
    setAdMode('submit');
    setDeliveryQuickPlatform(state.deliveryQuickPlatform);
    refreshBannerAds();
    loadCommunity({ silent: true });
    loadErrands({ silent: true });   // v2.19.0 🙋 동네 심부름 — 첫 목록은 조용히 기준으로만 저장
    consumeNativeErrandOpen();        // v2.25.8: 상단 심부름 팝업을 탭해 앱이 열렸으면 그 심부름 상세 화면으로
    refreshPhotos();
    consumeShareTargetIfAny();
    // v2.16.1: 📲 홈 화면에 설치 띠 (beforeinstallprompt · 이미 앱 모드거나 × 닫았으면 안 보임)
    initInstallPrompt();
    // v2.16.2: 💬 카카오톡 인앱 브라우저면 `📲 설치 화면으로 열기` 배너 (앱 모드·× 닫음 제외)
    initKakaoOpenBar();
    // v2.15.0: 📲 꺼져 있을 때도 긴급 알림 상태 표시 + 알림(🔊 듣기/딥링크 ?urgent_speak=)으로 열렸으면 바로 큰 소리 낭독
    // v2.20.0: APK 에서는 최신 버전 업데이트 버튼을 '📲 새 버전 확인 · 다운로드'로 바꿔 공식 다운로드 페이지로 안내한다
    setupUpdateCardForApk();
    initPushState();
    notifySwRegionScope();   // v2.17.15: 서비스워커에 현재 기본 지역 범위를 알려 둔다
    notifySwAlertsSetting();   // v2.19.1: 서비스워커(Web Push)에 알림 받기/끄기 값을 알려 둔다 (IndexedDB + SET_ALERTS)
    notifySwOwnUrgent();   // v2.25.14: 서비스워커에 내가 올린 긴급 글 id 목록을 알려 둔다 (IndexedDB + SET_OWN_URGENT)
    consumeUrgentSpeakIfAny();

    // 지난번에 켜 둔 후면 단속카메라 알림이 있으면 이어서 위치 추적 (권한은 브라우저가 확인)
    if (state.settings.rearAlert) startRearAlert(true);

    // 하단 광고 바 첫 등장 예약 (15~30초 뒤, 시작 화면 중이면 넘어간 뒤에)
    scheduleAdBarGap();

    // 배너 광고 자동 순환 (8초마다, 여러 개일 때만)
    setInterval(function () {
      if (!state.settings.showAdSlot) return;
      var ads = state.bannerAds || [];
      if (ads.length > 1) {
        state.bannerIndex = (state.bannerIndex + 1) % ads.length;
        renderAdSlot();
      }
    }, BANNER_ROTATE_MS);

    // 동네 정보방 새 글 확인 (Supabase 연결 시 60초마다, 화면이 보일 때만)
    setInterval(function () {
      try { if (document.hidden) return; } catch (e) {}
      if (!cloudConfigured()) return;
      if (typeof document !== 'undefined' && document.getElementById && state.communityLoaded) {
        loadCommunity({ silent: true, watch: true });
      }
    }, COMMUNITY_POLL_MS);

    // v2.19.0 🙋 동네 심부름 새 요청 확인 (15초마다 · 화면이 보일 때만 · 같은 지역 open 만 알림)
    setInterval(function () {
      try { if (document.hidden) return; } catch (e) {}
      if (!cloudConfigured()) return;
      loadErrands({ silent: true, watch: true });
    }, ERRAND_POLL_MS);

    // v2.25.12: APK — 앱이 앞에 살아 있다는 하트비트(3초마다) → 서비스(RiderMonitorService)가 긴급 알림을 WebView 에 맡길지 판단한다.
    //  앱이 뒤로 가기·홈·화면 꺼짐이면 nativeForeground=false / 하트비트 0 → 서비스가 직접 알림·소리·진동·맨 위 상단 팝업.
    setInterval(function () {
      try {
        if (typeof document !== 'undefined' && document.hidden) return;
        if (push.nativeForeground === false) return;
        if (!riderNativePlugin()) return;
        riderNativeCall('webFrontPing', {}).catch(function () {});
      } catch (e) {}
    }, 3000);

    // 서비스 워커 (PWA 오프라인 캐시)
    if ('serviceWorker' in navigator) {
      try {
        var secure = window.location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
        var registerSW = function () {
          // v2.25.10: sw.js 의 self.skipWaiting()+clients.claim() 으로 새 워커가 이미 활성화(controllerchange)되면
          //          '새 버전 있음' 배지·대기 상태가 헛되이 남지 않게 정리한다(중복 등록 방지).
          try {
            if (!swControllerChangeBound && typeof navigator.serviceWorker.addEventListener === 'function') {
              swControllerChangeBound = true;
              navigator.serviceWorker.addEventListener('controllerchange', function () {
                updateState.waiting = false;
                showUpdateBadge(false);
              });
            }
          } catch (e) {}
          navigator.serviceWorker.register('./sw.js').then(function (reg) {
            try { swReg = reg; } catch (e) {}
            watchServiceWorkerUpdates(reg);
            if (reg && reg.waiting) markUpdateReady(reg.waiting);
          }).catch(function () {});
        };
        if (secure) {
          if (document.readyState === 'complete') registerSW();
          else window.addEventListener('load', registerSW);
        }
      } catch (e) {}
    }

    // v2.17.32: 하단 탭 바·긴급 바 높이 동기화(큰 글씨 textZoom 에서도 겹침 0)
    watchBottomBars();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
