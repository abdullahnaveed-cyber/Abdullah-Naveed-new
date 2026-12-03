"use client";
import { MediaPicker } from "./MediaPicker";
import { useRef, useState, type ChangeEvent } from "react";

// Shrinks the picture so it fits inside a Firestore document. Photos become JPEG; with keepAlpha (logo, icon)
// the picture stays PNG/WebP so transparent backgrounds survive.
export function compress(file: File, maxSide: number, maxChars: number, keepAlpha: boolean): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) { URL.revokeObjectURL(url); return reject(new Error("This browser can't process images.")); }
      if (!keepAlpha) {
        ctx.fillStyle = "#ffffff"; // transparent PNGs would turn black as JPEG otherwise
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      if (keepAlpha) {
        let png = canvas.toDataURL("image/png");
        let q = 0.9;
        while (png.length > maxChars && q > 0.4) { png = canvas.toDataURL("image/webp", q); q -= 0.1; }
        if (png.length > maxChars) reject(new Error("Image is still too large. Please choose a simpler or smaller picture."));
        else resolve(png);
        return;
      }
      let quality = 0.85;
      let out = canvas.toDataURL("image/jpeg", quality);
      while (out.length > maxChars && quality > 0.45) {
        quality -= 0.1;
        out = canvas.toDataURL("image/jpeg", quality);
      }
      if (out.length > maxChars) reject(new Error("Image is still too large. Please choose a simpler or smaller picture."));
      else resolve(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image.")); };
    img.src = url;
  });
}

export function ImageInput({ name, label, defaultValue, help, maxSide = 1200, maxChars = 700_000, keepAlpha = false, onValueChange, library = false }: {
  name: string;
  label: string;
  defaultValue: string;
  help?: string;
  maxSide?: number;
  maxChars?: number;
  keepAlpha?: boolean;
  library?: boolean;
  onValueChange?: (value: string) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Please choose an image file."); return; }
    setBusy(true); setError("");
    try {
      const next = await compress(file, maxSide, maxChars, keepAlpha);
      setValue(next); onValueChange?.(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process this image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={root} data-image-processing={busy ? "true" : undefined}>
      <p className="mb-1.5 block text-sm font-medium text-[#1a1d21]">{label}</p>
      {value && <img src={value} alt="" className="mb-2 h-32 w-auto rounded-lg border border-[#e3e3e3] bg-white object-contain p-1" />}
      <input type="file" accept="image/*" onChange={onFile} disabled={busy} className="block w-full text-sm" />
      {library && <MediaPicker disabled={busy} onSelect={next=>{if(next.length>maxChars)throw new Error("Image too large for this field.");setValue(next);onValueChange?.(next);setError("");}}/>}
      <input type="hidden" name={name} value={value} />
      {value && (
        <button type="button" onClick={() => { setValue(""); onValueChange?.(""); root.current?.dispatchEvent(new Event("change", { bubbles: true })); }} className="mt-2 text-sm text-[#d72c0d] underline">Remove</button>
      )}
      {busy && <p className="mt-1 text-xs text-[#616161]">Processing image…</p>}
      {error && <p role="alert" className="mt-1 text-xs text-[#d72c0d]">{error}</p>}
      {help && <p className="mt-1.5 text-xs text-[#616161]">{help}</p>}
    </div>
  );
}
