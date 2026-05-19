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

export const metadata: Metadata = {
  title: "Sarita's Hair Salon | New Kensington PA",
  description:
    "Sarita's Hair Salon in New Kensington, PA offers haircuts, color, highlights, balayage, keratin treatments, hair extensions, eyebrow waxing, eyelash perm, and professional beauty training.",
  keywords: [
    "Sarita's Hair Salon",
    "Hair Salon New Kensington PA",
    "Haircuts New Kensington PA",
    "Balayage New Kensington",
    "Hair Color New Kensington",
    "Keratin Treatment New Kensington",
    "Hair Extensions New Kensington",
    "Eyebrow Waxing New Kensington",
    "Beauty Training New Kensington PA",
  ],
  authors: [{ name: "Sarita's Hair Salon" }],
  creator: "Sarita's Hair Salon",
  publisher: "Sarita's Hair Salon",
  metadataBase: new URL("https://www.saritashairsalon.com"),
  alternates: {
    canonical: "https://www.saritashairsalon.com",
  },
  openGraph: {
    title: "Sarita's Hair Salon | New Kensington PA",
    description:
      "Book haircuts, color, highlights, balayage, keratin treatments, hair extensions, eyebrow waxing, eyelash perm, and beauty training at Sarita's Hair Salon.",
    url: "https://www.saritashairsalon.com",
    siteName: "Sarita's Hair Salon",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sarita's Hair Salon | New Kensington PA",
    description:
      "Professional hair salon in New Kensington, PA offering haircuts, color, balayage, keratin treatments, extensions, waxing, and beauty training.",
  },
  robots: {
    index: true,
    follow: true,
  },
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