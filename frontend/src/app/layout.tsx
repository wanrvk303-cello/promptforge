import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Sidebar } from "@/components/layout/Sidebar";

export const metadata: Metadata = {
  title: {
    default: "PromptForge - AI Prompt Community",
    template: "%s | PromptForge",
  },
  description: "A modern community for sharing and discovering AI prompts, workflows, and skills. Ask questions, share tutorials, and learn from experts.",
  keywords: ["AI prompts", "ChatGPT", "Claude", "LLM", "prompt engineering", "machine learning"],
  authors: [{ name: "PromptForge" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "PromptForge",
    title: "PromptForge - AI Prompt Community",
    description: "A modern community for sharing and discovering AI prompts, workflows, and skills",
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptForge - AI Prompt Community",
    description: "A modern community for sharing and discovering AI prompts, workflows, and skills",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${GeistSans.variable} ${GeistMono.variable} font-sans`}>
        <ThemeProvider>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 ml-56 p-8">{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
