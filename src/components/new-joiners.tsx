"use client";
// Homepage test variant: Meet Our Talent carousel (7 profiles, 5 visible).
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/lib/supabase";
import {imageSourceFromLink} from "@/lib/image-url";
import {formatDisplayText,shortDisplayName} from "@/lib/display-format";
type Talent={id:string;slug:string;full_name:string;headline:string|null;location:string|null;skills:string[]|null;avatar_url:string|null;created_at:string;status:string;work_availability:string|null;is_super_member:boolean;super_member_until:string|null};
export default function NewJoiners(){
 const [items,setItems]=useState<Talent[]>([]);
 const [loading,setLoading]=useState(true);
 const [connected,setConnected]=useState(true);
 const [active,setActive]=useState(0);
 const [now,setNow]=useState(0);
 const rail=useRef<HTMLDivElement>(null);
 useEffect(()=>{setNow(Date.now());const timer=window.setInterval(()=>setNow(Date.now()),60_000);return()=>window.clearInterval(timer)},[]);
 useEffect(()=>{let live=true;async function load(){if(!supabase){setConnected(false);setLoading(false);return}const {data,error}=await supabase.from("profiles").select("id,slug,full_name,headline,location,skills,avatar_url,created_at,status,work_availability,is_super_member,super_member_until").eq("status","verified").eq("is_published",true).order("created_at",{ascending:false}).limit(7);if(!live)return;if(error){setConnected(false)}else setItems((data||[]) as Talent[]);setLoading(false)}load();return()=>{live=false}},[]);
 const updateActive=()=>{const el=rail.current;if(!el)return;const cards=Array.from(el.querySelectorAll<HTMLElement>(".new-joiner-card"));if(!cards.length)return;const left=el.scrollLeft;let index=0;let best=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.offsetLeft-el.offsetLeft-left);if(d<best){best=d;index=i}});setActive(index)};
 const goTo=(index:number)=>{const el=rail.current;const card=el?.querySelectorAll<HTMLElement>(".new-joiner-card")[index];if(el&&card){el.scrollTo({left:card.offsetLeft-el.offsetLeft,behavior:"smooth"});setActive(index)}};
 const next=()=>goTo(active<5?5:0);
 const previous=()=>goTo(active>=5?0:0);
 const page=active>=5?1:0;
 return <section className="section new-joiners"><div className="wrap">
  <div className="new-joiners-heading"><div className="new-joiners-title"><h2>Meet Our <em>Talent.</em></h2></div><div className="new-joiners-copy"><p>Kenali para profesional berbakat dari MOGO dengan beragam keahlian.</p></div><Link className="btn new-joiners-desktop-cta" href="/talent">Lihat Semua Talent →</Link></div>
  {!connected&&<div className="notice">Data talent belum dapat dimuat. Periksa koneksi database MOGO.</div>}
  {loading?<p className="muted">Memuat talent terbaru...</p>:items.length===0?<div className="new-joiners-empty">Belum ada talent terverifikasi. Profil yang baru didaftarkan akan tampil di sini setelah disetujui admin MOGO.</div>:<>
   <div className="new-joiners-carousel"><button className="new-joiners-arrow prev" type="button" aria-label="Talent sebelumnya" onClick={previous}>‹</button><div className="new-joiners-grid" ref={rail} onScroll={updateActive}>{items.map(p=><article className="new-joiner-card" key={p.id}><Link className="new-joiner-image" href={"/talent/"+p.slug}><div className="new-joiner-placeholder">{p.full_name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div>{p.avatar_url&&<img src={imageSourceFromLink(p.avatar_url)} alt={p.full_name} loading="lazy" onError={e=>{e.currentTarget.style.display="none"}}/>}<div className="new-joiner-photo-badges"><span className="directory-badge verified">✓ Verified Member</span>{now>0&&now-new Date(p.created_at).getTime()>=0&&now-new Date(p.created_at).getTime()<72*60*60*1000&&<span className="directory-badge new">New</span>}{p.is_super_member&&p.super_member_until&&new Date(p.super_member_until)>new Date()&&<span className="directory-badge super">✦ Super Member</span>}</div></Link><div className="new-joiner-info"><div className="new-joiner-name-row"><h3>{shortDisplayName(p.full_name)}</h3></div><p>{formatDisplayText(p.headline||"Independent Professional")}</p><div className="new-joiner-location">⌖ {formatDisplayText(p.location||"Indonesia")}</div><div className="new-joiner-availability">{p.work_availability==="open_for_freelance"?"✓ Open for Freelance":p.work_availability==="project_based_only"?"✓ Project Based Only":"✓ Ready to Work"}</div><div className="new-joiner-skills">{(p.skills||[]).slice(0,4).map(s=><span className="pill" key={s}>{formatDisplayText(s)}</span>)}</div><Link className="new-joiner-link" href={"/talent/"+p.slug}>Lihat Profil ↗</Link></div></article>)}</div><button className="new-joiners-arrow next" type="button" aria-label="Talent berikutnya" onClick={next}>›</button></div>
   <div className="new-joiners-mobile-controls"><span>{page+1} / 2</span><div className="new-joiners-dots">{[0,1].map(i=><button key={i} type="button" aria-label={"Lihat slide "+(i+1)} aria-current={page===i?"true":undefined} onClick={()=>goTo(i===0?0:5)}/>)}</div></div>
  </>}
  <Link className="btn new-joiners-mobile-cta" href="/talent">Lihat Semua Talent →</Link>
 </div></section>;
}
