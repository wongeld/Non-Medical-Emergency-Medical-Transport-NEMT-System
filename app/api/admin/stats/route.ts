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

    // Get statistics
    const [totalRidesResult, pendingRidesResult, activeDriversResult] = (await Promise.all([
      query("SELECT COUNT(*) as count FROM rides"),
      query('SELECT COUNT(*) as count FROM rides WHERE status = "pending"'),
      query("SELECT COUNT(*) as count FROM drivers WHERE approved = true"),
    ])) as any[]

    const stats = {
      totalRides: totalRidesResult[0].count,
      pendingRides: pendingRidesResult[0].count,
      activeDrivers: activeDriversResult[0].count,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Stats fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
