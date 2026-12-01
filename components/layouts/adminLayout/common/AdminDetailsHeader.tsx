"use client";
import { FONTS } from "@/utils/fonts";

import AppBreadcrumbs from "@/components/widgets/AppBreadcrumbs";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Box, Button, Typography } from "@mui/material";
import NextLink from "next/link";
import React from "react";

import { BreadcrumbItem, AdminDetailsHeaderProps } from "@/utils/types";
export type { BreadcrumbItem, AdminDetailsHeaderProps };

export default function AdminDetailsHeader({
  title,
  breadcrumbs,
  backHref,
  backLabel,
  onBack,
  showBackButton = true,
  actionButton,
  children,
}: AdminDetailsHeaderProps) {
  const parentBreadcrumb = breadcrumbs?.find((b) => Boolean(b.href));
  const resolvedBackHref = backHref || parentBreadcrumb?.href;
  const resolvedBackLabel =
    backLabel ||
    (parentBreadcrumb?.label ? `Back to ${parentBreadcrumb.label}` : "Back");

  const shouldRenderBack =
    showBackButton && Boolean(resolvedBackHref || onBack);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1, sm: 1.5 }, width: "100%" }}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <AppBreadcrumbs items={breadcrumbs} />
      )}

      <Box
        sx={{
          display: "flex",
          alignItems: children ? "flex-start" : "center",
          justifyContent: "space-between",
          gap: { xs: 1.5, sm: 2 },
          flexWrap: "wrap",
          width: "100%",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            flexWrap: "wrap",
            minWidth: 0,
            flex: 1,
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#0f172a",
              fontFamily: FONTS.OUTFIT,
              letterSpacing: "-0.02em",
              fontSize: { xs: "1.15rem", sm: "1.5rem", md: "1.75rem" },
              lineHeight: 1.25,
            }}
          >
            {title}
          </Typography>
          {children}
        </Box>

        {(shouldRenderBack || actionButton) && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexShrink: 0,
            }}
          >
            {shouldRenderBack && (
              <Button
                component={resolvedBackHref ? NextLink : "button"}
                href={resolvedBackHref || undefined}
                onClick={onBack}
                variant="outlined"
                startIcon={<ArrowBackIcon sx={{ fontSize: { xs: 15, sm: 16 } }} />}
                sx={{
                  color: "#64748B",
                  borderColor: "#E2E8F0",
                  bgcolor: "#FFFFFF",
                  borderRadius: "10px",
                  fontSize: { xs: "12px", sm: "13px" },
                  fontFamily: FONTS.OUTFIT,
                  textTransform: "none",
                  fontWeight: 600,
                  px: { xs: 1.25, sm: 2 },
                  height: { xs: "32px", sm: "36px" },
                  transition: "all 0.2s ease",
                  whiteSpace: "nowrap",
                  "&:hover": {
                    borderColor: "#CBD5E1",
                    bgcolor: "#F8FAFC",
                    color: "#1E293B",
                  },
                }}
              >
                <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>
                  Back
                </Box>
                <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                  {resolvedBackLabel}
                </Box>
              </Button>
            )}

            {actionButton}
          </Box>
        )}
      </Box>
    </Box>
  );
}
