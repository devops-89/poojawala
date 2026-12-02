"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PercentIcon from "@mui/icons-material/Percent";
import { Box, Paper, Typography } from "@mui/material";
import React from "react";

export interface ServicePricingSummaryCardProps {
  service: any;
  basicPrice: number | string;
  standardPrice: number | string;
}

export default function ServicePricingSummaryCard({
  service,
  basicPrice,
  standardPrice,
}: ServicePricingSummaryCardProps) {
  const isOnlineService = Boolean(service?.isOnline && !service?.isOffline);

  const rowSx = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 1.5,
    p: { xs: 1.5, sm: 1.75 },
    bgcolor: "#FAF8F5",
    borderRadius: "12px",
    border: "1px solid #F0ECE4",
  };

  const iconBoxSx = {
    p: { xs: 0.85, sm: 1 },
    bgcolor: "#FFF0E6",
    borderRadius: "8px",
    color: COLORS.PRIMARY,
    display: "flex",
    flexShrink: 0,
  };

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
        Pricing Summary
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Box sx={rowSx}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
            <Box sx={iconBoxSx}>
              <CurrencyRupeeIcon fontSize="small" />
            </Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#64748b",
                fontWeight: 600,
                fontSize: { xs: "0.85rem", sm: "0.92rem" },
              }}
            >
              {isOnlineService ? "Online Pooja Price" : "Basic Plan Price"}
            </Typography>
          </Box>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#1e293b",
              fontSize: { xs: "1rem", sm: "1.08rem" },
              whiteSpace: "nowrap",
            }}
          >
            ₹{basicPrice}
          </Typography>
        </Box>

        {!isOnlineService && (
          <Box sx={rowSx}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
              <Box sx={iconBoxSx}>
                <CurrencyRupeeIcon fontSize="small" />
              </Box>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  color: "#64748b",
                  fontWeight: 600,
                  fontSize: { xs: "0.85rem", sm: "0.92rem" },
                }}
              >
                Standard Plan Price
              </Typography>
            </Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                color: "#1e293b",
                fontSize: { xs: "1rem", sm: "1.08rem" },
                whiteSpace: "nowrap",
              }}
            >
              ₹{standardPrice}
            </Typography>
          </Box>
        )}

        <Box sx={rowSx}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
            <Box sx={iconBoxSx}>
              <PercentIcon fontSize="small" />
            </Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#64748b",
                fontWeight: 600,
                fontSize: { xs: "0.85rem", sm: "0.92rem" },
              }}
            >
              Token Percentage
            </Typography>
          </Box>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#1e293b",
              fontSize: { xs: "1rem", sm: "1.08rem" },
              whiteSpace: "nowrap",
            }}
          >
            {service.tokenPercentage ? `${service.tokenPercentage}%` : "N/A"}
          </Typography>
        </Box>

        <Box sx={rowSx}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
            <Box sx={iconBoxSx}>
              <PercentIcon fontSize="small" />
            </Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#64748b",
                fontWeight: 600,
                fontSize: { xs: "0.85rem", sm: "0.92rem" },
              }}
            >
              Commission
            </Typography>
          </Box>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#1e293b",
              fontSize: { xs: "1rem", sm: "1.08rem" },
              whiteSpace: "nowrap",
            }}
          >
            {service.commissionPercentage}%
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
