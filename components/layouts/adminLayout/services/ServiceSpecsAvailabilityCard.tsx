"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import EventIcon from "@mui/icons-material/Event";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import TempleHinduIcon from "@mui/icons-material/TempleHindu";
import WifiIcon from "@mui/icons-material/Wifi";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import { Box, Grid, Paper, Typography } from "@mui/material";
import NextLink from "next/link";

export interface ServiceSpecsAvailabilityCardProps {
  service: any;
}

export default function ServiceSpecsAvailabilityCard({
  service,
}: ServiceSpecsAvailabilityCardProps) {
  const isTempleService = Boolean(service.templeId || service.temple);
  const templeName =
    service.temple?.name ||
    service.templeName ||
    (typeof service.temple === "string" ? service.temple : null);
  const templeId = service.templeId || service.temple?.id;
  const templeIdentifier = service.temple?.slug || service.templeSlug || templeId;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3, md: 3.5 },
        borderRadius: { xs: "16px", sm: "20px" },
        border: "1px solid #EFEAE3",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
        bgcolor: "white",
        height: "100%",
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 800,
          color: "#1e293b",
          fontSize: { xs: "1.05rem", sm: "1.2rem" },
          mb: { xs: 2, sm: 2.5 },
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box
          component="span"
          sx={{
            width: 6,
            height: { xs: 18, sm: 22 },
            bgcolor: COLORS.PRIMARY,
            borderRadius: 4,
            display: "inline-block",
          }}
        />
        Specifications & Availability
      </Typography>

      <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
        {/* Associated Temple if Temple Service */}
        {isTempleService && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              component={templeIdentifier ? NextLink : "div"}
              href={templeIdentifier ? `/admin/temples/${templeIdentifier}` : undefined}
              sx={{
                p: { xs: 1.75, sm: 2.25 },
                bgcolor: "#fffbeb",
                borderRadius: { xs: "12px", sm: "16px" },
                border: "1px solid #fde68a",
                display: "flex",
                alignItems: "flex-start",
                gap: { xs: 1.5, sm: 2 },
                textDecoration: "none",
                transition: "all 0.2s",
                "&:hover": {
                  borderColor: "#d97706",
                  boxShadow: "0 4px 20px rgba(217, 119, 6, 0.1)",
                },
              }}
            >
              <Box
                sx={{
                  p: { xs: 1, sm: 1.25 },
                  bgcolor: "#fef3c7",
                  borderRadius: "10px",
                  color: "#d97706",
                  display: "flex",
                  flexShrink: 0,
                }}
              >
                <TempleHinduIcon />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: { xs: "0.78rem", sm: "0.85rem" },
                    color: "#92400e",
                    fontWeight: 600,
                    mb: 0.3,
                  }}
                >
                  Associated Temple
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    color: "#78350f",
                    fontSize: { xs: "0.95rem", sm: "1.05rem" },
                  }}
                >
                  {templeName || (templeId ? `Temple #${templeId}` : "Temple Service")}
                </Typography>
              </Box>
            </Box>
          </Grid>
        )}
        {/* Requires Venue */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box
            sx={{
              p: { xs: 1.75, sm: 2.25 },
              bgcolor: "#FAF8F5",
              borderRadius: { xs: "12px", sm: "16px" },
              border: "1px solid #F0ECE4",
              display: "flex",
              alignItems: "flex-start",
              gap: { xs: 1.5, sm: 2 },
              transition: "all 0.2s",
              "&:hover": {
                borderColor: service.requiresVenue ? "#3b82f6" : "#94a3b8",
                boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
                bgcolor: "#fff",
              },
            }}
          >
            <Box
              sx={{
                p: { xs: 1, sm: 1.25 },
                bgcolor: service.requiresVenue ? "#dbeafe" : "#f1f5f9",
                borderRadius: "10px",
                color: service.requiresVenue ? "#3b82f6" : "#64748b",
                display: "flex",
                flexShrink: 0,
              }}
            >
              <LocationOnIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "0.78rem", sm: "0.85rem" },
                  color: "#64748b",
                  fontWeight: 600,
                  mb: 0.3,
                }}
              >
                Requires Venue
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  color: service.requiresVenue ? "#3b82f6" : "#64748b",
                  fontSize: { xs: "0.95rem", sm: "1.05rem" },
                }}
              >
                {service.requiresVenue ? "Yes, Required" : "Not Required"}
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* Service Mode (Online / Offline) */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box
            sx={{
              p: { xs: 1.75, sm: 2.25 },
              bgcolor: "#FAF8F5",
              borderRadius: { xs: "12px", sm: "16px" },
              border: "1px solid #F0ECE4",
              display: "flex",
              alignItems: "flex-start",
              gap: { xs: 1.5, sm: 2 },
              transition: "all 0.2s",
              "&:hover": {
                borderColor: COLORS.PRIMARY,
                boxShadow: "0 4px 20px rgba(255,98,0,0.05)",
                bgcolor: "#fff",
              },
            }}
          >
            <Box
              sx={{
                p: { xs: 1, sm: 1.25 },
                bgcolor: "#FFF0E6",
                borderRadius: "10px",
                color: COLORS.PRIMARY,
                display: "flex",
                flexShrink: 0,
              }}
            >
              {service.isOnline ? <WifiIcon /> : <WifiOffIcon />}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "0.78rem", sm: "0.85rem" },
                  color: "#64748b",
                  fontWeight: 600,
                  mb: 0.3,
                }}
              >
                Service Mode
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  color: COLORS.PRIMARY,
                  fontSize: { xs: "0.95rem", sm: "1.05rem" },
                }}
              >
                {service.isOnline && service.isOffline
                  ? "Online & Offline"
                  : service.isOnline
                    ? "Online Only"
                    : service.isOffline
                      ? "Offline Only"
                      : "Not Specified"}
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* Total Bookings */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box
            sx={{
              p: { xs: 1.75, sm: 2.25 },
              bgcolor: "#FAF8F5",
              borderRadius: { xs: "12px", sm: "16px" },
              border: "1px solid #F0ECE4",
              display: "flex",
              alignItems: "flex-start",
              gap: { xs: 1.5, sm: 2 },
              transition: "all 0.2s",
              "&:hover": {
                borderColor: "#10b981",
                boxShadow: "0 4px 20px rgba(16,185,129,0.05)",
                bgcolor: "#fff",
              },
            }}
          >
            <Box
              sx={{
                p: { xs: 1, sm: 1.25 },
                bgcolor: "#d1fae5",
                borderRadius: "10px",
                color: "#10b981",
                display: "flex",
                flexShrink: 0,
              }}
            >
              <ConfirmationNumberIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "0.78rem", sm: "0.85rem" },
                  color: "#64748b",
                  fontWeight: 600,
                  mb: 0.3,
                }}
              >
                Total Bookings
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  color: "#10b981",
                  fontSize: { xs: "0.95rem", sm: "1.05rem" },
                }}
              >
                {service.totalBookings ?? service.bookings ?? 0}
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* Online Purohits */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box
            sx={{
              p: { xs: 1.75, sm: 2.25 },
              bgcolor: "#FAF8F5",
              borderRadius: { xs: "12px", sm: "16px" },
              border: "1px solid #F0ECE4",
              display: "flex",
              alignItems: "flex-start",
              gap: { xs: 1.5, sm: 2 },
              transition: "all 0.2s",
              "&:hover": {
                borderColor: "#0284c7",
                boxShadow: "0 4px 20px rgba(2,132,199,0.05)",
                bgcolor: "#fff",
              },
            }}
          >
            <Box
              sx={{
                p: { xs: 1, sm: 1.25 },
                bgcolor: "#e0f2fe",
                borderRadius: "10px",
                color: "#0284c7",
                display: "flex",
                flexShrink: 0,
              }}
            >
              <WifiIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "0.78rem", sm: "0.85rem" },
                  color: "#64748b",
                  fontWeight: 600,
                  mb: 0.3,
                }}
              >
                Online Purohits
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  color: "#0284c7",
                  fontSize: { xs: "0.95rem", sm: "1.05rem" },
                }}
              >
                {service.onlinepurohitCount ?? 0}
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* Offline Purohits */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box
            sx={{
              p: { xs: 1.75, sm: 2.25 },
              bgcolor: "#FAF8F5",
              borderRadius: { xs: "12px", sm: "16px" },
              border: "1px solid #F0ECE4",
              display: "flex",
              alignItems: "flex-start",
              gap: { xs: 1.5, sm: 2 },
              transition: "all 0.2s",
              "&:hover": {
                borderColor: "#9333ea",
                boxShadow: "0 4px 20px rgba(147,51,234,0.05)",
                bgcolor: "#fff",
              },
            }}
          >
            <Box
              sx={{
                p: { xs: 1, sm: 1.25 },
                bgcolor: "#f3e8ff",
                borderRadius: "10px",
                color: "#9333ea",
                display: "flex",
                flexShrink: 0,
              }}
            >
              <WifiOffIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "0.78rem", sm: "0.85rem" },
                  color: "#64748b",
                  fontWeight: 600,
                  mb: 0.3,
                }}
              >
                Offline Purohits
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  color: "#9333ea",
                  fontSize: { xs: "0.95rem", sm: "1.05rem" },
                }}
              >
                {service.offlinepurohitCount ?? 0}
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* Festival Dates if active */}
        {service.isUpcomingFestival && (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box
                sx={{
                  p: { xs: 1.75, sm: 2.25 },
                  bgcolor: "#FAF8F5",
                  borderRadius: { xs: "12px", sm: "16px" },
                  border: "1px solid #F0ECE4",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: { xs: 1.5, sm: 2 },
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "#8b5cf6",
                    boxShadow: "0 4px 20px rgba(139,92,246,0.05)",
                    bgcolor: "#fff",
                  },
                }}
              >
                <Box
                  sx={{
                    p: { xs: 1, sm: 1.25 },
                    bgcolor: "#ede9fe",
                    borderRadius: "10px",
                    color: "#8b5cf6",
                    display: "flex",
                    flexShrink: 0,
                  }}
                >
                  <EventIcon />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: { xs: "0.78rem", sm: "0.85rem" },
                      color: "#64748b",
                      fontWeight: 600,
                      mb: 0.3,
                    }}
                  >
                    Festival Start
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 800,
                      color: "#1e293b",
                      fontSize: { xs: "0.9rem", sm: "0.98rem" },
                    }}
                  >
                    {service.festivalStartDate
                      ? new Date(service.festivalStartDate).toLocaleString(
                          "en-US",
                          {
                            dateStyle: "medium",
                            timeStyle: "short",
                          },
                        )
                      : "N/A"}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Box
                sx={{
                  p: { xs: 1.75, sm: 2.25 },
                  bgcolor: "#FAF8F5",
                  borderRadius: { xs: "12px", sm: "16px" },
                  border: "1px solid #F0ECE4",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: { xs: 1.5, sm: 2 },
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "#8b5cf6",
                    boxShadow: "0 4px 20px rgba(139,92,246,0.05)",
                    bgcolor: "#fff",
                  },
                }}
              >
                <Box
                  sx={{
                    p: { xs: 1, sm: 1.25 },
                    bgcolor: "#ede9fe",
                    borderRadius: "10px",
                    color: "#8b5cf6",
                    display: "flex",
                    flexShrink: 0,
                  }}
                >
                  <EventIcon />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: { xs: "0.78rem", sm: "0.85rem" },
                      color: "#64748b",
                      fontWeight: 600,
                      mb: 0.3,
                    }}
                  >
                    Festival End
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 800,
                      color: "#1e293b",
                      fontSize: { xs: "0.9rem", sm: "0.98rem" },
                    }}
                  >
                    {service.festivalEndDate
                      ? new Date(service.festivalEndDate).toLocaleString(
                          "en-US",
                          {
                            dateStyle: "medium",
                            timeStyle: "short",
                          },
                        )
                      : "N/A"}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </>
        )}
      </Grid>
    </Paper>
  );
}
