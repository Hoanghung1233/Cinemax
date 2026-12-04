import '../helpers/api_helper.dart';
import '../models/ticket.dart';

class TicketRepository {
  static Future<List<Ticket>> getByOrder(int orderId) async {
    final response = await ApiHelper.get('/Ticket/Order/$orderId');

    if (response is! List) {
      throw Exception('Dữ liệu vé không hợp lệ.');
    }

    return response
        .map((item) => Ticket.fromMap(Map<String, dynamic>.from(item)))
        .toList();
  }
}
