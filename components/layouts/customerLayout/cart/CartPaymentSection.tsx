"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import React from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  Radio,
  RadioGroup,
  FormControlLabel,
  CircularProgress,
} from "@mui/material";
import PaymentIcon from "@mui/icons-material/Payment";

interface CartPaymentSectionProps {
  paymentMethod: "razorpay" | "cod";
  onChangePaymentMethod: (method: "razorpay" | "cod") => void;
  onPlaceOrder: () => void;
  isSubmittingOrder: boolean;
  isCartEmpty: boolean;
  finalTotal: number;
}

export default function CartPaymentSection({
  paymentMethod,
  onChangePaymentMethod,
  onPlaceOrder,
  isSubmittingOrder,
  isCartEmpty,
  finalTotal,
}: CartPaymentSectionProps) {
  const router = useRouter();

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.25, sm: 3 },
        bgcolor: "white",
        border: "1px solid #EADCCF",
        borderRadius: "20px",
      }}
    >
      <Typography
        sx={{
          fontFamily: FONTS.PRIMARY,
          fontWeight: 800,
          fontSize: "13px",
          letterSpacing: "1.2px",
          color: "#2C1810",
          textTransform: "uppercase",
          mb: 2.5,
        }}
      >
        PAY WITH
      </Typography>

      <RadioGroup
        value={paymentMethod}
        onChange={(e) =>
          onChangePaymentMethod(e.target.value as "razorpay" | "cod")
        }
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        {/* Option 1: Razorpay */}
        <Paper
          elevation={0}
          onClick={() => onChangePaymentMethod("razorpay")}
          sx={{
            p: { xs: 1.5, sm: 2 },
            borderRadius: "14px",
            cursor: "pointer",
            border:
              paymentMethod === "razorpay"
                ? "2px solid #FF6200"
                : "1px solid #EADCCF",
            bgcolor: paymentMethod === "razorpay" ? "#FFF9F5" : "white",
            transition: "all 0.2s ease",
            position: "relative",
          }}
        >
          <FormControlLabel
            value="razorpay"
            control={
              <Radio
                sx={{
                  color: "#64534A",
                  "&.Mui-checked": { color: COLORS.PRIMARY },
                }}
              />
            }
            label={
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  width: "100%",
                }}
              >
                <PaymentIcon sx={{ color: COLORS.PRIMARY, flexShrink: 0 }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.PRIMARY,
                        fontWeight: 800,
                        color: "#2C1810",
                        fontSize: "15px",
                      }}
                    >
                      Razorpay
                    </Typography>
                    <Chip
                      label="POPULAR"
                      size="small"
                      sx={{
                        bgcolor: COLORS.PRIMARY,
                        color: "white",
                        fontWeight: 800,
                        fontSize: "10px",
                        height: 20,
                        borderRadius: "4px",
                      }}
                    />
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: FONTS.PRIMARY,
                      color: "#64534A",
                      fontSize: "12px",
                      mt: 0.25,
                    }}
                  >
                    UPI, Credit / Debit Card, NetBanking & Wallets
                  </Typography>
                </Box>
              </Box>
            }
            sx={{
              m: 0,
              width: "100%",
              "& .MuiFormControlLabel-label": { width: "100%" },
            }}
          />
        </Paper>
      </RadioGroup>

      {/* Primary Action Button */}
      <Button
        fullWidth
        disabled={isSubmittingOrder || isCartEmpty}
        onClick={onPlaceOrder}
        variant="contained"
        sx={{
          mt: 2.5,
          bgcolor: COLORS.PRIMARY,
          color: "white",
          py: 1.35,
          borderRadius: "12px",
          fontWeight: 800,
          fontSize: { xs: "14.5px", sm: "15.5px" },
          fontFamily: FONTS.PRIMARY,
          textTransform: "none",
          boxShadow: "0 6px 20px rgba(255, 98, 0, 0.3)",
          "&:hover": {
            bgcolor: "#E05600",
            boxShadow: "0 8px 24px rgba(255, 98, 0, 0.4)",
          },
        }}
      >
        {isSubmittingOrder ? (
          <CircularProgress size={22} sx={{ color: "white" }} />
        ) : (
          `Place Sacred Order • ₹${finalTotal.toLocaleString("en-IN")}`
        )}
      </Button>

      <Button
        fullWidth
        type="button"
        variant="outlined"
        disabled={isSubmittingOrder}
        onClick={() => router.push("/customer/products")}
        sx={{
          mt: 1.25,
          borderColor: "#E2D5C8",
          color: "#64534A",
          py: 1,
          borderRadius: "12px",
          fontWeight: 700,
          fontSize: "13.5px",
          fontFamily: FONTS.PRIMARY,
          textTransform: "none",
          "&:hover": {
            borderColor: "#C8B8A8",
            bgcolor: "#FAF7F4",
            color: "#2C1810",
          },
        }}
      >
        Cancel & Back to Products
      </Button>
    </Paper>
  );
}
