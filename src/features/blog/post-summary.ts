export type PostSummary = {
  uuid: string;
  title: string;
  description: string;
  tags: string[];
  status: "published" | "draft";
  publishedAt: string;
  updatedAt: string;
  readingTime: string;
};
