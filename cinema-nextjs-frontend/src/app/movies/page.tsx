import { MovieRepository } from "@/repositories";
import type { Movie } from "@/types";
import MovieList from "./listMovie";

export const dynamic = "force-dynamic";

type MoviesPageProps = {
  searchParams: Promise<{
    status?: string | string[];
  }>;
};

export default async function MoviesPage({ searchParams }: MoviesPageProps) {
  let movies: Movie[] = [];
  let error = "";

  const params = await searchParams;

  const statusParam = Array.isArray(params.status)
    ? params.status[0]
    : params.status;

  try {
    movies = await MovieRepository.getMovies();

    // Lọc phim theo trạng thái được chọn từ Navbar
    if (statusParam) {
      movies = movies.filter(
        (movie) => movie.status?.trim() === statusParam.trim(),
      );
    }
  } catch (e) {
    error = e instanceof Error ? e.message : "Không thể tải danh sách phim.";
  }

  return (
    <section className="container-shell py-5">
      {error ? (
        <div className="alert alert-warning">{error}</div>
      ) : (
        <MovieList movies={movies} />
      )}
    </section>
  );
}
