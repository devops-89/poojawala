"use client";
import { FONTS } from "@/utils/fonts";

import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import { Box, Card, Grid, Typography } from "@mui/material";
import React from "react";

export interface OrderPaymentCardProps {
  payment: any;
  orderPaymentStatus?: string;
  orderPaymentMethod?: string;
}

export default function OrderPaymentCard({
  payment,
  orderPaymentStatus,
  orderPaymentMethod,
}: OrderPaymentCardProps) {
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
            backgroundColor: "#f3e8ff",
            display: "flex",
          }}
        >
          <CreditCardIcon sx={{ fontSize: { xs: 20, sm: 22 }, color: "#9333ea" }} />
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
          Payment & Gateway Information
        </Typography>
      </Box>

      <Grid container spacing={{ xs: 1.5, sm: 2 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: "#FAF8F5", border: "1px solid #F0ECE4", borderRadius: "10px" }}>
            <Typography
              variant="body2"
              sx={{
                color: "#64748b",
                fontSize: { xs: "12px", sm: "0.85rem" },
                fontFamily: FONTS.OUTFIT,
              }}
            >
              Payment Method
            </Typography>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: { xs: "14px", sm: "0.95rem" },
                color: "#0f172a",
                fontFamily: FONTS.OUTFIT,
                mt: 0.25,
              }}
            >
              {payment?.paymentMethod ||
                payment?.customerPaymentMethod ||
                orderPaymentMethod ||
                "ONLINE"}
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: "#FAF8F5", border: "1px solid #F0ECE4", borderRadius: "10px" }}>
            <Typography
              variant="body2"
              sx={{
                color: "#64748b",
                fontSize: { xs: "12px", sm: "0.85rem" },
                fontFamily: FONTS.OUTFIT,
                mb: 0.5,
              }}
            >
              Payment Status
            </Typography>
            <AdminStatusSelect
              size="small"
              value={payment?.status || orderPaymentStatus || "PENDING"}
              readOnly
            />
          </Box>
        </Grid>

        {payment?.razorpayOrderId && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: "#FAF8F5", border: "1px solid #F0ECE4", borderRadius: "10px" }}>
              <Typography
                variant="body2"
                sx={{
                  color: "#64748b",
                  fontSize: { xs: "12px", sm: "0.85rem" },
                  fontFamily: FONTS.OUTFIT,
                }}
              >
                Razorpay Order ID
              </Typography>
              <Typography
                sx={{
                  fontWeight: 600,
                  color: "#334155",
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "13px", sm: "0.9rem" },
                  wordBreak: "break-all",
                  mt: 0.25,
                }}
              >
                {payment.razorpayOrderId}
              </Typography>
            </Box>
          </Grid>
        )}

        {payment?.razorpayPaymentId && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: "#FAF8F5", border: "1px solid #F0ECE4", borderRadius: "10px" }}>
              <Typography
                variant="body2"
                sx={{
                  color: "#64748b",
                  fontSize: { xs: "12px", sm: "0.85rem" },
                  fontFamily: FONTS.OUTFIT,
                }}
              >
                Razorpay Payment ID
              </Typography>
              <Typography
                sx={{
                  fontWeight: 600,
                  color: "#334155",
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "13px", sm: "0.9rem" },
                  wordBreak: "break-all",
                  mt: 0.25,
                }}
              >
                {payment.razorpayPaymentId}
              </Typography>
            </Box>
          </Grid>
        )}

        {payment?.razorpayFee && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: "#FAF8F5", border: "1px solid #F0ECE4", borderRadius: "10px" }}>
              <Typography
                variant="body2"
                sx={{
                  color: "#64748b",
                  fontSize: { xs: "12px", sm: "0.85rem" },
                  fontFamily: FONTS.OUTFIT,
                }}
              >
                Gateway Fee & Tax
              </Typography>
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: "13px", sm: "0.9rem" },
                  color: "#334155",
                  fontFamily: FONTS.OUTFIT,
                  mt: 0.25,
                }}
              >
                Fee: ₹{payment.razorpayFee} | Tax: ₹
                {payment.razorpayTax || "0.00"}
              </Typography>
            </Box>
          </Grid>
        )}

        {payment?.paidAt && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: "#FAF8F5", border: "1px solid #F0ECE4", borderRadius: "10px" }}>
              <Typography
                variant="body2"
                sx={{
                  color: "#64748b",
                  fontSize: { xs: "12px", sm: "0.85rem" },
                  fontFamily: FONTS.OUTFIT,
                }}
              >
                Payment Time
              </Typography>
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: "13px", sm: "0.9rem" },
                  color: "#0f172a",
                  fontFamily: FONTS.OUTFIT,
                  mt: 0.25,
                }}
              >
                {new Date(payment.paidAt).toLocaleString("en-IN")}
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>
    </Card>
  );
}
