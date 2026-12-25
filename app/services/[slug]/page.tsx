import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getServicePage, getServicePages } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { SITE_URL } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { ArrowRight, ArrowUpRight } from "@/components/icons/FilledIcons";
import { decodeRich } from "@/lib/rich-content";
import { RichBody } from "@/components/content/RichBody";
import { blockText } from "@/lib/dynamic-page-policy";
import { slugify } from "@/lib/slug";
import styles from "../service.module.css";
export const dynamic = "force-dynamic";
type Props = {params: Promise<{slug:string}>};
export async function generateMetadata({params}:Props) {
  const service=await getServicePage((await params).slug);
  if(!service)return {robots:{index:false,follow:false}};
  const metadata=buildMetadata({title:service.title,description:service.text,path:service.detailPath,seo:service});
  return service.noindex?{...metadata,robots:{index:false,follow:true}}:metadata;
}
export default async function ServicePage({params}:Props) {
  const {slug}=await params;const service=await getServicePage(slug);
  if(!service)notFound();
  if(service.detailPath!==`/services/${slug}`)permanentRedirect(service.detailPath);
  const related=(await getServicePages()).filter(s=>s.id!==service.id && !s.noindex && ((s.consulting&&service.consulting)||(s.workWithMe&&service.workWithMe))).slice(0,3);
  const sections=[{id:"overview",title:"About this service",body:service.overview},{id:"audience",title:"Who this is for",body:service.audience},{id:"process",title:"How we work",body:service.process},{id:"insight",title:"Expert insight",body:service.expertInsight}].filter(s=>s.body.trim());
  const rich=decodeRich(service.richBody);
  const richHeadings=rich?.filter(b=>b.kind==='h2').map(b=>({id:slugify(blockText(b)),title:blockText(b)})).filter(x=>x.id)??[];
  const toc=richHeadings.filter((x,i)=>richHeadings.findIndex(y=>y.id===x.id)===i);
  const hasBody=rich!==null?rich.length>0:sections.length>0||service.deliverables.length>0||service.keyTakeaways.length>0||service.answers.length>0||service.references.length>0;
  // Thin records (title + short text only) still get a complete page built from
  // existing data: the description split into included points, a clearly
  // generic process, and next steps. No invented prices or results.
  const includedPoints=service.text.split(/(?<=[.!?])\s+/).map(v=>v.trim()).filter(v=>v.length>12).slice(0,6);
  const contact="/contact?topic="+(service.workWithMe&&!service.consulting?"start-a-project":"consulting");
  return <div className={styles.page}>
    <JsonLd data={{"@context":"https://schema.org","@type":"Service","@id":`${SITE_URL}${service.detailPath}#service`,name:service.title,description:service.text,url:SITE_URL+service.detailPath,provider:{"@id":`${SITE_URL}/#person`}}}/>
    <JsonLd data={breadcrumb([["Home","/"],[service.title,service.detailPath]])}/>
    <div className={styles.container}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{service.title}</span></nav>
      <header className={styles.hero}>
        <div className={styles.intro}><div className={styles.icon}><SmartIcon title={service.title} secondary={service.text} context="service" fields={{iconMode:service.iconMode,iconName:service.iconName,iconUrl:service.iconUrl}} legacyUrl={service.icon} size={32}/></div><p className={styles.eyebrow}>Service</p><h1>{service.title}</h1>{service.text && <p className={styles.summary}>{service.text}</p>}<div className={styles.actions}><Link className={styles.primary} href={`${contact}#message`}>Discuss your requirements <ArrowUpRight size={18}/></Link><Link className={styles.secondary} href={`${contact}#book`}>Book a free call <ArrowRight size={18}/></Link></div></div>
        {service.image&&<div className={styles.cover}><img decoding="async" loading="lazy" src={service.image} alt={service.imageAlt||""} /></div>}
      </header>
      <div className={styles.bodyGrid}><article className={styles.article}>
        {rich!==null?<RichBody blocks={rich}/>:<>
        {sections.map(section=><section id={section.id} key={section.id} className={styles.section}><h2>{section.title}</h2><p>{section.body}</p></section>)}
        {service.deliverables.length>0&&<section id="deliverables" className={styles.section}><h2>What is included</h2><ul>{service.deliverables.map((item,i)=><li key={i}>{item}</li>)}</ul></section>}
        {service.keyTakeaways.length>0&&<section id="takeaways" className={styles.section}><h2>Key takeaways</h2><ul>{service.keyTakeaways.map((item,i)=><li key={i}>{item}</li>)}</ul></section>}
        {service.answers.length>0&&<section id="answers" className={styles.section}><h2>Questions and answers</h2><div className={styles.answers}>{service.answers.map((item,i)=><details key={item.q} open={i===0}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div></section>}
        {service.references.length>0&&<section id="references" className={styles.section}><h2>Supporting references</h2><ul>{service.references.map(url=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{url}</a></li>)}</ul></section>}
        </>}
        {!hasBody&&<><section id="included" className={styles.section}><h2>What this service covers</h2>{includedPoints.length>1?<ul>{includedPoints.map((item,i)=><li key={i}>{item}</li>)}</ul>:<p>{service.text||"Share your requirements and we will confirm the exact scope before starting."}</p>}</section>
        <section id="process" className={styles.section}><h2>How working together usually goes</h2><ol><li><strong>Share your brief</strong> — goals, audience and current situation.</li><li><strong>Agree the scope</strong> — deliverables and timeline confirmed before work starts.</li><li><strong>Create and review</strong> — drafts shared for your feedback.</li><li><strong>Deliver and refine</strong> — final files plus agreed revisions.</li></ol></section>
        <section id="next" className={styles.section}><h2>Not sure if this is the right service?</h2><p>Book a free call or send an enquiry with a short overview of your goals, and you will get a clear recommendation on the next step.</p></section></>}
      </article><aside className={styles.aside} aria-label="Service enquiry"><p className={styles.eyebrow}>Next step</p><h2>Start a conversation.</h2><p>Share your requirements to discuss whether this service is right for you.</p><Link className={styles.primary} href={`${contact}#message`}>Send an enquiry <ArrowRight size={17}/></Link>{rich!==null?(toc.length>0&&<nav aria-label="On this page" className={styles.toc}>{toc.map(s=><a key={s.id} href={`#${s.id}`}>{s.title}</a>)}</nav>):(<nav aria-label="On this page" className={styles.toc}>{!hasBody&&<><a href="#included">What this service covers</a><a href="#process">How working together usually goes</a><a href="#next">Not sure?</a></>}{sections.map(s=><a key={s.id} href={`#${s.id}`}>{s.title}</a>)}{service.deliverables.length>0&&<a href="#deliverables">What is included</a>}{service.keyTakeaways.length>0&&<a href="#takeaways">Key takeaways</a>}{service.answers.length>0&&<a href="#answers">Questions and answers</a>}{service.references.length>0&&<a href="#references">Supporting references</a>}</nav>)}</aside></div>
      {related.length>0&&<section className={styles.related}><h2>Related services</h2><div className={styles.cards}>{related.map(s=><Link href={s.detailPath} className={styles.card} key={s.id}><span data-icon-badge="true" className={styles.cardIcon}><SmartIcon title={s.title} secondary={s.text} context="service" fields={{iconMode:s.iconMode,iconName:s.iconName,iconUrl:s.iconUrl}} legacyUrl={s.icon} size={26}/></span><h3>{s.title}</h3>{s.text&&<p>{s.text}</p>}<span>View service <ArrowRight size={15}/></span></Link>)}</div></section>}
    </div>
  </div>;
}
