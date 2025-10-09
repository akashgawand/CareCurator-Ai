import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { routineTips } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = 'force-dynamic'; 

export async function GET(request) {
  console.log("=== GET /api/get-routine called ===");
  
  try {
    const { searchParams } = new URL(request.url);
    const uploadId = searchParams.get("id");

    console.log("Upload ID:", uploadId);

    if (!uploadId) {
      console.log("❌ No upload ID provided");
      return NextResponse.json(
        { error: "Upload ID is required" },
        { status: 400 }
      );
    }

    console.log("🔌 Connecting to database...");
    
    const routine = await db
      .select()
      .from(routineTips)
      .where(eq(routineTips.uploadId, uploadId))
      .limit(1);

    console.log("✅ Query successful, rows:", routine.length);

    if (!routine || routine.length === 0) {
      console.log("⚠️ No routine found for ID:", uploadId);
      return NextResponse.json({ error: "Routine not found" }, { status: 404 });
    }

    console.log("✅ Returning routine data");
    return NextResponse.json({
      success: true,
      routine: routine[0].routineData,
    });
  } catch (error) {
   
    console.error("❌❌❌ ERROR in get-routine:");
    console.error("Message:", error.message);
    console.error("Stack:", error.stack);
    console.error("Full error:", JSON.stringify(error, null, 2));
    
    return NextResponse.json(
      { 
        error: "Failed to fetch routine",
        message: error.message,
    
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
