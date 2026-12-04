import 'package:cinemax_app/helpers/session_helper.dart';
import 'package:cinemax_app/models/movie.dart';
import 'package:cinemax_app/models/order.dart';
import 'package:cinemax_app/models/payment.dart';
import 'package:cinemax_app/pages/bank_transfer_page.dart';
import 'package:cinemax_app/repositories/movie_repository.dart';
import 'package:cinemax_app/repositories/order_repository.dart';
import 'package:cinemax_app/repositories/payment_repository.dart';
import 'package:cinemax_app/widgets/bottom_navbar.dart';
import 'package:flutter/material.dart';

import '../models/seat.dart';
import '../models/showtime.dart';
import '../models/showtime_seat.dart';
import '../repositories/seat_repository.dart';
import '../repositories/showtime_seat_repository.dart';

class SeatSelectionPage extends StatefulWidget {
  const SeatSelectionPage({super.key});

  @override
  State<SeatSelectionPage> createState() => _SeatSelectionPageState();
}

class _SeatSelectionPageState extends State<SeatSelectionPage> {
  static const Color primaryRed = Color(0xFFE50914);
  static const Color backgroundColor = Color(0xFFF5F5F5);

  Showtime? _showtime;
  Future<List<_SeatItem>>? _seatsFuture;

  final Set<int> _selectedSeatIds = {};

  bool _initialized = false;

  bool _isBooking = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();

    if (_initialized) return;

    final argument = ModalRoute.of(context)?.settings.arguments;

    if (argument is Showtime) {
      _showtime = argument;
      _seatsFuture = _loadSeats(argument);
    }

