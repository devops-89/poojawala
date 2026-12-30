"use client";

import CustomerBackButton from "@/components/widgets/CustomerBackButton";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getBlogByIdAPI } from "@/api/blogControllers";
import { findStaticBlogByIdOrSlug } from "@/utils/staticBlogs";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import RelatedBlogsSection from "./RelatedBlogsSection";
import BlogCtaBanner from "./BlogCtaBanner";

const ESCAPED_TAG_PATTERN =
  /&lt;\/?(h[1-6]|p|ul|ol|li|strong|em|b|i|br|div|span|a|blockquote|table|tr|td|th)\b/i;

const WIN1252_TO_BYTE: Record<number, number> = {
  0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02c6: 0x88, 0x2030: 0x89, 0x0160: 0x8a,
  0x2039: 0x8b, 0x0152: 0x8c, 0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92,
  0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b, 0x0153: 0x9c,
  0x017e: 0x9e, 0x0178: 0x9f,
};

const decodeMojibake = (str: string): string => {
  if (!str || !/à[¤¥]|â[€™“”–—]/.test(str)) return str;
  try {
    const bytes = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      bytes[i] = WIN1252_TO_BYTE[code] ?? (code <= 0xff ? code : 0x3f);
    }
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  } catch {
    return str;
  }
};

