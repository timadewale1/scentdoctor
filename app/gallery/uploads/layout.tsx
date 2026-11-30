import type { Metadata } from "next";

// Keeps the page out of search engines. It is also not linked anywhere on the site.
export const metadata: Metadata = {
  title: "Upload to the gallery",
  robots: { index: false, follow: false },
};

export default function UploadsLayout({ children }: { children: React.ReactNode }) {
  return children;
}