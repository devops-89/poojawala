"use client";

import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Button, SxProps, Theme } from "@mui/material";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

interface CustomerBackButtonProps {
  label?: string;
  href?: string;
  onClick?: () => void;
  sx?: SxProps<Theme>;
}

/** Consistent pill-style Back navigation button for Customer Portal pages. */
export default function CustomerBackButton({
  label = "Back to Dashboard",
  href = "/customer/dashboard",
  onClick,
  sx,
}: CustomerBackButtonProps) {
  const router = useRouter();

  const mergedSx: SxProps<Theme> = [
    {
      color: COLORS.PRIMARY,
      borderColor: "#FFD4BC",
      bgcolor: "#FFF0E6",
      borderRadius: "20px",
      fontFamily: FONTS.OUTFIT,
      fontWeight: 700,
      fontSize: { xs: "12px", sm: "12.5px" },
      textTransform: "none",
      px: { xs: 1.5, sm: 2 },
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

  const icon = <ArrowBackIcon sx={{ fontSize: "15px !important" }} />;

  if (onClick) {
    return (
      <Button
        type="button"
        onClick={onClick}
        variant="outlined"
        size="small"
        startIcon={icon}
        sx={mergedSx}
      >
        {label}
      </Button>
    );
  }

  return (
    <Button
      component={NextLink}
      href={href || "/customer/dashboard"}
      onClick={!href ? () => router.back() : undefined}
      variant="outlined"
      size="small"
      startIcon={icon}
      sx={mergedSx}
    >
      {label}
    </Button>
  );
}
