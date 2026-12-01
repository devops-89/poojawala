"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import { Box, Chip, Paper, Typography } from "@mui/material";
import Image from "next/image";
import React from "react";

const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='8' fill='%23e2e8f0'/%3E%3Cpath d='M16 30 Q24 18 32 30' stroke='%2394a3b8' stroke-width='2' fill='none'/%3E%3Ccircle cx='20' cy='22' r='3' fill='%2394a3b8'/%3E%3C/svg%3E";

export interface ProductHeaderCardProps {
  product: any;
}

export default function ProductHeaderCard({
  product,
}: ProductHeaderCardProps) {
  const imgUrl =
    product.imageUrl ||
    product.iconUrl ||
    product.imageDownloadUrl ||
    product.iconDownloadurl ||
    PLACEHOLDER;
  const isActive = product.isActive !== false;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3, md: 3.5 },
        borderRadius: { xs: "16px", sm: "20px" },
        border: "1px solid #EFEAE3",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
        background: "linear-gradient(135deg, #ffffff 0%, #fff7f2 100%)",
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
            width: { xs: "100%", sm: 108, md: 120 },
            height: { xs: 190, sm: 108, md: 120 },
            position: "relative",
            borderRadius: { xs: "14px", sm: "18px" },
            overflow: "hidden",
            border: "3px solid white",
            boxShadow: "0 6px 18px rgba(44, 24, 16, 0.08)",
            bgcolor: "#FFF0E6",
            flexShrink: 0,
          }}
        >
          <Image
            src={imgUrl}
            alt={product.name || "Product Image"}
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
            {product.name}
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 0.85, sm: 1.2 },
              flexWrap: "wrap",
            }}
          >
            <Chip
              size="small"
              label={isActive ? "Available" : "Unavailable"}
              sx={{
                bgcolor: isActive ? "#dcfce7" : "#fee2e2",
                color: isActive ? "#166534" : "#991b1b",
                fontWeight: 700,
                fontSize: { xs: "11.5px", sm: "12.5px" },
                fontFamily: FONTS.OUTFIT,
                borderRadius: "7px",
                height: { xs: 24, sm: 26 },
              }}
            />
            {product.category?.name && (
              <Chip
                size="small"
                label={product.category.name}
                sx={{
                  bgcolor: "#e0f2fe",
                  color: "#0369a1",
                  border: "1px solid #bae6fd",
                  fontWeight: 700,
                  fontSize: { xs: "11.5px", sm: "12.5px" },
                  fontFamily: FONTS.OUTFIT,
                  borderRadius: "7px",
                  height: { xs: 24, sm: 26 },
                }}
              />
            )}
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}
