export interface Order {
  orderId: number;
  userId: string;
  voucherId?: number | null;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt?: string | Date;
  expiresAt?: string | Date | null;
}
export interface OrderDetail {
  MovieTitle: string;
  PosterUrl: string;
  StartTime: string;
  EndTime: string;
  TheaterName: string;
  TheaterLocation: string;
  RoomName: string;
  TicketId: number;
  ShowtimeSeatId: number;
  SeatRow: string;
  SeatNumber: number;
  SeatType: string;
  SeatPrice: number;
  QrCode: string | null;
}
