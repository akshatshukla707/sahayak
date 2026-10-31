import type { Metadata } from "next";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme/ThemeContext";
import { AuthProvider } from "@/lib/auth/authContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SharedDeviceBanner } from "@/components/layout/SharedDeviceBanner";
import { NotificationBar } from "@/components/layout/NotificationBar";

export const metadata: Metadata = {
  title: "SAHAYAK | Multilingual Citizen Scheme Discovery & Application Assistant",
  description:
    "Government Benefits, Made Understandable and Accessible to Everyone. Deterministic rule matching, multilingual AI assistant, secure document vault, and application tracking.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 transition-colors duration-200">
        <ThemeProvider>
          <I18nProvider>
            <AuthProvider>
              <NotificationBar />
              <SharedDeviceBanner />
              <Navbar />
              <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {children}
              </main>
              <Footer />
            </AuthProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
