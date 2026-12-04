export interface Movie {
  movieId: number;
  title: string;
  durationMin: number;
  ageRating?: string;
  releaseDate?: Date;
  posterUrl?: string;
  bannerUrl?: string;
  status?: string;
  description?: string;
  trailerUrl?: string;
}
