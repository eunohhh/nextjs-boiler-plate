import * as Sentry from "@sentry/nextjs";

const isProd = process.env.NODE_ENV === "production";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: true,
  enableLogs: true,
  // environment: process.env.NEXT_PUBLIC_VERCEL_ENV || "production",

  // sampleRate: isProd ? 0.1 : 1.0,      
  tracesSampleRate: isProd ? 0.1 : 1.0,   
  // profilesSampleRate: 0,
  // replaysSessionSampleRate: 0,
  // replaysOnErrorSampleRate: 0,

  // Adds request headers and IP for users
  sendDefaultPii: true,

  beforeSend(event) {
    // URL query에 토큰/이메일 섞일 수 있어서 간단히 보호
    if (event.request?.url && /token=|apikey=|password=/i.test(event.request.url)) {
      event.request.url = "[Filtered]";
    }
    return event;
  },
});

// This export will instrument router navigations
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
