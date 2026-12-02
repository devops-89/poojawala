"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import CategoryIcon from "@mui/icons-material/Category";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import DescriptionIcon from "@mui/icons-material/Description";
import InventoryIcon from "@mui/icons-material/Inventory";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import { Box, Divider, Paper, Typography } from "@mui/material";
import React from "react";
import { formatPricingUnit } from "@/api/productControllers";

export interface ProductInfoCardProps {
  product: any;
}

export default function ProductInfoCard({ product }: ProductInfoCardProps) {
  const rawPrice = product.price ?? product.minPrice ?? 0;
  const numPrice = Number(rawPrice);
  const priceDisplay =
    !isNaN(numPrice) && rawPrice !== "" && rawPrice !== null
      ? `₹${numPrice.toLocaleString("en-IN")}`
      : `₹${rawPrice}`;
  const pricingUnit = product.pricingUnit || "N/A";
  const categoryName = product.category?.name || "N/A";

  const infoItems = [
    {
      label: "Category",
      value: categoryName,
      icon: <CategoryIcon sx={{ fontSize: { xs: 19, sm: 22 } }} />,
    },
    {
      label: "Price",
      value: priceDisplay,
      icon: <CurrencyRupeeIcon sx={{ fontSize: { xs: 19, sm: 22 } }} />,
    },
    {
      label: "Pricing Unit",
      value: formatPricingUnit(pricingUnit) || pricingUnit,
      icon: <ShoppingBagIcon sx={{ fontSize: { xs: 19, sm: 22 } }} />,
    },
    {
      label: "Quantity",
      value: String(product.quantity ?? 0),
      icon: <InventoryIcon sx={{ fontSize: { xs: 19, sm: 22 } }} />,
    },
  ];

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3, md: 3.5 },
        borderRadius: { xs: "16px", sm: "20px" },
        border: "1px solid #EFEAE3",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
        bgcolor: "white",
      }}
    >
      {/* Pricing & Inventory Info Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
          gap: { xs: 1.5, sm: 2, md: 2.5 },
          mb: { xs: 2.5, sm: 3.5 },
        }}
      >
        {infoItems.map((item) => (
          <Box
            key={item.label}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 1.25, sm: 1.75 },
              p: { xs: 1.5, sm: 2, md: 2.25 },
              bgcolor: "#FAF8F5",
              borderRadius: { xs: "12px", sm: "14px" },
              border: "1px solid #F0ECE4",
              minWidth: 0,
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
              {item.icon}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  color: "#64748b",
                  fontWeight: 600,
                  fontSize: { xs: "11.5px", sm: "0.82rem" },
                }}
              >
                {item.label}
              </Typography>
              <Typography
                sx={{
                  fontWeight: 800,
                  color: "#1e293b",
                  fontSize: { xs: "14px", sm: "1.05rem" },
                  fontFamily: FONTS.OUTFIT,
                  lineHeight: 1.3,
                  wordBreak: "break-word",
                }}
              >
                {item.value}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      <Divider sx={{ mb: { xs: 2.5, sm: 3.5 } }} />

      {/* Description Section */}
      <Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 1.5 }}>
          <Box
            sx={{
              p: 0.9,
              bgcolor: "#fff7ed",
              borderRadius: "8px",
              color: COLORS.PRIMARY,
              display: "flex",
            }}
          >
            <DescriptionIcon fontSize="small" />
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              fontSize: { xs: "1rem", sm: "1.15rem" },
              color: "#1e293b",
            }}
          >
            Description
          </Typography>
        </Box>
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            color: "#475569",
            fontSize: { xs: "13.5px", sm: "1rem" },
            lineHeight: 1.65,
            wordBreak: "break-word",
          }}
        >
          {product.description ||
            "No description available for this product."}
        </Typography>
      </Box>
    </Paper>
  );
}
