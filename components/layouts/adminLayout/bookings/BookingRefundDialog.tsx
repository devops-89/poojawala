"use client";

import { refundBookingAPI } from "@/api/paymentControllers";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import ReplayIcon from "@mui/icons-material/Replay";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";

interface BookingRefundDialogProps {
  open: boolean;
  booking: any;
  onClose: () => void;
  onSuccess?: (refundData?: any) => void;
}

export default function BookingRefundDialog({
  open,
  booking,
  onClose,
  onSuccess,
}: BookingRefundDialogProps) {
  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setReason(
        booking?.cancellationReason?.trim() || "Booking cancelled by admin",
      );
      setSubmitting(false);
    }
  }, [open, booking]);

  const paidAmount = Number(booking?.paidAmount || 0);
  const customerName =
    booking?.customer?.name ||
    (booking?.customer?.firstName
      ? `${booking.customer.firstName} ${booking.customer.lastName || ""}`.trim()
      : null) ||
    booking?.customerName ||
    "Customer";

  const handleConfirmRefund = async () => {
    if (!booking?.id || submitting) return;
    if (!reason.trim()) {
      showSnackbar("Please enter a refund reason", "warning");
      return;
    }

    try {
      setSubmitting(true);
      const res = await refundBookingAPI(booking.id, reason);
      if (res?.success || res?.statusCode === 200 || res?.statusCode === 201) {
        const refundedAmt = Number(
          res?.data?.totalRefundedAmount ?? paidAmount,
        );
        showSnackbar(
          refundedAmt > 0
            ? `Refund of ₹${refundedAmt.toLocaleString("en-IN")} initiated successfully`
            : res?.message || "Refund initiated successfully",
          "success",
        );
        onClose();
        onSuccess?.(res?.data);
      } else {
        showSnackbar(res?.message || "Failed to initiate refund", "error");
      }
    } catch (err: any) {
      const msg =
        err?.message ||
        err?.response?.data?.message ||
        "Error initiating refund";
      showSnackbar(Array.isArray(msg) ? msg[0] : msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: "16px",
            border: "1px solid #EFE6D5",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.14)",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 800,
          fontSize: "17px",
          color: "#0F172A",
          display: "flex",
          alignItems: "center",
          gap: 1,
          borderBottom: "1px solid #F1F5F9",
          pb: 1.5,
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: "8px",
            bgcolor: "#FFF7ED",
            color: COLORS.PRIMARY,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ReplayIcon sx={{ fontSize: 18 }} />
        </Box>
        Initiate Customer Refund
      </DialogTitle>

      <DialogContent sx={{ pt: "16px !important" }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: "12px",
            bgcolor: "#FAF8F5",
            border: "1px solid #EFE6D5",
            mb: 2,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mb: 0.6,
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#64748B",
              }}
            >
              Booking
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                fontWeight: 700,
                color: "#0F172A",
              }}
            >
              B-{booking?.id}
              {booking?.bookingNumber ? ` (${booking.bookingNumber})` : ""}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mb: 0.6,
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#64748B",
              }}
            >
              Customer
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                fontWeight: 600,
                color: "#0F172A",
              }}
            >
              {customerName}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#64748B",
              }}
            >
              Paid Amount to Refund
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "14px",
                fontWeight: 800,
                color: COLORS.PRIMARY,
              }}
            >
              ₹{paidAmount.toLocaleString("en-IN")}
            </Typography>
          </Box>
        </Box>

        <TextField
          fullWidth
          multiline
          minRows={2}
          size="small"
          label="Refund Reason *"
          placeholder="e.g. Booking cancelled by customer"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          disabled={submitting}
          sx={{
            "& .MuiOutlinedInput-root": {
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
              borderRadius: "10px",
            },
            "& .MuiInputLabel-root": {
              fontFamily: FONTS.OUTFIT,
              fontSize: "13px",
            },
          }}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={submitting}
          sx={{
            textTransform: "none",
            fontFamily: FONTS.OUTFIT,
            fontWeight: 600,
            color: "#64748B",
            borderRadius: "10px",
            px: 2,
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirmRefund}
          disabled={submitting || !reason.trim()}
          startIcon={
            submitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <ReplayIcon sx={{ fontSize: 17 }} />
            )
          }
          sx={{
            textTransform: "none",
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            bgcolor: COLORS.PRIMARY,
            borderRadius: "10px",
            px: 2.5,
            boxShadow: "none",
            "&:hover": { bgcolor: COLORS.PRIMARY_DARK, boxShadow: "none" },
          }}
        >
          {submitting ? "Processing..." : "Confirm Refund"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
