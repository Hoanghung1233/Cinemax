import 'package:cinemax_app/models/showtime.dart';

import '../helpers/api_helper.dart';

class ShowtimeRepository {
  static Future<List<Showtime>> getShowtimes() async {
    final response = await ApiHelper.get('/Showtime');

    return (response as List)
        .map((item) => Showtime.fromMap(Map<String, dynamic>.from(item)))
        .toList();
  }

  static Future<Showtime?> getShowtime(int id) async {
    final response = await ApiHelper.get('/Showtime/$id');

    if (response == null) return null;

    return Showtime.fromMap(Map<String, dynamic>.from(response));
  }
}
