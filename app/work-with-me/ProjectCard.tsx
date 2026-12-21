import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { ArrowUpRight, Briefcase } from "@/components/icons/FilledIcons";
import type { WorkItem } from "@/data/work";
import { safeCardImage, safeLink, workPath } from "@/lib/home-content";
import { PortfolioImage } from "@/components/media/PortfolioImage";
import s from "./work.module.css";

export function ProjectVisual({ project, eager = false }: { project: WorkItem; eager?: boolean }) {
  const image = safeCardImage(project.image);
  return <div className={s.projectImage}>{image ? <PortfolioImage src={image} alt={project.title} loading={eager?"eager":"lazy"} fillFrame/> : <div className={s.imageFallback} aria-hidden="true"><Briefcase size={38}/><span><SiteText name="copy_work_hero_and_navigation_selected_work" /></span></div>}</div>;
}
export function WorkProjectCard({ project:w }: { project:WorkItem }) {
  const detail=workPath(w.id), external=safeLink(w.href);
  return <li className={s.projectCard}>
    {detail?<Link href={detail} aria-label={`View ${w.title}`} className={s.projectMedia}><ProjectVisual project={w}/></Link>:<ProjectVisual project={w}/>}
    <div className={s.projectCopy}>{w.category&&<p className={s.eyebrow}>{w.category}</p>}<h3>{w.title}</h3>{w.client&&<p className={s.projectClient}>{w.client}</p>}{w.summary&&!/^[-\u2013\u2014.]+$/.test(w.summary.trim())&&<p className={s.summary}>{w.summary}</p>}
      {detail?<Link href={detail} className={s.textLink}><SiteText name="copy_work_hero_and_navigation_view_case_study" />{" "}<ArrowUpRight size={17} aria-hidden="true"/></Link>:external?<a href={external} className={s.textLink}><SiteText name="copy_work_hero_and_navigation_view_project" />{" "}<ArrowUpRight size={17} aria-hidden="true"/></a>:null}
    </div>
  </li>;
}
