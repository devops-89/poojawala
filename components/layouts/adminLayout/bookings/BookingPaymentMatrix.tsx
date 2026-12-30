"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReplayIcon from "@mui/icons-material/Replay";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import React from "react";

export interface BookingPaymentMatrixProps {
  booking: any;
  isPaying: boolean;
  onInitiatePayout: () => void;
  onOpenRefundModal?: () => void;
}

export default function BookingPaymentMatrix({
  booking,
  isPaying,
  onInitiatePayout,
  onOpenRefundModal,
}: BookingPaymentMatrixProps) {
  const isAstrology = booking?.bookingType === "ASTROLOGY";

  // Partner bank accounts (can be in astrologer.bankAccounts, purohit.user.bankAccounts, etc.)
  const partnerUser =
    booking.astrologer?.user ||
    booking.astrologer ||
    booking.purohit?.user ||
    booking.partner?.user ||
    booking.purohit ||
    booking.partner;

  const partnerBankAccounts: any[] =
    partnerUser?.bankAccounts ||
    booking.astrologer?.bankAccounts ||
    booking.astrologer?.user?.bankAccounts ||
    booking.purohit?.bankAccounts ||
    booking.partner?.bankAccounts ||
    [];

  // Strictly select only the bank account where isPrimary is true
  const primaryAccount = partnerBankAccounts.find(
    (acc: any) =>
      acc.isPrimary === true ||
      acc.isPrimary === "true" ||
      acc.isPrimary === 1 ||
      acc.isPrimary === "1",
  );

  // Plan & Partner Payout calculation based on booking plan or priceBreakDown
  const planKey = booking.plan?.toLowerCase();
  const planDetails = booking.service?.plans?.[planKey];
  const partnerPayoutAmount =
    booking.partnerPayoutAmount !== null &&
    booking.partnerPayoutAmount !== undefined &&
    booking.partnerPayoutAmount !== "" &&
    booking.partnerPayoutAmount !== "0.00"
      ? booking.partnerPayoutAmount
      : booking.priceBreakDown?.astrologerPayout !== null &&
          booking.priceBreakDown?.astrologerPayout !== undefined
        ? booking.priceBreakDown.astrologerPayout
        : booking.astrologerProfile?.astrologerPayout !== null &&
            booking.astrologerProfile?.astrologerPayout !== undefined
          ? booking.astrologerProfile.astrologerPayout
          : booking.astrologer?.astrologerProfile?.astrologerPayout !== null &&
              booking.astrologer?.astrologerProfile?.astrologerPayout !==
                undefined
            ? booking.astrologer.astrologerProfile.astrologerPayout
            : (booking.purohitPayoutAmount ??
              planDetails?.partnerPayoutAmount ??
              planDetails?.purohitPayoutAmount ??
              booking.partnerPayout?.amount ??
              booking.purohitPayout?.amount ??
              "0.00");

  const partnerPayoutStatus =
    booking.partnerPayoutStatus ??
    booking.purohitPayoutStatus ??
    booking.astrologerPayoutStatus ??
    booking.partnerPayout?.status ??
    booking.purohitPayout?.status ??
    "PENDING";

  const platformCommissionAmount =
    booking.priceBreakDown?.commissionPrice ??
    (isAstrology && booking.priceBreakDown?.astrologerPayout
      ? Number(booking.finalAmount || 0) -
        Number(booking.priceBreakDown.astrologerPayout)
      : (booking.platformCommission ?? "0.00"));

  const commissionPercent =
    booking.priceBreakDown?.platformCommissionPercentage ??
    booking.commissionPercentage ??
    booking.astrologerProfile?.commissionPercentage ??
    booking.astrologer?.astrologerProfile?.commissionPercentage ??
    "0";

  const partnerPayoutId =
    booking.partnerPayoutId ??
    booking.purohitPayoutId ??
    booking.partnerPayout?.id ??
    booking.purohitPayout?.id;

  // Customer booking payments list
  const customerPayments = Array.isArray(booking.payments)
    ? booking.payments.filter(
        (p: any) =>
          p.paymentType === "BOOKING_PAYMENT" ||
          p.paymentType === "ASTROLOGY_PAYMENT",
      )
    : booking.bookingPayment
      ? [booking.bookingPayment]
      : [];

  const formatAmount = (amt: any) => {
    if (amt === undefined || amt === null || amt === "") return "0.00";
    const num = typeof amt === "string" ? parseFloat(amt) : amt;
    return isNaN(num)
      ? "0.00"
      : num.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5, md: 3 },
        borderRadius: { xs: "14px", sm: "18px" },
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
          mb: { xs: 2, sm: 2.5 },
          pb: 1.5,
          borderBottom: "1px dashed #e2e8f0",
        }}
      >
        <Box
          sx={{
            p: { xs: 0.75, sm: 0.9 },
            borderRadius: "8px",
            backgroundColor: "#FFF0E6",
            color: COLORS.PRIMARY,
            display: "flex",
          }}
        >
          <AccountBalanceWalletIcon sx={{ fontSize: { xs: 20, sm: 22 } }} />
        </Box>
        <Typography
          sx={{
            fontWeight: 700,
            color: "#0f172a",
            fontFamily: FONTS.OUTFIT,
            fontSize: { xs: "15px", sm: "17px", md: "18px" },
          }}
        >
          Payment &amp; Payout Matrix
        </Typography>
      </Box>

      <Grid container spacing={{ xs: 2, sm: 2.5 }}>
        {/* Customer Payment */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 2.25 },
              borderRadius: { xs: "12px", sm: "14px" },
              border: "1px solid #EFEAE3",
              bgcolor: "#FFFFFF",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Typography
                sx={{
                  color: "#64748b",
                  fontWeight: 700,
                  fontFamily: FONTS.OUTFIT,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  fontSize: "11.5px",
                }}
              >
                Customer Payment
              </Typography>
              {booking.plan && (
                <Chip
                  label={`Plan: ${booking.plan}`}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontSize: "10.5px",
                    height: 20,
                    borderRadius: "6px",
                    bgcolor: "#FFF0E6",
                    color: COLORS.PRIMARY,
                    fontFamily: FONTS.OUTFIT,
                    textTransform: "uppercase",
                    "& .MuiChip-label": { px: 1 },
                  }}
                />
              )}
            </Box>

            <Box
              sx={{
                mt: 1.25,
                mb: 0.5,
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Chip
                label={booking.paymentStatus || "PENDING"}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: "11px",
                  height: 22,
                  borderRadius: "6px",
                  "& .MuiChip-label": { px: 1.1 },
                  backgroundColor:
                    booking.paymentStatus === "PAID"
                      ? "#DCFCE7"
                      : booking.paymentStatus === "REFUNDED"
                        ? "#EDE9FE"
                        : booking.paymentStatus === "PARTIAL"
                          ? "#FFEDD5"
                          : "#FEF3C7",
                  color:
                    booking.paymentStatus === "PAID"
                      ? "#15803D"
                      : booking.paymentStatus === "REFUNDED"
                        ? "#6D28D9"
                        : booking.paymentStatus === "PARTIAL"
                          ? "#C2410C"
                          : "#B45309",
                  fontFamily: FONTS.OUTFIT,
                }}
              />
            </Box>

            <Divider sx={{ my: 1.5, borderColor: "#F1F5F9" }} />

            <Box sx={{ mb: 1.75 }}>
              <Typography
                sx={{
                  color: "#64748b",
                  fontWeight: 500,
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13px",
                  mb: 0.35,
                }}
              >
                Final Amount
              </Typography>
              <Typography
                sx={{
                  fontWeight: 800,
                  color: "#0f172a",
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "1.35rem", sm: "1.55rem", md: "1.75rem" },
                }}
              >
                ₹{formatAmount(booking.finalAmount)}
              </Typography>
            </Box>

            {/* Customer Payments Breakdown */}
            {customerPayments.length > 0 && (
              <Box sx={{ mt: 0.5, mb: 1.75 }}>
                <Typography
                  sx={{
                    fontWeight: 700,
                    color: "#475569",
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "11px",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    mb: 1,
                  }}
                >
                  Payment Breakdown ({customerPayments.length})
                </Typography>

                <Stack spacing={1.25}>
                  {customerPayments.map((pm: any, idx: number) => {
                    const isToken =
                      pm.remark === "BOOKING_TOKEN_PAYMENT" ||
                      pm.remark?.toUpperCase().includes("TOKEN") ||
                      (customerPayments.length > 1 && idx === 0);
                    const isSettlement =
                      pm.remark === "BOOKING_SETTLEMENT" ||
                      pm.remark?.toUpperCase().includes("SETTLEMENT") ||
                      (customerPayments.length > 1 && idx === 1);

                    let paymentLabel = "Booking Payment";
                    if (isToken) paymentLabel = "Token Payment";
                    else if (isSettlement)
                      paymentLabel = "Remaining Settlement";

                    return (
                      <Box
                        key={pm.id || idx}
                        sx={{
                          p: { xs: 1.25, sm: 1.5 },
                          borderRadius: "10px",
                          backgroundColor: "#FAF8F5",
                          border: "1px solid #EFEAE3",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 1,
                            mb: 0.5,
                          }}
                        >
                          <Typography
                            sx={{
                              fontWeight: 700,
                              fontSize: "12.5px",
                              fontFamily: FONTS.OUTFIT,
                              color: "#1e293b",
                            }}
                          >
                            {paymentLabel}
                          </Typography>
                          <Chip
                            label={pm.status || "SUCCESS"}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: "10px",
                              fontWeight: 700,
                              fontFamily: FONTS.OUTFIT,
                              borderRadius: "6px",
                              "& .MuiChip-label": { px: 0.9 },
                              backgroundColor:
                                pm.status === "SUCCESS" ? "#DCFCE7" : "#FEF3C7",
                              color:
                                pm.status === "SUCCESS" ? "#15803D" : "#B45309",
                            }}
                          />
                        </Box>

                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "baseline",
                            gap: 1,
                          }}
                        >
                          <Typography
                            sx={{
                              fontWeight: 800,
                              fontFamily: FONTS.OUTFIT,
                              color: "#0f172a",
                              fontSize: "15.5px",
                            }}
                          >
                            ₹{formatAmount(pm.amount || pm.customerPaidAmount)}
                          </Typography>

                          <Typography
                            sx={{
                              fontSize: "11.5px",
                              fontFamily: FONTS.OUTFIT,
                              color: "#64748B",
                              fontWeight: 600,
                            }}
                          >
                            {pm.paymentMethod ||
                              pm.customerPaymentMethod ||
                              "ONLINE"}
                          </Typography>
                        </Box>

                        {pm.razorpayPaymentId && (
                          <Typography
                            sx={{
                              fontSize: "11px",
                              fontFamily: FONTS.OUTFIT,
                              color: "#64748B",
                              mt: 0.4,
                              wordBreak: "break-all",
                            }}
                          >
                            ID: {pm.razorpayPaymentId}
                          </Typography>
                        )}

                        {pm.paidAt && (
                          <Typography
                            sx={{
                              fontSize: "11px",
                              fontFamily: FONTS.OUTFIT,
                              color: "#94A3B8",
                              mt: 0.15,
                            }}
                          >
                            {formatDate(pm.paidAt)}
                          </Typography>
                        )}
                      </Box>
                    );
                  })}
                </Stack>
              </Box>
            )}

            {/* Remaining Amount, Donation & Discount */}
            <Box sx={{ mt: "auto", pt: 1 }}>
              {booking.remainingAmount &&
                parseFloat(booking.remainingAmount) > 0 && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 1,
                      p: 1.2,
                      backgroundColor: "#FFF7ED",
                      borderRadius: "10px",
                      border: "1px solid #FFEDD5",
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontFamily: FONTS.OUTFIT,
                        color: "#C2410C",
                        fontSize: "12.5px",
                      }}
                    >
                      Remaining Due
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontFamily: FONTS.OUTFIT,
                        color: "#EA580C",
                        fontSize: "13.5px",
                      }}
                    >
                      ₹{formatAmount(booking.remainingAmount)}
                    </Typography>
                  </Box>
                )}

              {booking.donationAmount &&
                parseFloat(booking.donationAmount) > 0 && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 0.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontFamily: FONTS.OUTFIT,
                        color: "#475569",
                        fontSize: "12.5px",
                      }}
                    >
                      Donation
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontFamily: FONTS.OUTFIT,
                        color: "#0F172A",
                        fontSize: "12.5px",
                      }}
                    >
                      ₹{formatAmount(booking.donationAmount)}
                    </Typography>
                  </Box>
                )}

              {booking.discountAmount &&
                parseFloat(booking.discountAmount) > 0 && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontFamily: FONTS.OUTFIT,
                        color: "#475569",
                        fontSize: "12.5px",
                      }}
                    >
                      Discount
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontFamily: FONTS.OUTFIT,
                        color: "#10B981",
                        fontSize: "12.5px",
                      }}
                    >
                      -₹{formatAmount(booking.discountAmount)}
                    </Typography>
                  </Box>
                )}
            </Box>
          </Paper>
        </Grid>

        {/* Platform Revenue */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 2.25 },
              borderRadius: { xs: "12px", sm: "14px" },
              border: "1px solid #EFEAE3",
              bgcolor: "#FFFFFF",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Typography
              sx={{
                color: "#64748b",
                fontWeight: 700,
                fontFamily: FONTS.OUTFIT,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                fontSize: "11.5px",
              }}
            >
              Platform Revenue
            </Typography>
            <Box sx={{ mt: 1.25, mb: 0.5 }}>
              <Chip
                label={`Comm: ${commissionPercent}%`}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: "11px",
                  height: 22,
                  borderRadius: "6px",
                  "& .MuiChip-label": { px: 1.1 },
                  backgroundColor: "#F1F5F9",
                  color: "#334155",
                  fontFamily: FONTS.OUTFIT,
                }}
              />
            </Box>
            <Divider sx={{ my: 1.5, borderColor: "#F1F5F9" }} />
            <Typography
              sx={{
                color: "#64748b",
                fontWeight: 500,
                fontFamily: FONTS.OUTFIT,
                fontSize: "13px",
                mb: 0.35,
              }}
            >
              Platform Commission
            </Typography>
            <Typography
              sx={{
                fontWeight: 800,
                color: COLORS.PRIMARY,
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "1.35rem", sm: "1.55rem", md: "1.75rem" },
              }}
            >
              ₹{formatAmount(platformCommissionAmount)}
            </Typography>

            <Box sx={{ mt: "auto", pt: { xs: 2, sm: 2.5 } }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  p: { xs: 1.25, sm: 1.5 },
                  backgroundColor: "#FFF7ED",
                  border: "1px solid #FFEDD5",
                  borderRadius: "10px",
                }}
              >
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontFamily: FONTS.OUTFIT,
                    color: "#C2410C",
                    fontSize: { xs: "13px", sm: "13.5px" },
                  }}
                >
                  Platform Earning
                </Typography>
                <Typography
                  sx={{
                    fontWeight: 800,
                    fontFamily: FONTS.OUTFIT,
                    color: "#EA580C",
                    fontSize: { xs: "15px", sm: "16.5px" },
                  }}
                >
                  ₹{formatAmount(platformCommissionAmount)}
                </Typography>
              </Box>
            </Box>

            {(() => {
              const totalRefundAmount = Number(
                booking?.totalRefund ??
                  booking?.totalrefund ??
                  booking?.totalRefundedAmount ??
                  booking?.refundedAmount ??
                  0,
              );
              const isRefunded =
                String(booking?.paymentStatus || "").toUpperCase() ===
                  "REFUNDED" || totalRefundAmount > 0;
              const isCancelledWithPayment =
                String(booking?.status || "").toUpperCase() === "CANCELLED" &&
                (Number(booking?.paidAmount || 0) > 0 ||
                  ["PAID", "PARTIAL", "REFUNDED"].includes(
                    String(booking?.paymentStatus || "").toUpperCase(),
                  ) ||
                  totalRefundAmount > 0);

              if (!isCancelledWithPayment && !isRefunded) return null;

              return (
                <Box sx={{ mt: 2 }}>
                  {isRefunded ? (
                    <Box
                      sx={{
                        p: 1.25,
                        borderRadius: "10px",
                        bgcolor: "#EDE9FE",
                        border: "1px solid #DDD6FE",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 700,
                          fontSize: "13px",
                          color: "#6D28D9",
                        }}
                      >
                        Total Refunded
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 800,
                          fontSize: "14.5px",
                          color: "#5B21B6",
                        }}
                      >
                        ₹
                        {formatAmount(
                          totalRefundAmount > 0
                            ? totalRefundAmount
                            : booking?.paidAmount || 0,
                        )}
                      </Typography>
                    </Box>
                  ) : (
                    onOpenRefundModal && (
                      <Button
                        variant="contained"
                        fullWidth
                        startIcon={<ReplayIcon sx={{ fontSize: 18 }} />}
                        onClick={onOpenRefundModal}
                        sx={{
                          bgcolor: COLORS.PRIMARY,
                          color: "#FFFFFF",
                          textTransform: "none",
                          fontWeight: 700,
                          fontSize: "13.5px",
                          height: { xs: "40px", sm: "42px" },
                          borderRadius: "10px",
                          boxShadow: "none",
                          fontFamily: FONTS.OUTFIT,
                          "&:hover": {
                            bgcolor: COLORS.PRIMARY_DARK,
                            boxShadow: "none",
                          },
                        }}
                      >
                        Initiate Customer Refund
                      </Button>
                    )
                  )}
                </Box>
              );
            })()}
          </Paper>
        </Grid>

        {/* Partner / Astrologer Payout */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 2.25 },
              borderRadius: { xs: "12px", sm: "14px" },
              border: "1px solid",
              borderColor:
                partnerPayoutStatus === "PAID" ? "#86EFAC" : "#EFEAE3",
              bgcolor: "#FFFFFF",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Typography
                sx={{
                  color: "#64748b",
                  fontWeight: 700,
                  fontFamily: FONTS.OUTFIT,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  fontSize: "11.5px",
                }}
              >
                {isAstrology ? "Astrologer Payout" : "Partner Payout"}
              </Typography>
              {booking.plan ? (
                <Chip
                  label={`${booking.plan} Plan`}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontSize: "10.5px",
                    height: 20,
                    borderRadius: "6px",
                    "& .MuiChip-label": { px: 1 },
                    backgroundColor: "#E0F2FE",
                    color: "#0369A1",
                    fontFamily: FONTS.OUTFIT,
                    textTransform: "uppercase",
                  }}
                />
              ) : isAstrology ? (
                <Chip
                  label={
                    booking.astrologerProfile?.specification || "Consultation"
                  }
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontSize: "10.5px",
                    height: 20,
                    borderRadius: "6px",
                    "& .MuiChip-label": { px: 1 },
                    backgroundColor: "#FDF4FF",
                    color: "#9333EA",
                    fontFamily: FONTS.OUTFIT,
                    textTransform: "uppercase",
                  }}
                />
              ) : null}
            </Box>

            <Box sx={{ mt: 1.25, mb: 0.5 }}>
              <Chip
                label={partnerPayoutStatus || "PENDING"}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: "11px",
                  height: 22,
                  borderRadius: "6px",
                  "& .MuiChip-label": { px: 1.1 },
                  backgroundColor:
                    partnerPayoutStatus === "PAID" ? "#DCFCE7" : "#FEF3C7",
                  color: partnerPayoutStatus === "PAID" ? "#15803D" : "#B45309",
                  fontFamily: FONTS.OUTFIT,
                }}
              />
            </Box>
            <Divider sx={{ my: 1.5, borderColor: "#F1F5F9" }} />

            <Typography
              sx={{
                color: "#64748b",
                fontWeight: 500,
                fontFamily: FONTS.OUTFIT,
                fontSize: "13px",
                mb: 0.35,
              }}
            >
              {isAstrology
                ? "Payable Amount (Astrologer Payout)"
                : "Payable Amount (Plan Payout)"}
            </Typography>
            <Typography
              sx={{
                fontWeight: 800,
                color: "#0f172a",
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "1.35rem", sm: "1.55rem", md: "1.75rem" },
              }}
            >
              ₹{formatAmount(partnerPayoutAmount)}
            </Typography>

            {primaryAccount ? (
              <Box
                sx={{
                  mt: 1.75,
                  p: { xs: 1.4, sm: 1.75 },
                  backgroundColor: "#FAF8F5",
                  borderRadius: "10px",
                  border: "1px solid #EFEAE3",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 1,
                    mb: 0.9,
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontFamily: FONTS.OUTFIT,
                      color: "#334155",
                      fontSize: "13px",
                    }}
                  >
                    Payout Account
                  </Typography>
                  <Chip
                    label="Primary Account"
                    size="small"
                    sx={{
                      fontWeight: 700,
                      fontSize: "10px",
                      height: 20,
                      borderRadius: "6px",
                      "& .MuiChip-label": { px: 0.9 },
                      bgcolor: "#DCFCE7",
                      color: "#15803D",
                      fontFamily: FONTS.OUTFIT,
                    }}
                  />
                </Box>
                {primaryAccount.paymentMethod === "UPI" ||
                primaryAccount.upiId ? (
                  <Box>
                    <Typography
                      sx={{
                        color: "#64748B",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "11.5px",
                        display: "block",
                      }}
                    >
                      UPI ID
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontFamily: FONTS.OUTFIT,
                        color: "#0F172A",
                        fontSize: "13px",
                        wordBreak: "break-all",
                      }}
                    >
                      {primaryAccount.upiId || "N/A"}
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    <Typography
                      sx={{
                        color: "#64748B",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "11.5px",
                        display: "block",
                      }}
                    >
                      Bank Account
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontFamily: FONTS.OUTFIT,
                        color: "#0F172A",
                        fontSize: "13px",
                        wordBreak: "break-word",
                      }}
                    >
                      {primaryAccount.bankName || "Bank"} -{" "}
                      {primaryAccount.accountNumber || "N/A"}
                    </Typography>
                    {primaryAccount.ifscCode && (
                      <Typography
                        sx={{
                          color: "#64748B",
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "11.5px",
                          display: "block",
                          mt: 0.4,
                        }}
                      >
                        IFSC: {primaryAccount.ifscCode}
                      </Typography>
                    )}
                    {primaryAccount.accountHolderName && (
                      <Typography
                        sx={{
                          color: "#64748B",
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "11.5px",
                          display: "block",
                          wordBreak: "break-word",
                        }}
                      >
                        Holder: {primaryAccount.accountHolderName}
                      </Typography>
                    )}
                  </Box>
                )}
              </Box>
            ) : (
              <Box
                sx={{
                  mt: 1.75,
                  p: 1.5,
                  backgroundColor: "#FFF7ED",
                  borderRadius: "10px",
                  border: "1px dashed #FED7AA",
                }}
              >
                <Typography
                  sx={{
                    fontWeight: 600,
                    fontFamily: FONTS.OUTFIT,
                    color: "#C2410C",
                    fontSize: "12.5px",
                  }}
                >
                  No primary bank account found for payout.
                </Typography>
              </Box>
            )}

            <Box sx={{ mt: "auto", pt: { xs: 2, sm: 2.5 } }}>
              <Button
                variant="contained"
                fullWidth
                sx={{
                  background:
                    partnerPayoutStatus === "PAID"
                      ? "#DCFCE7 !important"
                      : "#10B981 !important",
                  color:
                    partnerPayoutStatus === "PAID"
                      ? "#15803D !important"
                      : "white !important",
                  "&:hover": { background: "#059669 !important" },
                  "&.Mui-disabled": {
                    background:
                      partnerPayoutStatus === "PAID"
                        ? "#DCFCE7 !important"
                        : "#E2E8F0 !important",
                    color:
                      partnerPayoutStatus === "PAID"
                        ? "#15803D !important"
                        : "#94A3B8 !important",
                  },
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: { xs: "13.5px", sm: "14px" },
                  height: { xs: "40px", sm: "44px" },
                  borderRadius: "10px",
                  boxShadow: "none",
                  fontFamily: FONTS.OUTFIT,
                }}
                disabled={
                  isPaying ||
                  partnerPayoutStatus === "PAID" ||
                  String(booking?.status || "").toUpperCase() !== "COMPLETED" ||
                  booking.paymentStatus !== "PAID" ||
                  !primaryAccount
                }
                onClick={onInitiatePayout}
              >
                {isPaying ? (
                  <CircularProgress size={18} color="inherit" />
                ) : partnerPayoutStatus === "PAID" ? (
                  "Payout Completed"
                ) : (
                  "Initiate Payout"
                )}
              </Button>
              {partnerPayoutStatus !== "PAID" &&
                String(booking?.status || "").toUpperCase() !== "COMPLETED" && (
                  <Typography
                    sx={{
                      mt: 0.75,
                      textAlign: "center",
                      fontSize: "11.5px",
                      fontFamily: FONTS.OUTFIT,
                      color: "#64748B",
                    }}
                  >
                    Available once booking is marked Completed
                  </Typography>
                )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Card>
  );
}
