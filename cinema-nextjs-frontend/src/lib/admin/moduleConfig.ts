import type { AppRole } from "@/lib/auth/role";

export type Row = Record<string, unknown>;

export type Field = {
  key: string;
  label: string;
  type?:
    | "text"
    | "number"
    | "date"
    | "datetime-local"
    | "textarea"
    | "file"
    | "richtext"
    | "select";
  required?: boolean;
  options?: {
    value: string;
    label: string;
  }[];
};

export type Config = {
  title: string;
  endpoint: string;
  roles: AppRole[];
  description: string;
  columns: {
    key: string;
    label: string;
  }[];
  fields?: Field[];
  create?: boolean;
  edit?: boolean;
  remove?: boolean;
};

export const configs: Record<string, Config> = {
  movies: {
    title: "Quản lý phim",
    endpoint: "/Movie",
    roles: ["ADMIN"],
    description: "Quản lý thông tin phim.",
    columns: [
      { key: "movieId", label: "ID" },
      { key: "title", label: "Tên phim" },
      { key: "durationMin", label: "Thời lượng" },
      { key: "ageRating", label: "Độ tuổi" },
      { key: "status", label: "Trạng thái" },
    ],
    fields: [
      { key: "title", label: "Tên phim", required: true },
      { key: "durationMin", label: "Thời lượng", type: "number" },
      { key: "ageRating", label: "Độ tuổi" },
      { key: "releaseDate", label: "Ngày phát hành", type: "date" },
      { key: "posterUrl", label: "Poster phim", type: "file" },
      { key: "bannerUrl", label: "Banner phim", type: "file" },
      { key: "trailerUrl", label: "Trailer URL" },
      { key: "status", label: "Trạng thái" },
      { key: "description", label: "Mô tả", type: "richtext" },
    ],
  },

  theaters: {
    title: "Quản lý rạp",
    endpoint: "/Theater",
    roles: ["ADMIN"],
    description: "Quản lý thông tin rạp chiếu.",
    columns: [
      { key: "theaterId", label: "ID" },
      { key: "theaterName", label: "Tên rạp" },
      { key: "location", label: "Địa chỉ" },
      { key: "phone", label: "Điện thoại" },
    ],
    fields: [
      { key: "theaterName", label: "Tên rạp", required: true },
      { key: "location", label: "Địa chỉ", required: true },
      { key: "phone", label: "Điện thoại" },
    ],
  },

  rooms: {
    title: "Quản lý phòng",
    endpoint: "/Room",
    roles: ["ADMIN"],
    description: "Quản lý phòng chiếu thuộc rạp.",
    columns: [
      { key: "roomId", label: "ID" },
      { key: "theaterId", label: "Mã rạp" },
      { key: "roomName", label: "Tên phòng" },
      { key: "totalSeats", label: "Tổng ghế" },
    ],
    fields: [
      {
        key: "theaterId",
        label: "Mã rạp",
        type: "number",
        required: true,
      },
      { key: "roomName", label: "Tên phòng", required: true },
      { key: "totalSeats", label: "Tổng ghế", type: "number" },
    ],
  },

  seats: {
    title: "Quản lý ghế",
    endpoint: "/Seat",
    roles: ["ADMIN"],
    description: "Quản lý ghế vật lý thuộc phòng.",
    columns: [
      { key: "seatId", label: "ID" },
      { key: "roomName", label: "Tên phòng" },
      { key: "seatRow", label: "Hàng ghế" },
      { key: "seatNumber", label: "Số ghế" },
      { key: "seatType", label: "Loại ghế" },
    ],
    fields: [
      {
        key: "roomId",
        label: "Phòng chiếu",
        type: "select",
        required: true,
      },
      { key: "seatRow", label: "Hàng ghế", required: true },
      {
        key: "seatNumber",
        label: "Số ghế",
        type: "number",
        required: true,
      },
      {
        key: "seatType",
        label: "Loại ghế",
        type: "select",
        required: true,
        options: [
          { value: "NORMAL", label: "Ghế thường" },
          { value: "VIP", label: "Ghế VIP" },
        ],
      },
    ],
  },

  showtimes: {
    title: "Quản lý suất chiếu",
    endpoint: "/Showtime",
    roles: ["ADMIN"],
    description: "Lập và quản lý lịch chiếu phim.",
    columns: [
      { key: "showtimeId", label: "ID" },
      { key: "movieId", label: "Phim" },
      { key: "roomId", label: "Phòng" },
      { key: "startTime", label: "Bắt đầu" },
      { key: "endTime", label: "Kết thúc" },
      { key: "basePrice", label: "Giá vé" },
    ],
    fields: [
      {
        key: "movieId",
        label: "Phim",
        type: "select",
        required: true,
      },
      {
        key: "roomId",
        label: "Phòng chiếu",
        type: "select",
        required: true,
      },
      {
        key: "startTime",
        label: "Thời gian bắt đầu",
        type: "datetime-local",
        required: true,
      },
      {
        key: "endTime",
        label: "Thời gian kết thúc",
        type: "datetime-local",
        required: true,
      },
      {
        key: "basePrice",
        label: "Giá cơ bản",
        type: "number",
        required: true,
      },
    ],
  },

  "showtime-seats": {
    title: "Ghế theo suất chiếu",
    endpoint: "/ShowtimeSeat",
    roles: ["ADMIN", "STAFF"],
    description: "Theo dõi trạng thái ghế của các suất chiếu.",
    columns: [
      { key: "showtimeSeatId", label: "ID" },
      { key: "showtimeId", label: "Suất chiếu" },
      { key: "seatId", label: "Ghế" },
      { key: "price", label: "Giá" },
      { key: "status", label: "Trạng thái" },
      { key: "lockedByOrderId", label: "Đơn giữ" },
      { key: "lockedUntil", label: "Hết hạn" },
    ],
    create: false,
    edit: false,
    remove: false,
  },

  orders: {
    title: "Quản lý đơn hàng",
    endpoint: "/Order",
    roles: ["ADMIN", "STAFF"],
    description: "Tra cứu và xử lý đơn đặt vé.",
    columns: [
      { key: "orderId", label: "ID" },
      { key: "userName", label: "Khách hàng" },
      { key: "totalAmount", label: "Tổng tiền" },
      { key: "paymentMethod", label: "Thanh toán" },
      { key: "createdAt", label: "Ngày tạo" },
    ],
    create: false,
    edit: false,
    remove: false,
  },

  payments: {
    title: "Quản lý thanh toán",
    endpoint: "/Payment",
    roles: ["ADMIN"],
    description: "Theo dõi các giao dịch thanh toán.",
    columns: [
      { key: "paymentId", label: "ID" },
      { key: "orderId", label: "Đơn hàng" },
      { key: "provider", label: "Nhà cung cấp" },
      { key: "providerTransactionId", label: "Mã giao dịch" },
      { key: "amount", label: "Số tiền" },
      { key: "status", label: "Trạng thái" },
      { key: "paidAt", label: "Thanh toán lúc" },
    ],
    create: false,
    edit: false,
    remove: false,
  },

  tickets: {
    title: "Quản lý vé",
    endpoint: "/Ticket",
    roles: ["ADMIN", "STAFF"],
    description: "Tra cứu vé và thực hiện check-in.",
    columns: [
      { key: "ticketId", label: "ID" },
      { key: "orderId", label: "Đơn hàng" },
      { key: "showtimeSeatId", label: "Ghế suất chiếu" },
      { key: "qrCode", label: "Mã QR" },
      { key: "status", label: "Trạng thái" },
      { key: "checkingAt", label: "Check-in lúc" },
    ],
    create: false,
    edit: false,
    remove: false,
  },

  vouchers: {
    title: "Quản lý voucher",
    endpoint: "/Voucher",
    roles: ["ADMIN"],
    description: "Quản lý mã giảm giá.",
    columns: [
      { key: "voucherId", label: "ID" },
      { key: "code", label: "Mã voucher" },
      { key: "discountPercent", label: "% giảm" },
      { key: "discountAmount", label: "Tiền giảm" },
      { key: "minOrderVal", label: "Đơn tối thiểu" },
      { key: "expiredAt", label: "Hết hạn" },
    ],
    fields: [
      { key: "code", label: "Mã voucher", required: true },
      {
        key: "discountPercent",
        label: "Phần trăm giảm",
        type: "number",
      },
      {
        key: "discountAmount",
        label: "Số tiền giảm",
        type: "number",
      },
      {
        key: "minOrderVal",
        label: "Đơn tối thiểu",
        type: "number",
      },
      {
        key: "expiredAt",
        label: "Ngày hết hạn",
        type: "datetime-local",
      },
    ],
  },
};
