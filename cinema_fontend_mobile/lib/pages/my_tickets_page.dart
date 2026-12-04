import 'package:cinemax_app/widgets/bottom_navbar.dart';
import 'package:flutter/material.dart';
import 'package:qr_flutter/qr_flutter.dart';

import '../helpers/session_helper.dart';
import '../models/ticket.dart';
import '../repositories/order_repository.dart';
import '../repositories/ticket_repository.dart';

class MyTicketsPage extends StatefulWidget {
  const MyTicketsPage({super.key});

  @override
  State<MyTicketsPage> createState() => _MyTicketsPageState();
}

class _MyTicketsPageState extends State<MyTicketsPage> {
  static const Color primaryRed = Color(0xFFE50914);

  late Future<List<Ticket>> _ticketsFuture;

  @override
  void initState() {
    super.initState();
    _ticketsFuture = _loadTickets();
  }

  Future<List<Ticket>> _loadTickets() async {
    final userId = await SessionHelper.getUserId();

    if (userId == null || userId.isEmpty) {
      throw Exception('Không tìm thấy tài khoản đăng nhập.');
    }

    // Lấy các Order của người dùng.
    final orders = await OrderRepository.getByUser(userId);

    // Lấy vé riêng theo từng Order, không cần JOIN.
    final results = await Future.wait(
      orders.map((order) => TicketRepository.getByOrder(order.orderId)),
    );

    return results.expand((tickets) => tickets).toList()
      ..sort((a, b) => b.ticketId.compareTo(a.ticketId));
  }

  Future<void> _refresh() async {
    setState(() {
      _ticketsFuture = _loadTickets();
    });

    await _ticketsFuture;
  }

  Color _statusColor(String status) {
    switch (status.trim().toUpperCase()) {
      case 'VALID':
        return Colors.green;
      case 'USED':
        return Colors.grey;
      case 'CANCELLED':
        return Colors.red;
      default:
        return Colors.orange;
    }
  }

  String _statusText(String status) {
    switch (status.trim().toUpperCase()) {
      case 'VALID':
        return 'Có hiệu lực';
      case 'USED':
        return 'Đã sử dụng';
      case 'CANCELLED':
        return 'Đã hủy';
      default:
        return status;
    }
  }

  Widget _buildTicket(Ticket ticket) {
    final qrCode = ticket.qrCode;
    final statusColor = _statusColor(ticket.status);

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.black12),
      ),
      child: Column(
        children: [
          Row(
            children: [
              const Icon(
                Icons.confirmation_number_outlined,
                color: primaryRed,
                size: 25,
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  'Vé #${ticket.ticketId}',
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 5,
                ),
                decoration: BoxDecoration(
                  color: statusColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  _statusText(ticket.status),
                  style: TextStyle(
                    color: statusColor,
                    fontWeight: FontWeight.bold,
                    fontSize: 12,
                  ),
                ),
              ),
            ],
          ),
          const Divider(height: 26),
          if (qrCode != null && qrCode.isNotEmpty) ...[
            QrImageView(
              data: qrCode,
              version: QrVersions.auto,
              size: 190,
              backgroundColor: Colors.white,
            ),
            const SizedBox(height: 12),
            SelectableText(
              qrCode,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                letterSpacing: 0.5,
              ),
            ),
          ] else
            const Padding(
              padding: EdgeInsets.all(20),
              child: Text(
                'Vé chưa có mã QR.',
                style: TextStyle(color: Colors.grey),
              ),
            ),
          const Divider(height: 26),
          _infoRow('Mã đơn hàng', ticket.orderId.toString()),
          _infoRow('Mã ghế suất chiếu', ticket.showtimeSeatId.toString()),
          _infoRow('Trạng thái', _statusText(ticket.status)),
          if (ticket.checkingAt != null)
            _infoRow(
              'Thời gian check-in',
              ticket.checkingAt!.toLocal().toString(),
            ),
        ],
      ),
    );
  }

  Widget _infoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Expanded(
            child: Text(label, style: const TextStyle(color: Colors.grey)),
          ),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F5),
      appBar: AppBar(
        title: const Text(
          'Vé của tôi',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        centerTitle: true,
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0,
        actions: [
          IconButton(
            onPressed: _refresh,
            icon: const Icon(Icons.refresh),
            tooltip: 'Tải lại vé',
          ),
        ],
      ),
      body: FutureBuilder<List<Ticket>>(
        future: _ticketsFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(
              child: CircularProgressIndicator(color: primaryRed),
            );
          }

          if (snapshot.hasError) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(
                      Icons.error_outline,
                      color: primaryRed,
                      size: 50,
                    ),
                    const SizedBox(height: 12),
                    Text(
                      snapshot.error.toString(),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: _refresh,
                      child: const Text('Thử lại'),
                    ),
                  ],
                ),
              ),
            );
          }

          final tickets = snapshot.data ?? [];

          if (tickets.isEmpty) {
            return RefreshIndicator(
              onRefresh: _refresh,
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                children: const [
                  SizedBox(height: 120),
                  Icon(
                    Icons.confirmation_number_outlined,
                    size: 75,
                    color: Colors.grey,
                  ),
                  SizedBox(height: 16),
                  Center(
                    child: Text(
                      'Bạn chưa có vé nào.',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 17,
                      ),
                    ),
                  ),
                  SizedBox(height: 8),
                  Center(
                    child: Text(
                      'Vé sẽ xuất hiện tại đây sau khi Admin xác nhận thanh toán.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Colors.grey),
                    ),
                  ),
                ],
              ),
            );
          }

          return RefreshIndicator(
            onRefresh: _refresh,
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: tickets.length,
              itemBuilder: (context, index) {
                return _buildTicket(tickets[index]);
              },
            ),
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
        Navigator.pushReplacementNamed(context, '/movies');
        break;
      case 2:
        Navigator.pushReplacementNamed(context, '/showtimes');
        break;
      case 3:
        break;
    }
  }
}
