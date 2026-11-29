import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { collections } from "@/lib/admin-collections";
import { ItemForm } from "@/components/admin/ItemForm";

export default async function NewItem({ params, searchParams }: { params: Promise<{ collection: string }>; searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { collection } = await params;
  const { error } = await searchParams;
  const cfg = collections[collection];
  if (!cfg) notFound();

  return (
    <ItemForm
      collectionKey={collection}
      cfg={cfg}
      title={`New ${cfg.singular}`}
      values={{}}
      error={error}
    />
  );
}
