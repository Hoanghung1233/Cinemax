"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserRepository } from "@/repositories/";
export default function VerifyEmailPage(){
 const router=useRouter(); const [email,setEmail]=useState(""); const [otp,setOtp]=useState(""); const [error,setError]=useState(""); const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
 useEffect(()=>{setEmail(new URLSearchParams(window.location.search).get("email")??"")},[]);
 async function verify(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const r=await UserRepository.verifyEmail({email,otp});if(r.success&&r.token){localStorage.setItem("cinema_token",r.token);window.dispatchEvent(new Event("auth-change"));router.push("/account")}else setError(r.message||"Xác minh thất bại")}catch(ex){setError(ex instanceof Error?ex.message:"OTP không hợp lệ")}finally{setBusy(false)}}
 async function resend(){setBusy(true);setError("");setMessage("");try{await UserRepository.resendOtp(email);setMessage("OTP đã gửi lại. Kiểm tra hộp thư.")}catch(ex){setError(ex instanceof Error?ex.message:"Không gửi được OTP")}finally{setBusy(false)}}
 return <section className="container-shell d-flex justify-content-center py-5"><form onSubmit={verify} className="panel w-100" style={{maxWidth:460}}><h1 className="h3 fw-bold">Xác minh Email</h1><p className="text-secondary">Nhập mã OTP 6 số đã gửi đến {email}</p><input className="form-control my-3 text-center" inputMode="numeric" maxLength={6} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,""))} placeholder="000000" required />{error&&<div className="alert alert-danger py-2">{error}</div>}{message&&<div className="alert alert-info py-2">{message}</div>}<button className="btn-primary-cinema w-100" disabled={busy||otp.length!==6}>{busy?"Đang xử lý...":"Xác minh tài khoản"}</button><button type="button" onClick={resend} disabled={busy||!email} className="btn-outline-cinema w-100 mt-3">Gửi lại OTP</button><p className="small text-center mt-3"><Link href="/login">Quay lại đăng nhập</Link></p></form></section>
}
