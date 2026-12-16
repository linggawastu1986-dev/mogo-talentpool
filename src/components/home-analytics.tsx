"use client";
import {useEffect} from "react";
import {supabase} from "@/lib/supabase";
export default function HomeAnalytics(){useEffect(()=>{if(supabase)void supabase.rpc("track_mogo_event",{p_event_type:"homepage_view",p_profile_id:null})},[]);return null}
