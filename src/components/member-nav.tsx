"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {supabase} from "@/lib/supabase";
type SupabaseClientType = NonNullable<typeof supabase>;
export function MemberHomeLink({homeMode=false}:{homeMode?:boolean}){
 const router=useRouter();
 const [loggedIn,setLoggedIn]=useState(false);
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  if(!supabase){setReady(true);return}
  const client:SupabaseClientType=supabase;
  let live=true;
  async function sync(){
   const {data:{user}}=await client.auth.getUser();
   if(!live)return;
   setLoggedIn(!!user);
   setReady(true);
  }
  void sync();
  const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{if(live){setLoggedIn(!!session?.user);setReady(true)}});
  return()=>{live=false;subscription.unsubscribe()};
 },[]);
 async function logout(){
  if(!supabase)return;
  await supabase.auth.signOut();
  setLoggedIn(false);
  router.push("/");
  router.refresh();
 }
 if(!ready)return <span>MOGO...</span>;
 if(loggedIn&&homeMode)return <Link className="btn nav-cta" href="/dashboard">Profilku</Link>;
 if(loggedIn)return <button type="button" className="btn nav-cta" onClick={logout}>Logout</button>;
 return <Link className="btn nav-cta" href="/join">Join as Talent ↗</Link>;
}
export function MemberProfileAction({profileId,slug}:{profileId:string;slug:string}){
 const [isOwner,setIsOwner]=useState(false);
 useEffect(()=>{
  if(!supabase)return;
  const client:SupabaseClientType=supabase;
  let live=true;
  void client.auth.getUser().then(({data:{user}})=>{if(live)setIsOwner(user?.id===profileId)});
  return()=>{live=false};
 },[profileId]);
 if(!isOwner)return null;
 return <Link className="btn" href="/dashboard">Edit Profil</Link>;
}
