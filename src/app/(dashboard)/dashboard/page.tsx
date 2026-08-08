import { auth } from "@clerk/nextjs/server";
import { ensureUserProfile } from "@/shared/lib/ensure-user-profile";
import { supabaseAdmin } from "@/shared/lib/supabase/server";
import { DashboardClient } from "./dashboard-client";
import React, { Suspense } from "react";

async function getDashboardData(userId: string) {
  const userProfile = await ensureUserProfile(userId);

  // Load the full history once; the client filters by viewed month.
  const { data: transactions = [] } = await supabaseAdmin
    .from("transactions")
    .select("*")
    .eq("user_id", userProfile.id)
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(5000);

  return {
    userProfile,
    transactions: transactions ?? [],
  };
}

export default async function DashboardPage(): Promise<React.JSX.Element> {
  const { userId } = await auth();

  if (!userId) {
    return <div>Unauthorized</div>;
  }

  const { transactions } = await getDashboardData(userId);

  return (
    <Suspense
      fallback={
        <div className="text-muted-foreground py-10 text-sm">Loading…</div>
      }
    >
      <DashboardClient initialTransactions={transactions} />
    </Suspense>
  );
}
