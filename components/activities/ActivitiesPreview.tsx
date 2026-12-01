import { getActivities } from "@/lib/activities";
import { PageSection } from "@/components/layout/PageParts";
import { Button } from "@/components/ui/button";
import { ActivityCards } from "./ActivityCards";

export async function ActivitiesPreview() {
  const items = (await getActivities()).filter(a => a.featured).slice(0, 3);
  if (!items.length) return null;
  return <PageSection id="activities-heading" title="Events & Activities">
    <p className="mb-6 text-muted">Beyond the classroom — sharing knowledge, building connections and empowering communities.</p>
    <ActivityCards items={items} />
    <div className="mt-6 text-center"><Button href="/activities" data-cta="home-activities">View All Activities</Button></div>
  </PageSection>;
}
