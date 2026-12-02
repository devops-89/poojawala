"use client";

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import BedtimeIcon from "@mui/icons-material/Bedtime";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import TempleHinduIcon from "@mui/icons-material/TempleHindu";
import WbSunnyIcon from "@mui/icons-material/WbSunny";
import {
  Box,
  Chip,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import React from "react";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { stripHtml } from "@/utils/helpers";

interface CustomerTempleAboutProps {
  temple: any;
}

const formatTime = (timeStr?: string | null) => {
  if (!timeStr) return "";
  const parts = String(timeStr).split(":");
  if (parts.length >= 2) {
    let h = parseInt(parts[0], 10);
    const m = parts[1];
    if (isNaN(h)) return timeStr;
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h < 10 ? "0" + h : h}:${m} ${ampm}`;
  }
  return timeStr;
};

const parseAartis = (aartisRaw: any): any[] => {
  let list: any[] = [];
  if (Array.isArray(aartisRaw)) {
    list = aartisRaw;
  } else if (typeof aartisRaw === "string") {
    try {
      const parsed = JSON.parse(aartisRaw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {}
  }
  return list.filter((a: any) => a && !a.isDeleted && (a.name || a.time));
};

export default function CustomerTempleAbout({ temple }: CustomerTempleAboutProps) {
  const cleanDescription = stripHtml(temple?.description);
  const sentences = cleanDescription ? cleanDescription.split(". ") : [];
  let para1 = cleanDescription;
  let para2 = "";

  if (sentences.length > 2) {
    const midIndex = Math.ceil(sentences.length / 2);
    para1 =
      sentences.slice(0, midIndex).join(". ") +
      (sentences.slice(0, midIndex).join(". ").endsWith(".") ? "" : ".");
    para2 = sentences.slice(midIndex).join(". ");
  }

  const deityName = temple?.primaryDeity || temple?.deity;
  const aartiList = parseAartis(temple?.aartis);
  const hasVisitingHours = Boolean(temple?.openingTime || temple?.closingTime);
  const hasAartis = aartiList.length > 0;
  const showTimingsCard = hasVisitingHours || hasAartis;

  return (
    <Box sx={{ mb: { xs: 2.5, md: 3 } }}>
      {/* 1. Main About & Spiritual Heritage Card */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          borderRadius: "20px",
          border: "1.5px solid #EFE6D5",
          bgcolor: "#FFFFFF",
          boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
          mb: showTimingsCard ? 2 : 0,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.25,
            mb: 1.5,
            pb: 1.5,
            borderBottom: "1px solid #F5ECE0",
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h2"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: { xs: "17px", md: "19px" },
                color: "#2C1810",
                lineHeight: 1.25,
              }}
            >
              About {temple?.name}
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "11px",
                color: "#8C7A6B",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.6px",
                mt: 0.3,
              }}
            >
              Spiritual Heritage & Legend
            </Typography>
          </Box>

          {deityName && (
            <Chip
              icon={<TempleHinduIcon sx={{ fontSize: "14px !important", color: "#C2410C !important" }} />}
              label={`Presiding Deity: ${deityName}`}
              size="small"
              sx={{
                bgcolor: "#FFF7ED",
                color: "#C2410C",
                fontWeight: 600,
                fontFamily: FONTS.OUTFIT,
                fontSize: "11.5px",
                border: "1px solid #FFEDD5",
                borderRadius: "20px",
                height: 26,
                px: 0.5,
              }}
            />
          )}
        </Box>

        {cleanDescription ? (
          <Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "13.5px", md: "14px" },
                color: "#4A3B32",
                lineHeight: 1.65,
                mb: para2 ? 1.5 : 0,
              }}
            >
              {para1}
            </Typography>
            {para2 && (
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "13.5px", md: "14px" },
                  color: "#4A3B32",
                  lineHeight: 1.65,
                }}
              >
                {para2}
              </Typography>
            )}
          </Box>
        ) : (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "13.5px", md: "14px" },
              color: "#64748b",
              lineHeight: 1.65,
            }}
          >
            {temple?.name} is a sacred spiritual pilgrimage destination situated in{" "}
            {[temple?.address, temple?.city, temple?.state].filter(Boolean).join(", ") || "India"}.
            Devotees visit this revered shrine to seek divine blessings, participate in daily
            aartis, and experience peace and spiritual grace.
          </Typography>
        )}
      </Paper>

      {/* 2. Visiting Hours & Daily Aartis Card */}
      {showTimingsCard && (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.2, sm: 3 },
            borderRadius: "20px",
            border: "1.5px solid #EFE6D5",
            bgcolor: "#FFFFFF",
            boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
          }}
        >
          {/* Card Header */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: { xs: 40, sm: 48 },
                height: { xs: 40, sm: 48 },
                borderRadius: "14px",
                bgcolor: "#FFF7ED",
                border: "1px solid #FFEDD5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: COLORS.PRIMARY,
                flexShrink: 0,
              }}
            >
              <AccessTimeIcon sx={{ fontSize: { xs: 22, sm: 26 } }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  fontSize: { xs: "18px", sm: "20px" },
                  color: "#2C1810",
                }}
              >
                Visiting Hours & Daily Aartis
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13px",
                  color: "#64748B",
                }}
              >
                Daily schedule for temple visiting hours and consecrated aartis
              </Typography>
            </Box>
          </Box>

          {/* Temple Opening / Closing Times */}
          {hasVisitingHours && (
            <Grid container spacing={{ xs: 1.5, sm: 2 }}>
              {temple?.openingTime && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box
                    sx={{
                      p: { xs: 1.75, sm: 2.2 },
                      borderRadius: "16px",
                      bgcolor: "#FAF7F4",
                      border: "1.5px solid #EFE6D5",
                      display: "flex",
                      alignItems: "center",
                      gap: 1.75,
                    }}
                  >
                    <WbSunnyIcon sx={{ color: "#EA580C", fontSize: { xs: 26, sm: 30 }, flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "#9A3412",
                          textTransform: "uppercase",
                          letterSpacing: "0.6px",
                        }}
                      >
                        Temple Opening
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: { xs: "16px", sm: "18px" },
                          fontWeight: 700,
                          color: "#1E293B",
                        }}
                      >
                        {formatTime(temple.openingTime)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              )}

              {temple?.closingTime && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box
                    sx={{
                      p: { xs: 1.75, sm: 2.2 },
                      borderRadius: "16px",
                      bgcolor: "#FAF7F4",
                      border: "1.5px solid #EFE6D5",
                      display: "flex",
                      alignItems: "center",
                      gap: 1.75,
                    }}
                  >
                    <BedtimeIcon sx={{ color: "#7C3AED", fontSize: { xs: 26, sm: 30 }, flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "#5B21B6",
                          textTransform: "uppercase",
                          letterSpacing: "0.6px",
                        }}
                      >
                        Temple Closing
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: { xs: "16px", sm: "18px" },
                          fontWeight: 700,
                          color: "#1E293B",
                        }}
                      >
                        {formatTime(temple.closingTime)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              )}
            </Grid>
          )}

          {/* Aarti Schedule List */}
          {hasAartis && (
            <Box>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "12.5px",
                  fontWeight: 700,
                  color: "#C2410C",
                  textTransform: "uppercase",
                  letterSpacing: "0.8px",
                  mb: 1.5,
                }}
              >
                Daily Aarti Schedule
              </Typography>

              <Grid container spacing={2}>
                {aartiList.map((aarti: any, index: number) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={aarti.id || index}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.25,
                        p: { xs: 1.5, sm: 2 },
                        borderRadius: "14px",
                        bgcolor: "#FAF7F4",
                        border: "1.5px solid #EFE6D5",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          bgcolor: "#FFF7ED",
                          borderColor: "#FFD4BC",
                        },
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
                        <NotificationsActiveIcon
                          sx={{ fontSize: 20, color: COLORS.PRIMARY, flexShrink: 0 }}
                        />
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontSize: { xs: "14px", sm: "14.5px" },
                            fontWeight: 600,
                            color: "#2C1810",
                          }}
                        >
                          {aarti.name || "Daily Aarti"}
                        </Typography>
                      </Box>

                      <Chip
                        label={formatTime(aarti.time)}
                        size="small"
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 700,
                          fontSize: { xs: "12px", sm: "13px" },
                          bgcolor: "#FFFFFF",
                          color: "#EA580C",
                          border: "1px solid #FFD4BC",
                          borderRadius: "10px",
                          px: 0.75,
                          height: 28,
                          flexShrink: 0,
                        }}
                      />
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </Paper>
      )}
    </Box>
  );
}
