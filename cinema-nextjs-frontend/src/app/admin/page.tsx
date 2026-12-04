"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Film,
  MapPin,
  DoorOpen,
  Ticket,
  Wallet,
  CreditCard,
  RefreshCw,
  TrendingUp,
  ShoppingBag,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import { getCurrentRole, type AppRole } from "@/lib/auth/role";
import { DashboardResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5051";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);

const formatNumber = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(value || 0);

const formatDate = (value: string) => {
  if (!value) return "--";

  return new Date(value).toLocaleDateString("vi-VN");
};

const formatDateTime = (value: string) => {
  if (!value) return "--";

  return new Date(value).toLocaleString("vi-VN");
};

const getStatusLabel = (status: string) => {
  const normalized = status?.toUpperCase();

  switch (normalized) {
    case "SUCCESS":
    case "COMPLETED":
    case "PAID":
      return "Thành công";

    case "PENDING":
      return "Đang xử lý";

    case "CANCELLED":
    case "CANCELED":
      return "Đã hủy";

    case "FAILED":
      return "Thất bại";

    default:
      return status || "Không xác định";
  }
};

const getStatusClass = (status: string) => {
  const normalized = status?.toUpperCase();

  if (["SUCCESS", "COMPLETED", "PAID"].includes(normalized)) {
    return "dashboard-status success";
  }

  if (normalized === "PENDING") {
    return "dashboard-status pending";
  }

  return "dashboard-status failed";
};

export default function AdminPage() {
  const router = useRouter();

  const [role, setRole] = useState<AppRole>("UNKNOWN");
  const [ready, setReady] = useState(false);

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const currentRole = getCurrentRole();

    setRole(currentRole);
    setReady(true);

    if (currentRole !== "ADMIN" && currentRole !== "STAFF") {
      router.replace("/login");
    }
  }, [router]);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("cinema_token");

      const response = await fetch(`${API_URL}/api/Dashboard`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
      });

      if (!response.ok) {
        const message = await response.text();

        throw new Error(`Dashboard API lỗi ${response.status}: ${message}`);
      }

      const data: DashboardResponse = await response.json();

      console.log("DASHBOARD API DATA:", data);

      setDashboard(data);
    } catch (err) {
      console.error("Dashboard API error:", err);

      setError(
        err instanceof Error ? err.message : "Không thể tải dữ liệu Dashboard.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ready && (role === "ADMIN" || role === "STAFF")) {
      fetchDashboard();
    }
  }, [ready, role]);

  if (!ready || (role !== "ADMIN" && role !== "STAFF")) {
    return null;
  }

  const overview = dashboard?.overview;

  const statistics = [
    {
      title: "Tổng số phim",
      value: formatNumber(overview?.totalMovies ?? 0),
      icon: Film,
      color: "blue",
    },
    {
      title: "Tổng số rạp",
      value: formatNumber(overview?.totalTheaters ?? 0),
      icon: MapPin,
      color: "purple",
    },
    {
      title: "Phòng chiếu",
      value: formatNumber(overview?.totalRooms ?? 0),
      icon: DoorOpen,
      color: "orange",
    },
    {
      title: "Đơn đặt vé",
      value: formatNumber(overview?.totalOrders ?? 0),
      icon: ShoppingBag,
      color: "green",
    },
    {
      title: "Tổng số vé",
      value: formatNumber(overview?.totalTickets ?? 0),
      icon: Ticket,
      color: "pink",
    },
    {
      title: "Thanh toán thành công",
      value: formatNumber(overview?.successfulPayments ?? 0),
      icon: CreditCard,
      color: "cyan",
    },
  ];

  const revenues = dashboard?.revenues ?? [];

  const maxRevenue = Math.max(
    ...revenues.map((item) => Number(item.revenue) || 0),
    1,
  );

  return (
    <div className="admin-dashboard">
      {/* HEADER */}
      <div className="admin-dashboard-header">
        <div>
          <h1>Tổng quan hệ thống</h1>
          <p>Theo dõi hoạt động và tình hình kinh doanh của CINEMAX.</p>
        </div>

        <button
          type="button"
          className="admin-dashboard-refresh"
          onClick={fetchDashboard}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "dashboard-spin" : ""} />
          Làm mới
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="admin-dashboard-error">
          <AlertCircle size={20} />
          <div>
            <strong>Không thể tải dữ liệu Dashboard</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* REVENUE */}
      <div className="admin-dashboard-revenue-highlight">
        <div className="admin-dashboard-revenue-icon">
          <Wallet size={25} />
        </div>

        <div>
          <span>Tổng doanh thu thanh toán thành công</span>

          <h2>
            {loading
              ? "Đang tải..."
              : formatCurrency(overview?.totalRevenue ?? 0)}
          </h2>
        </div>

        <TrendingUp size={30} className="revenue-trend-icon" />
      </div>

      {/* STATISTICS */}
      <section className="admin-dashboard-section">
        <div className="admin-dashboard-section-heading">
          <div>
            <h2>Thống kê tổng quan</h2>
            <p>Các chỉ số hoạt động của hệ thống</p>
          </div>
        </div>

        <div className="admin-dashboard-stats">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div className="admin-dashboard-stat" key={item.title}>
                <div className={`admin-dashboard-stat-icon ${item.color}`}>
                  <Icon size={23} />
                </div>

                <div className="admin-dashboard-stat-content">
                  <span>{item.title}</span>

                  <strong>{loading ? "..." : item.value}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* REVENUE CHART */}
      <section className="admin-dashboard-section">
        <div className="admin-dashboard-section-heading">
          <div>
            <h2>Doanh thu 7 ngày gần nhất</h2>
            <p>Thống kê doanh thu theo từng ngày</p>
          </div>
        </div>

        <div className="admin-dashboard-panel">
          {loading ? (
            <div className="admin-dashboard-empty">
              Đang tải dữ liệu doanh thu...
            </div>
          ) : error ? (
            <div className="admin-dashboard-empty">
              Chưa thể hiển thị biểu đồ.
            </div>
          ) : (
            <>
              <div className="admin-revenue-chart">
                {revenues.map((item) => {
                  const revenue = Number(item.revenue) || 0;

                  const height =
                    revenue === 0
                      ? 3
                      : Math.max((revenue / maxRevenue) * 100, 5);

                  return (
                    <div
                      className="admin-revenue-column"
                      key={item.revenueDate}
                    >
                      <div className="admin-revenue-tooltip">
                        {formatCurrency(revenue)}
                      </div>

                      <div className="admin-revenue-bar-wrapper">
                        <div
                          className="admin-revenue-bar"
                          style={{ height: `${height}%` }}
                        />
                      </div>

                      <span className="admin-revenue-date">
                        {new Date(item.revenueDate).toLocaleDateString(
                          "vi-VN",
                          {
                            day: "2-digit",
                            month: "2-digit",
                          },
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>

              {revenues.length === 0 && (
                <div className="admin-dashboard-empty">
                  Chưa có dữ liệu doanh thu.
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* RECENT ORDERS */}
      <section className="admin-dashboard-section">
        <div className="admin-dashboard-section-heading">
          <div>
            <h2>Đơn hàng gần đây</h2>
            <p>5 đơn hàng mới nhất trong hệ thống</p>
          </div>
        </div>

        <div className="admin-dashboard-panel admin-dashboard-table-wrapper">
          <table className="admin-dashboard-table">
            <thead>
              <tr>
                <th>Mã đơn hàng</th>
                <th>Ngày đặt</th>
                <th>Phương thức thanh toán</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="dashboard-table-empty">
                    Đang tải đơn hàng...
                  </td>
                </tr>
              ) : dashboard?.recentOrders?.length ? (
                dashboard.recentOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td>
                      <strong>#{order.orderId}</strong>
                    </td>

                    <td>
                      <span className="dashboard-order-date">
                        <CalendarDays size={15} />
                        {formatDateTime(order.createdAt)}
                      </span>
                    </td>

                    <td>{order.paymentMethod || "--"}</td>

                    <td className="dashboard-order-amount">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td>
                      <span className={getStatusClass(order.status)}>
                        {getStatusLabel(order.status)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="dashboard-table-empty">
                    Chưa có đơn hàng nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="admin-dashboard-footer">
        Dữ liệu Dashboard được lấy trực tiếp từ hệ thống CINEMAX.
      </div>
    </div>
  );
}
