import type { Metadata } from "next";

export const SITE_URL = "https://cipher.saptarshiroy.com";

export const OG_IMAGE = {
  url: `${SITE_URL}/OG.png`,
  width: 1200,
  height: 630,
  alt: "Cipher",
};

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | Cipher`,
      description,
      url,
      siteName: "Cipher",
      images: [OG_IMAGE],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Cipher`,
      description,
      images: [OG_IMAGE.url],
      site: "@saptarshiroy39",
      creator: "@saptarshiroy39",
    },
  };
}
