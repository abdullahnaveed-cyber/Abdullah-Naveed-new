import { adminDb } from "@/lib/firebase-admin";
import { aboutRoles } from "@/data/about";

export type RoleItem = { org: string; role: string; note: string; start: string; end: string; details: string[] };
export type Roles = { current: RoleItem[]; past: RoleItem[] };

const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : 0);
const lines = (v: unknown) => str(v).split(/\n+/).map((x) => x.trim()).filter(Boolean);

const fromStatic = (r: { org: string; role: string; note: string }): RoleItem => ({ ...r, start: "", end: "", details: [] });

export async function getRoles(): Promise<Roles> {
  try {
    const snap = await adminDb().collection("roles").get();
    const rows = snap.docs
      .map((doc) => doc.data())
      .sort((a, b) => num(a.order) - num(b.order))
      .filter((d) => str(d.org))
      .map((d) => ({
        group: str(d.group),
        item: { org: str(d.org), role: str(d.role), note: str(d.note), start: str(d.start), end: str(d.end), details: lines(d.details) } satisfies RoleItem,
      }));

    const current = rows.filter((r) => r.group !== "past").map((r) => r.item);
    const past = rows.filter((r) => r.group === "past").map((r) => r.item);

    if (current.length === 0 && past.length === 0) {
      return { current: aboutRoles.current.map(fromStatic), past: aboutRoles.past.map(fromStatic) };
    }
    return { current, past };
  } catch (err) {
    console.error("roles load nahi hue:", err);
    return { current: aboutRoles.current.map(fromStatic), past: aboutRoles.past.map(fromStatic) };
  }
}
