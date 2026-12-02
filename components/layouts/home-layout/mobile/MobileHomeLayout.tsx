"use client";

import { COLORS } from "@/utils/enums";
import { Box } from "@mui/material";
import React from "react";
import MobileFeaturesStrip from "./MobileFeaturesStrip";
import MobileHeroSection from "./MobileHeroSection";
import MobilePoojaProcess from "./MobilePoojaProcess";
import MobilePopularPackages from "./MobilePopularPackages";
import MobileServiceCategories from "./MobileServiceCategories";
import MobileTemplesSection from "./MobileTemplesSection";
import MobileTestimonials from "./MobileTestimonials";
import MobileUpcomingFestivals from "./MobileUpcomingFestivals";
import MobileWhyPoojawala from "./MobileWhyPoojawala";

const MobileHomeLayout = () => (
  <Box
    sx={{
      bgcolor: COLORS.BG_MAIN,
      minHeight: "100vh",
      pb: 6,
      overflowX: "hidden",
    }}
  >
    <MobileHeroSection />
    <MobileFeaturesStrip />
    <MobilePopularPackages />
    <MobilePoojaProcess />
    <MobileServiceCategories />
    <MobileTemplesSection />
    <MobileUpcomingFestivals />
    <MobileTestimonials />
    <MobileWhyPoojawala />
  </Box>
);

export default React.memo(MobileHomeLayout);
