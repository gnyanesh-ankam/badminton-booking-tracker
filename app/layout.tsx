import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campus Sports Booking Tracker",
  description: "Manage weekly campus sports facility bookings in one shared place."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
