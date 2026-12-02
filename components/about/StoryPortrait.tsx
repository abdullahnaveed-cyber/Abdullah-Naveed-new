"use client";

import { useState } from "react";
import { UserRound } from "@/components/icons/FilledIcons";
import styles from "@/app/about/about.module.css";

// Remount on a new source list so a newly saved photo is attempted immediately.
export function StoryPortrait({ sources, name }: { sources: string[]; name: string }) {
  return <Portrait key={JSON.stringify(sources)} sources={sources} name={name} />;
}

function Portrait({ sources, name }: { sources: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  return (
    <figure className={styles.portrait}>
      <div className={styles.portraitImage}>
        {sources[index] ? (
          <img key={index} src={sources[index]} alt={`Portrait of ${name}`} loading="lazy" decoding="async" onError={() => setIndex(i => i + 1)} />
        ) : (
          <div className={styles.portraitPlaceholder}><UserRound size={64} aria-hidden="true" /></div>
        )}
      </div>
      <figcaption><span>{name}</span><span className={styles.captionLine} aria-hidden="true" /></figcaption>
    </figure>
  );
}
