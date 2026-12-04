"use client";

import { useMemo, useState } from "react";
import MovieCard from "@/components/MovieCard";
import type { Movie } from "@/types";

interface MovieListProps {
  movies: Movie[];
}

export default function MovieList({ movies }: MovieListProps) {
  const [keyword, setKeyword] = useState("");

  // Tìm kiếm phim theo tên
  const filtered = useMemo(() => {
    return movies.filter((movie) =>
      movie.title?.toLowerCase().includes(keyword.toLowerCase().trim()),
    );
  }, [movies, keyword]);

  return (
    <>
      {/* Tiêu đề và tìm kiếm */}
      <div className="row align-items-end g-3 mb-4">
        <div className="col">
          <h1 className="section-title mb-0">Danh sách phim</h1>

          <p className="text-secondary mt-2 mb-0">
            Chọn bộ phim bạn muốn thưởng thức tại rạp.
          </p>
        </div>

        <div className="col-12 col-md-4">
          <input
            type="text"
            className="form-control"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm tên phim..."
          />
        </div>
      </div>

      {/* Danh sách phim */}
      {filtered.length > 0 ? (
        <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-4">
          {filtered.map((movie) => (
            <div className="col" key={movie.movieId}>
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">Không tìm thấy phim phù hợp.</div>
      )}
    </>
  );
}
