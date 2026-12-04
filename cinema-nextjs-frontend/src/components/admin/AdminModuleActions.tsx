"use client";

import { Check, QrCode, Search, Ticket, Unlock } from "lucide-react";

type Props = {
  moduleKey: string;
  role: string;
  qr: string;
  setQr: (value: string) => void;
  orderId: string;
  setOrderId: (value: string) => void;
  busy: boolean;
  onCheckIn: () => void;
  onQueryDetail: (path: string) => void;
  onReleaseExpired: () => void;
};

export default function AdminModuleActions({
  moduleKey,
  role,
  qr,
  setQr,
  orderId,
  setOrderId,
  busy,
  onCheckIn,
  onQueryDetail,
  onReleaseExpired,
}: Props) {
  const normalizedOrderId = orderId.trim();

  const queryTickets = () => {
    if (!normalizedOrderId) return;

    onQueryDetail(`/Ticket/Order/${encodeURIComponent(normalizedOrderId)}`);
  };

  const queryOrder = () => {
    if (!normalizedOrderId) return;

    onQueryDetail(`/Order/Detail/${encodeURIComponent(normalizedOrderId)}`);
  };

  return (
    <>
      {moduleKey === "tickets" && (
        <div className="panel mt-3">
          <div className="d-flex align-items-center gap-2">
            <QrCode size={18} className="text-danger" />
            <strong>Check-in vé</strong>
          </div>

          <p className="small text-secondary mt-1 mb-2">
            Nhập hoặc quét mã QR trên vé để xác nhận khách đã sử dụng vé.
          </p>

          <div className="row g-2">
            <div className="col-md-9">
              <input
                type="text"
                className="form-control"
                value={qr}
                onChange={(e) => setQr(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && qr.trim() && !busy) {
                    onCheckIn();
                  }
                }}
                placeholder="Nhập hoặc quét mã QR"
                disabled={busy}
              />
            </div>

            <div className="col-md-3">
              <button
                type="button"
                className="btn-primary-cinema w-100"
                disabled={!qr.trim() || busy}
                onClick={onCheckIn}
              >
                <Check size={15} className="me-1" />
                Xác nhận vé
              </button>
            </div>
          </div>

          <div className="divider my-3" />

          <div className="d-flex align-items-center gap-2 mb-2">
            <Ticket size={17} />
            <strong>Tra cứu vé theo đơn hàng</strong>
          </div>

          <div className="row g-2">
            <div className="col-md-9">
              <input
                type="text"
                className="form-control"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && normalizedOrderId && !busy) {
                    queryTickets();
                  }
                }}
                placeholder="Nhập OrderId"
                disabled={busy}
              />
            </div>

            <div className="col-md-3">
              <button
                type="button"
                className="btn-outline-cinema w-100"
                disabled={busy || !normalizedOrderId}
                onClick={queryTickets}
              >
                <Search size={15} className="me-1" />
                Tra cứu vé
              </button>
            </div>
          </div>
        </div>
      )}

      {moduleKey === "orders" && (
        <div className="panel mt-3">
          <div className="d-flex align-items-center gap-2">
            <Search size={17} />
            <strong>Tra cứu chi tiết đơn hàng</strong>
          </div>

          <div className="row g-2 mt-2">
            <div className="col-md-9">
              <input
                type="text"
                className="form-control"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && normalizedOrderId && !busy) {
                    queryOrder();
                  }
                }}
                placeholder="Nhập OrderId"
                disabled={busy}
              />
            </div>

            <div className="col-md-3">
              <button
                type="button"
                className="btn-outline-cinema w-100"
                disabled={busy || !normalizedOrderId}
                onClick={queryOrder}
              >
                Xem chi tiết
              </button>
            </div>
          </div>
        </div>
      )}

      {moduleKey === "showtime-seats" && role === "ADMIN" && (
        <div className="mt-3">
          <button
            type="button"
            className="btn-outline-cinema"
            disabled={busy}
            onClick={onReleaseExpired}
          >
            <Unlock size={15} className="me-1" />
            Giải phóng ghế hết hạn
          </button>
        </div>
      )}
    </>
  );
}
