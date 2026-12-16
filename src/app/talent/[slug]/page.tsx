"use client";
import {MemberProfileAction} from "@/components/member-nav";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {useParams} from "next/navigation";
import {supabase} from "@/lib/supabase";

type P={id:string;slug:string;full_name:string;headline:string|null;bio:string|null;location:string|null;skills:string[]|null;avatar_url:string|null;years_experience:number|null;website_url:string|null;linkedin_url:string|null;contact_whatsapp:string|null;contact_email:string|null;is_super_member:boolean;super_member_until:string|null;is_available:boolean;created_at:string};
type Service={id:string;title:string;description:string|null;delivery_type:string|null;is_active:boolean};
type Rate={id:string;service_id:string|null;label:string;amount:number|null;currency:string;billing_unit:string;notes:string|null;is_public:boolean};
type Work={id:string;title:string;description:string|null;project_url:string|null;cover_image_url:string|null;role:string|null;skills:string[]|null};
const money=(amount:number|null,currency:string)=>amount===null?"Hubungi untuk tarif":new Intl.NumberFormat("id-ID",{style:"currency",currency:currency.trim(),maximumFractionDigits:0}).format(amount);
export default function Profile(){
 const {slug}=useParams<{slug:string}>();
 const [p,setP]=useState<P|null>(null);const [services,setServices]=useState<Service[]>([]);const [rates,setRates]=useState<Rate[]>([]);const [works,setWorks]=useState<Work[]>([]);
 const [done,setDone]=useState(false);const [error,setError]=useState("");const [loading,setLoading]=useState(true);
 const activeServices=useMemo(()=>services.filter(s=>s.is_active),[services]);
 useEffect(()=>{let live=true;async function go(){if(!supabase){setError("Koneksi database belum tersedia.");setLoading(false);return}
 const {data,error:profileError}=await supabase.from("profiles").select("id,slug,full_name,headline,bio,location,skills,avatar_url,years_experience,website_url,linkedin_url,contact_whatsapp,contact_email,is_super_member,super_member_until,is_available,created_at").eq("slug",slug).maybeSingle();
 if(!live)return;if(profileError){setError(profileError.message);setLoading(false);return}if(!data){setLoading(false);return}setP(data as P);
 const [s,r,w]=await Promise.all([
  supabase.from("services").select("id,title,description,delivery_type,is_active").eq("profile_id",data.id).eq("is_active",true).order("created_at"),
  supabase.from("rate_cards").select("id,service_id,label,amount,currency,billing_unit,notes,is_public").eq("profile_id",data.id).eq("is_public",true).order("created_at"),
  supabase.from("portfolio_items").select("id,title,description,project_url,cover_image_url,role,skills").eq("profile_id",data.id).eq("is_published",true).order("sort_order")
 ]);
 if(!live)return;setServices((s.data||[]) as Service[]);setRates((r.data||[]) as Rate[]);setWorks((w.data||[]) as Work[]);setLoading(false)
 }go();return()=>{live=false}},[slug]);
 async function send(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!supabase||!p)return;setError("");const f=new FormData(e.currentTarget);const {error}=await supabase.from("inquiries").insert({profile_id:p.id,sender_name:f.get("name"),sender_email:f.get("email"),company_name:f.get("company"),subject:f.get("subject"),message:f.get("message"),status:"new"});if(!error)setDone(true);else setError("Pesan belum terkirim: "+error.message)}
 if(loading)return <main className="wrap directory"><p>Memuat profil talent...</p></main>;
 if(!p)return <main className="wrap directory"><p>Profil tidak ditemukan.</p><Link href="/talent">← Semua talent</Link>{error&&<p>{error}</p>}</main>;
 return <main className="talent-profile">
  <header className="wrap nav"><Link className="brand" href="/">MOGO<span>.</span></Link><nav className="navlinks"><Link href="/talent">Explore Talent</Link><Link className="btn nav-cta" href="/join">Join as Talent ↗</Link></nav></header>
  <div className="wrap profile-breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/talent">Explore Talent</Link><span>/</span><b>{p.full_name}</b></div>
  <section className="wrap profile-hero">
   <div className="profile-photo">{p.avatar_url?<img src={p.avatar_url} alt={p.full_name}/>:<div className="profile-photo-placeholder">{p.full_name.slice(0,1).toUpperCase()}</div>}</div>
   <div className="profile-intro"><div className="profile-status"><span>✓</span> {p.is_available?"Independent Talent":"Talent Profile"}</div><h1>{p.full_name} {p.is_super_member&&p.super_member_until&&new Date(p.super_member_until)>new Date()&&<span className="pill">✦ Super Member</span>}</h1><h2>{p.headline||"Independent Professional"}</h2><div className="profile-meta">{p.location&&<span>⌖ {p.location}</span>}{p.years_experience!==null&&<span>◷ {p.years_experience} tahun pengalaman</span>}</div><div className="profile-tags">{(p.skills||[]).map(s=><span className="pill" key={s}>{s}</span>)}</div><p className="profile-short-bio">{p.bio}</p></div>
   <aside className="profile-action"><a className="btn profile-inquiry-btn" href="#inquiry">✉ Kirim Inquiry</a>{p.contact_whatsapp&&<a className="btn" href={"https://wa.me/"+p.contact_whatsapp.replace(/\\D/g,"")} target="_blank" rel="noreferrer">WhatsApp ↗</a>}{p.contact_email&&<a className="btn alt" href={"mailto:"+p.contact_email}>Email ↗</a>}<MemberProfileAction profileId={p.id} slug={p.slug}/><div className="profile-action-note"><b>{p.is_available?"Terbuka untuk peluang":"Profil Profesional"}</b><p>{p.is_available?"Hubungi talent ini untuk membicarakan kebutuhan proyek.":"Kirim inquiry untuk menanyakan ketersediaan."}</p>{p.website_url&&<a href={p.website_url} target="_blank" rel="noreferrer">Website ↗</a>}{p.linkedin_url&&<a href={p.linkedin_url} target="_blank" rel="noreferrer">LinkedIn ↗</a>}</div></aside>
  </section>
  <nav className="wrap profile-tabs"><a href="#about">Tentang</a><a href="#portfolio">Portfolio ({works.length})</a><a href="#services">Layanan & Tarif</a><a href="#inquiry">Kirim Inquiry</a></nav>
  <div className="wrap profile-body">
   <div className="profile-main">
    <section id="about" className="profile-section"><div className="eyebrow">GET TO KNOW THE TALENT</div><h2>Tentang Saya</h2><p className="profile-bio">{p.bio||"Belum ada deskripsi profesional."}</p><h3>Keahlian Utama</h3><div className="profile-tags">{(p.skills||[]).map(s=><span className="pill" key={s}>{s}</span>)}</div></section>
    <section id="services" className="profile-section"><div className="eyebrow">WHAT I CAN HELP WITH</div><h2>Layanan & Tarif</h2>{activeServices.length?<div className="profile-service-grid">{activeServices.map(s=><article className="profile-service-card" key={s.id}><div className="profile-service-icon">✳</div><h3>{s.title}</h3><p>{s.description||"Detail layanan dapat dibicarakan lebih lanjut."}</p><span className="profile-delivery">{s.delivery_type||"Flexible"}</span>{rates.filter(r=>r.service_id===s.id).map(r=><div className="profile-rate" key={r.id}><span>{r.label}</span><b>{money(r.amount,r.currency)} <small>/ {r.billing_unit==="project"?"project":r.billing_unit}</small></b>{r.notes&&<p>{r.notes}</p>}</div>)}{!rates.some(r=>r.service_id===s.id)&&<div className="profile-rate"><b>Hubungi untuk tarif</b></div>}</article>)}</div>:<p className="profile-empty">Belum ada layanan yang ditampilkan.</p>}</section>
    <section id="portfolio" className="profile-section"><div className="eyebrow">SELECTED WORK</div><div className="profile-section-heading"><h2>Portfolio</h2><span>{works.length} karya</span></div>{works.length?<div className="profile-work-grid">{works.map(w=><article className="profile-work-card" key={w.id}>{w.cover_image_url?<img src={w.cover_image_url} alt={w.title}/>:<div className="profile-work-placeholder">MOGO / PORTFOLIO</div>}<h3>{w.title}</h3>{w.role&&<span>{w.role}</span>}{w.description&&<p>{w.description}</p>}{w.project_url&&<a href={w.project_url} target="_blank" rel="noreferrer">Lihat karya ↗</a>}</article>)}</div>:<p className="profile-empty">Belum ada karya portfolio yang dipublikasikan.</p>}</section>
   </div>
   <aside className="profile-sidebar"><div className="profile-side-card"><div className="availability-dot"/><h3>{p.is_available?"Tersedia untuk proyek":"Profil Talent"}</h3><p>{p.is_available?"Siap berdiskusi mengenai peluang dan kebutuhan proyek baru.":"Hubungi untuk mengetahui ketersediaan."}</p><hr/><h3>Keahlian</h3>{(p.skills||[]).map(s=><p className="profile-check" key={s}>✓ {s}</p>)}</div><div className="profile-side-card"><h3>Mulai percakapan</h3><p>Punya kebutuhan proyek atau ingin berkolaborasi?</p><a className="btn profile-inquiry-btn" href="#inquiry">Kirim Inquiry</a>{p.contact_whatsapp&&<a className="btn" style={{marginTop:8}} href={"https://wa.me/"+p.contact_whatsapp.replace(/\\D/g,"")} target="_blank" rel="noreferrer">Chat WhatsApp ↗</a>}{p.contact_email&&<a className="btn alt" style={{marginTop:8}} href={"mailto:"+p.contact_email}>Kirim Email ↗</a>}</div></aside>
   <section id="inquiry" className="profile-inquiry-section"><div className="eyebrow">LET'S WORK TOGETHER</div><h2>Start a conversation.</h2>{done?<div className="notice">Terima kasih. Inquiry kamu sudah dikirim.</div>:<form className="form profile-inquiry-form" onSubmit={send}><label>Nama<input className="field" name="name" required/></label><label>Email<input className="field" type="email" name="email" required/></label><label>Perusahaan<input className="field" name="company"/></label><label>Subjek<input className="field" name="subject"/></label><label>Pesan<textarea className="field" name="message" rows={5} required/></label>{error&&<div className="notice">{error}</div>}<button className="btn" type="submit">Kirim Inquiry ↗</button></form>}</section>
  </div>
  <footer className="wrap footer"><div className="footer-brand">MOGO<span>.</span></div><div>Talent meets opportunity. Great things happen.</div><Link href="/talent">← Explore Talent</Link></footer>
 </main>
}
