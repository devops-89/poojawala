"use client";

import { LISTING_HERO_CONTAINER_SX } from "@/components/widgets/heroStyles";
import {
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  useMediaQuery,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { getAllBlogsAPI } from "@/api/blogControllers";
import { STATIC_BLOGS } from "@/utils/staticBlogs";
import BlogCardGrid from "./BlogCardGrid";
import { extractBlogsList } from "./blogUtils";
import FeaturedBlogSection from "./FeaturedBlogSection";
import MobileBlogsLayout from "./mobile/MobileBlogsLayout";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

const BLOGS_PER_PAGE = 6;

type PaginationPayload = {
  total?: number | string;
  totalCount?: number | string;
  totalPages?: number | string;
  pageCount?: number | string;
  lastPage?: number | string;
};

type BlogsApiResponse = {
  pagination?: PaginationPayload;
  meta?: PaginationPayload;
  total?: number | string;
  data?: {
    pagination?: PaginationPayload;
    total?: number | string;
  };
};

type BlogItem = {
  id?: string | number;
  _id?: string | number;
  slug?: string;
  title?: string;
  heading?: string;
  isActive?: boolean;
  isFeatured?: boolean;
};

const extractPaginationMeta = (res: unknown, itemCount: number) => {
  const payload = (res ?? {}) as BlogsApiResponse;
  const pag =
    payload.pagination || payload.data?.pagination || payload.meta || {};
  const total =
    Number(
      pag.total ?? pag.totalCount ?? payload.total ?? payload.data?.total,
    ) || itemCount;
  const totalPages =
    Number(pag.totalPages ?? pag.pageCount ?? pag.lastPage) ||
    Math.max(1, Math.ceil(total / BLOGS_PER_PAGE));
  return { total, totalPages };
};

export default function BlogsLayout() {
  const isMobile = useMediaQuery("(max-width:600px)");
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [featuredBlog, setFeaturedBlog] = useState<BlogItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const seenIdentifiersRef = useRef<Set<string>>(new Set());
  const featuredIdRef = useRef<string | null>(null);
  const pageOneRenderedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchQuery.trim();
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let isMounted = true;

    const getBlogKey = (blog: BlogItem) =>
      String(blog.id ?? blog._id ?? blog.slug ?? "");

    const fetchBlogs = async () => {
      try {
        setLoading(true);
        // Fetch one extra record on page 1 so extracting a Featured post still fills 6 grid cards.
        const requestLimit =
          page === 1 && !debouncedSearch ? BLOGS_PER_PAGE + 1 : BLOGS_PER_PAGE;

        const res = await getAllBlogsAPI(
          page,
          requestLimit,
          debouncedSearch,
          "PUBLISHED",
        );
        if (!isMounted) return;

        const rawList = extractBlogsList(res) as BlogItem[];
        const activeBlogs = rawList.filter((b) => b.isActive !== false);

        if (page === 1 && !debouncedSearch) {
          seenIdentifiersRef.current = new Set();
        }

        const { total } = extractPaginationMeta(res, activeBlogs.length);

        let nextFeatured: BlogItem | null = null;
        let currentPageItems = activeBlogs;

        if (page === 1 && !debouncedSearch) {
          nextFeatured = activeBlogs.find((b) => b.isFeatured === true) || null;
          setFeaturedBlog(nextFeatured);
          featuredIdRef.current = nextFeatured
            ? getBlogKey(nextFeatured)
            : null;

          const nonFeatured = nextFeatured
            ? activeBlogs.filter((b) => getBlogKey(b) !== featuredIdRef.current)
            : activeBlogs;
          currentPageItems = nonFeatured.slice(0, BLOGS_PER_PAGE);

          const renderedIds = new Set<string>();
          if (featuredIdRef.current) {
            renderedIds.add(featuredIdRef.current);
          }
          currentPageItems.forEach((b) => {
            const key = getBlogKey(b);
            if (key) renderedIds.add(key);
          });
          pageOneRenderedIdsRef.current = renderedIds;
        } else if (debouncedSearch) {
          setFeaturedBlog(null);
          featuredIdRef.current = null;
          pageOneRenderedIdsRef.current = new Set();
        } else {
          currentPageItems = activeBlogs.filter((b) => {
            const key = getBlogKey(b);
            return (
              key !== featuredIdRef.current &&
              !pageOneRenderedIdsRef.current.has(key)
            );
          });
        }

        // Only mark rendered/fetched non-duplicate records as seen for static fallback checks.
        const recordsToMark =
          page === 1 && !debouncedSearch
            ? nextFeatured
              ? [nextFeatured, ...currentPageItems]
              : currentPageItems
            : activeBlogs;
        recordsToMark.forEach((b) => {
          [b.slug, b.id, b.title, b.heading].forEach((val) => {
            if (val) {
              seenIdentifiersRef.current.add(String(val).trim().toLowerCase());
            }
          });
        });

        const unseenStatic = !debouncedSearch
          ? STATIC_BLOGS.filter(
              (sb) =>
                !seenIdentifiersRef.current.has(sb.slug.toLowerCase()) &&
                !seenIdentifiersRef.current.has(sb.id.toLowerCase()) &&
                !seenIdentifiersRef.current.has(sb.title.toLowerCase()),
            )
          : [];

        const nonFeaturedDbTotal =
          !debouncedSearch && featuredIdRef.current
            ? Math.max(0, total - 1)
            : total;
        const computedTotalPages = Math.max(
          1,
          Math.ceil(
            (nonFeaturedDbTotal + unseenStatic.length) / BLOGS_PER_PAGE,
          ),
        );
        const shouldAppendStatic =
          !debouncedSearch && page >= computedTotalPages;

        const combinedPageBlogs = shouldAppendStatic
          ? [...currentPageItems, ...unseenStatic]
          : currentPageItems;

        setBlogs(combinedPageBlogs);
        setTotalPages(computedTotalPages);
        setTotalCount(total + unseenStatic.length);
      } catch (err) {
        console.error("Failed to fetch public blogs", err);
        if (isMounted) {
          const fallback = debouncedSearch
            ? STATIC_BLOGS.filter((sb) =>
                sb.title.toLowerCase().includes(debouncedSearch.toLowerCase()),
              )
            : STATIC_BLOGS;
          const feat = !debouncedSearch
            ? fallback.find((b) => b.isFeatured === true) || null
            : null;
          setFeaturedBlog(feat);
          setBlogs(fallback);
          setTotalPages(1);
          setTotalCount(fallback.length);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchBlogs();

    return () => {
      isMounted = false;
    };
  }, [page, debouncedSearch]);

  const activeFeatured = page === 1 && !debouncedSearch ? featuredBlog : null;

  const otherBlogs = useMemo(
    () =>
      activeFeatured
        ? blogs.filter((b) => String(b.id) !== String(activeFeatured.id))
        : blogs,
    [blogs, activeFeatured],
  );

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  if (isMobile) {
    return (
      <MobileBlogsLayout
        featuredBlog={activeFeatured}
        otherBlogs={otherBlogs}
        loading={loading}
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        onPageChange={setPage}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />
    );
  }

  return (
    <Box
      sx={{
        bgcolor: COLORS.CREAM_ULTRA_LIGHT,
        minHeight: "100vh",
        pb: 10,
        position: "relative",
      }}
    >
      {/* Hero Section matching listing page banner proportions */}
      <Box
        sx={{
          ...LISTING_HERO_CONTAINER_SX,
          backgroundImage: {
            xs: "linear-gradient(180deg, rgba(12, 6, 2, 0.78) 0%, rgba(12, 6, 2, 0.52) 60%, rgba(12, 6, 2, 0.18) 100%), url(/images/home/hero/heroSectionHome-mobile.webp)",
            sm: "linear-gradient(90deg, rgba(12, 6, 2, 0.82) 0%, rgba(12, 6, 2, 0.55) 55%, rgba(12, 6, 2, 0.12) 80%, transparent 100%), url(/images/home/hero/heroSectionHome.webp)",
            md: "linear-gradient(90deg, rgba(12, 6, 2, 0.84) 0%, rgba(12, 6, 2, 0.55) 42%, rgba(12, 6, 2, 0.15) 68%, transparent 85%), url(/images/home/hero/heroSectionHome.webp)",
          },
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Content */}
          <Box
            sx={{
              maxWidth: { xs: "100%", md: "620px" },
              mt: "auto",
              mb: "auto",
              position: "relative",
              zIndex: 2,
            }}
          >
            <Typography
              component="h1"
              sx={{
                fontFamily: FONTS.DM_SANS,
                fontWeight: 800,
                color: "#FFFFFF",
                mb: { xs: 1.5, md: 3 },
                fontSize: { xs: "1.85rem", sm: "2.4rem", md: "48px" },
                lineHeight: { xs: 1.2, md: 1.22 },
                letterSpacing: "-0.03em",
                textShadow:
                  "0 2px 10px rgba(0, 0, 0, 0.85), 0 4px 20px rgba(0, 0, 0, 0.7)",
              }}
            >
              Explore Our Articles &{" "}
              <Box
                component="span"
                sx={{
                  display: { xs: "inline", sm: "block" },
                  fontWeight: 800,
                  color: "#FFB300",
                  textShadow:
                    "0 2px 10px rgba(0, 0, 0, 0.9), 0 0 25px rgba(255, 179, 0, 0.5)",
                }}
              >
                Vedic Wisdom
              </Box>
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontFamily: FONTS.DM_SANS,
                color: "#F1F5F9",
                fontWeight: 500,
                fontSize: { xs: "14.5px", sm: "15px", md: "16px" },
                lineHeight: 1.6,
                maxWidth: "520px",
                letterSpacing: "0em",
                textShadow: "0 1px 4px rgba(0, 0, 0, 0.9)",
              }}
            >
              Discover step-by-step Pooja Vidhis, festival guides, mantra
              meanings, and sacred insights written by verified Vedic Pandits
              and Acharyas.
            </Typography>
          </Box>
        </Container>
      </Box>

      {/* Search Bar (API-powered by title) */}
      <Container maxWidth="lg" sx={{ mt: { xs: 3, md: 4 }, mb: { xs: 1, md: 2 } }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: debouncedSearch && !loading ? "space-between" : "flex-end",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          {debouncedSearch && !loading && (
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "13.5px",
                color: "#6E5B50",
                fontWeight: 500,
              }}
            >
              {totalCount} {totalCount === 1 ? "article" : "articles"} found for &quot;{debouncedSearch}&quot;
            </Typography>
          )}
          <TextField
            fullWidth
            size="small"
            placeholder="Search articles by title..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: COLORS.PRIMARY, fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => handleSearchChange("")}
                      sx={{ color: "#8C7A6B" }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
            sx={{
              maxWidth: { xs: "100%", sm: 362 },
              bgcolor: "#FFFFFF",
              "& .MuiOutlinedInput-root": {
                borderRadius: "14px",
                fontFamily: FONTS.OUTFIT,
                fontSize: "14.5px",
                minHeight: "46px",
                boxShadow: "0 4px 16px rgba(44, 24, 16, 0.05)",
                "& fieldset": { borderColor: "#EFE6D5" },
                "&:hover fieldset": { borderColor: COLORS.PRIMARY },
                "&.Mui-focused fieldset": {
                  borderColor: COLORS.PRIMARY,
                  borderWidth: "1.5px",
                },
              },
            }}
          />
        </Box>
      </Container>

      {/* Featured Blog Section (Rendered on Page 1 if isFeatured === true) */}
      {activeFeatured && <FeaturedBlogSection blog={activeFeatured} />}

      {/* Public Blog Cards Grid with Server-Side Pagination */}
      {(!activeFeatured || otherBlogs.length > 0 || loading) && (
        <BlogCardGrid
          blogs={otherBlogs}
          loading={loading}
          hasFeatured={Boolean(activeFeatured)}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}

      {/* Empty Search State */}
      {!loading && debouncedSearch && !activeFeatured && otherBlogs.length === 0 && (
        <Container maxWidth="lg" sx={{ py: 6, textAlign: "center" }}>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "18px",
              color: "#2C1810",
              mb: 1,
            }}
          >
            No articles found for &quot;{debouncedSearch}&quot;
          </Typography>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "14px",
              color: "#6E5B50",
              mb: 2.5,
            }}
          >
            Try searching with another title keyword.
          </Typography>
          <Button
            variant="outlined"
            onClick={() => handleSearchChange("")}
            sx={{
              borderColor: COLORS.PRIMARY,
              color: COLORS.PRIMARY,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              textTransform: "none",
              borderRadius: "10px",
            }}
          >
            Clear Search
          </Button>
        </Container>
      )}
    </Box>
  );
}
