"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AdminDetailsHeader from "@/components/layouts/adminLayout/common/AdminDetailsHeader";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import StarIcon from "@mui/icons-material/Star";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import React, { useEffect, useState } from "react";
import { getBlogByIdAPI } from "@/api/blogControllers";
import { useSnackbarStore } from "@/stores/snackbarStore";

import RelatedBlogsSection from "@/components/layouts/blogsLayout/RelatedBlogsSection";
import BlogCtaBanner from "@/components/layouts/blogsLayout/BlogCtaBanner";
import {
  parseBlogHtml,
  toPlainCompare,
} from "@/components/layouts/blogsLayout/WebsiteBlogDetailsContent";

interface BlogDetailsContentProps {
  blogId: string | number;
}

const blogHtmlContentSx = {
  fontFamily: FONTS.OUTFIT,
  fontSize: { xs: "13.5px", sm: "14.5px", md: "15px" },
  color: "#334155",
  lineHeight: { xs: 1.65, sm: 1.75 },
  letterSpacing: "0.01em",
  overflowWrap: "anywhere",
  textAlign: "left",
  "& img": { maxWidth: "100%", height: "auto", borderRadius: "10px" },
  "& table": { display: "block", maxWidth: "100%", overflowX: "auto" },
  "& pre": {
    maxWidth: "100%",
    overflowX: "auto",
    p: 1.5,
    borderRadius: "8px",
    bgcolor: "#f1f5f9",
  },
  "& h1": {
    fontSize: { xs: "1.15rem", sm: "1.45rem" },
    fontWeight: 800,
    color: "#0f172a",
    mt: { xs: 2, sm: 2.5 },
    mb: 1,
    fontFamily: FONTS.OUTFIT,
  },
  "& h2": {
    fontSize: { xs: "1.05rem", sm: "1.3rem" },
    fontWeight: 700,
    color: COLORS.PRIMARY,
    mt: { xs: 2, sm: 2.5 },
    mb: 1,
    fontFamily: FONTS.OUTFIT,
  },
  "& h3": {
    fontSize: { xs: "0.98rem", sm: "1.15rem" },
    fontWeight: 700,
    color: "#1e293b",
    mt: { xs: 1.5, sm: 2 },
    mb: 0.85,
    fontFamily: FONTS.OUTFIT,
  },
  "& h4": {
    fontSize: { xs: "0.92rem", sm: "1.05rem" },
    fontWeight: 700,
    color: "#334155",
    mt: 1.5,
    mb: 0.75,
  },
  "& p": {
    mb: { xs: 1.25, sm: 1.6 },
    "&:last-child": { mb: 0 },
  },
  "& ul": {
    listStyleType: "disc",
    listStylePosition: "outside",
    pl: { xs: 2.5, sm: 3 },
    mb: { xs: 1.25, sm: 1.75 },
  },
  "& ol": {
    listStyleType: "decimal",
    listStylePosition: "outside",
    pl: { xs: 2.5, sm: 3 },
    mb: { xs: 1.25, sm: 1.75 },
  },
  "& ul ul": {
    listStyleType: "circle",
    mt: 0.5,
    mb: 0.5,
  },
  "& li": {
    display: "list-item",
    mb: 0.65,
    pl: 0.35,
    lineHeight: { xs: 1.6, sm: 1.65 },
    "&:last-child": { mb: 0 },
  },
  "& li::marker": {
    color: COLORS.PRIMARY,
    fontWeight: 700,
  },
  "& li > p": {
    mb: 0.3,
    "&:last-of-type": { mb: 0 },
  },
  "& blockquote": {
    borderLeft: "4px solid #FF6200",
    pl: { xs: 1.5, sm: 2.25 },
    py: { xs: 0.9, sm: 1.25 },
    my: { xs: 1.75, sm: 2.5 },
    ml: 0,
    fontStyle: "italic",
    color: "#475569",
    bgcolor: "#FFF8F2",
    borderRadius: "0 12px 12px 0",
    fontSize: { xs: "13px", sm: "14.5px" },
  },
  "& a": {
    color: "#FF6200 !important",
    textDecoration: "none",
    fontWeight: 700,
    "&:hover": { color: "#E65800 !important", textDecoration: "none" },
    "& strong, & b": {
      color: "#FF6200 !important",
    },
  },
  "& a strong, & a b": {
    color: "#FF6200 !important",
  },
  "& strong, & b": {
    fontWeight: 700,
    color: "#0f172a",
  },
  "& code": {
    bgcolor: "#f1f5f9",
    color: "#0f172a",
    px: 0.8,
    py: 0.2,
    borderRadius: "4px",
    fontFamily: "monospace",
    fontSize: "0.9em",
  },
} as const;

