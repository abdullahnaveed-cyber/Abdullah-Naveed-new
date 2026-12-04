import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { collections } from "@/lib/admin-collections";
import { ItemForm } from "@/components/admin/ItemForm";

export default async function NewItem({ params, searchParams }: { params: Promise<{ collection: string }>; searchParams: Promise<{ error?: string; saved?: string; fresh?: string }> }) {
  await requireAdmin();
  const { collection } = await params;
  const { error, saved, fresh } = await searchParams;
  const cfg = collections[collection];
  if (!cfg || !Object.prototype.hasOwnProperty.call(collections, collection)) notFound();

  return (
    <ItemForm
      key={`${collection}:${fresh || "new"}`}
      collectionKey={collection}
      cfg={cfg}
      title={`New ${cfg.singular}`}
      values={{}}
      error={error}
      saved={saved === "1" && fresh ? saved : undefined}
    />
  );
}
