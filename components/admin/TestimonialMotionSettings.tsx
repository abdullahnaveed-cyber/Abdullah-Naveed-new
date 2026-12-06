import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { readTestimonialPauseOnHover, testimonialMotionDocument } from "@/lib/testimonial-motion";
import { Card, CardHeader, btnDark } from "./ui";

const settingsPath = "/admin/content/testimonials";
async function saveMotion(formData: FormData) {
  "use server";
  await requireAdmin();
  const value = formData.get("pauseOnHover");
  if (value !== null && value !== "on") redirect(`${settingsPath}?error=Invalid+testimonial+motion+setting`);
  try {
    await adminDb().collection("settings").doc(testimonialMotionDocument).set({ pauseOnHover: value === "on", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  } catch (error) {
    console.error("Testimonial motion settings save failed", error);
    redirect(`${settingsPath}?error=Could+not+save+testimonial+motion+setting`);
  }
  revalidatePath("/", "layout");
  redirect(`${settingsPath}?saved=Testimonial+animation+settings+saved`);
}

export async function TestimonialMotionSettings() {
  await requireAdmin();
  const enabled = await readTestimonialPauseOnHover();
  return <Card className="mb-5">
    <CardHeader title="Testimonial animation" />
    <form action={saveMotion} className="space-y-4 p-4 sm:p-5">
      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-[#e5e5e8] bg-white p-4">
        <span className="min-w-0"><span className="block text-sm font-semibold text-[#1a1d21]">Pause testimonials on hover</span><span className="mt-1 block text-xs leading-relaxed text-[#616161]">When enabled, hovering over any testimonial card pauses both rows. Moving the pointer away resumes the animation.</span></span>
        <span className="relative inline-flex shrink-0 items-center"><input type="checkbox" name="pauseOnHover" value="on" defaultChecked={enabled} className="peer sr-only" /><span aria-hidden="true" className="h-7 w-12 rounded-full bg-[#a3a3a3] transition-colors peer-checked:bg-[#267447] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#267447]"/><span aria-hidden="true" className="pointer-events-none absolute left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5"/></span>
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-[#616161]">Saved setting: <strong>{enabled ? "ON" : "OFF"}</strong> · Applies to business and student testimonials across the website.</p><button type="submit" className={btnDark}>Save animation settings</button></div>
      <p className="text-xs text-[#616161]">Review and video dialogs always pause background motion. Reduced-motion preferences and keyboard access remain supported.</p>
    </form>
  </Card>;
}
