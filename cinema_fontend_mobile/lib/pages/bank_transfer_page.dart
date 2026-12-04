import 'package:cinemax_app/widgets/bottom_navbar.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../models/order.dart';
import '../models/payment.dart';
import '../models/movie.dart';
import '../models/showtime.dart';

class BankTransferPage extends StatelessWidget {
  final Order order;
  final Payment payment;
  final Movie movie;
  final Showtime showtime;
  final List<String> seatNames;

  const BankTransferPage({
    super.key,
    required this.order,
    required this.payment,
    required this.movie,
    required this.showtime,
    required this.seatNames,
  });

  static const Color primaryRed = Color(0xFFE50914);
  static const Color backgroundColor = Color(0xFFF5F5F5);

  // Thông tin tài khoản MB Bank do người dùng cung cấp.
  static const String bankName = 'MB Bank';
  static const String bankBin = '970422';
  static const String accountNumber = '0394877189';
  static const String accountName = 'NGUYEN HOANG HUNG';

  String get transferContent => 'CINEMAXORDER${order.orderId}';

  String formatPrice(double price) {
    return '${price.toStringAsFixed(0).replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (match) => '.')} đ';
  }

  String formatDate(DateTime date) {
    return '${date.day.toString().padLeft(2, '0')}/'
        '${date.month.toString().padLeft(2, '0')}/'
        '${date.year}';
  }

  String formatTime(DateTime date) {
    return '${date.hour.toString().padLeft(2, '0')}:'
        '${date.minute.toString().padLeft(2, '0')}';
  }

  String formatWeekday(DateTime date) {
    const weekdays = [
      'Thứ Hai',
      'Thứ Ba',
      'Thứ Tư',
      'Thứ Năm',
      'Thứ Sáu',
      'Thứ Bảy',
      'Chủ Nhật',
    ];

    return weekdays[date.weekday - 1];
  }

  String get qrUrl {
    final amount = payment.amount.round().toString();

    return Uri.https(
      'img.vietqr.io',
      '/image/$bankBin-$accountNumber-compact2.png',
      {
        'amount': amount,
        'addInfo': transferContent,
        'accountName': accountName,
      },
    ).toString();
  }

