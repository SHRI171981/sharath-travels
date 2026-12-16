import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import DemoBar from "@/components/DemoBar";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sharath | Tour packages and custom trips across India",
  description: "Plan a trip across India, get three plans to choose from, and follow your booking in one place.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <DemoBar />
        {children}
      </body>
    </html>
  );
}
