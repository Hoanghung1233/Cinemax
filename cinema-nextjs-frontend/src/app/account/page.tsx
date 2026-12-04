"use client";

import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Ticket,
  CalendarDays,
  MapPin,
  Armchair,
  ChevronDown,
  ChevronUp,
  XCircle,
  RefreshCw,
  QrCode,
  Clock,
} from "lucide-react";

import api from "@/lib/axios";
import { Order, OrderDetail } from "@/types";

function getUserIdFromToken(token: string): string | null {
  try {
    const payload = token.split(".")[1];

    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decoded = atob(
      base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "="),
    );

    const data = JSON.parse(decoded);

    const userId =
      data[
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
      ] ??
      data.nameid ??
      data.sub ??
      data.UserId ??
      data.userId;

    return userId ? String(userId) : null;
  } catch (error) {
    console.error("Lỗi đọc JWT:", error);
    return null;
  }
}

function formatDate(value?: string | null): string {
  if (!value) return "Chưa cập nhật";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function formatMoney(value?: number): string {
  return Number(value ?? 0).toLocaleString("vi-VN") + " đ";
}

// Lấy tên và màu sắc trạng thái đơn hàng
function getOrderStatus(status?: string) {
  switch (status?.trim().toUpperCase()) {
    case "PAID":
      return {
        label: "Đã thanh toán",
        className: "text-bg-success",
      };

    case "PENDING":
      return {
        label: "Chờ thanh toán",
        className: "text-bg-warning",
      };

    case "CANCELLED":
      return {
        label: "Đã hủy",
        className: "text-bg-secondary",
      };

    case "EXPIRED":
      return {
        label: "Đã hết hạn",
        className: "text-bg-danger",
      };

    default:
      return {
        label: status || "Không xác định",
        className: "text-bg-secondary",
      };
  }
}

export default function AccountPage() {
  const [userId, setUserId] = useState<string | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [selectedOrder, setSelectedOrder] = useState<number | null>(null);
  const [details, setDetails] = useState<OrderDetail[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const [busyOrder, setBusyOrder] = useState<number | null>(null);

  // Lấy danh sách đơn hàng
  const loadOrders = useCallback(async (id: string) => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get(`/Order/User/${id}`);

      setOrders(
        Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [],
      );
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : "Không thể tải lịch sử đơn hàng.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Lấy UserId từ JWT
  useEffect(() => {
    const token = localStorage.getItem("cinema_token");

    if (!token) {
      setError("Bạn cần đăng nhập để xem lịch sử đặt vé.");
      setLoading(false);
      return;
    }

    const id = getUserIdFromToken(token);

    if (!id) {
      setError(
        "Không tìm thấy UserId trong token. Vui lòng kiểm tra JWT từ Backend.",
      );
      setLoading(false);
      return;
    }

    setUserId(id);
    void loadOrders(id);
  }, [loadOrders]);

  // Xem chi tiết vé
  async function viewOrder(order: Order) {
    if (selectedOrder === order.orderId) {
      setSelectedOrder(null);
      return;
    }

    setSelectedOrder(order.orderId);
    setDetails([]);
    setError("");

    const isPaid = order.status?.trim().toUpperCase() === "PAID";

    if (!isPaid) {
      return;
    }

    setDetailLoading(true);

    try {
      const response = await api.get(`/Order/Detail/${order.orderId}`);

      console.log("API Order Detail:", response.data);

      const result = response.data;

      const detailList = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : result?.data
            ? [result.data]
            : result
              ? [result]
              : [];

      console.log("Danh sách chi tiết vé:", detailList);

      setDetails(detailList);
    } catch (e: unknown) {
      console.error("Lỗi lấy chi tiết vé:", e);

      setError(e instanceof Error ? e.message : "Không thể tải chi tiết vé.");
    } finally {
      setDetailLoading(false);
    }
  }

  // Hủy đơn hàng
  async function cancelOrder(orderId: number) {
    const confirmed = window.confirm(
      `Bạn có chắc muốn hủy đơn hàng #${orderId}?`,
    );

    if (!confirmed) return;

    setBusyOrder(orderId);
    setError("");
    setMessage("");

    try {
      await api.put(`/Order/Cancel/${orderId}`);

      setMessage(`Đã hủy đơn hàng #${orderId} thành công.`);

      if (userId !== null) {
        await loadOrders(userId);
      }

      if (selectedOrder === orderId) {
        setSelectedOrder(null);
        setDetails([]);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Không thể hủy đơn hàng.");
    } finally {
      setBusyOrder(null);
    }
  }

  return (
    <section className="container-shell py-5">
      <h1 className="section-title">Vé của tôi</h1>

      <p className="text-secondary mt-2">
        Theo dõi lịch sử đặt vé và thông tin các vé đã mua.
      </p>

      {/* Thông báo */}
      {message && <div className="alert alert-success mt-4">{message}</div>}

      {error && <div className="alert alert-danger mt-4">{error}</div>}

      {/* Loading danh sách */}
      {loading && (
        <div className="empty-state mt-4">
          <RefreshCw size={18} className="me-2" />
          Đang tải lịch sử đặt vé...
        </div>
      )}

      {!loading && !error && (
        <div className="d-flex flex-column gap-3 mt-4">
          {orders.map((order) => {
            const expanded = selectedOrder === order.orderId;

            const status = order.status?.trim().toUpperCase();

            const isPaid = status === "PAID";
            const isPending = status === "PENDING";

            const statusInfo = getOrderStatus(order.status);

            return (
              <article key={order.orderId} className="panel">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <Ticket size={19} className="text-danger" />

                      <h2 className="h5 fw-bold mb-0">Vé xem phim</h2>
                    </div>

                    <p className="small text-secondary mb-2">
                      Tổng tiền:{" "}
                      <strong className="text-danger">
                        {formatMoney(order.totalAmount)}
                      </strong>
                    </p>

                    {/* Trạng thái đơn hàng */}
                    <div className="d-flex align-items-center gap-2">
                      <span className="small text-secondary">Trạng thái:</span>

                      <span className={`badge ${statusInfo.className}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                  </div>
                </div>

                <hr className="border-secondary my-3" />

                {/* Các nút thao tác */}
                <div className="d-flex flex-wrap justify-content-end align-items-center gap-2">
                  {/* Chỉ cho phép hủy đơn đang chờ thanh toán */}
                  {isPending && (
                    <button
                      className="btn-outline-cinema"
                      disabled={busyOrder === order.orderId}
                      onClick={() => void cancelOrder(order.orderId)}
                    >
                      <XCircle size={15} />

                      {busyOrder === order.orderId
                        ? "Đang xử lý..."
                        : "Hủy đơn"}
                    </button>
                  )}

                  <button
                    className="btn-primary-cinema"
                    onClick={() => void viewOrder(order)}
                  >
                    {expanded ? (
                      <>
                        <ChevronUp size={15} />
                        Thu gọn
                      </>
                    ) : (
                      <>
                        <ChevronDown size={15} />
                        {isPaid ? "Xem vé" : "Chi tiết"}
                      </>
                    )}
                  </button>
                </div>

                {/* Chi tiết đơn hàng */}
                {expanded && (
                  <div className="mt-4">
                    <hr className="border-secondary" />

                    {detailLoading ? (
                      <div className="empty-state">
                        <RefreshCw size={18} className="me-2" />
                        Đang tải thông tin vé...
                      </div>
                    ) : !isPaid ? (
                      <div className="empty-state">
                        Vé điện tử sẽ hiển thị sau khi thanh toán thành công.
                      </div>
                    ) : details.length > 0 ? (
                      <>
                        <h3 className="h6 fw-bold mb-3">
                          Thông tin vé điện tử
                        </h3>

                        <div className="row g-3">
                          {details.map((detail, index) => (
                            <div
                              className="col-12"
                              key={detail.TicketId ?? index}
                            >
                              <div className="panel h-100">
                                <div className="row g-3">
                                  {/* Poster phim */}
                                  {detail.PosterUrl && (
                                    <div className="col-4 col-md-3 col-lg-2">
                                      <img
                                        src={`${process.env.NEXT_PUBLIC_API_URL}${detail.PosterUrl}`}
                                        alt={detail.MovieTitle || "Poster phim"}
                                        className="img-fluid rounded-3 w-100"
                                      />
                                    </div>
                                  )}

                                  <div className="col">
                                    <h4 className="h5 fw-bold mb-3">
                                      {detail.MovieTitle || "Thông tin phim"}
                                    </h4>

                                    <p className="small mb-2">
                                      <Clock size={15} className="me-2" />
                                      Suất chiếu: {formatDate(detail.StartTime)}
                                    </p>

                                    <p className="small mb-2">
                                      <Clock size={15} className="me-2" />
                                      Kết thúc: {formatDate(detail.EndTime)}
                                    </p>

                                    <p className="small mb-2">
                                      <MapPin size={15} className="me-2" />
                                      {detail.TheaterName || "Chưa có tên rạp"}
                                    </p>

                                    <p className="small mb-2">
                                      Địa chỉ: {detail.TheaterLocation || "—"}
                                    </p>

                                    <p className="small mb-2">
                                      Phòng: {detail.RoomName || "—"}
                                    </p>

                                    <p className="small mb-2">
                                      <Armchair size={15} className="me-2" />
                                      Ghế: {detail.SeatRow || ""}
                                      {detail.SeatNumber ?? "—"}
                                      {detail.SeatType
                                        ? ` (${detail.SeatType})`
                                        : ""}
                                    </p>

                                    <p className="small mb-0">
                                      Giá vé:{" "}
                                      <strong className="text-danger">
                                        {formatMoney(detail.SeatPrice)}
                                      </strong>
                                    </p>
                                  </div>
                                </div>

                                {/* Mã QR */}
                                {detail.QrCode ? (
                                  <div className="mt-4 rounded-3 border p-3 text-center">
                                    <p className="small fw-bold mb-3">
                                      <QrCode size={16} className="me-2" />
                                      MÃ QR VÉ ĐIỆN TỬ
                                    </p>

                                    <div className="d-flex justify-content-center">
                                      <div className="bg-white p-3 rounded-3">
                                        <QRCodeSVG
                                          value={detail.QrCode}
                                          size={200}
                                          level="H"
                                          includeMargin
                                        />
                                      </div>
                                    </div>

                                    <p className="small text-secondary mt-3 mb-0">
                                      Vui lòng xuất trình mã QR này tại cổng
                                      soát vé.
                                    </p>
                                  </div>
                                ) : (
                                  <p className="small text-secondary mt-3 mb-0">
                                    Chưa có mã QR.
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="empty-state">
                        Chưa tìm thấy thông tin vé của đơn hàng.
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}

          {/* Không có đơn hàng */}
          {!orders.length && (
            <div className="empty-state">
              <Ticket size={30} className="mb-2" />

              <p className="mb-0">Bạn chưa có đơn đặt vé nào.</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
