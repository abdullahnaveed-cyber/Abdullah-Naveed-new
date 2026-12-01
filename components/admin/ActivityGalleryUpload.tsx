"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { compress } from "./ImageInput";
import { uploadActivityPhoto } from "@/app/admin/(protected)/content/activity-gallery-actions";
import { Card, CardHeader, btnDark } from "./ui";

export function ActivityGalleryUpload({ slug }: { slug: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  async function upload() {
    const files = Array.from(input.current?.files ?? []);
    if (!files.length || busy) return;
    if (files.length > 20) { setStatus("Choose up to 20 photos at a time."); return; }
    setBusy(true);
    let added = 0, skipped = 0;
    const errors: string[] = [];
    try {
      for (const [i, file] of files.entries()) {
        setStatus(`Uploading ${i + 1} of ${files.length}…`);
        try {
          if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Choose JPG, PNG or WebP.");
          const image = await compress(file, 1200, 700_000, false);
          const result = await uploadActivityPhoto(slug, image);
          if (result.error) throw new Error(result.error);
          if (result.added) added++; else skipped++;
        } catch (err) { errors.push(`${file.name}: ${err instanceof Error ? err.message : "Upload failed"}`); }
      }
      setStatus(`${added} added, ${skipped} duplicates skipped, ${errors.length} failed.${errors.length ? "\n" + errors.join("\n") : ""}`);
      if (input.current) input.current.value = "";
    } finally { setBusy(false); }
  }
  return <Card className="mt-6"><CardHeader title="Photo gallery" /><div className="space-y-3 p-5">
    <p className="text-sm text-[#616161]">Select up to 20 photos per batch. Photos are compressed and saved individually. Only upload photos you have permission to publish.</p>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} className="block w-full text-sm" aria-label="Gallery photos" />
    <button type="button" onClick={upload} disabled={busy} className={btnDark}>{busy ? "Uploading…" : "Upload photos"}</button>
    <p role="status" className="whitespace-pre-line break-words text-sm">{status}</p>
    <Link href="/admin/content/activityPhotos" className="text-sm underline">Manage gallery photos, captions and order</Link>
  </div></Card>;
}
