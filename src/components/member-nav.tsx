"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
export function MemberHomeLink(){
 const [href,setHref]=useState("/join");const [label,setLabel]=useState("Join as Talent");const [ready,setReady]=useState(false);
 useEffect(()=>{const client=supabase;if(!client){setReady(true);return}let live=true;
 async function sync(){const {data:{user}}=await client.auth.getUser();if(!live)return;if(!user){setHref("/join");setLabel("Join as Talent");setReady(true);return}
 const {data}=await client.from("profiles").select("slug").eq("id",user.id).maybeSingle();if(!live)return;setHref(data?.slug?"/talent/"+data.slug:"/dashboard");setLabel("Profilku");setReady(true)}
 sync();const {data:{subscription}}=client.auth.onAuthStateChange(()=>{sync()});return()=>{live=false;subscription.unsubscribe()}},[]);
 return <Link className={label==="Join as Talent"?"btn nav-cta":""} href={href}>{ready?label:"MOGO..."}</Link>
}
export function MemberProfileAction({profileId,slug}:{profileId:string;slug:string}){
 const [isOwner,setIsOwner]=useState(false);
 useEffect(()=>{const client=supabase;if(!client)return;let live=true;client.auth.getUser().then(({data:{user}})=>{if(live)setIsOwner(user?.id===profileId)});return()=>{live=false}},[profileId]);
 if(!isOwner)return null;return <Link className="btn" href="/dashboard">Edit Profil</Link>
}
