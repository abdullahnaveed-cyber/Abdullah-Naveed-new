"use client";
import { useSiteCopy, SiteText } from "@/components/edit/SiteText";
import { useState } from "react";
import { Search, X } from "@/components/icons/FilledIcons";
import { CourseCards } from "@/components/sections/CourseCards";
import type { CourseCardData } from "./CourseCard";
import styles from "@/app/training/training.module.css";

export function TrainingCatalogue({ courses }: { courses: CourseCardData[] }) {
  const copy = useSiteCopy();
  const [query, setQuery] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  const [mode, setMode] = useState("");
  const term = query.trim().toLowerCase();
  const visible = courses.filter(c => (!mode || (c.mode ?? "").toLowerCase() === mode.toLowerCase()) && (!openOnly || c.admissionOpen === true) && (!term || `${c.title} ${c.summary} ${c.duration ?? ""}`.toLowerCase().includes(term)));
  if (!courses.length) return <CourseCards courses={courses} />;
  return <div>
    <div className={styles.filters}>
      <div className={styles.filterGroup} role="group" aria-label="Admission filter">
        <button type="button" aria-pressed={!openOnly} onClick={() => setOpenOnly(false)}><SiteText name="copy_training_training_catalogue_all_courses" />{" "}<span>{courses.length}</span></button>
        <button type="button" aria-pressed={openOnly} onClick={() => setOpenOnly(true)}><SiteText name="copy_training_training_catalogue_admissions_open" />{" "}<span>{courses.filter(c => c.admissionOpen === true).length}</span></button>
      </div>
      <div className={styles.filterGroup} role="group" aria-label="Mode filter">
        {["", "Online", "In-person", "Hybrid"].map(m => <button key={m || "all"} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m || "Any mode"}</button>)}
      </div>
      <div className={styles.search}><Search size={18} aria-hidden="true" /><input type="search" aria-label="Search courses" placeholder={copy.copy_training_training_catalogue_search_placeholder} value={query} onChange={e => setQuery(e.target.value)} />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={16} aria-hidden="true" /></button>}</div>
    </div>
    <p role="status" className={styles.resultCount}>{visible.length} {visible.length === 1 ? "course" : "courses"} {" "}<SiteText name="copy_training_training_catalogue_found" /></p>
    {visible.length ? <CourseCards courses={visible} /> : <div className={styles.empty}><p><SiteText name="copy_training_training_catalogue_no_courses_match_your_selection" /></p><button type="button" className={styles.secondary} onClick={() => {setQuery(""); setOpenOnly(false); setMode("");}}><SiteText name="copy_training_training_catalogue_show_all_courses" /></button></div>}
  </div>;
}
