"use client";
import React, { useCallback, useEffect, useState } from "react";
import NextLink from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CategoryIcon from "@mui/icons-material/Category";

import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { getServiceCategoryByIdAPI } from "@/api/serviceControllers";
import AdminDetailsHeader from "@/components/layouts/adminLayout/common/AdminDetailsHeader";
import { useSnackbarStore } from "@/stores/snackbarStore";

export default function AdminCategoryDetailsContent() {
  const params = useParams();
  const categoryId = params.id as string;

  const [category, setCategory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { showSnackbar } = useSnackbarStore();

  const fetchCategoryDetails = useCallback(async () => {
    if (!categoryId) return;
    try {
      setLoading(true);
      const res = await getServiceCategoryByIdAPI(categoryId);
      const catObj = res?.data?.data || res?.data || res;
      if (catObj && (catObj.id || catObj._id || catObj.name)) {
        setCategory(catObj);
      } else {
        showSnackbar("Failed to load category details", "error");
      }
    } catch (err) {
      console.error("Error fetching category details:", err);
      showSnackbar("Error fetching category details", "error");
    } finally {
      setLoading(false);
    }
  }, [categoryId, showSnackbar]);

  useEffect(() => {
    fetchCategoryDetails();
  }, [fetchCategoryDetails]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "-";
      return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return "-";
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "55vh",
        }}
      >
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  if (!category) {
    return (
      <Box sx={{ textAlign: "center", py: 10 }}>
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontSize: "20px",
            fontWeight: 700,
            color: "#64748b",
            mb: 2,
          }}
        >
          Category Not Found
        </Typography>
        <Button
          component={NextLink}
          href="/admin/service-categories"
          startIcon={<ArrowBackIcon />}
          sx={{
            fontFamily: FONTS.OUTFIT,
            textTransform: "none",
            color: COLORS.PRIMARY,
            fontWeight: 700,
          }}
        >
          Back to Categories
        </Button>
      </Box>
    );
  }

  const catId = category.id || category._id || categoryId;
  const title = category.name || category.title || "Category Details";
  const type = category.categoryType || "SERVICE";
  const isService = type === "SERVICE";
  const iconUrl =
    category.iconDownloadurl ||
    category.iconUrl ||
    category.image ||
    category.imageUrl ||
    "";
  const isActive = category.isActive !== false;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2.5, sm: 3 } }}>
      {/* Top Header matching other details pages */}
      <AdminDetailsHeader
        title={title}
        breadcrumbs={[
          { label: "Categories", href: "/admin/service-categories" },
          { label: title },
        ]}
      />

      {/* Clean Details Card displaying only original popup fields */}
      <Paper
        elevation={0}
        sx={{
          maxWidth: { xs: "100%", md: 800 },
          p: { xs: 2, sm: 3.5 },
          borderRadius: { xs: "14px", sm: "16px" },
          bgcolor: "#FFFFFF",
          border: "1px solid #EFEAE3",
          boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
          display: "flex",
          flexDirection: "column",
          gap: { xs: 2, sm: 2.5 },
        }}
      >
        {/* Top: Icon + Name + Active Chip */}
        <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, sm: 2 } }}>
          <Box
            sx={{
              width: { xs: 52, sm: 64 },
              height: { xs: 52, sm: 64 },
              borderRadius: { xs: "12px", sm: "14px" },
              overflow: "hidden",
              bgcolor: "#FFF0E6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              border: "1.5px solid #FFD4BC",
              flexShrink: 0,
            }}
          >
            {iconUrl ? (
              <Image
                src={iconUrl}
                alt={title}
                fill
                style={{ objectFit: "cover" }}
                unoptimized
              />
            ) : (
              <CategoryIcon sx={{ color: COLORS.PRIMARY, fontSize: { xs: 26, sm: 32 } }} />
            )}
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: { xs: "1.05rem", sm: "1.25rem" },
                color: "#1e293b",
                lineHeight: 1.25,
              }}
            >
              {title}
            </Typography>
            <Chip
              label={isActive ? "Active" : "Inactive"}
              size="small"
              sx={{
                mt: 0.6,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: "0.75rem",
                bgcolor: isActive ? "#dcfce7" : "#fee2e2",
                color: isActive ? "#166534" : "#991b1b",
                borderRadius: "6px",
                height: 22,
              }}
            />
          </Box>
        </Box>

        <Divider sx={{ borderColor: "#F1F5F9" }} />

        {/* Description */}
        <Box>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              fontSize: { xs: "0.75rem", sm: "0.8rem" },
              color: "#94a3b8",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              mb: 0.5,
            }}
          >
            DESCRIPTION
          </Typography>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 400,
              fontSize: { xs: "0.9rem", sm: "0.95rem" },
              color: "#334155",
              lineHeight: 1.6,
            }}
          >
            {category.description || "No description provided."}
          </Typography>
        </Box>

        {/* Meta Title (SEO) if exists */}
        {category.metaTitle && (
          <Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: { xs: "0.75rem", sm: "0.8rem" },
                color: "#94a3b8",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                mb: 0.5,
              }}
            >
              META TITLE (SEO)
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 400,
                fontSize: { xs: "0.9rem", sm: "0.95rem" },
                color: "#334155",
              }}
            >
              {category.metaTitle}
            </Typography>
          </Box>
        )}

        {/* Meta Description (SEO) if exists */}
        {category.metaDescription && (
          <Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: { xs: "0.75rem", sm: "0.8rem" },
                color: "#94a3b8",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                mb: 0.5,
              }}
            >
              META DESCRIPTION (SEO)
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 400,
                fontSize: { xs: "0.9rem", sm: "0.95rem" },
                color: "#334155",
                lineHeight: 1.6,
              }}
            >
              {category.metaDescription}
            </Typography>
          </Box>
        )}

        {/* Metadata Grid: Category ID, Category Type, Created At */}
        <Grid container spacing={{ xs: 1.5, sm: 2.5 }} sx={{ pt: 0.5 }}>
          <Grid size={{ xs: 4, sm: 4 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: { xs: "0.7rem", sm: "0.8rem" },
                color: "#94a3b8",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                mb: 0.4,
              }}
            >
              CATEGORY ID
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: { xs: "0.85rem", sm: "0.95rem" },
                color: COLORS.PRIMARY,
              }}
            >
              C-{catId}
            </Typography>
          </Grid>

          <Grid size={{ xs: 4, sm: 4 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: { xs: "0.7rem", sm: "0.8rem" },
                color: "#94a3b8",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                mb: 0.4,
              }}
            >
              CATEGORY TYPE
            </Typography>
            <Chip
              label={isService ? "Service" : type === "PRODUCT" ? "Product" : type}
              size="small"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: { xs: "0.7rem", sm: "0.75rem" },
                bgcolor: isService ? "#e0f2fe" : "#fef3c7",
                color: isService ? "#0369a1" : "#b45309",
                borderRadius: "6px",
                height: 22,
              }}
            />
          </Grid>

          {category.createdAt && (
            <Grid size={{ xs: 4, sm: 4 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: { xs: "0.7rem", sm: "0.8rem" },
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  mb: 0.4,
                }}
              >
                CREATED AT
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 500,
                  fontSize: { xs: "0.82rem", sm: "0.95rem" },
                  color: "#1e293b",
                  whiteSpace: "nowrap",
                }}
              >
                {formatDate(category.createdAt)}
              </Typography>
            </Grid>
          )}
        </Grid>
      </Paper>
    </Box>
  );
}
