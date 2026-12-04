class Order {
  final int orderId;
  final String? userId;
  final String? userName;
  final int? voucherId;
  final double totalAmount;
  final String? paymentMethod;
  final String? status;
  final DateTime? createdAt;
  final DateTime? expiresAt;

  const Order({
    required this.orderId,
    this.userId,
    this.userName,
    this.voucherId,
    required this.totalAmount,
    this.paymentMethod,
    this.status,
    this.createdAt,
    this.expiresAt,
  });

  factory Order.fromMap(Map<String, dynamic> map) {
    return Order(
      orderId: int.parse((map['orderId'] ?? map['OrderId']).toString()),
      userId: (map['userId'] ?? map['UserId'])?.toString(),
      userName: (map['userName'] ?? map['UserName'])?.toString(),
      voucherId: (map['voucherId'] ?? map['VoucherId']) == null
          ? null
          : int.parse((map['voucherId'] ?? map['VoucherId']).toString()),
      totalAmount: double.parse(
        (map['totalAmount'] ?? map['TotalAmount']).toString(),
      ),
      paymentMethod: (map['paymentMethod'] ?? map['PaymentMethod'])?.toString(),
      status: (map['status'] ?? map['Status'])?.toString(),
      createdAt: DateTime.tryParse(
        (map['createdAt'] ?? map['CreatedAt'] ?? '').toString(),
      ),
      expiresAt: DateTime.tryParse(
        (map['expiresAt'] ?? map['ExpiresAt'] ?? '').toString(),
      ),
    );
  }

  Map<String, dynamic> toCreateMap() {
    return {
      'userId': userId,
      'voucherId': voucherId,
      'totalAmount': totalAmount,
      'paymentMethod': paymentMethod,
      'status': status,
      'expiresAt': expiresAt?.toIso8601String(),
    };
  }
}
