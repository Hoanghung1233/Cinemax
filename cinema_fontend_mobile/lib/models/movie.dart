class Movie {
  final int movieId;
  final String? title;
  final int durationMin;
  final String? ageRating;
  final DateTime? releaseDate;
  final String? posterUrl;
  final String? bannerUrl;
  final String? status;
  final String? description;

  Movie({
    required this.movieId,
    this.title,
    required this.durationMin,
    this.ageRating,
    this.releaseDate,
    this.posterUrl,
    this.bannerUrl,
    this.status,
    this.description,
  });

  factory Movie.fromMap(Map<String, dynamic> map) {
    return Movie(
      movieId: (map['movieId'] ?? map['MovieId'] ?? 0) as int,
      title: map['title'] ?? map['Title'],
      durationMin: (map['durationMin'] ?? map['DurationMin'] ?? 0) as int,
      ageRating: map['ageRating'] ?? map['AgeRating'],
      releaseDate: DateTime.tryParse(
        (map['releaseDate'] ?? map['ReleaseDate'] ?? '').toString(),
      ),
      posterUrl: map['posterUrl'] ?? map['PosterUrl'],
      bannerUrl: map['bannerUrl'] ?? map['BannerUrl'],
      status: map['status'] ?? map['Status'],
      description: map['description'] ?? map['Description'],
    );
  }
}
