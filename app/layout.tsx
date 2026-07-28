import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Service Queue",
  description: "A client-only React queue with mock service behavior.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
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
