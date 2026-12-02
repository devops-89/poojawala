"use client";
import { FONTS } from "@/utils/fonts";

import LocationOnIcon from "@mui/icons-material/LocationOn";
import { Box, Card, Typography } from "@mui/material";
import React from "react";

export interface OrderShippingCardProps {
  shippingAddr: any;
  customerName: string;
}

export default function OrderShippingCard({
  shippingAddr,
  customerName,
}: OrderShippingCardProps) {
  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5, md: 3 },
        borderRadius: { xs: "14px", sm: "16px" },
        height: "100%",
        border: "1px solid #EFEAE3",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          mb: { xs: 2, sm: 2.5 },
          pb: { xs: 1.5, sm: 2 },
          borderBottom: "1px dashed #e2e8f0",
        }}
      >
        <Box
          sx={{
            p: { xs: 0.85, sm: 1 },
            borderRadius: "10px",
            backgroundColor: "#eff6ff",
            display: "flex",
          }}
        >
          <LocationOnIcon sx={{ fontSize: { xs: 20, sm: 22 }, color: "#2563eb" }} />
        </Box>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            fontSize: { xs: "1rem", sm: "1.125rem" },
            color: "#0f172a",
            fontFamily: FONTS.OUTFIT,
          }}
        >
          Shipping Address
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
        <Typography
          sx={{
            fontWeight: 700,
            color: "#0f172a",
            fontSize: { xs: "15px", sm: "1.05rem" },
            fontFamily: FONTS.OUTFIT,
          }}
        >
          {shippingAddr?.name || customerName}
        </Typography>

        <Typography
          sx={{
            color: "#475569",
            fontSize: { xs: "13.5px", sm: "0.95rem" },
            fontFamily: FONTS.OUTFIT,
            lineHeight: 1.6,
            wordBreak: "break-word",
          }}
        >
          {[
            shippingAddr?.addressLine1,
            shippingAddr?.city,
            shippingAddr?.state,
            shippingAddr?.pincode,
          ]
            .filter(Boolean)
            .join(", ") || "Address details unavailable"}
        </Typography>

        {shippingAddr?.phone && (
          <Typography
            variant="body2"
            sx={{
              color: "#64748b",
              fontSize: { xs: "13px", sm: "0.875rem" },
              fontFamily: FONTS.OUTFIT,
              mt: 0.5,
            }}
          >
            Contact Phone: <strong>{shippingAddr.phone}</strong>
          </Typography>
        )}
      </Box>
    </Card>
  );
}
