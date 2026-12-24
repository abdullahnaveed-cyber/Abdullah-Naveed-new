// Free resources / lead magnets — server only. Files live in the same private
// Supabase bucket as books; downloads stream through /api/resources/file.
import { createHmac, timingSafeEqual } from "crypto";
import { adminDb, firebaseConfigured } from "./firebase-admin";
import { readSeoFields, type SeoFields } from "./seo-fields";
export type Resource = SeoFields & { id:string; slug:string; title:string; description:string; category:string; coverUrl:string; filePath:string; externalUrl:string; gated:boolean; published:boolean; isLeadMagnet:boolean; order:number; previewEnabled:boolean; previewPages:number };
const s=(v:unknown)=>typeof v==="string"?v:"";
function map(id:string,d:Record<string,unknown>):Resource{return{...readSeoFields(d),id,slug:s(d.slug),title:s(d.title),description:s(d.description),category:s(d.category),coverUrl:s(d.coverUrl),filePath:s(d.filePath),externalUrl:s(d.externalUrl),gated:d.gated!==false,published:d.published===true,isLeadMagnet:d.isLeadMagnet===true,order:typeof d.order==="number"?d.order:0,previewEnabled:d.previewEnabled!==false,previewPages:Math.max(1,Math.min(20,Math.floor(typeof d.previewPages==='number'?d.previewPages:3)||3))};}
export async function listResources(publishedOnly=true):Promise<Resource[]>{if(!firebaseConfigured)return[];try{const snap=await adminDb().collection("resources").get();return snap.docs.map(x=>map(x.id,x.data())).filter(r=>(!publishedOnly||r.published)).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title));}catch{return[];}}
export async function getResource(id:string):Promise<Resource|null>{if(!firebaseConfigured||!/^[A-Za-z0-9_-]{1,80}$/.test(id))return null;try{const d=await adminDb().collection("resources").doc(id).get();return d.exists?map(d.id,d.data()??{}):null;}catch{return null;}}
export async function getResourceBySlugOrId(key:string):Promise<Resource|null>{const direct=await getResource(key);if(direct)return direct;if(!/^[a-z0-9-]{1,120}$/.test(key))return null;const all=await listResources(false);return all.find(r=>r.slug===key)??null;}
export async function getLeadMagnet():Promise<Resource|null>{const all=await listResources(true);return all.find(r=>r.isLeadMagnet&&(r.filePath||r.externalUrl))??null;}
const secret=()=>process.env.RESOURCE_SECRET||process.env.BOOKS_SESSION_SECRET||"";
// Download token (1 hour). Since 2026-12-25 it also carries the recipient
// (lead name/email) inside the signed payload, so the served PDF copy can be
// watermarked "Licensed to <name> <email>" without trusting query params.
// Legacy exp.sig tokens (issued before this change) still validate.
export type ResourceRecipient={name:string;email:string};
export function resourceToken(id:string,recipient?:ResourceRecipient){const exp=Date.now()+3600000;const payload=recipient?Buffer.from(JSON.stringify({n:recipient.name.slice(0,80),e:recipient.email.slice(0,120)})).toString("base64url"):"-";const sig=createHmac("sha256",secret()||"dev-only-change-me").update(`${id}.${exp}.${payload}`).digest("hex");return `${exp}.${payload}.${sig}`;}
export function readResourceToken(id:string,token:string):ResourceRecipient|null|undefined{
  const parts=token.split(".");
  if(parts.length===2){const [exp,sig]=parts;if(!exp||!sig||Number(exp)<Date.now())return undefined;const want=createHmac("sha256",secret()||"dev-only-change-me").update(`${id}.${exp}`).digest("hex");try{return timingSafeEqual(Buffer.from(sig),Buffer.from(want))?null:undefined;}catch{return undefined;}}
  if(parts.length!==3)return undefined;
  const [exp,payload,sig]=parts;
  if(!exp||!payload||!sig||Number(exp)<Date.now())return undefined;
  const want=createHmac("sha256",secret()||"dev-only-change-me").update(`${id}.${exp}.${payload}`).digest("hex");
  try{if(!timingSafeEqual(Buffer.from(sig),Buffer.from(want)))return undefined;}catch{return undefined;}
  if(payload==="-")return null;
  try{const d=JSON.parse(Buffer.from(payload,"base64url").toString("utf8")) as {n?:unknown;e?:unknown};return{name:typeof d.n==="string"?d.n:"",email:typeof d.e==="string"?d.e:""};}catch{return null;}
}
export function validResourceToken(id:string,token:string){return readResourceToken(id,token)!==undefined;}

export async function listResourcesAdmin():Promise<{resources:Resource[];error:string|null}>{if(!firebaseConfigured)return{resources:[],error:"Firebase is not configured on the server (missing FIREBASE_* env vars), so resources cannot be loaded."};try{const snap=await adminDb().collection("resources").get();return{resources:snap.docs.map(x=>map(x.id,x.data())).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title)),error:null};}catch(e){const code=(e as {code?:string})?.code;return{resources:[],error:`Could not load resources from Firestore${code?` (${code})`:""}. Check Firebase env vars / service account permissions, then refresh.`};}}
