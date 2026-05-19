import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Sarita's Hair Salon | New Kensington PA",
  description:
    "Sarita's Hair Salon in New Kensington, PA offers haircuts, color, highlights, balayage, keratin treatments, hair extensions, eyebrow waxing, eyelash perm, and professional beauty training.",
  keywords: [
    "Sarita's Hair Salon",
    "Hair Salon New Kensington PA",
    "Haircuts New Kensington",
    "Balayage New Kensington",
    "Keratin Treatment",
    "Hair Extensions",
    "Beauty Training",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
