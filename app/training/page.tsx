import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, ChevronDown, GraduationCap } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb, coursesLd, faqLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { EditableSection } from "@/components/EditableSection";
import { SmartIcon } from "@/components/icons/SmartIcon";
import Testimonials from "@/components/sections/Testimonials";
import { ActivityCards } from "@/components/activities/ActivityCards";
import { getActivities } from "@/lib/activities";
import { getAudienceTestimonials, getBatches, getCourses, getFaqs, getProblems } from "@/lib/content";
import { buildProblemItems } from "@/lib/problems";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { TrainingCatalogue } from "@/components/training/TrainingCatalogue";
import styles from "./training.module.css";

export const metadata = buildMetadata({ title: "Training & Courses", description: "Explore practical digital skills courses, course outlines, batch information and training enquiries with Abdullah Naveed in Karachi.", path: "/training" });
export const revalidate = 60;
const container = `${styles.container} mx-auto max-w-7xl px-5 md:px-8`;
const section = `${styles.section} py-12 md:py-16`;
const enroll = "/contact?topic=enroll";
const syllabus = "/contact?topic=syllabus";
const learningCategories = new Set(["Workshops", "Guest Sessions", "Alumni Meetups", "Academic Activities", "Corporate Training"]);
const journey = [
  { title: "Choose your direction", text: "Explore the courses and find a skill that fits your goals.", icon: "target" },
  { title: "Review the syllabus", text: "See what the course covers and ask about the learning format.", icon: "book" },
  { title: "Start learning", text: "Enquire about admission and confirm your next batch.", icon: "education" },
] as const;

