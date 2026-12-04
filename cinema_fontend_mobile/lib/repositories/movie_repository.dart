import '../helpers/api_helper.dart';
import '../models/movie.dart';

class MovieRepository {
  static Future<List<Movie>> getMovies() async {
    final response = await ApiHelper.get('/Movie');

    return (response as List).map((item) => Movie.fromMap(item)).toList();
  }

  static Future<Movie?> getMovie(int id) async {
    final response = await ApiHelper.get('/Movie/$id');

    if (response == null) {
      return null;
    }

    return Movie.fromMap(response);
  }
}
