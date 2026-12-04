export interface Voucher {
  voucherId: number;
  code: string;
  discountPercent?: number | null;
  discountAmount?: number | null;
  minOrderVal?: number | null;
  expiredAt?: string | Date | null;
}
