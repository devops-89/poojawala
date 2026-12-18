"use client";

import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import LocalMallOutlinedIcon from "@mui/icons-material/LocalMallOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { Box, Button, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import React from "react";
import MobileSectionHeader from "./MobileSectionHeader";

const STEPS = [
  {
    number: "1",
    title: "Choose Package",
    description: "Select curated poojas or request a custom ceremony.",
  },
  {
    number: "2",
    title: "Pick Muhurat",
    description: "Pandits consult Panchang for the ideal date & tithi.",
  },
  {
    number: "3",
    title: "Purohit Arrives",
    description: "Verified Purohit performs rituals; order samagri separately.",
  },
  {
    number: "4",
    title: "Divine Blessings",
    description: "Participate in authentic rituals with complete peace.",
  },
];

const PROMISES = [
  {
    icon: VerifiedUserOutlinedIcon,
    title: "Verified Vedic Pandits",
    subtitle: "5+ years Sanskrit-trained experience",
  },
  {
    icon: LocalMallOutlinedIcon,
    title: "Pure Samagri Kits",
    subtitle: "Order organic samagri anytime in app",
  },
  {
    icon: AccessTimeOutlinedIcon,
    title: "On Time, Every Time",
    subtitle: "At your door 30 mins before muhurat",
  },
];

const MobilePoojaProcess = () => {
  const router = useRouter();

  const handleSchedulePooja = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("home_restore_section", "pooja-process");
      const role =
        sessionStorage.getItem("activeRole") || sessionStorage.getItem("role");
      const token =
        sessionStorage.getItem("token") ||
        localStorage.getItem("token") ||
        sessionStorage.getItem("customercsrftoken");
      if (token) {
        try {
          const userObj = JSON.parse(sessionStorage.getItem("user") || "{}");
          if (role === "CUSTOMER" || userObj?.role === "CUSTOMER") {
            router.push("/customer/services?isOffline=true");
            return;
          }
        } catch {}
      }
    }
    router.push("/services?isOffline=true");
  };

  return (
    <Box component="section" id="pooja-process" sx={{ px: 2, pt: 4 }}>
      <MobileSectionHeader
        eyebrow="THE PROCESS"
        title="From booking to blessings"
      />

      {/* Horizontal Scrollable Step Cards */}
      <Box
        sx={{
          display: "flex",
          gap: 1.5,
          overflowX: "auto",
          pb: 1,
          mb: 2.25,
          scrollSnapType: "x mandatory",
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        {STEPS.map((step) => (
          <Box
            key={step.number}
            sx={{
              flexShrink: 0,
              width: "215px",
              scrollSnapAlign: "start",
              p: 2,
              borderRadius: "18px",
              bgcolor: COLORS.WHITE,
              border: `1px solid ${COLORS.BORDER_LIGHT}`,
              boxShadow: "0 4px 14px rgba(44, 24, 16, 0.04)",
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                bgcolor: COLORS.CREAM_SOFT,
                border: `1.5px solid ${COLORS.GOLD_MEDIUM}`,
                color: COLORS.GOLD_DARK,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                fontSize: "14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1.25,
              }}
            >
              {step.number}
            </Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "15px",
                color: COLORS.TEXT_DARK,
                mb: 0.5,
              }}
            >
              {step.title}
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: COLORS.TEXT_SECONDARY,
                lineHeight: 1.45,
              }}
            >
              {step.description}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* Our Promise Card */}
      <Box
        sx={{
          p: 2,
          borderRadius: "20px",
          bgcolor: COLORS.CREAM_LIGHT,
          border: `1px solid ${COLORS.BORDER_LIGHT}`,
        }}
      >
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            fontSize: "17px",
            color: COLORS.TEXT_DARK,
            mb: 1.5,
          }}
        >
          Our Promise to You
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 2 }}>
          {PROMISES.map((item) => {
            const IconComp = item.icon;
            return (
              <Box
                key={item.title}
                sx={{ display: "flex", alignItems: "center", gap: 1.25 }}
              >
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: "10px",
                    bgcolor: COLORS.WHITE,
                    border: `1px solid ${COLORS.BORDER_LIGHT}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <IconComp sx={{ fontSize: 20, color: COLORS.PRIMARY }} />
                </Box>
                <Box>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: "13.5px",
                      color: COLORS.TEXT_DARK,
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "12px",
                      color: COLORS.TEXT_MUTED,
                    }}
                  >
                    {item.subtitle}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>

        <Button
          fullWidth
          variant="contained"
          disableElevation
          onClick={handleSchedulePooja}
          sx={{
            bgcolor: COLORS.PRIMARY,
            color: COLORS.WHITE,
            borderRadius: "14px",
            py: 1.15,
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            fontSize: "14px",
            textTransform: "none",
            boxShadow: `0 4px 14px ${COLORS.PRIMARY_SHADOW}`,
            "&:hover": { bgcolor: COLORS.PRIMARY_HOVER },
          }}
        >
          Schedule a Pooja
        </Button>
      </Box>
    </Box>
  );
};

export default React.memo(MobilePoojaProcess);
