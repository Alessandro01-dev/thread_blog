import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import MainLayout from "@/components/MainLayout";

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Thread Blog",
  description: "A modern publishing platform for storytelling.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={ubuntu.className}>
        <MainLayout>{children}</MainLayout>
      </body>
    </html>
  );
}
