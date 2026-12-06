import { db } from "@/lib/db";
export async function GET() {
  try {
    await db.query("SELECT 1");
    return Response.json(
      { status: "ready" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { status: "not ready" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
