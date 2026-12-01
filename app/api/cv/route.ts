import { getAdmin } from "@/lib/admin-auth";
import { getCvConfig, getCvData } from "@/lib/cv-data";
import { renderCvPdf } from "@/lib/cv-pdf";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = {"Cache-Control":"private, no-store, max-age=0", "X-Robots-Tag":"noindex, nofollow", "X-Content-Type-Options":"nosniff"};
export async function GET(req:Request) {
  const q = new URL(req.url).searchParams;
  try {
    const preview=q.get("preview")==="1";
    if(preview && !(await getAdmin())) return new Response("Not authorized",{status:401,headers});
    const config=await getCvConfig();
    if(!preview&&!config.publicEnabled)return new Response("CV unavailable",{status:404,headers});
    const data=await getCvData(config);
    const pdf=await renderCvPdf(data);
    return new Response(new Uint8Array(pdf),{headers:{...headers,"Content-Type":"application/pdf","Content-Disposition":`${q.get("inline")==="1"?"inline":"attachment"}; filename="Abdullah-Naveed-CV.pdf"`}});
  }catch(err){console.error("CV generation failed",err);return new Response("CV generation is temporarily unavailable. Please try again later.",{status:503,headers});}
}
