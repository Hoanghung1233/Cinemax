"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Clapperboard,
  Film,
  House,
  MapPin,
  Search,
  Ticket,
  UserRound,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Menu,
  X,
  CalendarDays,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { getCurrentRole } from "@/lib/auth/role";
import "./navbar.scss";

function getCurrentUserName(): string {
  try {
    const token = localStorage.getItem("cinema_token");
    if (!token) return "";

    const payload = token.split(".")[1];
    if (!payload) return "";

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decoded = new TextDecoder().decode(
      Uint8Array.from(
        atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")),
        (c) => c.charCodeAt(0),
      ),
    );

    const data = JSON.parse(decoded);

    const fullName =
      data["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"];

    if (fullName) return String(fullName).trim();

    const surname =
      data["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname"] ??
      "";

    const givenName =
      data["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname"] ??
      "";

    return `${surname} ${givenName}`.trim();
  } catch (error) {
    console.error("Không thể lấy thông tin User:", error);
    return "";
  }
}

const navItems = [
  { href: "/", label: "Trang chủ", icon: House },
  { href: "/showtimes", label: "Lịch chiếu", icon: CalendarDays },
  { href: "/theaters", label: "Rạp chiếu", icon: MapPin },
];

const movieStatusLinks = [
  {
    href: "/movies?status=Phim%20%C4%90ang%20Chi%E1%BA%BFu",
    label: "Phim đang chiếu",
    type: "showing",
  },
  {
    href: "/movies?status=Phim%20S%E1%BA%AFp%20Chi%E1%BA%BFu",
    label: "Phim sắp chiếu",
    type: "upcoming",
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [role, setRole] = useState("UNKNOWN");
  const [userName, setUserName] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const [moviesOpen, setMoviesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = role === "ADMIN";

  const updateUser = useCallback(() => {
    const token = localStorage.getItem("cinema_token");

    if (!token) {
      setRole("UNKNOWN");
      setUserName("");
      return;
    }

    setRole(getCurrentRole()?.toUpperCase() ?? "UNKNOWN");
    setUserName(getCurrentUserName());
  }, []);

  useEffect(() => {
    updateUser();

    window.addEventListener("auth-change", updateUser);
    window.addEventListener("storage", updateUser);

    return () => {
      window.removeEventListener("auth-change", updateUser);
      window.removeEventListener("storage", updateUser);
    };
  }, [updateUser, pathname]);

  useEffect(() => {
    setAccountOpen(false);
    setMoviesOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("cinema_token");

    setUserName("");
    setRole("UNKNOWN");
    setAccountOpen(false);
    setMoviesOpen(false);
    setMobileMenuOpen(false);

    window.dispatchEvent(new Event("auth-change"));
    router.push("/");
    router.refresh();
  };

  const toggleMovies = () => {
    setMoviesOpen((current) => !current);
    setAccountOpen(false);
  };

  return (
    <>
      <header className="cinema-navbar">
        <div className="cinema-navbar__container">
          {/* LOGO */}
          <Link href="/" className="cinema-navbar__brand">
            <span className="cinema-navbar__brand-icon">
              <Clapperboard size={23} />
            </span>

            <span className="cinema-navbar__brand-name">
              CINE<span>MAX</span>
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav className="cinema-navbar__links">
            {navItems.slice(0, 1).map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`cinema-navbar__link ${
                    pathname === "/" ? "is-active" : ""
                  }`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* MOVIE DROPDOWN */}
            <div
              className={`cinema-navbar__movie-menu ${
                moviesOpen ? "is-open" : ""
              }`}
            >
              <button
                type="button"
                className={`cinema-navbar__link ${
                  pathname.startsWith("/movies") ? "is-active" : ""
                }`}
                onClick={toggleMovies}
                aria-expanded={moviesOpen}
              >
                <Film size={16} />
                <span>Phim</span>
                <ChevronDown size={14} className={moviesOpen ? "rotate" : ""} />
              </button>

              {moviesOpen && (
                <div className="cinema-navbar__movie-dropdown">
                  {movieStatusLinks.map((item) => (
                    <Link
                      key={item.type}
                      href={item.href}
                      onClick={() => setMoviesOpen(false)}
                    >
                      <span
                        className={`movie-status-dot movie-status-dot--${item.type}`}
                      />
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {navItems.slice(1).map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`cinema-navbar__link ${active ? "is-active" : ""}`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* DESKTOP ACTIONS */}
          <div className="cinema-navbar__actions">
            <Link
              href="/movies"
              className="cinema-navbar__search"
              aria-label="Tìm phim"
              title="Tìm phim"
            >
              <Search size={19} />
            </Link>

            {/* ACCOUNT */}
            {userName ? (
              <div className="cinema-account">
                <button
                  type="button"
                  className={`cinema-account__trigger ${
                    accountOpen ? "is-open" : ""
                  }`}
                  onClick={() => {
                    setAccountOpen(!accountOpen);
                    setMoviesOpen(false);
                  }}
                  aria-expanded={accountOpen}
                >
                  <span className="cinema-account__avatar">
                    <UserRound size={18} />
                  </span>

                  <span className="cinema-account__name">{userName}</span>

                  <ChevronDown size={15} />
                </button>

                {accountOpen && (
                  <>
                    <button
                      type="button"
                      className="cinema-account__backdrop"
                      aria-label="Đóng menu tài khoản"
                      onClick={() => setAccountOpen(false)}
                    />

                    <div className="cinema-account__dropdown">
                      <div className="cinema-account__info">
                        <span className="cinema-account__avatar cinema-account__avatar--large">
                          <UserRound size={21} />
                        </span>

                        <div>
                          <strong>{userName}</strong>
                          <small>
                            {isAdmin ? "Quản trị viên" : "Thành viên CINEMAX"}
                          </small>
                        </div>
                      </div>

                      <div className="cinema-account__divider" />

                      <Link
                        href="/profile"
                        className="cinema-account__item"
                        onClick={() => setAccountOpen(false)}
                      >
                        <UserRound size={17} />
                        Hồ sơ cá nhân
                      </Link>

                      <Link
                        href="/account"
                        className="cinema-account__item"
                        onClick={() => setAccountOpen(false)}
                      >
                        <Ticket size={17} />
                        Vé của tôi
                      </Link>

                      {isAdmin && (
                        <Link
                          href="/admin"
                          className="cinema-account__item cinema-account__item--admin"
                          onClick={() => setAccountOpen(false)}
                        >
                          <ShieldCheck size={17} />
                          Quản trị hệ thống
                        </Link>
                      )}

                      <div className="cinema-account__divider" />

                      <button
                        type="button"
                        className="cinema-account__item cinema-account__item--logout"
                        onClick={handleLogout}
                      >
                        <LogOut size={17} />
                        Đăng xuất
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link href="/login" className="cinema-navbar__login">
                <UserRound size={17} />
                <span>Đăng nhập</span>
              </Link>
            )}
          </div>

          {/* MOBILE ACTIONS */}
          <div className="cinema-navbar__mobile-actions">
            <Link
              href="/movies"
              className="cinema-navbar__mobile-search"
              aria-label="Tìm phim"
            >
              <Search size={20} />
            </Link>

            <button
              type="button"
              className="cinema-navbar__menu-button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Mở menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* MOBILE EXPANDED MENU */}
        {mobileMenuOpen && (
          <div className="cinema-mobile-menu">
            <div className="cinema-mobile-menu__content">
              {userName && (
                <div className="cinema-mobile-menu__user">
                  <UserRound size={20} />
                  <div>
                    <strong>{userName}</strong>
                    <small>
                      {isAdmin ? "Quản trị viên" : "Thành viên CINEMAX"}
                    </small>
                  </div>
                </div>
              )}

              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <House size={17} />
                Trang chủ
              </Link>

              {/* MOBILE MOVIE DROPDOWN */}
              <div className="cinema-mobile-menu__movie">
                <button
                  type="button"
                  onClick={toggleMovies}
                  aria-expanded={moviesOpen}
                >
                  <Film size={17} />
                  Phim
                  <ChevronDown
                    size={16}
                    className={moviesOpen ? "rotate" : ""}
                  />
                </button>

                {moviesOpen && (
                  <div className="cinema-mobile-menu__movie-submenu">
                    {movieStatusLinks.map((item) => (
                      <Link
                        key={item.type}
                        href={item.href}
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setMoviesOpen(false);
                        }}
                      >
                        <span
                          className={`movie-status-dot movie-status-dot--${item.type}`}
                        />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link href="/showtimes" onClick={() => setMobileMenuOpen(false)}>
                <CalendarDays size={17} />
                Lịch chiếu
              </Link>

              <Link href="/theaters" onClick={() => setMobileMenuOpen(false)}>
                <MapPin size={17} />
                Rạp chiếu
              </Link>

              {isAdmin && (
                <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                  <ShieldCheck size={17} />
                  Quản trị hệ thống
                </Link>
              )}

              {userName ? (
                <>
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <UserRound size={17} />
                    Thông tin tài khoản
                  </Link>

                  <button type="button" onClick={handleLogout}>
                    <LogOut size={17} />
                    Đăng xuất
                  </button>
                </>
              ) : (
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <UserRound size={17} />
                  Đăng nhập
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="cinema-bottom-nav" aria-label="Điều hướng chính">
        <Link href="/" className={pathname === "/" ? "is-active" : ""}>
          <House size={20} />
          <span>Trang chủ</span>
        </Link>

        <Link
          href="/movies"
          className={pathname.startsWith("/movies") ? "is-active" : ""}
        >
          <Film size={20} />
          <span>Phim</span>
        </Link>

        <Link
          href="/showtimes"
          className={pathname.startsWith("/showtimes") ? "is-active" : ""}
        >
          <CalendarDays size={20} />
          <span>Lịch chiếu</span>
        </Link>

        <Link
          href="/theaters"
          className={pathname.startsWith("/theaters") ? "is-active" : ""}
        >
          <MapPin size={20} />
          <span>Rạp chiếu</span>
        </Link>

        <Link
          href={userName ? "/account" : "/login"}
          className={
            pathname.startsWith("/account") || pathname === "/login"
              ? "is-active"
              : ""
          }
        >
          <UserRound size={20} />
          <span>Tài khoản</span>
        </Link>
      </nav>
    </>
  );
}
