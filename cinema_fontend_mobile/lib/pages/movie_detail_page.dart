import 'package:cinemax_app/widgets/bottom_navbar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_widget_from_html/flutter_widget_from_html.dart';

import '../models/movie.dart';

class MovieDetailPage extends StatelessWidget {
  final Movie movie;

  const MovieDetailPage({super.key, required this.movie});

  static const Color red = Color(0xFFE50914);
  static const Color black = Color(0xFF111111);
  static const Color grey = Color(0xFF666666);
  static const Color lightGrey = Color(0xFFF5F5F5);

  String _serverUrl() {
    return 'http://192.168.100.230:5051';
  }

  String? _imageUrl(String? path) {
    if (path == null || path.isEmpty || path == 'string') {
      return null;
    }

    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }

    return '${_serverUrl()}${path.startsWith('/') ? '' : '/'}$path';
  }

  String _formatDate(DateTime? date) {
    if (date == null) return 'Chưa cập nhật';

    return '${date.day.toString().padLeft(2, '0')}/'
        '${date.month.toString().padLeft(2, '0')}/'
        '${date.year}';
  }

  Widget _buildImage(String? path, {required bool banner}) {
    final url = _imageUrl(path);

    return Container(
      color: lightGrey,
      width: double.infinity,
      child: url == null
          ? Center(
              child: Icon(
                Icons.movie_outlined,
                size: banner ? 65 : 45,
                color: Colors.grey,
              ),
            )
          : Image.network(
              url,
              fit: BoxFit.cover,
              width: double.infinity,
              errorBuilder: (_, __, ___) {
                return const Center(
                  child: Icon(
                    Icons.broken_image_outlined,
                    size: 45,
                    color: Colors.grey,
                  ),
                );
              },
            ),
    );
  }

  Widget _buildInfoItem(IconData icon, String label, String value) {
    return Expanded(
      child: Column(
        children: [
          Icon(icon, color: red, size: 23),
          const SizedBox(height: 8),
          Text(label, style: const TextStyle(color: grey, fontSize: 12)),
          const SizedBox(height: 4),
          Text(
            value,
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: black,
              fontSize: 13,
              fontWeight: FontWeight.bold,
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
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            expandedHeight: 280,
            pinned: true,
            backgroundColor: Colors.white,
            foregroundColor: black,
            elevation: 0,
            title: const Text(
              'Chi tiết phim',
              style: TextStyle(fontWeight: FontWeight.bold, color: black),
            ),
            flexibleSpace: FlexibleSpaceBar(
              background: _buildImage(
                movie.bannerUrl ?? movie.posterUrl,
                banner: true,
              ),
            ),
          ),

          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    movie.title ?? 'Chưa có tên phim',
                    style: const TextStyle(
                      fontSize: 25,
                      fontWeight: FontWeight.bold,
                      color: black,
                    ),
                  ),

                  const SizedBox(height: 15),

                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      if (movie.ageRating != null &&
                          movie.ageRating!.isNotEmpty &&
                          movie.ageRating != 'string')
                        _buildTag(movie.ageRating!),

                      if (movie.status != null &&
                          movie.status!.isNotEmpty &&
                          movie.status != 'string')
                        _buildTag(movie.status!),
                    ],
                  ),

                  const SizedBox(height: 24),

                  Container(
                    padding: const EdgeInsets.symmetric(
                      vertical: 18,
                      horizontal: 8,
                    ),
                    decoration: BoxDecoration(
                      color: lightGrey,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Row(
                      children: [
                        _buildInfoItem(
                          Icons.access_time,
                          'Thời lượng',
                          '${movie.durationMin} phút',
                        ),
                        _buildInfoItem(
                          Icons.calendar_month,
                          'Khởi chiếu',
                          _formatDate(movie.releaseDate),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 28),

                  const Text(
                    'Nội dung phim',
                    style: TextStyle(
                      fontSize: 19,
                      fontWeight: FontWeight.bold,
                      color: black,
                    ),
                  ),

                  const SizedBox(height: 10),

                  HtmlWidget(
                    movie.description == null ||
                            movie.description!.isEmpty ||
                            movie.description == 'string'
                        ? '<p>Thông tin nội dung phim đang được cập nhật.</p>'
                        : movie.description!,
                    textStyle: const TextStyle(
                      fontSize: 15,
                      height: 1.6,
                      color: grey,
                    ),
                  ),

                  const SizedBox(height: 30),

                  SizedBox(
                    width: double.infinity,
                    height: 52,
                    child: ElevatedButton(
                      onPressed: () {
                        Navigator.pushNamed(
                          context,
                          '/showtimes',
                          arguments: movie.movieId,
                        );
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: red,
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                      child: const Text(
                        'ĐẶT VÉ NGAY',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),

                  const SizedBox(height: 30),
                ],
              ),
            ),
          ),
        ],
      ),

      bottomNavigationBar: BottomNavBar(
        currentIndex: 0,
        onTap: (index) => _onItemTapped(context, index),
      ),
    );
  }

  Widget _buildTag(String text) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
      decoration: BoxDecoration(
        color: red.withOpacity(0.08),
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        text,
        style: const TextStyle(
          color: red,
          fontSize: 12,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  // Đã sửa: truyền BuildContext vào hàm.
  void _onItemTapped(BuildContext context, int index) {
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
