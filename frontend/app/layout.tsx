import dynamic from "next/dynamic";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { GeistSerif } from "geist/font/serif";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";
import { cn } from "@/lib/cn";

const Figlet = dynamic(() => import("@/components/Figlet"));

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f2ea" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0d0b" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://cipher.saptarshiroy.com"),
  title: "Cipher",
  description:
    "A complete toolkit for Cryptography. Encrypt, Decrypt, Frequency Analysis Attack & Generate Report with ease.",
  applicationName: "Cipher",
  keywords: [
    "Cipher",
    "cipher.saptarshiroy.com",
    "https://cipher.saptarshiroy.com",
    "Cryptography",
    "Encryption",
    "Decryption",
    "Frequency Analysis Attack",
    "Report Generation",
    "Caesar Cipher",
    "Substitution Cipher",
    "Permutation Cipher",
    "Vigenère Cipher",
    "Playfair Cipher",
    "Hill Cipher",
    "DES",
    "AES",
    "RC5",
    "Saptarshi Roy",
    "saptarshiroy39",
    "saptarshiroy.com",
    "https://saptarshiroy.com",
  ],
  robots: "index, follow",
  creator: "Saptarshi Roy",
  authors: [
    { name: "Saptarshi Roy", url: "https://saptarshiroy.com" },
    { name: "Krishnendu Das", url: "https://itskdhere.com" },
  ],

  openGraph: {
    title: "Cipher",
    description:
      "A complete toolkit for Cryptography. Encrypt, Decrypt, Frequency Analysis Attack & Generate Report with ease.",
    url: "https://cipher.saptarshiroy.com",
    siteName: "Cipher",
    images: [
      {
        url: "https://cipher.saptarshiroy.com/OG.png",
        width: 1200,
        height: 630,
        alt: "Cipher",
      },
    ],
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Cipher",
    description:
      "A complete toolkit for Cryptography. Encrypt, Decrypt, Frequency Analysis Attack & Generate Report with ease.",
    images: ["https://cipher.saptarshiroy.com/OG.png"],
    site: "@saptarshiroy39",
    creator: "@saptarshiroy39",
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },

  alternates: {
    canonical: "https://cipher.saptarshiroy.com",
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
      suppressHydrationWarning
      className={cn(
        "font-mono antialiased",
        GeistSans.variable,
        GeistMono.variable,
        GeistSerif.variable,
      )}
    >
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          enableColorScheme
        >
          <TooltipProvider>
            <Toaster>
              <div className="relative min-h-screen w-full flex flex-col">
                {children}
              </div>
            </Toaster>
          </TooltipProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
        <Figlet />
      </body>
    </html>
  );
}
