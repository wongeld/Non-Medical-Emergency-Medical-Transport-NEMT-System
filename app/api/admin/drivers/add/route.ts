import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyToken, hashPassword } from "@/lib/auth";
import { sendDriverCredentials, generateRandomPassword } from "@/lib/email";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 });
    }

    const decoded = verifyToken(token) as any;
    if (!decoded || decoded.type !== "admin") {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const formData = await request.formData();

    // Extract form fields
    const driverData = {
      full_name: formData.get("full_name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      license_number: formData.get("license_number") as string,
      address: formData.get("address") as string,
    };

    const vehicleData = {
      make: formData.get("vehicle_make") as string,
      model: formData.get("vehicle_model") as string,
      year: Number.parseInt(formData.get("vehicle_year") as string),
      plate_number: formData.get("vehicle_plate") as string,
      wheelchair_accessible: formData.get("wheelchair_accessible") === "true",
    };

    // Get uploaded files
    const driverImage = formData.get("driver_image") as File | null;
    const vehicleImage = formData.get("vehicle_image") as File | null;

    // Validate required fields
    if (
      !driverData.full_name ||
      !driverData.email ||
      !driverData.phone ||
      !driverData.license_number
    ) {
      return NextResponse.json(
        { error: "Missing required driver fields" },
        { status: 400 }
      );
    }

    if (
      !vehicleData.make ||
      !vehicleData.model ||
      !vehicleData.year ||
      !vehicleData.plate_number
    ) {
      return NextResponse.json(
        { error: "Missing required vehicle fields" },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingDriver = await query(
      "SELECT id FROM drivers WHERE email = ?",
      [driverData.email]
    );
    if ((existingDriver as any[]).length > 0) {
      return NextResponse.json(
        { error: "Driver with this email already exists" },
        { status: 400 }
      );
    }

    let driverImagePath = null;
    let vehicleImagePath = null;

    // Handle file uploads
    if (driverImage && driverImage.size > 0) {
      const bytes = await driverImage.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(
        process.cwd(),
        "public",
        "uploads",
        "drivers"
      );
      await mkdir(uploadsDir, { recursive: true });

      // Generate unique filename
      const filename = `driver_${Date.now()}_${driverImage.name.replace(
        /[^a-zA-Z0-9.-]/g,
        "_"
      )}`;
      const filepath = path.join(uploadsDir, filename);

      await writeFile(filepath, buffer);
      driverImagePath = `/uploads/drivers/${filename}`;
    }

    if (vehicleImage && vehicleImage.size > 0) {
      const bytes = await vehicleImage.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(
        process.cwd(),
        "public",
        "uploads",
        "vehicles"
      );
      await mkdir(uploadsDir, { recursive: true });

      // Generate unique filename
      const filename = `vehicle_${Date.now()}_${vehicleImage.name.replace(
        /[^a-zA-Z0-9.-]/g,
        "_"
      )}`;
      const filepath = path.join(uploadsDir, filename);

      await writeFile(filepath, buffer);
      vehicleImagePath = `/uploads/vehicles/${filename}`;
    }

    // Generate random password for the driver
    const temporaryPassword = generateRandomPassword(12);
    const passwordHash = await hashPassword(temporaryPassword);

    // Insert driver
    const driverSql = `
      INSERT INTO drivers (full_name, email, phone, license_number, address, image_path, password_hash, approved)
      VALUES (?, ?, ?, ?, ?, ?, ?, false)
    `;

    const driverResult = (await query(driverSql, [
      driverData.full_name,
      driverData.email,
      driverData.phone,
      driverData.license_number,
      driverData.address,
      driverImagePath,
      passwordHash,
    ])) as any;

    const driverId = driverResult.insertId;

    // Insert vehicle
    const vehicleSql = `
      INSERT INTO vehicles (driver_id, make, model, year, plate_number, wheelchair_accessible, image_path)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    await query(vehicleSql, [
      driverId,
      vehicleData.make,
      vehicleData.model,
      vehicleData.year,
      vehicleData.plate_number,
      vehicleData.wheelchair_accessible,
      vehicleImagePath,
    ]);

    // Try to send credentials email (don't fail if email fails)
    let emailSent = false;
    try {
      await sendDriverCredentials(
        driverData.email,
        driverData.full_name,
        temporaryPassword
      );
      emailSent = true;
    } catch (emailError) {
      console.error("Failed to send driver credentials email:", emailError);
      // Continue with successful response even if email fails
    }

    const message = emailSent
      ? "Driver and vehicle added successfully. Login credentials have been sent to the driver's email."
      : `Driver and vehicle added successfully. Email could not be sent. Temporary password: ${temporaryPassword}`;

    return NextResponse.json({
      success: true,
      message,
      driverId,
      temporaryPassword: emailSent ? undefined : temporaryPassword, // Only include password if email failed
    });
  } catch (error) {
    console.error("Add driver error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
