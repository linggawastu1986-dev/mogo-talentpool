"use client";
import {MemberHomeLink,MemberProfileAction} from "@/components/member-nav";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {useParams} from "next/navigation";
import {supabase} from "@/lib/supabase";
import {imageSourceFromLink} from "@/lib/image-url";

type P={id:string;slug:string;full_name:string;status:string;is_published:boolean;admin_review_note:string|null;headline:string|null;bio:string|null;location:string|null;skills:string[]|null;avatar_url:string|null;years_experience:number|null;website_url:string|null;linkedin_url:string|null;contact_whatsapp:string|null;contact_email:string|null;work_availability:string;is_super_member:boolean;super_member_until:string|null;is_available:boolean;created_at:string};
type Service={id:string;title:string;description:string|null;delivery_type:string|null;is_active:boolean};
type Rate={id:string;service_id:string|null;label:string;amount:number|null;currency:string;billing_unit:string;notes:string|null;is_public:boolean};
type Client={id:string;company_name:string;sort_order:number};
type Work={id:string;title:string;description:string|null;project_url:string|null;cover_image_url:string|null;role:string|null;skills:string[]|null};
const money=(amount:number|null,currency:string)=>amount===null?"Hubungi untuk tarif":new Intl.NumberFormat("id-ID",{style:"currency",currency:currency.trim(),maximumFractionDigits:0}).format(amount);
export default function Profile(){
 const {slug}=useParams<{slug:string}>();
 const [p,setP]=useState<P|null>(null);const [clients,setClients]=useState<Client[]>([]);const [services,setServices]=useState<Service[]>([]);const [rates,setRates]=useState<Rate[]>([]);const [works,setWorks]=useState<Work[]>([]);
 const [done,setDone]=useState(false);const [error,setError]=useState("");const [loading,setLoading]=useState(true);const [isOwner,setIsOwner]=useState(false);const [reviewBusy,setReviewBusy]=useState(false);const [reviewMessage,setReviewMessage]=useState("");
 const activeServices=useMemo(()=>services.filter(s=>s.is_active),[services]);
 useEffect(()=>{let live=true;async function go(){if(!supabase){setError("Koneksi database belum tersedia.");setLoading(false);return}
 const {data:{user}}=await supabase.auth.getUser();
 let isAdmin=false;
 if(user){const {data:admin}=await supabase.rpc("is_mogo_admin");isAdmin=admin===true;}
 const query=supabase.from("profiles").select("id,slug,full_name,status,is_published,admin_review_note,headline,bio,location,skills,avatar_url,years_experience,website_url,linkedin_url,contact_whatsapp,contact_email,work_availability,is_super_member,super_member_until,is_available,created_at").eq("slug",slug);
 const {data,error:profileError}=await query.maybeSingle();
 if(!live)return;if(profileError){setError(profileError.message);setLoading(false);return}if(!data){setLoading(false);return}const owner=user?.id===data.id;if(owner)setIsOwner(true);if(!isAdmin&&!owner&&(data.status!=="verified"||!data.is_published)){setLoading(false);return}setP(data as P);if(!isAdmin)void supabase.from("mogo_analytics_events").insert({event_type:"profile_click",profile_id:data.id}).then(({error})=>{if(error)console.error("MOGO profile analytics:",error.message)});
 const [s,r,w,cl]=await Promise.all([
  supabase.from("services").select("id,title,description,delivery_type,is_active").eq("profile_id",data.id).eq("is_active",true).order("created_at"),
  supabase.from("rate_cards").select("id,service_id,label,amount,currency,billing_unit,notes,is_public").eq("profile_id",data.id).eq("is_public",true).order("created_at"),
  supabase.from("portfolio_items").select("id,title,description,project_url,cover_image_url,role,skills").eq("profile_id",data.id).eq("is_published",true).order("sort_order"),
  supabase.from("profile_clients").select("id,company_name,sort_order").eq("profile_id",data.id).order("sort_order").order("created_at")
 ]);
 if(!live)return;setServices((s.data||[]) as Service[]);setRates((r.data||[]) as Rate[]);setWorks((w.data||[]) as Work[]);setClients((cl.data||[]) as Client[]);setLoading(false)
 }go();return()=>{live=false}},[slug]);
 async function requestVerification(){if(!supabase||!p||!isOwner)return;setReviewBusy(true);setReviewMessage("Mengajukan verifikasi...");const {error}=await supabase.rpc("submit_profile_for_review");setReviewBusy(false);if(error){setReviewMessage("Pengajuan gagal: "+error.message);return}setP({...p,status:"pending_review"});setReviewMessage("Profil berhasil diajukan untuk verifikasi admin MOGO.");}
 async function send(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!supabase||!p)return;setError("");const f=new FormData(e.currentTarget);const {error}=await supabase.from("inquiries").insert({profile_id:p.id,sender_name:f.get("name"),sender_email:f.get("email"),company_name:f.get("company"),subject:f.get("subject"),message:f.get("message"),status:"new"});if(!error)setDone(true);else setError("Pesan belum terkirim: "+error.message)}
 if(loading)return <main className="wrap directory"><p>Memuat profil talent...</p></main>;
 if(!p)return <main className="wrap directory"><p>Profil tidak ditemukan.</p><Link href="/talent">← Semua talent</Link>{error&&<p>{error}</p>}</main>;
 return <main className="talent-profile">
  <header className="wrap nav"><Link className="brand" href="/"><span className="brand-main">MOGO<span>.</span> TALENT</span><small>Powered by Move On Game On</small></Link><nav className="navlinks"><Link href="/talent">Explore Talent</Link><MemberHomeLink/></nav></header>
  <div className="wrap profile-breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/talent">Explore Talent</Link><span>/</span><b>{p.full_name}</b></div>
  <section className="wrap profile-layout">
   <aside className="profile-identity">
    <div className="profile-photo"><div className="profile-photo-placeholder">{p.full_name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div>{p.avatar_url&&<img src={imageSourceFromLink(p.avatar_url)} alt={p.full_name} onError={e=>{e.currentTarget.style.display="none"}}/>}</div>
    <div className="profile-identity-status"><div className="profile-status"><span>✓</span> {p.work_availability==="open_for_freelance"?"Open for Freelance":p.work_availability==="project_based_only"?"Project Based Only":"Ready to Work"}</div>{p.status==="verified"&&<span className="directory-badge verified">✓ Verified Member</span>}{p.is_super_member&&p.super_member_until&&new Date(p.super_member_until)>new Date()&&<span className="directory-badge super">✦ Super Member</span>}</div>
    <h1>{p.full_name}</h1><h2>{p.headline||"Independent Professional"}</h2><div className="profile-meta">{p.location&&<span>⌖ {p.location}</span>}{p.years_experience!==null&&<span>◷ {p.years_experience} tahun pengalaman</span>}</div>
    <div className="profile-contact-buttons">{p.contact_whatsapp&&<a className="btn" href={"https://wa.me/"+p.contact_whatsapp.replace(/\D/g,"")} target="_blank" rel="noreferrer">◉ WhatsApp ↗</a>}{p.contact_email&&<a className="btn" href={"mailto:"+p.contact_email}>✉ Email ↗</a>}</div>
    <MemberProfileAction profileId={p.id} slug={p.slug}/>
    {isOwner&&<div className="notice profile-verification"><b>{p.status==="verified"?(p.is_published?"Profil sudah tayang":"Profil Verified — menunggu publikasi admin"):p.status==="pending_review"?"Verifikasi sedang diproses":p.status==="revision_requested"?"Profil perlu revisi":"Pratinjau profil pribadi"}</b><p>{p.status==="verified"?(p.is_published?"Profil Anda dapat dilihat publik.":"Profil ini hanya terlihat oleh Anda dan admin sampai admin memublikasikannya."):p.status==="pending_review"?"Profil ini hanya terlihat oleh Anda dan admin selama pemeriksaan.":"Ini adalah tampilan profil pribadi. Profil belum muncul di direktori publik."}</p><Link className="btn alt" href="/dashboard">Kembali ke Dashboard</Link></div>}{isOwner&&p.status!=="verified"&&<div className="notice profile-verification"><b>Verifikasi Profil</b><p>{p.status==="pending_review"?"Profil sedang ditinjau admin MOGO.":p.status==="revision_requested"?"Profil perlu diperbaiki sebelum diajukan kembali.":"Profil belum diverifikasi. Ajukan agar mendapatkan badge Verified Member."}</p>{p.status==="revision_requested"&&p.admin_review_note&&<p><strong>Catatan admin:</strong> {p.admin_review_note}</p>}<button type="button" className="btn" disabled={reviewBusy||p.status==="pending_review"} onClick={requestVerification}>{reviewBusy?"Mengirim...":p.status==="pending_review"?"On review":p.status==="revision_requested"?"Ajukan ulang verifikasi":"Verifikasi Profil"}</button>{reviewMessage&&<p role="status">{reviewMessage}</p>}</div>}
    {clients.length>0&&<div className="profile-panel profile-identity-clients"><h3>Klien &amp; Perusahaan</h3>{clients.map(client=><p className="profile-check" key={client.id}>✓ {client.company_name}</p>)}</div>}
   </aside>
   <div className="profile-content">
    <section id="about" className="profile-panel"><div className="eyebrow">GET TO KNOW THE TALENT</div><h2>Tentang Saya</h2><p className="profile-bio">{p.bio||"Belum ada deskripsi profesional."}</p><div className="profile-external-links">{p.website_url&&<a href={p.website_url} target="_blank" rel="noreferrer">Website ↗</a>}{p.linkedin_url&&<a href={p.linkedin_url} target="_blank" rel="noreferrer">LinkedIn ↗</a>}</div></section>
    <section className="profile-panel"><h2>Keahlian Utama</h2><div className="profile-tags">{(p.skills||[]).map(s=><span className="pill" key={s}>{s}</span>)}</div></section>
    <section id="services" className="profile-panel"><div className="eyebrow">WHAT I CAN HELP WITH</div><h2>Layanan &amp; Tarif</h2>{activeServices.length?<div className="profile-service-grid">{activeServices.map(s=><article className="profile-service-card" key={s.id}><div className="profile-service-icon">✳</div><h3>{s.title}</h3><p>{s.description||"Detail layanan dapat dibicarakan lebih lanjut."}</p><span className="profile-delivery">{s.delivery_type||"Flexible"}</span>{rates.filter(r=>r.service_id===s.id).map(r=><div className="profile-rate" key={r.id}><span>{r.label}</span><b>{money(r.amount,r.currency)} <small>/ {r.billing_unit==="project"?"project":r.billing_unit}</small></b>{r.notes&&<p>{r.notes}</p>}</div>)}{!rates.some(r=>r.service_id===s.id)&&<div className="profile-rate"><b>Hubungi untuk tarif</b></div>}</article>)}</div>:<p className="profile-empty">Belum ada layanan yang ditampilkan.</p>}</section>
    <section id="portfolio" className="profile-panel"><div className="profile-section-heading"><div><div className="eyebrow">SELECTED WORK</div><h2>Portfolio</h2></div><span>{works.length} karya</span></div>{works.length?<div className="profile-work-grid">{works.map(w=><article className="profile-work-card" key={w.id}>{w.cover_image_url?<img src={imageSourceFromLink(w.cover_image_url)} alt={w.title}/>:<div className="profile-work-placeholder">MOGO / PORTFOLIO</div>}<h3>{w.title}</h3>{w.role&&<span>{w.role}</span>}{w.description&&<p>{w.description}</p>}{w.project_url&&<a href={w.project_url} target="_blank" rel="noreferrer">Lihat karya ↗</a>}</article>)}</div>:<p className="profile-empty">Belum ada karya portfolio yang dipublikasikan.</p>}</section>
   </div>
  </section>
  <section id="inquiry" className="wrap profile-inquiry-section profile-inquiry-bottom"><div className="profile-inquiry-intro"><div className="eyebrow">LET'S WORK TOGETHER</div><h2>Kirim Inquiry</h2><p>Diskusikan kebutuhan proyek Anda dengan {p.full_name}.</p></div>{done?<div className="notice">Terima kasih. Inquiry kamu sudah dikirim.</div>:<form className="form profile-inquiry-form" onSubmit={send}><label>Nama<input className="field" name="name" required/></label><label>Email<input className="field" type="email" name="email" required/></label><label>Perusahaan<input className="field" name="company"/></label><label>Subjek<input className="field" name="subject"/></label><label>Pesan<textarea className="field" name="message" rows={4} required/></label>{error&&<div className="notice">{error}</div>}<button className="btn" type="submit">Kirim Inquiry ↗</button></form>}</section>
  <footer className="wrap footer"><div className="footer-brand">MOGO<span>.</span></div><div>Talent meets opportunity. Great things happen.</div><Link href="/talent">← Explore Talent</Link></footer>
 </main>
}
