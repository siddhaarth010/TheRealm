import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import { RealmDataProvider } from "../context/RealmDataContext";
import { PWAProvider } from "../components/PWAProvider";

export const metadata: Metadata = {
  title: "REALM — Play D&D with Friends. No Books. No Experience. Free.",
  description:
    "REALM is the all-in-one TTRPG platform that gets your group from zero to playing in under 2 hours. Guided character creation, live battle maps, 3D dice, and everything you need — in a single app.",
  keywords: [
    "D&D",
    "TTRPG",
    "virtual tabletop",
    "VTT",
    "Dungeons and Dragons",
    "tabletop RPG",
    "online D&D",
    "beginner D&D",
    "character creator",
    "battle map",
  ],
  openGraph: {
    title: "REALM — Play D&D with Friends",
    description:
      "The all-in-one TTRPG platform. Guided character creation, live maps, 3D dice, zero tab-switching.",
    type: "website",
    locale: "en_US",
    siteName: "REALM",
  },
  twitter: {
    card: "summary_large_image",
    title: "REALM — Play D&D with Friends",
    description:
      "The all-in-one TTRPG platform. Zero books. Zero experience needed.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "REALM",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <PWAProvider>
          <AuthProvider>
            <RealmDataProvider>
              {children}
            </RealmDataProvider>
          </AuthProvider>
        </PWAProvider>
      </body>
    </html>
  );
}
