"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clapperboard } from "lucide-react";
import { UserRepository } from "@/repositories/";

export default function LoginPage() {
  const router = useRouter();

  // Các biến lưu thông tin đăng nhập
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Biến thông báo lỗi và trạng thái xử lý
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Hàm đăng nhập
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const result = await UserRepository.login({
        email,
        password,
      });

      if (result.success) {
        // Lưu token đăng nhập
        if (result.token) {
          localStorage.setItem("cinema_token", result.token);
        }
        // if (result.token) {
        //   localStorage.setItem("cinema_token", result.token);

        //   const payload = JSON.parse(
        //     atob(
        //       result.token
        //         .split(".")[1]
        //         .replace(/-/g, "+")
        //         .replace(/_/g, "/")
        //         .padEnd(
        //           result.token.split(".")[1].length +
        //             ((4 - (result.token.split(".")[1].length % 4)) % 4),
        //           "=",
        //         ),
        //     ),
        //   );

        //   console.log("JWT Payload:", payload);
        // }

        alert("Login Success");
        router.push("/account");
      } else {
        setError(result.message || "Login Failed");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="container-shell d-flex align-items-center justify-content-center py-5"
      style={{ minHeight: 650 }}
    >
      <form onSubmit={login} className="panel w-100" style={{ maxWidth: 460 }}>
        <div className="text-center mb-4">
          <span className="brand-mark mx-auto">
            <Clapperboard size={25} />
          </span>

          <h1 className="h3 fw-bold mt-4">Chào mừng trở lại</h1>

          <p className="text-secondary small">Đăng nhập để tiếp tục đặt vé.</p>
        </div>

        {/* Email */}
        <div className="mb-3">
          <label className="form-label">Email</label>

          <input
            className="form-control"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Nhập email"
          />
        </div>

        {/* Mật khẩu */}
        <div className="mb-3">
          <label className="form-label">Mật khẩu</label>

          <input
            className="form-control"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
          />
        </div>

        <div className="text-end mb-3"><Link href="/forgot-password" className="small text-danger fw-semibold">Quên mật khẩu?</Link></div>

        {/* Thông báo lỗi */}
        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        {/* Nút đăng nhập */}
        <button
          type="submit"
          disabled={busy}
          className="btn-primary-cinema w-100 mt-2"
        >
          {busy ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>

        <p className="text-center text-secondary small mt-4 mb-0">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="text-danger fw-bold">
            Đăng ký
          </Link>
        </p>
      </form>
    </section>
  );
}
