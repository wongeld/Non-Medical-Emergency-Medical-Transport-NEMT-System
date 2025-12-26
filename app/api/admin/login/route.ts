import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { generateToken, comparePassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    // Check admin credentials from database
    const admins = (await query("SELECT * FROM admins WHERE username = ?", [
      username,
    ])) as any[];

    if (admins.length === 0) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const admin = admins[0];

    // Compare the plain text password (user input) with the hashed password from database
    const isValidPassword = await comparePassword(
      password,
      admin.password_hash
    );

    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = generateToken({
      id: admin.id,
      username: admin.username,
      type: "admin",
    });

    return NextResponse.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        username: admin.username,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
