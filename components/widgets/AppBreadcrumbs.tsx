"use client";
import React from "react";
import { Breadcrumbs, Typography } from "@mui/material";
import Link from "next/link";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import { BreadcrumbItem } from "@/utils/types";
export type { BreadcrumbItem };

interface AppBreadcrumbsProps {
  items: BreadcrumbItem[];
  sx?: any;
}

export default function AppBreadcrumbs({ items, sx }: AppBreadcrumbsProps) {
  if (!items || items.length === 0) return null;

  return (
    <Breadcrumbs
      separator={
        <NavigateNextIcon
          sx={{ fontSize: 16, color: "#94a3b8" }}
        />
      }
      aria-label="breadcrumb"
      sx={{
        mb: { xs: 0.5, sm: 1 },
        fontFamily: FONTS.THEME_DEFAULT,
        fontSize: { xs: "12.5px", sm: "13.5px" },
        "& .MuiBreadcrumbs-ol": {
          flexWrap: "nowrap",
          alignItems: "center",
        },
        ...sx,
      }}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        if (isLast || !item.href) {
          return (
            <Typography
              key={index}
              sx={{
                fontFamily: FONTS.THEME_DEFAULT,
                fontSize: { xs: "12.5px", sm: "13.5px" },
                fontWeight: 700,
                color: COLORS.BRAND_ORANGE,
                maxWidth: { xs: 210, sm: 340, md: 460 },
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                display: "block",
              }}
            >
              {item.label}
            </Typography>
          );
        }

        return (
          <Link
            key={index}
            href={item.href}
            style={{
              textDecoration: "none",
              color: COLORS.SLATE_MUTED,
              fontFamily: FONTS.THEME_DEFAULT,
              fontSize: "inherit",
              fontWeight: 600,
              whiteSpace: "nowrap",
              transition: "color 0.2s ease",
            }}
          >
            {item.label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
}
