import { SiteText } from "@/components/edit/SiteText";
import { getActivities } from "@/lib/activities";
import { PageSection } from "@/components/layout/PageParts";
import { Button } from "@/components/ui/button";
import { ActivityCards } from "./ActivityCards";

export async function ActivitiesPreview() {
  const items = (await getActivities()).filter(a => a.featured).slice(0, 3);
  if (!items.length) return null;
  return <PageSection id="activities-heading" title={<SiteText name="copy_home_activities_events_activities" />}>
    <p className="mb-6 text-sm text-muted"><SiteText name="copy_home_activities_beyond_the_classroom_sharing_knowledge_building_connec" /></p>
    <ActivityCards items={items} />
    <div className="mt-8"><Button href="/activities" data-cta="home-activities"><SiteText name="copy_home_activities_view_all_activities" /></Button></div>
  </PageSection>;
}
