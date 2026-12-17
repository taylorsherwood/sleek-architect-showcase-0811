import { supabase } from "@/integrations/supabase/client";
import { toCommunityRecord } from "@/lib/communityCoerce";

/** Private fields are read only after the server verifies the admin session. */
export async function loadAdminCommunity(slug: string) {
  const { data, error } = await supabase.functions.invoke("get-community-report", {
    body: { mode: "admin", slug },
  });
  if (error || !data?.community) throw new Error("Could not load community. Please try again.");
  return toCommunityRecord(data.community);
}