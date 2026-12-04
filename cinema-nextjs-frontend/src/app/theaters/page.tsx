import { MapPin, Phone } from "lucide-react";
import { TheaterRepository } from "@/repositories";
import type { Theater } from "@/types";

export default async function TheatersPage() {
  let theaters: Theater[] = [];

  try {
    theaters = await TheaterRepository.getTheaters();
  } catch (error) {
    console.error(error);
  }

  return (
    <section className="container-shell py-5">
      <p className="section-kicker mb-1">Our locations</p>

      <h1 className="section-title">Hệ thống rạp chiếu</h1>

      <p className="text-secondary mt-2">Tìm rạp chiếu phù hợp với bạn.</p>

      <div className="row g-4 mt-2">
        {theaters.map((theater) => (
          <div className="col-12 col-md-6" key={theater.theaterId}>
            <article className="panel h-100">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <span className="section-kicker">CINEMAX THEATER</span>

                  <h2 className="h5 fw-bold mt-2">{theater.theaterName}</h2>
                </div>

                <span className="rounded-3 p-3 bg-danger bg-opacity-10 text-danger">
                  <MapPin />
                </span>
              </div>

              <p className="text-secondary mt-4 mb-2">
                <MapPin size={16} className="me-2" />
                {theater.location || "Đang cập nhật địa chỉ"}
              </p>

              {theater.phone && (
                <p className="text-secondary mb-0">
                  <Phone size={16} className="me-2" />
                  {theater.phone}
                </p>
              )}
            </article>
          </div>
        ))}

        {!theaters.length && (
          <div className="col-12">
            <div className="empty-state">Chưa có dữ liệu rạp chiếu.</div>
          </div>
        )}
      </div>
    </section>
  );
}
