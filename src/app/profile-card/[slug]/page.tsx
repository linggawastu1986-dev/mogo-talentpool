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
function wrap(ctx:CanvasRenderingContext2D,text:string,x:number,y:number,max:number,line:number,maxLines=3){let yy=y;const words=(text||"").split(/\s+/);let row="";let count=0;for(const word of words){const test=row?row+" "+word:word;if(ctx.measureText(test).width>max&&row){ctx.fillText(row,x,yy);yy+=line;row=word;count++;if(count>=maxLines-1)return yy}else row=test}if(row){ctx.fillText(row,x,yy);yy+=line}return yy}
function completeBio(text:string,maxChars:number){const clean=(text||"").replace(/\s+/g," ").trim();if(clean.length<=maxChars)return clean;const sentences=clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[clean];let out="";for(const sentence of sentences){const next=(out+" "+sentence).trim();if(next.length>maxChars)break;out=next}return out||((sentences[0]||clean).trim())}
export default function ProfileCardPage(){
 const {slug}=useParams<{slug:string}>();const router=useRouter();const canvasRef=useRef<HTMLCanvasElement>(null);
 const [profile,setProfile]=useState<Profile|null>(null);const [services,setServices]=useState<Service[]>([]);const [selectedServiceIds,setSelectedServiceIds]=useState<string[]>([]);const [rates,setRates]=useState<Rate[]>([]);const [clients,setClients]=useState<Client[]>([]);
 const [loading,setLoading]=useState(true);const [allowed,setAllowed]=useState(false);const [photoReady,setPhotoReady]=useState(false);const [photoError,setPhotoError]=useState(false);const [showRates,setShowRates]=useState(true);const [showClients,setShowClients]=useState(true);const [format,setFormat]=useState<"portrait"|"square"|"story">("portrait");const [message,setMessage]=useState("");
 useEffect(()=>{let live=true;async function load(){if(!supabase){setMessage("Koneksi database tidak tersedia.");setLoading(false);return}const {data:{user}}=await supabase.auth.getUser();if(!user){router.replace("/login");return}
 const [{data:p,error:pe},{data:admin}]=await Promise.all([supabase.from("profiles").select("id,slug,full_name,headline,bio,location,skills,status,is_published,avatar_url,years_experience").eq("slug",slug).maybeSingle(),supabase.rpc("is_mogo_admin")]);
 if(!live)return;if(pe||!p){setMessage("Profil talent tidak ditemukan.");setLoading(false);return}
 const canAdmin=admin===true;const canOwner=user.id===p.id&&p.status==="verified"&&p.is_published;
 if(p.status!=="verified"||!p.is_published||(!canAdmin&&!canOwner)){setMessage("Profile Card hanya tersedia untuk talent Verified & Published.");setLoading(false);return}
 setAllowed(true);setProfile(p as Profile);
 const [{data:s},{data:r},{data:c}]=await Promise.all([supabase.from("services").select("id,title,is_active").eq("profile_id",p.id).eq("is_active",true),supabase.from("rate_cards").select("service_id,label,amount,currency,billing_unit,is_public").eq("profile_id",p.id).eq("is_public",true),supabase.from("profile_clients").select("company_name,sort_order").eq("profile_id",p.id).order("sort_order")]);
 if(!live)return;const activeServices=(s||[]) as Service[];setServices(activeServices);setSelectedServiceIds(activeServices.map(service=>service.id));setRates((r||[]) as Rate[]);setClients((c||[]) as Client[]);setLoading(false)}void load();return()=>{live=false}},[slug,router]);
 const selectedServices=services.filter(service=>selectedServiceIds.includes(service.id));
 const photoUrl=profile?.avatar_url?imageSourceFromLink(profile.avatar_url):"";
 useEffect(()=>{if(!profile||!allowed)return;let cancelled=false;const canvas=canvasRef.current;if(!canvas)return;const ctx=canvas.getContext("2d");if(!ctx)return;
 const render=async()=>{
  const height=format==="story"?1920:format==="square"?1080:1350;
  canvas.width=W;canvas.height=height;
  const dark="#123f31",green="#176247",mid="#2d7657",cream="#f1eee3",panel="#ebe9dc",muted="#646a62",gold="#f2d75e",rule="#d8d5c9";
  ctx.fillStyle=cream;ctx.fillRect(0,0,W,height);
  // Brand corner motif
  ctx.fillStyle="#0c4d38";ctx.beginPath();ctx.arc(1120,-12,210,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#287653";ctx.beginPath();ctx.arc(1115,-12,154,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#4b9b70";ctx.beginPath();ctx.arc(1110,-12,104,0,Math.PI*2);ctx.fill();
  // Header
  ctx.fillStyle=dark;ctx.font="800 42px Arial";ctx.fillText("MOGO TALENT",58,70);
  ctx.fillStyle=muted;ctx.font="18px Arial";ctx.fillText("Indonesia’s Talent Network for Impact",60,100);
  ctx.fillStyle="#78b84b";rounded(ctx,60,115,90,7,4);ctx.fill();
  const top=format==="story"?175:145, photoX=58,photoY=top,photoW=365,photoH=format==="story"?850:format==="square"?360:590;
  // Load only the talent's actual profile image URL. Never synthesize or substitute a portrait.
  let loadedPhoto=false;
  if(photoUrl){
   try{const img=new Image();img.crossOrigin="anonymous";img.src=photoUrl;await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error("Foto sumber tidak dapat dimuat"))});if(cancelled)return;
    const scale=Math.max(photoW/img.width,photoH/img.height),sw=photoW/scale,sh=photoH/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;
    ctx.save();rounded(ctx,photoX,photoY,photoW,photoH,30);ctx.clip();ctx.drawImage(img,sx,sy,sw,sh,photoX,photoY,photoW,photoH);ctx.restore();loadedPhoto=true;
   }catch{loadedPhoto=false}
  }
  if(!loadedPhoto){ctx.fillStyle="#e4e4df";rounded(ctx,photoX,photoY,photoW,photoH,30);ctx.fill();ctx.fillStyle="#70776f";ctx.font="700 76px Arial";ctx.textAlign="center";ctx.fillText(profile.full_name.split(/\\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase(),photoX+photoW/2,photoY+photoH/2+24);ctx.textAlign="left";}
  setPhotoReady(loadedPhoto);setPhotoError(!loadedPhoto);
  // Name signature is integrated into the portrait block, matching the approved reference.
  const sigY=photoY+photoH-175;ctx.save();ctx.beginPath();ctx.moveTo(photoX,sigY+28);ctx.quadraticCurveTo(photoX+90,sigY-8,photoX+190,sigY+38);ctx.lineTo(photoX+photoW,sigY+130);ctx.lineTo(photoX+photoW,sigY+photoH-0);ctx.quadraticCurveTo(photoX+photoW,sigY+175,photoX+photoW-35,sigY+175);ctx.lineTo(photoX+35,sigY+175);ctx.quadraticCurveTo(photoX,sigY+175,photoX,sigY+140);ctx.closePath();ctx.fillStyle=dark;ctx.fill();ctx.restore();
  ctx.fillStyle="#fff";ctx.font="italic 700 48px Georgia";wrap(ctx,profile.full_name,photoX+36,sigY+94,290,52,2);ctx.strokeStyle=gold;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(photoX+155,sigY+148);ctx.quadraticCurveTo(photoX+220,sigY+128,photoX+292,sigY+140);ctx.stroke();
  // Main identity column
  const rx=465,rw=555;
  ctx.fillStyle=gold;rounded(ctx,rx,top,rw>500?220:190,42,21);ctx.fill();ctx.fillStyle=dark;ctx.font="700 20px Arial";ctx.fillText("✓  VERIFIED TALENT",rx+18,top+28);
  ctx.fillStyle=dark;let nameFont=52;ctx.font="800 "+nameFont+"px Arial";while(ctx.measureText(profile.full_name).width>rw&&nameFont>34){nameFont-=2;ctx.font="800 "+nameFont+"px Arial"}let y=top+112;y=wrap(ctx,profile.full_name,rx,y,rw,60,2);
  ctx.fillStyle="#414640";ctx.font="600 27px Arial";y=wrap(ctx,profile.headline||"Professional Talent",rx,y+2,rw,34,3);
  ctx.fillStyle=dark;ctx.font="20px Arial";ctx.fillText("⌖  "+(profile.location||"Indonesia")+"     |     "+(profile.years_experience?profile.years_experience+"+ tahun pengalaman":"Talent MOGO"),rx,y+24);
  ctx.fillStyle="#303630";ctx.font="19px Arial";const bio=completeBio(profile.bio||"Profil profesional di MOGO Talent.",260);let by=wrap(ctx,bio,rx,y+76,rw,27,4);
  ctx.fillStyle=dark;ctx.font="700 27px Arial";ctx.fillText("Keahlian Utama",rx,by+18);
  let chipX=rx,chipY=by+57;ctx.font="17px Arial";
  for(const skill of (profile.skills||[]).slice(0,6)){const chipW=Math.min(rw,Math.max(120,ctx.measureText(skill).width+38));if(chipX+chipW>rx+rw){chipX=rx;chipY+=47}ctx.fillStyle="#e5eee2";rounded(ctx,chipX,chipY-25,chipW,36,18);ctx.fill();ctx.strokeStyle="#cbd9c8";ctx.stroke();ctx.fillStyle=dark;ctx.fillText(skill,chipX+18,chipY);chipX+=chipW+10}
  const skillBottom=chipY+42;
  // Services panel; calculate height from actual selected services to prevent clipping.
  let servicesBottom=skillBottom;
  if(showRates&&selectedServices.length){const boxY=skillBottom+10,rowH=48,boxH=58+selectedServices.length*rowH;ctx.fillStyle=panel;rounded(ctx,rx,boxY,rw,boxH,20);ctx.fill();ctx.fillStyle=dark;ctx.font="700 26px Arial";ctx.fillText("▣  Layanan & Tarif",rx+24,boxY+38);let rowY=boxY+78;
   for(const service of selectedServices){const rate=rates.find(r=>r.service_id===service.id);ctx.fillStyle="#242a25";ctx.font="600 18px Arial";const label=service.title.length>34?service.title.slice(0,32)+"…":service.title;ctx.fillText(label,rx+26,rowY);ctx.textAlign="right";ctx.font="17px Arial";ctx.fillText(rate?money(rate.amount,rate.currency)+" / "+rate.billing_unit:"Hubungi untuk tarif",rx+rw-24,rowY);ctx.textAlign="left";ctx.strokeStyle=rule;ctx.beginPath();ctx.moveTo(rx+24,rowY+13);ctx.lineTo(rx+rw-24,rowY+13);ctx.stroke();rowY+=rowH}
   servicesBottom=boxY+boxH;
  }
  // Collaboration area under the portrait; use text labels because profile data contains names, not verified logo assets.
  let clientBottom=photoY+photoH;
  if(showClients&&clients.length){const cy=photoY+photoH+48;ctx.fillStyle=dark;ctx.font="700 21px Arial";ctx.fillText("TRUSTED COLLABORATIONS",photoX,cy);ctx.fillStyle=muted;ctx.font="13px Arial";ctx.fillText("PENGALAMAN BERSAMA BRAND & ORGANISASI",photoX,cy+24);let cx=photoX,ly=cy+56;for(const client of clients.slice(0,8)){ctx.font="700 16px Arial";const label=client.company_name;const chipW=Math.min(photoW,Math.max(105,ctx.measureText(label).width+30));if(cx+chipW>photoX+photoW){cx=photoX;ly+=46}ctx.fillStyle="#fff";rounded(ctx,cx,ly-23,chipW,35,9);ctx.fill();ctx.strokeStyle=rule;ctx.stroke();ctx.fillStyle=dark;ctx.fillText(label.slice(0,32),cx+14,ly);cx+=chipW+8}clientBottom=ly+25}
  // QR call-to-action sits at lower right. QR payload uses the real public talent profile URL.
  const qrY=Math.max(servicesBottom+28,clientBottom+25,format==="story"?height-235:height-180);
  const qrH=132;ctx.fillStyle=dark;rounded(ctx,rx,Math.min(qrY,height-qrH-35),rw,qrH,24);ctx.fill();
  const actualQrY=Math.min(qrY,height-qrH-35);ctx.fillStyle="#fff";rounded(ctx,rx+18,actualQrY+15,102,102,10);ctx.fill();
  try{const qr=new Image();qr.crossOrigin="anonymous";qr.src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data="+encodeURIComponent("https://mogotalent.online/talent/"+profile.slug);await new Promise<void>((resolve,reject)=>{qr.onload=()=>resolve();qr.onerror=()=>reject(new Error("QR tidak tersedia"))});if(cancelled)return;ctx.drawImage(qr,rx+25,actualQrY+22,88,88)}catch{}
  ctx.fillStyle="#fff";ctx.font="700 22px Arial";ctx.fillText("Lihat profil lengkap di",rx+145,actualQrY+51);ctx.font="700 29px Arial";ctx.fillText("MOGO Talent",rx+145,actualQrY+86);ctx.fillStyle="#f5f0cf";rounded(ctx,rx+140,actualQrY+96,rw-160,25,12);ctx.fill();ctx.fillStyle=dark;ctx.font="13px Arial";ctx.fillText("mogotalent.online/talent/"+profile.slug,rx+153,actualQrY+114);
  // Small URL anchor at bottom left
  ctx.fillStyle=dark;ctx.font="16px Arial";ctx.fillText("mogotalent.online/talent/"+profile.slug,photoX,height-28);
 };
 void render();return()=>{cancelled=true}},[profile,allowed,photoUrl,showRates,showClients,format,services,selectedServiceIds,rates,clients]);
 function download(){const canvas=canvasRef.current;if(!canvas||!profile)return;try{const a=document.createElement("a");a.download="mogo-profile-"+profile.slug+".jpg";a.href=canvas.toDataURL("image/jpeg",0.94);a.click();setMessage("Profile Card berhasil diunduh.")}catch{setMessage("Foto dari sumbernya tidak mengizinkan ekspor JPG. Periksa apakah sumber foto dapat diakses publik, atau minta admin memperbarui foto profil.")}}
 if(loading)return <main className="wrap section"><p>Memuat Profile Card...</p></main>;
 if(!allowed||!profile)return <main className="wrap section"><h1>Profile Card</h1><p>{message||"Akses tidak tersedia."}</p><Link className="btn alt" href="/dashboard">Kembali ke Dashboard</Link></main>;
 return <main className="wrap section profile-card-page"><div className="dashboard-tab-heading"><span className="eyebrow">MOGO BRAND STUDIO</span><h1>My Profile Card</h1><p>Bagikan profil profesionalmu. Desain dan identitas visual dikontrol MOGO; data mengikuti profil yang dipublikasikan.</p></div>
 <div className="profile-card-tools"><label>Ukuran unduhan<select className="field" value={format} onChange={e=>setFormat(e.target.value as typeof format)}><option value="portrait">Instagram Feed · 1080 × 1350</option><option value="square">Square · 1080 × 1080</option><option value="story">Story · 1080 × 1920</option></select></label><label className="profile-card-check"><input type="checkbox" checked={showRates} onChange={e=>setShowRates(e.target.checked)}/> Tampilkan layanan & tarif publik</label><label className="profile-card-check"><input type="checkbox" checked={showClients} onChange={e=>setShowClients(e.target.checked)}/> Tampilkan klien/perusahaan</label></div><section className="profile-card-service-picker"><div className="profile-card-service-picker-heading"><div><h2>Pilih layanan untuk Profile Card</h2><p>{selectedServices.length} dari {services.length} layanan dipilih. Pilihan ini hanya memengaruhi kartu unduhan.</p></div><div className="profile-card-service-picker-actions"><button type="button" className="btn alt" onClick={()=>setSelectedServiceIds(services.map(service=>service.id))}>Pilih semua</button><button type="button" className="btn alt" onClick={()=>setSelectedServiceIds([])}>Hapus pilihan</button></div></div>{services.length?<div className="profile-card-service-options">{services.map(service=><label className="profile-card-service-option" key={service.id}><input type="checkbox" checked={selectedServiceIds.includes(service.id)} onChange={e=>setSelectedServiceIds(current=>e.target.checked?[...current,service.id]:current.filter(id=>id!==service.id))}/><span>{service.title}</span>{rates.some(rate=>rate.service_id===service.id)&&<small>Tarif publik tersedia</small>}</label>)}</div>:<p className="muted">Belum ada layanan aktif untuk dipilih.</p>}</section>
 <div className="profile-card-preview"><canvas ref={canvasRef} aria-label="Preview MOGO Talent Profile Card"/></div>
 {photoError||!photoUrl?<div className="notice" style={{border:"1px solid #d7a29a"}}><b>Foto asli belum dapat digunakan.</b><p>Kami tidak akan membuat atau mengganti foto dengan AI. Periksa link foto profil dan pastikan file sumber dapat diakses publik, atau perbarui foto profil dengan foto asli talent.</p><Link href="/dashboard">Perbarui foto profil →</Link></div>:<div className="notice"><b>Perlindungan foto talent</b><p>Foto diambil langsung dari sumber avatar profil. Tidak ada AI, face enhancement, retouch, atau penggantian wajah. Penyesuaian hanya berupa crop/resize untuk tata letak card.</p></div>}
 <div className="profile-card-actions"><button className="btn" onClick={download} disabled={!!photoUrl&&!photoReady&&!photoError}>Download JPG</button><Link className="btn alt" href={"/talent/"+profile.slug} target="_blank">Lihat profil publik ↗</Link><Link className="btn alt" href="/dashboard">Kembali ke Dashboard</Link></div>{message&&<p className="muted" role="status">{message}</p>}</main>
}
