"use client";
import { useState } from "react";
import { Search, X } from "@/components/icons/FilledIcons";
import { CourseCards } from "@/components/sections/CourseCards";
import type { CourseCardData } from "./CourseCard";
import styles from "@/app/training/training.module.css";

export function TrainingCatalogue({ courses }: { courses: CourseCardData[] }) {
  const [query, setQuery] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  const term = query.trim().toLowerCase();
  const visible = courses.filter(c => (!openOnly || c.admissionOpen === true) && (!term || `${c.title} ${c.summary} ${c.duration ?? ""}`.toLowerCase().includes(term)));
  if (!courses.length) return <CourseCards courses={courses} />;
  return <div>
    <div className={styles.filters}>
      <div className={styles.filterGroup} role="group" aria-label="Admission filter">
        <button type="button" aria-pressed={!openOnly} onClick={() => setOpenOnly(false)}>All courses <span>{courses.length}</span></button>
        <button type="button" aria-pressed={openOnly} onClick={() => setOpenOnly(true)}>Admissions open <span>{courses.filter(c => c.admissionOpen === true).length}</span></button>
      </div>
      <div className={styles.search}><Search size={18} aria-hidden="true" /><input type="search" aria-label="Search courses" placeholder="Search courses" value={query} onChange={e => setQuery(e.target.value)} />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={16} aria-hidden="true" /></button>}</div>
    </div>
    <p role="status" className={styles.resultCount}>{visible.length} {visible.length === 1 ? "course" : "courses"} found</p>
    {visible.length ? <CourseCards courses={visible} /> : <div className={styles.empty}><p>No courses match your selection.</p><button type="button" className={styles.secondary} onClick={() => {setQuery(""); setOpenOnly(false);}}>Show all courses</button></div>}
  </div>;
}
