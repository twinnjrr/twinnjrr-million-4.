
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "twinnjrr! — 1,000,000 Streams",
  description: "Follow twinnjrr!'s journey to one million SoundCloud streams.",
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
