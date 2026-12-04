export interface User {
  userId?: string;
  email: string;
  password?: string;
  phone?: string;
  surname?: string;
  givenName?: string;
  role?: string | number;
  createdAt?: string;
  updatedAt?: string;
  isEmailVerified?: boolean;
}
export interface LoginModel { email: string; password: string; }
export interface LoginResponse { success: boolean; token?: string; message: string; userId?: string; }
export interface OtpModel { email: string; otp: string; }
export interface ResetPasswordModel extends OtpModel { newPassword: string; }
export interface UpdateProfileModel { surname: string; givenName: string; phone: string; }
export interface UpdateRoleModel { userId: string; role: string; }
