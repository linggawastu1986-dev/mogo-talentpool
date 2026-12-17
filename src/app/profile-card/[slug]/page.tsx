"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {useParams,useRouter} from "next/navigation";
import {supabase} from "@/lib/supabase";
import {imageSourceFromLink} from "@/lib/image-url";

type Profile={id:string;slug:string;full_name:string;headline:string|null;bio:string|null;location:string|null;skills:string[]|null;status:string;is_published:boolean;avatar_url:string|null;years_experience:number|null};
type Service={id:string;title:string;is_active:boolean};
type Rate={service_id:string|null;label:string;amount:number|null;currency:string;billing_unit:string;is_public:boolean};
type Client={company_name:string;sort_order:number};
const W=1080,H=1350;
const money=(n:number|null,c:string)=>n===null?"Hubungi untuk tarif":new Intl.NumberFormat("id-ID",{style:"currency",currency:c||"IDR",maximumFractionDigits:0}).format(n);
function rounded(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function wrap(ctx:CanvasRenderingContext2D,text:string,x:number,y:number,max:number,line:number,maxLines=3){let yy=y;const words=(text||"").split(/\s+/);let row="";let count=0;for(const word of words){const test=row?row+" "+word:word;if(ctx.measureText(test).width>max&&row){ctx.fillText(row,x,yy);yy+=line;row=word;count++;if(count>=maxLines-1)break}else row=test}if(row){ctx.fillText(row,x,yy);yy+=line}return yy}
export default function ProfileCardPage(){
 const {slug}=useParams<{slug:string}>();const router=useRouter();const canvasRef=useRef<HTMLCanvasElement>(null);
 const [profile,setProfile]=useState<Profile|null>(null);const [services,setServices]=useState<Service[]>([]);const [rates,setRates]=useState<Rate[]>([]);const [clients,setClients]=useState<Client[]>([]);
 const [loading,setLoading]=useState(true);const [allowed,setAllowed]=useState(false);const [photoReady,setPhotoReady]=useState(false);const [photoError,setPhotoError]=useState(false);const [showRates,setShowRates]=useState(true);const [showClients,setShowClients]=useState(true);const [format,setFormat]=useState<"portrait"|"square"|"story">("portrait");const [message,setMessage]=useState("");
 useEffect(()=>{let live=true;async function load(){if(!supabase){setMessage("Koneksi database tidak tersedia.");setLoading(false);return}const {data:{user}}=await supabase.auth.getUser();if(!user){router.replace("/login");return}
 const [{data:p,error:pe},{data:admin}]=await Promise.all([supabase.from("profiles").select("id,slug,full_name,headline,bio,location,skills,status,is_published,avatar_url,years_experience").eq("slug",slug).maybeSingle(),supabase.rpc("is_mogo_admin")]);
 if(!live)return;if(pe||!p){setMessage("Profil talent tidak ditemukan.");setLoading(false);return}
 const canAdmin=admin===true;const canOwner=user.id===p.id&&p.status==="verified"&&p.is_published;
 if(!canAdmin&&!canOwner){setMessage("Profile Card hanya tersedia untuk talent Verified & Published atau admin MOGO.");setLoading(false);return}
 setAllowed(true);setProfile(p as Profile);
 const [{data:s},{data:r},{data:c}]=await Promise.all([supabase.from("services").select("id,title,is_active").eq("profile_id",p.id).eq("is_active",true),supabase.from("rate_cards").select("service_id,label,amount,currency,billing_unit,is_public").eq("profile_id",p.id).eq("is_public",true),supabase.from("profile_clients").select("company_name,sort_order").eq("profile_id",p.id).order("sort_order")]);
 if(!live)return;setServices((s||[]) as Service[]);setRates((r||[]) as Rate[]);setClients((c||[]) as Client[]);setLoading(false)}void load();return()=>{live=false}},[slug,router]);
 const photoUrl=profile?.avatar_url?imageSourceFromLink(profile.avatar_url):"";
 useEffect(()=>{if(!profile||!allowed)return;let cancelled=false;const canvas=canvasRef.current;if(!canvas)return;const ctx=canvas.getContext("2d");if(!ctx)return;
 const render=async()=>{const height=format==="story"?1920:format==="square"?1080:1350;canvas.width=W;canvas.height=height;ctx.fillStyle="#f5f1e9";ctx.fillRect(0,0,W,height);
 const dark="#173d31",green="#315a48",muted="#656a61",line="#d9d6ca",cream="#ebe9dc",gold="#f2d75e";
 ctx.fillStyle=dark;ctx.beginPath();ctx.arc(1080,0,260,0,Math.PI*2);ctx.fill();ctx.fillStyle=green;ctx.beginPath();ctx.arc(1080,0,190,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=dark;ctx.font="800 43px Arial";ctx.fillText("MOGO TALENT",58,76);ctx.fillStyle=muted;ctx.font="18px Arial";ctx.fillText("Indonesia's Talent Network for Impact",60,105);
 const top=format==="story"?170:145;const photoX=58,photoY=top,photoW=365,photoH=format==="square"?500:700;
 if(photoUrl){try{const img=new Image();img.crossOrigin="anonymous";img.src=photoUrl;await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error("Foto tidak dapat dimuat dari sumber asli."))});if(cancelled)return;const scale=Math.max(photoW/img.width,photoH/img.height);const sw=photoW/scale,sh=photoH/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;ctx.save();rounded(ctx,photoX,photoY,photoW,photoH,28);ctx.clip();ctx.drawImage(img,sx,sy,sw,sh,photoX,photoY,photoW,photoH);ctx.restore();setPhotoReady(true);setPhotoError(false)}catch{setPhotoReady(false);setPhotoError(true)}}else{setPhotoReady(false);setPhotoError(false)}
 if(!photoUrl||photoError){ctx.fillStyle=cream;rounded(ctx,photoX,photoY,photoW,photoH,28);ctx.fill();ctx.fillStyle=dark;ctx.font="700 88px Arial";ctx.textAlign="center";ctx.fillText(profile.full_name.split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase(),photoX+photoW/2,photoY+photoH/2);ctx.textAlign="left";ctx.font="20px Arial";ctx.fillStyle=muted;ctx.fillText("Foto profil belum tersedia",photoX+36,photoY+photoH/2+56)}
 ctx.fillStyle=gold;rounded(ctx,470,top,220,42,21);ctx.fill();ctx.fillStyle=dark;ctx.font="700 20px Arial";ctx.fillText("✓  VERIFIED TALENT",489,top+28);
 ctx.fillStyle=dark;ctx.font="800 58px Arial";let nameY=top+112;nameY=wrap(ctx,profile.full_name,470,nameY,550,65,2);
 ctx.fillStyle="#454943";ctx.font="600 27px Arial";let y=wrap(ctx,profile.headline||"Professional Talent",470,nameY+4,550,35,3);
 ctx.fillStyle=dark;ctx.font="21px Arial";ctx.fillText("⌖  "+(profile.location||"Indonesia")+"     ·     "+(profile.years_experience?profile.years_experience+"+ tahun pengalaman":"Talent MOGO"),470,y+18);
 ctx.fillStyle="#343a34";ctx.font="20px Arial";let by=wrap(ctx,(profile.bio||"Profil profesional di MOGO Talent.").replace(/\s+/g," ").slice(0,260),470,y+70,550,30,4);
 ctx.fillStyle=dark;ctx.font="700 27px Arial";ctx.fillText("Keahlian Utama",470,by+20);let sy=by+62;ctx.font="17px Arial";let sx=470;for(const skill of (profile.skills||[]).slice(0,6)){const tw=ctx.measureText(skill).width+34;if(sx+tw>1015){sx=470;sy+=48}ctx.fillStyle="#e8eee4";rounded(ctx,sx,sy-25,tw,36,18);ctx.fill();ctx.strokeStyle="#cbd7c6";ctx.stroke();ctx.fillStyle=dark;ctx.fillText(skill,sx+17,sy);sx+=tw+10}
 let bottom=sy+65;
 if(showRates){ctx.fillStyle=cream;rounded(ctx,470,bottom,550,services.length?Math.min(services.length,3)*58+62:105,18);ctx.fill();ctx.fillStyle=dark;ctx.font="700 25px Arial";ctx.fillText("Layanan & Tarif",495,bottom+38);let rowY=bottom+77;for(const service of services.slice(0,3)){const rate=rates.find(r=>r.service_id===service.id);ctx.fillStyle="#252c26";ctx.font="600 18px Arial";ctx.fillText(service.title.slice(0,35),495,rowY);ctx.textAlign="right";ctx.font="17px Arial";ctx.fillText(rate?money(rate.amount,rate.currency)+" / "+rate.billing_unit:"Hubungi untuk tarif",995,rowY);ctx.textAlign="left";rowY+=55}bottom+=Math.max(130,services.slice(0,3).length*58+92)}
 if(showClients&&clients.length){ctx.fillStyle=dark;ctx.font="700 22px Arial";ctx.fillText("Pernah bekerja sama dengan",58,bottom+35);ctx.fillStyle=muted;ctx.font="19px Arial";wrap(ctx,clients.slice(0,7).map(c=>c.company_name).join("  ·  "),58,bottom+72,360,29,3)}
 const footerY=height-180;ctx.fillStyle=dark;rounded(ctx,470,footerY,550,125,24);ctx.fill();ctx.fillStyle="#fff";ctx.font="700 26px Arial";ctx.fillText("Lihat profil lengkap di",500,footerY+48);ctx.font="700 30px Arial";ctx.fillText("MOGO Talent",500,footerY+86);ctx.fillStyle="#f4df76";rounded(ctx,500,footerY+96,480,0,12);ctx.fill();
 ctx.fillStyle=dark;ctx.font="18px Arial";ctx.fillText("mogotalent.online/talent/"+profile.slug,58,height-52);
 };
 void render();return()=>{cancelled=true}},[profile,allowed,photoUrl,showRates,showClients,format,services,rates,clients]);
 function download(){const canvas=canvasRef.current;if(!canvas||!profile)return;try{const a=document.createElement("a");a.download="mogo-profile-"+profile.slug+".jpg";a.href=canvas.toDataURL("image/jpeg",0.94);a.click();setMessage("Profile Card berhasil diunduh.")}catch{setMessage("Foto dari sumbernya tidak mengizinkan ekspor JPG. Periksa apakah sumber foto dapat diakses publik, atau minta admin memperbarui foto profil.")}}
 if(loading)return <main className="wrap section"><p>Memuat Profile Card...</p></main>;
 if(!allowed||!profile)return <main className="wrap section"><h1>Profile Card</h1><p>{message||"Akses tidak tersedia."}</p><Link className="btn alt" href="/dashboard">Kembali ke Dashboard</Link></main>;
 return <main className="wrap section profile-card-page"><div className="dashboard-tab-heading"><span className="eyebrow">MOGO BRAND STUDIO</span><h1>My Profile Card</h1><p>Bagikan profil profesionalmu. Desain dan identitas visual dikontrol MOGO; data mengikuti profil yang dipublikasikan.</p></div>
 <div className="profile-card-tools"><label>Ukuran unduhan<select className="field" value={format} onChange={e=>setFormat(e.target.value as typeof format)}><option value="portrait">Instagram Feed · 1080 × 1350</option><option value="square">Square · 1080 × 1080</option><option value="story">Story · 1080 × 1920</option></select></label><label className="profile-card-check"><input type="checkbox" checked={showRates} onChange={e=>setShowRates(e.target.checked)}/> Tampilkan layanan & tarif publik</label><label className="profile-card-check"><input type="checkbox" checked={showClients} onChange={e=>setShowClients(e.target.checked)}/> Tampilkan klien/perusahaan</label></div>
 <div className="profile-card-preview"><canvas ref={canvasRef} aria-label="Preview MOGO Talent Profile Card"/></div>
 {photoError||!photoUrl?<div className="notice" style={{border:"1px solid #d7a29a"}}><b>Foto asli belum dapat digunakan.</b><p>Kami tidak akan membuat atau mengganti foto dengan AI. Periksa link foto profil dan pastikan file sumber dapat diakses publik, atau perbarui foto profil dengan foto asli talent.</p><Link href="/dashboard">Perbarui foto profil →</Link></div>:<div className="notice"><b>Perlindungan foto talent</b><p>Foto diambil langsung dari sumber avatar profil. Tidak ada AI, face enhancement, retouch, atau penggantian wajah. Penyesuaian hanya berupa crop/resize untuk tata letak card.</p></div>}
 <div className="profile-card-actions"><button className="btn" onClick={download} disabled={!photoReady&&!!photoUrl}>Download JPG</button><Link className="btn alt" href={"/talent/"+profile.slug} target="_blank">Lihat profil publik ↗</Link><Link className="btn alt" href="/dashboard">Kembali ke Dashboard</Link></div>{message&&<p className="muted" role="status">{message}</p>}</main>
}
