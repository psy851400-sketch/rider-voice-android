/*!
 * 라이더 보이스 - sw.js (v2.25.14)
 * v2.25.14: 🙈 설정 탭 개발자용 '프록시 주소 (선택)' 카드 숨김 — 서버 통신·푸시 변경 없음(버전 표기만 v2.25.14) · 정적 캐시를 v91 로 올림 · SW_APP_VERSION = 'v2.25.14'
 * v2.25.13: 🔇 보낸 폰 자기 긴급 알림 재울림 차단 + 옛 '긴급 단속 알림' 문구 제거 — ① 앱(app.js)이 긴급 글을 올린 직후 message SET_OWN_URGENT + IndexedDB kv 'ownUrgentIds' 로 알려 준 '내가 방금 올린 긴급 글 id' 는 push 핸들러에서 알림창·띵동·URGENT_SPEAK 모두 0 (조용히 건너뜀) ② 푸시 알림창 제목은 계속 PUSH_TITLE '긴급 알림' 하나로 강제 — 구서버(v2.19.3) 제목 '🚨 긴급 단속 알림 · <지역>' 이 와도 덮어씀 ③ 본문은 p.body(멘트)만(swCleanUrgentBody) ④ 정적 캐시를 v90 으로 올림 · SW_APP_VERSION = 'v2.25.13'
 * v2.25.12: 🚨 앱을 안 열어도 긴급 팝업 + 알림 겉문구 '긴급 알림' 하나로 통일 — ① 푸시 알림창 제목 PUSH_TITLE = '긴급 알림' ('🚨 라이더 보이스'·지역·'단속 알림' 없음 · 구서버 제목도 덮어씀) ② 구서버(send-urgent-push 구버전)가 빈 본문에 붙이던 자동 문구('긴급 알림이에요'·'긴급 단속 알림이 도착했어요'·제목만)는 swCleanUrgentBody 로 빈 본문 처리 — 본문은 사장님 멘트만 ③ 정적 캐시를 v89 로 올림 · SW_APP_VERSION = 'v2.25.12'
 * v2.25.11: 🎨 큰 글씨 버튼 줄바꿈·배지 정리 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.25.11) · 정적 캐시를 v88 로 올림 · SW_APP_VERSION = 'v2.25.11'
 * v2.25.10: 🔄 APK 새 버전 배지 헛뜸 수정 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.25.10) · 정적 캐시를 v87 로 올림 · SW_APP_VERSION = 'v2.25.10'
 * v2.25.9: 🚨 긴급 푸시 알림창도 사장님 멘트만 — 제목은 항상 PUSH_TITLE '🚨 라이더 보이스'(구서버의 '긴급 알림'·'긴급 단속 알림 · 춘천 …' 제목도 덮어씀) · 본문은 p.body 그대로('긴급 알림이에요'·'긴급 알림이 도착했어요' 자동 문구 삭제) · 지역 필터 swSameUrgentRegion 그대로 · 정적 캐시를 v86 으로 올림 · SW_APP_VERSION = 'v2.25.9'
 * v2.25.8: 🙋 동네 심부름 상단 팝업 + 상세 보기 — 서버 통신·푸시 변경 없음(버전 표기만 v2.25.8) · 정적 캐시를 v85 로 올림 · SW_APP_VERSION = 'v2.25.8'
 * v2.25.7: 🗺️ 오늘 동선 지도 드래그 패닝 방향 수정 — 서버 통신·푸시 변경 없음(버전 표기만 v2.25.7) · 정적 캐시를 v84 로 올림 · SW_APP_VERSION = 'v2.25.7'
 * v2.25.6: 🎧 헬멧 블루투스 마이크(SCO) 자동 라우팅 · 거리·잡음 보강 — 서버 통신·푸시 변경 없음(버전 표기만 v2.25.6) · 정적 캐시를 v83 로 올림 · SW_APP_VERSION = 'v2.25.6'.
 * v2.25.5: 🚨 긴급음성 이어 듣기 누적 루프 · '단속 중' 자동 문구 전수 제거 — 푸시 알림창 기본 문구도 통일: 본문에 '단속'이 없으면 제목 기본값 '🚨 긴급 알림' · 본문이 빈 경우 '단속 중' 문구 대신 '긴급 알림이에요' · 정적 캐시를 v82 로 올림 · SW_APP_VERSION = 'v2.25.5'.
 * v2.25.4: 🚨 긴급음성 5초 · 🗺️ 오늘 동선 0m 누리 방지 · 💌 카톡공유 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.25.4) · 정적 자산 캐시를 v81 로 올림 · SW_APP_VERSION = 'v2.25.4'
 * v2.25.3: 🔧 안드로이드 3버튼 내비게이션 바 겹침 해결 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.25.3) · 정적 자산 캐시를 v80 로 올림 · SW_APP_VERSION = 'v2.25.3'
 * v2.25.2: 🚨 맨 위 상단 10초 오버레이 팝업 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.25.2) · 정적 자산 캐시를 v79 로 올림 · SW_APP_VERSION = 'v2.25.2'
 * v2.25.1: 💌 초대·보내기 + 📲 새 버전 확인 → Cloudflare /get ZIP 설치 페이지 연결 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.25.3) · 정적 자산 캐시를 v78 로 올림 · SW_APP_VERSION = 'v2.25.1'
 * v2.25.0: 🚨 긴급 알림창 미표시 수리 — push 알림 tag 를 postId 가 비어도 'urgent-' 로 겹치지 않게 p.postId || String(Date.now()) 보강 · (앱 app.js: 낭독 종료 직후 OS 알림창을 닫지 않음 · PIN 잠금 화면 위에서도 빨간 긴급 바 표시) · 정적 자산 캐시를 v77 로 올림 · SW_APP_VERSION = 'v2.25.0'
 * v2.24.0: 🗺️ 오늘 동선 크게 보기 지도 화면 가득 수정 + 🏍️ 심부름 수락 라이더 이름·전화(요청자 화면에만) + 🔐 관리자 화면 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.24.0) · 정적 자산 캐시를 v76 로 올림 · SW_APP_VERSION = 'v2.24.0'
 * v2.23.0: 📍 양방향 카메라 도로 위 판정 + gw-133 재교정 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.23.0) · 정적 자산 캐시를 v75 로 올림 · SW_APP_VERSION = 'v2.23.0'
 * v2.22.0: 📍 행촌삼거리(gw-137) 카메라 좌표 교정 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.22.0) · 정적 자산 캐시를 v74 로 올림 · SW_APP_VERSION = 'v2.22.0'
 * v2.21.0: 🔧 온의사거리(gw-133) 우회전 합류 오알림 수리 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.21.0) · 정적 자산 캐시를 v73 으로 올림 · SW_APP_VERSION = 'v2.21.0'
 * v2.20.0: 🚀 구글 플레이 정식 준비 + 🗺️ 오늘 동선 업그레이드 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.20.0). ① STATIC_ASSETS 에 './privacy.html' 추가(개인정보처리방침·이용약관·데이터 삭제 안내 공개 페이지) ② 정적 자산 캐시를 v72 로 올림 · SW_APP_VERSION = 'v2.20.0'
 * v2.19.2: 🔔 상단 알림 배너 10초 통일 + 🙋 동네 심부름 상단 배너 승격 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.19.2). 정적 자산 캐시를 v71 로 올림 · SW_APP_VERSION = 'v2.19.2'
 * v2.19.1: 🔇 후면 카메라 안내 이중 겹침 수리 + 🔔 알림 받기/끄기 전원 스위치 + 🔓 후면 카메라 측방 오탐 차단 — ① push 핸들러가 IndexedDB(rider_voice_sw_kv_v1 / kv · key 'alertsOn')로 알림 받기/끄기를 읽어, 꺼짐(false)이면 알림창(showNotification)·띵동·URGENT_SPEAK 낭독을 모두 내지 않는다(값이 없거나 IDB 미지원이면 켜짐으로 간주) · 앱 message SET_ALERTS 로도 받는다 ② 정적 자산 캐시를 v70 으로 올림 · SW_APP_VERSION = 'v2.19.1'
 * v2.19.0: 🙋 동네 심부름 요청·알림 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.19.0). OSRM 실거리(router.project-osrm.org) 요청은 서비스워커가 가로채지 않고 브라우저가 직접 받게 한다. 정적 캐시를 v69 로 올림 · SW_APP_VERSION = 'v2.19.0'.
 * v2.18.1: ✍️ 한글 입력·원탭 지역 버튼 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.18.1). Nominatim 역지오코딩(nominatim.openstreetmap.org) 요청은 서비스워커가 가로채지 않고 브라우저가 직접 받게 한다. 정적 캐시를 v68 로 올림 · SW_APP_VERSION = 'v2.18.1'.
 * v2.18.0: 🚀 라이더 보이스 2단계 네이티브 앱 — 서버 통신·푸시 변경 없음(웹앱 코드 버전 표기만 v2.18.0 · 네이티브 브리지/CSS). 정적 캐시를 v67 로 올림 · SW_APP_VERSION = 'v2.18.0'.
 * 서비스 워커: HTML·JS·CSS·config.js 는 네트워크 우선(실패 시 캐시) → 항상 최신 버전 즉시 반영.
 * 이미지·아이콘은 캐시 우선, 행안부 API·프록시·Netlify Function 은 네트워크 우선.
 * Supabase 요청은 캐시하지 않고 그대로 네트워크로 보낸다 (실시간 승인 상태·동네 정보방 반영).
 * Web Share Target(POST ./?share=1): 다른 앱에서 공유한 정산 사진 1장을 임시 캐시
 * (rider-voice-share-v1)에 넣고 303 리다이렉트한다. 앱이 읽은 뒤 즉시 임시 캐시에서 지운다.
 * v2.15.0: Web Push 긴급 단속 알림(push · notificationclick) + SKIP_WAITING 메시지.
 *   · push: requireInteraction: true 로 사용자가 누르기 전까지 상단 알림창을 계속 띄운다.
 *     actions: 🔊 듣기(listen) · 닫기(dismiss), tag: rider-voice-urgent, renotify, vibrate.
 *   · notificationclick: 듣기/본문 탭 → 알림창을 바로 닫고(event.notification.close()),
 *     열린 창이 있으면 focus + postMessage(URGENT_SPEAK), 없으면 ?urgent_speak=... 로 새 창.
 *     dismiss → 알림창만 닫는다.
 *   · message: SKIP_WAITING → 새 서비스워커를 즉시 활성화(🔄 최신 버전 업데이트 버튼).
 * v2.15.1: config.js 에 실제 VAPID 공개 키 연결(정적 캐시 v24 로 올려 새 config.js 즉시 반영).
 * v2.16.0: ☀️ 밝은 라이트 테마(v25) — 새 styles.css 가 바로 반영되도록 정적 캐시를 v25 로 올림.
 * v2.16.1: 💌 친구 초대(`초대` 버튼) + 📲 홈 화면에 설치 띠(beforeinstallprompt) + 삼성 인터넷 강제 다크 모드 방지(color-scheme: light only)
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v26 로 올림.
 * v2.16.2: 💬 카카오톡 인앱 브라우저 `📲 설치 화면으로 열기` 배너 + 홈 `초대` 버튼이 🚨 긴급 버튼에 가리지 않게 수정
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v27 로 올림.
 * v2.16.3: 🔔 같은 글(postId)의 긴급 푸시가 2번 와도(웹훅 + 앱 직접 호출) OS 알림창에서 1개로 합쳐지도록
 *          showNotification tag 를 글마다 `urgent-<postId>` 로 바꾸고 renotify: false 로 설정
 *          — 새 index.html·styles.css·app.js·cloud.js 가 바로 반영되도록 정적 캐시를 v28 로 올림.
 * v2.16.4: 👆 긴급·확인 버튼 원터치 개선(하단 긴급 바 확인 76×52 · 시트 빨간 확인 56px · 🚨 버튼 pointerdown 즉시 열림 ·
 *          듣는 중에도 확인 가능 · 올리는 중 표시 · 긴급 바 높이만큼 🚨 버튼 위로)
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v29 로 올림.
 * v2.16.5: 🔔 알림함(긴급·공지 모아보기) · 광고 바 ↔ 🚨 버튼 겹침 수정 · `긴급으로 올리기 (이번 글만)` · 초대 문구 4줄
 *          — 새 index.html·styles.css·app.js·cloud.js 가 바로 반영되도록 정적 캐시를 v30 로 올림.
 * v2.16.6: 📷 후면 카메라 반대 차선 오알림 수정(진행 방향 90초 기억 · 방향 모르면 단방향 안 울림 · ±60° · 지나친 카메라 건너뜀 · 춘천 bearingDeg 재검증)
 *          — 새 index.html·app.js·extras.js·rear_cameras.json 이 바로 반영되도록 정적 캐시를 v31 로 올림.
 * v2.16.7: 🔔 후면 카메라 알림 예고음 '띵동!' (2음 C6→G5 · gain 1.0 최대 음량 · 0.45초 뒤 최대 음량 음성 안내)
 *          — 새 app.js 가 바로 반영되도록 정적 캐시를 v32 로 올림.
 * v2.16.8: 🔊 후면 카메라 안내 음성 멘트 변경("전방에 후방 카메라가 있습니다. 안전 운행하십시오." · 양방향 "전방에 양방향 카메라가 있습니다. 안전 운행하십시오.")
 *          — 새 extras.js 가 바로 반영되도록 정적 캐시를 v33 로 올림.
 * v2.17.0: 🤖 AI 전화 하기 — 홈 전화 걸기 카드 안 #aiCallBtn → Supabase ai_call_requests INSERT · 60초 쿨다운
 *          — 새 index.html·styles.css·app.js·cloud.js 가 바로 반영되도록 정적 캐시를 v34 로 올림.
 * v2.17.1: 🤖 AI 전화 버튼을 메인 홈 오토바이 그림(#heroCard) 우측 하단에도 추가(#heroAiCallBtn · 🤖 AI 전화 · 기존 requestAiCall() 재사용)
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v35 로 올림.
 * v2.17.2: 🤖 메인 홈 오토바이 그림 우측 하단 AI 전화 버튼(#heroAiCallBtn · .hero-ai-call) 제거 — 홈 전화 걸기 카드 #aiCallBtn(🤖 AI 전화 하기)은 그대로 유지
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v36 로 올림.
 * v2.17.3: 🚨 긴급 단속 알림 STT 중복 정리(cleanRepeatedPhrase·mergeUrgentTranscript·dedupeUrgentTranscript) · 긴급 알림 '띵동!' 예고음 → 0.45초 뒤 최대 음량 음성 · 공용 AudioContext unlock/재사용
 *          — 새 app.js 가 바로 반영되도록 정적 캐시를 v37 로 올림.
 * v2.17.4: 🔇 후면 카메라 '띵동!'·음성 무음 고착 수정 — urgent.speaking 고착 자동 해제(15초·ttsIsSpeaking 확인·speak() 실패 시 즉시 해제) · speak() paused resume/실제 말할 때만 cancel · closed AudioContext 재생성
 *          — 새 app.js 가 바로 반영되도록 정적 캐시를 v38 로 올림.
 * v2.17.5: 🔊 오디오 잠금(터치 전 무음) 보강 — 잠긴 AudioContext 면 띵동! 성공 보고 없이 즉시 음성 + 알림 띠 안 '🔊 화면을 한 번 터치하면 소리가 켜져요' 안내 줄 · 첫 터치에서 speechSynthesis 워밍업 · 후면 카메라 카드 진행 방향 표시
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v39 로 올림.
 * v2.17.6: 📱 화면 켜짐 유지(Wake Lock) — 앱이 화면에 떠 있는 동안 화면이 저절로 꺼지지 않게(설정 토글 기본 켜짐 · 홈 '📱 화면 유지 중' 배지) · 푸시 알림 옵션 silent: false 명시
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v40 으로 올림.
 * v2.17.7: 🔔 백그라운드 푸시 자동 낭독(URGENT_SPEAK 전송) — 앱이 화면에 떠 있지 않아도(다른 앱·화면 꺼짐) 살아 있는 모든 창에
 *          push 리스너가 showNotification 직후 postMessage({ type: 'URGENT_SPEAK', payload }) 를 보내 '띵동!' + 음성 멘트가 바로 나오게 한다.
 *          (clients.matchAll({ type: 'window', includeUncontrolled: true }) · 같은 원본 창만 · 창 focus 없음 · 실패는 조용히 무시 · event.waitUntil)
 *          — 새 app.js 가 바로 반영되도록 정적 캐시를 v41 로 올림.
 * v2.17.8: 🚨 긴급 버튼 반응·음성 인식 개선(포인터 캡처 리스너 · rec.start() 우선 · 2초 침묵 자동 완료 · 춘천 지명 정밀 보정 · 다시 말하기 즉시 노출)
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v42 로 올림.
 * v2.17.9: 💌 초대 카톡 공유 링크 누락 수정(shareInvite 의 data.text 에 INVITE_URL 포함 · url 필드 제거)
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v43 로 올림.
 * v2.17.10: ⏱️ 긴급 확인 시트 쿨다운 카운트다운·버튼 정리(확인 버튼 남은 시간 실시간 표시 · disabled 회색 · 다시 말하기 한 줄)
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v44 로 올림.
 * v2.17.11: 🛵 주소 안내 음성이 끝난 뒤에 티맵 자동 이동(음성 대기 상태 → onDone 후 7초 카운트다운 · 취소·새 질문 시 토큰 무효화)
 *          — 새 app.js 가 바로 반영되도록 정적 캐시를 v45 로 올림.
 * v2.17.12: 🗑️ 알림함 전체 삭제(한 번 누르면 바로 · 폰 상단 알림도 함께 닫기) — 서버 통신 변경 없음(버전 표기만 v2.17.12)
 *          — 새 app.js 가 바로 반영되도록 정적 캐시를 v46 으로 올림.
 * v2.17.13: 🔊 새 버전 안내 음성 — 새 서비스워커가 message GET_VERSION 에 자기 버전(SW_APP_VERSION = 'v2.17.13')을 SW_VERSION 으로 답한다
 *          (앱이 어느 새 버전인지 구분해 버전마다 한 번은 음성으로 안내 · 앱 열 때 PIN 화면 뒤에서도 대기했다가 입장 시 읽음)
 *          — 새 app.js·index.html 가 바로 반영되도록 정적 캐시를 v47 로 올림.
 * v2.17.14: 🚨 긴급 버튼 사용 설명서(#urgentGuideSheet) — 서버 통신 변경 없음 · SW_APP_VERSION = 'v2.17.14'
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v48 로 올림.
 * v2.17.15: 📍 지역별 긴급 알림 — push payload 의 scope/region 을 읽어, 앱이 message SET_REGION 으로 알려 준
 *          이 기기의 기본 지역 범위(clientRegionScope)와 다른 지역 긴급 푸시는 알림창·URGENT_SPEAK 를 모두 내지 않는다(이중 방어).
 *          payload 에 scope 를 그대로 실어 notificationclick · URGENT_SPEAK 로 앱에 넘긴다(앱도 한 번 더 거른다) ·
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v49 로 올림 · SW_APP_VERSION = 'v2.17.15'.
 * v2.17.16: 🗑️ 채팅방 개인 삭제(내 폰 화면에서만 · localStorage) + 헤더·긴급 버튼 겹침 정리 — 서버 통신 변경 없음.
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v50 으로 올림 · SW_APP_VERSION = 'v2.17.16'.
 * v2.17.17: 🗺️ 동선 보기 실제 도로 지도(OpenStreetMap 무료 타일) — 지도 타일 호스트(tile.openstreetmap.org · basemaps.cartocdn.com)는
 *          서비스워커가 가로채지 않고 브라우저가 직접 받게 한다(캐시에 저장하지 않음 · 같은 출처 밖 요청 처리보다 먼저 return) ·
 *          — 새 index.html·styles.css·app.js·extras.js 가 바로 반영되도록 정적 캐시를 v51 로 올림 · SW_APP_VERSION = 'v2.17.17'.
 * v2.17.18: 🧹 후면 단속카메라 카드에서 '내가 추가한 후면 카메라' 직접 추가·관리 제거 — 서버 통신 변경 없음.
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v52 로 올림 · SW_APP_VERSION = 'v2.17.18'.
 * v2.17.19: 🎤 음성 정확도·말로 확인 + 🧹 후면 카드 알림 소리 시험 버튼 제거 — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          — 새 index.html·styles.css·app.js·extras.js 가 바로 반영되도록 정적 캐시를 v53 으로 올림 · SW_APP_VERSION = 'v2.17.19'.
 * v2.17.20: 🧹 후면 단속카메라 카드의 긴 출처·한계 설명 두 문단 제거 — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v54 로 올림 · SW_APP_VERSION = 'v2.17.20'.
 * v2.17.21: 🚨 긴급 말로 확인·음성 인식 정밀 수리 — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          — 새 index.html·styles.css·app.js·extras.js 가 바로 반영되도록 정적 캐시를 v55 로 올림 · SW_APP_VERSION = 'v2.17.21'.
 * v2.17.22: ⏱️ 긴급 알림 30초 쿨다운(2분 → 30초) + 🎤 먼 거리 음성 인식 보강 — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          서버 30초 트리거는 supabase/migration_v21722_urgent_30s.sql 별도 실행(클라이언트만 30초로 먼저 동작).
 *          — 새 index.html·styles.css·app.js·extras.js 가 바로 반영되도록 정적 캐시를 v56 으로 올림 · SW_APP_VERSION = 'v2.17.22'.
 * v2.17.23: ⚡ 긴급 말 끝나면 바로 게시 — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          — 새 index.html·styles.css·app.js·extras.js 가 바로 반영되도록 정적 캐시를 v57 로 올림 · SW_APP_VERSION = 'v2.17.23'.
 * v2.17.24: 🧹 긴급 시트 확인 버튼 제거 — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          — 새 index.html·styles.css·app.js·extras.js 가 바로 반영되도록 정적 캐시를 v58 로 올림 · SW_APP_VERSION = 'v2.17.24'.
 * v2.17.25: 🔧 긴급 버튼 마이크 시작 pointerdown → click 전환 + 실패 원인 진단 한 줄(#urgentQuickDiag) — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          — 새 index.html·styles.css·app.js 가 바로 반영되도록 정적 캐시를 v59 로 올림 · SW_APP_VERSION = 'v2.17.25'.
 * v2.17.26: 🔊 후면 카메라 안내 멘트 변경 + 말이 끊기지 않게 — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          — 새 index.html·styles.css·app.js·extras.js 가 바로 반영되도록 정적 캐시를 v60 으로 올림 · SW_APP_VERSION = 'v2.17.26'.
 * v2.17.27: 🛡️ 후면 카메라 47곳 방향·로직 완공 (기하 게이트·25m anchor·45°·25초 기억·정지 10초 리셋·15m 전방검사·쿨다운 제외·41곳 bearingDeg) — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          — 새 index.html·styles.css·app.js·extras.js·rear_cameras.json 이 바로 반영되도록 정적 캐시를 v61 로 올림 · SW_APP_VERSION = 'v2.17.27'.
 * v2.17.32: 🔧 큰 글씨 레이아웃 수리 + 뒤로 가기 훅 — 서버 통신 변경 없음(CSS·app.js 레이아웃/뒤로가기만 변경). 정적 캐시를 v66 으로 올림 · SW_APP_VERSION = 'v2.17.32'.
 * v2.17.31: 🛡️ 잠금 화면 긴급 바 상단 이동 + 비밀번호 0 오입력 수정 — 서버 통신 변경 없음(CSS 위치·터치 관통 가드만 변경). 정적 캐시를 v65 로 올림 · SW_APP_VERSION = 'v2.17.31'.
 * v2.17.30: 🎤 긴급 마이크 작은 소리·원거리 발화 보강 — 서버 통신 변경 없음(SpeechRecognition 내장 이벤트·재시도·단계 표시·진단만 변경). 정적 캐시를 v64 로 올림 · SW_APP_VERSION = 'v2.17.30'.
 * v2.17.29: 🛡️ 후면 카메라 역방향 원천 차단(FixA 15m 우회 제거 · FixB 40m 실제 이동방위 veto · FixC 리셋 후 12m 단방향 보류) + 📋 최근 알림 기록(최대 20건 · 카드 안 접힌 details) — 서버 통신 변경 없음. 정적 캐시를 v63 으로 올림 · SW_APP_VERSION = 'v2.17.29'.
 * v2.17.28: 🎤 긴급 마이크 인식 세밀 보강 (자동 재시도 2회·650ms·network 1200ms·늦은 빈 실패 12초 창·abort/400ms 여유 겹침 방지·진단 시도별 오류) — 서버 통신 변경 없음(push/notificationclick 그대로).
 *          — 새 index.html·styles.css·app.js·extras.js 가 바로 반영되도록 정적 캐시를 v62 로 올림 · SW_APP_VERSION = 'v2.17.28'.
 */
