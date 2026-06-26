import type { Metadata } from "next";
import { Lato } from "next/font/google";
import { SpriteDefs } from "@/components/header/SpriteDefs";
import "./globals.css";

const lato = Lato({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TME — nagłówek (Next.js demo)",
  description: "Rekreacja nagłówka tme.eu w Next.js 16.2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className={`${lato.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SpriteDefs />
        {children}
      </body>
    </html>
  );
}
