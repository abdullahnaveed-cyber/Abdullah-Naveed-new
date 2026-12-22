"use client";
import { useState } from "react";
export function ResourceUpload({ id }: { id: string }) {
  const [msg, setMsg] = useState("");
  async function upload(file: File | undefined) {
    if (!file) return; setMsg("Uploading…");
    const fd = new FormData(); fd.set("id", id); fd.set("file", file);
    const res = await fetch("/api/admin/resources/upload", { method: "POST", body: fd }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setMsg(res?.ok ? "Uploaded. Refresh to see the saved path." : `Upload failed: ${data?.error || res?.status || "network"}`);
  }
  return <label className="grid gap-1 text-sm font-semibold">Resource PDF<input type="file" accept="application/pdf" onChange={e => upload(e.target.files?.[0])} className="text-sm" />{msg && <span role="status" className="text-xs font-normal">{msg}</span>}</label>;
}
