import * as Sentry from "@sentry/nextjs";

const isProd = process.env.NODE_ENV === "production";

/**
 * "무료 유지" 목표:
 * - 트레이싱/리플레이/프로파일링: 0
 * - 에러도 샘플링 + 노이즈 필터
 * - PII 기본 차단
 */
Sentry.init({
  dsn: process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN,
  // enabled: true, // prod만 켜고, staging/dev는 필요 시 별도 DSN로
  enableLogs: true,
  // environment: process.env.VERCEL_ENV || process.env.NODE_ENV,

  // ✅ 에러 샘플링 (무료 유지용 핵심)
  // 1.0 = 100% 전송, 0.2 = 20% 전송
  // sampleRate: 0.1, // 처음엔 0.1~0.3 추천

  // ✅ 성능/트레이싱은 일단 OFF (이벤트 쿼터 압박 줄이기)
  tracesSampleRate: isProd ? 0.1 : 1.0, // tracing 끄기  
  // profilesSampleRate: 0,

  // ✅ Replay도 OFF (무료 유지 목적이면 처음엔 꺼두는 게 안전)
  // replaysSessionSampleRate: 0,
  // replaysOnErrorSampleRate: 0, // 필요할 때만 켜기  

  // ✅ PII 기본 차단
  sendDefaultPii: false,

  // 노이즈가 심한 것들은 아예 안 보냄(예: fetch 취소/네트워크/봇)
  // ignoreErrors: [
  //   "AbortError",
  //   "ECONNRESET",
  //   "EPIPE",
  //   "ETIMEDOUT",
  //   "FetchError",
  // ],

  beforeSend(event, hint) {
    // 1) 사용자 식별/아이피 제거
    if (event.user) {
      delete event.user.email;
      delete event.user.ip_address;
    }

    // 2) request에서 민감정보 제거
    if (event.request) {
      // query string에 토큰 들어가면 제거
      if (event.request.query_string) {
        event.request.query_string = "[Filtered]";
      }
      // 쿠키 제거
      delete (event.request as any).cookies;

      // 헤더에서 토큰/쿠키/authorization 제거
      const headers = event.request.headers || {};
      for (const k of Object.keys(headers)) {
        const key = k.toLowerCase();
        if (key.includes("cookie") || key.includes("authorization") || key.includes("token")) {
          delete (headers as any)[k];
        }
      }
      event.request.headers = headers;
    }

    // 3) 예외 메시지에 토큰/비번이 섞였을 때 대비(간단 마스킹)
    const msg =
      event.exception?.values?.[0]?.value || event.message || "";
    if (typeof msg === "string" && /bearer\s+|apikey=|token=|password=/i.test(msg)) {
      // 너무 공격적으로 자르면 디버깅이 안 되므로, 이벤트 자체를 버리거나 메시지만 필터
      event.message = "[Filtered]";
    }

    // 4) (선택) 기대 가능한 4xx는 버리기
    const status = (event.contexts as any)?.response?.status_code;
    if (typeof status === "number" && status >= 400 && status < 500) {
      return null;
    }

    return event;
  },
});