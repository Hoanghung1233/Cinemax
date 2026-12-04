import 'dart:convert';

import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

class ApiHelper {
  static const FlutterSecureStorage _storage = FlutterSecureStorage();

  static String get baseUrl {
    final url = dotenv.env['API_URL'];

    if (url == null || url.isEmpty) {
      throw Exception('Chưa cấu hình API_URL trong file .env');
    }
    return url;
  }

  // Header dùng chung
  static Future<Map<String, String>> _headers({
    bool authenticated = true,
  }) async {
    final headers = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (authenticated) {
      final token = await _storage.read(key: 'cinema_token');

      if (token != null && token.isNotEmpty) {
        headers['Authorization'] = 'Bearer $token';
      }
    }

    return headers;
  }

  // Xử lý dữ liệu trả về
  static dynamic _handleResponse(http.Response response) {
    final body = response.body;

    dynamic data;

    if (body.isNotEmpty) {
      try {
        data = jsonDecode(body);
      } catch (_) {
        data = body;
      }
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return data;
    }

    String message = 'Đã xảy ra lỗi khi gọi API';

    if (data is Map) {
      message =
          data['message']?.toString() ??
          data['title']?.toString() ??
          data['error']?.toString() ??
          message;
    } else if (data is String && data.isNotEmpty) {
      message = data;
    }

    throw Exception('HTTP ${response.statusCode}: $message');
  }

  // GET
  static Future<dynamic> get(
    String endpoint, {
    bool authenticated = true,
  }) async {
    final response = await http.get(
      Uri.parse('$baseUrl$endpoint'),
      headers: await _headers(authenticated: authenticated),
    );

    return _handleResponse(response);
  }

  // POST
  static Future<dynamic> post(
    String endpoint,
    Map<String, dynamic> body, {
    bool authenticated = true,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl$endpoint'),
      headers: await _headers(authenticated: authenticated),
      body: jsonEncode(body),
    );

    return _handleResponse(response);
  }

  // PUT
  static Future<dynamic> put(
    String endpoint,
    Map<String, dynamic> body, {
    bool authenticated = true,
  }) async {
    final response = await http.put(
      Uri.parse('$baseUrl$endpoint'),
      headers: await _headers(authenticated: authenticated),
      body: jsonEncode(body),
    );

    return _handleResponse(response);
  }

  // DELETE
  static Future<dynamic> delete(
    String endpoint, {
    bool authenticated = true,
  }) async {
    final response = await http.delete(
      Uri.parse('$baseUrl$endpoint'),
      headers: await _headers(authenticated: authenticated),
    );

    return _handleResponse(response);
  }
}
