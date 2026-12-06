import { cache } from "react";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";

// Deliberately separate from global site copy and theme settings.
export const testimonialMotionDocument = "testimonialMotion";
export function readPauseFlag(value: unknown): boolean { return value === true; }
export const readTestimonialPauseOnHover = cache(async (): Promise<boolean> => {
  if (!firebaseConfigured) return false;
  try {
    const snap = await adminDb().collection("settings").doc(testimonialMotionDocument).get();
    return readPauseFlag(snap.data()?.pauseOnHover);
  } catch (error) {
    console.error("Testimonial motion settings unavailable", error);
    return false;
  }
});
