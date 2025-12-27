import { NextRequest } from "next/server";
import { supabaseMiddleware } from "@/libs/supabase/middleware";

export async function proxy(request: NextRequest) {
  return await supabaseMiddleware(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!monitoring|api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