export default function BlogDetailsContent({
  blogId,
}: BlogDetailsContentProps) {
  const { showSnackbar } = useSnackbarStore();
  const [loading, setLoading] = useState(true);
  const [blog, setBlog] = useState<any>(null);

  useEffect(() => {
    const fetchBlogDetails = async () => {
      try {
        setLoading(true);
        const res = await getBlogByIdAPI(blogId);
        const data = res?.data?.data || res?.data || res?.blog || res;
        setBlog(data);
      } catch (err: any) {
        console.error("Failed to fetch blog details", err);
        showSnackbar("Failed to load blog details", "error");
      } finally {
        setLoading(false);
      }
    };

    if (blogId) {
      fetchBlogDetails();
    }
  }, [blogId, showSnackbar]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "65vh",
        }}
      >
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  if (!blog) {
    return (
      <Box
        sx={{
          maxWidth: 900,
          mx: "auto",
          p: 4,
          textAlign: "center",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontFamily: FONTS.OUTFIT,
            color: "#64748b",
            mb: 2,
          }}
        >
          Blog details not found.
        </Typography>
        <Button
          component={NextLink}
          href="/admin/blogs"
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          sx={{
            borderColor: COLORS.PRIMARY,
            color: COLORS.PRIMARY,
            borderRadius: "12px",
            textTransform: "none",
            fontFamily: FONTS.OUTFIT,
          }}
        >
          Back to Blogs List
        </Button>
      </Box>
    );
  }

  const titleText =
    blog.title || blog.heading || blog.name || "Untitled Blog Post";
  const contentText = parseBlogHtml(
    blog.content || blog.body || blog.description || "",
  );
  const contentPlain = toPlainCompare(contentText);
  const rawCover =
    blog.coverImage || blog.imageUrl || blog.image || blog.downloadUrl;
  const hasCoverImg = Boolean(
    rawCover && !rawCover.includes("heroSectionHome.webp"),
  );
  const coverImg = hasCoverImg ? rawCover : null;

  const categoryName = (
    typeof blog.category === "string"
      ? blog.category
      : typeof blog.category === "object" && blog.category
        ? blog.category.name || blog.category.title
        : blog.categoryName || "Pooja & Rituals"
  ).toUpperCase();

  const authorName =
    blog.authorName ||
    (typeof blog.author === "string"
      ? blog.author
      : typeof blog.author === "object" && blog.author
        ? `${blog.author.firstName || ""} ${blog.author.lastName || ""}`.trim() ||
          blog.author.username ||
          blog.author.name
        : "Editorial Team");

  const statusVal = blog.status || (blog.isActive ? "PUBLISHED" : "DRAFT");
  const isPublished = statusVal === "PUBLISHED";
  const sectionsList = (Array.isArray(blog.sections) ? blog.sections : [])
    .map((sec: any) => ({
      ...sec,
      description: parseBlogHtml(
        sec.description || sec.content || sec.body || "",
      ),
    }))
    .filter((sec: any) => {
      const secPlain = toPlainCompare(sec.description);
      if (contentPlain && secPlain) {
        if (secPlain === contentPlain) return false;
        const sampleLen = Math.min(80, contentPlain.length, secPlain.length);
        if (
          sampleLen >= 40 &&
          secPlain.slice(0, sampleLen) === contentPlain.slice(0, sampleLen)
        ) {
          return false;
        }
      }
      return Boolean(secPlain || sec.title || sec.heading);
    });

  const formattedDate =
    blog.publishedAt || blog.createdAt
      ? new Date(blog.publishedAt || blog.createdAt).toLocaleDateString(
          "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
          },
        )
      : "October 5, 2026";

  const renderHighlightedTitle = (rawTitle: string) => {
    const parts = rawTitle.split(":");
    if (parts.length > 1) {
      return (
        <>
          <span style={{ color: COLORS.PRIMARY }}>{parts[0]}:</span>{" "}
          {parts.slice(1).join(":")}
        </>
      );
    }
    return rawTitle;
  };

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 2.5, md: 3 },
        pb: { xs: 4, sm: 6 },
      }}
    >
      <AdminDetailsHeader
        title="Blog Details"
        breadcrumbs={[
          { label: "Blogs", href: "/admin/blogs" },
          { label: "Blog Details" },
        ]}
        backHref="/admin/blogs"
        backLabel="Back to Blogs"
      />

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3, md: 4 },
          borderRadius: { xs: "14px", sm: "18px" },
          border: "1px solid #EFEAE3",
          bgcolor: "#FFFFFF",
          boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
        }}
      >
        {/* HERO SECTION: 2-Column Side-by-Side Layout */}
        <Grid
          container
          spacing={{ xs: 2.5, sm: 3, md: 4 }}
          sx={{ alignItems: { xs: "flex-start", md: "stretch" } }}
        >
          {/* Left Column: Text & Author Info */}
          <Grid size={{ xs: 12, md: hasCoverImg ? 6.5 : 12 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: { xs: "flex-start", md: hasCoverImg ? "space-between" : "flex-start" },
                height: "100%",
                gap: { xs: 1.5, sm: 2 },
              }}
            >
              <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.5, sm: 2 } }}>
                {/* Category Pill Tag & Status */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 0.75, sm: 1 },
                    flexWrap: "wrap",
                  }}
                >
                <Chip
                  size="small"
                  label={isPublished ? "PUBLISHED" : "DRAFT"}
                  sx={{
                    fontWeight: 600,
                    fontFamily: FONTS.OUTFIT,
                    fontSize: { xs: "10.5px", sm: "11.5px" },
                    height: { xs: 22, sm: 24 },
                    bgcolor: isPublished ? "#e0f2fe" : "#f1f5f9",
                    color: isPublished ? "#0284c7" : "#64748b",
                    borderRadius: "6px",
                  }}
                />

                {blog.isFeatured && (
                  <Chip
                    size="small"
                    icon={
                      <StarIcon
                        sx={{
                          fontSize: "13px !important",
                          color: "#d97706 !important",
                        }}
                      />
                    }
                    label="Featured Article"
                    sx={{
                      fontWeight: 600,
                      fontFamily: FONTS.OUTFIT,
                      fontSize: { xs: "10.5px", sm: "11.5px" },
                      height: { xs: 22, sm: 24 },
                      bgcolor: "#fef3c7",
                      color: "#d97706",
                      borderRadius: "6px",
                    }}
                  />
                )}

                <Chip
                  size="small"
                  icon={
                    <CategoryOutlinedIcon
                      sx={{
                        fontSize: "13px !important",
                        color: "#FF6200 !important",
                      }}
                    />
                  }
                  label={categoryName}
                  sx={{
                    fontWeight: 700,
                    fontFamily: FONTS.OUTFIT,
                    fontSize: { xs: "10.5px", sm: "11.5px" },
                    height: { xs: 22, sm: 24 },
                    bgcolor: "#FFF0E6",
                    color: COLORS.PRIMARY,
                    borderRadius: "6px",
                  }}
                />
              </Box>

                {/* Main Title */}
                <Typography
                  variant="h2"
                  component="h1"
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    color: "#0F172A",
                    fontSize: { xs: "1.15rem", sm: "1.55rem", md: "1.85rem" },
                    lineHeight: 1.3,
                    letterSpacing: "-0.015em",
                    wordBreak: "break-word",
                  }}
                >
                  {renderHighlightedTitle(titleText)}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.25, sm: 1.75 } }}>
                <Divider
                  sx={{ borderColor: "#E2E8F0" }}
                />

                {/* Author Meta Box */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 1.25, sm: 1.5 },
                  }}
                >
                  <Avatar
                    sx={{
                      width: { xs: 36, sm: 42 },
                      height: { xs: 36, sm: 42 },
                      bgcolor: "#FFF0E6",
                      color: COLORS.PRIMARY,
                      fontWeight: 700,
                      fontFamily: FONTS.OUTFIT,
                      fontSize: { xs: "0.875rem", sm: "1rem" },
                      border: "2px solid #FF6200",
                      boxShadow: "0 2px 8px rgba(255, 98, 0, 0.2)",
                      flexShrink: 0,
                    }}
                  >
                    {authorName.charAt(0).toUpperCase()}
                  </Avatar>

                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      noWrap
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 700,
                        fontSize: { xs: "13.5px", sm: "15px" },
                        color: "#0F172A",
                      }}
                    >
                      {authorName}
                    </Typography>

                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "11.5px", sm: "12.5px" },
                        color: "#64748B",
                        fontWeight: 500,
                      }}
                    >
                      {formattedDate}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Right Column: Hero Cover Image (only when uploaded) */}
          {hasCoverImg && coverImg && (
            <Grid size={{ xs: 12, md: 5.5 }}>
              <Box
                sx={{
                  width: "100%",
                  borderRadius: { xs: "14px", sm: "18px" },
                  overflow: "hidden",
                  position: "relative",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                  border: "1px solid #EFEAE0",
                  bgcolor: "#f8fafc",
                  height: { xs: 210, sm: 245, md: 250 },
                }}
              >
                <Box
                  component="img"
                  src={coverImg}
                  alt={titleText}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </Box>
            </Grid>
          )}
        </Grid>

        <Divider sx={{ my: { xs: 2.5, sm: 3 } }} />

        {/* FULL ARTICLE BODY */}
        {contentText && (
          <Box
            sx={{
              ...blogHtmlContentSx,
              mb: sectionsList.length > 0 ? { xs: 2.5, sm: 3.5 } : 0,
            }}
            dangerouslySetInnerHTML={{ __html: contentText }}
          />
        )}

        {/* SECTIONS LIST */}
        {sectionsList.length > 0 && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: { xs: 2.5, sm: 3.5 },
            }}
          >
            {sectionsList.map((sec: any, idx: number) => {
              const secTitle = sec.title || sec.heading || `Section ${idx + 1}`;
              const secDesc = sec.description || sec.content || sec.body || "";
              return (
                <Box
                  key={idx}
                  sx={{ display: "flex", flexDirection: "column", gap: 0.85 }}
                >
                  <Typography
                    variant="h4"
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      color: COLORS.PRIMARY,
                      fontSize: { xs: "1.05rem", sm: "1.25rem", md: "1.35rem" },
                      letterSpacing: "-0.01em",
                      overflowWrap: "anywhere",
                      "& a": {
                        color: "#FF6200 !important",
                        textDecoration: "none",
                        "&:hover": {
                          color: "#E65800 !important",
                          textDecoration: "none",
                        },
                      },
                    }}
                    dangerouslySetInnerHTML={{ __html: secTitle }}
                  />

                  <Box
                    sx={{
                      ...blogHtmlContentSx,
                      color: "#475569",
                    }}
                    dangerouslySetInnerHTML={{ __html: secDesc }}
                  />
                </Box>
              );
            })}
          </Box>
        )}
      </Paper>

      {/* Related Blogs Section: More Sacred Wisdom */}
      <RelatedBlogsSection currentBlogId={blogId} isAdmin={true} />

      {/* Full-width CTA Banner */}
      <Box
        sx={{
          borderRadius: { xs: "14px", sm: "18px" },
          overflow: "hidden",
          "& > div": { mt: "0 !important" },
        }}
      >
        <BlogCtaBanner />
      </Box>
    </Box>
  );
}
