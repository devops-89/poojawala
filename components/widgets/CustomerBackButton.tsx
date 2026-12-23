"use client";

import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Button, IconButton, SxProps, Theme } from "@mui/material";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

interface CustomerBackButtonProps {
  label?: string;
  href?: string;
  onClick?: () => void;
  sx?: SxProps<Theme>;
}

/**
 * Responsive Back button for Customer Portal pages:
 * compact circular arrow on mobile (`xs`) and full pill button on tablet/desktop (`sm+`).
 */
export default function CustomerBackButton({
  label = "Back to Dashboard",
  href = "/customer/dashboard",
  onClick,
  sx,
}: CustomerBackButtonProps) {
  const router = useRouter();

  const handleFallbackClick =
    onClick || (!href ? () => router.back() : undefined);

  const mergedDesktopSx: SxProps<Theme> = [
    {
      display: { xs: "none", sm: "inline-flex" },
      color: COLORS.PRIMARY,
      borderColor: "#FFD4BC",
      bgcolor: "#FFF0E6",
      borderRadius: "20px",
      fontFamily: FONTS.OUTFIT,
      fontWeight: 700,
      fontSize: "12.5px",
      textTransform: "none",
      px: 2,
      py: 0.55,
      minHeight: "32px",
      boxShadow: "none",
      whiteSpace: "nowrap",
      flexShrink: 0,
      transition: "all 0.2s ease",
      "&:hover": {
        bgcolor: "#FFE4D4",
        borderColor: COLORS.PRIMARY,
      },
    },
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ];

  const mobileSx: SxProps<Theme> = [
    {
      display: { xs: "inline-flex", sm: "none" },
      width: 32,
      height: 32,
      flexShrink: 0,
      bgcolor: "#FFF4ED",
      color: COLORS.PRIMARY,
      border: "1px solid #FFE0CC",
      "&:hover": {
        bgcolor: "#FFE8D9",
        borderColor: COLORS.PRIMARY,
      },
    },
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ];

  return (
    <>
      <IconButton
        component={!handleFallbackClick && href ? NextLink : "button"}
        href={!handleFallbackClick && href ? href : undefined}
        onClick={handleFallbackClick}
        aria-label={label}
        size="small"
        sx={mobileSx}
      >
        <ArrowBackIcon sx={{ fontSize: 17 }} />
      </IconButton>

      <Button
        component={!handleFallbackClick && href ? NextLink : "button"}
        href={!handleFallbackClick && href ? href : undefined}
        onClick={handleFallbackClick}
        type={!handleFallbackClick ? undefined : "button"}
        variant="outlined"
        size="small"
        startIcon={<ArrowBackIcon sx={{ fontSize: "15px !important" }} />}
        sx={mergedDesktopSx}
      >
        {label}
      </Button>
    </>
  );
}
