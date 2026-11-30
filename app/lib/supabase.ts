import { createClient } from "@supabase/supabase-js";

// .env.local
// NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
// NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);