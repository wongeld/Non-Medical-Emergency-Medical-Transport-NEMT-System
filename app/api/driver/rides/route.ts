import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 });
    }

    const decoded = verifyToken(token) as any;
    if (!decoded || decoded.type !== "driver") {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    // Get rides assigned to this driver (including assigned status)
    const sql = `
      SELECT * FROM rides 
      WHERE driver_id = ? 
      ORDER BY pickup_time ASC
    `;

    const rides = await query(sql, [decoded.id]);

    return NextResponse.json(rides);
  } catch (error) {
    console.error("Rides fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
