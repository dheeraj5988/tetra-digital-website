import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateTotals } from "@/lib/whatsapp";
import type { CartLine } from "@/lib/types";

const lineSchema = z.object({
  productId: z.string(),
  name: z.string(),
  slug: z.string(),
  duration: z.string(),
  pricePaise: z.number().int().nonnegative(),
  imageUrl: z.string().default(""),
  quantity: z.number().int().positive(),
});

const bodySchema = z.object({
  reference: z.string().min(3).max(32),
  customerName: z.string().max(120).optional().default(""),
  lines: z.array(lineSchema).min(1),
  whatsappUrl: z.string().url(),
});

/**
 * Best-effort order recording when a WhatsApp checkout is initiated.
 * The storefront does not block on this — if the DB is absent we simply
 * acknowledge so the client can still open WhatsApp.
 */
export async function POST(req: Request) {
  let parsed;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "Invalid order payload" },
      { status: 400 }
    );
  }

  const lines = parsed.lines as CartLine[];
  const totals = calculateTotals(lines);

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, persisted: false, reference: parsed.reference });
  }

  try {
    await prisma.order.create({
      data: {
        reference: parsed.reference,
        customerName: parsed.customerName,
        totalPaise: totals.totalPaise,
        itemsJson: lines as unknown as object,
        whatsappUrl: parsed.whatsappUrl,
        status: "INITIATED",
      },
    });
    return NextResponse.json({ ok: true, persisted: true, reference: parsed.reference });
  } catch (err) {
    // Don't fail checkout on a DB hiccup; the WhatsApp message is the source of truth.
    console.error("[checkout] persist failed:", err);
    return NextResponse.json({ ok: true, persisted: false, reference: parsed.reference });
  }
}
