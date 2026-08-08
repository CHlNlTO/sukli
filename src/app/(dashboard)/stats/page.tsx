import { auth } from "@clerk/nextjs/server";
import { ensureUserProfile } from "@/shared/lib/ensure-user-profile";
import { supabaseAdmin } from "@/shared/lib/supabase/server";
import { StatsClient } from "./stats-client";

export default async function StatsPage() {
  const { userId } = await auth();
  if (!userId) return <div>Unauthorized</div>;

  const profile = await ensureUserProfile(userId);
  const yearAgo = new Date();
  yearAgo.setFullYear(yearAgo.getFullYear() - 1);

  const { data: transactions = [] } = await supabaseAdmin
    .from("transactions")
    .select("*")
    .eq("user_id", profile.id)
    .gte("transaction_date", yearAgo.toISOString().split("T")[0])
    .order("transaction_date", { ascending: false });

  return <StatsClient transactions={transactions ?? []} />;
}
