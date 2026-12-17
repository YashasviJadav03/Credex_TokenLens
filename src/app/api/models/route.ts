import { NextResponse } from "next/server";
import { MODEL_CATALOG } from "@/data/catalog";
import { PROVIDER_POLICIES } from "@/data/provider-policies";

export async function GET() {
  return NextResponse.json(
    {
      success: true,
      catalogVersion: MODEL_CATALOG.catalogVersion,
      checkedAt: MODEL_CATALOG.checkedAt,
      providers: PROVIDER_POLICIES,
      models: MODEL_CATALOG.models,
    },
    { status: 200 },
  );
}
