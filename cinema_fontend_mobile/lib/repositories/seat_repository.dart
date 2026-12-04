import '../helpers/api_helper.dart';
import '../models/seat.dart';

class SeatRepository {
  static Future<List<Seat>> getSeats() async {
    final response = await ApiHelper.get('/Seat');

    return (response as List)
        .map((item) => Seat.fromMap(Map<String, dynamic>.from(item)))
        .toList();
  }

  static Future<Seat?> getSeat(int id) async {
    final response = await ApiHelper.get('/Seat/$id');

    if (response == null) return null;

    return Seat.fromMap(Map<String, dynamic>.from(response));
  }
}
