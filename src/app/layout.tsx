import type { Metadata } from "next";
import { Newsreader, Outfit } from "next/font/google";
import Script from "next/script";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

const sans = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const display = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let restaurant = "Harbor & Rye";
  let description =
    "Harbor & Rye on Commercial Wharf takes reservations against real tables and sends pickup orders out the side door.";
  try {
    const brand = await publicBrand();
    restaurant = brand.restaurantName;
    description = `${restaurant} in ${brand.cityLine} holds tables for the party size you ask for and packs pickup orders from the evening menu.`;
  } catch {
    restaurant = "Harbor & Rye";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: restaurant, template: `%s · ${restaurant}` },
    description,
    applicationName: restaurant,
    openGraph: { type: "website", siteName: restaurant, title: restaurant, description },
    twitter: { card: "summary_large_image", title: restaurant, description },
  };
}

const themeBoot = `(function(){try{var k="harbor-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} data-theme="light" suppressHydrationWarning>
      <body className="bg-bg font-sans text-ink antialiased">
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
