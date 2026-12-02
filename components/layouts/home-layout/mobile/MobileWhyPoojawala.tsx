import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { Box, Chip, Typography } from "@mui/material";
import React from "react";
import MobileSectionHeader from "./MobileSectionHeader";

const PILLARS = [
  "Verified Pandits",
  "Transparent Pricing",
  "Regional Languages",
];

const MobileWhyPoojawala = () => (
  <Box component="section" id="why-poojawala" sx={{ px: 2, pt: 4 }}>
    <Box
      sx={{
        p: 2.25,
        borderRadius: "20px",
        bgcolor: COLORS.CREAM_LIGHT,
        border: `1px solid ${COLORS.BORDER_LIGHT}`,
      }}
    >
      <MobileSectionHeader eyebrow="WHY US" title="Why 1Pooja?" />

      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontSize: "13.5px",
          color: COLORS.TEXT_SECONDARY,
          lineHeight: 1.6,
          mb: 1.25,
        }}
      >
        1Pooja connects families with{" "}
        <Box
          component="span"
          sx={{
            color: COLORS.RED_DARK,
            fontStyle: "italic",
            fontWeight: 700,
          }}
        >
          verified pandits and purohits
        </Box>{" "}
        for religious ceremonies across India.
      </Typography>

      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontSize: "13px",
          color: COLORS.TEXT_SECONDARY,
          lineHeight: 1.55,
          mb: 2,
        }}
      >
        From Griha Pravesh and Satyanarayan Pooja to weddings and festivals,
        enjoy convenient booking, transparent pricing, and regional language
        support.
      </Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
        {PILLARS.map((label) => (
          <Chip
            key={label}
            label={label}
            size="small"
            sx={{
              bgcolor: COLORS.WHITE,
              border: `1px solid ${COLORS.BORDER_LIGHT}`,
              color: COLORS.TEXT_DARK,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              fontSize: "11.5px",
              borderRadius: "10px",
            }}
          />
        ))}
      </Box>
    </Box>
  </Box>
);

export default React.memo(MobileWhyPoojawala);
