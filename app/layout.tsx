import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css"; // Global styles

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "DIYA Learning OS | Build. Get corrected. Get hired.",
  description: "A job-readiness platform with a proactive AI mentor, real projects, in-editor code review, just-in-time theory, and voice mock interviews.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <body suppressHydrationWarning className="bg-slate-50 text-slate-900 selection:bg-violet-500/30 selection:text-violet-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
