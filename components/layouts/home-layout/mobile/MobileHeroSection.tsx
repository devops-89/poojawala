"use client";

import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import SelfImprovementIcon from "@mui/icons-material/SelfImprovement";
import TempleHinduIcon from "@mui/icons-material/TempleHindu";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import { Box, Button, Typography } from "@mui/material";
import Link from "next/link";
import React from "react";

const QUICK_LINKS = [
  {
    label: "All Poojas",
    href: "/services",
    icon: AutoAwesomeIcon,
  },
  {
    label: "Live E-Pooja",
    href: "/services?isOnline=true",
    icon: VideocamOutlinedIcon,
  },
  {
    label: "Temples",
    href: "/temples",
    icon: TempleHinduIcon,
  },
  {
    label: "Astrologers",
    href: "/astrologers",
    icon: SelfImprovementIcon,
  },
];

const MobileHeroSection = () => (
  <Box component="section">
    <Box
      sx={{
        position: "relative",
        width: "100%",
        minHeight: "340px",
        overflow: "hidden",
        borderBottomLeftRadius: "24px",
        borderBottomRightRadius: "24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        px: 2,
        pt: 4,
        pb: 3.25,
      }}
    >
      <Box
        component="img"
        src="/images/homeHero-mobile.webp"
        alt="Sacred Pooja Hero"
        loading="eager"
        decoding="sync"
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: 0,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(12, 6, 2, 0.55) 0%, rgba(12, 6, 2, 0.72) 55%, rgba(12, 6, 2, 0.9) 100%)",
          zIndex: 1,
        }}
      />

      <Box sx={{ position: "relative", zIndex: 2 }}>
        <Typography
          component="h1"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            fontSize: "27px",
            lineHeight: 1.18,
            color: COLORS.WHITE,
            mb: 1,
          }}
        >
          Sacred Rituals,{" "}
          <Box component="span" sx={{ display: "block", color: "#FFB300" }}>
            One Booking Away
          </Box>
        </Typography>

        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontSize: "13.5px",
            lineHeight: 1.5,
            color: "rgba(255, 255, 255, 0.9)",
            mb: 2.25,
          }}
        >
          Book verified Pandits for Pooja, Astrology, and Vastu — at home, at a
          temple, or online.
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25 }}>
          <Button
            component={Link}
            href="/sign-up?from=book-now"
            prefetch={false}
            variant="contained"
            disableElevation
            sx={{
              flex: 1,
              bgcolor: COLORS.PRIMARY,
              color: COLORS.WHITE,
              borderRadius: "14px",
              py: 1.15,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "13.5px",
              textTransform: "none",
              boxShadow: `0 4px 14px ${COLORS.PRIMARY_SHADOW}`,
              "&:hover": { bgcolor: COLORS.PRIMARY_HOVER },
            }}
          >
            Book Now
          </Button>
          <Button
            component={Link}
            href="/astrologers"
            prefetch={false}
            variant="outlined"
            sx={{
              flex: 1,
              borderColor: "rgba(255, 255, 255, 0.75)",
              bgcolor: "rgba(255, 255, 255, 0.12)",
              backdropFilter: "blur(8px)",
              color: COLORS.WHITE,
              borderRadius: "14px",
              py: 1.15,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "13.5px",
              textTransform: "none",
              "&:hover": {
                bgcolor: COLORS.PRIMARY,
                borderColor: COLORS.PRIMARY,
              },
            }}
          >
            Astrologers
          </Button>
        </Box>
      </Box>
    </Box>

    {/* Quick Shortcut Row */}
    <Box
      sx={{
        px: { xs: 1.5, sm: 2 },
        pt: 2,
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: { xs: 0.75, sm: 1 },
      }}
    >
      {QUICK_LINKS.map((item) => {
        const IconComp = item.icon;
        return (
          <Box
            key={item.href}
            component={Link}
            href={item.href}
            prefetch={false}
            sx={{
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 0.6,
              px: 0.5,
              py: 1.1,
              borderRadius: "16px",
              bgcolor: COLORS.WHITE,
              border: `1px solid ${COLORS.BORDER_LIGHT}`,
              boxShadow: "0 2px 10px rgba(44, 24, 16, 0.04)",
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "12px",
                bgcolor: COLORS.CREAM_SOFT,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <IconComp sx={{ fontSize: 20, color: COLORS.PRIMARY }} />
            </Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "10.5px", sm: "11px" },
                fontWeight: 700,
                color: COLORS.TEXT_DARK,
                textAlign: "center",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {item.label}
            </Typography>
          </Box>
        );
      })}
    </Box>
  </Box>
);

export default React.memo(MobileHeroSection);
