"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileUp, FileDown, RefreshCw, Film, Armchair } from "lucide-react";
import { getCurrentRole, type AppRole } from "@/lib/auth/role";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5051";

type ImportKind = "movies" | "seats";

export default function ImportExportPage() {
  const router = useRouter();
  const [role, setRole] = useState<AppRole>("UNKNOWN");
  const [ready, setReady] = useState(false);
  const [files, setFiles] = useState<Record<ImportKind, File | null>>({ movies: null, seats: null });
  const [busy, setBusy] = useState<ImportKind | "export" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const current = getCurrentRole();
    setRole(current);
    setReady(true);
    if (current !== "ADMIN" || !localStorage.getItem("cinema_token")) router.replace("/login");
  }, [router]);

  function downloadTemplate(kind: ImportKind) {
    const content = kind === "movies"
      ? "Title,DurationMin,AgeRating,ReleaseDate,PosterUrl,BannerUrl,Description\r\nTen phim mau,120,T13,2026-12-15,,,Mo ta phim\r\n"
      : "RoomId,SeatRow,SeatNumber,SeatType\r\n1,A,1,STANDARD\r\n1,A,2,VIP\r\n";
    const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = kind === "movies" ? "cinemax-movies-template.csv" : "cinemax-seats-template.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importCsv(kind: ImportKind) {
    const file = files[kind];
    if (!file) { setError("Vui lòng chọn file CSV trước khi nhập."); setMessage(""); return; }
    if (!file.name.toLowerCase().endsWith(".csv")) { setError("Chỉ chấp nhận file có định dạng .csv."); setMessage(""); return; }
    setBusy(kind); setError(""); setMessage("");
    try {
      const form = new FormData();
      form.append("file", file);
      const token = localStorage.getItem("cinema_token");
      const response = await fetch(`${API_URL}/api/ImportExport/${kind}`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      });
      const raw = await response.text();
      let data: { message?: string; imported?: number; errors?: string[] } = {};
      try { data = raw ? JSON.parse(raw) : {}; } catch { data = { message: raw }; }
      if (!response.ok) throw new Error([data.message || "Nhập CSV thất bại.", ...(data.errors || [])].join("\n"));
      setMessage(data.message || `Đã nhập ${data.imported ?? 0} dòng dữ liệu.`);
      setFiles((current) => ({ ...current, [kind]: null }));
      const input = document.getElementById(`${kind}-csv`) as HTMLInputElement | null;
      if (input) input.value = "";
    } catch (e) { setError(e instanceof Error ? e.message : "Không thể nhập dữ liệu."); }
    finally { setBusy(null); }
  }

  async function exportDashboard() {
    setBusy("export"); setError(""); setMessage("");
    try {
      const token = localStorage.getItem("cinema_token");
      const response = await fetch(`${API_URL}/api/ImportExport/dashboard.csv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}, cache: "no-store",
      });
      if (!response.ok) throw new Error(await response.text() || "Xuất báo cáo thất bại.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `cinemax-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage("Đã xuất báo cáo Dashboard CSV.");
    } catch (e) { setError(e instanceof Error ? e.message : "Không thể xuất báo cáo."); }
    finally { setBusy(null); }
  }

  if (!ready || role !== "ADMIN") return null;

  return (
    <div className="admin-data-page">
      <header className="admin-data-header">
        <div><span className="admin-data-eyebrow">CINEMAX / DATA MANAGEMENT</span><h1>Nhập & xuất dữ liệu</h1><p>Nhập dữ liệu phim, ghế từ CSV và xuất báo cáo tổng quan Dashboard.</p></div>
        <button className="admin-data-refresh" onClick={() => { setMessage(""); setError(""); }}><RefreshCw size={16}/> Làm mới thông báo</button>
      </header>

      {message && <div className="admin-data-alert success">{message}</div>}
      {error && <div className="admin-data-alert error"><strong>Không thể thực hiện:</strong><pre>{error}</pre></div>}

      <section className="admin-data-section">
        <div className="admin-data-section-title"><div><h2><FileUp size={20}/> Nhập dữ liệu CSV</h2><p>Chọn file theo mẫu. Hệ thống kiểm tra dữ liệu trước khi ghi vào SQL Server.</p></div></div>
        <div className="admin-data-grid">
          <article className="admin-data-card">
            <div className="admin-data-card-icon"><Film size={22}/></div><h3>Nhập phim</h3>
            <p>Các cột: Title, DurationMin, AgeRating, ReleaseDate, PosterUrl, BannerUrl, Description.</p>
            <button className="admin-data-template" onClick={() => downloadTemplate("movies")}><Download size={16}/> Tải mẫu CSV phim</button>
            <label htmlFor="movies-csv">Chọn file CSV</label>
            <input id="movies-csv" type="file" accept=".csv,text/csv" onChange={(e) => setFiles((v) => ({ ...v, movies: e.target.files?.[0] ?? null }))}/>
            <small>{files.movies?.name || "Chưa chọn file"}</small>
            <button className="admin-data-submit" disabled={busy !== null || !files.movies} onClick={() => importCsv("movies")}>{busy === "movies" ? "Đang nhập..." : "Nhập danh sách phim"}</button>
          </article>
          <article className="admin-data-card">
            <div className="admin-data-card-icon"><Armchair size={22}/></div><h3>Nhập ghế</h3>
            <p>Các cột: RoomId, SeatRow, SeatNumber, SeatType. RoomId phải tồn tại trong hệ thống.</p>
            <button className="admin-data-template" onClick={() => downloadTemplate("seats")}><Download size={16}/> Tải mẫu CSV ghế</button>
            <label htmlFor="seats-csv">Chọn file CSV</label>
            <input id="seats-csv" type="file" accept=".csv,text/csv" onChange={(e) => setFiles((v) => ({ ...v, seats: e.target.files?.[0] ?? null }))}/>
            <small>{files.seats?.name || "Chưa chọn file"}</small>
            <button className="admin-data-submit" disabled={busy !== null || !files.seats} onClick={() => importCsv("seats")}>{busy === "seats" ? "Đang nhập..." : "Nhập danh sách ghế"}</button>
          </article>
        </div>
        <p className="admin-data-note">Lưu ý: nếu file có dòng sai, phòng không tồn tại hoặc ghế trùng vị trí, hệ thống sẽ báo lỗi và không nhập một phần dữ liệu.</p>
      </section>

      <section className="admin-data-section">
        <div className="admin-data-section-title"><div><h2><FileDown size={20}/> Xuất báo cáo Dashboard</h2><p>Chỉ xuất báo cáo Dashboard, không xuất danh sách phim hoặc ghế.</p></div></div>
        <div className="admin-data-export-card"><div><h3>Báo cáo hoạt động CINEMAX</h3><p>Bao gồm tổng số phim, rạp, phòng, đơn hàng, vé, thanh toán thành công, tổng doanh thu, doanh thu 7 ngày và 5 đơn hàng mới nhất.</p></div><button onClick={exportDashboard} disabled={busy !== null}><Download size={17}/>{busy === "export" ? "Đang xuất..." : "Xuất Dashboard CSV"}</button></div>
      </section>
    </div>
  );
}
