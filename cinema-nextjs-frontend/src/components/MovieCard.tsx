import Link from "next/link";
import { CalendarDays, Clock3 } from "lucide-react";
import type { Movie } from "@/types";
import { formatDate } from "@/lib/format";

export default function MovieCard({ movie }: { movie: Movie }) {
  const poster = movie.posterUrl
    ? `${process.env.NEXT_PUBLIC_API_URL}${movie.posterUrl}`
    : "https://images.unsplash.com/photo-1489599849927-2ee91f9?auto=format&fit=crop&w=700&q=80";
  return (
    <article className="movie-card h-100">
      <Link href={`/movies/${movie.movieId}`} className="d-block text-white">
        <div className="poster-wrap">
          <img src={poster} alt={movie.title ?? "Poster phim"} />

          <div className="poster-overlay" />

          <span className="movie-status">
            {movie.status || "Chưa cập nhật"}
          </span>

          <span className="position-absolute bottom-0 start-0 end-0 p-3 text-center fw-bold small">
            Xem chi tiết
          </span>
        </div>
      </Link>

      <div className="pt-3">
        <Link href={`/movies/${movie.movieId}`} className="movie-title">
          {movie.title}
        </Link>

        <div className="movie-meta">
          {movie.durationMin > 0 && (
            <span>
              <Clock3 size={12} className="me-1" />
              {movie.durationMin} phút
            </span>
          )}

          {movie.releaseDate && (
            <span>
              <CalendarDays size={12} className="me-1" />
              {formatDate(movie.releaseDate)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
