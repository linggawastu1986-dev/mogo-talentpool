"use client";
import {useState} from "react";

const slides=[
 {eyebrow:"01 / DISCOVER",title:"Good work starts with the right people.",lead:"Setiap ide membutuhkan keahlian yang tepat untuk bisa dieksekusi menjadi nyata.",body:"Di MOGO, kamu bisa menemukan individu dengan kemampuan, pengalaman, dan perspektif berbeda. Jelajahi karya mereka, ketahui keahlian mereka, dan temukan orang yang tepat untuk proyek berikutnya."},
 {eyebrow:"02 / EXPLORE",title:"Discover independent talent.",lead:"Temukan profesional independen dari berbagai bidang dan latar belakang.",body:"Lihat profil, pengalaman, keahlian, serta layanan yang mereka tawarkan. Semua informasi penting untuk menemukan kolaborator yang tepat ada dalam satu tempat."},
 {eyebrow:"03 / CONNECT",title:"Build connections that move work forward.",lead:"Kolaborasi yang baik dimulai dari percakapan yang tepat.",body:"Hubungi talent secara langsung melalui inquiry, WhatsApp, atau email. Sampaikan kebutuhan proyek dan mulai diskusikan kemungkinan kerja sama."},
 {eyebrow:"04 / COLLABORATE",title:"Turn good ideas into meaningful work.",lead:"Bawa ide berikutnya lebih jauh bersama orang yang tepat.",body:"MOGO membantu talent dan pencari kolaborator bertemu, bertukar perspektif, dan membuka peluang untuk menghasilkan karya yang bermakna."}
];

export default function IntroSlider(){
 const [active,setActive]=useState(0);
 const slide=slides[active];
 const move=(direction:number)=>setActive(current=>(current+direction+slides.length)%slides.length);
 return <section className="intro-band" aria-label="Cerita tentang MOGO">
  <div className="wrap intro-slider">
   <div className="intro-slider-top"><div className="eyebrow">A PLACE TO CONNECT</div><div className="intro-slider-count"><strong>{String(active+1).padStart(2,"0")}</strong><span> / 04</span></div></div>
   <div className="intro-slider-content" aria-live="polite">
    <div className="intro-slider-index">{slide.eyebrow}</div>
    <div className="intro-slider-copy"><h2 key={slide.title}>{slide.title}</h2><p className="intro-slider-lead">{slide.lead}</p><p>{slide.body}</p></div>
   </div>
   <div className="intro-slider-controls">
    <div className="intro-slider-dots" aria-label="Pilih slide">{slides.map((item,index)=><button key={item.eyebrow} type="button" aria-label={`Buka slide ${index+1}`} aria-current={active===index?"step":undefined} className={active===index?"active":""} onClick={()=>setActive(index)}/>)}</div>
    <div className="intro-slider-arrows"><button type="button" aria-label="Slide sebelumnya" onClick={()=>move(-1)}>←</button><button type="button" aria-label="Slide berikutnya" onClick={()=>move(1)}>→</button></div>
   </div>
  </div>
 </section>;
}
