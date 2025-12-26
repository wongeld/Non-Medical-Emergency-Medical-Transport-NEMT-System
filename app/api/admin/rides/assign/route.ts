import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 });
    }

    const decoded = verifyToken(token) as any;
    if (!decoded || decoded.type !== "admin") {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { rideId, driverId } = await request.json();

    if (!rideId || !driverId) {
      return NextResponse.json(
        { error: "Ride ID and driver ID are required" },
        { status: 400 }
      );
    }

    // Assign driver to ride but keep status as 'assigned' so driver can accept/reject
    const sql = `
      UPDATE rides 
      SET driver_id = ?, status = 'assigned'
      WHERE reference_number = ?
    `;

    await query(sql, [driverId, rideId]);

    return NextResponse.json({
      success: true,
      message: "Driver assigned successfully",
    });
  } catch (error) {
    console.error("Driver assignment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
