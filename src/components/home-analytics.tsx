"use client";
import {useEffect} from "react";
import {supabase} from "@/lib/supabase";
export default function HomeAnalytics(){useEffect(()=>{let active=true;async function track(){if(!supabase)return;const {error}=await supabase.from("mogo_analytics_events").insert({event_type:"homepage_view",profile_id:null});if(active&&error)console.error("MOGO homepage analytics:",error.message)}void track();return()=>{active=false}},[]);return null}
