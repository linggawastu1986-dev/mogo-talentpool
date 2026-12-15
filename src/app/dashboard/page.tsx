"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {supabase} from "@/lib/supabase";

type Profile={id:string;slug:string;full_name:string;headline:string|null;bio:string|null;location:string|null;skills:string[]|null;status:string;is_available:boolean};
export default function Dashboard(){
 const router=useRouter();
 const [profile,setProfile]=useState<Profile|null>(null);
 const [email,setEmail]=useState("");
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [message,setMessage]=useState("");
 const [form,setForm]=useState({full_name:"",headline:"",location:"",bio:"",skills:""});
 useEffect(()=>{let active=true;async function load(){
  if(!supabase){if(active){setMessage("Koneksi database belum tersedia. Silakan hubungi tim MOGO.");setLoading(false)}return}
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user){router.replace("/login");return}
  if(!active)return;setEmail(user.email||"");
  const {data,error:profileError}=await supabase.from("profiles").select("id,slug,full_name,headline,bio,location,skills,status,is_available").eq("id",user.id).maybeSingle();
  if(!active)return;
  if(profileError){setMessage("Profil belum dapat dimuat: "+profileError.message);setLoading(false);return}
  if(data){const p=data as Profile;setProfile(p);setForm({full_name:p.full_name||"",headline:p.headline||"",location:p.location||"",bio:p.bio||"",skills:(p.skills||[]).join(", ")})}
  else {setForm(v=>({...v,full_name:String(user.user_metadata?.full_name||"")}))}
  setLoading(false);
 }load();return()=>{active=false}},[router]);
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!supabase)return;setSaving(true);setMessage("");
  const {data:{user}}=await supabase.auth.getUser();if(!user){router.replace("/login");return}
  const name=form.full_name.trim();const slug=(profile?.slug||name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""))||user.id;
  const payload={id:user.id,slug,full_name:name,headline:form.headline.trim()||null,location:form.location.trim()||null,bio:form.bio.trim()||null,skills:form.skills.split(",").map(x=>x.trim()).filter(Boolean)};
  const {data,error}=await supabase.from("profiles").upsert(payload,{onConflict:"id"}).select("id,slug,full_name,headline,bio,location,skills,status,is_available").single();
  setSaving(false);if(error){setMessage("Belum berhasil menyimpan profil: "+error.message);return}
  setProfile(data as Profile);setMessage("Profil berhasil disimpan. Status verifikasi: "+(data.status||"menunggu"));
 }
 async function logout(){if(supabase)await supabase.auth.signOut();router.replace("/")}
 if(loading)return <main className="wrap directory"><p>Memuat dashboard MOGO...</p></main>;
 return <main><header className="wrap nav"><Link className="brand" href="/">MOGO<span>.</span></Link><nav className="navlinks"><Link href="/talent">Explore Talent</Link><button className="btn alt" onClick={logout}>Logout</button></nav></header><section className="wrap directory"><div className="eyebrow">MEMBER SPACE</div><h1>Your talent dashboard.</h1><p className="muted">Kelola profil profesional dan tampilkan kemampuanmu kepada komunitas MOGO.</p><div className="notice">Login sebagai <strong>{email}</strong>{profile&&<> · Status: <strong>{profile.status}</strong></>}</div>{message&&<div className="notice" role="status">{message}</div>}<form className="form" onSubmit={save}><h2>Profil profesional</h2><label>Nama lengkap<input className="field" required value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/></label><label>Headline / profesi<input className="field" placeholder="Contoh: Graphic Designer & Illustrator" value={form.headline} onChange={e=>setForm({...form,headline:e.target.value})}/></label><label>Lokasi<input className="field" placeholder="Kota, negara" value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label><label>Keahlian (pisahkan dengan koma)<input className="field" placeholder="Branding, UI Design, Illustration" value={form.skills} onChange={e=>setForm({...form,skills:e.target.value})}/></label><label>Tentang saya<textarea className="field" rows={6} value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})}/></label><button className="btn" disabled={saving}>{saving?"Menyimpan...":"Simpan profil"}</button></form>{profile?.slug&&profile.status==="verified"&&<p><Link href={"/talent/"+profile.slug}>Lihat profil publik →</Link></p>}</section></main>
}