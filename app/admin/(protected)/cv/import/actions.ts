"use server";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { importCollections, planImport, isOldMilestone, resumeProfile, type Snapshot } from "@/lib/resume-import";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
export async function importResume(form:FormData):Promise<{error?:string}|void> {
  await requireAdmin();
  if(form.get("confirm")!=="on") return {error:"Confirm that the preview has been reviewed."};
  const db=adminDb();
  let result:{added:number;skipped:number;profile:number};
  try {
    result=await db.runTransaction(async tx=>{
      const profileRef=db.collection("profile").doc("main");
      const [profile,...lists]=await Promise.all([tx.get(profileRef),...importCollections.map(c=>tx.get(db.collection(c)))] as const);
      const snapshot=Object.fromEntries(importCollections.map((c,i)=>[c,lists[i].docs.map(d=>({id:d.id,data:d.data()}))])) as Snapshot;
      const plan=planImport(snapshot), added=plan.filter(r=>r.status==="add" && (!isOldMilestone(r) || form.get("milestone")==="on"));
      const patch:Record<string,string>={};
      if(form.get("profile") === "on") for(const [k,v] of Object.entries(resumeProfile)) if(profile.get(k)===undefined || profile.get(k)===null || profile.get(k)==="") patch[k]=v;
      for(const r of added) tx.create(db.collection(r.collection).doc(r.id),{...r.data,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
      if(Object.keys(patch).length) tx.set(profileRef,patch,{merge:true});
      return {added:added.length,skipped:plan.length-added.length,profile:Object.keys(patch).length};
    });
  } catch(e) { console.error("Resume import failed",e); return {error:"Import failed. No partial transaction was committed. Reload and try again."}; }
  revalidatePath("/","layout");
  redirect(`/admin/cv/import?added=${result.added}&skipped=${result.skipped}&profile=${result.profile}`);
}
