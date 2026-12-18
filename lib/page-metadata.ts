import type { Metadata } from "next";

// The root share tags describe the homepage. Give shared adverts and guides
// the same title and destination as the page the buyer is looking at.
export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const images = ["/images/logo_square_social.png"];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      images,
      url: path,
      siteName: "V12 Automobil",
      type: "website",
      locale: "en_GB",
    },
    twitter: { card: "summary", title, description, images },
  };
}
