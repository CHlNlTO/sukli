import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { ensureUserProfile } from "@/shared/lib/ensure-user-profile";
import { supabaseAdmin } from "@/shared/lib/supabase/server";

const updateTransactionSchema = z.object({
  amount: z.number().positive().optional(),
  currency: z.string().length(3).optional(),
  transaction_type: z.enum(["income", "expense"]).optional(),
  merchant_name: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  transaction_date: z.string().optional(),
  description: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  image_url: z.string().optional().nullable(),
  is_ai_parsed: z.boolean().optional(),
  confidence_score: z.number().min(0).max(1).optional().nullable(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { error: "Missing transaction id" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedData = updateTransactionSchema.parse(body);
    const userProfile = await ensureUserProfile(userId);

    const { data: transaction, error } = await supabaseAdmin
      .from("transactions")
      .update({
        ...validatedData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", userProfile.id)
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json(
          { error: "Transaction not found" },
          { status: 404 }
        );
      }
      throw error;
    }

    return NextResponse.json(transaction);
  } catch (error) {
    console.error("Update transaction error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid transaction data", details: error.flatten() },
        { status: 400 }
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to update transaction";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { error: "Missing transaction id" },
        { status: 400 }
      );
    }

    const userProfile = await ensureUserProfile(userId);

    const { data, error } = await supabaseAdmin
      .from("transactions")
      .delete()
      .eq("id", id)
      .eq("user_id", userProfile.id)
      .select("id")
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("Delete transaction error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to delete transaction";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