    _initialized = true;
  }

  Future<List<_SeatItem>> _loadSeats(Showtime showtime) async {
    // Gọi hai API riêng biệt, không cần JOIN.
    final results = await Future.wait([
      SeatRepository.getSeats(),
      ShowtimeSeatRepository.getByShowtime(showtime.showtimeId),
    ]);

    final seats = results[0] as List<Seat>;
    final showtimeSeats = results[1] as List<ShowtimeSeat>;

    // Lọc ghế thuộc phòng của suất chiếu.
    final roomSeats = seats.where((seat) => seat.roomId == showtime.roomId);

    // Ghép Seat và ShowtimeSeat theo SeatId.
    final showtimeSeatMap = {
      for (final item in showtimeSeats) item.seatId: item,
    };

    final result = <_SeatItem>[];

    for (final seat in roomSeats) {
      final showtimeSeat = showtimeSeatMap[seat.seatId];

      // Chỉ hiển thị ghế có dữ liệu trong suất chiếu.
      if (showtimeSeat != null) {
        result.add(_SeatItem(seat: seat, showtimeSeat: showtimeSeat));
      }
    }

    result.sort((a, b) {
      final rowCompare = (a.seat.seatRow ?? '').compareTo(b.seat.seatRow ?? '');

      if (rowCompare != 0) return rowCompare;

      return _compareSeatNumber(a.seat.seatNumber, b.seat.seatNumber);
    });

    return result;
  }

  int _compareSeatNumber(String? a, String? b) {
    final first = a ?? '';
    final second = b ?? '';

    final firstNumber = int.tryParse(first);
    final secondNumber = int.tryParse(second);

    if (firstNumber != null && secondNumber != null) {
      return firstNumber.compareTo(secondNumber);
    }

    return first.compareTo(second);
  }

  String _normalizeStatus(String? status) {
    return (status ?? '').trim().toUpperCase();
  }

  bool _isAvailable(ShowtimeSeat seat) {
    return _normalizeStatus(seat.status) == 'AVAILABLE';
  }

  bool _isLocked(ShowtimeSeat seat) {
    return _normalizeStatus(seat.status) == 'LOCKED';
  }

  bool _isBooked(ShowtimeSeat seat) {
    return _normalizeStatus(seat.status) == 'BOOKED';
  }

  bool _isVip(Seat seat) {
    return (seat.seatType ?? '').trim().toUpperCase() == 'VIP';
  }

  void _toggleSeat(_SeatItem item) {
    final showtimeSeat = item.showtimeSeat;

    if (!_isAvailable(showtimeSeat)) {
      return;
    }

    setState(() {
      final id = showtimeSeat.showtimeSeatId;

      if (_selectedSeatIds.contains(id)) {
        _selectedSeatIds.remove(id);
      } else {
        _selectedSeatIds.add(id);
      }
    });
  }

  List<_SeatItem> _getSelectedItems(List<_SeatItem> items) {
    return items
        .where(
          (item) => _selectedSeatIds.contains(item.showtimeSeat.showtimeSeatId),
        )
        .toList();
  }

  double _getTotalPrice(List<_SeatItem> items) {
    return _getSelectedItems(items)
        .fold<double>(0, (total, item) => total + item.showtimeSeat.price);
  }

  String _formatPrice(double price) {
    return '${price.toStringAsFixed(0).replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (match) => '.')} đ';
  }

  String _formatDate(DateTime date) {
    return '${date.day.toString().padLeft(2, '0')}/'
        '${date.month.toString().padLeft(2, '0')}/'
        '${date.year}';
  }

  String _formatTime(DateTime date) {
    return '${date.hour.toString().padLeft(2, '0')}:'
        '${date.minute.toString().padLeft(2, '0')}';
  }

  Future<void> _reload() async {
    final showtime = _showtime;
    if (showtime == null) return;

    setState(() {
      _selectedSeatIds.clear();
      _seatsFuture = _loadSeats(showtime);
    });
  }

  Future<void> _continueToPayment(
    List<_SeatItem> selectedItems,
    double totalPrice,
  ) async {
    if (_isBooking || selectedItems.isEmpty) return;

    final showtime = _showtime;

    if (showtime == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Không tìm thấy thông tin suất chiếu.')),
      );
      return;
    }

    setState(() {
      _isBooking = true;
    });

    int? createdOrderId;
    final lockedSeatIds = <int>[];

    try {
      // 1. Kiểm tra UserId đăng nhập.
      final userId = await SessionHelper.getUserId();

      if (userId == null || userId.trim().isEmpty) {
        throw Exception('Không tìm thấy UserId. Vui lòng đăng nhập lại.');
      }

      // 2. Lấy thông tin phim theo MovieId của suất chiếu.
      final Movie? movie = await MovieRepository.getMovie(showtime.movieId);

      if (movie == null) {
        throw Exception('Không tìm thấy thông tin phim.');
      }

      // 3. Lấy danh sách tên ghế.
      final seatNames = selectedItems.map((item) {
        return '${item.seat.seatRow ?? ''}'
            '${item.seat.seatNumber ?? ''}';
      }).toList();

      // 4. Tạo Order PENDING.
      final now = DateTime.now();

      final order = Order(
        orderId: 0,
        userId: userId,
        totalAmount: totalPrice,
        paymentMethod: 'BANK_TRANSFER',
        status: 'PENDING',
        createdAt: now,
        expiresAt: now.add(const Duration(minutes: 10)),
      );

      final createdOrder = await OrderRepository.createOrder(order);

      createdOrderId = createdOrder.orderId;

      // 5. Giữ ghế theo ShowtimeSeatId và OrderId.
      for (final item in selectedItems) {
        final showtimeSeatId = item.showtimeSeat.showtimeSeatId;

        final result = await ShowtimeSeatRepository.lockSeat(
          showtimeSeatId: showtimeSeatId,
          orderId: createdOrder.orderId,
        );

        if (result <= 0) {
          throw Exception(
            'Không thể giữ ghế ${item.seat.seatRow}'
            '${item.seat.seatNumber}. Vui lòng chọn lại ghế.',
          );
        }

        lockedSeatIds.add(showtimeSeatId);
      }

      // 6. Tạo Payment PENDING.
      final payment = Payment(
        paymentId: 0,
        orderId: createdOrder.orderId,
        provider: 'BANK_TRANSFER',
        providerTransactionId: null,
        amount: totalPrice,
        status: 'PENDING',
      );

      final createdPayment = await PaymentRepository.createPayment(payment);

      if (!mounted) return;

      // 7. Mở trang Booking Summary và thanh toán.
      await Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => BankTransferPage(
            order: createdOrder,
            payment: createdPayment,
            movie: movie,
            showtime: showtime,
            seatNames: seatNames,
          ),
        ),
      );

      // 8. Khi quay lại, tải lại sơ đồ ghế.
      if (mounted) {
        await _reload();
      }
    } catch (error) {
      // Mở khóa các ghế đã giữ nếu quá trình đặt vé thất bại.
      if (createdOrderId != null) {
        for (final seatId in lockedSeatIds) {
          try {
            await ShowtimeSeatRepository.unlockSeat(
              showtimeSeatId: seatId,
              orderId: createdOrderId,
            );
          } catch (_) {
            // Không ghi đè lỗi ban đầu.
          }
        }

        try {
          await OrderRepository.cancelOrder(createdOrderId);
        } catch (_) {
          // Không ghi đè lỗi ban đầu.
        }
      }

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(error.toString()),
            backgroundColor: Colors.red,
          ),
        );

        await _reload();
      }
    } finally {
      if (mounted) {
        setState(() {
          _isBooking = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_showtime == null || _seatsFuture == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Chọn ghế')),
        body: const Center(child: Text('Không tìm thấy thông tin suất chiếu.')),
      );
    }

    final showtime = _showtime!;

    return Scaffold(
      backgroundColor: backgroundColor,
      appBar: AppBar(
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0,
        centerTitle: true,
        title: const Text(
          'Chọn ghế',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
      ),
      body: FutureBuilder<List<_SeatItem>>(
        future: _seatsFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(
              child: CircularProgressIndicator(color: primaryRed),
            );
          }

          if (snapshot.hasError) {
            return _buildError(snapshot.error.toString());
          }

          final items = snapshot.data ?? [];

          if (items.isEmpty) {
            return _buildEmpty();
          }

          final selectedItems = _getSelectedItems(items);
          final totalPrice = _getTotalPrice(items);

          // Gom ghế theo hàng.
          final Map<String, List<_SeatItem>> rows = {};

          for (final item in items) {
            final rowName = item.seat.seatRow ?? '?';
            rows.putIfAbsent(rowName, () => []).add(item);
          }

          final rowNames = rows.keys.toList()..sort();

          return Column(
            children: [
              _buildShowtimeInfo(showtime),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(12, 18, 12, 20),
                  child: Column(
                    children: [
                      _buildScreen(),
                      const SizedBox(height: 28),
                      _buildLegend(),
                      const SizedBox(height: 25),
                      ...rowNames.map(
                        (rowName) => _buildSeatRow(rowName, rows[rowName]!),
                      ),
                      const SizedBox(height: 18),
                      const Text(
                        'Lối đi',
                        style: TextStyle(color: Colors.grey, fontSize: 12),
                      ),
                      const SizedBox(height: 10),
                      _buildSeatTypeNote(),
                    ],
                  ),
                ),
              ),
              _buildBottomSummary(selectedItems, totalPrice),
            ],
          );
        },
      ),
      bottomNavigationBar: BottomNavBar(currentIndex: 0, onTap: _onItemTapped),
    );
  }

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

  Widget _buildShowtimeInfo(Showtime showtime) {
    return Container(
      width: double.infinity,
      color: Colors.white,
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 14),
      child: Row(
        children: [
          const Icon(Icons.movie_outlined, color: primaryRed, size: 25),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Phòng ${showtime.roomId}',
                  style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 15,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  '${_formatDate(showtime.startTime)}  •  '
                  '${_formatTime(showtime.startTime)} - '
                  '${_formatTime(showtime.endTime)}',
                  style: const TextStyle(color: Colors.grey, fontSize: 12),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildScreen() {
    return Column(
      children: [
        Container(
          width: double.infinity,
          height: 7,
          margin: const EdgeInsets.symmetric(horizontal: 25),
          decoration: BoxDecoration(
            color: primaryRed,
            borderRadius: BorderRadius.circular(20),
            boxShadow: [
              BoxShadow(
                color: primaryRed.withOpacity(0.25),
                blurRadius: 12,
                spreadRadius: 2,
              ),
            ],
          ),
        ),
        const SizedBox(height: 9),
        const Text(
          'MÀN HÌNH',
          style: TextStyle(
            color: Colors.grey,
            fontSize: 11,
            letterSpacing: 4,
            fontWeight: FontWeight.bold,
          ),
        ),
      ],
    );
  }

  Widget _buildLegend() {
    return Wrap(
      alignment: WrapAlignment.center,
      spacing: 16,
      runSpacing: 12,
      children: [
        _legendItem(color: const Color(0xFF16A34A), label: 'Ghế thường'),
        _legendItem(color: const Color(0xFF2563EB), label: 'Ghế VIP'),
        _legendItem(color: const Color(0xFFF59E0B), label: 'Đang giữ'),
        _legendItem(color: const Color(0xFF666666), label: 'Đã đặt'),
        _legendItem(color: primaryRed, label: 'Đang chọn'),
      ],
    );
  }

  Widget _legendItem({required Color color, required String label}) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 14,
          height: 14,
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(4),
          ),
        ),
        const SizedBox(width: 5),
        Text(
          label,
          style: const TextStyle(fontSize: 11, color: Colors.black87),
        ),
      ],
    );
  }

  Widget _buildSeatRow(String rowName, List<_SeatItem> items) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Row(
        children: [
          SizedBox(
            width: 22,
            child: Text(
              rowName,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                color: Colors.black54,
              ),
            ),
          ),
          const SizedBox(width: 5),
          Expanded(
            child: Wrap(
              alignment: WrapAlignment.center,
              spacing: 5,
              runSpacing: 7,
              children: items.map(_buildSeatButton).toList(),
            ),
          ),
          const SizedBox(width: 5),
          SizedBox(
            width: 22,
            child: Text(
              rowName,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                color: Colors.black54,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSeatButton(_SeatItem item) {
    final seat = item.seat;
    final showtimeSeat = item.showtimeSeat;

    final id = showtimeSeat.showtimeSeatId;
    final isSelected = _selectedSeatIds.contains(id);
    final available = _isAvailable(showtimeSeat);
    final locked = _isLocked(showtimeSeat);
    final booked = _isBooked(showtimeSeat);
    final vip = _isVip(seat);

    Color seatColor;

    if (isSelected) {
      seatColor = primaryRed;
    } else if (booked) {
      seatColor = const Color(0xFF666666);
    } else if (locked) {
      seatColor = const Color(0xFFF59E0B);
    } else if (available && vip) {
      seatColor = const Color(0xFF2563EB);
    } else if (available) {
      seatColor = const Color(0xFF16A34A);
    } else {
      seatColor = Colors.grey.shade300;
    }

    final seatLabel = seat.seatNumber ?? '';

    return InkWell(
      onTap: available ? () => _toggleSeat(item) : null,
      borderRadius: BorderRadius.circular(6),
      child: Container(
        width: 34,
        height: 34,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: seatColor,
          borderRadius: const BorderRadius.vertical(
            top: Radius.circular(8),
            bottom: Radius.circular(4),
          ),
          border: Border.all(
            color: isSelected ? const Color(0xFFB00008) : Colors.black12,
          ),
        ),
        child: Text(
          seatLabel,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 10,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }

  Widget _buildSeatTypeNote() {
    return const Text(
      'Ghế NORMAL và VIP được phân biệt bằng màu sắc.',
      textAlign: TextAlign.center,
      style: TextStyle(color: Colors.grey, fontSize: 11),
    );
  }

  Widget _buildBottomSummary(List<_SeatItem> selectedItems, double totalPrice) {
    final seatNames = selectedItems
        .map((item) {
          return '${item.seat.seatRow ?? ''}'
              '${item.seat.seatNumber ?? ''}';
        })
        .join(', ');

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 20),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.06),
            blurRadius: 10,
            offset: const Offset(0, -3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Text(
                'Ghế đã chọn',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              const Spacer(),
              Text(
                '${selectedItems.length} ghế',
                style: const TextStyle(
                  color: primaryRed,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
          const SizedBox(height: 5),
          Text(
            seatNames.isEmpty ? 'Chưa chọn ghế' : seatNames,
            style: const TextStyle(color: Colors.grey, fontSize: 13),
          ),
          const Divider(height: 22),
          Row(
            children: [
              const Text(
                'Tổng tiền',
                style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
              ),
              const Spacer(),
              Text(
                _formatPrice(totalPrice),
                style: const TextStyle(
                  fontSize: 20,
                  color: primaryRed,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: selectedItems.isEmpty || _isBooking
                  ? null
                  : () => _continueToPayment(selectedItems, totalPrice),
              style: ElevatedButton.styleFrom(
                backgroundColor: primaryRed,
                foregroundColor: Colors.white,
                disabledBackgroundColor: Colors.grey.shade300,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
              child: _isBooking
                  ? const SizedBox(
                      width: 22,
                      height: 22,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: Colors.white,
                      ),
                    )
                  : const Text(
                      'Tiếp tục',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmpty() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.event_seat_outlined,
              size: 65,
              color: Colors.grey.shade400,
            ),
            const SizedBox(height: 14),
            const Text(
              'Không có dữ liệu ghế',
              style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            const Text(
              'Không tìm thấy ghế thuộc phòng của suất chiếu này.',
              textAlign: TextAlign.center,
              style: TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 16),
            ElevatedButton(onPressed: _reload, child: const Text('Tải lại')),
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
            const Icon(Icons.error_outline, color: primaryRed, size: 55),
            const SizedBox(height: 12),
            const Text(
              'Không thể tải sơ đồ ghế',
              style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Text(
              error,
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 16),
            ElevatedButton(onPressed: _reload, child: const Text('Thử lại')),
          ],
        ),
      ),
    );
  }
}

class _SeatItem {
  final Seat seat;
  final ShowtimeSeat showtimeSeat;

  const _SeatItem({required this.seat, required this.showtimeSeat});
}
