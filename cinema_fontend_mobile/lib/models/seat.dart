class Seat {
  final int seatId;
  final int roomId;
  final String? roomName;
  final String? seatRow;
  final String? seatNumber;
  final String? seatType;

  Seat({
    required this.seatId,
    required this.roomId,
    this.roomName,
    this.seatRow,
    this.seatNumber,
    this.seatType,
  });

  factory Seat.fromMap(Map<String, dynamic> map) {
    return Seat(
      seatId: int.parse((map['seatId'] ?? map['SeatId']).toString()),
      roomId: int.parse((map['roomId'] ?? map['RoomId']).toString()),
      roomName: (map['roomName'] ?? map['RoomName'])?.toString(),
      seatRow: (map['seatRow'] ?? map['SeatRow'])?.toString(),
      seatNumber: (map['seatNumber'] ?? map['SeatNumber'])?.toString(),
      seatType: (map['seatType'] ?? map['SeatType'])?.toString(),
    );
  }
}
