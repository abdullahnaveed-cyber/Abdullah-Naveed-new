import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { Badge, Card, Notice, PageHeader, btnDark, btnLight } from '@/components/admin/ui';
import { ProfitCalculator } from '@/components/calculator/ProfitCalculator';
import { saveProfitVisibility } from './actions';
export const dynamic = 'force-dynamic';
export default async function ProfitCalculatorAdmin({searchParams}:{searchParams:Promise<{saved?:string;error?:string}>}) {
  await requireAdmin();
  const query = await searchParams;
  let visible = false, available = firebaseConfigured;
  if (available) { try { visible = (await adminDb().collection('pages').doc('profit-calculator').get()).data()?.visible === true; } catch { available = false; } }
  return <>
    <PageHeader title="Profit Calculator" badges={<Badge tone={!available?'warning':visible?'success':'neutral'}>{!available?'Unavailable':visible?'Public':'Hidden'}</Badge>} actions={visible?<Link href="/profit-calculator" className={btnLight}>View public page</Link>:undefined}/>
    {query.saved && available && <Notice kind="success">Visibility saved.</Notice>}
    {(query.error || !available) && <Notice kind="error">{!available?'Visibility storage unavailable. The public page is blocked if its visibility cannot be read.':'Could not save or refresh visibility. Check the current status.'}</Notice>}
    <Card className="mb-6 p-5"><h2 className="text-base font-semibold">Public visibility</h2><p className="my-3 text-sm text-[#616161]">Hidden by default. Publishing adds a footer link and allows search indexing on indexable environments. Hiding blocks new public requests to the calculator, including direct URLs.</p>
      <form action={saveProfitVisibility} className="flex flex-wrap items-center gap-3"><button type="submit" name="visible" value="true" disabled={!available || visible} className={btnDark}>Make visible</button><button type="submit" name="visible" value="false" disabled={!available || !visible} className={btnLight}>Hide from public</button></form>
    </Card>
    <p className="mb-4 text-sm font-medium text-[#616161]">Private preview — calculations do not save any business data.</p><ProfitCalculator />
  </>;
}
