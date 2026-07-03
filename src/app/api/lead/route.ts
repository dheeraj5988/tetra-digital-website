import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({
  // Accept "+91 97728 80079", "9772880079", etc. Normalized below.
  phone: z.string().min(6).max(20),
  interest: z.string().min(1).max(120),
  interestType: z.enum(["PRODUCT", "CATEGORY"]).default("PRODUCT"),
  productSlug: z.string().max(120).optional(),
  source: z.string().max(60).optional().default("quickstart-popup"),
});

/** Keep digits, strip a leading 91/0 so we store a clean 10-digit-ish number. */
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export async function POST(req: Request) {
  let parsed;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid lead payload" }, { status: 400 });
  }

  const phone = normalizePhone(parsed.phone);
  if (phone.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid phone number." },
      { status: 400 }
    );
  }

  // Without a DB we still succeed so the UX flows; the lead just isn't stored.
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, persisted: false });
  }

  try {
    await prisma.lead.create({
      data: {
        phone,
        interest: parsed.interest,
        interestType: parsed.interestType,
        productSlug: parsed.productSlug,
        source: parsed.source,
        status: "NEW",
      },
    });
    return NextResponse.json({ ok: true, persisted: true });
  } catch (err) {
    console.error("[lead] persist failed:", err);
    // Don't block the user; the number can still reach WhatsApp.
    return NextResponse.json({ ok: true, persisted: false });
  }
}
