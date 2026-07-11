import { NextResponse } from "next/server";
import { mockExtractDraft } from "@/lib/vlm/extract.mock";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const supplierId = (body.supplier_id as string) ?? "sup_001";
    const draft = mockExtractDraft(supplierId);
    return NextResponse.json({
      draft,
      source: "mock_vlm",
      message: "Mock VLM extraction — validate fields before saving",
    });
  } catch (error) {
    console.error("Extract error:", error);
    return NextResponse.json({ error: "Extraction failed", fallback: "manual" }, { status: 500 });
  }
}
