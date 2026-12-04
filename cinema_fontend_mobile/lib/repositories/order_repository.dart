import '../helpers/api_helper.dart';
import '../models/order.dart';

class OrderRepository {
  // Tạo đơn hàng mới.
  static Future<Order> createOrder(Order order) async {
    final response = await ApiHelper.post('/Order', order.toCreateMap());

    if (response == null || response is! Map) {
      throw Exception('Backend không trả về thông tin đơn hàng.');
    }

    return Order.fromMap(Map<String, dynamic>.from(response));
  }

  // Lấy danh sách đơn hàng của người dùng.
  static Future<List<Order>> getByUser(String userId) async {
    final response = await ApiHelper.get(
      '/Order/User/${Uri.encodeComponent(userId)}',
    );

    if (response is! List) {
      throw Exception('Dữ liệu đơn hàng không hợp lệ.');
    }

    return response
        .map((item) => Order.fromMap(Map<String, dynamic>.from(item)))
        .toList();
  }

  // Lấy thông tin một đơn hàng.
  static Future<Order?> getOrder(int orderId) async {
    final response = await ApiHelper.get('/Order/$orderId');

    if (response == null) return null;

    return Order.fromMap(Map<String, dynamic>.from(response));
  }

  // Hủy đơn hàng đang PENDING.
  static Future<int> cancelOrder(int orderId) async {
    final response = await ApiHelper.put('/Order/Cancel/$orderId', {});

    return response is int ? response : 0;
  }
}
