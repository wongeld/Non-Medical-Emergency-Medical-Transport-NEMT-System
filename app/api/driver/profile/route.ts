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
    if (!decoded || decoded.type !== "driver") {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    // Get driver profile with vehicle information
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
      WHERE d.id = ?
    `

    const results = (await query(sql, [decoded.id])) as any[]

    if (results.length === 0) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 })
    }

    const driver = results[0]

    const response = {
      id: driver.id,
      full_name: driver.full_name,
      email: driver.email,
      phone: driver.phone,
      license_number: driver.license_number,
      address: driver.address,
      approved: driver.approved,
      vehicle: driver.vehicle_make
        ? {
            make: driver.vehicle_make,
            model: driver.vehicle_model,
            year: driver.vehicle_year,
            plate_number: driver.vehicle_plate,
            wheelchair_accessible: driver.wheelchair_accessible,
          }
        : null,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Profile fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
