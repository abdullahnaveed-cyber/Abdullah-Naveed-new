import type { TrainingVideo } from "@/data/videos";
import { EmptyState } from "@/components/ui/EmptyState";

export function VerticalVideos({ videos }: { videos: TrainingVideo[] }) {
  if (videos.length === 0) return <EmptyState>Short training videos will be added here soon.</EmptyState>;
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {videos.map((v) => (
        <li key={v.title} className="overflow-hidden rounded-panel bg-card">
          <div className="aspect-[9/16] w-full bg-ink">
            {v.youtubeId ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`}
                title={v.title}
                className="h-full w-full"
                allow="accelerometer; encrypted-media; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            ) : (
              <video src={v.file} controls playsInline preload="metadata" aria-label={v.title} className="h-full w-full object-cover" />
            )}
          </div>
          <p className="p-4 text-sm font-medium">{v.title}</p>
        </li>
      ))}
    </ul>
  );
}
