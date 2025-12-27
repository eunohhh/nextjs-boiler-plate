import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/env/t3-env";
import { Database } from "@/types";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.SUPABASE_URL,
    env.SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          const allCookies = cookieStore.getAll();
          const supabaseCookies = allCookies.filter(
            (cookie) =>
              !cookie.name.includes("code-verifier") &&
              cookie.name.startsWith(`sb-${env.SUPABASE_PROJECT_ID}-auth-token`)
          );
          return supabaseCookies;
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  );
}
