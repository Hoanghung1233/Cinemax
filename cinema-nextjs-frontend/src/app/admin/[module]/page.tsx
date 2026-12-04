"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { ArrowLeft, Plus, RefreshCw, ShieldAlert } from "lucide-react";
import { getCurrentRole, type AppRole } from "@/lib/auth/role";
import { adminRequest, asList } from "@/lib/admin/clientRequest";
import AdminModuleActions from "@/components/admin/AdminModuleActions";
import AdminModuleTable from "@/components/admin/AdminModuleTable";
import AdminModuleForm from "@/components/admin/AdminModuleForm";
import { configs, Row } from "@/lib/admin/moduleConfig";

function show(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function getSeatName(row: Row): string {
  const seatRow = row.seatRow;
  const seatNumber = row.seatNumber;

  if (
    seatRow === null ||
    seatRow === undefined ||
    seatNumber === null ||
    seatNumber === undefined
  ) {
    return `Ghế #${show(row.seatId)}`;
  }

  return `${show(seatRow)}${show(seatNumber)}`;
}

function getIdField(row: Row, moduleKey?: string): string | undefined {
  const preferredIds: Record<string, string> = {
    movies: "movieId",
    theaters: "theaterId",
    rooms: "roomId",
    seats: "seatId",
    showtimes: "showtimeId",
    "showtime-seats": "showtimeSeatId",
    orders: "orderId",
    payments: "paymentId",
    tickets: "ticketId",
    vouchers: "voucherId",
    members: "memberId",
  };

  const preferred = moduleKey ? preferredIds[moduleKey] : undefined;

  if (
    preferred &&
    Object.keys(row).some(
      (key) => key.toLowerCase() === preferred.toLowerCase(),
    )
  ) {
    return Object.keys(row).find(
      (key) => key.toLowerCase() === preferred.toLowerCase(),
    );
  }

  return Object.keys(row).find(
    (key) => key.toLowerCase().endsWith("id") && key.toLowerCase() !== "userid",
  );
}

function calculateEndTime(startTime: string, durationMin: number): string {
  if (!startTime || !Number.isFinite(durationMin) || durationMin <= 0) {
    return "";
  }

  const start = new Date(startTime);

  if (Number.isNaN(start.getTime())) {
    return "";
  }

  start.setMinutes(start.getMinutes() + durationMin);

  const year = start.getFullYear();
  const month = String(start.getMonth() + 1).padStart(2, "0");
  const day = String(start.getDate()).padStart(2, "0");
  const hour = String(start.getHours()).padStart(2, "0");
  const minute = String(start.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hour}:${minute}`;
}

function formatDateForInput(value: unknown): string {
  if (!value) return "";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDateTime(value: unknown): string {
  if (!value) return "—";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminModulePage() {
  const params = useParams<{ module: string }>();
  const router = useRouter();

  const key = params.module;
  const config = configs[key];

  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, File | null>
  >({});

  const [role, setRole] = useState<AppRole>("UNKNOWN");
  const [allowed, setAllowed] = useState(false);

  const [rows, setRows] = useState<Row[]>([]);
  const [roomOptions, setRoomOptions] = useState<Row[]>([]);
  const [movieOptions, setMovieOptions] = useState<Row[]>([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const [qr, setQr] = useState("");
  const [orderId, setOrderId] = useState("");
  const [detail, setDetail] = useState<unknown>(null);

  const load = useCallback(async () => {
    if (!config) return;

    setLoading(true);
    setError("");

    try {
      const data = await adminRequest(config.endpoint);
      const result = asList<Row>(data);

      const idKey = result.length > 0 ? getIdField(result[0], key) : undefined;

      if (idKey) {
        result.sort((a, b) => Number(b[idKey] ?? 0) - Number(a[idKey] ?? 0));
      }

      setRows(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải được dữ liệu.");
    } finally {
      setLoading(false);
    }
  }, [config]);

  // Kiểm tra quyền và tải dữ liệu chính
  useEffect(() => {
    const current = getCurrentRole();

    setRole(current);

    if (!localStorage.getItem("cinema_token")) {
      router.replace("/login");
      return;
    }

    if (config && config.roles.includes(current)) {
      setAllowed(true);
      void load();
    } else {
      setAllowed(false);
      setLoading(false);
    }
  }, [config, load, router]);

  // Tải danh sách phòng và phim
  useEffect(() => {
    if (key !== "seats" && key !== "showtimes") return;

    async function loadOptions() {
      try {
        const roomsData = await adminRequest("/Room");
        setRoomOptions(asList<Row>(roomsData));

        if (key === "showtimes") {
          const moviesData = await adminRequest("/Movie");
          setMovieOptions(asList<Row>(moviesData));
        }
      } catch (e) {
        console.error("Không tải được dữ liệu phòng hoặc phim:", e);
      }
    }

    void loadOptions();
  }, [key]);

  const selectedMovie = useMemo(
    () =>
      movieOptions.find(
        (movie) => String(movie.movieId) === String(form.movieId),
      ),
    [movieOptions, form.movieId],
  );

  const calculatedEndTime = useMemo(() => {
    if (!selectedMovie || !form.startTime) return "";

    return calculateEndTime(
      form.startTime,
      Number(selectedMovie.durationMin ?? 0),
    );
  }, [selectedMovie, form.startTime]);

  const minShowtimeDate = useMemo(() => {
    if (!selectedMovie?.releaseDate) return "";

    return formatDateForInput(selectedMovie.releaseDate);
  }, [selectedMovie]);

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return rows;

    return rows.filter((row) =>
      Object.values(row).some((value) => show(value).toLowerCase().includes(q)),
    );
  }, [rows, search]);

  function getDisplayValue(row: Row, columnKey: string): string {
    if (key === "showtime-seats" && columnKey === "seatId") {
      return getSeatName(row);
    }

    if (key === "showtimes") {
      if (columnKey === "movieId") {
        const movie = movieOptions.find(
          (item) => String(item.movieId) === String(row.movieId),
        );

        return movie ? show(movie.title) : `Phim #${show(row.movieId)}`;
      }

      if (columnKey === "roomId") {
        const room = roomOptions.find(
          (item) => String(item.roomId) === String(row.roomId),
        );

        return room ? show(room.roomName) : `Phòng #${show(row.roomId)}`;
      }

      if (columnKey === "startTime" || columnKey === "endTime") {
        return formatDateTime(row[columnKey]);
      }
    }

    return show(row[columnKey]);
  }

  function startCreate() {
    setEditing(null);
    setForm({});
    setSelectedFiles({});
    setError("");
    setMessage("");
    setFormOpen(true);
  }

  function startEdit(row: Row) {
    setEditing(row);

    const next: Record<string, string> = {};

    config?.fields?.forEach((field) => {
      const value = row[field.key];

      if (field.type === "datetime-local" && value) {
        const date = new Date(String(value));

        if (!Number.isNaN(date.getTime())) {
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const day = String(date.getDate()).padStart(2, "0");
          const hour = String(date.getHours()).padStart(2, "0");
          const minute = String(date.getMinutes()).padStart(2, "0");

          next[field.key] = `${year}-${month}-${day}T${hour}:${minute}`;
        } else {
          next[field.key] = String(value);
        }
      } else {
        next[field.key] = value == null ? "" : String(value);
      }
    });

    setForm(next);
    setSelectedFiles({});
    setError("");
    setMessage("");
    setFormOpen(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!config?.fields) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const payload: Row = {};

      for (const field of config.fields) {
        const selectedFile = selectedFiles[field.key];

        // Upload Poster và Banner
        if (field.type === "file") {
          if (selectedFile) {
            const formData = new FormData();

            formData.append("file", selectedFile);
            formData.append(
              "folder",
              field.key === "posterUrl" ? "posters" : "banners",
            );

            const API_URL =
              process.env.NEXT_PUBLIC_API_URL || "http://localhost:5051";

            const response = await fetch(`${API_URL}/api/Movie/UploadImage`, {
              method: "POST",
              body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.message || "Upload ảnh thất bại.");
            }

            payload[field.key] = result.url;
          } else {
            payload[field.key] = form[field.key] || null;
          }

          continue;
        }

        const value = form[field.key]?.trim() ?? "";

        if (field.key === "releaseDate") {
          payload[field.key] = value === "" ? null : value;
          continue;
        }

        if (value === "") {
          payload[field.key] = null;
        } else if (
          field.type === "number" ||
          field.key === "movieId" ||
          field.key === "roomId"
        ) {
          const numberValue = Number(value);

          if (!Number.isFinite(numberValue)) {
            throw new Error(`${field.label} không hợp lệ.`);
          }

          payload[field.key] = numberValue;
        } else {
          payload[field.key] = value;
        }
      }

      // Tự động tính endTime cho suất chiếu
      if (key === "showtimes") {
        const movie = movieOptions.find(
          (item) => String(item.movieId) === String(form.movieId),
        );

        if (!movie) {
          throw new Error("Vui lòng chọn phim.");
        }

        const duration = Number(movie.durationMin ?? 0);

        if (duration <= 0) {
          throw new Error("Phim chưa có thời lượng hợp lệ.");
        }

        if (!form.startTime) {
          throw new Error("Vui lòng nhập thời gian bắt đầu.");
        }

        const releaseDate = formatDateForInput(movie.releaseDate);
        const showtimeDate = form.startTime.slice(0, 10);

        if (releaseDate && showtimeDate < releaseDate) {
          throw new Error(
            `Ngày chiếu phải từ ngày khởi chiếu ${releaseDate} trở đi.`,
          );
        }

        const endTime = calculateEndTime(form.startTime, duration);

        if (!endTime) {
          throw new Error("Không thể tính thời gian kết thúc.");
        }

        payload.endTime = endTime;
      }

      // Giữ ID khi cập nhật
      if (editing) {
        const idKey = getIdField(editing, key);

        if (idKey) {
          payload[idKey] = editing[idKey];
        }
      }

      await adminRequest(config.endpoint, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setMessage(editing ? "Cập nhật thành công." : "Thêm mới thành công.");

      setFormOpen(false);
      setSelectedFiles({});
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể lưu dữ liệu.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!config) return;
    const idKey = getIdField(row, key);
    const id = idKey ? row[idKey] : null;
    if (id == null) {
      setError("Không tìm thấy ID của bản ghi cần xóa.");
      return;
    }
    if (!window.confirm("Bạn có chắc muốn xóa dữ liệu này?")) {
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await adminRequest(
        `${config.endpoint}/${encodeURIComponent(String(id))}`,
        { method: "DELETE" },
      );
      setMessage("Đã xóa dữ liệu.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xóa thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function queryDetail(path: string) {
    setBusy(true);
    setError("");
    setDetail(null);

    try {
      setDetail(await adminRequest(path));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tra cứu thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function checkIn() {
    const qrCode = qr.trim();

    if (!qrCode) {
      setError("Vui lòng nhập mã QR.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");
    setDetail(null);

    try {
      const result = await adminRequest(
        `/Ticket/CheckIn?qrCode=${encodeURIComponent(qrCode)}`,
        {
          method: "PUT",
        },
      );

      setMessage(
        typeof result === "string" ? result : "Check-in vé thành công.",
      );

      setDetail(result);
      setQr("");

      await load();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Vé không hợp lệ hoặc đã được sử dụng.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function confirmPayment(row: Row) {
    const paymentId = row.paymentId;

    if (paymentId == null) {
      setError("Không tìm thấy PaymentId.");
      return;
    }

    const status = String(row.status ?? "").toUpperCase();

    if (status === "PAID") {
      setError("Đơn hàng đã được thanh toán.");
      return;
    }

    if (status === "CANCELLED") {
      setError("Không thể thanh toán đơn hàng đã hủy.");
      return;
    }

    if (!window.confirm("Bạn có chắc muốn xác nhận thanh toán đơn hàng này?")) {
      return;
    }

    // Tạo mã giao dịch giả lập để demo
    const transactionId = `DEMO_${String(row.orderId ?? paymentId)}`;

    setBusy(true);
    setError("");
    setMessage("");
    setDetail(null);

    try {
      const query = new URLSearchParams({
        transactionId,
      });

      const result = await adminRequest(
        `/Payment/Confirm/${encodeURIComponent(String(paymentId))}?${query.toString()}`,
        {
          method: "PUT",
        },
      );

      const response = result as {
        success?: boolean;
        message?: string;
        paymentId?: number;
        orderId?: number;
        tickets?: Row[];
      };

      if (response.success !== true) {
        throw new Error(
          response.message || "Backend chưa xác nhận thanh toán.",
        );
      }

      setDetail(response);

      const ticketCount = response.tickets?.length ?? 0;

      setMessage(
        `Xác nhận thanh toán thành công. Mã giao dịch: ${transactionId}. Đã tạo ${ticketCount} vé.`,
      );

      await load();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Xác nhận thanh toán thất bại.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function cancelOrder(id: unknown) {
    if (id == null || String(id).trim() === "") {
      setError("Không tìm thấy OrderId.");
      return;
    }

    if (!window.confirm("Bạn có chắc muốn hủy đơn hàng này?")) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");
    setDetail(null);

    try {
      await adminRequest(`/Order/Cancel/${encodeURIComponent(String(id))}`, {
        method: "PUT",
      });

      setMessage("Đã hủy đơn hàng.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hủy đơn thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function releaseExpired() {
    if (!window.confirm("Giải phóng tất cả ghế đã hết thời gian giữ?")) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await adminRequest("/ShowtimeSeat/ReleaseExpired", {
        method: "PUT",
      });

      setMessage("Đã giải phóng ghế hết hạn.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể giải phóng ghế.");
    } finally {
      setBusy(false);
    }
  }

  if (!config) {
    return (
      <section className="container-shell py-5">
        <p>Chức năng không tồn tại.</p>
      </section>
    );
  }

  if (!allowed) {
    return (
      <section className="container-shell py-5">
        <div className="panel">
          <ShieldAlert className="text-danger mb-3" />
          <h1 className="h4">Không có quyền truy cập</h1>
          <Link href="/admin" className="text-danger">
            Quay lại quản lý
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container-shell py-5">
      <Link
        href="/admin"
        className="text-danger small d-inline-flex align-items-center gap-2 mb-3"
      >
        <ArrowLeft size={15} />
        Quay lại quản lý
      </Link>

      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
        <div>
          <p className="section-kicker mb-1">CINEMAX / {key.toUpperCase()}</p>
          <h1 className="section-title">{config.title}</h1>
          <p className="text-secondary mt-2">{config.description}</p>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn-outline-cinema"
            onClick={() => void load()}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Làm mới
          </button>

          {config.fields && config.create !== false && (
            <button className="btn-primary-cinema" onClick={startCreate}>
              <Plus size={15} />
              Thêm mới
            </button>
          )}
        </div>
      </div>

      <AdminModuleActions
        moduleKey={key}
        role={role}
        qr={qr}
        setQr={setQr}
        orderId={orderId}
        setOrderId={setOrderId}
        busy={busy}
        onCheckIn={() => void checkIn()}
        onQueryDetail={(path) => void queryDetail(path)}
        onReleaseExpired={() => void releaseExpired()}
      />

      {message && (
        <div className="alert alert-success mt-3 py-2">{message}</div>
      )}

      {error && <div className="alert alert-danger mt-3 py-2">{error}</div>}

      {detail !== null && (
        <div className="panel mt-3">
          <div className="d-flex justify-content-between mb-2">
            <strong>Kết quả tra cứu</strong>
            <button className="icon-button" onClick={() => setDetail(null)}>
              ×
            </button>
          </div>

          <pre className="admin-json-result">
            {JSON.stringify(detail, null, 2)}
          </pre>
        </div>
      )}

      <AdminModuleTable
        moduleKey={key}
        columns={config.columns}
        rows={rows}
        visibleRows={visibleRows}
        loading={loading}
        busy={busy}
        search={search}
        setSearch={setSearch}
        canEdit={config.edit !== false && !!config.fields}
        canRemove={config.remove !== false}
        onEdit={startEdit}
        onRemove={(row) => void remove(row)}
        onCancelOrder={(id) => void cancelOrder(id)}
        onConfirmPayment={(row) => void confirmPayment(row)}
        getDisplayValue={getDisplayValue}
        getIdField={(row) => getIdField(row, key)}
      />

      {formOpen && config.fields && (
        <AdminModuleForm
          moduleKey={key}
          fields={config.fields}
          form={form}
          setForm={setForm}
          selectedFiles={selectedFiles}
          setSelectedFiles={setSelectedFiles}
          editing={editing}
          roomOptions={roomOptions}
          movieOptions={movieOptions}
          selectedMovie={selectedMovie}
          calculatedEndTime={calculatedEndTime}
          minShowtimeDate={minShowtimeDate}
          busy={busy}
          onSubmit={save}
          onClose={() => setFormOpen(false)}
        />
      )}
    </section>
  );
}
