
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { routineTips } from "@/db/schema"; // Using routineTips table now
import { eq } from "drizzle-orm";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const uploadId = searchParams.get("id");

    if (!uploadId) {
      return NextResponse.json(
        { error: "Upload ID is required" },
        { status: 400 }
      );
    }

    const routine = await db
      .select()
      .from(routineTips)
      .where(eq(routineTips.uploadId, uploadId))
      .limit(1);

    if (!routine || routine.length === 0) {
      return NextResponse.json({ error: "Routine not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      routine: routine[0].routineData, // routineData contains the routine JSON
    });
  } catch (error) {
    console.error("Error fetching routine:", error);
    return NextResponse.json(
     { error: "Failed to fetch routine" },
      { status: 500 }
    );
  }
}
