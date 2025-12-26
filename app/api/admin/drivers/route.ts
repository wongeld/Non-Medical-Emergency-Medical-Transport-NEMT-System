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

    // Get all drivers with vehicle information
    const sql = `
      SELECT 
        d.*,
        v.make as vehicle_make,
        v.model as vehicle_model,
        v.year as vehicle_year,
        v.plate_number as vehicle_plate,
        v.wheelchair_accessible
      FROM drivers d
      LEFT JOIN vehicles v ON d.id = v.driver_id
      ORDER BY d.created_at DESC
    `

    const drivers = await query(sql)

    return NextResponse.json(drivers)
  } catch (error) {
    console.error("Drivers fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
