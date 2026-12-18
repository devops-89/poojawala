"use client";

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import {
  Box,
  Card,
  CardActionArea,
  Chip,
  CircularProgress,
  Container,
  Grid,
  Pagination,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { getAllBlogsAPI } from "@/api/blogControllers";
import { mergeWithStaticBlogs } from "@/utils/staticBlogs";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

const getCategoryTag = (blog: any) => {
  const cat = blog.category || blog.categoryName;
  if (!cat) return "RITUALS";
  if (typeof cat === "string") return cat.toUpperCase();
  if (typeof cat === "object")
    return (cat.name || cat.title || "RITUALS").toUpperCase();
  return "RITUALS";
};

const getAuthorName = (blog: any) => {
  if (blog.authorName) return blog.authorName;
  const authorData = blog.author || blog.user || blog.createdBy;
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

const getBlogTitle = (blog: any) => {
  return blog.title || blog.heading || blog.name || "Untitled Article";
};

const getBlogContentSnippet = (blog: any) => {
  const rawText =
    blog.excerpt || blog.content || blog.body || blog.description || "";
  if (!rawText)
    return "Explore sacred insights, Vedic procedures, and authentic Samagri guidelines for your pooja.";
  const text = rawText
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 140 ? text.slice(0, 140) + "..." : text;
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "October 2026";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "October 2026";
  }
};

interface BlogCardGridProps {
  blogs?: any[];
  loading?: boolean;
  hasFeatured?: boolean;
  page?: number;
  totalPages?: number;
  onPageChange?: (nextPage: number) => void;
}

export default function BlogCardGrid({
  blogs: propsBlogs,
  loading: propsLoading,
  hasFeatured = false,
  page: externalPage,
  totalPages: externalTotalPages,
  onPageChange: externalOnPageChange,
}: BlogCardGridProps) {
  const [fetchedBlogs, setFetchedBlogs] = useState<any[]>([]);
  const [internalLoading, setInternalLoading] = useState(true);
  const [internalPage, setInternalPage] = useState(1);
  const gridTopRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 6;

  useEffect(() => {
    if (propsBlogs !== undefined) return;
    const fetchBlogs = async () => {
      try {
        setInternalLoading(true);
        const res = await getAllBlogsAPI(1, 50, "", "PUBLISHED");
        let rawList: any[] = [];
        if (Array.isArray(res)) rawList = res;
        else if (Array.isArray(res?.data)) rawList = res.data;
        else if (Array.isArray(res?.data?.data)) rawList = res.data.data;
        else if (Array.isArray(res?.blogs)) rawList = res.blogs;

        const activeBlogs = rawList.filter((b: any) => b.isActive !== false);
        setFetchedBlogs(mergeWithStaticBlogs(activeBlogs));
      } catch (err) {
        console.error("Failed to fetch public blogs", err);
        setFetchedBlogs(mergeWithStaticBlogs([]));
      } finally {
        setInternalLoading(false);
      }
    };

    fetchBlogs();
  }, [propsBlogs]);

  const displayBlogs = propsBlogs !== undefined ? propsBlogs : fetchedBlogs;
  const isLoading = propsLoading !== undefined ? propsLoading : internalLoading;

  // If there is already a featured blog on top and no other articles, hide the empty state box
  if (!isLoading && hasFeatured && displayBlogs.length === 0) {
    return null;
  }

  const isServerPaginated =
    externalPage !== undefined && externalOnPageChange !== undefined;
  const totalPages = isServerPaginated
    ? Math.max(1, externalTotalPages || 1)
    : Math.max(1, Math.ceil(displayBlogs.length / itemsPerPage));
  const activePage = isServerPaginated
    ? externalPage
    : Math.min(internalPage, totalPages);
  const paginatedBlogs = isServerPaginated
    ? displayBlogs
    : displayBlogs.slice(
        (activePage - 1) * itemsPerPage,
        activePage * itemsPerPage,
      );

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number,
  ) => {
    if (isServerPaginated) {
      externalOnPageChange(value);
    } else {
      setInternalPage(value);
    }
    if (gridTopRef.current) {
      const y =
        gridTopRef.current.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  const desktopCols = paginatedBlogs.length <= 2 ? 6 : 4;
  const imageHeight = paginatedBlogs.length <= 2 ? 250 : 215;

  return (
    <Container ref={gridTopRef} maxWidth="lg" sx={{ py: { xs: 3, md: 4.5 } }}>
      {/* Loading State */}
      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress sx={{ color: COLORS.PRIMARY }} />
        </Box>
      ) : displayBlogs.length === 0 ? (
        /* Empty State */
        <Box
          sx={{
            textAlign: "center",
            py: 10,
            px: 2,
            bgcolor: "#FFFDF9",
            borderRadius: "20px",
            border: "1px dashed #E5DEC9",
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#2D2926",
              mb: 1,
            }}
          >
            No Articles Found
          </Typography>
        </Box>
      ) : (
        <Grid
          container
          spacing={{ xs: 2.5, md: 3.5 }}
          sx={{
            alignItems: "stretch",
            justifyContent: displayBlogs.length === 1 ? "center" : "flex-start",
          }}
        >
          {paginatedBlogs.map((blog, idx) => {
            const categoryTag = getCategoryTag(blog);
            const author = getAuthorName(blog);
            const title = getBlogTitle(blog);
            const snippet = getBlogContentSnippet(blog);
            const dateText = formatDate(blog.publishedAt || blog.createdAt);
            const readTime = blog.readTime || 5;
            const cover =
              blog.coverImage ||
              blog.imageUrl ||
              blog.downloadUrl ||
              "/images/home/hero/heroSectionHome.webp";

            return (
              <Grid
                key={blog.id || idx}
                size={{ xs: 12, sm: 6, md: desktopCols }}
              >
                <Card
                  elevation={0}
                  sx={{
                    height: "100%",
                    borderRadius: "18px",
                    bgcolor: "white",
                    border: "1px solid #EFEAE0",
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                    boxShadow: "0 4px 16px rgba(44, 24, 16, 0.04)",
                    transition: "all 0.25s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: "0 14px 30px rgba(44, 24, 16, 0.09)",
                      borderColor: "#FFD6BA",
                      "& .blog-image": {
                        transform: "scale(1.04)",
                      },
                      "& .blog-read-more": {
                        gap: 0.75,
                      },
                    },
                  }}
                >
                  <CardActionArea
                    component={NextLink}
                    href={`/blogs/${blog.id}`}
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "stretch",
                      justifyContent: "space-between",
                      p: 0,
                    }}
                  >
                    <Box sx={{ width: "100%" }}>
                      {/* Cover Image Header */}
                      <Box
                        sx={{
                          width: "100%",
                          height: imageHeight,
                          overflow: "hidden",
                          position: "relative",
                          bgcolor: "#F8FAF2",
                        }}
                      >
                        <Box
                          component="img"
                          className="blog-image"
                          src={cover}
                          alt={title}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                            transition: "transform 0.4s ease",
                          }}
                        />
                        <Chip
                          icon={
                            <AccessTimeIcon
                              sx={{
                                fontSize: "13px !important",
                                color: "#475569 !important",
                              }}
                            />
                          }
                          label={`${readTime} min read`}
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 12,
                            right: 12,
                            height: 24,
                            bgcolor: "rgba(255, 253, 249, 0.94)",
                            backdropFilter: "blur(6px)",
                            color: "#334155",
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 700,
                            fontSize: "0.72rem",
                            borderRadius: "20px",
                            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
                          }}
                        />
                      </Box>

                      {/* Card Body */}
                      <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 800,
                            fontSize: "0.72rem",
                            letterSpacing: "0.09em",
                            color: COLORS.PRIMARY,
                            mb: 1,
                            textTransform: "uppercase",
                          }}
                        >
                          {categoryTag}
                        </Typography>

                        <Typography
                          variant="h5"
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 700,
                            fontSize: { xs: "1.12rem", sm: "1.2rem" },
                            lineHeight: 1.35,
                            color: COLORS.SLATE_DARK,
                            mb: 1.25,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {title}
                        </Typography>

                        <Typography
                          sx={{
                            fontFamily: FONTS.PRIMARY,
                            fontSize: "0.88rem",
                            color: COLORS.SLATE_MUTED,
                            lineHeight: 1.65,
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {snippet}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Footer Metadata + Read More Affordance */}
                    <Box
                      sx={{
                        width: "100%",
                        px: { xs: 2.5, sm: 3 },
                        pb: { xs: 2.25, sm: 2.5 },
                        pt: 0,
                      }}
                    >
                      <Box
                        sx={{
                          borderTop: "1px solid #F1F5F9",
                          pt: 1.75,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 1.5,
                        }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontFamily: FONTS.OUTFIT,
                              fontWeight: 700,
                              fontSize: "0.82rem",
                              color: "#1E293B",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {author}
                          </Typography>
                          <Typography
                            sx={{
                              fontFamily: FONTS.PRIMARY,
                              fontSize: "0.74rem",
                              color: "#94A3B8",
                            }}
                          >
                            {dateText}
                          </Typography>
                        </Box>

                        <Box
                          className="blog-read-more"
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.5,
                            color: COLORS.PRIMARY,
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            transition: "gap 0.2s ease",
                          }}
                        >
                          Read More
                          <ArrowForwardIcon sx={{ fontSize: 15 }} />
                        </Box>
                      </Box>
                    </Box>
                  </CardActionArea>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Pagination */}
      {!isLoading && displayBlogs.length > 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <Pagination
            count={totalPages}
            page={activePage}
            onChange={handlePageChange}
            shape="rounded"
            sx={{
              "& .MuiPaginationItem-root": {
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                borderRadius: "8px",
                "&.Mui-selected": {
                  bgcolor: COLORS.PRIMARY,
                  color: "white",
                  "&:hover": { bgcolor: COLORS.PRIMARY_DARK },
                },
              },
            }}
          />
        </Box>
      )}
    </Container>
  );
}
