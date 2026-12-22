import { requireAdmin } from "@/lib/admin-auth";
import { aiProviderStatus } from "@/lib/ai-assistant";
import { AiAssistantClient } from "@/components/admin/AiAssistantClient";
export const dynamic = "force-dynamic";
export default async function AiAssistantPage() {
  await requireAdmin();
  return <div className="grid gap-6">
    <div><h1 className="text-2xl font-bold">AI Assistant</h1>
      <p className="mt-1 max-w-3xl text-sm text-[#5d6573]">ChatGPT, Gemini aur Claude — apni API keys se, seedha backend ke andar. Blog drafts, FAQs, course/book descriptions, captions, SEO aur enquiry replies ke liye. Muse (Dash) chat ke through kaam karta hai, backend plugin ke tor par nahi.</p></div>
    <AiAssistantClient providers={aiProviderStatus()} />
  </div>;
}
