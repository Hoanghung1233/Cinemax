export interface Tickets {
  ticketId: number;
  orderId: number;
  showtimeSeatId: number;
  qrCode?: string | null;
  status: string;
  checkingAt?: string | Date | null;
}
