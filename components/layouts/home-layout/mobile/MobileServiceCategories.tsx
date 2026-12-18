"use client";

import { getServiceCategoriesAPI } from "@/api/serviceControllers";
import EmptyStateCard from "@/components/widgets/EmptyStateCard";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { normalizePoojaText } from "@/utils/helpers";
import { CategoryItem } from "@/utils/types";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import { Box, Skeleton, Typography } from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import MobileSectionHeader from "./MobileSectionHeader";

const FALLBACK_CATEGORY_IMAGE = "/images/home/poojaPackages/satyanarayan.webp";

const extractCategories = (res: any): CategoryItem[] => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.categories)) return res.data.categories;
  if (Array.isArray(res?.categories)) return res.categories;
  return [];
};

const MobileServiceCategories = () => {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        setLoading(true);
        const res = await getServiceCategoriesAPI(1, 100, "", true);
        if (!isMounted) return;
        setCategories(
          extractCategories(res).filter((c: any) => c.isActive !== false),
        );
      } catch (error) {
        console.error("Failed to fetch mobile service categories:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleViewAll = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("home_restore_section", "pooja-by-category");
    }
    router.push("/services");
  }, [router]);

  const handleCategoryClick = (cat: CategoryItem) => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("home_restore_section", "pooja-by-category");
    }
    router.push(`/services?categoryId=${cat.id}`);
  };

  return (
    <Box component="section" id="pooja-by-category" sx={{ px: 2, pt: 4 }}>
      <MobileSectionHeader
        eyebrow="CATEGORIES"
        title="Explore Pooja by Category"
        actionLabel={categories.length > 0 ? "View all" : undefined}
        onAction={handleViewAll}
      />

      {loading ? (
        <Box sx={{ display: "flex", gap: 1.5, overflow: "hidden" }}>
          {[1, 2, 3].map((item) => (
            <Skeleton
              key={item}
              variant="rounded"
              width={160}
              height={190}
              sx={{ flexShrink: 0, borderRadius: "18px" }}
            />
          ))}
        </Box>
      ) : categories.length === 0 ? (
        <EmptyStateCard
          icon={<CategoryOutlinedIcon sx={{ fontSize: 32 }} />}
          title="No Categories Available"
          description="Currently, no pooja categories are available. Explore all our pooja services directly!"
          actionText="Explore Services"
          actionHref="/services"
        />
      ) : (
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            overflowX: "auto",
            pb: 1,
            scrollSnapType: "x mandatory",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          {categories.map((cat) => {
            const imageUrl =
              cat.iconDownloadurl || cat.iconUrl || FALLBACK_CATEGORY_IMAGE;

            return (
              <Box
                key={cat.id}
                onClick={() => handleCategoryClick(cat)}
                sx={{
                  flexShrink: 0,
                  width: "160px",
                  height: "195px",
                  scrollSnapAlign: "start",
                  position: "relative",
                  borderRadius: "18px",
                  overflow: "hidden",
                  cursor: "pointer",
                  boxShadow: "0 6px 18px rgba(0, 0, 0, 0.08)",
                }}
              >
                <Image
                  src={imageUrl}
                  alt={cat.name || "Category"}
                  fill
                  unoptimized={
                    typeof imageUrl === "string" && imageUrl.startsWith("http")
                  }
                  sizes="160px"
                  style={{ objectFit: "cover" }}
                  loading="lazy"
                />
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, transparent 30%, rgba(0, 0, 0, 0.85) 100%)",
                  }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    p: 1.5,
                    zIndex: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: "15px",
                      color: COLORS.WHITE,
                      lineHeight: 1.25,
                      mb: 0.4,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {normalizePoojaText(cat.name)}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      color: COLORS.PRIMARY_LIGHT,
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "12px",
                        fontWeight: 700,
                      }}
                    >
                      Explore
                    </Typography>
                    <ArrowForwardIcon sx={{ fontSize: 13 }} />
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default React.memo(MobileServiceCategories);
