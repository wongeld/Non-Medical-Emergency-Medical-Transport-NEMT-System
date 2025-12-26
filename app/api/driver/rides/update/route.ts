import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { sendRideAcceptedEmail, sendRideCompletedEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 });
    }

    const decoded = verifyToken(token) as any;
    if (!decoded || decoded.type !== "driver") {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { rideId, status } = await request.json();

    if (!rideId || !status) {
      return NextResponse.json(
        { error: "Ride ID and status are required" },
        { status: 400 }
      );
    }

    // Validate status
    const validStatuses = ["accepted", "rejected", "completed"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Get ride details before updating
    const rideDetails = (await query(
      "SELECT * FROM rides WHERE reference_number = ? AND driver_id = ?",
      [rideId, decoded.id]
    )) as any[];

    if (rideDetails.length === 0) {
      return NextResponse.json(
        { error: "Ride not found or not assigned to you" },
        { status: 404 }
      );
    }

    const ride = rideDetails[0];

    // Get driver details
    const driverDetails = (await query(
      `SELECT d.*, v.make as vehicle_make, v.model as vehicle_model, v.year as vehicle_year, v.plate_number as vehicle_plate
       FROM drivers d 
       LEFT JOIN vehicles v ON d.id = v.driver_id 
       WHERE d.id = ?`,
      [decoded.id]
    )) as any[];

    const driver = driverDetails[0];
    const driverInfo = {
      full_name: driver.full_name,
      phone: driver.phone,
      email: driver.email,
      vehicle: driver.vehicle_make
        ? {
            make: driver.vehicle_make,
            model: driver.vehicle_model,
            year: driver.vehicle_year,
            plate_number: driver.vehicle_plate,
          }
        : null,
    };

    // Update ride status
    await query(
      "UPDATE rides SET status = ? WHERE reference_number = ? AND driver_id = ?",
      [status, rideId, decoded.id]
    );

    // Handle different status updates
    if (status === "accepted") {
      // Send email to customer about ride acceptance
      try {
        await sendRideAcceptedEmail(ride.user_email, ride, driverInfo);
      } catch (emailError) {
        console.error("Failed to send ride accepted email:", emailError);
      }

      // Create notification for admin
      const notificationMessage = `Driver ${driver.full_name} accepted ride for ${ride.user_full_name} (Ref: ${ride.reference_number})`;
      await query(
        "INSERT INTO notifications (message, type, ride_reference, driver_name, created_at) VALUES (?, ?, ?, ?, NOW())",
        [
          notificationMessage,
          "ride_accepted",
          ride.reference_number,
          driver.full_name,
        ]
      );
    } else if (status === "completed") {
      // Send email to customer about ride completion
      try {
        await sendRideCompletedEmail(ride.user_email, ride, driverInfo);
      } catch (emailError) {
        console.error("Failed to send ride completed email:", emailError);
      }

      // Create notification for admin
      const notificationMessage = `Ride completed by ${driver.full_name} for ${ride.user_full_name} (Ref: ${ride.reference_number})`;
      await query(
        "INSERT INTO notifications (message, type, ride_reference, driver_name, created_at) VALUES (?, ?, ?, ?, NOW())",
        [
          notificationMessage,
          "ride_completed",
          ride.reference_number,
          driver.full_name,
        ]
      );
    } else if (status === "rejected") {
      // Create notification for admin when ride is rejected
      const notificationMessage = `Driver ${driver.full_name} rejected ride for ${ride.user_full_name}. Please reassign to another driver.`;
      await query(
        "INSERT INTO notifications (message, type, ride_reference, driver_name, created_at) VALUES (?, ?, ?, ?, NOW())",
        [
          notificationMessage,
          "ride_rejected",
          ride.reference_number,
          driver.full_name,
        ]
      );

      // Reset driver_id and status to pending when rejected
      await query(
        "UPDATE rides SET driver_id = NULL, status = 'pending' WHERE reference_number = ?",
        [rideId]
      );
    }

    return NextResponse.json({
      success: true,
      message: "Ride status updated successfully",
    });
  } catch (error) {
    console.error("Ride update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
