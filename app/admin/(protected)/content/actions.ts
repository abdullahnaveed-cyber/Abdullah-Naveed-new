"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { isCalendarDate } from "@/lib/admin-dates";
import { collections } from "@/lib/admin-collections";
import { publicHttps } from "@/lib/activities";
import { slugify } from "@/lib/slug";
import { hasRecordSeo, validateSeoInput } from "@/lib/seo-fields";
import { testimonialVideo } from "@/lib/testimonial-video";
import { safeLink } from "@/lib/home-content";
import { parseServiceAnswers, serviceReferences } from "@/lib/service-answers";
import { updateApprovedTestimonial } from "@/lib/testimonial-privacy-management";
import { recoverable, recoveryId, saveVersioned, archiveContent } from "@/lib/content-recovery";
import { isRichKey, legacyPublicFields, decodeRich, serializeRich, plainBody, markdownMirror, legacyBlocks } from "@/lib/rich-content";

const ID = /^[A-Za-z0-9_-]{1,80}$/;
const MAX_IMAGE_CHARS = 700_000;
type Result = { error?: string } | void;

export async function saveItem(formData: FormData): Promise<Result> {
  const actor = await requireAdmin();
  const key = String(formData.get("collection") ?? "");
  const cfg = collections[key];
  if (!cfg || !Object.prototype.hasOwnProperty.call(collections, key)) return { error: "Unknown content type." };
  const editId = String(formData.get("id") ?? "");
  if (editId && !ID.test(editId)) return { error: "Invalid record ID." };

  const col = adminDb().collection(key);
  const data: Record<string, string | number | boolean> = {};
  const richEditor = isRichKey(key) && formData.get('richEditor') === '1';
  const legacyFields = richEditor && isRichKey(key) ? legacyPublicFields[key] : [];
  let previous: Record<string, unknown> | undefined;
  if(editId && (richEditor || cfg.fields.some(f=>f.name==='iconUrl') || key==='courses')) {
    try {const snap=await col.doc(editId).get();if(!snap.exists)return {error:'Record not found. Reload the list.'};previous=snap.data();}
    catch{return {error:'Could not load the saved record. Please try again.'};}
  }
  const existingIcon = previous?.iconUrl;
  if(richEditor && isRichKey(key)) {
    const submitted = formData.get('richBody');
    if(typeof submitted!=='string')return {error:'Invalid description submission.'};
    if(submitted) {
      const blocks=decodeRich(submitted);
      if(blocks===null)return {error:'Invalid or oversized description. Review the content and try again.'};
      const plain=plainBody(blocks);
      if((key==='posts'||key==='activities')&&!plain.trim())return {error:'Description is required.'};
      data.richBody=serializeRich(blocks);
      // Maintain legacy required text for downstream readers, indexing and exports.
      if(key==='posts') {const mirror=markdownMirror(blocks);if(mirror.length>50000)return {error:'Article exceeds 50,000 text characters.'};data.content=mirror;}
      if(key==='activities') {if(plain.length>20000)return {error:'Activity description exceeds 20,000 text characters.'};data.description=plain;}
    } else if ((key==='posts'||key==='activities') && (!previous || !plainBody(legacyBlocks(key,previous)).trim())) return {error:'Description is required.'};
  }
  for (const f of cfg.fields) {
    if (editId && f.readonlyOnEdit) continue;
    // The new unified editor never erases old structured fields. Existing non-CMS callers retain their original contract.
    if (richEditor && legacyFields.includes(f.name)) continue;
    if(editId&&key==='services'&&['expertInsight','keyTakeaways','serviceReferences','serviceAnswers'].includes(f.name)&&!formData.has(f.name))continue;
    if (f.name === "seoTitle" || f.name === "seoDescription") continue;
    const raw = formData.get(f.name);
    if (f.type === "checkbox") { data[f.name] = raw === "on"; continue; }
    if (f.type === "image") {
      const img = typeof raw === "string" ? raw : "";
      if (f.name === "iconUrl" && img && img === existingIcon) continue;
      if (img && !/^data:image\/(jpeg|png|webp);base64,/.test(img)) return { error: `${f.label} must be a JPG, PNG or WebP image.` };
      if (f.required && !img) return { error: `${f.label} is required.` };
      if (img.length > (f.maxImageChars ?? MAX_IMAGE_CHARS)) return { error: `${f.label} is too large. Please use a smaller picture.` };
      data[f.name] = img;
      continue;
    }
    const v = typeof raw === "string" ? raw.trim() : "";
    if (f.type === "select" && v && !(f.options ?? []).includes(v)) return { error: `${f.label} is not a valid choice.` };
    if (f.type === "number") { const n = Number(v); data[f.name] = v && Number.isFinite(n) ? n : 0; continue; }
    if (f.required && !v) return { error: `${f.label} is required.` };
    if (f.max && v.length > f.max) return { error: `${f.label} is too long (max ${f.max} characters).` };
    if (f.type === "date" && v && !isCalendarDate(v)) return { error: `${f.label} must be a valid date.` };
    if (f.pattern && v && !f.pattern.test(v)) return { error: f.patternMessage ?? `${f.label} is not valid.` };
    if ((key === "activities" || key === "certifications") && v && (f.name === "link" || f.name === "videoUrl") && !publicHttps(v)) return { error: `${f.label} must be a valid HTTPS URL.` };
    if ((key === "affiliations" || key === "testimonials") && v && (f.name === "href" || f.name === "videoUrl") && !publicHttps(v)) return { error: `${f.label} must be a valid HTTPS URL.` };
    if (key === "work" && f.name === "href" && v && !safeLink(v)) return { error: "Project website must be a safe link." };
    data[f.name] = v;
  }
  if (key === "services" && !richEditor) {
    const answers=parseServiceAnswers(data.serviceAnswers);if(answers.error)return {error:answers.error};
    const raw=String(data.serviceReferences??'').split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
    const refs=serviceReferences(data.serviceReferences);
    if(refs.length!==new Set(raw).size||refs.length>20)return {error:'Use up to 20 valid HTTPS reference links, one per line.'};
    if('serviceReferences' in data)data.serviceReferences=refs.join('\n');
  }
  if (key === "testimonials") {
    if (editId.startsWith("submission-") && data.image) {
      try {
        const original = (await adminDb().collection("testimonialSubmissions").doc(editId.slice("submission-".length)).get()).data();
        if (!original || original.photoPrivate === true) return { error: "This testimonial's photo is private or its publication consent cannot be verified. Remove the picture before saving." };
      } catch { return { error: "Could not verify photo publication permission. Please try again." }; }
    }
    if (data.videoUrl && !testimonialVideo(data.videoUrl)) return { error: "Enter a valid public HTTPS video link." };
    if (!data.quote && !testimonialVideo(data.videoUrl)) return { error: "Enter testimonial text or a valid video link." };
  }
  const seo = validateSeoInput(formData, hasRecordSeo(key));
  if (seo.error) return { error: seo.error };
  Object.assign(data, seo.data);
  if (key === "activityPhotos" && !(await adminDb().collection("activities").doc(String(data.activitySlug)).get()).exists) {
    return { error: "Save the activity before adding gallery photos. Check its URL slug." };
  }
  if (richEditor && Buffer.byteLength(JSON.stringify({...previous,...data}), 'utf8')>820_000) return {error:'This record is too large to save safely. Reduce image sizes or shorten the description.'};
  if (cfg.fields.some(f => f.name === "iconUrl") || key === "activityPhotos") {
    if (Buffer.byteLength(JSON.stringify({...data, ...(typeof existingIcon === "string" && !("iconUrl" in data) ? {iconUrl:existingIcon} : {})}), "utf8") > 900_000) return { error: "This record is too large. Please reduce image sizes." };
  }
  if (key === "courses") {
    const previousSlug = typeof previous?.slug === "string" && previous.slug ? previous.slug : slugify(String(previous?.title ?? ""));
    const slug = String(data.slug || previousSlug || slugify(String(data.title ?? "")));
    if (!/^[a-z0-9-]{1,120}$/.test(slug)) return { error: "Course web address must use lowercase letters, numbers and hyphens." };
    const existing = await col.get();
    const duplicate = existing.docs.some((doc) => {
      const item = doc.data();
      const itemSlug = (typeof item.slug === "string" && item.slug) || slugify(String(item.title ?? "")) || doc.id;
      return doc.id !== editId && itemSlug === slug;
    });
    if (duplicate) return { error: "This course web address is already in use. Choose a different one." };
    data.slug = slug;
  }
  let dest: string;
  try {
    if (editId) {
      if (key === "testimonials" && editId.startsWith("submission-")) await updateApprovedTestimonial(editId,data);
      else if (recoverable(key) && recoveryId(editId)) await saveVersioned(key, editId, data, actor.uid);
      else await col.doc(editId).set({ ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      dest = `/admin/content/${key}/${editId}`;
    } else if (cfg.idField) {
      const id = String(data[cfg.idField]);
      if (!ID.test(id)) return { error: "Invalid slug. Use lowercase letters, numbers and hyphens." };
      const ref = col.doc(id);
      if ((await ref.get()).exists) return { error: `A ${cfg.singular} with "${id}" already exists. Change the slug.` };
      try {
        await ref.create({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      } catch (err) {
        if ((err as { code?: number }).code === 6) return { error: `A ${cfg.singular} with "${id}" already exists. Change the slug.` };
        throw err;
      }
      dest = `/admin/content/${key}/${id}`;
    } else {
      const ref = await col.add({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      dest = `/admin/content/${key}/${ref.id}`;
    }
  } catch (error) {
    console.error("Content save failed", error);
    return { error: "Could not save this record. Please check your connection and try again." };
  }
  revalidatePath("/", "layout");
  if (key !== "cv" && formData.get("saveIntent") === "another") {
    redirect(`/admin/content/${key}/new?saved=1&fresh=${encodeURIComponent(dest.split("/").pop() || "")}`);
  }
  redirect(`${dest}?saved=1`);
}

export async function deleteItem(formData: FormData) {
  const actor = await requireAdmin();
  const key = String(formData.get("collection") ?? "");
  const id = String(formData.get("id") ?? "");
  if (!Object.prototype.hasOwnProperty.call(collections,key) || !ID.test(id)) return;
  if (key === "activities") {
    const photos = await adminDb().collection("activityPhotos").where("activitySlug", "==", id).limit(1).get();
    if (!photos.empty) redirect(`/admin/content/activities/${id}?error=${encodeURIComponent("Remove this activity's gallery photos in Activity gallery before deleting it.")}`);
  }
  if (recoverable(key) && recoveryId(id)) {
    try { await archiveContent(key,id,actor.uid); } catch { redirect(`/admin/content/${key}/${id}?error=${encodeURIComponent("Could not move this record to recovery. Check gallery links or record size.")}`); }
    revalidatePath("/", "layout");
    redirect(`/admin/content/${key}?saved=${encodeURIComponent("Moved to Content recovery.")}`);
  }
  await adminDb().collection(key).doc(id).delete();
  revalidatePath("/", "layout");
  redirect(`/admin/content/${key}?saved=${encodeURIComponent("Deleted.")}`);
}
