const DEFAULT_BLOG_COVER = "/images/home/hero/heroSectionHome.webp";

export const extractBlogsList = (res: any): any[] => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.blogs)) return res.blogs;
  return [];
};

export const getBlogTitle = (blog: any): string =>
  blog?.title || blog?.heading || blog?.name || "Untitled Article";

export const getBlogCategoryTag = (blog: any): string => {
  const cat = blog?.category || blog?.categoryName;
  if (!cat) return "RITUALS";
  if (typeof cat === "string") return cat.toUpperCase();
  if (typeof cat === "object") {
    return (cat.name || cat.title || "RITUALS").toUpperCase();
  }
  return "RITUALS";
};

export const getBlogAuthorName = (blog: any): string => {
  if (blog?.authorName) return blog.authorName;
  const authorData = blog?.author || blog?.user || blog?.createdBy;
  if (!authorData) return "Pandit Ji";
  if (typeof authorData === "string") return authorData;
  if (typeof authorData === "object") {
    const name =
      `${authorData.firstName || ""} ${authorData.lastName || ""}`.trim();
    if (name) return name;
    if (authorData.username) return authorData.username;
    if (authorData.name) return authorData.name;
  }
  return "Pandit Ji";
};

export const getBlogSnippet = (blog: any, maxLength = 120): string => {
  const rawText =
    blog?.excerpt || blog?.content || blog?.body || blog?.description || "";
  if (!rawText) {
    return "Explore sacred insights, Vedic procedures, and authentic samagri guidelines.";
  }
  const clean = String(rawText)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean.length > maxLength ? `${clean.slice(0, maxLength)}...` : clean;
};

export const getBlogCover = (blog: any): string =>
  blog?.coverImage || blog?.imageUrl || blog?.downloadUrl || DEFAULT_BLOG_COVER;

export const formatBlogDate = (dateStr?: string): string => {
  if (!dateStr) return "October 2026";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "October 2026";
  }
};

export const getBlogReadTime = (blog: any): number =>
  Number(blog?.readTime) || 5;
