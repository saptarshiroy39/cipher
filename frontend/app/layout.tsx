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
import { KD_URL, SR_URL } from "@/lib/config";
import { OG_IMAGE, SITE_URL } from "@/lib/seo";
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
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Cipher",
    template: "%s | Cipher",
  },
  description:
    "A complete toolkit for Cryptography. Encrypt, Decrypt, Frequency Analysis Attack, Generate Report & MCP Server for AI apps.",
  applicationName: "Cipher",
  keywords: [
    "Cipher",
    "cipher.saptarshiroy.com",
    SITE_URL,
    "Cryptography",
    "Encryption",
    "Decryption",
    "Frequency Analysis Attack",
    "Report Generation",
    "MCP",
    "MCP Server",
    "Model Context Protocol",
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
    SR_URL,
  ],
  robots: "index, follow",
  creator: "Saptarshi Roy",
  authors: [
    { name: "Saptarshi Roy", url: SR_URL },
    { name: "Krishnendu Das", url: KD_URL },
  ],

  openGraph: {
    title: "Cipher",
    description:
      "A complete toolkit for Cryptography. Encrypt, Decrypt, Frequency Analysis Attack, Generate Report & MCP Server for AI apps.",
    url: SITE_URL,
    siteName: "Cipher",
    images: [OG_IMAGE],
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Cipher",
    description:
      "A complete toolkit for Cryptography. Encrypt, Decrypt, Frequency Analysis Attack, Generate Report & MCP Server for AI apps.",
    images: [OG_IMAGE.url],
    site: "@saptarshiroy39",
    creator: "@saptarshiroy39",
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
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
