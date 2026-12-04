export interface Payment {
  paymentId: number;
  orderId: number;
  provider: string;
  providerTransactionId?: string | null;
  amount: number;
  status: string;
  createdAt?: string | Date;
  paidAt?: string | Date | null;
  responsePayload?: string | null;
}
