import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { verifyToken, hashPassword } from "@/lib/auth"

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

    const { driverId, password } = await request.json()

    if (!driverId || !password) {
      return NextResponse.json({ error: "Driver ID and password are required" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters long" }, { status: 400 })
    }

    // Hash the password
    const passwordHash = await hashPassword(password)

    // Update driver password
    await query("UPDATE drivers SET password_hash = ? WHERE id = ?", [passwordHash, driverId])

    return NextResponse.json({
      success: true,
      message: "Driver password set successfully",
    })
  } catch (error) {
    console.error("Set driver password error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