  void copyText(BuildContext context, String value) {
    Clipboard.setData(ClipboardData(text: value));

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Đã sao chép thông tin.'),
        duration: Duration(seconds: 2),
      ),
    );
  }

  Widget infoRow(
    BuildContext context, {
    required String title,
    required String value,
    bool highlight = false,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 11),
      child: Row(
        children: [
          Expanded(
            child: Text(
              title,
              style: const TextStyle(color: Colors.black54, fontSize: 13),
            ),
          ),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 13,
                color: highlight ? primaryRed : Colors.black87,
              ),
            ),
          ),
          IconButton(
            visualDensity: VisualDensity.compact,
            onPressed: () => copyText(context, value),
            icon: const Icon(Icons.copy, size: 17),
          ),
        ],
      ),
    );
  }

  Widget sectionCard({required Widget child}) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
      ),
      child: child,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: backgroundColor,
      appBar: AppBar(
        title: const Text(
          'Thông tin thanh toán',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        centerTitle: true,
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // BOOKING SUMMARY
            const Center(
              child: Text(
                'BOOKING SUMMARY',
                style: TextStyle(
                  fontSize: 19,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 1.2,
                ),
              ),
            ),

            const SizedBox(height: 18),

            // THÔNG TIN ĐẶT VÉ
            sectionCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Thông tin đặt vé',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 17),
                  ),
                  const SizedBox(height: 18),

                  _bookingRow('Phim', movie.title ?? 'Chưa có tên phim'),
                  _bookingRow(
                    'Ngày chiếu',
                    '${formatWeekday(showtime.startTime)}, '
                        '${formatDate(showtime.startTime)}',
                  ),
                  _bookingRow('Giờ chiếu', formatTime(showtime.startTime)),
                  _bookingRow('Phòng chiếu', showtime.roomId.toString()),
                  _bookingRow('Số ghế', '${seatNames.length} ghế'),

                  const Divider(height: 24),

                  const Text(
                    'VỊ TRÍ GHẾ',
                    style: TextStyle(
                      color: Colors.black54,
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1,
                    ),
                  ),
                  const SizedBox(height: 10),

                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: seatNames.map((name) {
                      return Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 9,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFFEEEE),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(
                            color: primaryRed.withOpacity(0.25),
                          ),
                        ),
                        child: Text(
                          name,
                          style: const TextStyle(
                            color: primaryRed,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      );
                    }).toList(),
                  ),

                  const Divider(height: 28),

                  _bookingRow('Tổng giá vé', formatPrice(payment.amount)),
                  _bookingRow('Phí dịch vụ', 'Miễn phí'),

                  const Divider(height: 24),

                  Row(
                    children: [
                      const Expanded(
                        child: Text(
                          'TỔNG THANH TOÁN',
                          style: TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 14,
                          ),
                        ),
                      ),
                      Text(
                        formatPrice(payment.amount),
                        style: const TextStyle(
                          color: primaryRed,
                          fontSize: 21,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // QR THANH TOÁN
            sectionCard(
              child: Column(
                children: [
                  const Text(
                    'QUÉT MÃ QR ĐỂ THANH TOÁN',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    'VietQR - MB Bank',
                    style: TextStyle(color: Colors.grey, fontSize: 13),
                  ),
                  const SizedBox(height: 16),

                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      border: Border.all(color: Colors.grey.shade300),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Image.network(
                      qrUrl,
                      width: 260,
                      height: 260,
                      fit: BoxFit.contain,
                      loadingBuilder: (context, child, progress) {
                        if (progress == null) return child;

                        return const SizedBox(
                          width: 260,
                          height: 260,
                          child: Center(
                            child: CircularProgressIndicator(color: primaryRed),
                          ),
                        );
                      },
                      errorBuilder: (context, error, stackTrace) {
                        return const SizedBox(
                          width: 260,
                          height: 260,
                          child: Center(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(
                                  Icons.qr_code_2,
                                  size: 70,
                                  color: Colors.grey,
                                ),
                                SizedBox(height: 8),
                                Text(
                                  'Không tải được mã QR.\n'
                                  'Vui lòng kiểm tra kết nối Internet.',
                                  textAlign: TextAlign.center,
                                  style: TextStyle(color: Colors.grey),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ),

                  const SizedBox(height: 14),

                  Text(
                    accountName,
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 14,
                    ),
                  ),

                  const SizedBox(height: 5),

                  Text(
                    accountNumber,
                    style: const TextStyle(color: Colors.black54, fontSize: 13),
                  ),

                  const SizedBox(height: 5),

                  Text(
                    'Số tiền: ${formatPrice(payment.amount)}',
                    style: const TextStyle(fontSize: 13),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // THÔNG TIN CHUYỂN KHOẢN
            sectionCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Thông tin chuyển khoản',
                    style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 12),

                  infoRow(context, title: 'Ngân hàng', value: bankName),
                  const Divider(height: 1),

                  infoRow(context, title: 'Số tài khoản', value: accountNumber),
                  const Divider(height: 1),

                  infoRow(context, title: 'Chủ tài khoản', value: accountName),
                  const Divider(height: 1),

                  infoRow(
                    context,
                    title: 'Số tiền',
                    value: formatPrice(payment.amount),
                    highlight: true,
                  ),
                  const Divider(height: 1),

                  infoRow(
                    context,
                    title: 'Nội dung',
                    value: transferContent,
                    highlight: true,
                  ),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // TRẠNG THÁI ĐƠN HÀNG
            sectionCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Row(
                    children: [
                      Icon(Icons.hourglass_top, color: Colors.orange),
                      SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'Đơn hàng đã được tạo',
                          style: TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 16,
                          ),
                        ),
                      ),
                    ],
                  ),

                  const SizedBox(height: 8),

                  const Text(
                    'Vui lòng thanh toán để hoàn tất',
                    style: TextStyle(color: Colors.black54),
                  ),

                  const Divider(height: 25),

                  _bookingRow('Mã đơn hàng', '#${order.orderId}'),
                  _bookingRow('Mã thanh toán', '#${payment.paymentId}'),
                  _bookingRow('Số ghế', '${seatNames.length} ghế'),
                  _bookingRow('Tổng thanh toán', formatPrice(payment.amount)),

                  if (order.expiresAt != null)
                    _bookingRow(
                      'Hạn giữ ghế',
                      '${formatDate(order.expiresAt!)} '
                          '${formatTime(order.expiresAt!)}',
                    ),

                  const SizedBox(height: 12),

                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFFF7E6),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(
                          Icons.info_outline,
                          color: Colors.orange,
                          size: 20,
                        ),
                        SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            'Ghế được giữ trong 10 phút kể từ khi '
                            'tạo đơn hàng. Sau khi chuyển khoản, '
                            'vui lòng chờ Admin xác nhận thanh toán.',
                            style: TextStyle(fontSize: 12, height: 1.5),
                          ),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 12),

                  const Text(
                    'Sau khi thanh toán thành công, vé điện tử '
                    'sẽ xuất hiện trong mục Vé của tôi.',
                    style: TextStyle(
                      color: Colors.black54,
                      height: 1.5,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: () {
                  Navigator.popUntil(context, (route) => route.isFirst);
                },
                icon: const Icon(Icons.home_outlined),
                label: const Text('Về trang chủ'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: primaryRed,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 15),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
              ),
            ),

            const SizedBox(height: 12),
          ],
        ),
      ),
      bottomNavigationBar: BottomNavBar(
        currentIndex: 0,
        onTap: (index) => _onItemTapped(context, index),
      ),
    );
  }

  Widget _bookingRow(String title, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 7),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Text(
              title,
              style: const TextStyle(color: Colors.black54, fontSize: 13),
            ),
          ),
          const SizedBox(width: 12),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
            ),
          ),
        ],
      ),
    );
  }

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
