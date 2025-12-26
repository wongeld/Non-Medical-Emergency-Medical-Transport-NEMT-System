import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { verifyToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const decoded = verifyToken(token) as any
    if (!decoded || decoded.type !== "admin") {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    // Get all rides with driver information
    const sql = `
      SELECT 
        r.*,
        d.full_name as driver_name,
        d.phone as driver_phone
      FROM rides r
      LEFT JOIN drivers d ON r.driver_id = d.id
      ORDER BY r.created_at DESC
    `

    const rides = await query(sql)

    return NextResponse.json(rides)
  } catch (error) {
    console.error("Rides fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
