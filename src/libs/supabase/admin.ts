import { createClient } from "@supabase/supabase-js";
import { env } from "@/env/t3-env";
import { Database } from "@/types";

export const createAdminClient = async () => {
  return createClient<Database>(
    env.SUPABASE_URL!,
    env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
};
