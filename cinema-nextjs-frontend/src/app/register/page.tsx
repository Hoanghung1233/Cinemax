"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRepository } from "@/repositories/";

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [givenName, setGivenName] = useState("");
  const [surname, setSurname] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function register(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setBusy(true);

    try {
      await UserRepository.register({ email, password, givenName, surname, phone: "" });
      router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Register Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="container-shell d-flex align-items-center justify-content-center py-5"
      style={{ minHeight: 680 }}
    >
      <form
        onSubmit={register}
        className="panel w-100"
        style={{ maxWidth: 480 }}
      >
        <h1 className="h3 fw-bold">Tạo tài khoản</h1>

        <p className="text-secondary small mb-4">
          Tham gia CINEMAX để đặt vé dễ dàng hơn.
        </p>

        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Nhập email"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Mật khẩu</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
            minLength={6}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Tên</label>
          <input
            type="text"
            className="form-control"
            value={givenName}
            onChange={(e) => setGivenName(e.target.value)}
            placeholder="Nhập tên"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Họ</label>
          <input
            type="text"
            className="form-control"
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            placeholder="Nhập họ"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Xác nhận mật khẩu</label>
          <input
            type="password"
            className="form-control"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Nhập lại mật khẩu"
            minLength={6}
            required
          />
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <button
          type="submit"
          disabled={busy}
          className="btn-primary-cinema w-100"
        >
          {busy ? "Đang đăng ký..." : "Đăng ký"}
        </button>

        <p className="text-center text-secondary small mt-4 mb-0">
          Đã có tài khoản?{" "}
          <Link href="/login" className="text-danger fw-bold">
            Đăng nhập
          </Link>
        </p>
      </form>
    </section>
  );
}
