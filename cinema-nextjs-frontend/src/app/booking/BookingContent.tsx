"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./booking.module.scss";

import {
  CalendarDays,
  Clock3,
  Film,
  LoaderCircle,
  MapPin,
  Ticket,
  Armchair,
  CheckCircle2,
  CreditCard,
  ChevronLeft,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  MovieRepository,
  ShowtimeRepository,
  SeatRepository,
  ShowtimeSeatRepository,
  OrderRepository,
  PaymentRepository,
} from "@/repositories";

import type {
  Movie,
  Showtime,
  Seat,
  ShowtimeSeat,
  Order,
  Payment,
} from "@/types";

type BookingShowtime = Showtime & {
  roomId: number;
  basePrice?: number;
  endTime?: string;
  roomName?: string;
};

type BookingSeat = Seat & {
  showtimeSeat: ShowtimeSeat;
};

const PAYMENT_METHODS = [
  { value: "BANK_TRANSFER", label: "Chuyển khoản ngân hàng" },
  { value: "CASH", label: "Tiền mặt tại quầy" },
];

const BANK_BIN = "970422";
const BANK_ACCOUNT = "0394877189";
const BANK_ACCOUNT_NAME = "NGUYEN HOANG HUNG";

function createVietQR(amount: number, orderId: number): string {
  const params = new URLSearchParams({
    amount: String(Math.round(amount)),
    addInfo: `CINEMAXORDER${orderId}`,
    accountName: BANK_ACCOUNT_NAME,
  });

  return `https://img.vietqr.io/image/${BANK_BIN}-${BANK_ACCOUNT}-compact2.png?${params.toString()}`;
}

