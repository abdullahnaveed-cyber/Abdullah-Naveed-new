import { requireAdmin } from "@/lib/admin-auth";
import { getHomeLayout } from "@/lib/home-layout";
import { HomeLayoutEditor } from "@/components/admin/HomeLayoutEditor";
import { PageHeader, btnLight } from "@/components/admin/ui";

export default async function HomeLayoutPage() {
  await requireAdmin();
  const layout = await getHomeLayout();
  return (
    <>
      <PageHeader
        title="Home page layout"
        actions={<a href="/" target="_blank" rel="noopener noreferrer" className={btnLight}>View site</a>}
      />
      <p className="mb-5 max-w-2xl text-sm text-[#616161]">Drag a section to change its position. Hidden sections stay in the list, but visitors won&rsquo;t see them.</p>
      <HomeLayoutEditor initial={layout} />
    </>
  );
}
