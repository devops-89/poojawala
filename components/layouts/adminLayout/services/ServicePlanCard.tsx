"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import InventoryIcon from "@mui/icons-material/Inventory";
import { Box, Chip, Divider, Typography } from "@mui/material";
import React from "react";

export interface ServicePlanCardProps {
  planType: "basic" | "standard";
  planBadgeLabel: string;
  planTitle: string;
  price: number | string;
  tokenAmount: number | string;
  purohitPayoutAmount: number | string;
  featureList: string[];
  carryItems: string[];
  formatFeatureName: (key: string) => string;
}

export default function ServicePlanCard({
  planType,
  planBadgeLabel,
  planTitle,
  price,
  tokenAmount,
  purohitPayoutAmount,
  featureList,
  carryItems,
  formatFeatureName,
}: ServicePlanCardProps) {
  const isBasic = planType === "basic";

  const themeConfig = isBasic
    ? {
        boxBg: "#fffbf7",
        boxBorder: "#fed7aa",
        badgeBg: COLORS.PRIMARY,
        priceColor: COLORS.PRIMARY,
        dividerBorder: "#ffedd5",
        featureIconColor: COLORS.PRIMARY,
        featureChipBorder: "#fdba74",
        featureChipColor: "#9a3412",
        carryIconColor: "#c2410c",
        carryChipBg: "#ffedd5",
        carryChipColor: "#c2410c",
      }
    : {
        boxBg: "#f0fdf4",
        boxBorder: "#bbf7d0",
        badgeBg: "#16a34a",
        priceColor: "#16a34a",
        dividerBorder: "#dcfce7",
        featureIconColor: "#16a34a",
        featureChipBorder: "#86efac",
        featureChipColor: "#14532d",
        carryIconColor: "#15803d",
        carryChipBg: "#dcfce7",
        carryChipColor: "#15803d",
      };

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 2.5, md: 3 },
        borderRadius: { xs: "14px", sm: "18px" },
        bgcolor: themeConfig.boxBg,
        border: `1px solid ${themeConfig.boxBorder}`,
        height: "100%",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 1.5,
          mb: 2,
          pb: 2,
          borderBottom: `1px solid ${themeConfig.dividerBorder}`,
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Chip
            label={planBadgeLabel}
            size="small"
            sx={{
              bgcolor: themeConfig.badgeBg,
              color: "white",
              fontWeight: 800,
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "0.7rem", sm: "0.75rem" },
              height: 22,
              mb: 0.75,
            }}
          />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1rem", sm: "1.15rem" },
              color: "#1e293b",
              fontFamily: FONTS.OUTFIT,
              lineHeight: 1.25,
            }}
          >
            {planTitle}
          </Typography>
        </Box>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 800,
            fontSize: { xs: "1.2rem", sm: "1.4rem" },
            color: themeConfig.priceColor,
            fontFamily: FONTS.OUTFIT,
            whiteSpace: "nowrap",
          }}
        >
          ₹{price}
        </Typography>
      </Box>

      {/* Token & Payout Info */}
      <Box
        sx={{
          display: "flex",
          gap: { xs: 1.5, sm: 2 },
          p: { xs: 1.5, sm: 2 },
          bgcolor: "white",
          borderRadius: "12px",
          border: `1px solid ${themeConfig.boxBorder}`,
          mb: { xs: 2.25, sm: 2.75 },
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{ fontFamily: FONTS.OUTFIT, fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}
          >
            Token Advance
          </Typography>
          <Typography
            sx={{ fontFamily: FONTS.OUTFIT, fontSize: { xs: "0.95rem", sm: "1rem" }, color: "#1e293b", fontWeight: 800 }}
          >
            ₹{tokenAmount}
          </Typography>
        </Box>
        <Divider orientation="vertical" flexItem />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{ fontFamily: FONTS.OUTFIT, fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}
          >
            Purohit Payout
          </Typography>
          <Typography
            sx={{ fontFamily: FONTS.OUTFIT, fontSize: { xs: "0.95rem", sm: "1rem" }, color: "#16a34a", fontWeight: 800 }}
          >
            ₹{purohitPayoutAmount}
          </Typography>
        </Box>
      </Box>

      {/* Features */}
      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: { xs: "0.88rem", sm: "0.95rem" },
          color: "#1e293b",
          mb: 1.25,
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <CheckCircleIcon
          sx={{ color: themeConfig.featureIconColor, fontSize: "1.1rem" }}
        />
        Included Features ({featureList.length})
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: { xs: 2.25, sm: 2.75 } }}>
        {featureList.map((feat: string, idx: number) => {
          const isPriceFeature = feat.includes("₹");
          return (
            <Chip
              key={`${planType}-feat-${idx}`}
              label={feat}
              size="small"
              icon={
                <CheckCircleIcon
                  style={{
                    color: isPriceFeature ? "#d97706" : themeConfig.featureIconColor,
                    fontSize: 16,
                  }}
                />
              }
              sx={{
                bgcolor: isPriceFeature ? "#fffbeb" : "white",
                border: `1px solid ${
                  isPriceFeature ? "#fde68a" : themeConfig.featureChipBorder
                }`,
                color: isPriceFeature ? "#b45309" : themeConfig.featureChipColor,
                fontFamily: FONTS.OUTFIT,
                fontWeight: isPriceFeature ? 700 : 600,
                fontSize: { xs: "0.78rem", sm: "0.82rem" },
                height: "auto",
                minHeight: 28,
                maxWidth: "100%",
                "& .MuiChip-label": {
                  whiteSpace: "normal",
                  py: 0.45,
                  lineHeight: 1.35,
                },
                "& .MuiChip-icon": {
                  ml: 0.8,
                  flexShrink: 0,
                },
              }}
            />
          );
        })}
        {featureList.length === 0 && (
          <Typography
            sx={{ fontFamily: FONTS.OUTFIT, fontSize: "0.85rem", color: "#94a3b8", fontStyle: "italic" }}
          >
            No features specified
          </Typography>
        )}
      </Box>

      {/* Carry Items */}
      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: { xs: "0.88rem", sm: "0.95rem" },
          color: "#1e293b",
          mb: 1.25,
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <InventoryIcon
          sx={{ color: themeConfig.carryIconColor, fontSize: "1.1rem" }}
        />
        Purohit Carry Items ({carryItems.length})
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {carryItems.map((item: string, idx: number) => (
          <Chip
            key={`${planType}-carry-${idx}`}
            label={item}
            size="small"
            sx={{
              bgcolor: themeConfig.carryChipBg,
              color: themeConfig.carryChipColor,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: { xs: "0.78rem", sm: "0.82rem" },
              height: "auto",
              minHeight: 26,
              maxWidth: "100%",
              "& .MuiChip-label": {
                whiteSpace: "normal",
                py: 0.35,
                lineHeight: 1.35,
              },
            }}
          />
        ))}
        {carryItems.length === 0 && (
          <Typography
            sx={{ fontFamily: FONTS.OUTFIT, fontSize: "0.85rem", color: "#94a3b8", fontStyle: "italic" }}
          >
            No carry items specified
          </Typography>
        )}
      </Box>
    </Box>
  );
}
