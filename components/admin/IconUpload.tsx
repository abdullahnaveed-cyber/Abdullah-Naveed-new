"use client";

import { useState } from "react";

type Props = {
  value?: string | null;
  onChange: (url: string | null) => void;
  upload: (file: File) => Promise<string>;
};

const ACCEPT_TYPES = ["image/svg+xml", "image/png"];
const MAX_BYTES = 200 * 1024; // 200KB

export function IconUpload({ value, onChange, upload }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    if (!ACCEPT_TYPES.includes(file.type)) {
      setError("Sirf SVG ya PNG upload karein.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("File 200KB se chhoti honi chahiye.");
      return;
    }

    setBusy(true);
    try {
      const url = await upload(file);
      onChange(url);
    } catch {
      setError("Upload nahi ho saka, dobara try karein.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">Icon (SVG ya PNG)</label>

      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-lg border bg-white">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-7 w-7 object-contain" />
          ) : (
            <span className="text-xs text-gray-400">None</span>
          )}
        </div>

        <input
          type="file"
          accept=".svg,.png,image/svg+xml,image/png"
          onChange={handleFile}
          disabled={busy}
          className="text-sm"
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-sm text-red-600 hover:underline"
          >
            Remove
          </button>
        )}
      </div>

      {busy && <p className="text-sm text-gray-500">Uploading...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
