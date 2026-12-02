"use client";
import React from "react";
import CustomerBackButton from "@/components/widgets/CustomerBackButton";
import { Box, Typography } from "@mui/material";
import { FONTS } from "@/utils/fonts";

export default function CustomerAstrologersHeader() {
  return (
    <Box sx={{ mb: { xs: 2.5, sm: 3.5 } }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.25,
          mb: 0.75,
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            color: "#2C1810",
            fontSize: { xs: "1.65rem", sm: "2.1rem", md: "2.4rem" },
            lineHeight: 1.2,
          }}
        >
          Verified Vedic Astrologers
        </Typography>

        <CustomerBackButton />
      </Box>
      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          color: "#7C6A60",
          fontSize: { xs: "13.5px", sm: "15px" },
          lineHeight: 1.5,
          maxWidth: 620,
        }}
      >
        Connect with certified astrologers for Kundali matching, horoscope analysis, vastu consultations, and career guidance.
      </Typography>
    </Box>
  );
}
