"use client";
import { FONTS } from "@/utils/fonts";

import AppBreadcrumbs from "@/components/widgets/AppBreadcrumbs";
import { Box, Typography } from "@mui/material";
import React from "react";

import { BreadcrumbItem, AdminDetailsHeaderProps } from "@/utils/types";
export type { BreadcrumbItem, AdminDetailsHeaderProps };

export default function AdminDetailsHeader({
  title,
  breadcrumbs,
  actionButton,
  children,
}: AdminDetailsHeaderProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { sm: "flex-start" },
        justifyContent: "space-between",
        gap: 2,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
        <Box>
          {breadcrumbs && breadcrumbs.length > 0 && (
            <AppBreadcrumbs items={breadcrumbs} />
          )}

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexWrap: "wrap",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: "#0f172a",
                fontFamily: FONTS.OUTFIT,
                letterSpacing: "-0.02em",
                fontSize: { xs: "1.35rem", sm: "1.75rem", md: "2rem" },
              }}
            >
              {title}
            </Typography>
            {children}
          </Box>
        </Box>
      </Box>

      {actionButton && <Box sx={{ flexShrink: 0 }}>{actionButton}</Box>}
    </Box>
  );
}
