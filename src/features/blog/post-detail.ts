export type PostDetail = {
  uuid: string;
  title: string;
  description: string;
  tags: string[];
  status: "published" | "draft";
  publishedAt: string;
  updatedAt: string;
  image: string;
  readingTime: string;
  content: string; // The Markdown body of the post
};
