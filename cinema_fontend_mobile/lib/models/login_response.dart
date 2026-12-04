class LoginResponse {
  final bool success;
  final String message;
  final String? token;
  final String? userId;

  LoginResponse({
    required this.success,
    required this.message,
    this.token,
    this.userId,
  });

  factory LoginResponse.fromMap(Map<String, dynamic> map) {
    return LoginResponse(
      success: map['success'] == true || map['Success'] == true,
      message: map['message']?.toString() ?? map['Message']?.toString() ?? '',
      token: map['token']?.toString() ?? map['Token']?.toString(),
      userId: map['userId']?.toString() ?? map['UserId']?.toString(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'success': success,
      'message': message,
      'token': token,
      'userId': userId,
    };
  }
}
