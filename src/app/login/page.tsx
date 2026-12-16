"use client";
import Link from "next/link";
import {useState} from "react";
import {supabase} from "@/lib/supabase";
import {useRouter} from "next/navigation";
export default function Login(){
 const router=useRouter();
 const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!supabase){setMsg("Layanan login belum tersedia. Silakan coba beberapa saat lagi.");return}setBusy(true);const f=new FormData(e.currentTarget);const {data,error}=await supabase.auth.signInWithPassword({email:String(f.get("email")),password:String(f.get("password"))});setBusy(false);if(error){setMsg(error.message==="Invalid login credentials"?"Email atau password tidak sesuai. Periksa kembali atau gunakan Lupa Password.":error.message);return}const {data:profile}=await supabase.from("profiles").select("slug").eq("id",data.user.id).maybeSingle();router.replace(profile?.slug?"/talent/"+profile.slug:"/dashboard");}
 return <main><header className="wrap nav"><Link className="brand" href="/">MOGO<span>.</span></Link><Link href="/">Home</Link></header><section className="wrap directory"><div className="eyebrow">WELCOME BACK</div><h1>Good to have you back.</h1><p className="muted">Masuk ke akun MOGO untuk melanjutkan profil dan peluang kolaborasimu.</p><form className="form" onSubmit={submit}><label>Email<input className="field" name="email" type="email" autoComplete="email" required/></label><label>Password<input className="field" name="password" type="password" autoComplete="current-password" required/></label><button className="btn" disabled={busy}>{busy?"Signing in...":"Login to MOGO"}</button></form>{msg&&<div className="notice" role="alert">{msg}</div>}<p className="muted">Lupa password? <Link href="/forgot-password"><strong>Reset password di sini</strong></Link>.</p><p>Belum punya akun? <Link href="/join"><strong>Join as Talent</strong></Link></p></section></main>
}