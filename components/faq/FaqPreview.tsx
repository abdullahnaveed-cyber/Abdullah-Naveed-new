"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Faq } from "@/data/faqs";
import { ArrowLeft, ArrowRight, ChevronDown, HelpCircle, Search, X } from "@/components/icons/FilledIcons";
import { faqPage, filterFaqs, indexFaqs, type FaqSort } from "@/lib/faq-preview";
import styles from "@/app/faq/faq.module.css";

export function FaqPreview({ items }: { items: Faq[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<FaqSort>("saved");
  const [requested, setRequested] = useState(1);
  const [opened, setOpened] = useState<Set<number>>(() => new Set());
  const indexed = useMemo(() => indexFaqs(items), [items]);
  const filtered = useMemo(() => filterFaqs(indexed, query, sort), [indexed, query, sort]);
  const { page, pages, start, end, rows } = faqPage(filtered, requested);
  const allOpen = rows.length > 0 && rows.every(({ index }) => opened.has(index));

  function changeQuery(value: string) { setQuery(value); setRequested(1); setOpened(new Set()); }
  function changeSort(value: FaqSort) { setSort(value); setRequested(1); setOpened(new Set()); }
  function changePage(value: number) { setRequested(value); setOpened(new Set()); }
  function toggle(index: number) { setOpened(previous => { const next = new Set(previous); if (next.has(index)) next.delete(index); else next.add(index); return next; }); }
  function toggleAll() { setOpened(allOpen ? new Set() : new Set(rows.map(({ index }) => index))); }

  return (
    <section className={styles.library} aria-labelledby="faq-library-heading">
      <aside className={styles.sidebar}>
        <div className={styles.guide}>
          <div className={styles.guideIcon}><HelpCircle size={23} aria-hidden="true" /></div>
          <h2>Question library</h2>
          <p>Search both questions and answers, review the content, and expand individual entries to check their details.</p>
          <hr />
          <p className={styles.sideNote}>Questions are displayed from your saved records only. Sorting and search do not change the database.</p>
          <Link href="/admin/content/faqs" className={styles.textLink}>Manage regular FAQs <ArrowRight size={12} aria-hidden="true" /></Link>
        </div>
      </aside>
      <div className={styles.results}>
        <div className={styles.controls}>
          <div className={styles.controlsHeading}><h2 id="faq-library-heading">All questions</h2><span className={styles.count}>{items.length.toLocaleString("en-US")} total</span></div>
          <div className={styles.fields}>
            <div className={styles.searchField}>
              <label htmlFor="faq-search" className={styles.label}>Search questions and answers</label>
              <div className={styles.searchBox}>
                <Search size={17} aria-hidden="true" />
                <input id="faq-search" type="search" value={query} onChange={e => changeQuery(e.target.value)} placeholder="Search your FAQs…" autoComplete="off" />
                {query && <button type="button" className={styles.clear} onClick={() => changeQuery("")} aria-label="Clear search"><X size={14} aria-hidden="true" /></button>}
              </div>
            </div>
            <div className={styles.sortField}>
              <label htmlFor="faq-sort" className={styles.label}>Sort by</label>
              <select id="faq-sort" value={sort} onChange={e => changeSort(e.target.value as FaqSort)}><option value="saved">Saved order</option><option value="az">Question A–Z</option><option value="za">Question Z–A</option></select>
            </div>
          </div>
          <div className={styles.toolbar}>
            <p role="status" aria-live="polite">{filtered.length ? `Showing ${start.toLocaleString("en-US")}–${end.toLocaleString("en-US")} of ${filtered.length.toLocaleString("en-US")} questions` : "No questions found"}</p>
            {rows.length > 0 && <button type="button" className={styles.textLink} onClick={toggleAll}>{allOpen ? "Collapse all on page" : "Expand all on page"}</button>}
          </div>
        </div>
        {rows.length ? (
          <div className={styles.entries}>
            {rows.map(({ item, index }, i) => {
              const expanded = opened.has(index);
              return <article className={`${styles.entry} ${expanded ? styles.expanded : ""}`} key={index}>
                <h3 className={styles.question}>
                  <button type="button" id={`faq-question-${index}`} aria-expanded={expanded} aria-controls={`faq-answer-${index}`} onClick={() => toggle(index)}>
                    <span className={styles.number}>{String(start + i).padStart(2, "0")}</span>
                    <span className={styles.questionText}>{item.q}</span>
                    <span className={styles.chevron}><ChevronDown size={14} aria-hidden="true" /></span>
                  </button>
                </h3>
                <div id={`faq-answer-${index}`} hidden={!expanded} className={styles.answer}><p>{item.a}</p></div>
              </article>;
            })}
          </div>
        ) : (
          <div className={styles.empty}>
            <span className={styles.guideIcon}><Search size={24} aria-hidden="true" /></span>
            <h3>{items.length ? "No matching questions" : "Your FAQ library is empty"}</h3>
            <p>{items.length ? "Try a different keyword or clear the search to see all saved questions." : "Add questions from your dashboard or import an Excel workbook to start building your library."}</p>
            {items.length ? <button type="button" className={styles.secondary} onClick={() => changeQuery("")}>Clear search</button> : <Link href="/admin/content/seoFaqs" className={styles.secondary}>Manage FAQs</Link>}
          </div>
        )}
        {pages > 1 && <nav className={styles.pagination} aria-label="FAQ pagination">
          <button type="button" className={styles.secondary} disabled={page === 1} onClick={() => changePage(page - 1)}><ArrowLeft size={13} aria-hidden="true" /> Previous</button>
          <span>Page {page.toLocaleString("en-US")} of {pages.toLocaleString("en-US")}</span>
          <button type="button" className={styles.secondary} disabled={page === pages} onClick={() => changePage(page + 1)}>Next <ArrowRight size={13} aria-hidden="true" /></button>
        </nav>}
      </div>
    </section>
  );
}
