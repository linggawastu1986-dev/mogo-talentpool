"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
export function MemberHomeLink(){const [href,setHref]=useState("/login");const [label,setLabel]=useState("Login");useEffect(()=>{if(!supabase)return;let live=true;async function sync(){const {data:{user}}=await supabase.auth.getUser();if(!live)return;if(!user){setHref("/login");setLabel("Login");return}const {data}=await supabase.from("profiles").select("slug").eq("id",user.id).maybeSingle();if(!live)return;setHref(data?.slug?"/talent/"+data.slug:"/dashboard");setLabel("Profilku")}sync();const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{sync()});return()=>{live=false;subscription.unsubscribe()}},[]);return <Link href={href}>{label}</Link>}
export function MemberProfileAction({profileId,slug}:{profileId:string;slug:string}){const [isOwner,setIsOwner]=useState(false);useEffect(()=>{if(!supabase)return;let live=true;supabase.auth.getUser().then(({data:{user}})=>{if(live)setIsOwner(user?.id===profileId)});return()=>{live=false}},[profileId]);if(!isOwner)return null;return <Link className="btn" href="/dashboard">Edit Profil</Link>}