function getUserIdFromToken(): string | null {
  if (typeof window === "undefined") return null;

  const token = localStorage.getItem("cinema_token");

  if (!token) return null;

  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const claims = JSON.parse(
      atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")),
    );

    const userId =
      claims.UserId ??
      claims.userId ??
      claims.userID ??
      claims[
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
      ] ??
      claims.nameid ??
      claims.sub;

    return userId ? String(userId) : null;
  } catch {
    return null;
  }
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getImageUrl(path?: string | null) {
  if (!path) return "";

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${process.env.NEXT_PUBLIC_API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export default function BookingContent() {
  const searchParams = useSearchParams();

  const showtimeId = Number(searchParams.get("showtimeId"));
  const movieId = Number(searchParams.get("movieId"));

  const [createdOrderId, setCreatedOrderId] = useState<number | null>(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [qrUrl, setQrUrl] = useState("");
  const [heldSeatLabels, setHeldSeatLabels] = useState<string[]>([]);

  const [movie, setMovie] = useState<Movie | null>(null);
  const [showtime, setShowtime] = useState<BookingShowtime | null>(null);
  const [seats, setSeats] = useState<BookingSeat[]>([]);

  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("BANK_TRANSFER");

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load phim, suất chiếu và sơ đồ ghế
  useEffect(() => {
    if (
      !Number.isInteger(showtimeId) ||
      showtimeId <= 0 ||
      !Number.isInteger(movieId) ||
      movieId <= 0
    ) {
      setError("Mã phim hoặc mã suất chiếu không hợp lệ.");
      setLoading(false);
      return;
    }

    const fetchBookingData = async () => {
      try {
        setLoading(true);
        setError("");

        const showtimeData = await ShowtimeRepository.getById(showtimeId);

        if (!showtimeData) {
          throw new Error("Không tìm thấy suất chiếu.");
        }

        const currentShowtime = showtimeData as BookingShowtime;

        if (Number(currentShowtime.movieId) !== movieId) {
          throw new Error("Suất chiếu không thuộc bộ phim đã chọn.");
        }

        const [movieData, allSeats, showtimeSeats] = await Promise.all([
          MovieRepository.getById(currentShowtime.movieId),
          SeatRepository.getSeats(),
          ShowtimeSeatRepository.getByShowtime(showtimeId),
        ]);

        if (!movieData) {
          throw new Error("Không tìm thấy thông tin phim.");
        }

        const roomSeats = allSeats.filter(
          (seat) => Number(seat.roomId) === Number(currentShowtime.roomId),
        );

        const bookingSeats: BookingSeat[] = roomSeats
          .map((seat) => {
            const showtimeSeat = showtimeSeats.find(
              (item) => Number(item.seatId) === Number(seat.seatId),
            );

            if (!showtimeSeat) return null;

            return {
              ...seat,
              showtimeSeat,
            };
          })
          .filter((seat): seat is BookingSeat => seat !== null)
          .sort((a, b) => {
            const rowCompare = a.seatRow.localeCompare(b.seatRow);

            if (rowCompare !== 0) return rowCompare;

            return Number(a.seatNumber) - Number(b.seatNumber);
          });

        setMovie(movieData);
        setShowtime(currentShowtime);
        setSeats(bookingSeats);
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error ? err.message : "Không thể tải dữ liệu đặt vé.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookingData();
  }, [showtimeId, movieId]);

  // Nhóm ghế theo hàng
  const seatRows = useMemo(() => {
    return seats.reduce<Record<string, BookingSeat[]>>((result, seat) => {
      const row = seat.seatRow;

      if (!result[row]) result[row] = [];

      result[row].push(seat);

      return result;
    }, {});
  }, [seats]);

  // Ghế đang chọn
  const selectedSeatDetails = useMemo(() => {
    return seats.filter((seat) =>
      selectedSeats.includes(seat.showtimeSeat.showtimeSeatId),
    );
  }, [seats, selectedSeats]);

  // Tổng tiền
  const totalAmount = useMemo(() => {
    return selectedSeatDetails.reduce(
      (total, seat) => total + Number(seat.showtimeSeat.price),
      0,
    );
  }, [selectedSeatDetails]);

  // Số lượng ghế còn trống
  const availableSeatCount = useMemo(() => {
    return seats.filter((seat) => seat.showtimeSeat.status === "AVAILABLE")
      .length;
  }, [seats]);

  // Chọn / bỏ chọn ghế
  const toggleSeat = (seat: BookingSeat) => {
    const showtimeSeat = seat.showtimeSeat;

    if (showtimeSeat.status !== "AVAILABLE" || booking || qrUrl) return;

    setError("");
    setSuccess("");

    setSelectedSeats((current) => {
      const id = showtimeSeat.showtimeSeatId;

      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }

      return [...current, id];
    });
  };

  // Đặt vé
  const handleBooking = async () => {
    if (selectedSeats.length === 0) {
      setError("Vui lòng chọn ít nhất một ghế.");
      return;
    }

    const userId = getUserIdFromToken();

    if (!userId) {
      setError("Không tìm thấy UserId. Vui lòng đăng nhập lại.");
      return;
    }

    setBooking(true);
    setError("");
    setSuccess("");

    let createdOrder: Order | null = null;
    const lockedSeatIds: number[] = [];
    const selectedSeatIds = [...selectedSeats];

    try {
      const orderData: Order = {
        orderId: 0,
        userId,
        voucherId: null,
        totalAmount,
        paymentMethod,
        status: "PENDING",
      };

      // Bước 1: Tạo Order
      createdOrder = await OrderRepository.add(orderData);

      if (!createdOrder?.orderId) {
        throw new Error(
          "Không thể tạo đơn hàng. Backend không trả về OrderId.",
        );
      }

      // Bước 2: Khóa ghế
      for (const seatId of selectedSeatIds) {
        const result = await ShowtimeSeatRepository.lock(
          seatId,
          createdOrder.orderId,
        );

        if (result === 0) {
          throw new Error(
            `Ghế ${seatId} đã được người khác chọn hoặc không thể giữ.`,
          );
        }

        lockedSeatIds.push(seatId);
      }

      // Bước 3: Xác thực số tiền
      const amount = Number(createdOrder.totalAmount);

      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Số tiền thanh toán không hợp lệ.");
      }

      const transactionCode = `CINEMAXORDER${createdOrder.orderId}`;
      // Bước 4: Tạo Payment
      const paymentData: Payment = {
        paymentId: 0,
        orderId: createdOrder.orderId,
        provider: "MB_BANK",
        providerTransactionId: transactionCode,
        amount,
        status: "PENDING",
        createdAt: new Date().toISOString(),
        paidAt: null,
        responsePayload: null,
      };

      const createdPayment = await PaymentRepository.add(paymentData);

      if (!createdPayment?.paymentId) {
        throw new Error("Không nhận được PaymentId từ Backend.");
      }

      // Bước 5: Lưu dữ liệu giao diện
      setCreatedOrderId(createdOrder.orderId);
      setPaymentAmount(amount);

      setHeldSeatLabels(
        selectedSeatDetails.map((seat) => `${seat.seatRow}${seat.seatNumber}`),
      );
      // Bước 6: Tạo QR nếu thanh toán chuyển khoản
      if (paymentMethod !== "CASH") {
        setQrUrl(createVietQR(amount, createdOrder.orderId));
      } else {
        setQrUrl("");
      }

      // Bước 7: Thành công
      setSuccess(
        `Đã tạo đơn hàng #${createdOrder.orderId}. Ghế được giữ trong 10 phút.`,
      );

      // Bước 8: Cập nhật sơ đồ ghế
      try {
        const updatedSeats =
          await ShowtimeSeatRepository.getByShowtime(showtimeId);

        setSeats((current) =>
          current.map((seat) => {
            const updated = updatedSeats.find(
              (item) =>
                item.showtimeSeatId === seat.showtimeSeat.showtimeSeatId,
            );

            return updated ? { ...seat, showtimeSeat: updated } : seat;
          }),
        );
      } catch (refreshError) {
        console.error("Không thể cập nhật trạng thái ghế:", refreshError);
      }
    } catch (err) {
      console.error("Booking error:", err);

      setCreatedOrderId(null);
      setPaymentAmount(0);
      setQrUrl("");
      setHeldSeatLabels([]);

      if (createdOrder?.orderId) {
        await Promise.allSettled(
          lockedSeatIds.map((seatId) =>
            ShowtimeSeatRepository.unlock(seatId, createdOrder!.orderId),
          ),
        );

        try {
          await OrderRepository.cancel(createdOrder.orderId);
        } catch (cancelError) {
          console.error("Không thể hủy đơn hàng:", cancelError);
        }
      }

      setError(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi trong quá trình đặt vé.",
      );
    } finally {
      setBooking(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <div className={styles.loadingContent}>
          <LoaderCircle className={styles.loadingIcon} size={42} />
          <h2>Đang chuẩn bị phòng chiếu</h2>
          <p>Vui lòng chờ trong giây lát...</p>
        </div>
      </main>
    );
  }

  // Lỗi không tìm được showtime
  if (error && !showtime) {
    return (
      <main className={styles.errorPage}>
        <div className={styles.errorCard}>
          <Film size={42} />
          <h2>Không thể mở trang đặt vé</h2>
          <p>{error}</p>
          <button
            type="button"
            onClick={() => window.history.back()}
            className={styles.backButton}
          >
            <ChevronLeft size={18} />
            Quay lại
          </button>
        </div>
      </main>
    );
  }

  if (!movie || !showtime) return null;

  const poster = getImageUrl(movie.posterUrl || movie.bannerUrl);

  return (
    <main className={styles.bookingPage}>
      <div className={styles.bookingContainer}>
        {/* Header */}
        <header className={styles.pageHeader}>
          <div className={styles.headerBrand}>
            <span className={styles.brandIcon}>
              <Ticket size={20} />
            </span>

            <div>
              <span className={styles.brandName}>CINEMAX</span>
              <span className={styles.brandSubtitle}>BOOKING EXPERIENCE</span>
            </div>
          </div>

          <div className={styles.headerStep}>
            <span className={styles.stepActive}>01</span>
            <span className={styles.stepLine} />
            <span className={styles.stepInactive}>02</span>
            <span className={styles.stepText}>Chọn ghế</span>
          </div>
        </header>

        {/* Title */}
        <section className={styles.heroSection}>
          <div className={styles.heroEyebrow}>
            <Sparkles size={14} />
            YOUR MOVIE EXPERIENCE
          </div>

          <h1>
            Đặt vé <span>xem phim</span>
          </h1>

          <p>
            Chọn vị trí yêu thích và tận hưởng trải nghiệm điện ảnh tuyệt vời.
          </p>
        </section>

        {/* Movie information */}
        <section className={styles.movieCard}>
          <div className={styles.moviePoster}>
            {poster ? (
              <img
                src={poster}
                alt={movie.title}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className={styles.posterPlaceholder}>
                <Film size={40} />
              </div>
            )}

            <div className={styles.posterBadge}>NOW SHOWING</div>
          </div>

          <div className={styles.movieInfo}>
            <span className={styles.movieLabel}>MOVIE INFORMATION</span>
            <h2>{movie.title}</h2>

            <div className={styles.movieMeta}>
              <div className={styles.metaItem}>
                <CalendarDays size={17} />
                <span>{formatDate(showtime.startTime)}</span>
              </div>

              <div className={styles.metaItem}>
                <Clock3 size={17} />
                <span>{formatTime(showtime.startTime)}</span>
              </div>

              <div className={styles.metaItem}>
                <MapPin size={17} />
                <span>Phòng {showtime.roomName ?? showtime.roomId}</span>
              </div>

              <div className={styles.metaItem}>
                <Ticket size={17} />
                <span>Suất chiếu #{showtime.showtimeId}</span>
              </div>
            </div>
          </div>

          <div className={styles.movieSideInfo}>
            <div className={styles.movieSideItem}>
              <span>MÃ SUẤT</span>
              <strong>#{showtime.showtimeId}</strong>
            </div>

            <div className={styles.movieSideItem}>
              <span>GIÁ VÉ TỪ</span>
              <strong>{formatCurrency(showtime.basePrice ?? 0)}</strong>
            </div>
          </div>
        </section>

        {/* Main content */}
        <div className={styles.bookingLayout}>
          {/* Seat selection */}
          <section className={styles.seatSection}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.sectionEyebrow}>SEAT SELECTION</span>
                <h2>Chọn ghế ngồi</h2>
                <p>Chọn ghế phù hợp để tận hưởng bộ phim.</p>
              </div>

              <div className={styles.seatAvailability}>
                <span className={styles.availabilityDot} />
                {availableSeatCount} ghế trống
              </div>
            </div>

            {/* Cinema screen */}
            <div className={styles.screenArea}>
              <div className={styles.screenGlow} />
              <div className={styles.screenShape} />
              <span className={styles.screenLabel}>MÀN HÌNH</span>
              <span className={styles.screenSubLabel}>SCREEN</span>
            </div>

            {/* Seat legend */}
            <div className={styles.seatLegend}>
              <div className={styles.legendItem}>
                <span
                  className={`${styles.legendSeat} ${styles.legendAvailable}`}
                />
                <span>Còn trống</span>
              </div>

              <div className={styles.legendItem}>
                <span
                  className={`${styles.legendSeat} ${styles.legendSelected}`}
                />
                <span>Đang chọn</span>
              </div>

              <div className={styles.legendItem}>
                <span
                  className={`${styles.legendSeat} ${styles.legendUnavailable}`}
                />
                <span>Đã đặt</span>
              </div>

              <div className={styles.legendItem}>
                <span className={`${styles.legendSeat} ${styles.legendVip}`} />
                <span>VIP</span>
              </div>

              <div className={styles.legendItem}>
                <span
                  className={`${styles.legendSeat} ${styles.legendCouple}`}
                />
                <span>Couple</span>
              </div>
            </div>

            {/* Seat map */}
            <div className={styles.seatMapWrapper}>
              <div className={styles.seatMap}>
                {Object.entries(seatRows).map(([row, rowSeats]) => (
                  <div key={row} className={styles.seatRow}>
                    <span className={styles.rowLabel}>{row}</span>

                    {rowSeats.map((seat) => {
                      const seatId = seat.showtimeSeat.showtimeSeatId;
                      const isSelected = selectedSeats.includes(seatId);
                      const isAvailable =
                        seat.showtimeSeat.status === "AVAILABLE";
                      const isVip = seat.seatType === "VIP";
                      const isCouple = seat.seatType === "COUPLE";

                      let seatClass = styles.seatAvailable;

                      if (!isAvailable) {
                        seatClass = styles.seatUnavailable;
                      } else if (isSelected) {
                        seatClass = styles.seatSelected;
                      } else if (isVip) {
                        seatClass = styles.seatVip;
                      } else if (isCouple) {
                        seatClass = styles.seatCouple;
                      }

                      return (
                        <button
                          key={seatId}
                          type="button"
                          disabled={!isAvailable || booking || !!qrUrl}
                          onClick={() => toggleSeat(seat)}
                          title={`${seat.seatRow}${seat.seatNumber} - ${seat.seatType} - ${formatCurrency(seat.showtimeSeat.price)}`}
                          className={`${styles.seat} ${seatClass} ${
                            isCouple ? styles.seatDouble : ""
                          }`}
                        >
                          {isSelected ? (
                            <CheckCircle2 size={14} />
                          ) : (
                            seat.seatNumber
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {seats.length === 0 && (
              <div className={styles.emptySeats}>
                <Armchair size={32} />
                <p>Phòng chiếu chưa có dữ liệu ghế.</p>
              </div>
            )}

            {/* Selected seats */}
            <div className={styles.selectedSeats}>
              <div className={styles.selectedHeader}>
                <div>
                  <h3>Ghế đã chọn</h3>
                  <p>
                    {selectedSeatDetails.length > 0
                      ? `${selectedSeatDetails.length} ghế được chọn`
                      : "Bạn chưa chọn ghế nào"}
                  </p>
                </div>

                <span className={styles.selectedCount}>
                  {selectedSeatDetails.length}
                </span>
              </div>

              {selectedSeatDetails.length > 0 && (
                <div className={styles.selectedSeatList}>
                  {selectedSeatDetails.map((seat) => (
                    <span
                      key={seat.showtimeSeat.showtimeSeatId}
                      className={styles.selectedSeatChip}
                    >
                      <Armchair size={14} />
                      {seat.seatRow}
                      {seat.seatNumber}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Payment sidebar */}
          <aside className={styles.paymentSidebar}>
            <div className={styles.paymentCard}>
              <div className={styles.paymentHeader}>
                <div className={styles.paymentIcon}>
                  <Ticket size={20} />
                </div>

                <div>
                  <span className={styles.sectionEyebrow}>BOOKING SUMMARY</span>
                  <h2>Thông tin đặt vé</h2>
                </div>
              </div>

              {/* Summary */}
              <div className={styles.summaryList}>
                <div className={styles.summaryRow}>
                  <span>Phim</span>
                  <strong>{movie.title}</strong>
                </div>

                <div className={styles.summaryRow}>
                  <span>Ngày chiếu</span>
                  <strong>{formatDate(showtime.startTime)}</strong>
                </div>

                <div className={styles.summaryRow}>
                  <span>Giờ chiếu</span>
                  <strong>{formatTime(showtime.startTime)}</strong>
                </div>

                <div className={styles.summaryRow}>
                  <span>Phòng chiếu</span>
                  <strong>{showtime.roomName ?? showtime.roomId}</strong>
                </div>

                <div className={styles.summaryRow}>
                  <span>Số ghế</span>
                  <strong>{selectedSeats.length} ghế</strong>
                </div>
              </div>

              {/* Seat list */}
              <div className={styles.summarySeats}>
                <span className={styles.summaryLabel}>VỊ TRÍ GHẾ</span>

                {selectedSeatDetails.length > 0 ? (
                  <div className={styles.summarySeatChips}>
                    {selectedSeatDetails.map((seat) => (
                      <span key={seat.showtimeSeat.showtimeSeatId}>
                        {seat.seatRow}
                        {seat.seatNumber}
                        <span>{formatCurrency(seat.showtimeSeat.price)}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p>Chưa có ghế nào được chọn</p>
                )}
              </div>

              {/* Price */}
              <div className={styles.priceBreakdown}>
                <div className={styles.priceRow}>
                  <span>Giá vé</span>
                  <strong>{formatCurrency(totalAmount)}</strong>
                </div>

                <div className={styles.priceRow}>
                  <span>Phí dịch vụ</span>
                  <strong className={styles.freeText}>Miễn phí</strong>
                </div>
              </div>

              <div className={styles.totalPrice}>
                <div>
                  <span>TỔNG THANH TOÁN</span>
                  <small>{selectedSeats.length} vé</small>
                </div>

                <strong>{formatCurrency(totalAmount)}</strong>
              </div>

              {/* Payment method */}
              <div className={styles.paymentMethod}>
                <label htmlFor="paymentMethod">Phương thức thanh toán</label>

                <div className={styles.selectWrapper}>
                  <CreditCard size={17} />

                  <select
                    id="paymentMethod"
                    value={paymentMethod}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    disabled={booking || !!qrUrl}
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method.value} value={method.value}>
                        {method.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className={styles.errorMessage}>
                  <span>!</span>
                  {error}
                </div>
              )}

              {/* Success */}
              {success && (
                <div className={styles.successMessage}>
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              {/* Book button */}
              <button
                type="button"
                onClick={handleBooking}
                disabled={
                  booking ||
                  selectedSeats.length === 0 ||
                  seats.length === 0 ||
                  !!qrUrl
                }
                className={styles.bookButton}
              >
                {booking ? (
                  <>
                    <LoaderCircle size={20} className={styles.spin} />
                    Đang xử lý đặt vé...
                  </>
                ) : qrUrl ? (
                  <>
                    <CheckCircle2 size={20} />
                    Đã tạo đơn hàng
                  </>
                ) : (
                  <>
                    <Ticket size={20} />
                    Xác nhận đặt vé
                  </>
                )}
              </button>

              <div className={styles.securityNote}>
                <ShieldCheck size={16} />
                <span>Thông tin đặt vé được bảo mật</span>
              </div>

              <p className={styles.holdNotice}>
                <Clock3 size={14} />
                Ghế được giữ trong <strong>10 phút</strong> sau khi tạo đơn.
              </p>

              {/* VietQR */}
              {createdOrderId && paymentMethod === "CASH" && (
                <section className={styles.qrPayment}>
                  <div className={styles.qrHeader}>
                    <CheckCircle2 size={20} />
                    <div>
                      <h3>Đơn hàng đã được tạo</h3>
                      <p>Thanh toán tiền mặt tại quầy</p>
                    </div>
                  </div>

                  <div className={styles.qrOrderInfo}>
                    <span>Mã đơn hàng</span>
                    <strong>#{createdOrderId}</strong>
                  </div>

                  <div className={styles.qrOrderInfo}>
                    <span>Số ghế</span>
                    <strong>{heldSeatLabels.length} ghế</strong>
                  </div>

                  <div className={styles.qrOrderInfo}>
                    <span>Tổng thanh toán</span>
                    <strong className={styles.qrAmount}>
                      {formatCurrency(paymentAmount)}
                    </strong>
                  </div>

                  <div className={styles.bankInfo}>
                    <div>
                      <span>Mã đơn hàng</span>
                      <strong>#{createdOrderId}</strong>
                    </div>

                    <div>
                      <span>Phương thức</span>
                      <strong>Thanh toán tiền mặt tại quầy</strong>
                    </div>
                  </div>
                </section>
              )}

              {qrUrl && createdOrderId && paymentMethod !== "CASH" && (
                <section className={styles.qrPayment}>
                  <div className={styles.qrHeader}>
                    <CheckCircle2 size={20} />
                    <div>
                      <h3>Đơn hàng đã được tạo</h3>
                      <p>Vui lòng thanh toán để hoàn tất</p>
                    </div>
                  </div>

                  <div className={styles.qrOrderInfo}>
                    <span>Mã đơn hàng</span>
                    <strong>#{createdOrderId}</strong>
                  </div>

                  <div className={styles.qrOrderInfo}>
                    <span>Số ghế</span>
                    <strong>{heldSeatLabels.length} ghế</strong>
                  </div>

                  <div className={styles.qrOrderInfo}>
                    <span>Tổng thanh toán</span>
                    <strong className={styles.qrAmount}>
                      {formatCurrency(paymentAmount)}
                    </strong>
                  </div>

                  <div className={styles.qrImageWrapper}>
                    <img
                      src={qrUrl}
                      alt="QR thanh toán CINEMAX qua MB Bank"
                      width={280}
                      height={280}
                    />
                  </div>

                  <div className={styles.bankInfo}>
                    <h4>Thông tin chuyển khoản</h4>

                    <div>
                      <span>Ngân hàng</span>
                      <strong>MB Bank</strong>
                    </div>

                    <div>
                      <span>Số tài khoản</span>
                      <strong>{BANK_ACCOUNT}</strong>
                    </div>

                    <div>
                      <span>Chủ tài khoản</span>
                      <strong>{BANK_ACCOUNT_NAME}</strong>
                    </div>

                    <div>
                      <span>Nội dung</span>
                      <strong className={styles.transferContent}>
                        CINEMAXORDER{createdOrderId}
                      </strong>
                    </div>
                  </div>
                </section>
              )}
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className={styles.bookingFooter}>
          <div className={styles.footerBrand}>
            <Film size={17} />
            <span>CINEMAX</span>
          </div>

          <p>Enjoy your movie. Enjoy your moment.</p>

          <span className={styles.footerCopyright}>
            © {new Date().getFullYear()} CINEMAX
          </span>
        </footer>
      </div>
    </main>
  );
}
