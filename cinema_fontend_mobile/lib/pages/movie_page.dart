import 'package:flutter/material.dart';
import 'package:cinemax_app/pages/movie_detail_page.dart';
import 'package:cinemax_app/widgets/bottom_navbar.dart';

import '../helpers/api_helper.dart';
import '../models/movie.dart';
import '../repositories/movie_repository.dart';

class MoviePage extends StatefulWidget {
  const MoviePage({super.key});

  @override
  State<MoviePage> createState() => _MoviePageState();
}

class _MoviePageState extends State<MoviePage> {
  late Future<List<Movie>> _movies;

  static const Color red = Color(0xFFE50914);
  static const Color black = Color(0xFF111111);
  static const Color grey = Color(0xFF666666);
  static const Color lightGrey = Color(0xFFF5F5F5);

  @override
  void initState() {
    super.initState();
    _movies = MovieRepository.getMovies();
  }

  // Tải lại danh sách phim
  Future<void> _reload() async {
    final future = MovieRepository.getMovies();

    setState(() {
      _movies = future;
    });

    await future;
  }

  // Lấy địa chỉ Backend, bỏ phần /api
  String get _serverUrl {
    return ApiHelper.baseUrl.replaceFirst(RegExp(r'/api/?$'), '');
  }

  // Tạo URL ảnh poster
  String _imageUrl(String? path) {
    if (path == null || path.isEmpty || path == 'string') {
      return '';
    }

    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }

    return '$_serverUrl${path.startsWith('/') ? '' : '/'}$path';
  }

  // Định dạng ngày phát hành
  String _formatDate(DateTime? date) {
    if (date == null) {
      return 'Chưa cập nhật';
    }

    return '${date.day.toString().padLeft(2, '0')}/'
        '${date.month.toString().padLeft(2, '0')}/'
        '${date.year}';
  }

  // Hiển thị ảnh poster mặc định khi không tải được ảnh
  Widget _buildPoster(String image) {
    if (image.isEmpty) {
      return Container(
        color: lightGrey,
        alignment: Alignment.center,
        child: const Icon(Icons.movie, size: 60, color: Colors.black38),
      );
    }

    return Container(
      width: double.infinity,
      height: 195,
      color: lightGrey,
      alignment: Alignment.center,
      child: Image.network(
        image,
        fit: BoxFit.contain,
        width: double.infinity,
        height: 195,
        errorBuilder: (context, error, stackTrace) {
          return const Icon(
            Icons.broken_image_outlined,
            size: 60,
            color: Colors.black38,
          );
        },
      ),
    );
  }

  // Thẻ phim
  Widget _buildMovieCard(Movie movie) {
    final image = _imageUrl(movie.posterUrl);

    return GestureDetector(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => MovieDetailPage(movie: movie),
          ),
        );
      },
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Poster chỉ lấy posterUrl, không lấy bannerUrl
          ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: SizedBox(
              width: double.infinity,
              height: 195,
              child: _buildPoster(image),
            ),
          ),

          const SizedBox(height: 8),

          // Tên phim
          Text(
            movie.title ?? 'Chưa có tên phim',
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              color: black,
              fontWeight: FontWeight.bold,
              fontSize: 15,
            ),
          ),

          const SizedBox(height: 5),

          // Thời lượng phim
          Row(
            children: [
              const Icon(Icons.access_time, size: 14, color: grey),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  '${movie.durationMin} phút',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(color: grey, fontSize: 12),
                ),
              ),
            ],
          ),

          const SizedBox(height: 4),

          // Ngày khởi chiếu
          Row(
            children: [
              const Icon(Icons.calendar_month_outlined, size: 14, color: red),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  _formatDate(movie.releaseDate),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(color: grey, fontSize: 12),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,

      // AppBar
      appBar: AppBar(
        backgroundColor: Colors.white,
        foregroundColor: black,
        elevation: 0,
        title: const Text(
          'Phim CINEMAX',
          style: TextStyle(fontWeight: FontWeight.bold, color: red),
        ),
        actions: [
          IconButton(
            onPressed: _reload,
            icon: const Icon(Icons.refresh, color: black),
          ),
        ],
      ),

      // Danh sách phim từ Backend
      body: FutureBuilder<List<Movie>>(
        future: _movies,
        builder: (context, snapshot) {
          // Đang tải
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator(color: red));
          }

          // Lỗi tải dữ liệu
          if (snapshot.hasError) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.error_outline, size: 50, color: red),
                  const SizedBox(height: 12),
                  const Text(
                    'Không thể tải danh sách phim',
                    style: TextStyle(color: black),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    snapshot.error.toString(),
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: grey, fontSize: 12),
                  ),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    onPressed: _reload,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: red,
                      foregroundColor: Colors.white,
                    ),
                    child: const Text('Thử lại'),
                  ),
                ],
              ),
            );
          }

          final movies = snapshot.data ?? [];

          // Không có phim
          if (movies.isEmpty) {
            return const Center(
              child: Text(
                'Hiện chưa có phim nào',
                style: TextStyle(color: grey),
              ),
            );
          }

          // Hiển thị GridView
          return RefreshIndicator(
            color: red,
            onRefresh: _reload,
            child: GridView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: movies.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 12,
                mainAxisSpacing: 16,
                mainAxisExtent: 310,
              ),
              itemBuilder: (context, index) {
                return _buildMovieCard(movies[index]);
              },
            ),
          );
        },
      ),

      // Bottom Navigation
      bottomNavigationBar: BottomNavBar(currentIndex: 1, onTap: _onItemTapped),
    );
  }

  // Điều hướng Bottom Navigation
  void _onItemTapped(int index) {
    switch (index) {
      case 0:
        Navigator.pushReplacementNamed(context, '/');
        break;

      case 1:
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
