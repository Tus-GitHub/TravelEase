import { NextResponse } from "next/server";
import { getPublicPackage } from "@/lib/server/catalogue";

/** GET /api/packages/[id] — one package by numeric id or slug (plan.md §31). */
export async function GET(_request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const pkg = await getPublicPackage(params.id);
  if (!pkg) {
    return NextResponse.json({ error: "Package not found." }, { status: 404 });
  }
  return NextResponse.json({ package: pkg });
}
