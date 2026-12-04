import '../helpers/api_helper.dart';
import '../models/payment.dart';

class PaymentRepository {
  static Future<Payment> createPayment(Payment payment) async {
    final response = await ApiHelper.post('/Payment', payment.toCreateMap());

    if (response == null || response is! Map) {
      throw Exception('Backend không trả về thông tin Payment.');
    }

    return Payment.fromMap(Map<String, dynamic>.from(response));
  }

  static Future<List<Payment>> getByOrder(int orderId) async {
    final response = await ApiHelper.get('/Payment/Order/$orderId');

    if (response is! List) {
      throw Exception('Dữ liệu Payment không hợp lệ.');
    }

    return response
        .map((item) => Payment.fromMap(Map<String, dynamic>.from(item)))
        .toList();
  }

  static Future<Payment?> getPayment(int paymentId) async {
    final response = await ApiHelper.get('/Payment/$paymentId');

    if (response == null) return null;

    return Payment.fromMap(Map<String, dynamic>.from(response));
  }
}
