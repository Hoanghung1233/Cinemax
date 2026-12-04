import Link from "next/link";
import { CalendarDays, Clock3, Play, Ticket } from "lucide-react";

import { formatDate } from "@/lib/format";
import { MovieRepository, ShowtimeRepository } from "@/repositories";
import type { Movie, Showtime } from "@/types";

interface MovieDetailPageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

export default async function MovieDetailPage({
  params,
}: MovieDetailPageProps) {
  const { id } = await params;
  const movieId = Number(id);

  let movie: Movie | null = null;
  let showtimes: Showtime[] = [];
  let error = "";

  try {
    const [movieData, showtimeData] = await Promise.all([
      MovieRepository.getById(movieId),
      ShowtimeRepository.getShowtimes(),
    ]);

    movie = movieData;
    showtimes = showtimeData.filter(
      (item) =>
        Number(item.movieId) === movieId &&
        new Date(item.startTime) >= new Date(),
    );
  } catch (e) {
    error = e instanceof Error ? e.message : "Không thể tải thông tin phim.";
  }

  if (error || !movie) {
    return (
      <div className="container-shell py-5">
        <div className="alert alert-warning">
          {error || "Không tìm thấy phim."}
        </div>

        <Link href="/movies" className="btn-outline-cinema">
          Quay lại danh sách phim
        </Link>
      </div>
    );
  }

  const backdrop =
    movie.bannerUrl ||
    movie.posterUrl ||
    "https://images.unsplash.com/photo-1489599849927-2ee91f9?auto=format&fit=crop&w=1800&q=85";

  // Nhóm suất chiếu theo ngày
  const groupedShowtimes = showtimes.reduce<Record<string, Showtime[]>>(
    (groups, showtime) => {
      const date = new Date(showtime.startTime);

      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      if (!groups[key]) groups[key] = [];

      groups[key].push(showtime);

      return groups;
    },
    {},
  );

  const formatTime = (value: string) =>
    new Date(value).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatDay = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  return (
    <>
      {/* THÔNG TIN PHIM */}
      <section className="position-relative overflow-hidden py-5">
        <div
          className="position-absolute top-0 start-0 w-100 h-100 opacity-25"
          style={{
            backgroundImage: `linear-gradient(90deg,#09090c,rgba(9,9,12,.5)),url(${backdrop})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
            filter: "blur(5px)",
          }}
        />

        <div className="container-shell position-relative">
          <div className="row g-5 align-items-center">
            <div className="col-12 col-md-4 col-lg-3">
              <img
                src={
                  movie.posterUrl
                    ? `${process.env.NEXT_PUBLIC_API_URL}${movie.posterUrl}`
                    : backdrop
                }
                alt={movie.title}
                className="img-fluid rounded-4 shadow-lg w-100"
              />
            </div>

            <div className="col-12 col-md-8 col-lg-9">
              <h1 className="display-5 fw-bold">{movie.title}</h1>

              <div className="d-flex flex-wrap gap-4 text-secondary mt-4">
                {movie.durationMin && (
                  <span>
                    <Clock3 size={16} className="me-2" />
                    {movie.durationMin} phút
                  </span>
                )}

                {movie.releaseDate && (
                  <span>
                    <CalendarDays size={16} className="me-2" />
                    {formatDate(movie.releaseDate)}
                  </span>
                )}
              </div>

              <div
                className="lh-lg mt-4 movie-description"
                style={{ maxWidth: 700 }}
                dangerouslySetInnerHTML={{
                  __html: movie.description?.trim()
                    ? movie.description
                    : "<p>Thông tin phim đang được cập nhật.</p>",
                }}
              />

              <div className="d-flex flex-wrap gap-3 mt-4">
                {movie.trailerUrl && (
                  <a
                    href={movie.trailerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline-cinema"
                  >
                    <Play size={16} />
                    Xem trailer
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LỊCH CHIẾU */}
      <section id="showtimes" className="container-shell py-5">
        <div className="mb-4">
          <h2 className="fw-bold">Lịch chiếu phim</h2>
          <p className="text-secondary">
            Chọn ngày và suất chiếu phù hợp với bạn.
          </p>
        </div>

        {Object.keys(groupedShowtimes).length === 0 ? (
          <div className="alert alert-secondary">
            Hiện chưa có suất chiếu sắp tới cho bộ phim này.
          </div>
        ) : (
          <div className="d-flex flex-column gap-4">
            {Object.entries(groupedShowtimes)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([date, items]) => (
                <div key={date} className="p-4 rounded-4 border">
                  <h5 className="fw-bold mb-4">
                    <CalendarDays size={19} className="me-2" />
                    {formatDay(date)}
                  </h5>

                  <div className="d-flex flex-wrap gap-3">
                    {items
                      .sort(
                        (a, b) =>
                          new Date(a.startTime).getTime() -
                          new Date(b.startTime).getTime(),
                      )
                      .map((showtime) => (
                        <Link
                          key={showtime.showtimeId}
                          href={`/booking?movieId=${movie.movieId}&showtimeId=${showtime.showtimeId}`}
                          className="text-decoration-none"
                        >
                          <div
                            className="border rounded-3 p-3 text-center h-100"
                            style={{
                              minWidth: 145,
                              color: "inherit",
                            }}
                          >
                            <h5 className="fw-bold mb-2">
                              {formatTime(showtime.startTime)}
                            </h5>

                            <div className="small text-secondary">
                              Phòng {showtime.roomId}
                            </div>

                            <div className="small mt-2">
                              {Number(showtime.basePrice).toLocaleString(
                                "vi-VN",
                              )}
                              đ
                            </div>

                            <div className="small mt-2 text-success">
                              Chọn suất
                            </div>
                          </div>
                        </Link>
                      ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>
    </>
  );
}