var CACHE_NAME = 'rider-voice-app-v91';
var SW_APP_VERSION = 'v2.25.14';
var SHARE_CACHE_NAME = 'rider-voice-share-v1';
var SHARE_IMAGE_PATH = './__share_image__';
var STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './config.js',
  './parser.js',
  './extras.js',
  './ads.js',
  './photos.js',
  './cloud.js',
  './app.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './assets/rider-hero.jpg',
  './rear_cameras.json',
  './privacy.html'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(STATIC_ASSETS).catch(function () {});
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME && key !== SHARE_CACHE_NAME) return caches.delete(key);
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function shareImageUrl() {
  try {
    var base = String((self.location && self.location.href) || '');
    var dir = base.split(/[?#]/)[0].replace(/[^\/]*$/, '');
    return dir + '__share_image__';
  } catch (e) {
    return SHARE_IMAGE_PATH;
  }
}

function shareRedirectUrl() {
  try {
    var base = String((self.location && self.location.href) || '');
    var dir = base.split(/[?#]/)[0].replace(/[^\/]*$/, '');
    return dir + '?share=1';
  } catch (e) {
    return './?share=1';
  }
}

function handleShareTarget(req) {
  return req.formData().then(function (form) {
    var file = null;
    try {
      var files = form.getAll ? form.getAll('image') : [form.get('image')];
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        if (f && typeof f === 'object' && typeof f.size === 'number' && f.size > 0) { file = f; break; }
      }
    } catch (e) { file = null; }
    if (!file) return null;
    var key = shareImageUrl();
    return caches.open(SHARE_CACHE_NAME).then(function (cache) {
      return cache.delete(key).catch(function () {}).then(function () {
        return cache.put(key, new Response(file, {
          headers: {
            'Content-Type': file.type || 'image/jpeg',
            'Cache-Control': 'no-store'
          }
        }));
      });
    });
  }).catch(function () {}).then(function () {
    return Response.redirect(shareRedirectUrl(), 303);
  });
}

/* ── v2.15.0 📲 Web Push 긴급 알림 ── */
var PUSH_TAG = 'rider-voice-urgent';       // v2.15.0 예전 공통 태그 (postId 없는 payload 대비 · 앱은 둘 다 닫는다)
var PUSH_TAG_PREFIX = 'urgent-';           // v2.16.3: 같은 글(postId) 푸시는 같은 태그 → OS 알림 1개로 합침
// v2.25.12: 푸시 알림창 제목은 '긴급 알림' 하나 — 지역·'단속 알림'·'라이더 보이스' 같은 다른 제목을 쓰지 않는다
//  (2026-12-27 사장님: "춘천 단속 알림도 뜨더라. 그거 빼 버리라니까." · "그냥 긴급 알림, 이렇게만 넣으라고.")
var PUSH_TITLE = '긴급 알림';
// v2.25.12: 구서버(send-urgent-push 구버전)가 빈 본문에 붙이던 자동 문구는 사장님 멘트가 아니므로 빈값 처리
function swCleanUrgentBody(text) {
  var s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if (!s) return '';
  var plain = s.replace(/^🚨\s*/, '').trim();
  if (/^(긴급\s*)?(단속\s*)?알림이에요\.?$/.test(plain)) return '';
  if (/^(긴급\s*)?(단속\s*)?알림이?\s*도착했어요\.?$/.test(plain)) return '';
  if (/^(긴급\s*)?(단속\s*)?알림$/.test(plain)) return '';
  return s;
}
var PUSH_ACTIONS = [
  { action: 'listen', title: '🔊 듣기' },
  { action: 'dismiss', title: '닫기' }
];

function swDirUrl() {
  try {
    var base = String((self.location && self.location.href) || '');
    return base.split(/[?#]/)[0].replace(/[^\/]*$/, '');
  } catch (e) {
    return './';
  }
}

/* ── v2.17.15 📍 지역별 긴급 알림 — 앱(app.js)과 같은 지역 범위 규칙(특별시·광역시는 광역 이름 · 그 밖은 시/군 이름) ── */
var SW_REGION_WIDE = [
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
var SW_REGION_PROVINCES = ['강원특별자치도', '강원도', '강원', '경기도', '경기', '충청북도', '충북', '충청남도', '충남', '전북특별자치도', '전라북도', '전북', '전라남도', '전남', '경상북도', '경북', '경상남도', '경남'];
var SW_REGION_CITIES = (function () {
  var names = ('춘천 원주 강릉 동해 태백 속초 삼척 홍천 횡성 영월 평창 정선 철원 화천 양구 인제 고성 양양 ' +
    '수원 고양 용인 성남 부천 화성 안산 남양주 안양 평택 시흥 파주 의정부 김포 광주 하남 오산 이천 안성 구리 포천 의왕 여주 양평 동두천 과천 가평 연천 ' +
    '청주 충주 제천 보은 옥천 영동 증평 진천 괴산 음성 단양 ' +
    '천안 공주 보령 아산 서산 논산 계룡 당진 금산 부여 서천 청양 홍성 예산 태안 ' +
    '전주 군산 익산 정읍 남원 김제 완주 진안 무주 장수 임실 순창 고창 부안 ' +
    '목포 여수 순천 나주 광양 담양 곡성 구례 고흥 보성 화순 장흥 강진 해남 영암 무안 함평 영광 장성 완도 진도 신안 ' +
    '포항 경주 김천 안동 구미 영주 영천 상주 문경 경산 군위 의성 청송 영양 영덕 청도 고령 성주 칠곡 예천 봉화 울진 울릉 ' +
    '창원 진주 통영 사천 김해 밀양 거제 양산 의령 함안 창녕 남해 하동 산청 함양 거창 합천 ' +
    '서귀포').split(' ');
  var m = {};
  for (var i = 0; i < names.length; i++) m[names[i]] = true;
  return m;
})();
var SW_REGION_DONG_RE = /(동|읍|면|가)$/;

function swRegionScopeOf(raw) {
  var s = String(raw == null ? '' : raw).replace(/[·•・,，\/|()\[\]]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  var first = s.split(' ')[0] || '';
  for (var wi = 0; wi < SW_REGION_WIDE.length; wi++) {
    var aliases = SW_REGION_WIDE[wi][1];
    if (first === aliases[2] || first === aliases[0] || first === aliases[1]) return SW_REGION_WIDE[wi][0];
    for (var aj = 0; aj < aliases.length; aj++) {
      if (aliases[aj].length >= 3 && first.indexOf(aliases[aj]) === 0) return SW_REGION_WIDE[wi][0];
    }
  }
  var rest = s;
  for (var i = 0; i < SW_REGION_PROVINCES.length; i++) {
    var pv = SW_REGION_PROVINCES[i];
    if (rest.indexOf(pv) === 0) {
      var tail = rest.slice(pv.length);
      if (pv.length >= 2 && (tail === '' || /^\s/.test(tail) || /^[가-힣]+(시|군)/.test(tail))) { rest = tail.replace(/^\s+/, ''); break; }
    }
  }
  if (!rest) return '';
  var tokens = rest.split(' ');
  var t0 = tokens[0] || '';
  if (t0.length >= 2 && (t0.charAt(t0.length - 1) === '시' || t0.charAt(t0.length - 1) === '군')) return t0.slice(0, -1);
  if (SW_REGION_CITIES[t0]) return t0;
  if (tokens.length >= 2 && t0.length >= 2 && !SW_REGION_DONG_RE.test(t0) && SW_REGION_DONG_RE.test(tokens[1]) && tokens[1].length >= 2) return t0;
  return '';
}

function swSameUrgentRegion(postScope, viewerScope) {
  var a = String(postScope == null ? '' : postScope).trim();
  var b = String(viewerScope == null ? '' : viewerScope).trim();
  if (!a || !b) return true;
  return a === b;
}

// 앱이 message SET_REGION 으로 알려 주는 이 기기의 기본 지역 범위 (서비스워커가 살아 있는 동안 메모리에 유지 · 재시작되면 '' = 거르지 않음)
var clientRegionScope = '';
// v2.25.13: 🔇 앱이 message SET_OWN_URGENT 로 알려 준 '내가 방금 올린 긴급 글' id 목록 — push 핸들러가 그 글은 건너뛴다
var clientOwnUrgentIds = [];
// v2.19.1 🔔 알림 받기/끄기 — push 시 IndexedDB(rider_voice_sw_kv_v1/kv 'alertsOn')를 읽어 꺼짐이면 알림·띵동·낭독을 모두 내지 않는다
var SW_KV_DB = 'rider_voice_sw_kv_v1';
var clientAlertsOn = true;   // 앱 message SET_ALERTS 로 받은 메모리 값 (IndexedDB 를 못 읽을 때 폴백)
function swReadAlertsOn() {
  return new Promise(function (resolve) {
    try {
      if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') { resolve(clientAlertsOn !== false); return; }
      var req = indexedDB.open(SW_KV_DB, 1);
      req.onupgradeneeded = function () { try { if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv'); } catch (e) {} };
      req.onerror = function () { resolve(clientAlertsOn !== false); };
      req.onsuccess = function () {
        try {
          var db = req.result;
          if (!db.objectStoreNames.contains('kv')) { try { db.close(); } catch (e) {} resolve(clientAlertsOn !== false); return; }
          var tx = db.transaction('kv', 'readonly');
          var g = tx.objectStore('kv').get('alertsOn');
          g.onsuccess = function () { try { db.close(); } catch (e) {} resolve(g.result === false ? false : true); };
          g.onerror = function () { try { db.close(); } catch (e) {} resolve(clientAlertsOn !== false); };
        } catch (e) { resolve(clientAlertsOn !== false); }
      };
    } catch (e) { resolve(clientAlertsOn !== false); }
  });
}
function swWriteAlertsOn(on) {
  try {
    if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') return;
    var req = indexedDB.open(SW_KV_DB, 1);
    req.onupgradeneeded = function () { try { if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv'); } catch (e) {} };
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

function swIsOwnUrgentId(postId, ownIds) {
  var key = String(postId || '').trim();
  if (!key) return false;
  var a = ownIds || clientOwnUrgentIds || [];
  for (var i = 0; i < a.length; i++) {
    if (String(a[i] || '').trim() === key) return true;
  }
  return false;
}

// v2.25.13: IndexedDB(rider_voice_sw_kv_v1/kv 'ownUrgentIds') + 메모리(clientOwnUrgentIds) 의 내 긴급 글 id 목록
function swReadOwnUrgentIds() {
  return new Promise(function (resolve) {
    var mem = (clientOwnUrgentIds || []).slice();
    try {
      if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') { resolve(mem); return; }
      var req = indexedDB.open(SW_KV_DB, 1);
      req.onupgradeneeded = function () { try { if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv'); } catch (e) {} };
      req.onerror = function () { resolve(mem); };
      req.onsuccess = function () {
        try {
          var db = req.result;
          if (!db.objectStoreNames.contains('kv')) { try { db.close(); } catch (e) {} resolve(mem); return; }
          var tx = db.transaction('kv', 'readonly');
          var g = tx.objectStore('kv').get('ownUrgentIds');
          g.onsuccess = function () {
            try { db.close(); } catch (e) {}
            var extra = Array.isArray(g.result) ? g.result : [];
            var out = mem.slice();
            for (var i = 0; i < extra.length; i++) {
              var s = String(extra[i] || '').trim();
              if (s && out.indexOf(s) < 0) out.push(s);
            }
            resolve(out);
          };
          g.onerror = function () { try { db.close(); } catch (e) {} resolve(mem); };
        } catch (e) { resolve(mem); }
      };
    } catch (e) { resolve(mem); }
  });
}

function pushPayloadFromEvent(event) {
  var data = {};
  try {
    var raw = '';
    if (event && event.data && typeof event.data.text === 'function') raw = event.data.text();
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        data = (parsed && typeof parsed === 'object') ? parsed : { body: String(raw) };
      } catch (e) {
        data = { body: String(raw) };
      }
    }
  } catch (e) {
    data = {};
  }
  return {
    title: String(data.title || PUSH_TITLE).trim().slice(0, 60) || PUSH_TITLE,
    body: swCleanUrgentBody(String(data.body || '')).slice(0, 120),
    postId: String(data.postId || data.post_id || '').trim().slice(0, 80),
    region: String(data.region || '').trim().slice(0, 20),
    scope: String(data.scope || '').trim().slice(0, 20)
  };
}

function urgentSpeakUrl(payload) {
  return swDirUrl() + '?urgent_speak=' + encodeURIComponent(JSON.stringify(payload));
}

// v2.17.7: 앱이 백그라운드(다른 앱·화면 꺼짐)로 살아 있을 때도 푸시가 오면 그 자리에서 '띵동!' + 음성 낭독이 나오게
//  같은 원본(origin)의 모든 창에 URGENT_SPEAK 를 보낸다. 창을 focus 하지 않고(화면은 그대로) 실패는 조용히 무시한다.
function postUrgentSpeakToClients(payload) {
  try {
    var clientsApi = self.clients;
    if (!clientsApi || typeof clientsApi.matchAll !== 'function') return Promise.resolve();
    return Promise.resolve(clientsApi.matchAll({ type: 'window', includeUncontrolled: true })).then(function (all) {
      var list = all || [];
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (!c || !c.url) continue;
        var same = false;
        try { same = String(c.url).indexOf(self.location.origin) === 0; } catch (e) {}
        if (!same) continue;
        try {
          if (typeof c.postMessage === 'function') c.postMessage({ type: 'URGENT_SPEAK', payload: payload });
        } catch (e2) {}
      }
    }).catch(function () {});
  } catch (e3) { return Promise.resolve(); }
}

self.addEventListener('push', function (event) {
  var p = pushPayloadFromEvent(event);
  // v2.17.15: 내 기본 지역 범위와 다른 지역 긴급 푸시는 알림창·낭독 모두 하지 않는다 (이중 방어)
  var pushScope = p.scope ? swRegionScopeOf(p.scope) : swRegionScopeOf(p.region);
  if (!swSameUrgentRegion(pushScope, clientRegionScope)) return;
  // v2.19.1: 🔕 알림 끄기면 알림창·띵동·URGENT_SPEAK 낭독을 모두 내지 않는다 (IndexedDB 에 저장된 앱 설정을 읽는다)
  var showPush = function (alertsOnNow, ownIds) {
    if (!alertsOnNow) return;
    // v2.25.13: 🔇 내가 방금 올린 긴급 글(postId)이면 보낸 폰에서 다시 울리지 않는다 — 알림창·띵동·URGENT_SPEAK 0
    if (p.postId && swIsOwnUrgentId(p.postId, ownIds)) return;
    // v2.25.12: 푸시 알림창 제목은 항상 '긴급 알림' 하나로 통일 —
    //   구서버(send-urgent-push 미재배포)가 옛 제목(지역·자동 문구)을 보내도 그 문구를 쓰지 않는다
    p.title = PUSH_TITLE;
    // v2.25.12: 본문은 사장님 멘트(p.body)만 — 자동 긴급 문구를 붙이지 않는다
    var body = swCleanUrgentBody(p.body || '');
    // v2.16.3: 같은 글(postId)은 같은 태그 → Database Webhook 과 앱 직접 호출로 푸시가 2번 와도 OS 알림창에서 1개로 합쳐진다.
    //          renotify: false → 같은 태그로 합쳐질 때 다시 소리·진동을 울리지 않는다.
    // v2.25.0: postId 가 비어 있어도 'urgent-' 로 겹치지 않게 시간값을 붙인다(글마다 다른 태그 → 서로 덮어쓰지 않음)
    var tag = PUSH_TAG_PREFIX + (p.postId || String(Date.now()));
    var opts = {
      body: body,
      tag: tag,
      renotify: false,
      silent: false,                 // v2.17.6: 알림 소리를 끄지 않는다(기본값과 같지만 명시 — 앱이 꺼져 있을 때도 알림 소리가 나게)
      requireInteraction: true,
      vibrate: [300, 100, 300, 100, 500],
      icon: './icon-192.png',
      badge: './icon-192.png',
      actions: PUSH_ACTIONS,
      data: {
        url: urgentSpeakUrl(p),
        title: p.title,
        body: p.body,
        postId: p.postId,
        region: p.region,
        scope: p.scope
      }
    };
    var shown = self.registration.showNotification(p.title, opts);
    // v2.17.7: 알림창을 띄운 뒤 같은 원본의 열린 창(백그라운드 포함) 모두에 URGENT_SPEAK 를 보낸다.
    //  notificationclick 과 같은 payload 형태(title, body, postId, region, scope) — 앱이 살아 있으면 알림을 누르지 않아도 바로 읽는다.
    var speakPayload = { title: p.title, body: p.body, postId: p.postId, region: p.region, scope: p.scope };
    return Promise.resolve(shown).then(function () {
      return postUrgentSpeakToClients(speakPayload);
    }).catch(function () {});
  };
  // IndexedDB 를 못 쓰는 환경(시험용 QuickJS 등)은 메모리 값(SET_ALERTS · SET_OWN_URGENT)으로 즉시 판단한다
  if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') {
    showPush(clientAlertsOn !== false, clientOwnUrgentIds);
    return;
  }
  var run = swReadAlertsOn().then(function (alertsOnNow) {
    return swReadOwnUrgentIds().then(function (ownIds) { return showPush(alertsOnNow, ownIds); });
  }).catch(function () {});
  if (event && typeof event.waitUntil === 'function') event.waitUntil(run);
});

self.addEventListener('notificationclick', function (event) {
  var n = event ? event.notification : null;
  var data = (n && n.data) || {};
  var action = String((event && event.action) || '');
  if (action === 'dismiss') {
    if (n && typeof n.close === 'function') n.close();
    return;
  }
  // 🔊 듣기 또는 알림 본문 탭 → 알림창은 바로 닫고 앱에서 큰 소리로 읽어 드린다 (v2.15.0 사장님 지시)
  if (n && typeof n.close === 'function') n.close();
  var payload = {
    title: PUSH_TITLE,
    body: swCleanUrgentBody(String(data.body || '')).slice(0, 120),
    postId: String(data.postId || '').slice(0, 80),
    region: String(data.region || '').slice(0, 20),
    scope: String(data.scope || '').slice(0, 20)
  };
  var targetUrl = String(data.url || urgentSpeakUrl(payload));
  var run = function () {
    var clientsApi = self.clients;
    if (!clientsApi || typeof clientsApi.matchAll !== 'function') {
      if (clientsApi && typeof clientsApi.openWindow === 'function') return clientsApi.openWindow(targetUrl);
      return null;
    }
    return clientsApi.matchAll({ type: 'window', includeUncontrolled: true }).then(function (all) {
      var list = all || [];
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (!c || !c.url) continue;
        var same = false;
        try { same = String(c.url).indexOf(self.location.origin) === 0; } catch (e) {}
        if (!same) continue;
        var focused = (typeof c.focus === 'function') ? c.focus() : Promise.resolve(c);
        return Promise.resolve(focused).then(function () {
          if (typeof c.postMessage === 'function') c.postMessage({ type: 'URGENT_SPEAK', payload: payload, force: true });
        });
      }
      if (clientsApi && typeof clientsApi.openWindow === 'function') return clientsApi.openWindow(targetUrl);
      return null;
    });
  };
  var p = run();
  if (p && typeof p.then === 'function' && event && event.waitUntil) event.waitUntil(p);
});

self.addEventListener('message', function (event) {
  var d = event && event.data;
  if (d && d.type === 'SKIP_WAITING') self.skipWaiting();
  // v2.17.15: 앱이 알려 주는 이 기기의 기본 지역 범위 (예: '춘천' · '서울' · '' = 전국/미설정)
  if (d && d.type === 'SET_REGION') {
    clientRegionScope = swRegionScopeOf(String(d.scope || ''));
  }
  // v2.19.1: 🔔 알림 받기/끄기 — 앱이 알려 주는 값을 메모리와 IndexedDB 에 둘 다 둔다 (push 핸들러가 읽는다)
  if (d && d.type === 'SET_ALERTS') {
    clientAlertsOn = d.on !== false;
    swWriteAlertsOn(clientAlertsOn);
  }
  // v2.25.13: 🔇 내가 방금 올린 긴급 글 id 목록 — push 핸들러가 그 글 푸시를 건너뛴다
  if (d && d.type === 'SET_OWN_URGENT') {
    var own = (d && Array.isArray(d.ids)) ? d.ids : [];
    clientOwnUrgentIds = [];
    for (var oi = 0; oi < own.length; oi++) {
      var os = String(own[oi] || '').trim();
      if (os) clientOwnUrgentIds.push(os);
    }
  }
  // v2.17.13: 앱이 '어느 새 버전인지' 구분해 한 번만 음성 안내할 수 있게 버전을 알려 준다
  if (d && d.type === 'GET_VERSION') {
    try {
      var reply = { type: 'SW_VERSION', version: SW_APP_VERSION };
      if (event.ports && event.ports[0]) event.ports[0].postMessage(reply);
      else if (event.source && typeof event.source.postMessage === 'function') event.source.postMessage(reply);
    } catch (e) {}
  }
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  // Web Share Target: 다른 앱에서 공유한 정산 사진(POST ./?share=1) → 임시 캐시에 넣고 303 리다이렉트
  if (req.method === 'POST' && url.origin === self.location.origin &&
      url.searchParams && url.searchParams.get('share') === '1') {
    event.respondWith(handleShareTarget(req));
    return;
  }

  if (req.method !== 'GET') return;

  // Supabase(인증·광고 실시간 데이터)는 캐시하지 않는다.
  if (/\.supabase\.co$/i.test(url.hostname)) return;

  // v2.17.17 🗺️ 동선 보기 실제 도로 지도 타일 — 서비스워커가 가로채지 않고 브라우저가 직접 받는다(캐시 저장 안 함)
  if (/^(tile\.openstreetmap\.org|a\.basemaps\.cartocdn\.com|b\.basemaps\.cartocdn\.com|c\.basemaps\.cartocdn\.com|basemaps\.cartocdn\.com)$/i.test(url.hostname)) return;
  // v2.18.1 📍 내 위치로 자동 맞추기 — Nominatim 역지오코딩은 서비스워커가 가로채지 않는다(브라우저가 직접 요청·캐시 안 함)
  if (/^nominatim\.openstreetmap\.org$/i.test(url.hostname)) return;
  // v2.19.0 🙋 동네 심부름 — OSRM 도로 실거리도 서비스워커가 가로채지 않는다(브라우저가 직접 요청·캐시 안 함)
  if (/^router\.project-osrm\.org$/i.test(url.hostname)) return;

  // 행안부 도로명주소 API / 프록시(다른 출처) / Netlify Function → 네트워크 우선
  var isApi = /(^|\.)juso\.go\.kr$/i.test(url.hostname) ||
    url.pathname.indexOf('addrlink') >= 0 ||
    url.pathname.indexOf('/api/proxy') >= 0 ||
    url.pathname.indexOf('/.netlify/functions/') === 0 ||
    url.pathname.indexOf('/api/juso') === 0;
  if (isApi || url.origin !== self.location.origin) {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || new Response(JSON.stringify({ results: { common: { errorCode: '-1', errorMessage: '오프라인' }, juso: [] } }), {
            status: 503,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          });
        });
      })
    );
    return;
  }

  // HTML·JS·CSS·설정·매니페스트·후면 카메라 JSON → 항상 네트워크 우선 (새 버전 즉시 반영, 오프라인일 때만 캐시)
  var isAppShell = req.mode === 'navigate' ||
    /\.(html|js|css|webmanifest|json)$/i.test(url.pathname) ||
    url.pathname === '/' || url.pathname.slice(-1) === '/';
  if (isAppShell) {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          if (hit) return hit;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return null;
        });
      })
    );
    return;
  }

  // 이미지·아이콘 등 나머지 정적 파일 → 캐시 우선, 없으면 네트워크
  event.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return null;
      });
    })
  );
});
