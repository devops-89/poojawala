"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckIcon from "@mui/icons-material/Check";
import DashboardIcon from "@mui/icons-material/Dashboard";
import TranslateIcon from "@mui/icons-material/Translate";
import { Box, Card, Chip, Divider, Typography } from "@mui/material";
import Grid from "@mui/material/Grid";
import React from "react";

export interface BookingServiceCardProps {
  booking: any;
}

const formatFeatureKey = (key: string) => {
  if (key.includes(" ")) {
    return key
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

export default function BookingServiceCard({
  booking,
}: BookingServiceCardProps) {
  const service = booking?.service || {};
  const selectedPlanName = booking?.plan ? String(booking.plan).toUpperCase() : "BASIC";
  const selectedPlanKey = String(booking?.plan || "basic").toLowerCase();

  const plans = service?.plans || {};
  const planData =
    plans[selectedPlanKey] ||
    plans[booking?.plan] ||
    plans["basic"] ||
    plans["standard"] ||
    {};

  // Unroll features object if nested inside planData.features or directly on planData
  const rawFeatures =
    planData?.features && typeof planData.features === "object"
      ? planData.features
      : planData;

  const featureEntries: [string, any][] = Object.entries(rawFeatures).filter(
    ([key, val]) => {
      if (
        key === "price" ||
        key === "tokenAmount" ||
        key === "purohitPayoutAmount" ||
        key === "features" ||
        val === false ||
        val === "false" ||
        val === null ||
        val === undefined
      ) {
        return false;
      }
      if (typeof val === "object") return false;
      return true;
    }
  );

  const displayPrice =
    booking?.finalAmount ||
    booking?.servicePrice ||
    planData?.price ||
    service?.price ||
    service?.priceWithoutSamagri ||
    service?.minPrice ||
    0;

  const astroLanguages = Array.isArray(booking?.astrologerProfile?.languages)
    ? booking.astrologerProfile.languages.join(", ")
    : "";

  const languagesList =
    (Array.isArray(service?.languages)
      ? service.languages.map((l: any) => l.name || l.code || l).join(", ")
      : "") || astroLanguages;

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5, md: 3 },
        borderRadius: { xs: "14px", sm: "18px" },
        border: "1px solid #EFEAE3",
        bgcolor: "#FFFFFF",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: { xs: 1.75, sm: 2.25 },
          pb: 1.25,
          borderBottom: "1px dashed #e2e8f0",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <Box
            sx={{
              p: 0.75,
              borderRadius: "8px",
              backgroundColor: "#f3e8ff",
              display: "flex",
            }}
          >
            <DashboardIcon sx={{ fontSize: { xs: 19, sm: 21 }, color: "#9333ea" }} />
          </Box>
          <Typography
            sx={{
              fontWeight: 700,
              color: "#0f172a",
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "14.5px", sm: "16px" },
            }}
          >
            Service Information
          </Typography>
        </Box>

        {booking?.plan && (
          <Chip
            label={`${selectedPlanName} PLAN`}
            size="small"
            sx={{
              bgcolor: "#FFF0E6",
              color: COLORS.PRIMARY,
              fontWeight: 700,
              fontSize: "10.5px",
              fontFamily: FONTS.OUTFIT,
              height: 22,
              borderRadius: "6px",
              "& .MuiChip-label": { px: 1 },
            }}
          />
        )}
      </Box>

      {/* Main Content */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5 } }}>
        {/* Service Requested & Price */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "flex-start" },
            gap: 2,
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0, width: "100%" }}>
            <Typography
              sx={{
                color: "#64748b",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                fontSize: "11.5px",
                fontFamily: FONTS.OUTFIT,
                mb: 0.3,
              }}
            >
              Service Requested
            </Typography>
            <Typography
              sx={{
                fontWeight: 700,
                color: "#0f172a",
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "16px", sm: "18px" },
              }}
            >
              {service.name ||
                (booking?.bookingType === "ASTROLOGY" || booking?.astrologer
                  ? "Astrology Consultation"
                  : "N/A")}
            </Typography>
            {(service.description ||
              booking?.astrologerProfile?.specification ||
              booking?.astrologerProfile?.bio ||
              booking?.specialInstructions) && (
              <Typography
                sx={{
                  color: "#64748b",
                  fontSize: { xs: "12.5px", sm: "13.5px" },
                  mt: 0.8,
                  fontFamily: FONTS.OUTFIT,
                  lineHeight: 1.5,
                }}
              >
                {service.description ||
                  booking?.astrologerProfile?.specification ||
                  booking?.astrologerProfile?.bio ||
                  booking?.specialInstructions}
              </Typography>
            )}

            {/* Quick Metadata: Duration, Languages & Mode */}
            {(service.durationMinutes || languagesList || booking?.bookingMode) && (
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1.5,
                  mt: 1.8,
                  pt: 1.5,
                  borderTop: "1px dashed #f1f5f9",
                }}
              >
                {booking?.bookingMode && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Typography sx={{ fontSize: "12.5px", color: "#64748b", fontWeight: 500, fontFamily: FONTS.OUTFIT }}>
                      Mode: <strong style={{ color: "#334155" }}>{booking.bookingMode}</strong>
                    </Typography>
                  </Box>
                )}
                {service.durationMinutes && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <AccessTimeIcon sx={{ fontSize: 15, color: "#64748b" }} />
                    <Typography sx={{ fontSize: "12.5px", color: "#475569", fontWeight: 500, fontFamily: FONTS.OUTFIT }}>
                      {service.durationMinutes} Mins ({Math.round(service.durationMinutes / 60)} hrs)
                    </Typography>
                  </Box>
                )}
                {languagesList && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <TranslateIcon sx={{ fontSize: 15, color: "#64748b" }} />
                    <Typography sx={{ fontSize: "12.5px", color: "#475569", fontWeight: 500, fontFamily: FONTS.OUTFIT }}>
                      {languagesList}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </Box>

          <Box
            sx={{
              textAlign: { xs: "left", sm: "right" },
              flexShrink: 0,
              bgcolor: { xs: "#FAF8F5", sm: "transparent" },
              p: { xs: 1.5, sm: 0 },
              borderRadius: "10px",
              width: { xs: "100%", sm: "auto" },
              border: { xs: "1px solid #EFEAE3", sm: "none" },
            }}
          >
            <Typography
              sx={{
                color: "#64748b",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                fontSize: "11.5px",
                fontFamily: FONTS.OUTFIT,
                mb: 0.3,
              }}
            >
              Service Amount
            </Typography>
            <Typography
              sx={{
                fontWeight: 800,
                color: "#10b981",
                fontSize: { xs: "1.3rem", sm: "1.5rem" },
                fontFamily: FONTS.OUTFIT,
              }}
            >
              ₹{Number(displayPrice).toLocaleString("en-IN")}
            </Typography>
          </Box>
        </Box>

        {/* Plan Features / Points */}
        {featureEntries.length > 0 && (
          <>
            <Divider sx={{ my: 1, opacity: 0.6 }} />

            <Box>
              <Typography
                sx={{
                  color: "#64748b",
                  fontWeight: 700,
                  fontFamily: FONTS.OUTFIT,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  fontSize: "11.5px",
                  mb: 1.5,
                }}
              >
                Plan Details & Features ({selectedPlanName} PLAN)
              </Typography>

              <Grid container spacing={1.5}>
                {featureEntries.map(([key, val]) => {
                  const isBoolTrue = val === true || val === "true";
                  const label = formatFeatureKey(key);

                  return (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={key}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          p: 1.2,
                          borderRadius: "8px",
                          bgcolor: "#f8fafc",
                          border: "1px solid #f1f5f9",
                        }}
                      >
                        <CheckIcon sx={{ color: "#10b981", fontSize: 18 }} />
                        {isBoolTrue ? (
                          <Typography
                            sx={{
                              fontSize: "13px",
                              color: "#334155",
                              fontWeight: 600,
                              fontFamily: FONTS.OUTFIT,
                            }}
                          >
                            {label}
                          </Typography>
                        ) : (
                          <Typography
                            sx={{
                              fontSize: "13px",
                              color: "#475569",
                              fontFamily: FONTS.OUTFIT,
                            }}
                          >
                            <span style={{ color: "#64748b" }}>{label}:</span>{" "}
                            <strong style={{ color: "#0f172a" }}>
                              {String(val)}
                            </strong>
                          </Typography>
                        )}
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          </>
        )}
      </Box>
    </Card>
  );
}


