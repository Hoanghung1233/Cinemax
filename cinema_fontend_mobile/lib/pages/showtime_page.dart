import 'package:cinemax_app/widgets/bottom_navbar.dart';
import 'package:flutter/material.dart';

import '../helpers/api_helper.dart';
import '../models/movie.dart';
import '../models/showtime.dart';
import '../repositories/movie_repository.dart';
import '../repositories/showtime_repository.dart';

class ShowtimePage extends StatefulWidget {
  const ShowtimePage({super.key});

  @override
  State<ShowtimePage> createState() => _ShowtimePageState();
}

class _ShowtimePageState extends State<ShowtimePage> {
  static const Color primaryRed = Color(0xFFE50914);
  static const Color backgroundColor = Color(0xFFF5F5F5);

  late Future<_ScheduleData> _scheduleFuture;

  int? _movieId;
  bool _initialized = false;
  DateTime? _selectedDate;

  @override
  void initState() {
    super.initState();
    _scheduleFuture = _loadSchedule();
  }

  // Gọi API phim và API suất chiếu riêng biệt, không cần JOIN.
  Future<_ScheduleData> _loadSchedule() async {
    final results = await Future.wait([
      MovieRepository.getMovies(),
      ShowtimeRepository.getShowtimes(),
    ]);

    return _ScheduleData(
      movies: results[0] as List<Movie>,
      showtimes: results[1] as List<Showtime>,
    );
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();

    if (!_initialized) {
      final argument = ModalRoute.of(context)?.settings.arguments;

      if (argument is int) {
        _movieId = argument;
      }

      _initialized = true;
    }
  }

  Future<void> _reload() async {
    setState(() {
      _scheduleFuture = _loadSchedule();
    });
  }

  // Chuyển đường dẫn ảnh tương đối thành URL đầy đủ.
  // Ví dụ: /uploads/posters/movie.jpg
  // thành: http://192.168.100.230:5051/uploads/posters/movie.jpg
  String? _imageUrl(String? imagePath) {
    if (imagePath == null || imagePath.trim().isEmpty) {
      return null;
    }

    final path = imagePath.trim();

    final uri = Uri.tryParse(path);

    // Nếu backend đã trả về URL đầy đủ thì giữ nguyên.
    if (uri != null && (uri.scheme == 'http' || uri.scheme == 'https')) {
      return path;
    }

    // Lấy địa chỉ máy chủ từ API_URL và bỏ phần /api.
    final apiUri = Uri.parse(ApiHelper.baseUrl);

    final serverUri = apiUri.replace(
      path: apiUri.path.replaceFirst(RegExp(r'/api/?$'), ''),
      query: null,
      fragment: null,
    );

    // Xử lý cả /uploads/... và uploads/...
    final normalizedPath = path.startsWith('/') ? path.substring(1) : path;

    return serverUri.resolve(normalizedPath).toString();
  }

  String _formatDate(DateTime date) {
    return '${date.day.toString().padLeft(2, '0')}/'
        '${date.month.toString().padLeft(2, '0')}/'
        '${date.year}';
  }

  String _formatWeekday(DateTime date) {
    const weekdays = [
      'Thứ 2',
      'Thứ 3',
      'Thứ 4',
      'Thứ 5',
      'Thứ 6',
      'Thứ 7',
      'Chủ nhật',
    ];

    return weekdays[date.weekday - 1];
  }

  String _formatTime(DateTime date) {
    return '${date.hour.toString().padLeft(2, '0')}:'
        '${date.minute.toString().padLeft(2, '0')}';
  }

  String _formatPrice(double price) {
    return '${price.toStringAsFixed(0).replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (match) => '.')} đ';
  }

