"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter,useSearchParams} from "next/navigation";
import {supabase} from "@/lib/supabase";
export default function AuthCallback(){const router=useRouter();const params=useSearchParams();const [message,setMessage]=useState("Memverifikasi akun MOGO...");
useEffect(()=>{let live=true;async function finish(){if(!supabase){setMessage("Koneksi autentikasi belum tersedia.");return}const code=params.get("code");if(code){const {error}=await supabase.auth.exchangeCodeForSession(code);if(error){if(live)setMessage("Link konfirmasi tidak valid atau sudah kedaluwarsa. Silakan minta link baru atau login.");return}}
const {data:{session}}=await supabase.auth.getSession();if(!session){if(live)setMessage("Konfirmasi belum berhasil. Silakan buka kembali link dari email atau login.");return}
const next=params.get("next");if(next==="/reset-password"){router.replace("/reset-password");return}
const {data:profile}=await supabase.from("profiles").select("slug").eq("id",session.user.id).maybeSingle();if(live)router.replace(profile?.slug?"/talent/"+profile.slug:"/dashboard")}
void finish();return()=>{live=false}},[params,router]);
return <main><header className="wrap nav"><Link className="brand" href="/">MOGO<span>.</span></Link></header><section className="wrap directory"><div className="eyebrow">MOGO ACCOUNT</div><h1>Welcome to MOGO.</h1><p>{message}</p><p className="muted">Jika halaman ini tidak berpindah otomatis, silakan <Link href="/login"><strong>login</strong></Link>.</p></section></main>}
