"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import TempleHinduIcon from "@mui/icons-material/TempleHindu";
import WifiIcon from "@mui/icons-material/Wifi";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LanguageIcon from "@mui/icons-material/Language";
import { Box, Chip, Paper, Typography } from "@mui/material";
import Image from "next/image";
import NextLink from "next/link";
import React from "react";

const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='8' fill='%23e2e8f0'/%3E%3Cpath d='M16 30 Q24 18 32 30' stroke='%2394a3b8' stroke-width='2' fill='none'/%3E%3Ccircle cx='20' cy='22' r='3' fill='%2394a3b8'/%3E%3C/svg%3E";

export interface ServiceHeaderCardProps {
  service: any;
  languagesList: any[];
  languagesText: string;
}

export default function ServiceHeaderCard({
  service,
  languagesList,
  languagesText,
}: ServiceHeaderCardProps) {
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
        background: "linear-gradient(135deg, #ffffff 0%, #fff7f2 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          gap: { xs: 2, sm: 3, md: 3.5 },
        }}
      >
        <Box
          sx={{
            width: { xs: "100%", sm: 100, md: 112 },
            height: { xs: 190, sm: 100, md: 112 },
            position: "relative",
            borderRadius: { xs: "14px", sm: "18px" },
            overflow: "hidden",
            boxShadow: "0 6px 18px rgba(44, 24, 16, 0.08)",
            flexShrink: 0,
            border: "3px solid white",
            bgcolor: "#FFF0E6",
          }}
        >
          <Image
            src={service.iconDownloadurl || service.iconUrl || PLACEHOLDER}
            alt={service.name}
            fill
            style={{ objectFit: "cover" }}
            unoptimized={true}
          />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, width: "100%" }}>
          <Typography
            variant="h3"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#1e293b",
              fontSize: { xs: "1.25rem", sm: "1.65rem", md: "2rem" },
              lineHeight: 1.25,
              mb: { xs: 1.25, sm: 1.5 },
            }}
          >
            {service.name}
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 0.85, sm: 1.2 },
              mb: { xs: 1.25, sm: 1.5 },
              flexWrap: "wrap",
            }}
          >
            <Chip
              size="small"
              label={service.isActive ? "Active" : "Inactive"}
              sx={{
                bgcolor: service.isActive ? "#dcfce7" : "#fee2e2",
                color: service.isActive ? "#166534" : "#991b1b",
                fontWeight: 700,
                fontSize: { xs: "11.5px", sm: "12.5px" },
                fontFamily: FONTS.OUTFIT,
                borderRadius: "7px",
                height: { xs: 24, sm: 26 },
              }}
            />

            {/* Temple Service Chip */}
            {isTempleService && (
              <Chip
                size="small"
                icon={
                  <TempleHinduIcon
                    sx={{ color: "#ffffff !important", fontSize: "0.95rem" }}
                  />
                }
                label="Temple Service"
                sx={{
                  bgcolor: COLORS.PRIMARY,
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: { xs: "11.5px", sm: "12.5px" },
                  fontFamily: FONTS.OUTFIT,
                  borderRadius: "7px",
                  height: { xs: 24, sm: 26 },
                }}
              />
            )}

            {/* Upcoming Festival Chip (only when isUpcomingFestival is true) */}
            {service.isUpcomingFestival && (
              <Chip
                size="small"
                label="Upcoming Festival"
                sx={{
                  bgcolor: "#f3e8ff",
                  color: "#7e22ce",
                  border: "1px solid #d8b4fe",
                  fontWeight: 700,
                  fontSize: { xs: "11.5px", sm: "12.5px" },
                  fontFamily: FONTS.OUTFIT,
                  borderRadius: "7px",
                  height: { xs: 24, sm: 26 },
                }}
              />
            )}

            {/* Service Mode Chip (Online / Offline / Online & Offline) */}
            {(service.isOnline || service.isOffline) && (
              <Chip
                size="small"
                icon={
                  service.isOnline && service.isOffline ? (
                    <LanguageIcon
                      sx={{ color: "#0d9488 !important", fontSize: "0.95rem" }}
                    />
                  ) : service.isOnline ? (
                    <WifiIcon
                      sx={{ color: "#0d9488 !important", fontSize: "0.95rem" }}
                    />
                  ) : (
                    <LocationOnIcon
                      sx={{ color: "#0d9488 !important", fontSize: "0.95rem" }}
                    />
                  )
                }
                label={
                  service.isOnline && service.isOffline
                    ? "Online & Offline"
                    : service.isOnline
                      ? "Online Only"
                      : "Offline Only"
                }
                sx={{
                  bgcolor: "#ccfbf1",
                  color: "#0f766e",
                  fontWeight: 700,
                  fontSize: { xs: "11.5px", sm: "12.5px" },
                  fontFamily: FONTS.OUTFIT,
                  borderRadius: "7px",
                  border: "1px solid #99f6e4",
                  height: { xs: 24, sm: 26 },
                }}
              />
            )}

            <Chip
              size="small"
              icon={
                <AccessTimeIcon
                  style={{ color: COLORS.PRIMARY, fontSize: "0.95rem" }}
                />
              }
              label={`${service.durationMinutes} Mins`}
              sx={{
                bgcolor: "#FFF0E6",
                color: COLORS.PRIMARY,
                fontWeight: 700,
                fontSize: { xs: "11.5px", sm: "12.5px" },
                fontFamily: FONTS.OUTFIT,
                borderRadius: "7px",
                border: "1px solid #ffedd5",
                height: { xs: 24, sm: 26 },
              }}
            />

            {service.category?.name && (
              <Chip
                size="small"
                label={service.category.name}
                sx={{
                  bgcolor: "#e0f2fe",
                  color: "#0369a1",
                  fontWeight: 700,
                  fontSize: { xs: "11.5px", sm: "12.5px" },
                  fontFamily: FONTS.OUTFIT,
                  borderRadius: "7px",
                  border: "1px solid #bae6fd",
                  height: { xs: 24, sm: 26 },
                }}
              />
            )}
          </Box>

          {languagesText && (
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#64748b",
                fontSize: { xs: "0.85rem", sm: "0.92rem" },
                fontWeight: 600,
                lineHeight: 1.5,
              }}
            >
              <Box
                component="span"
                sx={{ color: "#1e293b", fontWeight: 700, mr: 0.5 }}
              >
                {languagesList.length === 1 ? "Language:" : "Languages:"}
              </Box>
              {languagesText}
            </Typography>
          )}

          {templeName && (
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#64748b",
                fontSize: { xs: "0.85rem", sm: "0.92rem" },
                fontWeight: 600,
                mt: 0.5,
              }}
            >
              <Box
                component="span"
                sx={{ color: "#1e293b", fontWeight: 700, mr: 0.5 }}
              >
                Temple:
              </Box>
              {templeIdentifier ? (
                <NextLink
                  href={`/admin/temples/${templeIdentifier}`}
                  style={{
                    color: COLORS.PRIMARY,
                    textDecoration: "none",
                    fontWeight: 700,
                  }}
                >
                  {templeName}
                </NextLink>
              ) : (
                <Box
                  component="span"
                  sx={{ color: COLORS.PRIMARY, fontWeight: 700 }}
                >
                  {templeName}
                </Box>
              )}
            </Typography>
          )}
        </Box>
      </Box>
    </Paper>
  );
}
