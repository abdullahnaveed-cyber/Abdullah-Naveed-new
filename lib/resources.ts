// Free resources / lead magnets — server only. Files live in the same private
// Supabase bucket as books; downloads stream through /api/resources/file.
import { createHmac, timingSafeEqual } from "crypto";
import { adminDb, firebaseConfigured } from "./firebase-admin";
export type Resource = { id:string; title:string; description:string; category:string; coverUrl:string; filePath:string; externalUrl:string; gated:boolean; published:boolean; isLeadMagnet:boolean; order:number };
const s=(v:unknown)=>typeof v==="string"?v:"";
function map(id:string,d:Record<string,unknown>):Resource{return{id,title:s(d.title),description:s(d.description),category:s(d.category),coverUrl:s(d.coverUrl),filePath:s(d.filePath),externalUrl:s(d.externalUrl),gated:d.gated!==false,published:d.published===true,isLeadMagnet:d.isLeadMagnet===true,order:typeof d.order==="number"?d.order:0};}
export async function listResources(publishedOnly=true):Promise<Resource[]>{if(!firebaseConfigured)return[];try{const snap=await adminDb().collection("resources").get();return snap.docs.map(x=>map(x.id,x.data())).filter(r=>(!publishedOnly||r.published)).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title));}catch{return[];}}
export async function getResource(id:string):Promise<Resource|null>{if(!firebaseConfigured||!/^[A-Za-z0-9_-]{1,80}$/.test(id))return null;try{const d=await adminDb().collection("resources").doc(id).get();return d.exists?map(d.id,d.data()??{}):null;}catch{return null;}}
export async function getLeadMagnet():Promise<Resource|null>{const all=await listResources(true);return all.find(r=>r.isLeadMagnet&&(r.filePath||r.externalUrl))??null;}
const secret=()=>process.env.RESOURCE_SECRET||process.env.BOOKS_SESSION_SECRET||"";
export function resourceToken(id:string){const exp=Date.now()+3600000;const sig=createHmac("sha256",secret()||"dev-only-change-me").update(`${id}.${exp}`).digest("hex");return `${exp}.${sig}`;}
export function validResourceToken(id:string,token:string){const [exp,sig]=token.split(".");if(!exp||!sig||Number(exp)<Date.now())return false;const want=createHmac("sha256",secret()||"dev-only-change-me").update(`${id}.${exp}`).digest("hex");try{return timingSafeEqual(Buffer.from(sig),Buffer.from(want));}catch{return false;}}

export async function listResourcesAdmin():Promise<{resources:Resource[];error:string|null}>{if(!firebaseConfigured)return{resources:[],error:"Firebase is not configured on the server (missing FIREBASE_* env vars), so resources cannot be loaded."};try{const snap=await adminDb().collection("resources").get();return{resources:snap.docs.map(x=>map(x.id,x.data())).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title)),error:null};}catch(e){const code=(e as {code?:string})?.code;return{resources:[],error:`Could not load resources from Firestore${code?` (${code})`:""}. Check Firebase env vars / service account permissions, then refresh.`};}}
