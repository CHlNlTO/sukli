import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import { ThemeProvider } from "@/shared/components/theme-provider";
import { clerkConfig } from "@/shared/lib/clerk/config";
import "./globals.css";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sukli-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sukli-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sukli - Smart Money Management",
  description: "AI-powered receipt parsing and expense tracking",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider {...clerkConfig}>
      <html lang="en" suppressHydrationWarning>
        <body className={`${dmSans.variable} ${plexMono.variable} font-sans`}>
          <ThemeProvider>{children}</ThemeProvider>
          <Toaster />
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
