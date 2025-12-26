import nodemailer from "nodemailer";

// Create transporter with better error handling
function createEmailTransporter() {
  const gmailUser = process.env.GMAIL_USER;
  const gmailPassword = process.env.GMAIL_APP_PASSWORD;

  if (!gmailUser || !gmailPassword) {
    console.warn(
      "Gmail credentials not configured. Email functionality will be disabled."
    );
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailPassword,
    },
  });
}

const transporter = createEmailTransporter();

export async function sendBookingConfirmation(
  email: string,
  rideDetails: any,
  referenceNumber: string
) {
  try {
    if (!transporter) {
      console.log(
        "Email transporter not configured. Skipping booking confirmation email."
      );
      return;
    }

    const mailOptions = {
      from: `"${process.env.EMAIL_DISPLAY_NAME || "Assured Ride"}" <${
        process.env.COMPANY_EMAIL || process.env.GMAIL_USER
      }>`,
      to: email,
      subject: "Ride Booking Confirmation - Assured Ride",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">Assured Ride</h1>
            <p style="color: #6b7280; margin: 5px 0;">Wheelchair Accessible Transportation</p>
          </div>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="color: #2563eb; margin-top: 0;">Ride Booking Confirmed</h2>
            <p>Dear ${rideDetails.user_full_name},</p>
            <p>Your ride has been successfully booked. Here are the details:</p>
            
            <div style="background: white; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <h3 style="margin-top: 0; color: #374151;">Booking Details</h3>
              <p><strong>Reference Number:</strong> <span style="color: #2563eb; font-size: 18px;">${referenceNumber}</span></p>
              <p><strong>Pickup Location:</strong> ${
                rideDetails.pickup_location
              }</p>
              <p><strong>Drop-off Location:</strong> ${
                rideDetails.dropoff_location
              }</p>
              <p><strong>Pickup Time:</strong> ${new Date(
                rideDetails.pickup_time
              ).toLocaleString()}</p>
              ${
                rideDetails.return_trip
                  ? `<p><strong>Return Time:</strong> ${new Date(
                      rideDetails.return_time
                    ).toLocaleString()}</p>`
                  : ""
              }
              <p><strong>Status:</strong> <span style="color: #f59e0b;">Pending Assignment</span></p>
            </div>
            
            <p>You can check your ride status anytime using your reference number at our website:</p>
            <p style="text-align: center; margin: 20px 0;">
              <a href="${
                process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
              }/status" 
                 style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Check Ride Status
              </a>
            </p>
            
            <p>We'll notify you once a driver is assigned to your ride.</p>
            <p>Thank you for choosing Assured Ride!</p>
          </div>
          
          <div style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px;">
            <p>Assured Ride - Wheelchair Accessible Transportation</p>
            <p>For support, contact us at: support@assuredride.com</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("Booking confirmation email sent successfully to:", email);
  } catch (error) {
    console.error("Error sending booking confirmation email:", error);
    // Don't throw error - just log it so booking can continue
  }
}

