import '../helpers/api_helper.dart';
import '../models/showtime_seat.dart';

class ShowtimeSeatRepository {
  static Future<List<ShowtimeSeat>> getByShowtime(int showtimeId) async {
    final response = await ApiHelper.get('/ShowtimeSeat/Showtime/$showtimeId');

    return (response as List)
        .map((item) => ShowtimeSeat.fromMap(Map<String, dynamic>.from(item)))
        .toList();
  }

  static Future<int> lockSeat({
    required int showtimeSeatId,
    required int orderId,
  }) async {
    final response = await ApiHelper.put(
      '/ShowtimeSeat/Lock/$showtimeSeatId?orderId=$orderId',
      {},
    );

    return response is int ? response : 0;
  }

  static Future<int> unlockSeat({
    required int showtimeSeatId,
    required int orderId,
  }) async {
    final response = await ApiHelper.put(
      '/ShowtimeSeat/Unlock/$showtimeSeatId?orderId=$orderId',
      {},
    );

    return response is int ? response : 0;
  }

  static Future<int> bookSeat({
    required int showtimeSeatId,
    required int orderId,
  }) async {
    final response = await ApiHelper.put(
      '/ShowtimeSeat/Book/$showtimeSeatId?orderId=$orderId',
      {},
    );

    return response is int ? response : 0;
  }
}
