class ShowtimeSeat {
  final int showtimeSeatId;
  final int showtimeId;
  final int seatId;
  final double price;
  final String? status;
  final int version;
  final DateTime? lockedUntil;
  final int? lockedByOrderId;

  ShowtimeSeat({
    required this.showtimeSeatId,
    required this.showtimeId,
    required this.seatId,
    required this.price,
    this.status,
    required this.version,
    this.lockedUntil,
    this.lockedByOrderId,
  });

  factory ShowtimeSeat.fromMap(Map<String, dynamic> map) {
    return ShowtimeSeat(
      showtimeSeatId: int.parse(
        (map['showtimeSeatId'] ?? map['ShowtimeSeatId']).toString(),
      ),
      showtimeId: int.parse(
        (map['showtimeId'] ?? map['ShowtimeId']).toString(),
      ),
      seatId: int.parse((map['seatId'] ?? map['SeatId']).toString()),
      price: double.parse((map['price'] ?? map['Price']).toString()),
      status: (map['status'] ?? map['Status'])?.toString(),
      version: int.parse((map['version'] ?? map['Version'] ?? 0).toString()),
      lockedUntil: DateTime.tryParse(
        (map['lockedUntil'] ?? map['LockedUntil'] ?? '').toString(),
      ),
      lockedByOrderId:
          (map['lockedByOrderId'] ?? map['LockedByOrderId']) == null
          ? null
          : int.parse(
              (map['lockedByOrderId'] ?? map['LockedByOrderId']).toString(),
            ),
    );
  }
}
