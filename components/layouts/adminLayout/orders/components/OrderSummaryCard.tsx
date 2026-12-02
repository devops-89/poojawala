"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { Box, Card, Divider, Typography } from "@mui/material";
import React from "react";

export interface OrderSummaryCardProps {
  order: any;
}

export default function OrderSummaryCard({ order }: OrderSummaryCardProps) {
  const subtotal = Number(order?.subtotal || order?.totalAmount || 0);
  const discount = Number(order?.discountAmount || 0);
  const total = Number(order?.totalAmount || 0);

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5, md: 3 },
        borderRadius: { xs: "14px", sm: "16px" },
        height: "100%",
        border: "1px solid #EFEAE3",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
        display: "flex",
        flexDirection: "column",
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
            backgroundColor: "#fff7ed",
            display: "flex",
          }}
        >
          <ReceiptLongIcon sx={{ fontSize: { xs: 20, sm: 22 }, color: COLORS.PRIMARY }} />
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
          Order Summary
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.5, sm: 2 }, flex: 1 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography
            sx={{
              color: "#64748b",
              fontSize: { xs: "13.5px", sm: "0.95rem" },
              fontFamily: FONTS.OUTFIT,
            }}
          >
            Subtotal
          </Typography>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: { xs: "14px", sm: "1rem" },
              color: "#0f172a",
              fontFamily: FONTS.OUTFIT,
            }}
          >
            ₹{subtotal.toFixed(2)}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography
            sx={{
              color: "#64748b",
              fontSize: { xs: "13.5px", sm: "0.95rem" },
              fontFamily: FONTS.OUTFIT,
            }}
          >
            Discount
          </Typography>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: { xs: "14px", sm: "1rem" },
              color: "#10b981",
              fontFamily: FONTS.OUTFIT,
            }}
          >
            -₹{discount.toFixed(2)}
          </Typography>
        </Box>

        <Divider sx={{ my: 0.5 }} />

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1rem", sm: "1.125rem" },
              color: "#0f172a",
              fontFamily: FONTS.OUTFIT,
            }}
          >
            Total Amount
          </Typography>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.15rem", sm: "1.35rem" },
              color: COLORS.PRIMARY,
              fontFamily: FONTS.OUTFIT,
            }}
          >
            ₹{total.toFixed(2)}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}