export const parseBlogHtml = (raw: string): string => {
  if (!raw || typeof raw !== "string") return "";
  let html = decodeMojibake(raw).trim();

  // Strip accidental trailing JSON artifact like `"}]` or `</p>"}]`
  html = html.replace(/(?:["']\s*\}?\s*\]+|\}\s*\])+$/g, "").trim();

  // Decode double-escaped HTML tags (e.g. when raw HTML was pasted into Tiptap)
  if (ESCAPED_TAG_PATTERN.test(html)) {
    html = html
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&");
    html = html.replace(
      /^<p>\s*(<(?:h[1-6]|p|div|ul|ol)\b[\s\S]*?)<\/p>$/i,
      "$1",
    );
    // Clean any trailing JSON garbage that appeared right after closing tag
    html = html.replace(/(<\/[a-z0-9]+>)\s*["'}\]]+\s*$/i, "$1").trim();
  }

  return html;
};

export const toPlainCompare = (html: string): string =>
  (html || "")
    .replace(/<[^>]*>/g, "")
    .replace(/[^a-z0-9\u0900-\u097f]+/gi, " ")
    .trim()
    .toLowerCase();

interface WebsiteBlogDetailsContentProps {
  blogId?: string | number;
}

export default function WebsiteBlogDetailsContent({
  blogId,
}: WebsiteBlogDetailsContentProps = {}) {
  const params = useParams();
  const effectiveId =
    blogId || (params?.id as string) || (params?.slug as string);
  const { showSnackbar } = useSnackbarStore();
  const [loading, setLoading] = useState(true);
  const [blog, setBlog] = useState<any>(null);

  useEffect(() => {
    const fetchBlogDetails = async () => {
      if (!effectiveId) return;
      const staticMatch = findStaticBlogByIdOrSlug(effectiveId);
      if (staticMatch) {
        setBlog(staticMatch);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const res = await getBlogByIdAPI(effectiveId);
        const data = res?.data?.data || res?.data || res?.blog || res;
        setBlog(data);
        if (data?.slug && typeof window !== "undefined") {
          const currentPath = window.location.pathname;
          const targetPath = `/blogs/${data.slug}`;
          if (currentPath !== targetPath) {
            window.history.replaceState(null, "", targetPath);
          }
        }
      } catch (err: any) {
        console.error("Failed to fetch public blog details", err);
        showSnackbar("Failed to load article details", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogDetails();
  }, [effectiveId, showSnackbar]);

  useEffect(() => {
    if (!loading && blog) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
    }
  }, [loading, blog]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "65vh",
          bgcolor: "#FFFDF9",
        }}
      >
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  if (!blog) {
    return (
      <Container
        maxWidth="md"
        sx={{ py: { xs: 6, md: 10 }, textAlign: "center" }}
      >
        <Typography
          variant="h5"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            color: COLORS.SLATE_MUTED,
            mb: 3,
            fontSize: { xs: "1.15rem", sm: "1.35rem" },
          }}
        >
          Article not found or no longer available.
        </Typography>
        <Button
          component={NextLink}
          href="/blogs"
          variant="contained"
          startIcon={<ArrowBackIcon />}
          sx={{
            bgcolor: COLORS.PRIMARY,
            color: "white",
            borderRadius: "30px",
            textTransform: "none",
            px: { xs: 3, sm: 4 },
            py: 1.1,
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            "&:hover": { bgcolor: COLORS.PRIMARY_HOVER },
          }}
        >
          Explore All Articles
        </Button>
      </Container>
    );
  }

  const titleText =
    blog.title || blog.heading || blog.name || "Untitled Article";
  const contentText = parseBlogHtml(
    blog.content || blog.body || blog.description || "",
  );
  const contentPlain = toPlainCompare(contentText);
  const coverImg =
    blog.coverImage ||
    blog.imageUrl ||
    blog.image ||
    blog.downloadUrl ||
    "/images/home/hero/heroSectionHome.webp";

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

  const readTime = blog.readTime || 4;

  // Highlight prefix before colon cleanly using primary accent
  const renderHighlightedTitle = (rawTitle: string) => {
    const parts = rawTitle.split(":");
    if (parts.length > 1) {
      return (
        <>
          <Box component="span" sx={{ color: COLORS.PRIMARY }}>
            {parts[0]}:
          </Box>{" "}
          {parts.slice(1).join(":")}
        </>
      );
    }
    return rawTitle;
  };

  return (
    <Box
      sx={{
        bgcolor: "#FFFDF9",
        minHeight: "100vh",
        py: { xs: 2.5, sm: 4, md: 6 },
        overflowX: "hidden",
      }}
    >
      <Container maxWidth="lg">
        {/* Top Row: Responsive Back Button + Mobile Category Pill */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            mb: { xs: 2, sm: 3, md: 4 },
          }}
        >
          <CustomerBackButton label="Back to Articles" href="/blogs" />
          <Chip
            icon={
              <CategoryOutlinedIcon
                sx={{ fontSize: 15, color: "#FF6200 !important" }}
              />
            }
            label={categoryName}
            size="small"
            sx={{
              display: { xs: "inline-flex", sm: "none" },
              fontWeight: 800,
              fontFamily: FONTS.OUTFIT,
              fontSize: "0.7rem",
              bgcolor: "#FFF0E6",
              color: COLORS.PRIMARY,
              borderRadius: "6px",
              px: 0.5,
            }}
          />
        </Box>

        {/* HERO SECTION: 2-Column Side-by-Side Layout (Top Aligned) */}
        <Grid
          container
          spacing={{ xs: 2.5, sm: 4, md: 6 }}
          sx={{ alignItems: "flex-start", mb: { xs: 3, sm: 5, md: 6 } }}
        >
          {/* Left Column: Text & Author Info */}
          <Grid size={{ xs: 12, md: 6.5 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: { xs: 1.5, sm: 2 },
              }}
            >
              {/* Category Pill Tag (tablet/desktop) */}
              <Box sx={{ display: { xs: "none", sm: "block" } }}>
                <Chip
                  icon={
                    <CategoryOutlinedIcon
                      sx={{ fontSize: 16, color: "#FF6200 !important" }}
                    />
                  }
                  label={categoryName}
                  sx={{
                    fontWeight: 800,
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "0.75rem",
                    bgcolor: "#FFF0E6",
                    color: COLORS.PRIMARY,
                    borderRadius: "6px",
                    px: 0.5,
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
                  fontSize: { xs: "1.55rem", sm: "2.25rem", md: "2.8rem" },
                  lineHeight: { xs: 1.25, md: 1.22 },
                  letterSpacing: "-0.02em",
                  wordBreak: "break-word",
                }}
              >
                {renderHighlightedTitle(titleText)}
              </Typography>

              <Divider
                sx={{ my: { xs: 0.75, sm: 1.5 }, borderColor: "#E5DEC9" }}
              />

              {/* Author Meta Box at Bottom Left */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: { xs: 1.5, sm: 2 },
                }}
              >
                <Avatar
                  sx={{
                    width: { xs: 44, sm: 52 },
                    height: { xs: 44, sm: 52 },
                    bgcolor: "#FFF0E6",
                    color: COLORS.PRIMARY,
                    fontWeight: 700,
                    fontFamily: FONTS.OUTFIT,
                    fontSize: { xs: "1rem", sm: "1.1rem" },
                    border: "2.5px solid #FF6200",
                    boxShadow: "0 2px 8px rgba(255, 98, 0, 0.2)",
                  }}
                >
                  {authorName.charAt(0).toUpperCase()}
                </Avatar>

                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: { xs: "0.95rem", sm: "1.05rem" },
                      color: "#0F172A",
                    }}
                  >
                    {authorName}
                  </Typography>

                  <Typography
                    sx={{
                      fontFamily: FONTS.PRIMARY,
                      fontSize: { xs: "0.78rem", sm: "0.825rem" },
                      color: "#64748B",
                      fontWeight: 500,
                    }}
                  >
                    {formattedDate} &bull; {readTime} min read
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Right Column: Hero Cover Image */}
          <Grid size={{ xs: 12, md: 5.5 }}>
            <Box
              sx={{
                width: "100%",
                borderRadius: { xs: "16px", sm: "24px" },
                overflow: "hidden",
                position: "relative",
                boxShadow: "0 12px 32px rgba(0,0,0,0.08)",
                border: "1px solid #EFEAE0",
                bgcolor: "#FAF8F5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Box
                component="img"
                src={coverImg}
                alt={titleText}
                sx={{
                  width: "100%",
                  height: "auto",
                  maxHeight: { xs: 300, sm: 380, md: 440 },
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: { xs: 3, sm: 4, md: 5 } }} />

        {/* FULL ARTICLE BODY */}
        {contentText && (
          <Box
            sx={{
              mb: { xs: 4, md: 6 },
              fontFamily: FONTS.PRIMARY,
              fontSize: { xs: "0.98rem", sm: "1.05rem", md: "1.1rem" },
              color: "#334155",
              lineHeight: { xs: 1.75, md: 1.9 },
              letterSpacing: "0.01em",
              overflowWrap: "anywhere",
              wordBreak: "break-word",
              "& h1": {
                fontSize: { xs: "1.45rem", sm: "1.8rem", md: "2.1rem" },
                fontWeight: 800,
                color: "#0f172a",
                mt: { xs: 2.5, md: 3 },
                mb: 1.5,
                fontFamily: FONTS.OUTFIT,
                lineHeight: 1.25,
              },
              "& h2": {
                fontSize: { xs: "1.25rem", sm: "1.5rem", md: "1.75rem" },
                fontWeight: 700,
                color: COLORS.PRIMARY,
                mt: { xs: 2.5, md: 3.5 },
                mb: 1.25,
                fontFamily: FONTS.OUTFIT,
                lineHeight: 1.3,
              },
              "& h3": {
                fontSize: { xs: "1.12rem", sm: "1.28rem", md: "1.4rem" },
                fontWeight: 700,
                color: "#1e293b",
                mt: { xs: 2, md: 3 },
                mb: 1,
                fontFamily: FONTS.OUTFIT,
              },
              "& h4": {
                fontSize: { xs: "1.02rem", sm: "1.12rem", md: "1.2rem" },
                fontWeight: 700,
                color: "#334155",
                mt: { xs: 2, md: 2.5 },
                mb: 1,
                fontFamily: FONTS.OUTFIT,
              },
              "& p": {
                mb: { xs: 1.5, md: 2 },
              },
              "& ul, & ol": {
                pl: { xs: 2.5, md: 3.5 },
                mb: { xs: 2, md: 2.5 },
              },
              "& li": {
                mb: 0.75,
                lineHeight: { xs: 1.7, md: 1.8 },
              },
              "& img": {
                maxWidth: "100%",
                height: "auto",
                borderRadius: "12px",
                display: "block",
                my: 2,
              },
              "& table": {
                display: "block",
                width: "100%",
                overflowX: "auto",
                maxWidth: "100%",
              },
              "& pre": {
                maxWidth: "100%",
                overflowX: "auto",
                p: 1.5,
                borderRadius: "8px",
                bgcolor: "#f1f5f9",
              },
              "& blockquote": {
                borderLeft: "4px solid #FF6200",
                pl: { xs: 2, md: 3 },
                pr: { xs: 1.5, md: 2 },
                py: { xs: 1.5, md: 2 },
                my: { xs: 2.5, md: 3.5 },
                color: "#475569",
                bgcolor: "#FFF8F2",
                borderRadius: "0 14px 14px 0",
                fontSize: { xs: "0.98rem", md: "1.125rem" },
                boxShadow: "0 2px 10px rgba(255, 98, 0, 0.05)",
              },
              "& a": {
                color: "#FF6200 !important",
                textDecoration: "none",
                fontWeight: 700,
                "&:hover": {
                  color: "#E65800 !important",
                  textDecoration: "none",
                },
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
            }}
            dangerouslySetInnerHTML={{ __html: contentText }}
          />
        )}

        {/* SECTIONS LIST (With #FF6200 Section Titles) */}
        {sectionsList.length > 0 && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: { xs: 3, md: 4 },
            }}
          >
            {sectionsList.map((sec: any, idx: number) => {
              const secTitle = sec.title || sec.heading || `Section ${idx + 1}`;
              const secDesc = sec.description || sec.content || sec.body || "";
              return (
                <Box
                  key={idx}
                  sx={{ display: "flex", flexDirection: "column", gap: 1 }}
                >
                  <Typography
                    variant="h4"
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      color: COLORS.PRIMARY,
                      fontSize: { xs: "1.2rem", sm: "1.45rem", md: "1.6rem" },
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
                      fontFamily: FONTS.PRIMARY,
                      fontSize: { xs: "0.95rem", sm: "1rem", md: "1.05rem" },
                      color: "#475569",
                      lineHeight: { xs: 1.75, md: 1.85 },
                      overflowWrap: "anywhere",
                      wordBreak: "break-word",
                      "& p": { mb: 1.5 },
                      "& ul, & ol": { pl: { xs: 2.5, md: 3 }, mb: 1.5 },
                      "& li": { mb: 0.5 },
                      "& img": {
                        maxWidth: "100%",
                        height: "auto",
                        borderRadius: "12px",
                        display: "block",
                        my: 1.5,
                      },
                      "& table": {
                        display: "block",
                        width: "100%",
                        overflowX: "auto",
                        maxWidth: "100%",
                      },
                      "& blockquote": {
                        borderLeft: "4px solid #FF6200",
                        pl: { xs: 2, md: 2.5 },
                        pr: { xs: 1.5, md: 2 },
                        py: 1,
                        my: 2,
                        bgcolor: "#FFF8F2",
                        borderRadius: "0 8px 8px 0",
                      },
                      "& a": {
                        color: "#FF6200 !important",
                        textDecoration: "none",
                        fontWeight: 700,
                        "&:hover": {
                          color: "#E65800 !important",
                          textDecoration: "none",
                        },
                        "& strong, & b": { color: "#FF6200 !important" },
                      },
                      "& a strong, & a b": { color: "#FF6200 !important" },
                    }}
                    dangerouslySetInnerHTML={{ __html: secDesc }}
                  />
                </Box>
              );
            })}
          </Box>
        )}

        {/* Related Blogs Section: More Sacred Wisdom */}
        <RelatedBlogsSection currentBlogId={effectiveId || blog?.id || ""} />
      </Container>

      {/* Full-width CTA Banner right above footer */}
      <BlogCtaBanner />
    </Box>
  );
}
