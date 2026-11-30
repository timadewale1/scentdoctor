import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Joy Edebo Idoko — Professional Scent Doctor",
  description: "The art and science of scent. I curate fragrances, scent spaces and create sensory experiences.",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
