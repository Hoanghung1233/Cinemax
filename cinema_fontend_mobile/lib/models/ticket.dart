
class Ticket {
  final int ticketId;
  final int orderId;
  final int showtimeSeatId;
  final String? qrCode;
  final String status;
  final DateTime? checkingAt;

  const Ticket({
    required this.ticketId,
    required this.orderId,
    required this.showtimeSeatId,
    this.qrCode,
    required this.status,
    this.checkingAt,
  });

  factory Ticket.fromMap(Map<String, dynamic> map) {
    return Ticket(
      ticketId: int.parse(
        (map['ticketId'] ?? map['TicketId']).toString(),
      ),
      orderId: int.parse(
        (map['orderId'] ?? map['OrderId']).toString(),
      ),
      showtimeSeatId: int.parse(
        (map['showtimeSeatId'] ?? map['ShowtimeSeatId']).toString(),
      ),
      qrCode: (map['qrCode'] ?? map['QrCode'])?.toString(),
      status: (map['status'] ?? map['Status'] ?? '').toString(),
      checkingAt: DateTime.tryParse(
        (map['checkingAt'] ?? map['CheckingAt'] ?? '').toString(),
      ),
    );
  }
}
