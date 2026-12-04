import { LoginModel, LoginResponse, User, OtpModel, ResetPasswordModel, UpdateProfileModel, UpdateRoleModel } from "@/types";
const BASE = process.env.NEXT_PUBLIC_API_URL;
async function request<T>(path: string, method: string, body?: unknown, auth = false): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("cinema_token") : null;
  const response = await fetch(`${BASE}/api${path}`, {
    method, headers: { "Content-Type": "application/json", ...(auth && token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await response.text(); let data: any = text;
  try { data = text ? JSON.parse(text) : null; } catch { /* response may be text */ }
  if (!response.ok) throw new Error(data?.message ?? data?.Message ?? data?.title ?? (typeof data === "string" ? data : `HTTP ${response.status}`));
  return data as T;
}
export class UserRepository {
  static register(obj: User) { return request<any>("/Auth/register", "POST", obj); }
  static verifyEmail(obj: OtpModel) { return request<LoginResponse>("/Auth/verify-email", "POST", obj); }
  static resendOtp(email: string) { return request<any>("/Auth/resend-otp", "POST", { email }); }
  static login(obj: LoginModel) { return request<LoginResponse>("/Auth/login", "POST", obj); }
  static forgotPassword(email: string) { return request<any>("/Auth/forgot-password", "POST", { email }); }
  static resetPassword(obj: ResetPasswordModel) { return request<any>("/Auth/reset-password", "POST", obj); }
  static getProfile() { return request<User>("/User/profile", "GET", undefined, true); }
  static updateProfile(obj: UpdateProfileModel) { return request<any>("/User/profile", "PUT", obj, true); }
  static getUsers() { return request<User[]>("/Admin/users", "GET", undefined, true); }
  static getUserById(id: string) { return request<User>(`/Admin/users/${encodeURIComponent(id)}`, "GET", undefined, true); }
  static updateRole(obj: UpdateRoleModel) { return request<any>("/Admin/update-role", "PUT", obj, true); }
}
