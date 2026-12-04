"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  Film,
  MapPin,
  Ticket,
  Search,
  LoaderCircle,
  RefreshCw,
  ChevronRight,
} from "lucide-react";

import { ShowtimeRepository, MovieRepository } from "@/repositories";

import type { Showtime, Movie } from "@/types";

type MovieMap = Record<number, Movie>;

const getDateKey = (date: string | Date) => {
  const value = new Date(date);

  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (date: string) => {
  return new Date(`${date}T00:00:00`).toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
  });
};

const formatTime = (date: string | Date) => {
  return new Date(date).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const formatPrice = (price: number) => {
  return Number(price).toLocaleString("vi-VN") + " ₫";
};

export default function ShowtimePage() {
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [movies, setMovies] = useState<MovieMap>({});

  const [activeDate, setActiveDate] = useState("ALL");
  const [searchText, setSearchText] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lấy danh sách lịch chiếu và thông tin phim
  const fetchShowtimes = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await ShowtimeRepository.getShowtimes();

      const upcomingShowtimes = data
        .filter((item) => {
          const startTime = new Date(item.startTime).getTime();
          return Number.isFinite(startTime) && startTime > Date.now();
        })
        .sort(
          (a, b) =>
            new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
        );

      setShowtimes(upcomingShowtimes);

      // Lấy danh sách MovieId không trùng nhau
      const movieIds = Array.from(
        new Set(upcomingShowtimes.map((item) => item.movieId)),
      );

      // Gọi MovieRepository.getById() cho từng phim
      const movieResults = await Promise.all(
        movieIds.map(async (movieId) => {
          try {
            const movie = await MovieRepository.getById(movieId);
            return [movieId, movie] as const;
          } catch (err) {
            console.error(`Không thể tải thông tin phim ${movieId}:`, err);
            return null;
          }
        }),
      );

      const movieMap: MovieMap = {};

      movieResults.forEach((item) => {
        if (item) {
          movieMap[item[0]] = item[1];
        }
      });

      setMovies(movieMap);
    } catch (err) {
      console.error("Lỗi tải lịch chiếu:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách lịch chiếu.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShowtimes();
  }, []);

  // Danh sách ngày có suất chiếu
  const availableDates = useMemo(() => {
    return Array.from(
      new Set(showtimes.map((item) => getDateKey(item.startTime))),
    ).sort();
  }, [showtimes]);

  // Lọc lịch chiếu theo ngày và từ khóa
  const filteredShowtimes = useMemo(() => {
    return showtimes.filter((item) => {
      const dateKey = getDateKey(item.startTime);

      const matchDate = activeDate === "ALL" || dateKey === activeDate;

      const movie = movies[item.movieId];

      const matchSearch =
        !searchText.trim() ||
        movie?.title?.toLowerCase().includes(searchText.trim().toLowerCase());

      return matchDate && matchSearch;
    });
  }, [showtimes, movies, activeDate, searchText]);

  // Gom lịch chiếu theo phim
  const groupedShowtimes = useMemo(() => {
    const groups: Record<number, Showtime[]> = {};

    filteredShowtimes.forEach((item) => {
      if (!groups[item.movieId]) {
        groups[item.movieId] = [];
      }

      groups[item.movieId].push(item);
    });

    return Object.entries(groups)
      .map(([movieId, items]) => ({
        movieId: Number(movieId),
        showtimes: items.sort(
          (a, b) =>
            new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
        ),
      }))
      .sort((a, b) => {
        const titleA = movies[a.movieId]?.title || "";
        const titleB = movies[b.movieId]?.title || "";
        return titleA.localeCompare(titleB, "vi");
      });
  }, [filteredShowtimes, movies]);

  return (
    <main className="showtime-page">
      {/* HERO */}
      <section className="showtime-hero">
        <div className="showtime-hero__overlay" />

        <div className="showtime-hero__content">
          <h1>
            LỊCH CHIẾU <span>PHIM</span>
          </h1>

          <p>
            Khám phá những bộ phim hấp dẫn và lựa chọn suất chiếu phù hợp với
            lịch trình của bạn.
          </p>

          <div className="showtime-hero__features">
            <span>
              <CalendarDays size={16} />
              Lịch chiếu cập nhật
            </span>

            <span>
              <Ticket size={16} />
              Đặt vé trực tuyến
            </span>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="showtime-container">
        <div className="showtime-heading">
          <div>
            <h2>Lịch chiếu tại CINEMAX</h2>

            <p>Chọn ngày và suất chiếu để đặt vé ngay hôm nay.</p>
          </div>

          <button
            className="showtime-refresh"
            onClick={fetchShowtimes}
            disabled={loading}
            type="button"
          >
            <RefreshCw size={17} className={loading ? "is-spinning" : ""} />
            Làm mới
          </button>
        </div>

        {/* SEARCH */}
        <div className="showtime-toolbar">
          <div className="showtime-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Tìm kiếm tên phim..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div className="showtime-count">
            <Film size={17} />
            {filteredShowtimes.length} suất chiếu
          </div>
        </div>

        {/* DATE FILTER */}
        <div className="showtime-date-section">
          <div className="showtime-date-title">
            <CalendarDays size={19} />
            <h3>Chọn ngày xem phim</h3>
          </div>

          <div className="showtime-date-list">
            {availableDates.map((date) => {
              const count = showtimes.filter(
                (item) => getDateKey(item.startTime) === date,
              ).length;

              return (
                <button
                  key={date}
                  type="button"
                  className={`showtime-date-item ${
                    activeDate === date ? "active" : ""
                  }`}
                  onClick={() => setActiveDate(date)}
                >
                  <span>{formatDate(date)}</span>
                  <strong>{count} suất</strong>
                </button>
              );
            })}
          </div>
        </div>

        {/* SHOWTIME LIST */}
        <div className="showtime-results">
          {loading ? (
            <div className="showtime-state">
              <LoaderCircle className="is-spinning" size={38} />
              <h3>Đang tải lịch chiếu...</h3>
              <p>Vui lòng chờ trong giây lát.</p>
            </div>
          ) : error ? (
            <div className="showtime-state showtime-state--error">
              <Film size={42} />
              <h3>Không thể tải lịch chiếu</h3>
              <p>{error}</p>

              <button onClick={fetchShowtimes} type="button">
                Thử lại
              </button>
            </div>
          ) : groupedShowtimes.length === 0 ? (
            <div className="showtime-state">
              <CalendarDays size={42} />
              <h3>Không tìm thấy suất chiếu</h3>
              <p>Hiện chưa có lịch chiếu phù hợp với lựa chọn của bạn.</p>
            </div>
          ) : (
            groupedShowtimes.map((group) => {
              const movie = movies[group.movieId];

              if (!movie) return null;

              return (
                <article className="showtime-movie-card" key={group.movieId}>
                  {/* MOVIE INFO */}
                  <div className="showtime-movie-info">
                    <div className="showtime-poster">
                      {movie.posterUrl ? (
                        <img
                          src={
                            movie.posterUrl
                              ? `${process.env.NEXT_PUBLIC_API_URL}${movie.posterUrl}`
                              : ""
                          }
                          alt={movie.title}
                          onError={(e) => {
                            e.currentTarget.src = "/images/no-poster.png";
                          }}
                        />
                      ) : (
                        <div className="showtime-poster__empty">
                          <Film size={38} />
                        </div>
                      )}
                    </div>
                    <div className="showtime-movie-details">
                      <h3>{movie.title}</h3>

                      <div className="showtime-movie-meta">
                        <span>
                          <Clock3 size={15} />
                          {movie.durationMin
                            ? `${movie.durationMin} phút`
                            : "Thời lượng đang cập nhật"}
                        </span>

                        <span>
                          <Ticket size={15} />
                          {group.showtimes.length} suất chiếu
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/movies/${movie.movieId}`}
                      className="showtime-movie-link"
                    >
                      Chi tiết phim
                      <ChevronRight size={16} />
                    </Link>
                  </div>

                  {/* SHOWTIME SESSIONS */}
                  <div className="showtime-session">
                    <div className="showtime-session__heading">
                      <div>
                        <h4>Chọn suất chiếu</h4>
                        <p>
                          <MapPin size={14} />
                          Các phòng chiếu hiện có
                        </p>
                      </div>
                    </div>

                    <div className="showtime-session__list">
                      {group.showtimes.map((item) => (
                        <Link
                          key={item.showtimeId}
                          href={`/booking?movieId=${item.movieId}&showtimeId=${item.showtimeId}`}
                          className="showtime-session-item"
                        >
                          <span className="showtime-session-item__time">
                            {formatTime(item.startTime)}
                          </span>

                          <span className="showtime-session-item__room">
                            Phòng {item.roomId}
                          </span>

                          <span className="showtime-session-item__price">
                            {formatPrice(item.basePrice)}
                          </span>

                          <span className="showtime-session-item__arrow">
                            <ChevronRight size={17} />
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
