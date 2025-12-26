import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Assured Ride",
  description: "Assured Ride - Your Reliable Ride Booking Service",
  generator: "Wongel Dawit",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
