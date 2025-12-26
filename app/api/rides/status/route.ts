import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const referenceNumber = searchParams.get("ref")

    if (!referenceNumber) {
      return NextResponse.json({ error: "Reference number is required" }, { status: 400 })
    }

    // Get ride details with driver and vehicle information
    const sql = `
      SELECT 
        r.*,
        d.full_name as driver_name,
        d.phone as driver_phone,
        d.email as driver_email,
        v.make as vehicle_make,
        v.model as vehicle_model,
        v.year as vehicle_year,
        v.plate_number as vehicle_plate
      FROM rides r
      LEFT JOIN drivers d ON r.driver_id = d.id
      LEFT JOIN vehicles v ON d.id = v.driver_id
      WHERE r.reference_number = ?
    `

    const results = (await query(sql, [referenceNumber])) as any[]

    if (results.length === 0) {
      return NextResponse.json({ error: "Ride not found" }, { status: 404 })
    }

    const ride = results[0]

    // Format the response
    const response = {
      reference_number: ride.reference_number,
      user_full_name: ride.user_full_name,
      user_phone: ride.user_phone,
      pickup_location: ride.pickup_location,
      dropoff_location: ride.dropoff_location,
      pickup_time: ride.pickup_time,
      return_trip: ride.return_trip,
      return_time: ride.return_time,
      status: ride.status,
      created_at: ride.created_at,
      driver: ride.driver_name
        ? {
            full_name: ride.driver_name,
            phone: ride.driver_phone,
            email: ride.driver_email,
          }
        : null,
      vehicle: ride.vehicle_make
        ? {
            make: ride.vehicle_make,
            model: ride.vehicle_model,
            year: ride.vehicle_year,
            plate_number: ride.vehicle_plate,
          }
        : null,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Status check error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
