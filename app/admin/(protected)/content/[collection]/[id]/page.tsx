import {duplicateDraft} from "../../duplicate-actions";
import {canDuplicate} from "@/lib/draft-copy";
import {Card,btnLight} from "@/components/admin/ui";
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
  return <>{canDuplicate(collection)&&<Card className="mb-4 p-4"><form action={duplicateDraft} className="flex flex-wrap items-center justify-between gap-3"><input type="hidden" name="collection" value={collection}/><input type="hidden" name="id" value={id}/><p className="text-sm text-[#616161]">Copy this record into a new unpublished draft. Gallery photos are not duplicated.</p><button className={btnLight}>Duplicate as draft</button></form></Card>}<ItemForm collectionKey={collection} cfg={cfg} id={id} title={cfg.listLabel(data) || cfg.singular} values={data} error={error} saved={saved} /></>;
}
