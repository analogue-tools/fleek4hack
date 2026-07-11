import { NextResponse } from "next/server";
import { saveItem, getItems } from "@/lib/db/jsonStore";
import { ItemMetadataSchema } from "@/lib/schema/item";

export async function GET() {
  return NextResponse.json({ items: getItems() });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const item = ItemMetadataSchema.parse({
      ...body,
      listed_at: body.listed_at ?? new Date().toISOString(),
    });
    const saved = saveItem(item);
    return NextResponse.json({ item: saved }, { status: 201 });
  } catch (error) {
    console.error("Save item error:", error);
    return NextResponse.json({ error: "Invalid item metadata" }, { status: 400 });
  }
}
