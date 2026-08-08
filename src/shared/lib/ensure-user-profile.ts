import { currentUser } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/shared/lib/supabase/server";
import type { UserProfile } from "@/types/database";

/**
 * Ensures a user_profiles row exists for the authenticated Clerk user.
 * Uses the service-role client so RLS/anon gaps cannot block app APIs.
 */
export async function ensureUserProfile(
  clerkUserId: string
): Promise<
  Pick<
    UserProfile,
    "id" | "clerk_user_id" | "email" | "default_currency" | "theme_preference"
  >
> {
  const { data: existing, error: lookupError } = await supabaseAdmin
    .from("user_profiles")
    .select("id, clerk_user_id, email, default_currency, theme_preference")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();

  if (lookupError) {
    console.error("ensureUserProfile lookup error:", lookupError);
    throw new Error("Failed to look up user profile");
  }

  if (existing) {
    return existing;
  }

  const user = await currentUser();
  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    "";

  const { data: created, error: insertError } = await supabaseAdmin
    .from("user_profiles")
    .upsert(
      {
        clerk_user_id: clerkUserId,
        email,
        first_name: user?.firstName ?? null,
        last_name: user?.lastName ?? null,
        default_currency: "PHP",
        theme_preference: "clarity",
        custom_theme_config: {},
      },
      { onConflict: "clerk_user_id" }
    )
    .select("id, clerk_user_id, email, default_currency, theme_preference")
    .single();

  if (insertError || !created) {
    console.error("ensureUserProfile upsert error:", insertError);
    throw new Error("Failed to create user profile");
  }

  return created;
}
