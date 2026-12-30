import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const enc=new TextEncoder(),dec=new TextDecoder();
function keyFromEnv(){const raw=Deno.env.get("ROOM_SECRET");if(!raw)throw new Error("ROOM_SECRET is not configured");const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));if(bytes.length!==32)throw new Error("ROOM_SECRET must be base64 for exactly 32 random bytes");return crypto.subtle.importKey("raw",bytes,{name:"AES-GCM"},false,["encrypt","decrypt"])}
async function encrypt(value:string,key:CryptoKey){const iv=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(value));const all=new Uint8Array(iv.length+data.byteLength);all.set(iv);all.set(new Uint8Array(data),iv.length);return btoa(String.fromCharCode(...all))}
async function decrypt(value:string,key:CryptoKey){const all=Uint8Array.from(atob(value),c=>c.charCodeAt(0));const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:all.slice(0,12)},key,all.slice(12));return dec.decode(plain)}
Deno.serve(async(req:Request)=>{if(req.method==="OPTIONS")return new Response("ok",{headers:cors});if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const authHeader=req.headers.get("Authorization");if(!authHeader)return json({error:"Authentication required"},401);
 const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
 const userClient=createClient(url,anon,{global:{headers:{Authorization:authHeader}}});const{data:auth,error:authErr}=await userClient.auth.getUser();if(authErr||!auth.user)return json({error:"Invalid session"},401);
 const admin=createClient(url,service);const{data:profile}=await admin.from("profiles").select("role,is_active").eq("id",auth.user.id).maybeSingle();if(!profile?.is_active)return json({error:"Account inactive"},403);
 let body:any;try{body=await req.json()}catch{return json({error:"Invalid JSON"},400)}if(!body.match_id)return json({error:"match_id required"},400);
 const{data:match,error:matchErr}=await admin.from("matches").select("id,tournament_id,room_release_at").eq("id",body.match_id).maybeSingle();if(matchErr||!match)return json({error:"Match not found"},404);
 const staff=["owner","admin","moderator"].includes(profile.role);
 try{const key=await keyFromEnv();
  if(body.action==="set"){if(!staff)return json({error:"Staff access required"},403);if(typeof body.room_id!=="string"||typeof body.room_password!=="string"||!body.room_id.trim()||!body.room_password.trim())return json({error:"Room ID and password are required"},400);
   const{error}=await admin.rpc("upsert_match_secret",{p_match_id:match.id,p_room_id_encrypted:await encrypt(body.room_id,key),p_room_password_encrypted:await encrypt(body.room_password,key)});if(error)return json({error:"Could not save encrypted room credentials"},500);return json({success:true});
  }
  if(body.action!=="get")return json({error:"action must be set or get"},400);
  if(!staff){if(!match.room_release_at||new Date(match.room_release_at).getTime()>Date.now())return json({error:"Room details are not released yet"},403);
   // Every participant must have their own approved registration and verified payment.
   // Squad membership is optional and never grants room access to another player.
   const{data:regs, error:regErr}=await admin.from("registrations").select("id").eq("tournament_id",match.tournament_id).eq("user_id",auth.user.id).eq("status","approved").limit(1);
   if(regErr)return json({error:"Could not verify your tournament registration"},500);
   if(!regs?.length)return json({error:"Your individual player verification is pending or you are not registered for this tournament"},403);
   const{data:payments,error:paymentErr}=await admin.from("payment_submissions").select("id").eq("registration_id",regs[0].id).eq("submitted_by",auth.user.id).eq("status","verified").limit(1);
   if(paymentErr)return json({error:"Could not verify your payment status"},500);
   if(!payments?.length)return json({error:"Your individual payment is not verified yet"},403);
  }
  const{data:secret,error}=await admin.rpc("read_match_secret",{p_match_id:match.id});if(error||!secret?.length)return json({error:"Room credentials are not available"},404);
  return json({room_id:await decrypt(secret[0].room_id_encrypted,key),room_password:await decrypt(secret[0].room_password_encrypted,key)});
 }catch(e){return json({error:e instanceof Error?e.message:"Secure room operation failed"},500)}
});