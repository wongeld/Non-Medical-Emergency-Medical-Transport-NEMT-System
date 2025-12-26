import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { generateReferenceNumber } from "@/lib/auth";
import { sendBookingConfirmation } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      user_full_name,
      user_email,
      user_phone,
      pickup_location,
      dropoff_location,
      pickup_time,
      return_trip,
      return_time,
    } = body;

    // Validate required fields
    if (
      !user_full_name ||
      !user_email ||
      !user_phone ||
      !pickup_location ||
      !dropoff_location ||
      !pickup_time
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Generate unique reference number
    const referenceNumber = generateReferenceNumber();

    // Insert ride into database
    const sql = `
      INSERT INTO rides (
        reference_number, user_email, user_phone, user_full_name,
        pickup_location, dropoff_location, pickup_time, return_trip, return_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await query(sql, [
      referenceNumber,
      user_email,
      user_phone,
      user_full_name,
      pickup_location,
      dropoff_location,
      pickup_time,
      return_trip,
      return_time || null,
    ]);

    // Try to send confirmation email (don't fail if email fails)
    try {
      await sendBookingConfirmation(user_email, body, referenceNumber);
    } catch (emailError) {
      console.error(
        "Email sending failed, but booking was successful:",
        emailError
      );
      // Continue with successful response even if email fails
    }

    return NextResponse.json({
      success: true,
      referenceNumber,
      message: "Ride booked successfully",
    });
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
