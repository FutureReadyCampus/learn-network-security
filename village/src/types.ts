export type LessonVideo = {
  id?: string;
  video_id: string;
  title: string;
  start?: number;
  end?: number | null;
  creator?: string;
  duration_seconds?: number;
};
