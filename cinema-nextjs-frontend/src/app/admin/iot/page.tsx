"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lightbulb, Power, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { getCurrentRole, type AppRole } from "@/lib/auth/role";
import { adminRequest } from "@/lib/admin/clientRequest";

type RoomLight = { roomId: number; roomName: string; nodeId?: string | null; lightState: "ON" | "OFF" | "UNKNOWN" };
type RoomResponse = { connected: boolean; rooms: RoomLight[] };

export default function IoTPage() {
  const router = useRouter();
  const [role, setRole] = useState<AppRole>("UNKNOWN");
  const [ready, setReady] = useState(false);
  const [connected, setConnected] = useState(false);
  const [rooms, setRooms] = useState<RoomLight[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyRoom, setBusyRoom] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const data = await adminRequest<RoomResponse>("/IoT/rooms");
      setConnected(data.connected);
      setRooms(data.rooms || []);
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Không tải được trạng thái thiết bị."); }
    finally { if (!quiet) setLoading(false); }
  }, []);

  useEffect(() => {
    const current = getCurrentRole(); setRole(current); setReady(true);
    if (current !== "ADMIN" || !localStorage.getItem("cinema_token")) router.replace("/login");
  }, [router]);

  useEffect(() => {
    if (ready && role === "ADMIN") {
      void load();
      const timer = window.setInterval(() => void load(true), 3000);
      return () => window.clearInterval(timer);
    }
  }, [ready, role, load]);

  async function setLight(roomId: number, state: "ON" | "OFF") {
    setBusyRoom(roomId); setError(""); setMessage("");
    try {
      const result = await adminRequest<{ message?: string }>(`/IoT/rooms/${roomId}/light`, { method: "POST", body: JSON.stringify({ state }) });
      setMessage(result.message || `Đã gửi lệnh ${state} đến phòng ${roomId}.`);
      await load(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Gửi lệnh điều khiển thất bại."); }
    finally { setBusyRoom(null); }
  }

  if (!ready || role !== "ADMIN") return null;

  return (
    <div className="admin-data-page admin-iot-page">
      <header className="admin-data-header"><div><span className="admin-data-eyebrow">CINEMAX / INTERNET OF THINGS</span><h1>Điều khiển đèn phòng chiếu</h1><p>Điều khiển thủ công thiết bị đèn qua ASP.NET Core API và MQTT Broker.</p></div><button className="admin-data-refresh" onClick={() => load()} disabled={loading}><RefreshCw size={16}/> Làm mới</button></header>
      <div className={`admin-iot-broker ${connected ? "online" : "offline"}`}>{connected ? <Wifi size={19}/> : <WifiOff size={19}/>}<div><strong>MQTT Broker: {connected ? "Đã kết nối" : "Chưa kết nối"}</strong><span>{connected ? "API đang nhận trạng thái từ các thiết bị phòng chiếu." : "Kiểm tra Mosquitto và cấu hình Mqtt:Host / Mqtt:Port."}</span></div></div>
      {message && <div className="admin-data-alert success">{message}</div>}
      {error && <div className="admin-data-alert error">{error}</div>}
      <section className="admin-iot-grid">
        {loading && rooms.length === 0 ? <div className="admin-data-empty">Đang tải danh sách phòng...</div> : rooms.length === 0 ? <div className="admin-data-empty">Không tìm thấy phòng chiếu.</div> : rooms.map((room) => {
          const on = room.lightState === "ON";
          return <article className="admin-iot-card" key={room.roomId}>
            <div className="admin-iot-card-top"><div className={`admin-iot-bulb ${on ? "is-on" : ""}`}><Lightbulb size={27}/></div><span className={`admin-iot-state ${on ? "is-on" : room.lightState === "OFF" ? "is-off" : "unknown"}`}>{room.lightState === "UNKNOWN" ? "Chưa có phản hồi" : on ? "Đèn đang bật" : "Đèn đang tắt"}</span></div>
            <h2>{room.roomName}</h2><p>Phòng #{room.roomId}{room.nodeId ? ` · Thiết bị ${room.nodeId}` : ""}</p>
            <div className="admin-iot-actions"><button className="turn-on" disabled={!connected || busyRoom === room.roomId || on} onClick={() => setLight(room.roomId, "ON")}><Power size={16}/>{busyRoom === room.roomId ? "Đang gửi..." : "Bật đèn"}</button><button className="turn-off" disabled={!connected || busyRoom === room.roomId || room.lightState === "OFF"} onClick={() => setLight(room.roomId, "OFF")}><Power size={16}/>{busyRoom === room.roomId ? "Đang gửi..." : "Tắt đèn"}</button></div>
            <small>Trạng thái được cập nhật từ phản hồi MQTT của thiết bị.</small>
          </article>;
        })}
      </section>
      <p className="admin-data-note">Chức năng chỉ gửi lệnh ON/OFF khi quản trị viên thao tác. Không có lịch tự động theo suất chiếu.</p>
    </div>
  );
}
