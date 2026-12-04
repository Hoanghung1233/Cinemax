import 'package:cinemax_app/widgets/bottom_navbar.dart';
import 'package:flutter/material.dart';

import '../helpers/api_helper.dart';
import '../models/movie.dart';
import '../repositories/movie_repository.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  late Future<List<Movie>> _movies;

  int _featuredIndex = 0;

  static const Color red = Color(0xFFE50914);
  static const Color black = Color(0xFF111111);
  static const Color grey = Color(0xFF666666);
  static const Color lightGrey = Color(0xFFF5F5F5);

  @override
  void initState() {
    super.initState();
    _movies = MovieRepository.getMovies();
  }

  String get _serverUrl {
    return ApiHelper.baseUrl.replaceFirst(RegExp(r'/api/?$'), '');
  }

  String _imageUrl(String? path) {
    if (path == null || path.isEmpty) return '';

    if (path.startsWith('http')) return path;

    return '$_serverUrl$path';
  }

  Future<void> _refreshMovies() async {
    final future = MovieRepository.getMovies();

    setState(() {
      _movies = future;
      _featuredIndex = 0;
    });

    await future;
  }

  // Poster nổi bật có thể vuốt ngang
  Widget _buildFeaturedMovies(List<Movie> movies) {
    if (movies.isEmpty) {
      return Container(
        height: 300,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: lightGrey,
          borderRadius: BorderRadius.circular(18),
        ),
        child: const Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.movie_outlined, size: 65, color: Colors.black38),
            SizedBox(height: 12),
            Text('Hiện chưa có phim đang chiếu', style: TextStyle(color: grey)),
          ],
        ),
      );
    }

    final safeIndex = _featuredIndex < movies.length ? _featuredIndex : 0;

    return Column(
      children: [
        SizedBox(
          height: 440,
          child: PageView.builder(
            itemCount: movies.length,
            physics: const PageScrollPhysics(),
            onPageChanged: (index) {
              setState(() {
                _featuredIndex = index;
              });
            },
            itemBuilder: (context, index) {
              final movie = movies[index];

              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 2),
                child: _buildFeaturedCard(movie),
              );
            },
          ),
        ),

        const SizedBox(height: 14),

        // Dấu chấm hiển thị vị trí poster
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: List.generate(movies.length, (index) {
            final isSelected = index == safeIndex;

            return AnimatedContainer(
              duration: const Duration(milliseconds: 250),
              curve: Curves.easeInOut,
              margin: const EdgeInsets.symmetric(horizontal: 3),
              width: isSelected ? 22 : 7,
              height: 7,
              decoration: BoxDecoration(
                color: isSelected ? red : Colors.black26,
                borderRadius: BorderRadius.circular(10),
              ),
            );
          }),
        ),
      ],
    );
  }

  // Giao diện từng poster nổi bật
  Widget _buildFeaturedCard(Movie movie) {
    final image = _imageUrl(movie.bannerUrl ?? movie.posterUrl);

    return Container(
      width: double.infinity,
      decoration: BoxDecoration(
        color: lightGrey,
        borderRadius: BorderRadius.circular(18),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.12),
            blurRadius: 12,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        fit: StackFit.expand,
        children: [
          if (image.isNotEmpty)
            Image.network(
              image,
              fit: BoxFit.cover,
              errorBuilder: (context, error, stackTrace) {
                return const Center(
                  child: Icon(
                    Icons.movie_outlined,
                    size: 70,
                    color: Colors.black38,
                  ),
                );
              },
            )
          else
            const Center(
              child: Icon(
                Icons.movie_outlined,
                size: 70,
                color: Colors.black38,
              ),
            ),

          // Lớp phủ phía dưới poster
          Container(
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [
                  Colors.transparent,
                  Color(0x33000000),
                  Color(0xEE000000),
                ],
                stops: [0.35, 0.65, 1.0],
              ),
            ),
          ),

          Positioned(
            left: 18,
            right: 18,
            bottom: 18,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  movie.title ?? 'Chưa có tên phim',
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 25,
                    fontWeight: FontWeight.bold,
                  ),
                ),

                const SizedBox(height: 8),

                Text(
                  '${movie.durationMin} phút'
                  ' • ${movie.ageRating ?? 'Chưa phân loại'}',
                  style: const TextStyle(color: Colors.white70, fontSize: 13),
                ),

                const SizedBox(height: 16),

                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: ElevatedButton.icon(
                    onPressed: () {
                      Navigator.pushNamed(
                        context,
                        '/showtimes',
                        arguments: movie.movieId,
                      );
                    },
                    icon: const Icon(
                      Icons.confirmation_num_outlined,
                      color: Colors.white,
                    ),
                    label: const Text(
                      'ĐẶT VÉ NGAY',
                      style: TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                      ),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: red,
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // Phim sắp chiếu
  Widget _buildUpcomingMovie(Movie movie) {
    return SizedBox(
      width: 140,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(10),
            child: SizedBox(
              width: 140,
              height: 195,
              child: Image.network(
                _imageUrl(movie.posterUrl),
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) {
                  return Container(
                    color: lightGrey,
                    alignment: Alignment.center,
                    child: const Icon(
                      Icons.movie,
                      color: Colors.grey,
                      size: 40,
                    ),
                  );
                },
              ),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            movie.title ?? 'Chưa có tên phim',
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              color: black,
              fontSize: 14,
              fontWeight: FontWeight.bold,
              height: 1.2,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            movie.releaseDate != null
                ? 'Khởi chiếu: ${movie.releaseDate!.day}/${movie.releaseDate!.month}/${movie.releaseDate!.year}'
                : 'Chưa có lịch chiếu',
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(color: grey, fontSize: 11, height: 1.2),
          ),
        ],
      ),
    );
  }

  Widget _buildHomeContent(List<Movie> movies) {
    final nowShowing = movies
        .where((movie) => movie.status == 'Phim Đang Chiếu')
        .toList();

    final upcoming = movies
        .where((movie) => movie.status == 'Phim Sắp Chiếu')
        .toList();

    return RefreshIndicator(
      color: red,
      onRefresh: _refreshMovies,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 24),
        children: [
          // Carousel phim đang chiếu
          _buildFeaturedMovies(nowShowing),

          const SizedBox(height: 30),

          // Phim sắp chiếu
          const Text(
            'PHIM SẮP CHIẾU',
            style: TextStyle(
              color: black,
              fontSize: 19,
              fontWeight: FontWeight.bold,
              letterSpacing: 0.5,
            ),
          ),

          const SizedBox(height: 14),

          if (upcoming.isNotEmpty)
            SizedBox(
              height: 270,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                physics: const BouncingScrollPhysics(),
                itemCount: upcoming.length,
                separatorBuilder: (context, index) {
                  return const SizedBox(width: 12);
                },
                itemBuilder: (context, index) {
                  return _buildUpcomingMovie(upcoming[index]);
                },
              ),
            )
          else
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 24),
              child: Center(
                child: Text(
                  'Chưa có phim sắp chiếu',
                  style: TextStyle(color: grey),
                ),
              ),
            ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,

      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        title: const Text(
          'CINEMAX',
          style: TextStyle(
            color: red,
            fontWeight: FontWeight.bold,
            letterSpacing: 2,
          ),
        ),
        actions: [
          IconButton(
            onPressed: () {},
            icon: const Icon(Icons.notifications_outlined, color: black),
          ),
        ],
      ),

      body: FutureBuilder<List<Movie>>(
        future: _movies,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator(color: red));
          }

          if (snapshot.hasError) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text('Không thể tải dữ liệu phim'),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    onPressed: _refreshMovies,
                    child: const Text('Thử lại'),
                  ),
                ],
              ),
            );
          }

          return _buildHomeContent(snapshot.data ?? []);
        },
      ),

      bottomNavigationBar: BottomNavBar(currentIndex: 0, onTap: _onItemTapped),
    );
  }

  void _onItemTapped(int index) {
    switch (index) {
      case 0:
        break;
      case 1:
        Navigator.pushReplacementNamed(context, '/movies');
        break;
      case 2:
        Navigator.pushReplacementNamed(context, '/showtimes');
        break;
      case 3:
        Navigator.pushReplacementNamed(context, '/account');
        break;
    }
  }
}
