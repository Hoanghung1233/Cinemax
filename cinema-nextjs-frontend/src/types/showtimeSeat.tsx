export interface ShowtimeSeat {
  showtimeSeatId: number;
  showtimeId: number;
  seatId: number;
  price: number;
  status: string;
  version: number;
  lockedUntil?: string | Date | null;
  lockedByOrderId?: number | null;
}
