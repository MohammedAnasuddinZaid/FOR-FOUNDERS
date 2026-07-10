import type { Metadata } from "next";
import localFont from "next/font/local";
import { cn } from "@/lib/utils";
import { Providers } from "@/providers";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const inter = localFont({
  src: [
    { path: "../../public/fonts/Inter-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/Inter-Medium.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/Inter-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/Inter-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const jetbrainsMono = localFont({
  src: "../../public/fonts/JetBrainsMono-Regular.woff2",
  variable: "--font-jetbrains-mono",
  display: "swap",
  fallback: ["monospace"],
});

export const metadata: Metadata = {
  title: {
    default: "NexusHR - AI-Powered HR Operating System",
    template: "%s | NexusHR",
  },
  description: "Next-generation AI-powered HR operating system for modern enterprises. Streamline recruitment, employee management, and HR operations.",
  keywords: ["HR", "HRMS", "AI HR", "recruitment", "employee management", "NexusHR"],
  authors: [{ name: "NexusHR" }],
  openGraph: {
    title: "NexusHR - AI-Powered HR Operating System",
    description: "Next-generation AI-powered HR operating system for modern enterprises.",
    url: "https://nexushr.ai",
    siteName: "NexusHR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NexusHR - AI-Powered HR Operating System",
    description: "Next-generation AI-powered HR operating system for modern enterprises.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(inter.variable, jetbrainsMono.variable, "font-sans antialiased")}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
