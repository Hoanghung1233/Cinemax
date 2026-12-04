class Showtime {
  final int showtimeId;
  final int movieId;
  final int roomId;
  final DateTime startTime;
  final DateTime endTime;
  final double basePrice;

  Showtime({
    required this.showtimeId,
    required this.movieId,
    required this.roomId,
    required this.startTime,
    required this.endTime,
    required this.basePrice,
  });

  factory Showtime.fromMap(Map<String, dynamic> map) {
    return Showtime(
      showtimeId: int.parse(
        (map['showtimeId'] ?? map['ShowtimeId']).toString(),
      ),
      movieId: int.parse((map['movieId'] ?? map['MovieId']).toString()),
      roomId: int.parse((map['roomId'] ?? map['RoomId']).toString()),
      startTime: DateTime.parse(
        (map['startTime'] ?? map['StartTime']).toString(),
      ),
      endTime: DateTime.parse((map['endTime'] ?? map['EndTime']).toString()),
      basePrice: double.parse(
        (map['basePrice'] ?? map['BasePrice']).toString(),
      ),
    );
  }
}
