import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import { EnrollmentForm } from "@/components/training/EnrollmentForm";
import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, GraduationCap } from "@/components/icons/FilledIcons";
import { buildPageMetadata } from "@/lib/page-seo";
import { breadcrumb, coursesLd, faqLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { EditableSection } from "@/components/EditableSection";
import { SmartIcon } from "@/components/icons/SmartIcon";
import Testimonials from "@/components/sections/Testimonials";
import { ActivityCards } from "@/components/activities/ActivityCards";
import { getActivities } from "@/lib/activities";
import { getAudienceTestimonials, getCourses, getFaqs, getProblems } from "@/lib/content";
import { buildProblemItems } from "@/lib/problems";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { TrainingCatalogue } from "@/components/training/TrainingCatalogue";
import { CourseFinder } from "@/components/training/CourseFinder";
import styles from "./training.module.css";
import { getPublicStudentProjects } from "@/lib/student-portfolio";
import { TrainingStudentShowcase } from "@/components/student-portfolio/ProjectShowcase";

export async function generateMetadata() { return buildPageMetadata("training"); }
export const revalidate = 60;
const container = `${styles.container} mx-auto max-w-7xl px-5 md:px-8`;
const section = `${styles.section} py-12 md:py-16`;
const enroll = "/apply";
const learningCategories = new Set(["Workshops", "Guest Sessions", "Alumni Meetups", "Academic Activities", "Corporate Training"]);


export default async function TrainingPage({ searchParams }: { searchParams: Promise<{ course?: string | string[] }> }) {
  const requested = (await searchParams)?.course;
  const [courseRecords, faqRecords, cfg, page, problemRecords, feedback, activityRecords, studentProjects] = await Promise.all([
    getCourses(), getFaqs("training"), getSettings(), getPage("training"), getProblems(), getAudienceTestimonials(), getActivities(), getPublicStudentProjects(),
  ]);
  if (page?.visible === false) notFound();
  const journey = [
  { title: cfg.copy_training_journey_choose_your_direction, text: cfg.copy_training_journey_explore_the_courses_and_find_a_skill_that_fits_your_go, icon: "target" },
  { title: cfg.copy_training_journey_explore_course_details, text: cfg.copy_training_journey_review_what_the_course_covers_and_choose_a_learning_fo, icon: "book" },
  { title: cfg.copy_training_journey_start_learning, text: cfg.copy_training_journey_send_an_admission_enquiry_and_get_ready_to_start_learn, icon: "education" },
] as const;
  const courses = courseRecords.filter(c => c.title.trim() && c.slug.trim());
  const open = courses.filter(c => c.admissionOpen === true);
  const spotlight = (open.length ? open : courses).slice(0, 3);
  const faqs = faqRecords.filter(f => f.q.trim() && f.a.trim());
  const problems = buildProblemItems(problemRecords, cfg).students.filter(p => p.title.trim());
  const reviews = feedback.student.map((r, i) => ({ ...r, id: `training-student-${i}`, kind: "student" as const }));
  const activities = activityRecords.filter(a => learningCategories.has(a.category)).slice(0, 3);
  const chapters = [
    { id: "courses", label: cfg.copy_training_chapters_courses, show: true }, { id: "learning-challenges", label: cfg.copy_training_chapters_learning_challenges, show: problems.length > 0 },
    { id: "student-portfolio", label: "Student portfolio", show: studentProjects.length > 0 },
    { id: "learning-journey", label: cfg.copy_training_chapters_learning_journey, show: true },
    { id: "training-activities", label: cfg.copy_training_chapters_activities, show: activities.length > 0 }, { id: "testimonials", label: cfg.copy_training_chapters_student_feedback, show: reviews.length > 0 }, { id: "faq", label: cfg.copy_training_chapters_faqs, show: faqs.length > 0 },
  ].filter(c => c.show);
  return <div className={styles.page}>
    {courses.length > 0 && <JsonLd data={coursesLd(courses)} />}
    {faqs.length > 0 && <JsonLd data={faqLd(faqs)} />}
    <JsonLd data={breadcrumb([["Home", "/"], ["Training", "/training"]])} />
    <EditableSection id="training" label="Training page: heading">
      <section className={`${container} ${styles.hero} site-page-hero`} aria-labelledby="training-heading">
        <nav className={`${styles.breadcrumb} site-page-hero-breadcrumb`} aria-label="Breadcrumb"><Link href="/"><SiteText name="copy_training_training_home" /></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_training_training_training" /></span></nav>
        <div className={`${styles.heroGrid} site-page-hero-grid`}>
          <div className={styles.heroCopy}>
            <p className={`${styles.eyebrow} site-page-hero-eyebrow`}><SiteText name="copy_training_training_training_practical_digital_skills" /></p>
            <h1 id="training-heading">{cfg.trainingTitle}</h1>
            <p className={`${styles.intro} site-page-hero-intro`}>{cfg.trainingIntro.replace(/\bI teach (?:four|\d+) courses\b/i, `I teach ${courses.length} courses`)}</p>
            <div className={`${styles.actions} site-page-hero-actions`}><a href="#courses" className={styles.primary}><SiteText name="copy_training_training_explore_courses" />{" "}<ArrowDown size={18} aria-hidden="true" /></a><Link href={enroll} data-cta="training-hero" className={styles.secondary}><SiteText name="copy_training_training_enroll_now" />{" "}<ArrowUpRight size={17} aria-hidden="true" /></Link></div>
            <div className={styles.stats}>
              <div><strong>{courses.length}</strong><span><SiteText name="copy_training_training_listed_courses" /></span></div><div><strong>{open.length}</strong><span><SiteText name="copy_training_training_admissions_open" /></span></div>

            </div>
          </div>
          <aside className={`${styles.spotlight} site-page-hero-panel`} aria-labelledby="training-spotlight">
            <div className={styles.spotlightTop}><span className={styles.status}><span aria-hidden="true" />{open.length ? "ADMISSIONS OPEN" : "EXPLORE LEARNING OPTIONS"}</span><GraduationCap size={29} aria-hidden="true" /></div>
            <h2 id="training-spotlight"><SiteText name="copy_training_training_build_skills" /><br /><SiteText name="copy_training_training_create_your_next_opportunity" /></h2>
            {spotlight.length > 0 ? <ul className={styles.spotlightList}>{spotlight.map(c => <li key={c.slug}><Link href={`/training/${encodeURIComponent(c.slug)}`}><span data-icon-badge="true" className={styles.darkIcon}><SmartIcon title={c.title} secondary={c.summary} context="course" fields={c} size={23} /></span><span className={styles.spotlightCopy}><strong>{c.title}</strong>{c.duration && <small>{c.duration}</small>}</span><ArrowUpRight size={16} aria-hidden="true" /></Link></li>)}</ul> : <p className={styles.lightText}><SiteText name="copy_training_training_get_in_touch_to_discuss_available_training_options" /></p>}

          </aside>
        </div>
      </section>
    </EditableSection>
    <nav className={`${container} ${styles.chapters}`} aria-label="Training sections">{chapters.map(c => <a href={`#${c.id}`} key={c.id}>{c.label}<ArrowDown size={13} aria-hidden="true" /></a>)}</nav>
    <div className="pt-10 md:pt-12"><CourseFinder courses={courses.map(({slug,title,summary,duration,admissionOpen,feePkr,discountedFeePkr,nextBatch,mode})=>({slug,title,summary,duration,admissionOpen,feePkr,discountedFeePkr,nextBatch,mode}))} /></div>
    <section id="courses" className={`${container} ${section}`} aria-labelledby="training-courses">
      <header className={styles.sectionHead}><div><p className={styles.eyebrow}><SiteText name="copy_training_courses_find_your_next_skill" /></p><h2 id="training-courses"><SiteText name="copy_training_courses_courses" /></h2></div><p><SiteText name="copy_training_courses_explore_course_details_duration_and_admission_availabi" /></p></header>
      <TrainingCatalogue courses={courses.map(({slug,title,summary,duration,image,admissionOpen,iconMode,iconName,iconUrl})=>({slug,title,summary,duration,image,admissionOpen,iconMode,iconName,iconUrl}))} />
    </section>
    <TrainingStudentShowcase projects={studentProjects} logo={cfg.logoImage} />
    {problems.length > 0 && <section id="learning-challenges" className={styles.whiteSection} aria-labelledby="training-challenges"><div className={`${container} ${section} ${styles.split}`}>
      <div className={styles.splitIntro}><p className={styles.eyebrow}><SiteText name="copy_training_learning_challenges_not_sure_where_to_begin" /></p><h2 id="training-challenges"><SiteText name="copy_training_learning_challenges_find_the_right_direction" /></h2><p><SiteText name="copy_training_learning_challenges_start_with_the_challenges_you_want_to_solve_then_choos" /></p><a href="#courses" className={styles.primary}><SiteText name="copy_training_learning_challenges_find_a_course" />{" "}<ArrowRight size={16} aria-hidden="true" /></a></div>
      <ul className={styles.challengeGrid}>{problems.map((p,i) => <li key={`${p.title}-${i}`}><span data-icon-badge="true" className={styles.icon}><SmartIcon title={p.title} secondary={p.text} context="problem" fields={p} size={24} /></span><div><h3>{p.title}</h3><p>{p.text}</p></div></li>)}</ul>
    </div></section>}
    <section id="learning-journey" className={`${container} ${section}`} aria-labelledby="training-journey"><header className={styles.sectionHead}><div><p className={styles.eyebrow}><SiteText name="copy_training_learning_journey_your_next_steps" /></p><h2 id="training-journey"><SiteText name="copy_training_learning_journey_your_learning_journey" /></h2></div><p><SiteText name="copy_training_learning_journey_a_simple_path_from_choosing_a_course_to_getting_starte" /></p></header><ol className={styles.journey}>{journey.map((s,i) => <li key={s.title}><div className={styles.journeyTop}><span>{String(i+1).padStart(2,"0")}</span><span data-icon-badge="true" className={styles.icon}><SmartIcon title={s.title} context="method" fields={{iconMode:"manual",iconName:s.icon}} size={24} /></span></div><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol></section>
    {activities.length > 0 && <section id="training-activities" className={`${container} ${section}`} aria-labelledby="training-events"><header className={styles.sectionHead}><div><p className={styles.eyebrow}><SiteText name="copy_training_training_activities_beyond_the_classroom" /></p><h2 id="training-events"><SiteText name="copy_training_training_activities_learning_in_action" /></h2></div><Link href="/activities" className={styles.textLink}><SiteText name="copy_training_training_activities_view_all_activities" />{" "}<ArrowUpRight size={17} aria-hidden="true" /></Link></header><ActivityCards items={activities} /></section>}
    {reviews.length > 0 && <Testimonials items={reviews} />}
    <section id="apply" className={`${container} ${section}`} aria-labelledby="training-apply"><div className={styles.finalCta} data-motion-reveal><div><p className={styles.eyebrow}>Admissions open</p><h2 id="training-apply">Apply for admission</h2><p>Choose your course and submit the admission form — course, personal and education details in a few minutes. You will get a reference number, and we will confirm on WhatsApp.</p></div><Link href="/apply" data-cta="training-apply" className={styles.primary}>Apply now <ArrowUpRight size={18} aria-hidden="true" /></Link></div></section>
    {faqs.length > 0 && <section id="faq" className={`${container} ${section} ${styles.split}`} aria-labelledby="training-faq"><div className={styles.splitIntro}><p className={styles.eyebrow}><SiteText name="copy_training_faq_good_to_know" /></p><h2 id="training-faq"><SiteText name="copy_training_faq_questions_about_training" /></h2><p><SiteText name="copy_training_faq_have_another_question_about_a_course_or_admission" /></p><Link href="/contact?topic=training#message" className={styles.primary}><SiteText name="copy_training_faq_ask_me_directly" />{" "}<ArrowUpRight size={16} aria-hidden="true" /></Link></div><FaqAccordion items={faqs} /></section>}
    <section className={`${container} ${section}`} aria-labelledby="training-cta"><div className={styles.finalCta}><div><p className={styles.eyebrow}><SiteText name="copy_training_training_cta_take_the_next_step" /></p><h2 id="training-cta"><SiteText name="copy_training_training_cta_ready_to_start_learning" /></h2><p><SiteText name="copy_training_training_cta_send_a_short_message_and_i_ll_reply_with_the_next_step" /></p></div><Link href={enroll} data-cta="training-band" className={styles.primary}><SiteText name="copy_training_training_cta_enroll_now" />{" "}<ArrowUpRight size={18} aria-hidden="true" /></Link></div></section>
    <section id="enroll" className={`${container} ${section} scroll-mt-28`} aria-labelledby="enroll-heading"><div className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"><div className={styles.splitIntro}><p className={styles.eyebrow}><SiteText name="copy_training_enrollment_eyebrow"/></p><h2 id="enroll-heading"><SiteText name="copy_training_enrollment_heading"/></h2><p><SiteText name="copy_training_enrollment_intro"/></p><a href="#courses" className={styles.textLink}><SiteText name="copy_training_enrollment_explore"/> <ArrowUpRight size={16}/></a></div><div className="min-w-0 rounded-panel bg-card p-5 sm:p-8"><EnrollmentForm key={typeof requested==='string'?requested:''} courses={open.map(({slug,title})=>({slug,title}))} initialCourse={typeof requested==='string'?requested:''}/></div></div></section>
  
      <PublicGeoSection pageKey="training" />
    </div>;
}
