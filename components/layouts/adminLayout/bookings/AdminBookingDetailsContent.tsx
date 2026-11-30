"use client";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { formatScheduledDateTime } from "@/utils/helpers";

import {
  getBookingDetailsAPI,
  initiateManualPayoutAPI,
} from "@/api/bookingControllers";
import BookingCustomerCard from "@/components/layouts/adminLayout/bookings/BookingCustomerCard";
import BookingPaymentMatrix from "@/components/layouts/adminLayout/bookings/BookingPaymentMatrix";
import BookingPurohitCard from "@/components/layouts/adminLayout/bookings/BookingPurohitCard";
import BookingServiceCard from "@/components/layouts/adminLayout/bookings/BookingServiceCard";
import AdminDetailsHeader from "@/components/layouts/adminLayout/common/AdminDetailsHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import { useSnackbarStore } from "@/stores/snackbarStore";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Box, Button, Chip, CircularProgress, Grid, Typography } from "@mui/material";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

import { useSocketStore } from "@/stores/socketStore";

export default function AdminBookingDetailsContent() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { showSnackbar } = useSnackbarStore();
  const refreshTrigger = useSocketStore((state) => state.refreshTrigger);

  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        const res = await getBookingDetailsAPI(id);
        if (res.success && res.data) {
          setBooking(res.data);
        } else {
          showSnackbar(
            res.message || "Failed to fetch booking details",
            "error"
          );
        }
      } catch (err: any) {
        showSnackbar(
          err.response?.data?.message || "Error fetching details",
          "error"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchBookingDetails();
  }, [id, showSnackbar, refreshTrigger]);

  const handleInitiatePayout = async () => {
    try {
      setIsPaying(true);
      const res = await initiateManualPayoutAPI({
        bookingId: booking.id,
      });
      if (res.success) {
        showSnackbar(
          res.message || "Payout initiated successfully",
          "success"
        );
        setBooking({
          ...booking,
          partnerPayoutStatus: "PAID",
          purohitPayoutStatus: "PAID",
          astrologerPayoutStatus: "PAID",
        });
      } else {
        showSnackbar(res.message || "Failed to initiate payout", "error");
      }
    } catch (err: any) {
      showSnackbar(
        err.response?.data?.message || "Error initiating payout",
        "error"
      );
    } finally {
      setIsPaying(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  if (!booking) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography color="error" variant="h6">
          Booking not found or could not be loaded.
        </Typography>
      </Box>
    );
  }

  const customerName = booking.customer
    ? `${booking.customer.firstName} ${booking.customer.lastName || ""}`.trim()
    : "N/A";
  const technicianName = booking.astrologer
    ? (booking.astrologer.user
        ? `${booking.astrologer.user.firstName || ""} ${booking.astrologer.user.lastName || ""}`.trim()
        : `${booking.astrologer.firstName || ""} ${booking.astrologer.lastName || ""}`.trim() ||
          booking.astrologer.username ||
          "Astrologer")
    : booking.purohit
    ? booking.purohit.user
      ? `${booking.purohit.user.firstName} ${booking.purohit.user.lastName || ""}`.trim()
      : `${booking.purohit.firstName} ${booking.purohit.lastName || ""}`.trim()
    : "Not Assigned";

  const isAstrology = booking?.bookingType === "ASTROLOGY";

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2.5, sm: 3 },
        pb: { xs: 4, sm: 6 },
        width: "100%",
        maxWidth: "1400px",
        mx: "auto",
      }}
    >
      <AdminDetailsHeader
        title="Booking Details"
        breadcrumbs={[
          {
            label: isAstrology ? "Astrology Bookings" : "Bookings",
            href: isAstrology ? "/admin/astrology-bookings" : "/admin/bookings",
          },
          { label: "Booking Details" },
        ]}
        actionButton={
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
            onClick={() =>
              router.push(isAstrology ? "/admin/astrology-bookings" : "/admin/bookings")
            }
            sx={{
              color: "#64748B",
              borderColor: "#E2E8F0",
              borderRadius: "10px",
              fontSize: "13px",
              fontFamily: FONTS.OUTFIT,
              textTransform: "none",
              fontWeight: 600,
              px: { xs: 1.5, sm: 2 },
              py: 0.6,
              height: { xs: "34px", sm: "38px" },
              "&:hover": { borderColor: "#CBD5E1", bgcolor: "#F8FAFC" },
            }}
          >
            Back
          </Button>
        }
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
            width: "100%",
            mt: 0.5,
          }}
        >
          <AdminStatusSelect value={booking.status || "PENDING"} readOnly />
          {booking.bookingMode && (
            <Chip
              label={booking.bookingMode}
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: "11px",
                fontFamily: FONTS.OUTFIT,
                height: "24px",
                bgcolor: booking.bookingMode === "ONLINE" ? "#E0F2FE" : "#FEF3C7",
                color: booking.bookingMode === "ONLINE" ? "#0369A1" : "#92400E",
                border: "1px solid",
                borderColor: booking.bookingMode === "ONLINE" ? "#BAE6FD" : "#FDE68A",
              }}
            />
          )}
          {booking.plan && (
            <Chip
              label={`${String(booking.plan).toUpperCase()} PLAN`}
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: "11px",
                fontFamily: FONTS.OUTFIT,
                height: "24px",
                bgcolor: "#FFF0E6",
                color: COLORS.PRIMARY,
                border: "1px solid #FFD4BC",
              }}
            />
          )}
        </Box>
        <Typography
          sx={{
            color: "#64748B",
            fontSize: { xs: "12px", sm: "13px" },
            fontFamily: FONTS.OUTFIT,
            width: "100%",
            mt: 0.5,
            display: "flex",
            alignItems: "center",
            gap: 0.8,
            flexWrap: "wrap",
          }}
        >
          <CalendarTodayIcon sx={{ fontSize: 15, color: COLORS.PRIMARY }} />
          Scheduled for{" "}
          <strong style={{ color: "#1E293B" }}>
            {formatScheduledDateTime(booking.scheduledAt)}
          </strong>
        </Typography>
      </AdminDetailsHeader>

      <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <BookingCustomerCard
            booking={booking}
            customerName={customerName}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <BookingPurohitCard
            booking={booking}
            technicianName={technicianName}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <BookingServiceCard booking={booking} />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <BookingPaymentMatrix
            booking={booking}
            isPaying={isPaying}
            onInitiatePayout={handleInitiatePayout}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
