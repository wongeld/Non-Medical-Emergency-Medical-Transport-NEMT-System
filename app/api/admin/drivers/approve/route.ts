import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { verifyToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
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

    const { driverId } = await request.json()

    if (!driverId) {
      return NextResponse.json({ error: "Driver ID is required" }, { status: 400 })
    }

    // Approve driver
    const sql = `UPDATE drivers SET approved = true WHERE id = ?`
    await query(sql, [driverId])

    return NextResponse.json({ success: true, message: "Driver approved successfully" })
  } catch (error) {
    console.error("Driver approval error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
