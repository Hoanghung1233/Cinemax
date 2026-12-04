"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  ShieldAlert,
  Save,
  ArrowLeft,
  Clapperboard,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { UserRepository } from "@/repositories/";
import type { User as UserType } from "@/types";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<UserType | null>(null);
  const [surname, setSurname] = useState("");
  const [given, setGiven] = useState("");
  const [phone, setPhone] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("cinema_token")) {
      router.replace("/login");
      return;
    }

    UserRepository.getProfile()
      .then((u) => {
        setUser(u);
        setSurname(u.surname ?? "");
        setGiven(u.givenName ?? "");
        setPhone(u.phone ?? "");
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Không thể tải hồ sơ.");
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await UserRepository.updateProfile({
        surname: surname.trim(),
        givenName: given.trim(),
        phone: phone.trim(),
      });

      const fresh = await UserRepository.getProfile();

      setUser(fresh);
      setSurname(fresh.surname ?? "");
      setGiven(fresh.givenName ?? "");
      setPhone(fresh.phone ?? "");

      setSuccess("Thông tin hồ sơ đã được cập nhật thành công.");
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "Cập nhật hồ sơ thất bại.");
    } finally {
      setBusy(false);
    }
  }

  const fullName = `${surname} ${given}`.trim() || "Thành viên CINEMAX";
  const initial = (given || surname || "U").charAt(0).toUpperCase();

  if (loading) {
    return (
      <main className="profile-page">
        <div className="profile-loading">
          <LoaderCircle size={34} className="spin" />
          <p>Đang tải hồ sơ của bạn...</p>
        </div>

        <style jsx>{`
          .profile-page {
            min-height: 75vh;
            display: grid;
            place-items: center;
            background: #101014;
            color: #fff;
          }
          .profile-loading {
            text-align: center;
            color: #aaa;
          }
          .profile-loading :global(svg) {
            color: #e50914;
          }
          .spin {
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <div className="profile-container">
        <button
          type="button"
          className="back-button"
          onClick={() => router.back()}
        >
          <ArrowLeft size={17} />
          Quay lại
        </button>

        <div className="profile-heading">
          <div className="heading-icon">
            <Clapperboard size={27} />
          </div>

          <div>
            <h1>Hồ sơ cá nhân</h1>
            <p>Quản lý thông tin và bảo mật tài khoản của bạn.</p>
          </div>
        </div>

        <div className="profile-layout">
          {/* Thẻ thông tin tài khoản */}
          <aside className="profile-sidebar">
            <div className="avatar">{initial}</div>

            <h2>{fullName}</h2>
            <p className="account-email">{user?.email}</p>

            <div className="sidebar-divider" />

            <div className="account-status">
              {user?.isEmailVerified ? (
                <>
                  <ShieldCheck size={19} />
                  <div>
                    <strong>Email đã xác minh</strong>
                    <span>Tài khoản đã được xác thực</span>
                  </div>
                </>
              ) : (
                <>
                  <ShieldAlert size={19} />
                  <div>
                    <strong>Email chưa xác minh</strong>
                    <span>Vui lòng xác minh email</span>
                  </div>
                </>
              )}
            </div>

            <div className="role-tag">
              <ShieldCheck size={15} />
              {user?.role || "Member"}
            </div>

            <div className="sidebar-note">
              <Clapperboard size={18} />
              <p>
                Chúc bạn có những trải nghiệm điện ảnh tuyệt vời cùng CINEMAX!
              </p>
            </div>
          </aside>

          {/* Form chỉnh sửa */}
          <section className="profile-form-card">
            <div className="form-heading">
              <div>
                <h2>Thông tin tài khoản</h2>
                <p>Cập nhật thông tin cá nhân của bạn bên dưới.</p>
              </div>
              <div className="form-heading-icon">
                <User size={22} />
              </div>
            </div>

            {error && (
              <div className="message error-message">
                <AlertCircle size={19} />
                {error}
              </div>
            )}

            {success && (
              <div className="message success-message">
                <CheckCircle2 size={19} />
                {success}
              </div>
            )}

            <form onSubmit={save}>
              <div className="field-group">
                <label>
                  <Mail size={16} />
                  Địa chỉ email
                </label>

                <input
                  type="email"
                  value={user?.email ?? ""}
                  disabled
                  className="readonly-input"
                />

                <small>
                  Email được sử dụng để đăng nhập và không thể chỉnh sửa tại
                  đây.
                </small>
              </div>

              <div className="field-row">
                <div className="field-group">
                  <label>
                    <User size={16} />
                    Họ
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập họ của bạn"
                    value={surname}
                    onChange={(e) => setSurname(e.target.value)}
                    required
                    maxLength={100}
                  />
                </div>

                <div className="field-group">
                  <label>
                    <User size={16} />
                    Tên
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập tên của bạn"
                    value={given}
                    onChange={(e) => setGiven(e.target.value)}
                    required
                    maxLength={100}
                  />
                </div>
              </div>

              <div className="field-group">
                <label>
                  <Phone size={16} />
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  placeholder="Nhập số điện thoại"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={20}
                />
              </div>

              <div className="form-footer">
                <span className="required-note">
                  * Các trường có dấu bắt buộc phải nhập
                </span>

                <button type="submit" className="save-button" disabled={busy}>
                  {busy ? (
                    <>
                      <LoaderCircle size={18} className="spin" />
                      Đang lưu...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      Lưu thay đổi
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>

      <style jsx>{`
        .profile-page {
          min-height: 85vh;
          padding: 45px 20px 80px;
          color: #f5f5f5;
          background:
            radial-gradient(
              ellipse at 10% 0%,
              rgba(229, 9, 20, 0.13),
              transparent 38%
            ),
            #101014;
        }

        .profile-container {
          width: 100%;
          max-width: 1100px;
          margin: 0 auto;
        }

        .back-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 0;
          background: transparent;
          color: #aaa;
          cursor: pointer;
          font-size: 14px;
          margin-bottom: 30px;
          transition: color 0.2s;
        }

        .back-button:hover {
          color: #fff;
        }

        .profile-heading {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-bottom: 35px;
        }

        .heading-icon {
          width: 58px;
          height: 58px;
          display: grid;
          place-items: center;
          color: #fff;
          border-radius: 16px;
          background: linear-gradient(135deg, #ed1c24, #a90009);
          box-shadow: 0 8px 25px rgba(229, 9, 20, 0.25);
        }

        .eyebrow {
          color: #ed1c24;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .profile-heading h1 {
          margin: 5px 0;
          font-size: clamp(25px, 4vw, 34px);
          font-weight: 800;
        }

        .profile-heading p {
          color: #999;
          margin: 0;
          font-size: 14px;
        }

        .profile-layout {
          display: grid;
          grid-template-columns: 310px minmax(0, 1fr);
          gap: 24px;
          align-items: start;
        }

        .profile-sidebar,
        .profile-form-card {
          background: #19191f;
          border: 1px solid #2b2b33;
          border-radius: 18px;
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.2);
        }

        .profile-sidebar {
          padding: 30px 24px;
          text-align: center;
        }

        .avatar {
          width: 94px;
          height: 94px;
          margin: 0 auto 17px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          color: #fff;
          font-size: 38px;
          font-weight: 800;
          background: linear-gradient(145deg, #ed1c24, #870009);
          border: 4px solid #343038;
          box-shadow: 0 0 0 5px rgba(229, 9, 20, 0.12);
        }

        .profile-sidebar h2 {
          font-size: 20px;
          font-weight: 750;
          margin: 0 0 7px;
        }

        .account-email {
          color: #999;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .sidebar-divider {
          height: 1px;
          background: #303038;
          margin: 24px 0;
        }

        .account-status {
          display: flex;
          align-items: center;
          gap: 12px;
          text-align: left;
          padding: 13px;
          border-radius: 12px;
          background: #222229;
          color: #55d69e;
        }

        .account-status strong,
        .account-status span {
          display: block;
        }

        .account-status strong {
          font-size: 13px;
        }

        .account-status span {
          color: #999;
          font-size: 11px;
          margin-top: 4px;
        }

        .role-tag {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 18px;
          padding: 7px 14px;
          border: 1px solid rgba(229, 9, 20, 0.3);
          border-radius: 30px;
          background: rgba(229, 9, 20, 0.1);
          color: #ff6269;
          font-size: 12px;
          font-weight: 700;
        }

        .sidebar-note {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-top: 28px;
          padding-top: 20px;
          border-top: 1px solid #303038;
          color: #e34b52;
          text-align: left;
        }

        .sidebar-note p {
          margin: 0;
          color: #999;
          font-size: 12px;
          line-height: 1.6;
        }

        .profile-form-card {
          padding: 30px;
        }

        .form-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
        }

        .form-heading h2 {
          font-size: 21px;
          font-weight: 750;
          margin: 0 0 7px;
        }

        .form-heading p {
          color: #999;
          font-size: 13px;
          margin: 0;
        }

        .form-heading-icon {
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #29232a;
          color: #ed343c;
        }

        .field-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .field-group {
          margin-bottom: 22px;
        }

        .field-group label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #ddd;
          font-size: 13px;
          font-weight: 650;
          margin-bottom: 9px;
        }

        .field-group label :global(svg) {
          color: #ed343c;
        }

        .field-group input {
          width: 100%;
          height: 47px;
          padding: 0 14px;
          outline: none;
          border: 1px solid #383840;
          border-radius: 10px;
          background: #111116;
          color: #fff;
          font-size: 14px;
          transition:
            border-color 0.2s,
            box-shadow 0.2s;
        }

        .field-group input:focus {
          border-color: #e50914;
          box-shadow: 0 0 0 3px rgba(229, 9, 20, 0.12);
        }

        .field-group input::placeholder {
          color: #686870;
        }

        .field-group input:disabled {
          background: #24242b;
          color: #888;
          cursor: not-allowed;
          border-color: #303038;
        }

        .field-group small {
          display: block;
          margin-top: 7px;
          color: #777;
          font-size: 11px;
          line-height: 1.5;
        }

        .form-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-top: 10px;
          padding-top: 22px;
          border-top: 1px solid #303038;
        }

        .required-note {
          color: #777;
          font-size: 11px;
        }

        .save-button {
          min-height: 46px;
          padding: 0 22px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(135deg, #ed1c24, #bd0009);
          color: #fff;
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(229, 9, 20, 0.2);
          transition:
            transform 0.2s,
            opacity 0.2s;
        }

        .save-button:hover:not(:disabled) {
          transform: translateY(-2px);
        }

        .save-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .message {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 15px;
          margin-bottom: 20px;
          border-radius: 10px;
          font-size: 13px;
        }

        .error-message {
          color: #ff777d;
          background: rgba(229, 9, 20, 0.1);
          border: 1px solid rgba(229, 9, 20, 0.25);
        }

        .success-message {
          color: #60d9a2;
          background: rgba(32, 180, 115, 0.1);
          border: 1px solid rgba(32, 180, 115, 0.25);
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 760px) {
          .profile-page {
            padding: 30px 15px 55px;
          }

          .profile-layout {
            grid-template-columns: 1fr;
          }

          .profile-sidebar {
            padding: 25px 20px;
          }

          .profile-form-card {
            padding: 22px 18px;
          }
        }

        @media (max-width: 480px) {
          .field-row {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .form-footer {
            align-items: stretch;
            flex-direction: column;
          }

          .save-button {
            width: 100%;
          }

          .profile-heading {
            gap: 12px;
          }

          .heading-icon {
            width: 48px;
            height: 48px;
          }
        }
      `}</style>
    </main>
  );
}
