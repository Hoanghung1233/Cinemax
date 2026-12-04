"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";

import type { Movie } from "@/types";
import "./HomeBanner.scss";

interface HomeBannerProps {
  movies: Movie[];
}

export default function HomeBanner({ movies }: HomeBannerProps) {
  const banners = movies.filter(
    (movie) => movie.bannerUrl && movie.bannerUrl.trim() !== "",
  );

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % banners.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    if (activeIndex >= banners.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, banners.length]);

  if (banners.length === 0) return null;

  const activeMovie = banners[activeIndex] ?? banners[0];

  if (!activeMovie) return null;

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % banners.length);
  };

  const previousSlide = () => {
    setActiveIndex(
      (current) => (current - 1 + banners.length) % banners.length,
    );
  };

  const imageUrl = activeMovie.bannerUrl!.startsWith("http")
    ? activeMovie.bannerUrl!
    : `${process.env.NEXT_PUBLIC_API_URL}${activeMovie.bannerUrl}`;

  const detailUrl = `/movies/${activeMovie.movieId}`;
  const duration = activeMovie.durationMin ?? 0;

  return (
    <section className="home-banner">
      <div
        className="home-banner__slide"
        key={activeMovie.movieId}
        style={{
          backgroundImage: `url("${imageUrl}")`,
        }}
      >
        {/* Bấm toàn bộ banner để đến trang chi tiết */}
        <Link
          href={detailUrl}
          className="home-banner__click-area"
          aria-label={`Xem chi tiết phim ${activeMovie.title}`}
        />

        <div className="home-banner__overlay" />

        <div className="home-banner__content">
          <span className="home-banner__eyebrow">CINEMAX PRESENTS</span>

          <h1>{activeMovie.title}</h1>

          <div className="home-banner__meta">
            {activeMovie.ageRating && <span>{activeMovie.ageRating}</span>}

            {duration > 0 && <span>{duration} phút</span>}
          </div>

          <Link href={detailUrl} className="home-banner__button">
            <Play size={18} fill="currentColor" />
            Xem chi tiết
          </Link>
        </div>

        {banners.length > 1 && (
          <>
            <button
              type="button"
              className="home-banner__arrow home-banner__arrow--left"
              onClick={previousSlide}
              aria-label="Banner trước"
            >
              <ArrowLeft size={25} />
            </button>

            <button
              type="button"
              className="home-banner__arrow home-banner__arrow--right"
              onClick={nextSlide}
              aria-label="Banner tiếp theo"
            >
              <ArrowRight size={25} />
            </button>

            <div className="home-banner__dots">
              {banners.map((movie, index) => (
                <button
                  key={movie.movieId}
                  type="button"
                  aria-label={`Chọn banner ${index + 1}`}
                  className={
                    index === activeIndex
                      ? "home-banner__dot active"
                      : "home-banner__dot"
                  }
                  onClick={() => setActiveIndex(index)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
