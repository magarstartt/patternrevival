import type { Metadata } from "next";
import BackgroundMusic from "@/components/BackgroundMusic";
// @ts-ignore: allow side-effect CSS import without type declarations
import "./globals.css";

export const metadata: Metadata = {
  title: "Pattern Revival",
  description: "A CRT arcade survival game for defending the grid and destroying the noise."
};

 export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <BackgroundMusic />
        {children}
      </body>
    </html>
  );
}