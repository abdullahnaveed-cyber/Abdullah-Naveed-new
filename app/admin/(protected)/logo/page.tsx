import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { ImageInput } from "@/components/admin/imageinput";

async function saveLogo(formData: FormData) {
  "use server";
  await requireAdmin();
  const logo = String(formData.get("logoUrl") ?? "");
  // Sirf image data URL ya https link accept karein
  const valid = logo.startsWith("data:image/") || logo.startsWith("https://");
  await adminDb().collection("settings").doc("site").set(
    { logoUrl: valid ? logo : "", updatedAt: FieldValue.serverTimestamp() },
    { merge: true },
  );
  revalidatePath("/", "layout");
}

export default async function LogoPage() {
  await requireAdmin();
  const snap = await adminDb().collection("settings").doc("site").get();
  const current = (snap.data()?.logoUrl as string | undefined) ?? "";

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Logo</h1>
      <form action={saveLogo} className="space-y-5 rounded-xl border border-[#e3e3e3] bg-white p-5">
        <ImageInput
          name="logoUrl"
          label="Site logo"
          defaultValue={current}
          keepAlpha
          maxChars={250_000}
          help="Transparent PNG best hai. Footer ke dark background ke liye safed logo behtar rahega."
        />
        <button type="submit" className="rounded-lg bg-[#1a1d21] px-5 py-2 text-sm text-white">
          Save logo
        </button>
      </form>
    </div>
  );
}
