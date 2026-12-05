import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import MainLayout from "@/components/MainLayout";
import ToasterProvider from "@/components/ToasterProvider";
import { getTheme } from "@/lib/theme";

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Thread Blog",
  description: "A modern publishing platform for storytelling.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const theme = await getTheme();

  return (
    <html lang="en" data-scroll-behavior="smooth" data-bs-theme={theme}>
      <body className={ubuntu.className}>
        <MainLayout>{children}</MainLayout>
        <ToasterProvider />
      </body>
    </html>
  );
}
