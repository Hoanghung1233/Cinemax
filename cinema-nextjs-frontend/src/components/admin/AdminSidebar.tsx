"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Armchair,
  CalendarClock,
  CreditCard,
  DoorOpen,
  Film,
  MapPin,
  ShieldCheck,
  Ticket,
  TicketCheck,
  Wallet,
  LayoutDashboard,
  Users,
  FileSpreadsheet,
  Lightbulb,
} from "lucide-react";

import { getCurrentRole, type AppRole } from "@/lib/auth/role";

const modules = [
  { key: "movies", title: "Quản lý phim", icon: Film, roles: ["ADMIN"] },
  { key: "theaters", title: "Quản lý rạp", icon: MapPin, roles: ["ADMIN"] },
  { key: "rooms", title: "Quản lý phòng", icon: DoorOpen, roles: ["ADMIN"] },
  { key: "seats", title: "Quản lý ghế", icon: Armchair, roles: ["ADMIN"] },
  {
    key: "showtimes",
    title: "Quản lý suất chiếu",
    icon: CalendarClock,
    roles: ["ADMIN"],
  },
  {
    key: "showtime-seats",
    title: "Ghế theo suất chiếu",
    icon: Armchair,
    roles: ["ADMIN", "STAFF"],
  },
  {
    key: "orders",
    title: "Quản lý đơn hàng",
    icon: Ticket,
    roles: ["ADMIN", "STAFF"],
  },
  { key: "payments", title: "Thanh toán", icon: CreditCard, roles: ["ADMIN"] },
  {
    key: "tickets",
    title: "Quản lý vé",
    icon: TicketCheck,
    roles: ["ADMIN", "STAFF"],
  },
  { key: "vouchers", title: "Quản lý voucher", icon: Wallet, roles: ["ADMIN"] },
  { key: "members", title: "Quản lý thành viên", icon: Users, roles: ["ADMIN"] },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [role, setRole] = useState<AppRole>("UNKNOWN");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const current = getCurrentRole();

    setRole(current);
    setReady(true);

    if (current !== "ADMIN" && current !== "STAFF") {
      router.replace("/login");
    }
  }, [router]);

  if (!ready || (role !== "ADMIN" && role !== "STAFF")) {
    return null;
  }

  const visibleModules = modules.filter((item) =>
    (item.roles as string[]).includes(role),
  );

  return (
    <aside className="admin-sidebar">
      <Link href="/admin" className="admin-sidebar-brand">
        <div className="admin-brand-icon">
          <Film size={24} />
        </div>

        <div>
          <h2>CINEMAX</h2>
          <span>Management System</span>
        </div>
      </Link>

      <div className="admin-sidebar-section">
        <p className="admin-sidebar-label">MENU CHÍNH</p>

        <Link
          href="/admin"
          className={`admin-sidebar-link ${
            pathname === "/admin" ? "active" : ""
          }`}
        >
          <LayoutDashboard size={19} />
          <span>Tổng quan</span>
        </Link>

        {role === "ADMIN" && (
          <>
            <Link href="/admin/import-export" className={`admin-sidebar-link ${pathname.startsWith("/admin/import-export") ? "active" : ""}`}>
              <FileSpreadsheet size={19} />
              <span>Nhập / Xuất dữ liệu</span>
            </Link>
            <Link href="/admin/iot" className={`admin-sidebar-link ${pathname.startsWith("/admin/iot") ? "active" : ""}`}>
              <Lightbulb size={19} />
              <span>Điều khiển IoT</span>
            </Link>
          </>
        )}
      </div>

      <div className="admin-sidebar-section">
        <p className="admin-sidebar-label">QUẢN LÝ HỆ THỐNG</p>

        {visibleModules.map(({ key, title, icon: Icon }) => {
          const active =
            pathname === `/admin/${key}` ||
            pathname.startsWith(`/admin/${key}/`);

          return (
            <Link
              key={key}
              href={`/admin/${key}`}
              className={`admin-sidebar-link ${active ? "active" : ""}`}
            >
              <Icon size={19} />
              <span>{title}</span>
            </Link>
          );
        })}
      </div>

      <div className="admin-sidebar-footer">
        <div className="admin-role-icon">
          <ShieldCheck size={19} />
        </div>

        <div>
          <span>Vai trò hiện tại</span>
          <strong>{role}</strong>
        </div>
      </div>
    </aside>
  );
}
