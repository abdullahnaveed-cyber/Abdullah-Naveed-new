import { getVerificationFile, verificationProvider } from '@/lib/integration-files';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'X-Robots-Tag':'noindex'};
export async function GET(_request:Request,{params}:{params:Promise<{filename:string}>}) {
  const {filename}=await params;
  if(!verificationProvider(filename))return new Response('Not found',{status:404,headers});
  try {
    const file=await getVerificationFile(filename);
    if(!file)return new Response('Not found',{status:404,headers});
    return new Response(file.content,{headers:{...headers,'Content-Type':file.provider==='google'?'text/html; charset=utf-8':'application/xml; charset=utf-8'}});
  } catch {return new Response('Temporarily unavailable',{status:503,headers});}
}
