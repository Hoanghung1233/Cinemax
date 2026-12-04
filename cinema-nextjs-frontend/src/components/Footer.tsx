import Link from "next/link";
import { Clapperboard, Facebook, Instagram, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-shell py-5">
        <div className="row g-4">
          <div className="col-12 col-md-6 col-lg-6">
            <Link
              href="/"
              className="d-inline-flex align-items-center gap-2 mb-3 text-white fw-bold fs-4"
            >
              <Clapperboard className="text-danger" /> CINE
              <span className="text-danger">MAX</span>
            </Link>
            <p className="small lh-lg" style={{ maxWidth: 420 }}>
              Trải nghiệm điện ảnh theo cách của bạn. Khám phá phim mới, chọn
              chỗ ngồi yêu thích và đặt vé chỉ trong vài bước.
            </p>
            <div className="d-flex gap-3">
              <Facebook />
              <Instagram />
              <Youtube />
            </div>
          </div>
          <div className="col-6 col-md-3">
            <h6 className="text-white fw-bold mb-3">Khám phá</h6>
            <div className="d-flex flex-column gap-2 small">
              <Link href="/movies">Phim đang chiếu</Link>
              <Link href="/movies?status=coming">Phim sắp chiếu</Link>
              <Link href="/theaters">Hệ thống rạp</Link>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <h6 className="text-white fw-bold mb-3">Hỗ trợ</h6>
            <div className="d-flex flex-column gap-2 small">
              <Link href="/account">Vé của tôi</Link>
              <a href="mailto:support@cinemax.local">Liên hệ hỗ trợ</a>
              <Link href="/admin">Quản trị</Link>
            </div>
          </div>
        </div>
        <hr className="border-secondary border-opacity-25 my-4" />
        <p className="text-center small mb-0">
          © {new Date().getFullYear()} CINEMAX. Cinema booking demo.
        </p>
      </div>
    </footer>
  );
}
