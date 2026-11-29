// Vertical (9:16) training videos. Use either a YouTube/Shorts id or a direct .mp4 path in /public.
// Empty = a "coming soon" note is shown on the training page.
export type TrainingVideo = { title: string; youtubeId?: string; file?: string };
export const videos: TrainingVideo[] = [];
