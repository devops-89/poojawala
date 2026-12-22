"use client";
import { FONTS } from "@/utils/fonts";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import EmailIcon from "@mui/icons-material/Email";
import HandymanIcon from "@mui/icons-material/Handyman";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import PhoneIcon from "@mui/icons-material/Phone";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import { Box, Card, Chip, Typography } from "@mui/material";
import React from "react";

export interface BookingPurohitCardProps {
  booking: any;
  technicianName: string;
}

export default function BookingPurohitCard({
  booking,
  technicianName,
}: BookingPurohitCardProps) {
  const isAstrology =
    booking?.bookingType === "ASTROLOGY" || Boolean(booking?.astrologer);
  if (!isAstrology) {
    const assignedPartner = booking?.purohit;
    return (
      <Card
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          borderRadius: { xs: "14px", sm: "18px" },
          height: "100%",
          border: "1px solid #EFEAE3",
          bgcolor: "#FFFFFF",
          boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            mb: { xs: 1.75, sm: 2.25 },
            pb: 1.25,
            borderBottom: "1px dashed #e2e8f0",
          }}
        >
          <Box
            sx={{
              p: 0.75,
              borderRadius: "8px",
              backgroundColor: "#eff6ff",
              display: "flex",
            }}
          >
            <HandymanIcon
              sx={{ fontSize: { xs: 19, sm: 21 }, color: "#2563eb" }}
            />
          </Box>
          <Typography
            sx={{
              fontWeight: 700,
              color: "#0f172a",
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "14.5px", sm: "16px" },
            }}
          >
            Purohit Assigned
          </Typography>
        </Box>

        {assignedPartner ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: { xs: 1.4, sm: 1.75 },
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 0.3, sm: 1 },
                alignItems: { xs: "flex-start", sm: "baseline" },
              }}
            >
              <Typography
                sx={{
                  fontWeight: 500,
                  color: "#64748b",
                  minWidth: { xs: "auto", sm: "80px" },
                  fontSize: { xs: "12.5px", sm: "13px" },
                  fontFamily: FONTS.OUTFIT,
                }}
              >
                Name:
              </Typography>
              <Typography
                sx={{
                  fontWeight: 600,
                  color: "#0f172a",
                  fontSize: { xs: "13.5px", sm: "14.5px" },
                  fontFamily: FONTS.OUTFIT,
                  wordBreak: "break-word",
                }}
              >
                {technicianName}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 0.3, sm: 1 },
                alignItems: { xs: "flex-start", sm: "baseline" },
              }}
            >
              <Typography
                sx={{
                  fontWeight: 500,
                  color: "#64748b",
                  minWidth: { xs: "auto", sm: "80px" },
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  fontSize: { xs: "12.5px", sm: "13px" },
                  fontFamily: FONTS.OUTFIT,
                }}
              >
                <PhoneIcon sx={{ fontSize: 15 }} /> Phone:
              </Typography>
              <Typography
                sx={{
                  fontWeight: 600,
                  color: "#334155",
                  fontSize: { xs: "13.5px", sm: "14px" },
                  fontFamily: FONTS.OUTFIT,
                }}
              >
                {assignedPartner.phone || assignedPartner.user?.phone || "N/A"}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 0.3, sm: 1 },
                alignItems: { xs: "flex-start", sm: "baseline" },
              }}
            >
              <Typography
                sx={{
                  fontWeight: 500,
                  color: "#64748b",
                  minWidth: { xs: "auto", sm: "80px" },
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  fontSize: { xs: "12.5px", sm: "13px" },
                  fontFamily: FONTS.OUTFIT,
                }}
              >
                <EmailIcon sx={{ fontSize: 15 }} /> Email:
              </Typography>
              <Typography
                sx={{
                  fontWeight: 600,
                  color: "#334155",
                  fontSize: { xs: "13.5px", sm: "14px" },
                  fontFamily: FONTS.OUTFIT,
                  wordBreak: "break-all",
                }}
              >
                {assignedPartner.email || assignedPartner.user?.email || "N/A"}
              </Typography>
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: { xs: "90px", sm: "110px" },
              backgroundColor: "#f8fafc",
              borderRadius: "10px",
              border: "1px dashed #cbd5e1",
            }}
          >
            <Typography
              sx={{
                color: "#64748b",
                fontWeight: 600,
                fontSize: { xs: "13px", sm: "14px" },
                fontFamily: FONTS.OUTFIT,
              }}
            >
              Purohit not yet assigned
            </Typography>
          </Box>
        )}
      </Card>
    );
  }

  // Astrology Assigned Card
  const astrologer = booking?.astrologer;
  const astroProfile =
    booking?.astrologerProfile || astrologer?.astrologerProfile;
  const astrologerName = astrologer
    ? `${astrologer.firstName || ""} ${astrologer.lastName || ""}`.trim() ||
      astrologer.username ||
      "Astrologer"
    : "Not Assigned";

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5, md: 3 },
        borderRadius: { xs: "14px", sm: "18px" },
        height: "100%",
        border: "1px solid #EFEAE3",
        bgcolor: "#FFFFFF",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          mb: { xs: 1.75, sm: 2.25 },
          pb: 1.25,
          borderBottom: "1px dashed #e2e8f0",
        }}
      >
        <Box
          sx={{
            p: 0.75,
            borderRadius: "8px",
            backgroundColor: "#fdf4ff",
            display: "flex",
          }}
        >
          <AutoAwesomeIcon
            sx={{ fontSize: { xs: 19, sm: 21 }, color: "#c026d3" }}
          />
        </Box>
        <Typography
          sx={{
            fontWeight: 700,
            color: "#0f172a",
            fontFamily: FONTS.OUTFIT,
            fontSize: { xs: "14.5px", sm: "16px" },
          }}
        >
          Astrologer Assigned
        </Typography>
      </Box>

      {astrologer ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 1.4, sm: 1.75 },
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: { xs: 0.3, sm: 1 },
              alignItems: { xs: "flex-start", sm: "baseline" },
            }}
          >
            <Typography
              sx={{
                fontWeight: 500,
                color: "#64748b",
                minWidth: { xs: "auto", sm: "80px" },
                fontSize: { xs: "12.5px", sm: "13px" },
                fontFamily: FONTS.OUTFIT,
              }}
            >
              Name:
            </Typography>
            <Typography
              sx={{
                fontWeight: 600,
                color: "#0f172a",
                fontSize: { xs: "13.5px", sm: "14.5px" },
                fontFamily: FONTS.OUTFIT,
                wordBreak: "break-word",
              }}
            >
              {astrologerName}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: { xs: 0.3, sm: 1 },
              alignItems: { xs: "flex-start", sm: "baseline" },
            }}
          >
            <Typography
              sx={{
                fontWeight: 500,
                color: "#64748b",
                minWidth: { xs: "auto", sm: "80px" },
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                fontSize: { xs: "12.5px", sm: "13px" },
                fontFamily: FONTS.OUTFIT,
              }}
            >
              <PhoneIcon sx={{ fontSize: 15 }} /> Phone:
            </Typography>
            <Typography
              sx={{
                fontWeight: 600,
                color: "#334155",
                fontSize: { xs: "13.5px", sm: "14px" },
                fontFamily: FONTS.OUTFIT,
              }}
            >
              {astrologer.phone || "N/A"}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: { xs: 0.3, sm: 1 },
              alignItems: { xs: "flex-start", sm: "baseline" },
            }}
          >
            <Typography
              sx={{
                fontWeight: 500,
                color: "#64748b",
                minWidth: { xs: "auto", sm: "80px" },
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                fontSize: { xs: "12.5px", sm: "13px" },
                fontFamily: FONTS.OUTFIT,
              }}
            >
              <EmailIcon sx={{ fontSize: 15 }} /> Email:
            </Typography>
            <Typography
              sx={{
                fontWeight: 600,
                color: "#334155",
                fontSize: { xs: "13.5px", sm: "14px" },
                fontFamily: FONTS.OUTFIT,
                wordBreak: "break-all",
              }}
            >
              {astrologer.email || "N/A"}
            </Typography>
          </Box>

          {(astroProfile?.city || astroProfile?.experienceYears) && (
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1.5,
                alignItems: "center",
                pt: 0.5,
              }}
            >
              {astroProfile.city && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <LocationCityIcon sx={{ fontSize: 15, color: "#64748b" }} />
                  <Typography
                    sx={{
                      fontSize: "12.5px",
                      color: "#475569",
                      fontWeight: 500,
                      fontFamily: FONTS.OUTFIT,
                    }}
                  >
                    {astroProfile.city}
                  </Typography>
                </Box>
              )}
              {astroProfile.experienceYears && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <WorkspacePremiumIcon
                    sx={{ fontSize: 15, color: "#64748b" }}
                  />
                  <Typography
                    sx={{
                      fontSize: "12.5px",
                      color: "#475569",
                      fontWeight: 500,
                      fontFamily: FONTS.OUTFIT,
                    }}
                  >
                    {astroProfile.experienceYears} Years Exp
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {Array.isArray(astroProfile?.specializations) &&
            astroProfile.specializations.length > 0 && (
              <Box
                sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, pt: 0.5 }}
              >
                {astroProfile.specializations.map((spec: string) => (
                  <Chip
                    key={spec}
                    label={spec}
                    size="small"
                    sx={{
                      fontSize: "11px",
                      fontWeight: 600,
                      backgroundColor: "#fdf4ff",
                      color: "#a21caf",
                      border: "1px solid #f0abfc",
                      height: "22px",
                      fontFamily: FONTS.OUTFIT,
                    }}
                  />
                ))}
              </Box>
            )}
        </Box>
      ) : (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: { xs: "90px", sm: "110px" },
            backgroundColor: "#f8fafc",
            borderRadius: "10px",
            border: "1px dashed #cbd5e1",
          }}
        >
          <Typography
            sx={{
              color: "#64748b",
              fontWeight: 600,
              fontSize: { xs: "13px", sm: "14px" },
              fontFamily: FONTS.OUTFIT,
            }}
          >
            Astrologer not yet assigned
          </Typography>
        </Box>
      )}
    </Card>
  );
}
