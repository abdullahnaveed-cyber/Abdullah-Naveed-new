import { notFound } from "next/navigation";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/admin-auth";
import { collections } from "@/lib/admin-collections";
import { ItemForm } from "@/components/admin/ItemForm";

export default async function EditItem({ params, searchParams }: { params: Promise<{ collection: string; id: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireAdmin();
  const { collection, id } = await params;
  const cfg = collections[collection];
  if (!cfg || !/^[A-Za-z0-9_-]{1,80}$/.test(id)) notFound();
  const doc = await adminDb().collection(collection).doc(id).get();
  if (!doc.exists) notFound();
  const data = doc.data() as Record<string, unknown>;
  const { error, saved } = await searchParams;
  return <ItemForm collectionKey={collection} cfg={cfg} id={id} title={cfg.listLabel(data) || cfg.singular} values={data} error={error} saved={saved} />;
}
