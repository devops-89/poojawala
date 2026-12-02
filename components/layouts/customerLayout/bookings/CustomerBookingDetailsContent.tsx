"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import {
  cancelBookingAPI,
  getBookingDetailsAPI,
  rescheduleBookingAPI,
} from "@/api/bookingControllers";
import { getPaymentLinkAPI, settleBookingPaymentAPI } from "@/api/paymentControllers";
import AppBreadcrumbs from "@/components/widgets/AppBreadcrumbs";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { useTicketModalStore } from "@/stores/ticketModalStore";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
  Box,
  Breadcrumbs,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import moment from "moment";
import BookingDetailHero from "./BookingDetailHero";
import BookingReviewCard from "./BookingReviewCard";
import BookingSummaryCard from "./BookingSummaryCard";
import PurohitReviewCard from "./PurohitReviewCard";
import ServiceDetailsCard from "./ServiceDetailsCard";
import { getBookingPaymentDetails } from "./bookingPaymentHelper";
import { formatScheduledDateTime } from "@/utils/helpers";
import { useSocketStore } from "@/stores/socketStore";

export default function CustomerBookingDetailsContent({
  bookingId,
}: {
  bookingId: string | number;
}) {
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { showSnackbar } = useSnackbarStore();
  const refreshTrigger = useSocketStore((state) => state.refreshTrigger);

  const fetchDetails = async () => {
    if (!bookingId) return;
    try {
      setLoading(true);
      const res = await getBookingDetailsAPI(bookingId);
      if (res.success && res.data) {
        setBooking(res.data);
        if (typeof window !== "undefined") {
          const isAstro = res.data.bookingType === "ASTROLOGY" || Boolean(res.data.astrologer);
          sessionStorage.setItem("customer_bookings_type", isAstro ? "ASTROLOGY" : "POOJA");
        }
      } else {
        showSnackbar("Failed to fetch booking details", "error");
      }
    } catch (error) {
      console.error(error);
      showSnackbar("Error fetching booking details", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [bookingId, refreshTrigger]);

  // Check for return from payment redirect (sessionStorage flag or payment params)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const pendingBooking = sessionStorage.getItem("booking_payment_pending");
      const hasPaymentParams =
        urlParams.get("razorpay_payment_id") ||
        urlParams.get("razorpay_payment_link_status") ||
        urlParams.get("payment_id");

      if (pendingBooking || hasPaymentParams) {
        sessionStorage.removeItem("booking_payment_pending");
        showSnackbar("Booking request created successfully!", "success");

        if (hasPaymentParams) {
          const url = new URL(window.location.href);
          url.searchParams.delete("razorpay_payment_id");
          url.searchParams.delete("razorpay_payment_link_id");
          url.searchParams.delete("razorpay_payment_link_reference_id");
          url.searchParams.delete("razorpay_payment_link_status");
          url.searchParams.delete("razorpay_signature");
          url.searchParams.delete("payment_id");
          window.history.replaceState({}, "", url.pathname + (url.search ? url.search : ""));
        }
      }
    }
  }, [showSnackbar]);

  const [isRedirectingPayment, setIsRedirectingPayment] = useState(false);

  const handleCompletePayment = async () => {
    setIsRedirectingPayment(true);
    try {
      const paymentStatusStr = booking?.paymentStatus?.toUpperCase() || "";
      let paymentUrl: string | null = null;

      if (paymentStatusStr === "PARTIAL" || paymentStatusStr === "PARTIALLY_PAID" || booking?.paidAmount > 0) {
        const res = await settleBookingPaymentAPI(bookingId);
        const resData = res?.data?.data || res?.data || res;
        paymentUrl =
          resData?.paymentUrl ||
          resData?.short_url ||
          resData?.paymentLink ||
          resData?.razorpayPaymentLinkId ||
          resData?.razorpayPaymentLink ||
          resData?.url ||
          res?.paymentUrl ||
          res?.short_url ||
          (typeof res === "string" ? res : null);
      } else {
        const callbackUrl = typeof window !== 'undefined' ? `${window.location.origin}/customer/bookings/${bookingId}` : "https://1pooja.com/customer/bookings";
        const res = await getPaymentLinkAPI(bookingId, callbackUrl);
        const resData = res?.data?.data || res?.data || res;
        paymentUrl =
          resData?.paymentUrl ||
          resData?.short_url ||
          resData?.paymentLink ||
          resData?.razorpayPaymentLinkId ||
          resData?.razorpayPaymentLink ||
          resData?.url ||
          res?.paymentUrl ||
          res?.short_url;
      }

      if (
        paymentUrl &&
        typeof paymentUrl === "string" &&
        (paymentUrl.startsWith("http://") || paymentUrl.startsWith("https://"))
      ) {
        window.location.href = paymentUrl;
      } else {
        showSnackbar("Failed to generate payment link", "error");
        setIsRedirectingPayment(false);
      }
    } catch (error: any) {
      console.error(error);
      showSnackbar(
        error.response?.data?.message ||
          error.message ||
          "Error generating payment link",
        "error",
      );
      setIsRedirectingPayment(false);
    }
  };

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancelBooking = async () => {
    setIsCancelling(true);
    try {
      const res = await cancelBookingAPI(bookingId);
      if (res.success) {
        showSnackbar("Booking cancelled successfully", "success");
        setCancelModalOpen(false);
        fetchDetails(); // Refresh details
      } else {
        showSnackbar(res.message || "Failed to cancel booking", "error");
      }
    } catch (error: any) {
      console.error(error);
      showSnackbar(
        error.response?.data?.message || "Error cancelling booking",
        "error",
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [newScheduleTime, setNewScheduleTime] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [isRescheduling, setIsRescheduling] = useState(false);

  const handleRescheduleBooking = async () => {
    if (!newScheduleTime || !rescheduleReason) {
      showSnackbar("Please provide both new date/time and a reason", "error");
      return;
    }
    const customerAddressId =
      booking?.customerAddressId || booking?.customerAddress?.id;
    if (!customerAddressId) {
      showSnackbar("Cannot find customer address ID for this booking", "error");
      return;
    }

    setIsRescheduling(true);
    try {
      const scheduledAtIso = new Date(newScheduleTime).toISOString();
      const res = await rescheduleBookingAPI(
        bookingId,
        scheduledAtIso,
        customerAddressId,
        rescheduleReason,
      );
      if (res.success) {
        showSnackbar("Booking rescheduled successfully", "success");
        setRescheduleModalOpen(false);
        setNewScheduleTime("");
        setRescheduleReason("");
        fetchDetails(); // Refresh details
      } else {
        showSnackbar(res.message || "Failed to reschedule booking", "error");
      }
    } catch (error: any) {
      console.error(error);
      showSnackbar(
        error.response?.data?.message || "Error rescheduling booking",
        "error",
      );
    } finally {
      setIsRescheduling(false);
    }
  };

  const { openModal } = useTicketModalStore();

  const formattedDate = useMemo(() => {
    return booking?.scheduledAt ? formatScheduledDateTime(booking.scheduledAt) : "N/A";
  }, [booking?.scheduledAt]);

  const formattedAmount = useMemo(() => {
    const amt =
      booking?.finalAmount ?? booking?.finalamount ?? booking?.agreedPrice;
    if (!amt || Number(amt) <= 0) return "-";
    return `₹${amt}`;
  }, [booking]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "60vh",
        }}
      >
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  if (!booking) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "60vh",
          gap: 2,
        }}
      >
        <Typography
          variant="h5"
          sx={{ fontFamily: FONTS.PRIMARY, color: "#64748b" }}
        >
          Booking not found.
        </Typography>
        <Button
          variant="outlined"
          onClick={() => router.push("/customer/dashboard")}
          sx={{
            color: COLORS.PRIMARY,
            borderColor: COLORS.PRIMARY,
            textTransform: "none",
          }}
        >
          Back to Dashboard
        </Button>
      </Box>
    );
  }

  const statusStr = booking.status?.toUpperCase() || "PENDING";
  const statusLabel = booking.status
    ? booking.status.charAt(0).toUpperCase() +
      booking.status.slice(1).toLowerCase()
    : "Pending";

  const isActive = statusStr === "PENDING" || statusStr === "ACCEPTED";
  const isPaymentPending = getBookingPaymentDetails(booking).canMakePayment;

  const isAstrology = booking?.bookingType === "ASTROLOGY" || Boolean(booking?.astrologer);
  const backHref = "/customer/bookings";

  const handleBackToBookings = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("customer_bookings_type", isAstrology ? "ASTROLOGY" : "POOJA");
    }
    router.push("/customer/bookings");
  };

  return (
    <Box sx={{ maxWidth: "1100px", mx: "auto", pb: { xs: 4, md: 8 } }}>
      <Box sx={{ mb: { xs: 2.5, md: 4 } }}>
        <AppBreadcrumbs
          items={[
            { label: "Dashboard", href: "/customer/dashboard" },
            { label: "Bookings", href: backHref },
            { label: "Booking Details" },
          ]}
        />
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
            mt: 1.5,
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#2C1810",
              fontSize: { xs: "22px", sm: "26px", md: "30px" },
            }}
          >
            Booking Details
          </Typography>

          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
            onClick={handleBackToBookings}
            size="small"
            sx={{
              color: COLORS.PRIMARY,
              borderColor: "#FFD4BC",
              bgcolor: "#FFF0E6",
              borderRadius: "10px",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "12.5px",
              textTransform: "none",
              px: 1.75,
              py: 0.55,
              whiteSpace: "nowrap",
              boxShadow: "none",
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: "#FFE4D4",
                borderColor: COLORS.PRIMARY,
              },
            }}
          >
            Back to Bookings
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2.5, sm: 3, md: 4 } }}>
        <BookingDetailHero
          booking={booking}
          formattedDate={formattedDate}
          formattedAmount={formattedAmount}
          statusLabel={statusLabel}
          statusStr={statusStr}
          isPaymentPending={isPaymentPending}
          isActive={isActive}
          onCancelClick={() => setCancelModalOpen(true)}
          onRescheduleClick={() => setRescheduleModalOpen(true)}
          onRaiseTicketClick={() => openModal(bookingId)}
          onCompletePaymentClick={handleCompletePayment}
          isRedirectingPayment={isRedirectingPayment}
        />

        <Grid container spacing={{ xs: 2.5, sm: 3, md: 3.5 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <BookingSummaryCard booking={booking} statusLabel={statusLabel} />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <ServiceDetailsCard booking={booking} />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <BookingReviewCard booking={booking} onReviewAdded={fetchDetails} />
          </Grid>
          {(booking.purohitReview ||
            (booking.purohitRating && booking.purohitRating !== "0.0")) && (
            <Grid size={{ xs: 12, md: 6 }}>
              <PurohitReviewCard booking={booking} />
            </Grid>
          )}
        </Grid>
      </Box>

      {/* Cancel Confirmation Modal */}
      <Dialog
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        slotProps={{
          paper: {
            sx: {
              borderRadius: "18px",
              p: { xs: 0.75, sm: 1.25 },
              width: "92%",
              maxWidth: 400,
              border: "1.5px solid #EFE6D5",
              boxShadow: "0 16px 40px rgba(44, 24, 16, 0.16)",
              outline: "none",
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            color: "#2C1810",
            fontSize: { xs: "17px", sm: "18px" },
            px: 2.25,
            pt: 2,
            pb: 0.75,
          }}
        >
          Cancel Booking
        </DialogTitle>
        <DialogContent sx={{ px: 2.25, py: 0.5 }}>
          <Typography
            sx={{ fontFamily: FONTS.OUTFIT, color: "#5C4A40", fontSize: "13.5px", lineHeight: 1.5 }}
          >
            Are you sure you want to cancel this booking? This action cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2.25, pt: 1.5, pb: 2, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setCancelModalOpen(false)}
            disabled={isCancelling}
            sx={{
              color: "#64534A",
              borderColor: "#E2D5C8",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "13px",
              fontFamily: FONTS.OUTFIT,
              borderRadius: "10px",
              height: "36px",
              px: 2,
              flex: { xs: 1, sm: "0 0 auto" },
              "&:hover": { bgcolor: "#FAF7F4", borderColor: "#C8B8A8" },
            }}
          >
            No, keep it
          </Button>
          <Button
            onClick={handleCancelBooking}
            disabled={isCancelling}
            variant="contained"
            sx={{
              textTransform: "none",
              borderRadius: "10px",
              height: "36px",
              px: 2.25,
              fontWeight: 700,
              fontSize: "13px",
              fontFamily: FONTS.OUTFIT,
              flex: { xs: 1, sm: "0 0 auto" },
              boxShadow: "none",
              background: "#ef4444",
              color: "white",
              "&:hover": { background: "#dc2626", boxShadow: "none" },
            }}
          >
            {isCancelling ? "Cancelling..." : "Yes, cancel"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reschedule Confirmation Modal */}
      <Dialog
        open={rescheduleModalOpen}
        onClose={() => setRescheduleModalOpen(false)}
        slotProps={{
          paper: {
            sx: {
              borderRadius: "18px",
              p: { xs: 0.75, sm: 1.25 },
              width: "92%",
              maxWidth: 460,
              border: "1.5px solid #EFE6D5",
              boxShadow: "0 16px 40px rgba(44, 24, 16, 0.16)",
              outline: "none",
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            color: "#2C1810",
            fontSize: { xs: "17px", sm: "18px" },
            px: 2.25,
            pt: 2,
            pb: 0.75,
          }}
        >
          Reschedule Booking
        </DialogTitle>
        <DialogContent sx={{ px: 2.25, pt: "8px !important", pb: 1 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#7C6A60",
                fontSize: "13.5px",
                lineHeight: 1.45,
              }}
            >
              Please select a new date and time and provide a reason for the
              reschedule.
            </Typography>

            {(() => {
              const now = new Date();
              const minDate = new Date(
                now.getTime() - now.getTimezoneOffset() * 60000,
              )
                .toISOString()
                .slice(0, 16);
              const max = new Date(now);
              max.setMonth(max.getMonth() + 3);
              const maxDate = new Date(
                max.getTime() - max.getTimezoneOffset() * 60000,
              )
                .toISOString()
                .slice(0, 16);
              return (
                <TextField
                  fullWidth
                  size="small"
                  type="datetime-local"
                  label="New Schedule Date & Time"
                  variant="outlined"
                  value={newScheduleTime}
                  onChange={(e) => setNewScheduleTime(e.target.value)}
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { min: minDate, max: maxDate },
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "13.5px",
                      borderRadius: "10px",
                      bgcolor: "#FFFBF7",
                    },
                    "& .MuiInputLabel-root": {
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "13.5px",
                    },
                    "& .Mui-focused fieldset": {
                      borderColor: `${COLORS.PRIMARY} !important`,
                    },
                    "& label.Mui-focused": { color: COLORS.PRIMARY },
                  }}
                />
              );
            })()}

            <TextField
              fullWidth
              size="small"
              multiline
              rows={2.5}
              label="Reason for rescheduling"
              variant="outlined"
              value={rescheduleReason}
              onChange={(e) => setRescheduleReason(e.target.value)}
              sx={{
                "& .MuiOutlinedInput-root": {
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13.5px",
                  borderRadius: "10px",
                  bgcolor: "#FFFBF7",
                },
                "& .MuiInputLabel-root": {
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13.5px",
                },
                "& .Mui-focused fieldset": {
                  borderColor: `${COLORS.PRIMARY} !important`,
                },
                "& label.Mui-focused": { color: COLORS.PRIMARY },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 2.25, pt: 1.5, pb: 2, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setRescheduleModalOpen(false)}
            sx={{
              color: "#64534A",
              borderColor: "#E2D5C8",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "13px",
              fontFamily: FONTS.OUTFIT,
              borderRadius: "10px",
              height: "36px",
              px: 2,
              flex: { xs: 1, sm: "0 0 auto" },
              "&:hover": { bgcolor: "#FAF7F4", borderColor: "#C8B8A8" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleRescheduleBooking}
            disabled={isRescheduling || !newScheduleTime || !rescheduleReason}
            variant="contained"
            sx={{
              bgcolor: `${COLORS.PRIMARY} !important`,
              color: "white !important",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "13px",
              textTransform: "none",
              borderRadius: "10px",
              height: "36px",
              boxShadow: "none",
              px: 2.25,
              flex: { xs: 1, sm: "0 0 auto" },
              transition: "all 0.2s",
              opacity:
                isRescheduling || !newScheduleTime || !rescheduleReason
                  ? 0.6
                  : 1,
              "&:hover": {
                bgcolor: "#ea580c !important",
              },
            }}
          >
            {isRescheduling ? "Rescheduling..." : "Submit Reschedule"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
