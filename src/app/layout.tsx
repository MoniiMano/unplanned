import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./globals.css";
import { Footer } from "@/components/layout/footer";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { Navbar } from "@/components/layout/navbar";
import { Providers } from "@/components/layout/providers";

export const metadata: Metadata = {
  title: { default: "Unplanned — A little closer to adventure", template: "%s | Unplanned" },
  description: "Find unexpected places, unique experiences and little adventures around Bengaluru. Discover on your own terms, or let us surprise you.",
  applicationName: "Unplanned",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main id="main" tabIndex={-1} className="min-h-[65vh] focus:outline-none">{children}</main>
          <Footer />
          <MobileNavigation />
        </Providers>
      </body>
    </html>
  );
}