export default async function TrainingPage() {
  const [courseRecords, batchRecords, faqRecords, cfg, page, problemRecords, feedback, activityRecords] = await Promise.all([
    getCourses(), getBatches(), getFaqs("training"), getSettings(), getPage("training"), getProblems(), getAudienceTestimonials(), getActivities(),
  ]);
  if (page?.visible === false) notFound();
  const courses = courseRecords.filter(c => c.title.trim() && c.slug.trim());
  const open = courses.filter(c => c.admissionOpen === true);
  const spotlight = (open.length ? open : courses).slice(0, 3);
  const batches = batchRecords.filter(b => b.course.trim() && b.start.trim());
  const faqs = faqRecords.filter(f => f.q.trim() && f.a.trim());
  const problems = buildProblemItems(problemRecords, cfg).students.filter(p => p.title.trim());
  const reviews = feedback.student.map((r, i) => ({ ...r, id: `training-student-${i}`, kind: "student" as const }));
  const activities = activityRecords.filter(a => learningCategories.has(a.category)).slice(0, 3);
  const chapters = [
    { id: "courses", label: "Courses", show: true }, { id: "learning-challenges", label: "Learning challenges", show: problems.length > 0 },
    { id: "learning-journey", label: "Learning journey", show: true }, { id: "syllabus", label: "Syllabus", show: true }, { id: "batches", label: "Batch information", show: true },
    { id: "training-activities", label: "Activities", show: activities.length > 0 }, { id: "testimonials", label: "Student feedback", show: reviews.length > 0 }, { id: "faq", label: "FAQs", show: faqs.length > 0 },
  ].filter(c => c.show);
  return <div className={styles.page}>
    {courses.length > 0 && <JsonLd data={coursesLd(courses)} />}
    {faqs.length > 0 && <JsonLd data={faqLd(faqs)} />}
    <JsonLd data={breadcrumb([["Home", "/"], ["Training", "/training"]])} />
    <EditableSection id="training" label="Training page: heading">
      <section className={`${container} ${styles.hero}`} aria-labelledby="training-heading">
        <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Training</span></nav>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Training &amp; practical digital skills</p>
            <h1 id="training-heading">{cfg.trainingTitle}</h1>
            <p className={styles.intro}>{cfg.trainingIntro}</p>
            <div className={styles.actions}><a href="#courses" className={styles.primary}>Explore courses <ArrowDown size={18} aria-hidden="true" /></a><Link href={enroll} data-cta="training-hero" className={styles.secondary}>Enroll now <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
            <div className={styles.stats}>
              <div><strong>{courses.length}</strong><span>Listed courses</span></div><div><strong>{open.length}</strong><span>Admissions open</span></div>
              <Link href="#batches"><CalendarDays size={20} aria-hidden="true" /><span>Batch information <ArrowRight size={14} aria-hidden="true" /></span></Link>
            </div>
          </div>
          <aside className={styles.spotlight} aria-labelledby="training-spotlight">
            <div className={styles.spotlightTop}><span className={styles.status}><span aria-hidden="true" />{open.length ? "ADMISSIONS OPEN" : "EXPLORE LEARNING OPTIONS"}</span><GraduationCap size={29} aria-hidden="true" /></div>
            <h2 id="training-spotlight">Build skills.<br />Create your next opportunity.</h2>
            {spotlight.length > 0 ? <ul className={styles.spotlightList}>{spotlight.map(c => <li key={c.slug}><Link href={`/training/${encodeURIComponent(c.slug)}`}><span className={styles.darkIcon}><SmartIcon title={c.title} secondary={c.summary} context="course" fields={c} size={23} /></span><span className={styles.spotlightCopy}><strong>{c.title}</strong>{c.duration && <small>{c.duration}</small>}</span><ArrowUpRight size={16} aria-hidden="true" /></Link></li>)}</ul> : <p className={styles.lightText}>Get in touch to discuss available training options.</p>}
            <Link href={syllabus} data-cta="training-hero-syllabus" className={styles.lightLink}>Ask for the syllabus <ArrowRight size={16} aria-hidden="true" /></Link>
          </aside>
        </div>
      </section>
    </EditableSection>
    <nav className={`${container} ${styles.chapters}`} aria-label="Training sections">{chapters.map(c => <a href={`#${c.id}`} key={c.id}>{c.label}<ArrowDown size={13} aria-hidden="true" /></a>)}</nav>
    <section id="courses" className={`${container} ${section}`} aria-labelledby="training-courses">
      <header className={styles.sectionHead}><div><p className={styles.eyebrow}>Find your next skill</p><h2 id="training-courses">Courses</h2></div><p>Explore course details, duration and admission availability. Choose a course to send an enquiry.</p></header>
      <TrainingCatalogue courses={courses} />
    </section>
    {problems.length > 0 && <section id="learning-challenges" className={styles.whiteSection} aria-labelledby="training-challenges"><div className={`${container} ${section} ${styles.split}`}>
      <div className={styles.splitIntro}><p className={styles.eyebrow}>Not sure where to begin?</p><h2 id="training-challenges">Find the right direction</h2><p>Start with the challenges you want to solve, then choose a course that fits your goals.</p><a href="#courses" className={styles.primary}>Find a course <ArrowRight size={16} aria-hidden="true" /></a></div>
      <ul className={styles.challengeGrid}>{problems.map((p,i) => <li key={`${p.title}-${i}`}><span className={styles.icon}><SmartIcon title={p.title} secondary={p.text} context="problem" fields={p} size={24} /></span><div><h3>{p.title}</h3><p>{p.text}</p></div></li>)}</ul>
    </div></section>}
    <section id="learning-journey" className={`${container} ${section}`} aria-labelledby="training-journey"><header className={styles.sectionHead}><div><p className={styles.eyebrow}>Your next steps</p><h2 id="training-journey">Your learning journey</h2></div><p>A simple path from choosing a course to getting started.</p></header><ol className={styles.journey}>{journey.map((s,i) => <li key={s.title}><div className={styles.journeyTop}><span>{String(i+1).padStart(2,"0")}</span><span className={styles.icon}><SmartIcon title={s.title} context="method" fields={{iconMode:"manual",iconName:s.icon}} size={24} /></span></div><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol></section>
    <section id="syllabus" className={container} aria-labelledby="training-syllabus"><div className={styles.syllabus}><span className={styles.largeIcon}><BookOpen size={32} strokeWidth={1.65} aria-hidden="true" /></span><div><p className={styles.eyebrow}>Know before you enroll</p><h2 id="training-syllabus">Request the syllabus</h2><p>Want to see what each course covers? Ask and I’ll send the syllabus.</p></div><Link href={syllabus} data-cta="training-syllabus" className={styles.primary}>Request syllabus <ArrowUpRight size={17} aria-hidden="true" /></Link></div></section>
    <section id="batches" className={`${container} ${section}`} aria-labelledby="training-batches"><header className={styles.sectionHead}><div><p className={styles.eyebrow}>Plan your start</p><h2 id="training-batches">Batch information</h2></div><Link href={enroll} className={styles.textLink}>Ask about a batch <ArrowUpRight size={17} aria-hidden="true" /></Link></header>
      {batches.length ? <ul className={styles.batchList}>{batches.map((b,i) => <li key={`${b.course}-${b.start}-${i}`}><span className={styles.icon}><CalendarDays size={23} strokeWidth={1.65} aria-hidden="true" /></span><div><h3>{b.course}</h3>{b.notes && <p>{b.notes}</p>}</div><div className={styles.batchDate}><small>Start date</small><strong>{b.start}</strong></div><Link href={enroll} className={styles.secondary}>Enquire <ArrowUpRight size={16} aria-hidden="true" /></Link></li>)}</ul> : <div className={styles.empty}><CalendarDays size={28} aria-hidden="true" /><p>Upcoming batch dates will be listed here. Message me to ask about the next batch.</p><Link href={enroll} className={styles.secondary}>Ask about the next batch <ArrowUpRight size={16} aria-hidden="true" /></Link></div>}
    </section>
    {activities.length > 0 && <section id="training-activities" className={`${container} ${section}`} aria-labelledby="training-events"><header className={styles.sectionHead}><div><p className={styles.eyebrow}>Beyond the classroom</p><h2 id="training-events">Learning in action</h2></div><Link href="/activities" className={styles.textLink}>View all activities <ArrowUpRight size={17} aria-hidden="true" /></Link></header><ActivityCards items={activities} /></section>}
    {reviews.length > 0 && <Testimonials items={reviews} />}
    {faqs.length > 0 && <section id="faq" className={`${container} ${section} ${styles.split}`} aria-labelledby="training-faq"><div className={styles.splitIntro}><p className={styles.eyebrow}>Good to know</p><h2 id="training-faq">Questions about training</h2><p>Have another question about a course or admission?</p><Link href={enroll} className={styles.secondary}>Ask me directly <ArrowUpRight size={16} aria-hidden="true" /></Link></div><div className={styles.faqList}>{faqs.map((f,i) => <details key={`${f.q}-${i}`}><summary>{f.q}<ChevronDown size={18} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div></section>}
    <section className={`${container} ${section}`} aria-labelledby="training-cta"><div className={styles.finalCta}><div><p className={styles.eyebrow}>Take the next step</p><h2 id="training-cta">Ready to start learning?</h2><p>Send a short message and I'll reply with the next steps.</p></div><Link href={enroll} data-cta="training-band" className={styles.primary}>Enroll now <ArrowUpRight size={18} aria-hidden="true" /></Link></div></section>
  </div>;
}
