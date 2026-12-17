import { NextResponse } from "next/server";
import { MODEL_CATALOG } from "@/data/catalog";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      catalogVersion: MODEL_CATALOG.catalogVersion,
      modelCount: MODEL_CATALOG.models.length,
    },
    { status: 200 },
  );
}
