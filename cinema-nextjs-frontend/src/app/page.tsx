import Link from "next/link";
import { Ticket } from "lucide-react";

import HomeBanner from "@/components/home/HomeBanner";

import type { Movie } from "@/types";
import { MovieRepository } from "@/repositories";

import "./home.scss";

export const dynamic = "force-dynamic";

const events = [
  {
    id: 1,
    category: "ƯU ĐÃI THÀNH VIÊN",
    title: "CINEMAX MEMBER DAY",
    description:
      "Tận hưởng những ưu đãi đặc biệt dành riêng cho thành viên CINEMAX.",
    image:
      "https://static-cgv.vncdn.vn/media/wysiwyg/2026/032026/ONL_N_O_350x495_6_.png",
    width: 205,
    height: 205,

    color: "pink",
    date: "Ưu đãi đặc biệt",
    href: "https://www.cgv.vn/default/newsoffer/cgv-member-79k/",
  },
  {
    id: 2,
    category: "KHUYẾN MÃI",
    title: "MOVIE COMBO",
    description:
      "Thưởng thức phim cùng bắp rang và nước uống với combo hấp dẫn.",
    image:
      "https://static-cgv.vncdn.vn/media/banner/cache/1/b58515f018eb873dafa430b6f9ae0c1e/o/n/online_package_240x201_1_.png",
    color: "orange",
    date: "Combo tiết kiệm",
    href: "https://www.cgv.vn/default/newsoffer/cgv-onlinepackage/",
  },
  {
    id: 3,
    category: "SỰ KIỆN ĐIỆN ẢNH",
    title: "CINEMAX MOVIE FEST",
    description: "Cùng CINEMAX khám phá những trải nghiệm điện ảnh đặc biệt.",
    image:
      "https://static-cgv.vncdn.vn/media/banner/cache/1/b58515f018eb873dafa430b6f9ae0c1e/n/_/n_o_culture_day_240x201.png",
    color: "purple",
    date: "Sự kiện nổi bật",
    href: "https://www.cgv.vn/default/newsoffer/cgv-culture-day/",
  },
];

export default async function HomePage() {
  let movies: Movie[] = [];
  let error = "";

  try {
    movies = await MovieRepository.getMovies();
  } catch (e) {
    error = e instanceof Error ? e.message : "Không thể tải danh sách phim.";
  }

  const featured = movies[0];

  return (
    <main className="cinemax-home">
      {/* HERO BANNER */}
      <HomeBanner movies={movies} />

      {/* MOVIE SELECTION */}

      <section className="home-section home-movies">
        <div className="home-container">
          <div className="home-section__heading home-section__heading--center">
            <h2>MOVIE SELECTION</h2>
          </div>

          {error ? (
            <div className="home-alert">{error}</div>
          ) : movies.length > 0 ? (
            <div className="home-movie-grid">
              {movies.slice(0, 8).map((movie) => (
                <Link
                  href={`/movies/${movie.movieId}`}
                  key={movie.movieId}
                  className="home-movie-image"
                  aria-label={`Xem chi tiết ${movie.title}`}
                >
                  <img
                    src={
                      movie.posterUrl
                        ? `${process.env.NEXT_PUBLIC_API_URL}${movie.posterUrl}`
                        : "/images/no-poster.png"
                    }
                    alt={movie.title}
                  />
                </Link>
              ))}
            </div>
          ) : (
            <div className="home-empty">Chưa có dữ liệu phim.</div>
          )}
        </div>
      </section>

      {/* EVENTS & PROMOTIONS */}

      <section className="home-section home-events">
        <div className="home-container">
          <div className="home-section__heading home-section__heading--center">
            <h2>EVENT</h2>
          </div>

          <div className="home-event-grid">
            {events.map((event) => (
              <Link
                href={event.href}
                key={event.id}
                className="home-event-card"
              >
                <div className="home-event-image">
                  <img
                    src={event.image}
                    alt={event.title}
                    style={{
                      width: event.width,
                      height: event.height,
                    }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM CALL TO ACTION */}
      <section className="home-cta">
        <div className="home-container home-cta__inner">
          <div>
            <span>YOUR MOVIE. YOUR MOMENT.</span>
            <h2>Sẵn sàng cho bộ phim tiếp theo?</h2>
            <p>Chọn phim yêu thích và đặt vé ngay hôm nay.</p>
          </div>

          <Link href="/showtime" className="home-cta__button">
            <Ticket size={19} />
            Xem lịch chiếu
          </Link>
        </div>
      </section>
    </main>
  );
}
