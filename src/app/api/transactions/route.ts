import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { ensureUserProfile } from "@/shared/lib/ensure-user-profile";
import { supabaseAdmin } from "@/shared/lib/supabase/server";

const createTransactionSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().length(3),
  transaction_type: z.enum(["income", "expense"]),
  merchant_name: z.string().optional(),
  category: z.string().optional(),
  transaction_date: z.string(),
  description: z.string().optional(),
  notes: z.string().optional(),
  image_url: z.string().optional(),
  is_ai_parsed: z.boolean().default(false),
  confidence_score: z.number().min(0).max(1).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createTransactionSchema.parse(body);

    const userProfile = await ensureUserProfile(userId);

    const { data: transaction, error } = await supabaseAdmin
      .from("transactions")
      .insert({
        user_id: userProfile.id,
        ...validatedData,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error("Create transaction error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid transaction data", details: error.flatten() },
        { status: 400 }
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to create transaction";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const type = searchParams.get("type") as "income" | "expense" | null;
    const q = searchParams.get("q")?.trim() ?? "";
    const from = searchParams.get("from")?.trim() ?? "";
    const to = searchParams.get("to")?.trim() ?? "";
    const offset = (page - 1) * limit;

    const userProfile = await ensureUserProfile(userId);

    let query = supabaseAdmin
      .from("transactions")
      .select("*")
      .eq("user_id", userProfile.id)
      .order("transaction_date", { ascending: false });

    if (type && ["income", "expense"].includes(type)) {
      query = query.eq("transaction_type", type);
    }

    if (q) {
      query = query.or(
        `merchant_name.ilike.%${q}%,category.ilike.%${q}%,description.ilike.%${q}%`
      );
    }

    if (from) {
      query = query.gte("transaction_date", from);
    }
    if (to) {
      query = query.lte("transaction_date", to);
    }

    // Date windows / full dumps skip pagination.
    if (!from && !to && limit < 500) {
      query = query.range(offset, offset + limit - 1);
    } else {
      query = query.limit(Math.min(Math.max(limit, 500), 5000));
    }

    const { data: transactions, error } = await query;

    if (error) {
      throw error;
    }

    return NextResponse.json(transactions);
  } catch (error) {
    console.error("Get transactions error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch transactions";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
