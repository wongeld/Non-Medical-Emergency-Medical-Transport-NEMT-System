import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { generateToken, comparePassword } from "@/lib/auth";
import { el } from "date-fns/locale";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find driver by email
    const drivers = (await query("SELECT * FROM drivers WHERE email = ?", [
      email,
    ])) as any[];

    if (drivers.length === 0) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const driver = drivers[0];

    // Check if driver has a password_hash field
    if (!driver.password_hash) {
      return NextResponse.json(
        { error: "Driver password not set. Please contact admin." },
        { status: 401 }
      );
    }

    // Compare the plain text password (user input) with the hashed password from database
    const isValidPassword = await comparePassword(
      password,
      driver.password_hash
    );

    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = generateToken({
      id: driver.id,
      email: driver.email,
      type: "driver",
    });

    return NextResponse.json({
      success: true,
      token,
      driver: {
        id: driver.id,
        full_name: driver.full_name,
        email: driver.email,
      },
    });
  } catch (error) {
    console.error("Driver login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
