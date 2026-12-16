import { createClient } from "@/lib/supabase/client";

export type BuyerProfile = {
  id: string;
  full_name?: string | null;
  phone?: string | null;
  whatsapp_phone?: string | null;
  role?: string | null;
};

export async function getCurrentUserAndProfile(): Promise<{
  user: any | null;
  profile: BuyerProfile | null;
}> {
  const supabase = createClient();
  const { data: authData } = await supabase.auth.getUser();
  const user = authData?.user || null;

  if (!user) return { user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile: (profile as BuyerProfile) || null };
}