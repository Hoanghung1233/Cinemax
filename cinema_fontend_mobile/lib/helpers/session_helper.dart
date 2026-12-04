import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SessionHelper {
  static const FlutterSecureStorage _storage = FlutterSecureStorage();

  // Lưu token sau khi đăng nhập
  static Future<void> saveToken(String token) async {
    await _storage.write(key: 'cinema_token', value: token);
  }

  // Lấy token
  static Future<String?> getToken() async {
    return await _storage.read(key: 'cinema_token');
  }

  // Kiểm tra đã đăng nhập hay chưa
  static Future<bool> isLoggedIn() async {
    final token = await getToken();

    return token != null && token.isNotEmpty;
  }

  // Lưu UserId
  static Future<void> saveUserId(String userId) async {
    await _storage.write(key: 'cinema_user_id', value: userId);
  }

  // Lấy UserId
  static Future<String?> getUserId() async {
    return await _storage.read(key: 'cinema_user_id');
  }

  // Xóa thông tin đăng nhập
  static Future<void> logout() async {
    await _storage.delete(key: 'cinema_token');
    await _storage.delete(key: 'cinema_user_id');
  }
}
