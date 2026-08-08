import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { ensureUserProfile } from "@/shared/lib/ensure-user-profile";
import { supabaseAdmin } from "@/shared/lib/supabase/server";

const updateProfileSchema = z.object({
  default_currency: z.string().length(3).optional(),
  theme_preference: z.enum(["clarity", "focus"]).optional(),
  custom_gemini_api_key: z.string().optional().nullable(),
  first_name: z.string().optional().nullable(),
  last_name: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const ensured = await ensureUserProfile(userId);
    const { data: profile, error } = await supabaseAdmin
      .from("user_profiles")
      .select(
        "id, clerk_user_id, email, first_name, last_name, default_currency, theme_preference, custom_gemini_api_key, created_at, updated_at"
      )
      .eq("id", ensured.id)
      .single();

    if (error || !profile) {
      throw error ?? new Error("Profile not found");
    }

    return NextResponse.json({
      ...profile,
      custom_gemini_api_key: profile.custom_gemini_api_key ? "••••••••" : null,
      has_custom_gemini_api_key: Boolean(profile.custom_gemini_api_key),
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = updateProfileSchema.parse(body);
    const ensured = await ensureUserProfile(userId);

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (validated.default_currency !== undefined) {
      updates.default_currency = validated.default_currency;
    }
    if (validated.theme_preference !== undefined) {
      updates.theme_preference = validated.theme_preference;
    }
    if (validated.first_name !== undefined) {
      updates.first_name = validated.first_name;
    }
    if (validated.last_name !== undefined) {
      updates.last_name = validated.last_name;
    }
    if (validated.custom_gemini_api_key !== undefined) {
      updates.custom_gemini_api_key =
        validated.custom_gemini_api_key === ""
          ? null
          : validated.custom_gemini_api_key;
    }

    const { data: profile, error } = await supabaseAdmin
      .from("user_profiles")
      .update(updates)
      .eq("id", ensured.id)
      .select(
        "id, clerk_user_id, email, first_name, last_name, default_currency, theme_preference, created_at, updated_at"
      )
      .single();

    if (error || !profile) {
      throw error ?? new Error("Failed to update profile");
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Update profile error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid profile data", details: error.flatten() },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
