"use client";

import React from "react";
import { Avatar, Box, Typography } from "@mui/material";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";

interface AdminOnboardSectionHeaderProps {
  number: number | string;
  title: string;
  subtitle?: string;
}

export default function AdminOnboardSectionHeader({
  number,
  title,
  subtitle,
}: AdminOnboardSectionHeaderProps) {
  // Strip any leading "1. ", "2. ", etc., so the number is never displayed twice
  const cleanTitle = title.replace(/^\d+\.?\s*/, "");

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.2, sm: 1.8 }, mb: { xs: 2, sm: 2.5 } }}>
      <Avatar
        sx={{
          width: { xs: 32, sm: 36 },
          height: { xs: 32, sm: 36 },
          bgcolor: "#fff7ed",
          color: COLORS.PRIMARY,
          fontWeight: 800,
          fontFamily: FONTS.OUTFIT,
          fontSize: { xs: "14px", sm: "15px" },
          border: "1.5px solid #fed7aa",
          flexShrink: 0,
        }}
      >
        {number}
      </Avatar>
      <Box>
        <Typography
          variant="h6"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            color: "#1e293b",
            fontSize: { xs: "15px", sm: "17px" },
            lineHeight: 1.3,
          }}
        >
          {cleanTitle}
        </Typography>
      </Box>
    </Box>
  );
}

