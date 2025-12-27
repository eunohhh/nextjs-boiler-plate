import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { Database } from "@/types";

const SUPABASE_PROJECT_ID = process.env.SUPABASE_PROJECT_ID!;

export async function supabaseMiddleware(request: NextRequest) {
  // Create an unmodified response
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          const allCookies = request.cookies.getAll();
          const supabaseCookies = allCookies.filter(
            (cookie) =>
              !cookie.name.includes("code-verifier") &&
              cookie.name.startsWith(`sb-${SUPABASE_PROJECT_ID}-auth-token`)
          );
          return supabaseCookies;
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }

          supabaseResponse = NextResponse.next({
            request,
          });

          for (const { name, value, options } of cookiesToSet) {
            supabaseResponse.cookies.set(name, value, options);
          }
        },
      },
    }
  );

  const { pathname } = request.nextUrl;

  // UUID 형식 체크 (8-4-4-4-12 형식)
  const uuidRegex =
    /^\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const uuidWithSubPathRegex =
    /^\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\//i;
  const isUuidPath =
    uuidRegex.test(pathname) || uuidWithSubPathRegex.test(pathname);

  // /{uuid}/input 경로는 보호하지 않음
  const isInputPath =
    /^\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/input$/i.test(
      pathname
    );

  const isProtectedRoute =
    pathname.includes("/mypage") ||
    pathname.includes("/admin") ||
    (isUuidPath && !isInputPath);

  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  const supabaseCookies = allCookies.filter(
    (cookie) =>
      !cookie.name.includes("code-verifier") &&
      cookie.name.startsWith(`sb-${SUPABASE_PROJECT_ID}-auth-token`)
  );
  // console.log("supabaseCookies", supabaseCookies);

  // auth session missing 방지!
  if (supabaseCookies.length === 0) {
    // 일치하는 쿠키가 없고 보호된 경로라면 리다이렉트
    if (isProtectedRoute) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return supabaseResponse;
  }
  // 쿠키가 있을 때만 유저 정보 조회
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // if (error) {
  //   console.error("supabase error in middleware ====>", error);
  // }

  if (isProtectedRoute && !user) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return supabaseResponse;
}
