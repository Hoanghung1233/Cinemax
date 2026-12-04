class Payment {
  final int paymentId;
  final int orderId;
  final String provider;
  final String? providerTransactionId;
  final double amount;
  final String status;
  final DateTime? createdAt;
  final DateTime? paidAt;

  const Payment({
    required this.paymentId,
    required this.orderId,
    required this.provider,
    this.providerTransactionId,
    required this.amount,
    required this.status,
    this.createdAt,
    this.paidAt,
  });

  factory Payment.fromMap(Map<String, dynamic> map) {
    return Payment(
      paymentId: int.parse((map['paymentId'] ?? map['PaymentId']).toString()),
      orderId: int.parse((map['orderId'] ?? map['OrderId']).toString()),
      provider: (map['provider'] ?? map['Provider'] ?? '').toString(),
      providerTransactionId:
          (map['providerTransactionId'] ?? map['ProviderTransactionId'])
              ?.toString(),
      amount: double.parse((map['amount'] ?? map['Amount'] ?? 0).toString()),
      status: (map['status'] ?? map['Status'] ?? '').toString(),
      createdAt: DateTime.tryParse(
        (map['createdAt'] ?? map['CreatedAt'] ?? '').toString(),
      ),
      paidAt: DateTime.tryParse(
        (map['paidAt'] ?? map['PaidAt'] ?? '').toString(),
      ),
    );
  }

  Map<String, dynamic> toCreateMap() {
    return {
      'orderId': orderId,
      'provider': provider,
      'providerTransactionId': providerTransactionId,
      'amount': amount,
      'status': status,
      'paidAt': null,
      'responsePayload': null,
    };
  }
}
