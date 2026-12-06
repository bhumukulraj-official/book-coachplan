import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoachPlan",
  description: "A pilot for coach-entered meal and workout plans.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
