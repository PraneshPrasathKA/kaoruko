import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kaoruko — Personal Digital Assistant",
  description: "Unified secure dashboard for single-user device tracking, credentials, planning, and offline AI brainstorming.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#06050a] text-[#f5f3ff]">
        {children}
      </body>
    </html>
  );
}
