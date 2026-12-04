import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./global.scss";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CINEMAX — Đặt vé xem phim",
  description: "Khám phá phim mới và đặt vé xem phim trực tuyến.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className={beVietnamPro.className}>
        <Navbar />
        <main className="site-main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