  void _selectShowtime(Showtime showtime) {
    Navigator.pushNamed(context, '/seats', arguments: showtime);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: backgroundColor,
      appBar: AppBar(
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0,
        centerTitle: true,
        title: const Text(
          'Lịch chiếu',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
      ),
      body: FutureBuilder<_ScheduleData>(
        future: _scheduleFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(
              child: CircularProgressIndicator(color: primaryRed),
            );
          }

          if (snapshot.hasError) {
            return _buildError(snapshot.error.toString());
          }

          final data = snapshot.data;

          if (data == null) {
            return _buildEmpty();
          }

          // Tạo danh sách tra cứu phim theo MovieId.
          final movieMap = {
            for (final movie in data.movies) movie.movieId: movie,
          };

          // Lọc suất chiếu theo phim nếu được truyền MovieId.
          final showtimes = data.showtimes.where((showtime) {
            return _movieId == null || showtime.movieId == _movieId;
          }).toList();

          showtimes.sort((a, b) => a.startTime.compareTo(b.startTime));

          if (showtimes.isEmpty) {
            return _buildEmpty();
          }

          // Lấy các ngày có suất chiếu.
          final dates = <DateTime>[];

          for (final showtime in showtimes) {
            final date = DateTime(
              showtime.startTime.year,
              showtime.startTime.month,
              showtime.startTime.day,
            );

            final exists = dates.any(
              (item) =>
                  item.year == date.year &&
                  item.month == date.month &&
                  item.day == date.day,
            );

            if (!exists) {
              dates.add(date);
            }
          }

          // Xác định ngày đang được chọn.
          final selectedDate =
              dates.any(
                (date) =>
                    date.year == _selectedDate?.year &&
                    date.month == _selectedDate?.month &&
                    date.day == _selectedDate?.day,
              )
              ? _selectedDate!
              : dates.first;

          // Lọc suất chiếu theo ngày.
          final dailyShowtimes = showtimes.where((showtime) {
            return showtime.startTime.year == selectedDate.year &&
                showtime.startTime.month == selectedDate.month &&
                showtime.startTime.day == selectedDate.day;
          }).toList();

          // Nhóm suất chiếu theo MovieId.
          final Map<int, List<Showtime>> groupedShowtimes = {};

          for (final showtime in dailyShowtimes) {
            groupedShowtimes
                .putIfAbsent(showtime.movieId, () => [])
                .add(showtime);
          }

          // Sắp xếp các nhóm phim theo giờ chiếu sớm nhất.
          final movieIds = groupedShowtimes.keys.toList();

          movieIds.sort((a, b) {
            final aTime = groupedShowtimes[a]!.first.startTime;
            final bTime = groupedShowtimes[b]!.first.startTime;

            return aTime.compareTo(bTime);
          });

          return Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _buildDateSelector(dates, selectedDate),

              Padding(
                padding: const EdgeInsets.fromLTRB(16, 18, 16, 12),
                child: Text(
                  'Lịch chiếu ngày ${_formatDate(selectedDate)}',
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),

              Expanded(
                child: ListView.separated(
                  padding: const EdgeInsets.fromLTRB(14, 0, 14, 20),
                  itemCount: movieIds.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 14),
                  itemBuilder: (context, index) {
                    final id = movieIds[index];
                    final movie = movieMap[id];
                    final movieShowtimes = groupedShowtimes[id]!;

                    return _buildMovieCard(
                      movie: movie,
                      movieId: id,
                      showtimes: movieShowtimes,
                    );
                  },
                ),
              ),
            ],
          );
        },
      ),
      bottomNavigationBar: BottomNavBar(currentIndex: 0, onTap: _onItemTapped),
    );
  }

  // Thanh chọn ngày chiếu.
  Widget _buildDateSelector(List<DateTime> dates, DateTime selectedDate) {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.symmetric(vertical: 14),
      child: SizedBox(
        height: 76,
        child: ListView.separated(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          scrollDirection: Axis.horizontal,
          itemCount: dates.length,
          separatorBuilder: (_, __) => const SizedBox(width: 10),
          itemBuilder: (context, index) {
            final date = dates[index];

            final isSelected =
                date.year == selectedDate.year &&
                date.month == selectedDate.month &&
                date.day == selectedDate.day;

            return InkWell(
              borderRadius: BorderRadius.circular(12),
              onTap: () {
                setState(() {
                  _selectedDate = date;
                });
              },
              child: Container(
                width: 66,
                padding: const EdgeInsets.symmetric(vertical: 9),
                decoration: BoxDecoration(
                  color: isSelected ? primaryRed : backgroundColor,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: isSelected ? primaryRed : Colors.transparent,
                  ),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      _formatWeekday(date),
                      style: TextStyle(
                        color: isSelected ? Colors.white : Colors.grey[700],
                        fontSize: 12,
                      ),
                    ),
                    const SizedBox(height: 5),
                    Text(
                      '${date.day}/${date.month}',
                      style: TextStyle(
                        color: isSelected ? Colors.white : Colors.black,
                        fontWeight: FontWeight.bold,
                        fontSize: 16,
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        ),
      ),
    );
  }

  // Thẻ thông tin phim và các suất chiếu.
  Widget _buildMovieCard({
    required Movie? movie,
    required int movieId,
    required List<Showtime> showtimes,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Khu vực thông tin phim.
          Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildPoster(movie),
                const SizedBox(width: 14),

                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        movie?.title ?? 'Phim #$movieId',
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.bold,
                          color: Colors.black,
                        ),
                      ),

                      const SizedBox(height: 10),

                      if (movie != null) ...[
                        _movieInfo(
                          Icons.access_time,
                          '${movie.durationMin} phút',
                        ),

                        if (movie.ageRating != null &&
                            movie.ageRating!.isNotEmpty) ...[
                          const SizedBox(height: 7),
                          _movieInfo(
                            Icons.local_offer_outlined,
                            'Độ tuổi: ${movie.ageRating}',
                          ),
                        ],

                        if (movie.releaseDate != null) ...[
                          const SizedBox(height: 7),
                          _movieInfo(
                            Icons.calendar_today_outlined,
                            'Khởi chiếu: ${_formatDate(movie.releaseDate!)}',
                          ),
                        ],
                      ],

                      const SizedBox(height: 7),

                      _movieInfo(
                        Icons.confirmation_number_outlined,
                        '${showtimes.length} suất chiếu',
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const Divider(height: 1),

          // Khu vực danh sách suất chiếu.
          Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Chọn suất chiếu',
                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                ),

                const SizedBox(height: 6),

                Row(
                  children: const [
                    Icon(
                      Icons.location_on_outlined,
                      size: 17,
                      color: Colors.grey,
                    ),
                    SizedBox(width: 5),
                    Text(
                      'Các phòng chiếu hiện có',
                      style: TextStyle(fontSize: 12, color: Colors.grey),
                    ),
                  ],
                ),

                const SizedBox(height: 12),

                Wrap(
                  spacing: 10,
                  runSpacing: 10,
                  children: showtimes.map(_buildShowtimeItem).toList(),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // Poster phim.
  Widget _buildPoster(Movie? movie) {
    final posterUrl = _imageUrl(movie?.posterUrl);

    return Container(
      width: 100,
      height: 140,
      decoration: BoxDecoration(
        color: Colors.grey.shade200,
        borderRadius: BorderRadius.circular(9),
      ),
      clipBehavior: Clip.antiAlias,
      child: posterUrl == null
          ? _posterPlaceholder()
          : Image.network(
              posterUrl,
              fit: BoxFit.cover,
              width: 100,
              height: 140,
              errorBuilder: (_, __, ___) {
                return _posterPlaceholder();
              },
            ),
    );
  }

  Widget _posterPlaceholder() {
    return const Center(
      child: Icon(Icons.movie_outlined, size: 40, color: Colors.grey),
    );
  }

  // Một dòng thông tin phim.
  Widget _movieInfo(IconData icon, String value) {
    return Row(
      children: [
        Icon(icon, size: 15, color: Colors.grey),
        const SizedBox(width: 6),
        Expanded(
          child: Text(
            value,
            style: const TextStyle(color: Colors.grey, fontSize: 12),
          ),
        ),
      ],
    );
  }

  // Một suất chiếu.
  Widget _buildShowtimeItem(Showtime showtime) {
    return InkWell(
      borderRadius: BorderRadius.circular(10),
      onTap: () => _selectShowtime(showtime),
      child: Container(
        width: 145,
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: Colors.grey.shade300),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Text(
                  _formatTime(showtime.startTime),
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.black,
                  ),
                ),
                const Spacer(),
                const Icon(
                  Icons.arrow_forward_ios,
                  size: 13,
                  color: primaryRed,
                ),
              ],
            ),

            const SizedBox(height: 7),

            Row(
              children: [
                const Icon(
                  Icons.meeting_room_outlined,
                  size: 14,
                  color: Colors.grey,
                ),
                const SizedBox(width: 4),
                Text(
                  'Phòng ${showtime.roomId}',
                  style: const TextStyle(color: Colors.grey, fontSize: 12),
                ),
              ],
            ),

            const SizedBox(height: 8),

            Text(
              _formatPrice(showtime.basePrice),
              style: const TextStyle(
                color: primaryRed,
                fontWeight: FontWeight.bold,
                fontSize: 14,
              ),
            ),

            const SizedBox(height: 10),

            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => _selectShowtime(showtime),
                style: ElevatedButton.styleFrom(
                  backgroundColor: primaryRed,
                  foregroundColor: Colors.white,
                  elevation: 0,
                  padding: const EdgeInsets.symmetric(vertical: 9),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(7),
                  ),
                ),
                child: const Text(
                  'Chọn ghế',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _onItemTapped(int index) {
    switch (index) {
      case 0:
        Navigator.pushReplacementNamed(context, '/');
        break;
      case 1:
        Navigator.pushReplacementNamed(context, '/movies');
        break;
      case 2:
        break;
      case 3:
        Navigator.pushReplacementNamed(context, '/account');
        break;
    }
  }

  Widget _buildEmpty() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.event_busy_outlined,
              size: 60,
              color: Colors.grey.shade400,
            ),
            const SizedBox(height: 12),
            const Text(
              'Hiện chưa có suất chiếu',
              style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 7),
            const Text(
              'Vui lòng quay lại sau.',
              style: TextStyle(color: Colors.grey),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildError(String error) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.error_outline, color: primaryRed, size: 50),
            const SizedBox(height: 12),
            const Text(
              'Không thể tải lịch chiếu',
              style: TextStyle(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Text(
              error,
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 15),
            ElevatedButton(
              onPressed: _reload,
              style: ElevatedButton.styleFrom(
                backgroundColor: primaryRed,
                foregroundColor: Colors.white,
              ),
              child: const Text('Thử lại'),
            ),
          ],
        ),
      ),
    );
  }
}

class _ScheduleData {
  final List<Movie> movies;
  final List<Showtime> showtimes;

  const _ScheduleData({required this.movies, required this.showtimes});
}
