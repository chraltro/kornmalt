import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kornmalt - Municipal Climate Data Platform",
  description: "Climate data tracking and reporting for Norwegian municipalities",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