export async function sendDriverCredentials(
  email: string,
  driverName: string,
  temporaryPassword: string
) {
  try {
    if (!transporter) {
      console.log(
        "Email transporter not configured. Skipping driver credentials email."
      );
      return;
    }

    const loginUrl = `${
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    }/driver/login`;

    const mailOptions = {
      from: `"${process.env.EMAIL_DISPLAY_NAME || "Assured Ride"}" <${
        process.env.COMPANY_EMAIL || process.env.GMAIL_USER
      }>`,
      to: email,
      subject: "Welcome to Assured Ride - Driver Account Created",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">Assured Ride</h1>
            <p style="color: #6b7280; margin: 5px 0;">Wheelchair Accessible Transportation</p>
          </div>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="color: #2563eb; margin-top: 0;">Welcome to the Team!</h2>
            <p>Dear ${driverName},</p>
            <p>Your driver account has been created successfully. You can now access the driver portal to view and manage your assigned rides.</p>
            
            <div style="background: white; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <h3 style="margin-top: 0; color: #374151;">Login Credentials</h3>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Temporary Password:</strong> <span style="color: #dc2626; font-size: 18px; font-weight: bold;">${temporaryPassword}</span></p>
            </div>
            
            <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <p style="margin: 0; color: #92400e;"><strong>⚠️ Important Security Notice:</strong></p>
              <p style="margin: 5px 0 0 0; color: #92400e;">Please change this temporary password immediately after your first login for security purposes.</p>
            </div>
            
            <p style="text-align: center; margin: 20px 0;">
              <a href="${loginUrl}" 
                 style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Login to Driver Portal
              </a>
            </p>
            
            <h3 style="color: #374151;">Next Steps:</h3>
            <ol style="color: #374151;">
              <li>Click the login button above or visit: <a href="${loginUrl}">${loginUrl}</a></li>
              <li>Log in with your email and temporary password</li>
              <li>Change your password to something secure and memorable</li>
              <li>Complete your profile information if needed</li>
              <li>Wait for admin approval to start receiving ride assignments</li>
            </ol>
            
            <p>If you have any questions or need assistance, please contact our support team.</p>
            <p>Welcome aboard!</p>
          </div>
          
          <div style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px;">
            <p>Assured Ride - Wheelchair Accessible Transportation</p>
            <p>For support, contact us at: support@assuredride.com</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("Driver credentials email sent successfully to:", email);
  } catch (error) {
    console.error("Error sending driver credentials email:", error);
    // Don't throw error - just log it so driver creation can continue
  }
}

export async function sendRideAcceptedEmail(
  email: string,
  rideDetails: any,
  driverDetails: any
) {
  try {
    if (!transporter) {
      console.log(
        "Email transporter not configured. Skipping ride accepted email."
      );
      return;
    }

    const mailOptions = {
      from: `"${process.env.EMAIL_DISPLAY_NAME || "Assured Ride"}" <${
        process.env.COMPANY_EMAIL || process.env.GMAIL_USER
      }>`,
      to: email,
      subject: "Driver Assigned - Your Ride is Confirmed - Assured Ride",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">Assured Ride</h1>
            <p style="color: #6b7280; margin: 5px 0;">Wheelchair Accessible Transportation</p>
          </div>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="color: #2563eb; margin-top: 0;">🚗 Driver Assigned to Your Ride!</h2>
            <p>Dear ${rideDetails.user_full_name},</p>
            <p>Great news! A driver has been assigned to your ride and has accepted the booking.</p>
            
            <div style="background: white; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <h3 style="margin-top: 0; color: #374151;">Ride Details</h3>
              <p><strong>Reference Number:</strong> <span style="color: #2563eb; font-size: 18px;">${
                rideDetails.reference_number
              }</span></p>
              <p><strong>Pickup Location:</strong> ${
                rideDetails.pickup_location
              }</p>
              <p><strong>Drop-off Location:</strong> ${
                rideDetails.dropoff_location
              }</p>
              <p><strong>Pickup Time:</strong> ${new Date(
                rideDetails.pickup_time
              ).toLocaleString()}</p>
              ${
                rideDetails.return_trip
                  ? `<p><strong>Return Time:</strong> ${new Date(
                      rideDetails.return_time
                    ).toLocaleString()}</p>`
                  : ""
              }
              <p><strong>Status:</strong> <span style="color: #2563eb; font-weight: bold;">Confirmed & Accepted</span></p>
            </div>
            
            <div style="background: #dbeafe; border: 1px solid #2563eb; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <h3 style="margin-top: 0; color: #1e40af;">👨‍💼 Your Driver</h3>
              <p><strong>Name:</strong> ${driverDetails.full_name}</p>
              <p><strong>Phone:</strong> ${driverDetails.phone}</p>
              ${
                driverDetails.vehicle
                  ? `
                <p><strong>Vehicle:</strong> ${driverDetails.vehicle.make} ${driverDetails.vehicle.model} (${driverDetails.vehicle.year})</p>
                <p><strong>License Plate:</strong> ${driverDetails.vehicle.plate_number}</p>
                <p><strong>Accessibility:</strong> ♿ Wheelchair Accessible</p>
              `
                  : ""
              }
            </div>
            
            <div style="background: #f0fdf4; border: 1px solid #22c55e; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <p style="margin: 0; color: #15803d;"><strong>📞 Important:</strong></p>
              <p style="margin: 5px 0 0 0; color: #15803d;">Your driver will contact you 15-30 minutes before pickup. Please ensure your phone is available.</p>
            </div>
            
            <p style="text-align: center; margin: 20px 0;">
              <a href="${
                process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
              }/status" 
                 style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Track Your Ride
              </a>
            </p>
            
            <p>Thank you for choosing Assured Ride!</p>
          </div>
          
          <div style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px;">
            <p>Assured Ride - Wheelchair Accessible Transportation</p>
            <p>For support, contact us at: support@assuredride.com</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("Ride accepted email sent successfully to:", email);
  } catch (error) {
    console.error("Error sending ride accepted email:", error);
  }
}

export async function sendRideCompletedEmail(
  email: string,
  rideDetails: any,
  driverDetails: any
) {
  try {
    if (!transporter) {
      console.log(
        "Email transporter not configured. Skipping ride completed email."
      );
      return;
    }

    const mailOptions = {
      from: `"${process.env.EMAIL_DISPLAY_NAME || "Assured Ride"}" <${
        process.env.COMPANY_EMAIL || process.env.GMAIL_USER
      }>`,
      to: email,
      subject: "Ride Completed - Thank You! - Assured Ride",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">Assured Ride</h1>
            <p style="color: #6b7280; margin: 5px 0;">Wheelchair Accessible Transportation</p>
          </div>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="color: #22c55e; margin-top: 0;">✅ Ride Completed Successfully!</h2>
            <p>Dear ${rideDetails.user_full_name},</p>
            <p>Your ride has been completed successfully. We hope you had a safe and comfortable journey.</p>
            
            <div style="background: white; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <h3 style="margin-top: 0; color: #374151;">Trip Summary</h3>
              <p><strong>Reference Number:</strong> <span style="color: #2563eb; font-size: 18px;">${
                rideDetails.reference_number
              }</span></p>
              <p><strong>From:</strong> ${rideDetails.pickup_location}</p>
              <p><strong>To:</strong> ${rideDetails.dropoff_location}</p>
              <p><strong>Date & Time:</strong> ${new Date(
                rideDetails.pickup_time
              ).toLocaleString()}</p>
              <p><strong>Driver:</strong> ${driverDetails.full_name}</p>
              <p><strong>Status:</strong> <span style="color: #22c55e; font-weight: bold;">✅ Completed</span></p>
            </div>
            
            <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <h3 style="margin-top: 0; color: #92400e;">⭐ How was your experience?</h3>
              <p style="margin: 5px 0; color: #92400e;">We'd love to hear about your ride experience. Your feedback helps us improve our service.</p>
            </div>
            
            <div style="background: #dbeafe; border: 1px solid #2563eb; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <h3 style="margin-top: 0; color: #1e40af;">🚗 Need Another Ride?</h3>
              <p style="margin: 5px 0 15px 0; color: #1e40af;">Book your next wheelchair-accessible ride with us!</p>
              <p style="text-align: center; margin: 0;">
                <a href="${
                  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
                }" 
                   style="background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  Book Another Ride
                </a>
              </p>
            </div>
            
            <p>Thank you for choosing Assured Ride for your transportation needs!</p>
          </div>
          
          <div style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px;">
            <p>Assured Ride - Wheelchair Accessible Transportation</p>
            <p>For support, contact us at: support@assuredride.com</p>
            <p>📞 (555) 123-4567 | 📧 support@assuredride.com</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("Ride completed email sent successfully to:", email);
  } catch (error) {
    console.error("Error sending ride completed email:", error);
  }
}

// Function to generate random password
export function generateRandomPassword(length = 12): string {
  const charset =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let password = "";

  // Ensure at least one of each type
  password += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)]; // Uppercase
  password += "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)]; // Lowercase
  password += "0123456789"[Math.floor(Math.random() * 10)]; // Number
  password += "!@#$%^&*"[Math.floor(Math.random() * 8)]; // Special char

  // Fill the rest randomly
  for (let i = password.length; i < length; i++) {
    password += charset[Math.floor(Math.random() * charset.length)];
  }

  // Shuffle the password
  return password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
}

// Test email configuration
export async function testEmailConfiguration() {
  if (!transporter) {
    return { success: false, message: "Email transporter not configured" };
  }

  try {
    await transporter.verify();
    return { success: true, message: "Email configuration is valid" };
  } catch (error) {
    return { success: false, message: `Email configuration error: ${error}` };
  }
}
